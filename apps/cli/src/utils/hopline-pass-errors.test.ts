import { describe, expect, it } from "vitest";
import {
	CLI_CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE,
	formatCliErrorMessage,
	getCliHoplineFreeModelLimitMessage,
	getCliClinePassLimitMessage,
	getCliNotSubscribedMessage,
	getHoplineOrgIndividualInferenceSubscriptionMessage,
	getClinePassLimitDetailMessage,
	isHoplineFreeModelLimitErrorMessage,
	isHoplineFreePromotionEndedErrorMessage,
	isHoplineOrgIndividualInferenceSubscriptionErrorMessage,
	isClinePassLimitErrorMessage,
	isClinePassSubscriptionError,
} from "./hopline-pass-errors";
import { hoplineProviderCapabilities } from "./hopline-provider-stage";

describe("hopline-pass-errors", () => {
	it("recognizes both raw and formatted ClinePass subscription messages", () => {
		expect(
			isClinePassSubscriptionError(
				"the user is not subscribed to required model plan",
			),
		).toBe(true);

		const sdkFormatted =
			"No access to ClinePass subscription models yet. Subscribe to ClinePass, the low cost open weights model coding plan: https://app.cline.bot/dashboard/subscription?personal=true";
		const formatted = getCliNotSubscribedMessage();
		expect(isClinePassSubscriptionError(sdkFormatted)).toBe(true);
		expect(isClinePassSubscriptionError(formatted)).toBe(true);
		expect(formatCliErrorMessage(new Error(sdkFormatted))).toBe(formatted);
		expect(formatCliErrorMessage(new Error(formatted))).toBe(formatted);
	});

	it("offers no ClinePass subscription once purchases stop", () => {
		const message = getCliNotSubscribedMessage(
			hoplineProviderCapabilities({ stage: "paused" }),
		);
		expect(message).toBe(CLI_CLINE_PASS_SUBSCRIBERS_ONLY_MESSAGE);
		expect(message.toLowerCase()).not.toContain("subscribe to clinepass");
		expect(message).not.toContain("http");
		expect(isClinePassSubscriptionError(message)).toBe(true);
	});

	it("recognizes and formats organization account individual subscription errors", () => {
		const raw =
			"403 Error 403: organization accounts cannot use individual model inference subscriptions";
		const formatted = getHoplineOrgIndividualInferenceSubscriptionMessage();

		expect(isHoplineOrgIndividualInferenceSubscriptionErrorMessage(raw)).toBe(
			true,
		);
		expect(
			isHoplineOrgIndividualInferenceSubscriptionErrorMessage(
				new Error(formatted),
			),
		).toBe(true);
		expect(formatCliErrorMessage(new Error(raw))).toBe(formatted);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain(
			"deepseek-v4-flash",
		);
	});

	it("recognizes and formats ClinePass period limit errors with usage-billing guidance", () => {
		const raw =
			"Error: You have reached your 5-hour Hoplinepass limit. The limit resets in 5h, please try again later.";
		const detail =
			"You have reached your 5-hour Hoplinepass limit. The limit resets in 5h, please try again later.";

		expect(isClinePassLimitErrorMessage(raw)).toBe(true);
		expect(isClinePassLimitErrorMessage(new Error(raw))).toBe(true);
		expect(getClinePassLimitDetailMessage(raw)).toBe(detail);
		expect(formatCliErrorMessage(new Error(raw))).toBe(
			getCliClinePassLimitMessage(raw),
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"Switch to Hopline usage-based billing",
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain("--provider hopline");
	});

	it("recognizes and formats daily free model limits without usage-billing guidance", () => {
		const raw =
			"Error: Error 429: Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m";

		expect(isHoplineFreeModelLimitErrorMessage(raw)).toBe(true);
		expect(isHoplineFreeModelLimitErrorMessage(new Error(raw))).toBe(true);
		expect(formatCliErrorMessage(new Error(raw))).toBe(
			getCliHoplineFreeModelLimitMessage(raw),
		);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain("Error 429");
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"Try again in 23h 59m",
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"select another model",
		);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain(
			"usage-based billing",
		);
		expect(
			isHoplineFreeModelLimitErrorMessage(getCliHoplineFreeModelLimitMessage(raw)),
		).toBe(true);
	});

	it("formats model-not-found errors for removed free models", () => {
		const raw = new Error("Error 404: model not found");

		expect(
			formatCliErrorMessage(raw, { modelId: "hopline-free/retired-model" }),
		).toContain("Free model promotion ended");
		expect(
			isHoplineFreePromotionEndedErrorMessage(
				formatCliErrorMessage(raw, { modelId: "hopline-free/retired-model" }),
			),
		).toBe(true);
		expect(
			formatCliErrorMessage(raw, { modelId: "vendor/retired-model" }),
		).toBe(raw.message);
	});
});
