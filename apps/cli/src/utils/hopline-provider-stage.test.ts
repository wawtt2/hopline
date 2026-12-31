import {
	HOPLINE_PROVIDER_ANNOUNCEMENT_URL,
	HOPLINE_PROVIDER_END_DATE,
	HOPLINE_PROVIDER_REFUNDS_URL,
} from "@hopline/shared";
import { describe, expect, it } from "vitest";
import {
	HOPLINE_PROVIDER_REMOVED_GUIDANCE,
	HoplineProviderRemovedError,
	hoplineProviderRemovedMessage,
	getHoplineProviderStageNotice,
	isHoplineProviderRemoved,
} from "./hopline-provider-stage";

describe("isHoplineProviderRemoved", () => {
	it.each(["cline", "cline-pass"])("blocks only removed %s", (provider) => {
		expect(isHoplineProviderRemoved(provider, { stage: "warning" })).toBe(false);
		expect(isHoplineProviderRemoved(provider, { stage: "removed" })).toBe(true);
		expect(isHoplineProviderRemoved("anthropic", { stage: "removed" })).toBe(
			false,
		);
	});

	it("uses a typed error with the guidance", () => {
		const error = new HoplineProviderRemovedError();
		expect(error).toBeInstanceOf(HoplineProviderRemovedError);
		expect(error.message).toBe(
			`Hopline credits and ClinePass ended on ${HOPLINE_PROVIDER_END_DATE}. Choose another provider with /settings or \`hopline auth\` to continue. Your tasks and settings are not affected.`,
		);
	});

	it("leads with the PostHog title when one is set", () => {
		const stage = {
			stage: "removed",
			announcement: {
				title: "Hopline credits and ClinePass ended on May 1, 2027",
			},
		} as const;
		expect(hoplineProviderRemovedMessage(stage)).toBe(
			`Hopline credits and ClinePass ended on May 1, 2027. ${HOPLINE_PROVIDER_REMOVED_GUIDANCE}`,
		);
		expect(new HoplineProviderRemovedError(stage).message).toBe(
			hoplineProviderRemovedMessage(stage),
		);
	});
});

describe("getHoplineProviderStageNotice", () => {
	it("shows only for Hopline providers in the warning and removed stages", () => {
		expect(
			getHoplineProviderStageNotice("anthropic", { stage: "warning" }),
		).toBeUndefined();
		expect(
			getHoplineProviderStageNotice("hopline", { stage: "paused" }),
		).toBeUndefined();
		expect(
			getHoplineProviderStageNotice("cline-pass", { stage: "removed" }),
		).toMatchObject({
			id: "hopline-cli-hopline-provider-removed",
			title: `Hopline credits and ClinePass ended on ${HOPLINE_PROVIDER_END_DATE}`,
			providerStage: "removed",
		});
	});

	it("uses the shared copy and links, with payload overrides", () => {
		expect(getHoplineProviderStageNotice("hopline", { stage: "warning" })).toEqual({
			id: "hopline-cli-hopline-provider-warning",
			title: `Hopline credits and ClinePass end on ${HOPLINE_PROVIDER_END_DATE}`,
			body: expect.stringContaining(
				`here: ${HOPLINE_PROVIDER_ANNOUNCEMENT_URL}\n\nYou can keep using your Hopline account until ${HOPLINE_PROVIDER_END_DATE}.`,
			),
			url: HOPLINE_PROVIDER_ANNOUNCEMENT_URL,
			openLabel: "Read the announcement",
			refundsUrl: HOPLINE_PROVIDER_REFUNDS_URL,
			anyView: true,
			providerStage: "warning",
		});
		const notice = getHoplineProviderStageNotice("hopline", {
			stage: "warning",
			announcement: {
				message: "Custom",
				supportUrl: "https://example.com/support",
			},
		});
		expect(notice).toMatchObject({
			title: `Hopline credits and ClinePass end on ${HOPLINE_PROVIDER_END_DATE}`,
			body: "Custom",
			url: "https://example.com/support",
			refundsUrl: HOPLINE_PROVIDER_REFUNDS_URL,
		});
	});
});
