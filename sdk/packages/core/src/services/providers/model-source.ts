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
				entries.push(
					contextWindow !== undefined
						? { id: value.trim(), contextWindow }
						: { id: value.trim() },
				);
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
