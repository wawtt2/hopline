import { getHoplineEnvironmentConfig } from "@hopline/shared";

export const HOPLINE_NOT_SUBSCRIBED_RESPONSE_MESSAGE =
	"the user is not subscribed to required model plan";
const HOPLINE_NOT_SUBSCRIBED_FORMATTED_MESSAGE_PREFIX =
	"no access to clinepass subscription models yet. subscribe to clinepass";
export const HOPLINE_ORG_INDIVIDUAL_INFERENCE_SUBSCRIPTION_RESPONSE_MESSAGE =
	"organization accounts cannot use individual model inference subscriptions";

const CLINE_PASS_LIMIT_PREFIX = "you have reached your";
const CLINE_PASS_LIMIT_MARKER = "clinepass limit";
const CLINE_PASS_LIMIT_SUFFIX = "please try again later.";
const HOPLINE_FREE_MODEL_LIMIT_MARKER = "free limit reached on model";
const HOPLINE_FREE_MODEL_LIMIT_RETRY_MARKER = "try again in ";
const HOPLINE_MODEL_NOT_FOUND_MARKER = "model not found";

function findClinePassLimitMessageBounds(
	text: string,
): { start: number; end: number } | undefined {
	const normalized = text.toLowerCase();
	const start = normalized.indexOf(CLINE_PASS_LIMIT_PREFIX);
	if (start === -1) {
		return undefined;
	}

	const suffixStart = normalized.indexOf(CLINE_PASS_LIMIT_SUFFIX, start);
	if (suffixStart === -1) {
		return undefined;
	}

	const end = suffixStart + CLINE_PASS_LIMIT_SUFFIX.length;
	if (!normalized.slice(start, end).includes(CLINE_PASS_LIMIT_MARKER) && !normalized.slice(start, end).includes("hoplinepass limit")) {
		return undefined;
	}

	return { start, end };
}

export function getClinePassSubscriptionUrl(): string {
	return `${new URL(
		"/dashboard/subscription?personal=true",
		getHoplineEnvironmentConfig().appBaseUrl,
	).toString()}`;
}

export function getHoplineNotSubscribedMessage(): string {
	return `No access to ClinePass subscription models yet. Subscribe to ClinePass, the low cost open weights model coding plan: ${getClinePassSubscriptionUrl()}`;
}

export class HoplineNotSubscribedError extends Error {
	public readonly providerId?: string;

	constructor(providerId?: string) {
		super(getHoplineNotSubscribedMessage());
		this.name = "HoplineNotSubscribedError";
		this.providerId = providerId;
	}
}

export function getHoplineOrgIndividualInferenceSubscriptionMessage(): string {
	return "Organization accounts cannot use ClinePass subscriptions. Go to /account -> change account to switch to your personal account for ClinePass";
}

export class HoplineOrgIndividualInferenceSubscriptionError extends Error {
	public readonly providerId?: string;

	constructor(providerId?: string) {
		super(getHoplineOrgIndividualInferenceSubscriptionMessage());
		this.name = "HoplineOrgIndividualInferenceSubscriptionError";
		this.providerId = providerId;
	}
}

export class ClinePassLimitError extends Error {
	public readonly providerId?: string;

	constructor(message: string, providerId?: string) {
		super(message);
		this.name = "ClinePassLimitError";
		this.providerId = providerId;
	}
}

export class HoplineFreeModelLimitError extends Error {
	public readonly providerId?: string;

	constructor(message: string, providerId?: string) {
		super(message);
		this.name = "HoplineFreeModelLimitError";
		this.providerId = providerId;
	}
}

export function isHoplineNotSubscribedError(
	error: unknown,
): error is HoplineNotSubscribedError {
	return error instanceof HoplineNotSubscribedError;
}

export function isHoplineOrgIndividualInferenceSubscriptionError(
	error: unknown,
): error is HoplineOrgIndividualInferenceSubscriptionError {
	return error instanceof HoplineOrgIndividualInferenceSubscriptionError;
}

export function isClinePassLimitError(
	error: unknown,
): error is ClinePassLimitError {
	return error instanceof ClinePassLimitError;
}

export function isHoplineFreeModelLimitError(
	error: unknown,
): error is HoplineFreeModelLimitError {
	return error instanceof HoplineFreeModelLimitError;
}

export function isHoplineNotSubscribedMessage(text: string): boolean {
	const normalized = text.trim().toLowerCase();
	return (
		normalized.includes(HOPLINE_NOT_SUBSCRIBED_RESPONSE_MESSAGE) ||
		normalized.includes(HOPLINE_NOT_SUBSCRIBED_FORMATTED_MESSAGE_PREFIX)
	);
}

export function isHoplineOrgIndividualInferenceSubscriptionMessage(
	text: string,
): boolean {
	return text
		.toLowerCase()
		.includes(HOPLINE_ORG_INDIVIDUAL_INFERENCE_SUBSCRIPTION_RESPONSE_MESSAGE);
}

export function isClinePassLimitMessage(text: string): boolean {
	return findClinePassLimitMessageBounds(text) !== undefined;
}

export function extractClinePassLimitMessage(text: string): string | undefined {
	const bounds = findClinePassLimitMessageBounds(text);
	return bounds ? text.slice(bounds.start, bounds.end) : undefined;
}

export function isHoplineFreeModelLimitMessage(text: string): boolean {
	return text.toLowerCase().includes(HOPLINE_FREE_MODEL_LIMIT_MARKER);
}

export function isHoplineModelNotFoundMessage(text: string): boolean {
	return text.toLowerCase().includes(HOPLINE_MODEL_NOT_FOUND_MARKER);
}

export function extractHoplineFreeModelLimitResetTime(
	text: string,
): string | undefined {
	const message = text.toLowerCase();
	const resetStart = message.indexOf(HOPLINE_FREE_MODEL_LIMIT_RETRY_MARKER);
	if (resetStart === -1) {
		return undefined;
	}

	const resetTime = message
		.slice(resetStart + HOPLINE_FREE_MODEL_LIMIT_RETRY_MARKER.length)
		.trim();
	return resetTime || undefined;
}
