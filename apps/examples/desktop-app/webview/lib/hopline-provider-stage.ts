import {
	type HoplineProviderStage,
	hoplineProviderCapabilities,
	hoplineProviderStageTitle,
} from "@hopline/shared/browser";

export {
	type HoplineProviderStage,
	hoplineProviderCapabilities,
	resolveHoplineProviderStage,
} from "@hopline/shared/browser";

export const HOPLINE_PROVIDER_STAGE_FLAG = "code-hopline-provider-stage";

export function isHoplineManagedProvider(provider: string | undefined): boolean {
	return provider === "cline" || provider === "cline-pass";
}

/** The end of every removed-provider message; the transcript matches on it. */
export const HOPLINE_PROVIDER_REMOVED_GUIDANCE =
	"Choose another provider to continue. Your conversations and settings are not affected.";

/** Led by the PostHog title when one is set, so it names the notice's date. */
export function hoplineProviderRemovedMessage(
	state?: HoplineProviderStage,
): string {
	return `${hoplineProviderStageTitle("removed", state)}. ${HOPLINE_PROVIDER_REMOVED_GUIDANCE}`;
}

/** The message without a PostHog title. */
export const HOPLINE_PROVIDER_REMOVED_MESSAGE = hoplineProviderRemovedMessage();

export class HoplineProviderRemovedError extends Error {
	constructor(state?: HoplineProviderStage) {
		super(hoplineProviderRemovedMessage(state));
		this.name = "HoplineProviderRemovedError";
	}
}

export function assertHoplineProviderAvailable(
	state: HoplineProviderStage | undefined,
	providerId: string | undefined,
): void {
	if (
		!hoplineProviderCapabilities(state).canUseHoplineProvider &&
		isHoplineManagedProvider(providerId)
	) {
		throw new HoplineProviderRemovedError(state);
	}
}
