import { type HoplineProviderStage, hoplineProviderStageTitle } from "@hopline/shared/browser"

export {
	HOPLINE_CREDIT_PURCHASES_ENDED,
	CLINE_PASS_CLOSED,
	type HoplineProviderStage,
	hoplineProviderCapabilities,
	hoplineProviderStageNotice,
	hoplineProviderStageTitle,
	resolveHoplineProviderStage,
} from "@hopline/shared/browser"

/** The end of every removed-provider message. The webview matches it to add "Open settings". */
export const HOPLINE_PROVIDER_REMOVED_GUIDANCE = "Choose another provider to continue. Your tasks and settings are not affected."

/** The chat row for a task blocked after removal, led by the PostHog title when one is set. */
export function hoplineProviderRemovedMessage(stage?: HoplineProviderStage): string {
	return `${hoplineProviderStageTitle("removed", stage)}. ${HOPLINE_PROVIDER_REMOVED_GUIDANCE}`
}

/** The message without a PostHog title. */
export const HOPLINE_PROVIDER_REMOVED_MESSAGE = hoplineProviderRemovedMessage()
