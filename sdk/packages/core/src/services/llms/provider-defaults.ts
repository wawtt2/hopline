/** biome-ignore-all lint/style/noNonNullAssertion: static */

import * as Llms from "@hopline/llms";
import {
	fetchModelEntriesFromSource,
	type ModelSourceAuth,
	resolveModelsSourceUrl,
} from "../providers/model-source";
import type {
	ModelCatalogConfig,
	ModelInfo,
	ProviderCapability,
	ProviderConfig,
} from "./provider-settings";

export interface BuiltInProviderManifest {
	id: string;
	baseUrl: string;
	modelsSourceUrl?: string;
	modelId: string;
	knownModels?: Record<string, ModelInfo>;
	capabilities?: Llms.CatalogProviderCapability[];
	env?: readonly string[];
	client: Llms.ProviderClient;
	protocol?: Llms.ProviderProtocol;
}

function cloneKnownModels(
	models: Record<string, ModelInfo>,
): Record<string, ModelInfo> {
	return Object.fromEntries(
		Object.entries(models).map(([id, info]) => [id, { ...info }]),
	) as Record<string, ModelInfo>;
}

function isOpenAICompatibleManifest(
	manifest: BuiltInProviderManifest,
): boolean {
	if (manifest.baseUrl.length === 0) {
		return false;
	}
	switch (manifest.client) {
		case "openai-compatible":
		case "openai":
		case "openai-r1":
		case "fetch":
			return true;
		default:
			return manifest.protocol === "openai-chat";
	}
}

const BUILTIN_PROVIDER_MANIFESTS: BuiltInProviderManifest[] = Object.values(
	Llms.MODEL_COLLECTIONS_BY_PROVIDER_ID,
).map((collection) => ({
	id: collection.provider.id,
	baseUrl: collection.provider.baseUrl ?? "",
	modelsSourceUrl: collection.provider.modelsSourceUrl,
	modelId: collection.provider.defaultModelId,
	knownModels: cloneKnownModels(collection.models),
	capabilities: collection.provider.capabilities
		? [...collection.provider.capabilities]
		: undefined,
	env: collection.provider.env ? [...collection.provider.env] : undefined,
	client: collection.provider.client,
	protocol: collection.provider.protocol,
}));

const BUILTIN_PROVIDER_MANIFESTS_BY_ID: Record<
	string,
	BuiltInProviderManifest
> = Object.fromEntries(
	BUILTIN_PROVIDER_MANIFESTS.map((manifest) => [manifest.id, manifest]),
);

function getBuiltInProviderManifest(
	providerId: string,
): BuiltInProviderManifest | undefined {
	return BUILTIN_PROVIDER_MANIFESTS_BY_ID[providerId];
}

/**
 * The provider's model collection from the live registry, which includes
 * providers registered at runtime (custom `modelsSourceUrl` endpoints) on
 * top of the static built-in catalog. Endpoint-owned checks must consult
 * this rather than the static map alone, or a custom provider's
 * `modelsSourceUrl` is invisible and its endpoint is never probed.
 */
function resolveModelCollection(
	providerId: string,
): Llms.ModelCollection | undefined {
	return (
		Llms.MODEL_COLLECTIONS_BY_PROVIDER_ID[providerId] ??
		Llms.getProviderCollectionSync(providerId)
	);
}

function getOpenAICompatibleProviderManifests(): Record<
	string,
	BuiltInProviderManifest
> {
	return Object.fromEntries(
		Object.entries(BUILTIN_PROVIDER_MANIFESTS_BY_ID).filter(([, manifest]) =>
			isOpenAICompatibleManifest(manifest),
		),
	);
}

export interface ProviderDefaults {
	baseUrl?: string;
	modelId: string;
	knownModels?: Record<string, ModelInfo>;
	capabilities?: ProviderCapability[];
}

function toRuntimeCapabilities(
	capabilities: readonly Llms.CatalogProviderCapability[] = [],
): ProviderCapability[] | undefined {
	const next = capabilities.flatMap((capability) => {
		switch (capability) {
			case "reasoning":
			case "prompt-cache":
			case "tools":
			case "oauth":
				return [capability satisfies ProviderCapability];
			default:
				return [];
		}
	});
	return next.length > 0 ? next : undefined;
}

export const DEFAULT_MODELS_CATALOG_URL = "https://models.dev/api.json";
const DEFAULT_MODELS_CATALOG_CACHE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_PRIVATE_MODELS_CACHE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_PRIVATE_MODELS_REQUEST_TIMEOUT_MS = 5_000;

const MODELS_CATALOG_CACHE = new Map<
	string,
	{ expiresAt: number; data: Record<string, Record<string, ModelInfo>> }
>();
const MODELS_CATALOG_IN_FLIGHT = new Map<
	string,
	Promise<Record<string, Record<string, ModelInfo>>>
>();
const PRIVATE_MODELS_CACHE = new Map<
	string,
	{ expiresAt: number; data: Record<string, ModelInfo> }
>();
const PRIVATE_MODELS_IN_FLIGHT = new Map<
	string,
	Promise<Record<string, ModelInfo>>
>();

async function loadGeneratedProviderModels(): Promise<
	Record<string, Record<string, ModelInfo>>
> {
	return Llms.getGeneratedProviderModels();
}

async function mergeKnownModels(
	providerId: string,
	defaultKnownModels: Record<string, ModelInfo> = {},
	liveModels: Record<string, ModelInfo> = {},
	privateModels: Record<string, ModelInfo> = {},
	publicModels: Record<string, ModelInfo> = {},
	userKnownModels: Record<string, ModelInfo> = {},
): Promise<Record<string, ModelInfo>> {
	if (providerId === "litellm") {
		return Llms.sortModelsByReleaseDate(privateModels);
	}

	const generatedProviderModels = await loadGeneratedProviderModels();
	const generatedKeys = Llms.resolveProviderModelCatalogKeys(providerId);
	const generated = Object.assign(
		{},
		...generatedKeys.map(
			(generatedKey) => generatedProviderModels[generatedKey] ?? {},
		),
	);
	// For providers with a registered public model source (Ollama, LM Studio),
	// the live response is the authoritative list of what the user has
	// actually installed. Skip the bundled catalog so the picker doesn't
	// show models that aren't downloaded — even when the live fetch fails or
	// returns nothing. Falling back to the bundled (cloud) catalog here would
	// auto-select a model the user never installed (e.g. Ollama silently
	// defaulting to a cloud nemotron model when the local server is down).
	const hasPublicModelSource = Boolean(
		resolveModelCollection(providerId)?.provider.modelsSourceUrl,
	);
	if (hasPublicModelSource) {
		return Llms.sortModelsByReleaseDate({
			...publicModels,
			...userKnownModels,
		});
	}
	if (providerId === "openai-codex") {
		return Llms.sortModelsByReleaseDate({
			...defaultKnownModels,
			...Llms.filterOpenAICodexModels(liveModels),
			...publicModels,
			...userKnownModels,
		});
	}
	if (providerId === "cline-pass" && Object.keys(liveModels).length > 0) {
		// Keep the catalog's intentional order (pass models first, free models
		// after) instead of re-sorting by release date: the first live model is
		// the fallback default when the bundled default id rotates out of the
		// live list, and it must stay a subscription model, not a free one.
		return {
			...liveModels,
			...userKnownModels,
		};
	}
	const knownModelsWithoutUserOverrides = Llms.sortModelsByReleaseDate({
		...generated,
		...defaultKnownModels,
		...liveModels,
		...privateModels,
		...publicModels,
	});

	if (providerId === "hopline") {
		// Hopline recommendations can use Vercel-style ids while the broader
		// catalog includes OpenRouter aliases for the same models. Image-output
		// models are temporarily unavailable through Hopline's inference backend,
		// so filter them only at the Hopline catalog boundary. buildHoplineModels
		// applies the same restriction to the bundled catalog. User overrides are
		// also subject to this filter — the backend rejects image output
		// regardless of where the model was configured. Remove both filter call
		// sites together when the backend gains image-output support.
		return Llms.sortModelsByReleaseDate(
			Llms.filterImageOutputModels({
				...Llms.preferCanonicalModelIds(
					knownModelsWithoutUserOverrides,
					Llms.VERCEL_OPENROUTER_MODEL_ID_ALIAS_RULES,
				),
				...userKnownModels,
			}),
		);
	}

	return Llms.sortModelsByReleaseDate({
		...knownModelsWithoutUserOverrides,
		...userKnownModels,
	});
}

function resolveCatalogModels(
	providerId: string,
	modelsByProviderId: Record<string, Record<string, ModelInfo>>,
): Record<string, ModelInfo> {
	// Runtime provider ids do not always match catalog keys. For example,
	// Hopline uses OpenRouter-backed catalog models, so live catalog lookups must
	// apply the same key mapping as generated catalog lookups.
	const catalogKeys = Llms.resolveProviderModelCatalogKeys(providerId);
	return Object.assign(
		{},
		...catalogKeys.map((catalogKey) => modelsByProviderId[catalogKey] ?? {}),
	);
}

function normalizeBaseUrl(baseUrl: string | undefined): string {
	const value = baseUrl?.trim();
	return value && value.length > 0 ? value : "";
}

function resolveAuthToken(
	config: Pick<ProviderConfig, "apiKey" | "accessToken">,
): string | undefined {
	const token = config.apiKey?.trim() || config.accessToken?.trim();
	return token && token.length > 0 ? token : undefined;
}

function fingerprint(value: string): string {
	let hash = 2166136261;
	for (let i = 0; i < value.length; i += 1) {
		hash ^= value.charCodeAt(i);
		hash +=
			(hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
	}
	return (hash >>> 0).toString(16);
}

function resolvePrivateCacheKey(
	providerId: string,
	config: ProviderConfig,
): string {
	return `${providerId}:${normalizeBaseUrl(config.baseUrl)}:${fingerprint(resolveAuthToken(config) ?? "")}`;
}

async function fetchWithTimeout(
	input: string,
	init: RequestInit,
	timeoutMs = DEFAULT_PRIVATE_MODELS_REQUEST_TIMEOUT_MS,
): Promise<Response> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		return await fetch(input, {
			...init,
			signal: controller.signal,
		});
	} finally {
		clearTimeout(timer);
	}
}

function includeCapability(
	capabilities: NonNullable<ModelInfo["capabilities"]>,
	capability: NonNullable<ModelInfo["capabilities"]>[number],
	when: boolean,
): void {
	if (when && !capabilities.includes(capability)) {
		capabilities.push(capability);
	}
}

function buildModelFromPrivateSource(
	id: string,
	input: {
		name?: string;
		contextWindow?: number;
		maxInputTokens?: number;
		maxTokens?: number;
		supportsImages?: boolean;
		supportsPromptCache?: boolean;
		supportsReasoning?: boolean;
		releaseDate?: string;
	},
): ModelInfo {
	const capabilities: NonNullable<ModelInfo["capabilities"]> = [
		"streaming",
		"tools",
	];
	includeCapability(capabilities, "images", Boolean(input.supportsImages));
	includeCapability(
		capabilities,
		"prompt-cache",
		Boolean(input.supportsPromptCache),
	);
	includeCapability(
		capabilities,
		"reasoning",
		Boolean(input.supportsReasoning),
	);
	return {
		id,
		name: input.name ?? id,
		contextWindow: input.contextWindow,
		maxInputTokens: input.maxInputTokens,
		maxTokens: input.maxTokens,
		capabilities,
		releaseDate: input.releaseDate,
		status: "active",
	};
}

interface BasetenModelResponse {
	id?: string;
	object?: string;
	supported_features?: string[];
	context_length?: number;
	max_completion_tokens?: number;
}

async function fetchBasetenPrivateModels(
	_config: ProviderConfig,
	token: string,
): Promise<Record<string, ModelInfo>> {
	const response = await fetchWithTimeout(
		"https://inference.baseten.co/v1/models",
		{
			method: "GET",
			headers: {
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
			},
		},
	);
	if (!response.ok) {
		throw new Error(`Baseten model refresh failed: HTTP ${response.status}`);
	}

	const payload = (await response.json()) as { data?: BasetenModelResponse[] };
	const entries = payload?.data ?? [];
	const models: Record<string, ModelInfo> = {};
	for (const model of entries) {
		const id = model.id?.trim();
		if (!id) {
			continue;
		}
		if (
			id.includes("whisper") ||
			id.includes("tts") ||
			id.includes("embedding")
		) {
			continue;
		}
		const features = model.supported_features ?? [];
		models[id] = buildModelFromPrivateSource(id, {
			name: id,
			contextWindow: model.context_length,
			maxInputTokens: model.context_length,
			maxTokens: model.max_completion_tokens,
			supportsReasoning:
				features.includes("reasoning") || features.includes("reasoning_effort"),
			supportsImages: false,
		});
	}
	return models;
}

interface HicapModelResponse {
	id?: string;
}

interface PoolsideModelResponse {
	id?: string;
	name?: string;
	description?: string;
	context_length?: number;
	max_completion_tokens?: number;
	supported_features?: string[];
	supported_sampling_parameters?: string[];
	input_modalities?: string[];
	pricing?: {
		prompt?: number | string;
		completion?: number | string;
	};
}

function parseOptionalNumber(
	value: number | string | undefined,
): number | undefined {
	if (typeof value === "number") {
		return Number.isFinite(value) ? value : undefined;
	}
	if (typeof value === "string") {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : undefined;
	}
	return undefined;
}

async function fetchHicapPrivateModels(
	_config: ProviderConfig,
	token: string,
): Promise<Record<string, ModelInfo>> {
	const response = await fetchWithTimeout(
		"https://api.hicap.ai/v2/openai/models",
		{
			method: "GET",
			headers: {
				"api-key": token,
			},
		},
	);
	if (!response.ok) {
		throw new Error(`Hicap model refresh failed: HTTP ${response.status}`);
	}

	const payload = (await response.json()) as { data?: HicapModelResponse[] };
	const entries = payload?.data ?? [];
	const models: Record<string, ModelInfo> = {};
	for (const model of entries) {
		const id = model.id?.trim();
		if (!id) {
			continue;
		}
		models[id] = buildModelFromPrivateSource(id, {
			name: id,
			maxInputTokens: 128_000,
			supportsImages: true,
			supportsPromptCache: true,
		});
	}
	return models;
}

async function fetchPoolsidePrivateModels(
	config: ProviderConfig,
	token: string,
): Promise<Record<string, ModelInfo>> {
	const baseUrl =
		normalizeBaseUrl(config.baseUrl) || "https://inference.poolside.ai/v1";
	const endpoint = `${baseUrl.replace(/\/+$/, "")}/models`;
	const response = await fetchWithTimeout(endpoint, {
		method: "GET",
		headers: {
			Authorization: `Bearer ${token}`,
			accept: "application/json",
		},
	});
	if (!response.ok) {
		throw new Error(`Poolside model refresh failed: HTTP ${response.status}`);
	}

	const payload = (await response.json()) as { data?: PoolsideModelResponse[] };
	const entries = payload?.data ?? [];
	const models: Record<string, ModelInfo> = {};
	for (const model of entries) {
		const id = model.id?.trim();
		if (!id) {
			continue;
		}

		const supportedFeatures = model.supported_features ?? [];
		const supportedSamplingParameters =
			model.supported_sampling_parameters ?? [];
		const inputModalities = model.input_modalities ?? [];
		const capabilities: NonNullable<ModelInfo["capabilities"]> = ["streaming"];
		includeCapability(
			capabilities,
			"tools",
			supportedFeatures.includes("tools"),
		);
		includeCapability(
			capabilities,
			"reasoning",
			supportedFeatures.includes("reasoning"),
		);
		includeCapability(
			capabilities,
			"temperature",
			supportedSamplingParameters.includes("temperature"),
		);
		includeCapability(
			capabilities,
			"images",
			inputModalities.includes("image"),
		);

		const pricing = {
			input: parseOptionalNumber(model.pricing?.prompt),
			output: parseOptionalNumber(model.pricing?.completion),
		};
		models[id] = {
			id,
			name: model.name ?? id,
			description: model.description,
			contextWindow: model.context_length,
			maxInputTokens: model.context_length,
			maxTokens: model.max_completion_tokens,
			capabilities,
			pricing:
				pricing.input !== undefined || pricing.output !== undefined
					? pricing
					: undefined,
			status: "active",
		};
	}
	return models;
}

interface LiteLlmModelInfoResponse {
	model_name?: string;
	litellm_params?: {
		model?: string;
	};
	model_info?: {
		max_output_tokens?: number | null;
		max_tokens?: number | null;
		max_input_tokens?: number | null;
		supports_vision?: boolean;
		supports_prompt_caching?: boolean;
		supports_reasoning?: boolean;
	};
}

function normalizeLiteLlmBaseUrl(baseUrl: string | undefined): string {
	const normalized = normalizeBaseUrl(baseUrl).replace(/\/+$/, "");
	if (!normalized) {
		return "http://localhost:4000";
	}
	return normalized.endsWith("/v1") ? normalized.slice(0, -3) : normalized;
}

function buildLiteLlmModelInfoUrls(baseUrl: string): string[] {
	return [`${baseUrl}/v1/model/info`, `${baseUrl}/model/info`];
}

async function describeLiteLlmHttpFailure(response: Response): Promise<string> {
	const body = (await response.text().catch(() => ""))
		.replace(/\s+/g, " ")
		.trim();
	const bodyLimit = 500;
	const bodyText = body
		? `: ${body.slice(0, bodyLimit)}${body.length > bodyLimit ? "..." : ""}`
		: "";
	return `HTTP ${response.status}${bodyText}`;
}

async function fetchLiteLlmPrivateModels(
	config: ProviderConfig,
	token: string,
): Promise<Record<string, ModelInfo>> {
	const baseUrl = normalizeLiteLlmBaseUrl(config.baseUrl);
	const failures: string[] = [];
	const authHeaders = [
		["x-litellm-api-key", { "x-litellm-api-key": token }],
		["Authorization", { Authorization: `Bearer ${token}` }],
	] as const;

	for (const endpoint of buildLiteLlmModelInfoUrls(baseUrl)) {
		for (const [authLabel, authHeader] of authHeaders) {
			try {
				const response = await fetchWithTimeout(endpoint, {
					method: "GET",
					headers: {
						accept: "application/json",
						...authHeader,
					},
				});

				if (response.ok) {
					const payload = (await response.json()) as {
						data?: LiteLlmModelInfoResponse[];
					};
					const entries = payload?.data ?? [];
					const models: Record<string, ModelInfo> = {};
					for (const model of entries) {
						const displayName = model.model_name?.trim();
						const actualModelId = model.litellm_params?.model?.trim();
						const modelId = actualModelId || displayName;
						if (!modelId) {
							continue;
						}
						const info = model.model_info;
						const maxInputTokens =
							info?.max_input_tokens ??
							(info?.max_output_tokens == null
								? (info?.max_tokens ?? undefined)
								: undefined);
						const converted = buildModelFromPrivateSource(modelId, {
							name: displayName ?? modelId,
							maxTokens:
								info?.max_output_tokens ?? info?.max_tokens ?? undefined,
							maxInputTokens,
							supportsImages: info?.supports_vision,
							supportsPromptCache: info?.supports_prompt_caching,
							supportsReasoning: info?.supports_reasoning,
						});
						models[modelId] = converted;
						if (displayName) {
							models[displayName] = {
								...converted,
								id: displayName,
								name: displayName,
							};
						}
					}
					return models;
				}

				failures.push(
					`${new URL(endpoint).pathname} (${authLabel}): ${await describeLiteLlmHttpFailure(response)}`,
				);
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				failures.push(
					`${new URL(endpoint).pathname} (${authLabel}): ${message}`,
				);
			}
		}
	}

	throw new Error(
		`LiteLLM model refresh failed. Attempts: ${failures.join("; ")}`,
	);
}

type PrivateProviderModelFetcher = (
	config: ProviderConfig,
	token: string,
) => Promise<Record<string, ModelInfo>>;

const PRIVATE_PROVIDER_MODEL_FETCHERS: Record<
	string,
	PrivateProviderModelFetcher
> = {
	baseten: fetchBasetenPrivateModels,
	hicap: fetchHicapPrivateModels,
	litellm: fetchLiteLlmPrivateModels,
	poolside: fetchPoolsidePrivateModels,
};

/**
 * Whether a provider's model catalog comes from the customer's configured
 * endpoint rather than a shared public catalog.
 *
 * Keep this derived from the fetcher registry so host consumers cannot drift
 * from the providers whose live metadata is endpoint-specific.
 */
export function isPrivateModelCatalogProvider(providerId: string): boolean {
	return Object.hasOwn(PRIVATE_PROVIDER_MODEL_FETCHERS, providerId);
}

const PUBLIC_MODELS_CACHE = new Map<
	string,
	{ data: Record<string, ModelInfo>; expiresAt: number }
>();
const PUBLIC_MODELS_IN_FLIGHT = new Map<
	string,
	Promise<Record<string, ModelInfo>>
>();

function resolvePublicCacheKey(
	providerId: string,
	config: ProviderConfig,
): string {
	return `${resolvePrivateCacheKey(providerId, config)}:${fingerprint(JSON.stringify(config.headers ?? {}))}`;
}

interface ServerPropsInfo {
	contextSize?: number;
	/** Server-wide vision flag from `/props` (`modalities.vision`). */
	supportsImages?: boolean;
}

/**
 * Best-effort probe of an endpoint's root `/props` endpoint. Some
 * inference servers (llama.cpp) report the loaded model's context size
 * (`default_generation_settings.n_ctx`) and whether a multimodal
 * projector is loaded (`modalities.vision`) there, even though their
 * OpenAI-compatible `/v1/models` lists bare ids or carries no modality
 * signal on older builds. Recognize the response by shape only, and
 * never fail the model list when the endpoint has no such route or the
 * probe times out.
 */
async function fetchServerProps(
	sourceUrl: string,
	auth: ModelSourceAuth,
): Promise<ServerPropsInfo | undefined> {
	let origin: string;
	try {
		origin = new URL(sourceUrl).origin;
	} catch {
		return undefined;
	}
	const headers = new Headers();
	let hasHeaders = false;
	try {
		if (auth.baseUrl && new URL(auth.baseUrl).origin === origin) {
			if (auth.apiKey?.trim()) {
				headers.set("Authorization", `Bearer ${auth.apiKey.trim()}`);
				hasHeaders = true;
			}
			for (const [name, value] of Object.entries(auth.headers ?? {})) {
				headers.set(name, value);
				hasHeaders = true;
			}
		}
	} catch {
		// A bad baseUrl cannot establish trust; probe unauthenticated.
	}
	try {
		const response = await fetch(`${origin}/props`, {
			method: "GET",
			...(hasHeaders ? { headers, redirect: "error" as const } : {}),
			signal: AbortSignal.timeout(3_000),
		});
		if (!response.ok) return undefined;
		const payload = (await response.json()) as {
			default_generation_settings?: { n_ctx?: unknown };
			n_ctx?: unknown;
			modalities?: unknown;
		};
		let contextSize: number | undefined;
		for (const candidate of [
			payload.default_generation_settings?.n_ctx,
			payload.n_ctx,
		]) {
			if (typeof candidate === "number" && candidate > 0) {
				contextSize = candidate;
				break;
			}
		}
		// llama.cpp reports input modalities as `{ vision, video, audio }`
		// booleans; accept a bare string list as well, shape-only.
		const modalities = payload.modalities;
		const supportsImages =
			(modalities !== null &&
				typeof modalities === "object" &&
				!Array.isArray(modalities) &&
				(modalities as { vision?: unknown }).vision === true) ||
			(Array.isArray(modalities) &&
				modalities.some(
					(token) =>
						typeof token === "string" &&
						(token.toLowerCase() === "image" ||
							token.toLowerCase() === "vision"),
				));
		if (contextSize === undefined && !supportsImages) return undefined;
		return {
			...(contextSize !== undefined ? { contextSize } : {}),
			...(supportsImages ? { supportsImages: true } : {}),
		};
	} catch {
		return undefined;
	}
}

/**
 * Ollama reports no context size on `/api/tags`; the loaded model's
 * context length lives in `/api/show` under `model_info` keys ending in
 * `.context_length` (or a `num_ctx` parameter). Probe one model at a
 * time, sequentially, and never fail the model list when the endpoint
 * has no such route.
 */
async function fetchOllamaContextSize(
	sourceUrl: string,
	modelId: string,
	auth: ModelSourceAuth,
): Promise<number | undefined> {
	let origin: string;
	try {
		origin = new URL(sourceUrl).origin;
	} catch {
		return undefined;
	}
	const headers = new Headers();
	let hasHeaders = false;
	try {
		if (auth.baseUrl && new URL(auth.baseUrl).origin === origin) {
			if (auth.apiKey?.trim()) {
				headers.set("Authorization", `Bearer ${auth.apiKey.trim()}`);
				hasHeaders = true;
			}
			for (const [name, value] of Object.entries(auth.headers ?? {})) {
				headers.set(name, value);
				hasHeaders = true;
			}
		}
	} catch {
		// A bad baseUrl cannot establish trust; probe unauthenticated.
	}
	try {
		const response = await fetch(`${origin}/api/show`, {
			method: "POST",
			...(hasHeaders ? { headers, redirect: "error" as const } : {}),
			body: JSON.stringify({ name: modelId }),
			signal: AbortSignal.timeout(3_000),
		});
		if (!response.ok) return undefined;
		const payload = (await response.json()) as {
			model_info?: Record<string, unknown>;
			parameters?: unknown;
		};
		for (const [key, value] of Object.entries(payload.model_info ?? {})) {
			if (
				key.endsWith(".context_length") &&
				typeof value === "number" &&
				value > 0
			) {
				return Math.floor(value);
			}
		}
		if (typeof payload.parameters === "string") {
			const match = /(?:^|\n)num_ctx\s+(\d+)/.exec(payload.parameters);
			if (match) {
				const parsed = Number(match[1]);
				if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
			}
		}
		return undefined;
	} catch {
		return undefined;
	}
}

async function getPublicProviderModels(
	providerId: string,
	modelCatalog: ModelCatalogConfig | undefined,
	config: ProviderConfig,
): Promise<Record<string, ModelInfo>> {
	const collection = resolveModelCollection(providerId);
	const sourceUrl = resolveModelsSourceUrl(
		config.baseUrl,
		collection?.provider.baseUrl,
		collection?.provider.modelsSourceUrl,
	);
	if (!sourceUrl) {
		return {};
	}
	const cacheTtlMs =
		modelCatalog?.cacheTtlMs ?? DEFAULT_PRIVATE_MODELS_CACHE_TTL_MS;
	const cacheKey = `${resolvePublicCacheKey(providerId, config)}:${sourceUrl}`;
	const now = Date.now();

	// A manual refresh re-probes the endpoint instead of serving the
	// cached snapshot captured at first startup.
	if (!modelCatalog?.refresh) {
		const cached = PUBLIC_MODELS_CACHE.get(cacheKey);
		if (cached && cached.expiresAt > now) {
			return cached.data;
		}
	}

	const inFlight = PUBLIC_MODELS_IN_FLIGHT.get(cacheKey);
	if (inFlight) {
		return inFlight;
	}

	const auth: ModelSourceAuth = {
		baseUrl: config.baseUrl ?? collection?.provider.baseUrl,
		apiKey: resolveAuthToken(config),
		headers: config.headers,
	};
	const request = fetchModelEntriesFromSource(sourceUrl, providerId, auth)
		.then(async (entries) => {
			// Resolve each model's context window sequentially, first hit
			// wins: bundled catalog metadata, then the context size the
			// models-source entry itself reports (llama.cpp/llama-swap
			// `context_length`, vLLM `max_model_len`, LM Studio
			// `max_context_length`, ...), then the server's `/props`
			// `n_ctx` (llama.cpp), then Ollama's `/api/show` per model.
			// Without this, endpoint-discovered models never carry a
			// contextWindow and the context-usage ring stays hidden even
			// though the model is usable.
			//
			// Probe `/props` for image support too, but only when the
			// server lists a single model: `/props` describes the one
			// loaded model, so its `modalities.vision` must not be
			// smeared onto unrelated entries of a multi-model source.
			// This covers llama.cpp builds whose `/v1/models` entries
			// carry `meta.n_ctx` but no `architecture.input_modalities`.
			const bundled = collection?.models;
			const needsServerProbe =
				entries.some(
					(entry) =>
						bundled?.[entry.id]?.contextWindow === undefined &&
						entry.contextWindow === undefined,
				) ||
				(entries.length === 1 &&
					entries[0]?.supportsImages === undefined &&
					entries[0]?.isLlamaCpp);
			const serverProps = needsServerProbe
				? await fetchServerProps(sourceUrl, auth)
				: undefined;
			const serverContextSize = serverProps?.contextSize;
			let isOllamaSource = false;
			try {
				isOllamaSource = new URL(sourceUrl).pathname
					.replace(/\/+$/, "")
					.endsWith("/api/tags");
			} catch {
				isOllamaSource = false;
			}
			const data: Record<string, ModelInfo> = {};
			for (const entry of entries) {
				const known = bundled?.[entry.id];
				let contextWindow = known?.contextWindow ?? entry.contextWindow;
				if (contextWindow === undefined && serverContextSize !== undefined) {
					contextWindow = serverContextSize;
				}
				if (contextWindow === undefined && isOllamaSource) {
					contextWindow = await fetchOllamaContextSize(
						sourceUrl,
						entry.id,
						auth,
					);
				}
				data[entry.id] = buildModelFromPrivateSource(entry.id, {
					name: known?.name ?? entry.id,
					...(contextWindow !== undefined ? { contextWindow } : {}),
					...(known?.maxInputTokens !== undefined
						? { maxInputTokens: known.maxInputTokens }
						: {}),
					...(known?.maxTokens !== undefined
						? { maxTokens: known.maxTokens }
						: {}),
					// Server-reported flags for this loaded model win; fall back
					// to the bundled catalog's capability list. Neither source
					// asserting a capability must not read as "unsupported" —
					// leave it unset and the model keeps the base capabilities.
					...(entry.supportsReasoning ??
					known?.capabilities?.includes("reasoning")
						? { supportsReasoning: true }
						: {}),
					...(entry.supportsImages ??
						// `/props` describes the single loaded model only.
						(entries.length === 1 && serverProps?.supportsImages) ??
					known?.capabilities?.includes("images")
						? { supportsImages: true }
						: {}),
					...(known?.releaseDate ? { releaseDate: known.releaseDate } : {}),
				});
			}
			PUBLIC_MODELS_CACHE.set(cacheKey, {
				data,
				expiresAt: now + cacheTtlMs,
			});
			return data;
		})
		.finally(() => {
			PUBLIC_MODELS_IN_FLIGHT.delete(cacheKey);
		});

	PUBLIC_MODELS_IN_FLIGHT.set(cacheKey, request);
	return request;
}

export function clearPublicModelsCatalogCache(): void {
	PUBLIC_MODELS_CACHE.clear();
	PUBLIC_MODELS_IN_FLIGHT.clear();
}

async function fetchPrivateProviderModels(
	providerId: string,
	config: ProviderConfig,
): Promise<Record<string, ModelInfo>> {
	const token = resolveAuthToken(config);
	if (!token) {
		return {};
	}

	const fetcher = PRIVATE_PROVIDER_MODEL_FETCHERS[providerId];
	if (!fetcher) {
		return {};
	}
	return fetcher(config, token);
}

function shouldLoadPrivateModels(
	providerId: string,
	modelCatalog: ModelCatalogConfig | undefined,
	config: ProviderConfig | undefined,
): boolean {
	if (!config) {
		return false;
	}
	if (!PRIVATE_PROVIDER_MODEL_FETCHERS[providerId]) {
		return false;
	}
	if (modelCatalog?.loadPrivateOnAuth === false) {
		return false;
	}
	return Boolean(resolveAuthToken(config));
}

async function getPrivateProviderModels(
	providerId: string,
	modelCatalog: ModelCatalogConfig | undefined,
	config: ProviderConfig,
): Promise<Record<string, ModelInfo>> {
	const cacheTtlMs =
		modelCatalog?.cacheTtlMs ?? DEFAULT_PRIVATE_MODELS_CACHE_TTL_MS;
	const cacheKey = resolvePrivateCacheKey(providerId, config);
	const now = Date.now();

	// A manual refresh re-probes the endpoint instead of serving the
	// cached snapshot captured at first startup.
	if (!modelCatalog?.refresh) {
		const cached = PRIVATE_MODELS_CACHE.get(cacheKey);
		if (cached && cached.expiresAt > now) {
			return cached.data;
		}
	}

	const inFlight = PRIVATE_MODELS_IN_FLIGHT.get(cacheKey);
	if (inFlight) {
		return inFlight;
	}

	const request = fetchPrivateProviderModels(providerId, config)
		.then((data) => {
			PRIVATE_MODELS_CACHE.set(cacheKey, {
				data,
				expiresAt: now + cacheTtlMs,
			});
			return data;
		})
		.finally(() => {
			PRIVATE_MODELS_IN_FLIGHT.delete(cacheKey);
		});

	PRIVATE_MODELS_IN_FLIGHT.set(cacheKey, request);
	return request;
}

async function fetchLiveModelsCatalog(
	url: string,
	includeHoplineCloudModels: boolean,
): Promise<Record<string, Record<string, ModelInfo>>> {
	// Bound both catalog sources, including response-body reads, while keeping
	// any cancellation supplied by the source fetcher.
	const fetchWithTimeout = Object.assign(
		(...args: Parameters<typeof fetch>) => {
			const [input, init] = args;
			const timeout = AbortSignal.timeout(
				DEFAULT_PRIVATE_MODELS_REQUEST_TIMEOUT_MS,
			);
			const signal = init?.signal
				? AbortSignal.any([init.signal, timeout])
				: timeout;
			return globalThis.fetch(input, { ...init, signal });
		},
		globalThis.fetch,
	);
	return Llms.fetchLiveProviderModels(url, fetchWithTimeout, {
		includeHoplineCloudModels,
	});
}

export async function getLiveModelsCatalog(
	options: Pick<
		ModelCatalogConfig,
		"url" | "cacheTtlMs" | "includeHoplineCloudModels" | "refresh"
	> = {},
): Promise<Record<string, Record<string, ModelInfo>>> {
	const url = options.url ?? DEFAULT_MODELS_CATALOG_URL;
	const cacheTtlMs = options.cacheTtlMs ?? DEFAULT_MODELS_CATALOG_CACHE_TTL_MS;
	const includeHoplineCloudModels = options.includeHoplineCloudModels === true;
	const cacheKey = `${url}\0cloud=${includeHoplineCloudModels}`;
	const now = Date.now();

	// A manual refresh re-fetches the shared feed instead of serving the
	// cached snapshot captured at first startup.
	if (!options.refresh) {
		const cached = MODELS_CATALOG_CACHE.get(cacheKey);
		if (cached && cached.expiresAt > now) {
			return cached.data;
		}
	}

	const inFlight = MODELS_CATALOG_IN_FLIGHT.get(cacheKey);
	if (inFlight) {
		return inFlight;
	}

	const request = fetchLiveModelsCatalog(url, includeHoplineCloudModels)
		.then((data) => {
			MODELS_CATALOG_CACHE.set(cacheKey, {
				data,
				expiresAt: now + cacheTtlMs,
			});
			return data;
		})
		.finally(() => {
			MODELS_CATALOG_IN_FLIGHT.delete(cacheKey);
		});

	MODELS_CATALOG_IN_FLIGHT.set(cacheKey, request);
	return request;
}

export function clearLiveModelsCatalogCache(url?: string): void {
	if (url) {
		for (const includeHoplineCloudModels of [false, true]) {
			const cacheKey = `${url}\0cloud=${includeHoplineCloudModels}`;
			MODELS_CATALOG_CACHE.delete(cacheKey);
			MODELS_CATALOG_IN_FLIGHT.delete(cacheKey);
		}
		return;
	}

	MODELS_CATALOG_CACHE.clear();
	MODELS_CATALOG_IN_FLIGHT.clear();
}

export function clearPrivateModelsCatalogCache(): void {
	PRIVATE_MODELS_CACHE.clear();
	PRIVATE_MODELS_IN_FLIGHT.clear();
}

function toRuntimeProviderDefaults(
	manifests: ReturnType<typeof getOpenAICompatibleProviderManifests>,
): Record<string, ProviderDefaults> {
	return Object.fromEntries(
		Object.entries(manifests).map(([providerId, manifest]) => [
			providerId,
			{
				baseUrl: manifest.baseUrl,
				modelId: manifest.modelId,
				capabilities: toRuntimeCapabilities(manifest.capabilities),
			},
		]),
	);
}

export const OPENAI_COMPATIBLE_PROVIDERS: Record<string, ProviderDefaults> =
	toRuntimeProviderDefaults(getOpenAICompatibleProviderManifests());

export function getProviderConfig(
	providerId: string,
): ProviderDefaults | undefined {
	const manifest = getBuiltInProviderManifest(providerId);
	if (manifest) {
		return {
			baseUrl: manifest.baseUrl || undefined,
			modelId: manifest.modelId,
			knownModels: manifest.knownModels,
			capabilities: toRuntimeCapabilities(manifest.capabilities),
		};
	}

	// Providers registered at runtime (custom `modelsSourceUrl` endpoints)
	// have no static manifest, but their live collection carries the same
	// base URL, default model, and stored models. Synthesizing defaults
	// from it lets `resolveProviderConfig` probe the endpoint (and pick up
	// server-reported context windows) instead of returning undefined and
	// leaving the picker on the stored, context-free model list.
	const collection = Llms.getProviderCollectionSync(providerId);
	if (!collection) {
		return undefined;
	}
	return {
		baseUrl: collection.provider.baseUrl || undefined,
		modelId: collection.provider.defaultModelId,
		knownModels: cloneKnownModels(collection.models),
		capabilities: toRuntimeCapabilities(collection.provider.capabilities ?? []),
	};
}

export async function resolveProviderConfig(
	providerId: string,
	modelCatalog?: ModelCatalogConfig,
	config?: ProviderConfig,
): Promise<ProviderDefaults | undefined> {
	const defaults = getProviderConfig(providerId);
	if (!defaults) {
		return undefined;
	}

	try {
		const liveCatalog = modelCatalog?.loadLatestOnInit
			? await getLiveModelsCatalog(modelCatalog)
			: undefined;
		const liveModels = liveCatalog
			? resolveCatalogModels(providerId, liveCatalog)
			: {};
		const privateModels =
			config && shouldLoadPrivateModels(providerId, modelCatalog, config)
				? await getPrivateProviderModels(providerId, modelCatalog, config)
				: {};
		// Live model sources (optionally authenticated) run whenever `modelsSourceUrl` is
		// registered for the provider — even if the caller didn't pass a
		// `config`. Falls back to the spec's default base URL so a fresh install
		// still hits the default local model endpoint. Unless the caller opted
		// into `failOnError`, failures are swallowed below so an unreachable
		// server just leaves the picker on the bundled catalog.
		const hasPublicModelSource = Boolean(
			resolveModelCollection(providerId)?.provider.modelsSourceUrl,
		);
		const publicConfig: ProviderConfig | undefined = hasPublicModelSource
			? (config ?? {
					providerId: providerId as ProviderConfig["providerId"],
					modelId: defaults.modelId,
					baseUrl: defaults.baseUrl,
				})
			: config;
		const publicModels = publicConfig
			? await getPublicProviderModels(
					providerId,
					modelCatalog,
					publicConfig,
				).catch((error: unknown) => {
					if (modelCatalog?.failOnError) throw error;
					return {};
				})
			: {};
		const knownModels = await mergeKnownModels(
			providerId,
			defaults.knownModels,
			liveModels,
			privateModels,
			publicModels,
			config?.knownModels,
		);

		return {
			...defaults,
			knownModels,
		};
	} catch (error) {
		if (modelCatalog?.failOnError) {
			throw error;
		}
		if (providerId === "litellm") {
			return {
				...defaults,
				knownModels: {},
			};
		}
		return defaults;
	}
}
