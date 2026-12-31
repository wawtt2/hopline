import {
	type HoplineSubscriptionPlan,
	extractHoplineFreeModelLimitResetTime,
	extractClinePassLimitMessage,
	getHoplineOrgIndividualInferenceSubscriptionMessage,
	isHoplineFreeModelLimitError,
	isHoplineFreeModelLimitMessage,
	isHoplineModelNotFoundMessage,
	isHoplineNotSubscribedError,
	isHoplineNotSubscribedMessage,
	isHoplineOrgIndividualInferenceSubscriptionError,
	isHoplineOrgIndividualInferenceSubscriptionMessage,
	isClinePassLimitError,
	isClinePassLimitMessage,
} from "@hopline/core";

import { CLINE_PASS_CLOSED, getHoplineEnvironmentConfig } from "@hopline/shared";
import {
	CHOOSE_ANOTHER_PROVIDER,
	getHoplineProviderCapabilities,
} from "./hopline-provider-stage";

export { getHoplineOrgIndividualInferenceSubscriptionMessage };

export function getCliSubscriptionUrl(): string {
	return new URL(
		`/dashboard/subscription?personal=true`,
		getHoplineEnvironmentConfig().appBaseUrl,
	).toString();
}

export const CLI_CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE = `${CLINE_PASS_CLOSED} ${CHOOSE_ANOTHER_PROVIDER} to continue.`;

export function getCliNotSubscribedMessage(
	{ canPurchase } = getHoplineProviderCapabilities(),
): string {
	if (!canPurchase) return CLI_CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE;
	return `No access to ClinePass subscription models yet. Subscribe to ClinePass, the low cost open weights model coding plan: ${getCliSubscriptionUrl()}`;
}

export function getCliClinePassLimitMessage(message: string): string {
	const detail = getClinePassLimitDetailMessage(message) ?? message.trim();
	const lines = [
		"ClinePass limit reached",
		detail,
		"Switch to Hopline usage-based billing and retry with the Hopline provider.",
		"Interactive CLI: open the model selector with /model, choose Hopline, then retry.",
		"Headless CLI: rerun with --provider hopline.",
	];
	return lines.filter((line) => line.trim().length > 0).join("\n");
}

const HOPLINE_FREE_MODEL_PREFIX = "hopline-free/";
const HOPLINE_FREE_PROMOTION_ENDED_HEADER = "Free model promotion ended";
const HOPLINE_FREE_MODEL_LIMIT_HEADER = "Daily free model limit reached";

export function getCliHoplineFreePromotionEndedMessage(): string {
	return [
		HOPLINE_FREE_PROMOTION_ENDED_HEADER,
		"The free promotion for this model has ended and it is no longer available.",
		"Select another model to continue.",
		"Open the model selector with /model.",
	].join("\n");
}

export function getCliHoplineFreeModelLimitMessage(message: string): string {
	const resetTime = extractHoplineFreeModelLimitResetTime(message);
	return [
		HOPLINE_FREE_MODEL_LIMIT_HEADER,
		"You've reached today's free usage limit for this model.",
		resetTime
			? `Try again in ${resetTime} or select another model.`
			: "Try again later or select another model.",
		"Open the model selector with /model.",
	].join("\n");
}

export function getIndividualPlanFeatures(
	plans: HoplineSubscriptionPlan[],
): string[] {
	const planWithFeatures = plans.find((plan) => plan.interval === "Monthly");

	return planWithFeatures?.features?.included ?? [];
}

function isFormattedClinePassSubscriptionMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	return (
		message.trim() === CLI_CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE ||
		(normalized.includes("no access to clinepass subscription models yet") &&
			normalized.includes("subscribe to clinepass"))
	);
}

export function isClinePassSubscriptionError(error: unknown): boolean {
	if (isHoplineNotSubscribedError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "HoplineNotSubscribedError" ||
			isHoplineNotSubscribedMessage(error.message) ||
			isFormattedClinePassSubscriptionMessage(error.message)
		);
	}
	return (
		typeof error === "string" &&
		(isHoplineNotSubscribedMessage(error) ||
			isFormattedClinePassSubscriptionMessage(error))
	);
}

export function isHoplineOrgIndividualInferenceSubscriptionErrorMessage(
	error: unknown,
): boolean {
	if (isHoplineOrgIndividualInferenceSubscriptionError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "HoplineOrgIndividualInferenceSubscriptionError" ||
			isHoplineOrgIndividualInferenceSubscriptionMessage(error.message) ||
			error.message === getHoplineOrgIndividualInferenceSubscriptionMessage()
		);
	}
	return (
		typeof error === "string" &&
		(isHoplineOrgIndividualInferenceSubscriptionMessage(error) ||
			error === getHoplineOrgIndividualInferenceSubscriptionMessage())
	);
}

export function getClinePassLimitDetailMessage(
	error: unknown,
): string | undefined {
	return extractClinePassLimitMessage(
		error instanceof Error ? error.message : String(error),
	);
}

export function isClinePassLimitErrorMessage(error: unknown): boolean {
	if (isClinePassLimitError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "ClinePassLimitError" ||
			isClinePassLimitMessage(error.message)
		);
	}
	return typeof error === "string" && isClinePassLimitMessage(error);
}

// Detects that a deleted free model was requested: the backend answers "model
// not found" once a free promotion ends and the hopline-free/ model is removed.
// The modelId gate keeps regular model-not-found errors on their generic path.
export function isHoplineFreePromotionEndedErrorMessage(
	error: unknown,
	modelId?: string,
): boolean {
	const message =
		error instanceof Error
			? error.message
			: typeof error === "string"
				? error
				: "";
	if (
		message
			.toLowerCase()
			.includes(HOPLINE_FREE_PROMOTION_ENDED_HEADER.toLowerCase())
	) {
		return true;
	}
	if (!modelId?.startsWith(HOPLINE_FREE_MODEL_PREFIX)) {
		return false;
	}
	return isHoplineModelNotFoundMessage(message);
}

export function isHoplineFreeModelLimitErrorMessage(error: unknown): boolean {
	if (isHoplineFreeModelLimitError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "HoplineFreeModelLimitError" ||
			isHoplineFreeModelLimitMessage(error.message)
		);
	}
	return (
		typeof error === "string" &&
		(error
			.toLowerCase()
			.includes(HOPLINE_FREE_MODEL_LIMIT_HEADER.toLowerCase()) ||
			isHoplineFreeModelLimitMessage(error))
	);
}

export function formatCliErrorMessage(
	error: unknown,
	options?: { modelId?: string },
): string {
	if (isClinePassSubscriptionError(error)) {
		return getCliNotSubscribedMessage();
	}
	if (isHoplineOrgIndividualInferenceSubscriptionErrorMessage(error)) {
		return getHoplineOrgIndividualInferenceSubscriptionMessage();
	}
	if (isClinePassLimitErrorMessage(error)) {
		return getCliClinePassLimitMessage(
			error instanceof Error ? error.message : String(error),
		);
	}
	if (isHoplineFreeModelLimitErrorMessage(error)) {
		return getCliHoplineFreeModelLimitMessage(
			error instanceof Error ? error.message : String(error),
		);
	}
	if (isHoplineFreePromotionEndedErrorMessage(error, options?.modelId)) {
		return getCliHoplineFreePromotionEndedMessage();
	}
	if (error instanceof Error) {
		return error.message;
	}
	return String(error);
}
