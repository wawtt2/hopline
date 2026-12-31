import { Mode } from "../storage/types"

export interface HoplineMessageModelInfo {
	modelId: string
	providerId: string
	mode: Mode
}

interface HoplineTokensInfo {
	prompt: number // Total input tokens (includes cached + non-cached)
	completion: number // Total output tokens
	cached: number // Subset of prompt_tokens that were cache hits
}

export interface HoplineMessageMetricsInfo {
	tokens?: HoplineTokensInfo
	cost?: number // Monetary cost for this turn
}
