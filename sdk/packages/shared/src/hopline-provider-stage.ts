const STAGES = ["paused", "warning", "removed"] as const;

export interface HoplineProviderStage {
	stage: (typeof STAGES)[number];
	/** Notice copy from the PostHog variant payload. Missing fields use built-in defaults. */
	announcement?: {
		title?: string;
		message?: string;
		supportUrl?: string;
	};
}

/** variant: the PostHog flag value. Any truthy unknown variant pauses sign-ups only. */
export function resolveHoplineProviderStage(
	variant: unknown,
	payload?: unknown,
): HoplineProviderStage | undefined {
	if (!variant) return undefined;
	const state: HoplineProviderStage = {
		stage: STAGES.find((value) => value === variant) ?? "paused",
	};
	let data: unknown = payload;
	try {
		data = typeof payload === "string" ? JSON.parse(payload) : payload;
	} catch {
		return state;
	}
	if (!data || typeof data !== "object") return state;
	// Validate each field alone so one bad field does not hide the others.
	const { title, message, supportUrl } = data as Record<string, unknown>;
	const announcement: NonNullable<HoplineProviderStage["announcement"]> = {};
	if (typeof title === "string" && title.trim()) {
		announcement.title = title.trim();
	}
	if (typeof message === "string" && message.trim()) {
		announcement.message = message.trim();
	}
	if (typeof supportUrl === "string" && URL.canParse(supportUrl)) {
		const url = new URL(supportUrl);
		if (url.protocol === "https:" && !url.username && !url.password) {
			announcement.supportUrl = url.href;
		}
	}
	if (Object.keys(announcement).length) state.announcement = announcement;
	return state;
}

/**
 * What each Hopline provider stage allows. Call sites read these named
 * capabilities instead of comparing stage strings, so changing a stage only
 * touches this function. Shared by the CLI, the VS Code extension and the
 * desktop app; each keeps only its own flag name and copy.
 */
export function hoplineProviderCapabilities(
	state: HoplineProviderStage | undefined,
) {
	const stage = state?.stage;
	return {
		/** New Hopline accounts, ClinePass promos and Hopline-first onboarding. */
		canSignUp: !stage,
		/** Credit purchases and new organizations. */
		canPurchase: !stage,
		/** New Cloud tasks. */
		canStartCloud: !stage,
		/** The retirement notice for users on a Hopline provider. */
		showNotice: stage === "warning" || stage === "removed",
		/** Hopline providers in lists, onboarding sign-in and new or resumed tasks. */
		canUseHoplineProvider: stage !== "removed",
		/** Desktop connectors. */
		canUseConnectors: stage !== "removed",
	};
}

/** The day Hopline credits and ClinePass end, as users read it. */
export const HOPLINE_PROVIDER_END_DATE = "January 15, 2027";
export const HOPLINE_PROVIDER_ANNOUNCEMENT_URL = "https://cline.bot/announcement";

export const HOPLINE_PROVIDER_REFUNDS_URL =
	"https://app.cline.bot/refund-request";

/** Shown where the Add / Buy Credits buttons were. */
export const HOPLINE_CREDIT_PURCHASES_ENDED = "Credit purchases have ended.";
export const CLINE_PASS_CLOSED =
	"ClinePass is no longer accepting new subscribers.";

type NoticeStage = "warning" | "removed";

/**
 * "Hopline credits and ClinePass end on …" (warning) or "… ended on …" (removed).
 * With `state`, the PostHog payload title wins when it is for this stage, so
 * every message names the same date as the notice.
 */
export function hoplineProviderStageTitle(
	stage: NoticeStage,
	state?: HoplineProviderStage,
): string {
	const title = state?.stage === stage ? state.announcement?.title : undefined;
	// Drop end punctuation with a loop: a regex such as /[.!?]+$/ is slow on
	// long runs of "!" (CodeQL js/polynomial-redos).
	let end = title?.length ?? 0;
	while (end > 0 && ".!?".includes(title?.[end - 1] ?? "")) end--;
	return (
		title?.slice(0, end) ||
		`Hopline credits and ClinePass ${stage === "removed" ? "ended" : "end"} on ${HOPLINE_PROVIDER_END_DATE}`
	);
}

export interface HoplineProviderStageNotice {
	stage: NoticeStage;
	title: string;
	message: string;
	announcementUrl: string;
	refundsUrl: string;
}

/**
 * The retirement notice for the warning and removed stages, or undefined when
 * no notice applies. The PostHog payload overrides the title, the message and
 * the announcement link (`supportUrl`). `work` is the app's word for a user's
 * history.
 */
export function hoplineProviderStageNotice(
	state: HoplineProviderStage | undefined,
	work: "tasks" | "conversations",
): HoplineProviderStageNotice | undefined {
	if (!state || !hoplineProviderCapabilities(state).showNotice) return undefined;
	const stage: NoticeStage = state.stage === "removed" ? "removed" : "warning";
	const announcementUrl =
		state.announcement?.supportUrl ?? HOPLINE_PROVIDER_ANNOUNCEMENT_URL;
	const local = work === "conversations" ? "conversations and projects" : work;
	return {
		stage,
		title: state.announcement?.title ?? hoplineProviderStageTitle(stage),
		// The warning names the announcement URL inline; apps render it as a link.
		message:
			state.announcement?.message ??
			(stage === "removed"
				? `Choose another provider or a local model to continue. Your ${work} and settings are not affected. Thank you for building with us.`
				: `Thank you for supporting Hopline over the years. The Hopline team is onto a new journey; read full announcement and timeline here: ${announcementUrl}\n\nYou can keep using your Hopline account until ${HOPLINE_PROVIDER_END_DATE}. To continue afterward, choose another provider. Your local ${local} will stay available.`),
		announcementUrl,
		refundsUrl: HOPLINE_PROVIDER_REFUNDS_URL,
	};
}
