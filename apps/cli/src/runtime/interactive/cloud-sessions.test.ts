import { describe, expect, it } from "vitest";
import { hoplineProviderCapabilities } from "../../utils/hopline-provider-stage";
import { isCloudSessionsEnabled } from "./cloud-sessions";

describe("isCloudSessionsEnabled", () => {
	const optedIn = { HOPLINE_CLOUD_SESSIONS: "1" };

	it("follows the opt-in without a Hopline provider stage", () => {
		expect(
			isCloudSessionsEnabled(optedIn, hoplineProviderCapabilities(undefined)),
		).toBe(true);
		expect(
			isCloudSessionsEnabled({}, hoplineProviderCapabilities(undefined)),
		).toBe(false);
	});

	it.each([
		"paused",
		"warning",
		"removed",
	] as const)("stops new cloud sessions in the %s stage", (stage) => {
		expect(
			isCloudSessionsEnabled(optedIn, hoplineProviderCapabilities({ stage })),
		).toBe(false);
	});
});
