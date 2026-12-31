import {
	type ClineProviderStage,
	clineProviderCapabilities,
	clineProviderStageNotice,
	clineProviderStageTitle,
	isClineProvider,
} from "@cline/shared";
import type { CliMigrationNotice } from "../kanban-migration/notice";

export {
	type ClineProviderStage,
	clineProviderCapabilities,
	resolveClineProviderStage,
} from "@cline/shared";

export function getClineProviderStage(): ClineProviderStage | undefined {
	// Fork decision: the Cline account / ClinePass services are retired, so
	// the stage is pinned to "removed" instead of trusting the upstream
	// PostHog flag, which may go dark.
	return { stage: "removed" };
}

/** Capabilities for the cached CLI stage; see clineProviderCapabilities. */
export function getClineProviderCapabilities(stage = getClineProviderStage()) {
	return clineProviderCapabilities(stage);
}

/** The CLI's one way to say where to switch providers. */
export const CHOOSE_ANOTHER_PROVIDER =
	"Choose another provider with /settings or `cline auth`";

/** The end of every removed-provider message; the TUI matches on it. */
export const CLINE_PROVIDER_REMOVED_GUIDANCE = `${CHOOSE_ANOTHER_PROVIDER} to continue. Your tasks and settings are not affected.`;

/** Led by the PostHog title when one is set, so it names the notice's date. */
export function clineProviderRemovedMessage(
	stage = getClineProviderStage(),
): string {
	return `${clineProviderStageTitle("removed", stage)}. ${CLINE_PROVIDER_REMOVED_GUIDANCE}`;
}

export class ClineProviderRemovedError extends Error {
	constructor(stage = getClineProviderStage()) {
		super(clineProviderRemovedMessage(stage));
		this.name = "ClineProviderRemovedError";
	}
}

/** True once the provider stage reaches "removed" and the provider is Cline-managed. */
export function isClineProviderRemoved(
	providerId: string | undefined,
	stage = getClineProviderStage(),
): boolean {
	return (
		!clineProviderCapabilities(stage).canUseClineProvider &&
		isClineProvider(providerId ?? "")
	);
}

export function assertClineProviderAvailable(
	providerId: string | undefined,
): void {
	if (isClineProviderRemoved(providerId)) {
		throw new ClineProviderRemovedError();
	}
}

/** The notice for a Cline-managed provider in the warning or removed stage. */
export function getClineProviderStageNotice(
	providerId: string,
	stage = getClineProviderStage(),
): CliMigrationNotice | undefined {
	if (!isClineProvider(providerId)) return undefined;
	const notice = clineProviderStageNotice(stage, "tasks");
	if (!notice) return undefined;
	return {
		// One id per stage, so closing the warning does not hide the removal.
		id: `cline-cli-cline-provider-${notice.stage}`,
		title: notice.title,
		body: notice.message,
		url: notice.announcementUrl,
		openLabel: "Read the announcement",
		refundsUrl: notice.refundsUrl,
		anyView: true,
		providerStage: notice.stage,
	};
}
