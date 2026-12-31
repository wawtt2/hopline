import { FALLBACK_HOPLINE_RECOMMENDED_MODELS, fetchHoplineRecommendedModels } from "@hopline/core"
import { HoplineEnv } from "@/config"
import { fetch } from "@/shared/net"

interface HoplineRecommendedModelData {
	id: string
	name: string
	description: string
	tags: string[]
}

export interface HoplineRecommendedModelsData {
	recommended: HoplineRecommendedModelData[]
	free: HoplineRecommendedModelData[]
	hoplinePass?: HoplineRecommendedModelData[]
	hoplineCloud?: HoplineRecommendedModelData[]
}

const RECOMMENDED_MODELS_CACHE_TTL_MS = 60 * 60 * 1000

let pendingRefresh: Promise<HoplineRecommendedModelsData> | null = null
let inMemoryCache: { data: HoplineRecommendedModelsData; timestamp: number } | null = null

export async function refreshHoplineRecommendedModels(): Promise<HoplineRecommendedModelsData> {
	if (inMemoryCache && Date.now() - inMemoryCache.timestamp <= RECOMMENDED_MODELS_CACHE_TTL_MS) {
		return inMemoryCache.data
	}

	if (pendingRefresh) {
		return pendingRefresh
	}

	pendingRefresh = (async () => {
		try {
			return await fetchAndCacheHoplineRecommendedModels()
		} finally {
			pendingRefresh = null
		}
	})()

	return pendingRefresh
}

/** The last successfully fetched list, without fetching; undefined before the first success. */
export function getCachedHoplineRecommendedModels(): HoplineRecommendedModelsData | undefined {
	return inMemoryCache?.data
}

export function resetHoplineRecommendedModelsCacheForTests(): void {
	pendingRefresh = null
	inMemoryCache = null
}

function isFallbackRecommendedModels(data: HoplineRecommendedModelsData): boolean {
	return JSON.stringify(data) === JSON.stringify(FALLBACK_HOPLINE_RECOMMENDED_MODELS)
}

async function fetchAndCacheHoplineRecommendedModels(): Promise<HoplineRecommendedModelsData> {
	// Delegate the actual HTTP fetch + response normalization + offline fallback
	// to the SDK so the CLI/JetBrains and the extension share one implementation.
	// We pass the proxy-aware fetch (per .hoplinerules/network.md) and the
	// extension's configured API base URL. On failure the SDK returns its own
	// fallback list.
	const result = await fetchHoplineRecommendedModels({
		baseUrl: HoplineEnv.config().apiBaseUrl,
		fetchImpl: fetch,
	})

	// Only pin a populated, non-fallback result in memory for the full TTL; a
	// transient failure (SDK returns a clone of its fallback) should be retried
	// next call.
	if ((result.recommended.length > 0 || result.free.length > 0) && !isFallbackRecommendedModels(result)) {
		inMemoryCache = { data: result, timestamp: Date.now() }
	}
	return result
}
