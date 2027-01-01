function parseModelIdList(input: unknown): string[] {
	if (!Array.isArray(input)) return [];
	return input
		.map((item) => {
			if (typeof item === "string") return item.trim();
			if (item && typeof item === "object") {
				const entry = item as { id?: unknown; name?: unknown; model?: unknown };
				for (const value of [entry.id, entry.name, entry.model]) {
					if (typeof value === "string" && value.trim()) {
						return value.trim();
					}
				}
			}
			return "";
		})
		.filter((id) => id.length > 0);
}

export function extractModelIdsFromPayload(
	payload: unknown,
	providerId: string,
): string[] {
	const rootArray = parseModelIdList(payload);
	if (rootArray.length > 0) return rootArray;
	if (!payload || typeof payload !== "object") return [];

	const data = payload as {
		data?: unknown;
		models?: unknown;
		providers?: Record<string, unknown>;
	};

	const direct = parseModelIdList(data.data ?? data.models);
	if (direct.length > 0) return direct;

	if (
		data.models &&
		typeof data.models === "object" &&
		!Array.isArray(data.models)
	) {
		const keys = Object.keys(data.models).filter((k) => k.trim().length > 0);
		if (keys.length > 0) return keys;
	}

	const scoped = data.providers?.[providerId];
	if (scoped && typeof scoped === "object") {
		const nested = scoped as { models?: unknown };
		const list = parseModelIdList(nested.models ?? scoped);
		if (list.length > 0) return list;
	}

	return [];
}

export interface ModelSourceAuth {
	baseUrl?: string;
	apiKey?: string;
	headers?: Record<string, string>;
}

export interface ModelSourceEntry {
	id: string;
	/** Server-reported context window, when the payload carries one. */
	contextWindow?: number;
	/**
	 * Capability signals the server itself reported for this loaded model.
	 * Only ever `true` when a payload shape says so; absence means unknown,
	 * never "unsupported" — some servers (llama.cpp/llama-swap) report no
	 * capability fields at all even for reasoning models.
	 */
	supportsReasoning?: boolean;
	supportsImages?: boolean;
	/**
	 * The entry carries a llama.cpp fingerprint (`owned_by: "llamacpp"`
	 * or a `meta.n_ctx`). llama.cpp's `/props` endpoint describes the
	 * single loaded model, so callers may use it as a vision fallback
	 * for such entries only.
	 */
	isLlamaCpp?: boolean;
}

function readPositiveTokenCount(value: unknown): number | undefined {
	const parsed =
		typeof value === "number"
			? value
			: typeof value === "string" && value.trim()
				? Number(value.trim())
				: undefined;
	return parsed !== undefined && Number.isFinite(parsed) && parsed > 0
		? Math.floor(parsed)
		: undefined;
}

/**
 * Extract a context window from one models-source entry, trying the
 * server-specific spellings in order and returning the first hit:
 * llama.cpp/llama-swap report the loaded context as `context_length`,
 * vLLM as `max_model_len`, LM Studio as `max_context_length` (or the
 * currently loaded `loaded_context_length`), generic OpenAI-compatible
 * servers use `context_window`, and llama.cpp also nests the loaded
 * size under `meta.n_ctx`. Shape-only: no provider id is consulted.
 */
export function extractContextWindowFromEntry(
	entry: Record<string, unknown>,
): number | undefined {
	const nested = (key: string) => {
		const value = entry[key];
		return value && typeof value === "object"
			? (value as Record<string, unknown>)
			: undefined;
	};
	const candidates = [
		entry.context_length,
		entry.max_model_len,
		entry.max_context_length,
		entry.context_window,
		entry.contextWindow,
		nested("meta")?.n_ctx,
		nested("meta")?.context_length,
		nested("meta")?.context_window,
		entry.loaded_context_length,
	];
	for (const candidate of candidates) {
		const parsed = readPositiveTokenCount(candidate);
		if (parsed !== undefined) return parsed;
	}
	return undefined;
}

const REASONING_FEATURE_TOKENS = new Set([
	"reasoning",
	"reasoning_effort",
	"thinking",
	"extended_thinking",
	"extended-thinking",
]);
const IMAGE_FEATURE_TOKENS = new Set([
	"vision",
	"images",
	"image",
	"multimodal",
]);

function stringList(value: unknown): string[] {
	return Array.isArray(value)
		? value.filter((item): item is string => typeof item === "string")
		: [];
}

function nestedObject(
	entry: Record<string, unknown>,
	key: string,
): Record<string, unknown> | undefined {
	const value = entry[key];
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

/**
 * Extract capability signals from one models-source entry, shape-only:
 * feature lists (`supported_features`, `capabilities`, `features`),
 * boolean flags (`reasoning`, `supports_reasoning`, `supports_vision`,
 * ...), and input-modalities lists (`input_modalities`, nested under
 * `architecture` on llama.cpp/llama-swap). A signal is reported only
 * when the payload actually carries it — absence yields `undefined`
 * (unknown), never `false`.
 */
export function extractCapabilityFlagsFromEntry(entry: Record<string, unknown>): {
	supportsReasoning?: boolean;
	supportsImages?: boolean;
} {
	const featureLists = [
		...stringList(entry.supported_features),
		...stringList(entry.capabilities),
		...stringList(entry.features),
	].map((token) => token.trim().toLowerCase());
	const modalityLists = [
		...stringList(entry.input_modalities),
		...stringList(entry.inputModalities),
		...stringList(nestedObject(entry, "architecture")?.input_modalities),
		...stringList(nestedObject(entry, "modalities")?.input),
		...stringList(entry.modalities),
	].map((token) => token.trim().toLowerCase());

	const supportsReasoning =
		entry.reasoning === true ||
		entry.thinking === true ||
		entry.supports_reasoning === true ||
		entry.supportsReasoning === true ||
		featureLists.some((token) => REASONING_FEATURE_TOKENS.has(token));
	const supportsImages =
		entry.supports_vision === true ||
		entry.supportsImages === true ||
		entry.supports_images === true ||
		entry.vision === true ||
		nestedObject(entry, "modalities")?.vision === true ||
		featureLists.some((token) => IMAGE_FEATURE_TOKENS.has(token)) ||
		modalityLists.some(
			(token) => token === "image" || token === "vision",
		);

	return {
		...(supportsReasoning ? { supportsReasoning: true } : {}),
		...(supportsImages ? { supportsImages: true } : {}),
	};
}

function parseModelEntryList(input: unknown): ModelSourceEntry[] {
	if (!Array.isArray(input)) return [];
	const entries: ModelSourceEntry[] = [];
	for (const item of input) {
		if (typeof item === "string") {
			if (item.trim()) entries.push({ id: item.trim() });
			continue;
		}
		if (!item || typeof item !== "object") continue;
		const entry = item as Record<string, unknown>;
		for (const value of [entry.id, entry.name, entry.model]) {
			if (typeof value === "string" && value.trim()) {
				const contextWindow = extractContextWindowFromEntry(entry);
				const isLlamaCpp =
					entry.owned_by === "llamacpp" ||
					typeof nestedObject(entry, "meta")?.n_ctx === "number";
				entries.push({
					id: value.trim(),
					...(contextWindow !== undefined ? { contextWindow } : {}),
					...extractCapabilityFlagsFromEntry(entry),
					...(isLlamaCpp ? { isLlamaCpp: true } : {}),
				});
				break;
			}
		}
	}
	return entries;
}

export function extractModelEntriesFromPayload(
	payload: unknown,
	providerId: string,
): ModelSourceEntry[] {
	const rootEntries = parseModelEntryList(payload);
	if (rootEntries.length > 0) return rootEntries;
	if (!payload || typeof payload !== "object") return [];

	const data = payload as {
		data?: unknown;
		models?: unknown;
		providers?: Record<string, unknown>;
	};

	const direct = parseModelEntryList(data.data ?? data.models);
	if (direct.length > 0) return direct;

	if (
		data.models &&
		typeof data.models === "object" &&
		!Array.isArray(data.models)
	) {
		return Object.keys(data.models)
			.filter((k) => k.trim().length > 0)
			.map((id) => ({ id }));
	}

	const scoped = data.providers?.[providerId];
	if (scoped && typeof scoped === "object") {
		const nested = scoped as { models?: unknown };
		const list = parseModelEntryList(nested.models ?? scoped);
		if (list.length > 0) return list;
	}

	return [];
}

async function fetchModelSourcePayload(
	url: string,
	auth: ModelSourceAuth = {},
): Promise<unknown> {
	// A model source may be a third-party public catalog. Only send provider
	// credentials to its own origin, and do not follow authenticated redirects.
	const headers = new Headers();
	let sameOrigin = false;
	try {
		sameOrigin =
			!!auth.baseUrl && new URL(url).origin === new URL(auth.baseUrl).origin;
	} catch {
		// An invalid API endpoint cannot establish trust, but should not prevent
		// an independent public catalog from loading without credentials.
	}
	if (sameOrigin) {
		if (auth.apiKey?.trim()) {
			headers.set("Authorization", `Bearer ${auth.apiKey.trim()}`);
		}
		for (const [name, value] of Object.entries(auth.headers ?? {})) {
			headers.set(name, value);
		}
	}
	let hasHeaders = false;
	headers.forEach(() => {
		hasHeaders = true;
	});
	const response = await fetch(url, {
		method: "GET",
		...(hasHeaders ? { headers, redirect: "error" as const } : {}),
		signal: AbortSignal.timeout(5_000),
	});
	if (!response.ok) {
		throw new Error(
			`failed to fetch models from ${url}: HTTP ${response.status}`,
		);
	}
	return (await response.json()) as unknown;
}

export async function fetchModelEntriesFromSource(
	url: string,
	providerId: string,
	auth: ModelSourceAuth = {},
): Promise<ModelSourceEntry[]> {
	return extractModelEntriesFromPayload(
		await fetchModelSourcePayload(url, auth),
		providerId,
	);
}

export async function fetchModelIdsFromSource(
	url: string,
	providerId: string,
	auth: ModelSourceAuth = {},
): Promise<string[]> {
	return (await fetchModelEntriesFromSource(url, providerId, auth)).map(
		(entry) => entry.id,
	);
}

function trimTrailingSlash(value: string): string {
	return value.replace(/\/+$/, "");
}

export function resolveModelsSourceUrl(
	baseUrl: string | undefined,
	defaultBaseUrl: string | undefined,
	modelsSourceUrl: string | undefined,
): string | undefined {
	const source = modelsSourceUrl?.trim();
	if (!source) return undefined;
	const configuredBase = baseUrl?.trim();
	if (!configuredBase || !defaultBaseUrl?.trim()) return source;

	try {
		const sourceUrl = new URL(source);
		const defaultBase = new URL(defaultBaseUrl);
		const configured = new URL(configuredBase);
		if (sourceUrl.origin !== defaultBase.origin) return source;

		const defaultPath = trimTrailingSlash(defaultBase.pathname);
		const configuredPath = trimTrailingSlash(configured.pathname);
		if (defaultPath && sourceUrl.pathname.startsWith(`${defaultPath}/`)) {
			const suffix = sourceUrl.pathname.slice(defaultPath.length);
			configured.pathname = `${configuredPath}${suffix}`;
		} else {
			configured.pathname = sourceUrl.pathname;
		}
		configured.search = sourceUrl.search;
		configured.hash = sourceUrl.hash;
		return configured.toString();
	} catch {
		return source;
	}
}
