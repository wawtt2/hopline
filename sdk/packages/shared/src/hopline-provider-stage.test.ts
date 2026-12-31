import { describe, expect, it } from "vitest";
import {
	HOPLINE_PROVIDER_ANNOUNCEMENT_URL,
	HOPLINE_PROVIDER_REFUNDS_URL,
	hoplineProviderCapabilities,
	hoplineProviderStageNotice,
	hoplineProviderStageTitle,
	resolveHoplineProviderStage,
} from "./hopline-provider-stage";

const payload = {
	title: " Title ",
	message: " Message ",
	supportUrl: "https://example.com/support",
};

describe("resolveHoplineProviderStage", () => {
	it.each([
		false,
		undefined,
		null,
		"",
	])("returns no stage when the flag is off (%s)", (variant) => {
		expect(resolveHoplineProviderStage(variant, payload)).toBeUndefined();
	});

	it.each([
		["paused", "paused"],
		["warning", "warning"],
		["removed", "removed"],
		[true, "paused"],
		["unknown", "paused"],
	])("maps variant %s to %s", (variant, stage) => {
		expect(resolveHoplineProviderStage(variant)).toEqual({ stage });
	});

	it("accepts a JSON payload and trims the copy", () => {
		expect(
			resolveHoplineProviderStage("warning", JSON.stringify(payload)),
		).toEqual({
			stage: "warning",
			announcement: {
				title: "Title",
				message: "Message",
				supportUrl: "https://example.com/support",
			},
		});
	});

	it.each([
		[{ ...payload, title: " " }, "title"],
		[{ ...payload, message: 3 }, "message"],
		[{ ...payload, supportUrl: "http://example.com" }, "supportUrl"],
		[{ ...payload, supportUrl: "https://user:pass@example.com" }, "supportUrl"],
		[{ ...payload, supportUrl: "javascript:alert(1)" }, "supportUrl"],
	] as const)("drops only the invalid field %#", (invalid, field) => {
		const announcement = resolveHoplineProviderStage(
			"warning",
			invalid,
		)?.announcement;
		expect(announcement).not.toHaveProperty(field);
		expect(Object.keys(announcement ?? {})).toHaveLength(2);
	});

	it("keeps the stage with a malformed payload", () => {
		expect(resolveHoplineProviderStage("removed", "not json")).toEqual({
			stage: "removed",
		});
	});
});

describe("hoplineProviderCapabilities", () => {
	it("opens everything without a stage and closes more at each stage", () => {
		expect(hoplineProviderCapabilities(undefined)).toEqual({
			canSignUp: true,
			canPurchase: true,
			canStartCloud: true,
			showNotice: false,
			canUseHoplineProvider: true,
			canUseConnectors: true,
		});
		expect(hoplineProviderCapabilities({ stage: "paused" })).toMatchObject({
			canSignUp: false,
			showNotice: false,
			canUseHoplineProvider: true,
		});
		expect(hoplineProviderCapabilities({ stage: "warning" })).toMatchObject({
			showNotice: true,
			canUseHoplineProvider: true,
		});
		expect(hoplineProviderCapabilities({ stage: "removed" })).toMatchObject({
			showNotice: true,
			canUseHoplineProvider: false,
			canUseConnectors: false,
		});
	});
});

describe("hoplineProviderStageNotice", () => {
	it.each([
		undefined,
		{ stage: "paused" } as const,
	])("has no notice for %s", (state) => {
		expect(hoplineProviderStageNotice(state, "tasks")).toBeUndefined();
	});

	it("uses the built-in copy and links", () => {
		const warning = hoplineProviderStageNotice({ stage: "warning" }, "tasks");
		expect(warning).toMatchObject({
			stage: "warning",
			title: hoplineProviderStageTitle("warning"),
			announcementUrl: HOPLINE_PROVIDER_ANNOUNCEMENT_URL,
			refundsUrl: HOPLINE_PROVIDER_REFUNDS_URL,
		});
		expect(warning?.message).toContain(
			`read full announcement and timeline here: ${HOPLINE_PROVIDER_ANNOUNCEMENT_URL}\n\n`,
		);
		expect(warning?.message).toContain("Your local tasks will stay available.");
		expect(
			hoplineProviderStageNotice({ stage: "warning" }, "conversations")?.message,
		).toContain("Your local conversations and projects will stay available.");
		const removed = hoplineProviderStageNotice(
			{ stage: "removed" },
			"conversations",
		);
		expect(removed?.title).toContain("ended on");
		expect(removed?.message).toContain("Your conversations and settings");
	});

	it("names the payload title in removed-stage messages", () => {
		const state = resolveHoplineProviderStage("removed", {
			title: "Hopline ended on May 1.",
		});
		expect(hoplineProviderStageTitle("removed", state)).toBe(
			"Hopline ended on May 1",
		);
		// A title for another stage does not leak in.
		expect(hoplineProviderStageTitle("warning", state)).toBe(
			hoplineProviderStageTitle("warning"),
		);
	});

	it("lets the payload override the title, message and announcement link", () => {
		expect(
			hoplineProviderStageNotice(
				resolveHoplineProviderStage("warning", payload),
				"tasks",
			),
		).toMatchObject({
			title: "Title",
			message: "Message",
			announcementUrl: "https://example.com/support",
			refundsUrl: HOPLINE_PROVIDER_REFUNDS_URL,
		});
	});
});
