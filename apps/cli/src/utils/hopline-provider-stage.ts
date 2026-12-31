import {
	type HoplineProviderStage,
	hoplineProviderCapabilities,
	hoplineProviderStageNotice,
	hoplineProviderStageTitle,
	isHoplineProvider,
} from "@hopline/shared";
import type { CliMigrationNotice } from "../kanban-migration/notice";

export {
	type HoplineProviderStage,
	hoplineProviderCapabilities,
	resolveHoplineProviderStage,
} from "@hopline/shared";

export function getHoplineProviderStage(): HoplineProviderStage | undefined {
	// Fork decision: the Hopline account / ClinePass services are retired, so
	// the stage is pinned to "removed" instead of trusting the upstream
	// PostHog flag, which may go dark.
	return { stage: "removed" };
}

/** Capabilities for the cached CLI stage; see hoplineProviderCapabilities. */
export function getHoplineProviderCapabilities(stage = getHoplineProviderStage()) {
	return hoplineProviderCapabilities(stage);
}

/** The CLI's one way to say where to switch providers. */
export const CHOOSE_ANOTHER_PROVIDER =
	"Choose another provider with /settings or `hopline auth`";

/** The end of every removed-provider message; the TUI matches on it. */
export const HOPLINE_PROVIDER_REMOVED_GUIDANCE = `${CHOOSE_ANOTHER_PROVIDER} to continue. Your tasks and settings are not affected.`;

/** Led by the PostHog title when one is set, so it names the notice's date. */
export function hoplineProviderRemovedMessage(
	stage = getHoplineProviderStage(),
): string {
	return `${hoplineProviderStageTitle("removed", stage)}. ${HOPLINE_PROVIDER_REMOVED_GUIDANCE}`;
}

export class HoplineProviderRemovedError extends Error {
	constructor(stage = getHoplineProviderStage()) {
		super(hoplineProviderRemovedMessage(stage));
		this.name = "HoplineProviderRemovedError";
	}
}

/** True once the provider stage reaches "removed" and the provider is Hopline-managed. */
export function isHoplineProviderRemoved(
	providerId: string | undefined,
	stage = getHoplineProviderStage(),
): boolean {
	return (
		!hoplineProviderCapabilities(stage).canUseHoplineProvider &&
		isHoplineProvider(providerId ?? "")
	);
}

export function assertHoplineProviderAvailable(
	providerId: string | undefined,
): void {
	if (isHoplineProviderRemoved(providerId)) {
		throw new HoplineProviderRemovedError();
	}
}

/** The notice for a Hopline-managed provider in the warning or removed stage. */
export function getHoplineProviderStageNotice(
	providerId: string,
	stage = getHoplineProviderStage(),
): CliMigrationNotice | undefined {
	if (!isHoplineProvider(providerId)) return undefined;
	const notice = hoplineProviderStageNotice(stage, "tasks");
	if (!notice) return undefined;
	return {
		// One id per stage, so closing the warning does not hide the removal.
		id: `hopline-cli-hopline-provider-${notice.stage}`,
		title: notice.title,
		body: notice.message,
		url: notice.announcementUrl,
		openLabel: "Read the announcement",
		refundsUrl: notice.refundsUrl,
		anyView: true,
		providerStage: notice.stage,
	};
}
