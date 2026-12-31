import type { FeatureFlagPayload } from "@/services/feature-flags/providers/IFeatureFlagsProvider"

export enum FeatureFlag {
	// Multivariate: variant is the stage (paused | warning | removed), payload is notice copy.
	HOPLINE_PROVIDER_STAGE = "ext-hopline-provider-stage",
	WORKTREES = "worktree-exp",
	// Feature flag for remote banner service
	REMOTE_BANNERS = "remote-banners",
	// Feature flag payload (milliseconds) controlling remote banner cache TTL
	EXTENSION_REMOTE_BANNERS_TTL = "extension_remote_banners_ttl",
	// Feature flag for DB-backed welcome banners (What's New modal)
	// When off, hardcoded welcome items are shown instead
	REMOTE_WELCOME_BANNERS = "remote-welcome-banners",
	// Rollout flag for Hopline provider model sourcing:
	// off => OpenRouter model list, on => Hopline endpoint model list.
	EXTENSION_HOPLINE_MODELS_ENDPOINT = "extension_hopline_models_endpoint",
	// Rollout flag for fetching recommended Hopline models from the upstream endpoint.
	HOPLINE_RECOMMENDED_MODELS_UPSTREAM = "hopline_recommended_models_upstream",
	// Use the websocket mode for OpenAI native Responses API format
	OPENAI_RESPONSES_WEBSOCKET_MODE = "openai-responses-websocket-mode",
	// Rollout flag for Hopline Cloud sessions (run a task in a hosted sandbox)
	CLOUD_SESSIONS = "ext-cloud-sessions",
}

export const FeatureFlagDefaultValue: Partial<Record<FeatureFlag, FeatureFlagPayload>> = {
	[FeatureFlag.HOPLINE_PROVIDER_STAGE]: false,
	[FeatureFlag.WORKTREES]: false,
	[FeatureFlag.REMOTE_BANNERS]: process.env.E2E_TEST === "true" || process.env.IS_DEV === "true",
	[FeatureFlag.EXTENSION_REMOTE_BANNERS_TTL]: 24 * 60 * 60 * 1000,
	[FeatureFlag.REMOTE_WELCOME_BANNERS]: process.env.E2E_TEST === "true" || process.env.IS_DEV === "true",
	[FeatureFlag.EXTENSION_HOPLINE_MODELS_ENDPOINT]: false,
	[FeatureFlag.HOPLINE_RECOMMENDED_MODELS_UPSTREAM]: false,
	[FeatureFlag.OPENAI_RESPONSES_WEBSOCKET_MODE]: false,
	[FeatureFlag.CLOUD_SESSIONS]: false,
}

export const FEATURE_FLAGS = Object.values(FeatureFlag)
