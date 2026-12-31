// @vitest-environment jsdom

import { GENERATED_HOPLINE_RECOMMENDED_MODELS } from "@hopline/llms/browser";
import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.hoisted(() => vi.fn());
vi.mock("@/lib/desktop-client", () => ({ desktopClient: { invoke } }));

async function load() {
	vi.resetModules();
	return await import("./constants");
}

describe("live Hopline default model", () => {
	beforeEach(() => {
		invoke.mockReset();
		window.localStorage.clear();
	});

	it("starts on the bundled free model and never waits on the feed", async () => {
		invoke.mockReturnValue(new Promise(() => {}));
		const c = await load();
		void c.loadLiveHoplineDefaultModelId();
		expect(c.getInitialChatConfig("local").model).toBe(
			GENERATED_HOPLINE_RECOMMENDED_MODELS.free?.[0]?.id,
		);
	});

	it("uses the live feed's first free model once it arrives", async () => {
		invoke.mockResolvedValue({ free: [{ id: "hopline-free/live" }] });
		const c = await load();
		await c.loadLiveHoplineDefaultModelId();
		expect(c.getInitialChatConfig("local").model).toBe("hopline-free/live");
	});

	it("keeps the bundled default when the feed fails", async () => {
		invoke.mockRejectedValue(new Error("offline"));
		const c = await load();
		expect(await c.loadLiveHoplineDefaultModelId()).toBeUndefined();
		expect(c.isUntouchedDefaultModel(c.getInitialChatConfig("local"))).toBe(true);
	});

	it("does not treat a remembered model as untouched", async () => {
		const c = await load();
		const { writeModelSelectionStorageToWindow } = await import(
			"@/lib/model-selection"
		);
		writeModelSelectionStorageToWindow({
			lastProvider: "cline",
			lastModelByProvider: { hopline: "x/y" },
		});
		expect(c.isUntouchedDefaultModel(c.getInitialChatConfig("local"))).toBe(false);
	});

	it("does not treat a saved cloud model as untouched", async () => {
		const c = await load();
		const { writeModelSelectionStorageToWindow } = await import(
			"@/lib/model-selection"
		);
		writeModelSelectionStorageToWindow(
			{
				lastProvider: "cline",
				lastModelByProvider: {
					hopline: GENERATED_HOPLINE_RECOMMENDED_MODELS.free?.[0]?.id ?? "",
				},
			},
			"cloud",
		);
		const cloud = c.getInitialChatConfig("local", { executionTarget: "cloud" });
		expect(c.isUntouchedDefaultModel(cloud)).toBe(false);
	});
});
