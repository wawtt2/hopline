import { isHoplineNotSubscribedMessage } from "@hopline/llms/browser";
import {
	HOPLINE_CREDIT_PURCHASES_ENDED,
	CLINE_PASS_CLOSED,
	type ProviderAuthInfo,
} from "@hopline/shared/browser";
import {
	isCredentialFailure,
	resolveCredentialFailureHint,
} from "@/hooks/chat-session/helpers";
import {
	HOPLINE_PROVIDER_REMOVED_GUIDANCE,
	isHoplineManagedProvider,
} from "@/lib/hopline-provider-stage";

/** Error-role notice that is not a failure and is shown verbatim. */
export const HUB_INTERRUPTED_MESSAGE_KIND = "hub_interrupted";

export const CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE = `${CLINE_PASS_CLOSED} Choose another provider to continue.`;
export const HOPLINE_CREDIT_PURCHASES_ENDED_HINT = `${HOPLINE_CREDIT_PURCHASES_ENDED} Choose another provider to continue.`;

/** Errors only another provider fixes; the transcript adds an Open settings button. */
export function needsAnotherProvider(text: string): boolean {
	return (
		text.endsWith(HOPLINE_PROVIDER_REMOVED_GUIDANCE) ||
		text === CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE ||
		text.endsWith(HOPLINE_CREDIT_PURCHASES_ENDED_HINT)
	);
}

/** Swaps the SDK ClinePass error, which links to the subscribe page, once purchases stop. */
export function withoutClinePassOffer(text: string, canPurchase: boolean) {
	return !canPurchase && isHoplineNotSubscribedMessage(text)
		? CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE
		: text;
}

/** The same presentation for live failures and restored transcript errors. */
export function formatRunError(
	detail: string,
	providerId = "",
	providerAuth?: ProviderAuthInfo,
	canPurchase = true,
): string {
	// Guidance, not a failure: no "The run failed" prefix.
	const guidanceAt = detail.indexOf(HOPLINE_PROVIDER_REMOVED_GUIDANCE);
	if (guidanceAt >= 0) {
		// Drop prefixes such as "The run failed: ". The title (built-in or the
		// PostHog payload) leads the rest.
		return detail
			.slice(0, guidanceAt + HOPLINE_PROVIDER_REMOVED_GUIDANCE.length)
			.replace(/^(?:[\w ]+: )+/, "");
	}
	if (withoutClinePassOffer(detail, canPurchase) !== detail) {
		return CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE;
	}
	const description = detail.trim();
	const guidance = resolveCredentialFailureHint(providerId, providerAuth);
	const looksCredentialRelated =
		!description || isCredentialFailure(description);
	// The Hopline API's 402 says `insufficient_credits` / "Not enough credits available".
	const outOfCredits =
		!canPurchase &&
		isHoplineManagedProvider(providerId) &&
		/insufficient_credits|not enough credits/i.test(description) &&
		!description.includes(HOPLINE_CREDIT_PURCHASES_ENDED_HINT);
	const failure = description
		? description.startsWith("The run failed")
			? description
			: `The run failed: ${description}`
		: "The run failed before a response was produced.";
	return [
		// End the API's sentence before the hint that follows it.
		outOfCredits && !/[.!?]$/.test(failure) ? `${failure}.` : failure,
		looksCredentialRelated && !description.includes(guidance) ? guidance : "",
		outOfCredits ? HOPLINE_CREDIT_PURCHASES_ENDED_HINT : "",
	]
		.filter(Boolean)
		.join(" ");
}
