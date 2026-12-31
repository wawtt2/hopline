import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
	listLocalProviders: vi.fn(async () => ({
		providers: [{ id: "cline" }, { id: "cline-pass" }, { id: "anthropic" }],
		settingsPath: "",
	})),
	stage: undefined as string | undefined,
}));

vi.mock("./feature-flags", () => ({
	HOPLINE_PROVIDER_STAGE_FLAG: "cli-hopline-provider-stage",
	getCliFeatureFlagsService: () => ({
		getCacheSnapshot: () => ({
			flagsPayload: {
				featureFlags: { "cli-hopline-provider-stage": mocks.stage },
			},
		}),
	}),
}));

vi.mock("@hopline/core", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@hopline/core")>();
	return {
		...actual,
		listLocalProviders: mocks.listLocalProviders,
	};
});

describe("listLocalProviders", () => {
	it("enables ClinePass when listing the SDK provider list", async () => {
		const { listLocalProviders } = await import("./provider-catalog");
		const manager = {} as never;

		await listLocalProviders(manager);

		expect(mocks.listLocalProviders).toHaveBeenCalledWith(manager, {
			isClinePassEnabled: true,
		});
	});

	it("hides Hopline providers only once they are removed", async () => {
		const { listLocalProviders } = await import("./provider-catalog");
		const ids = async () =>
			(await listLocalProviders({} as never)).providers.map((p) => p.id);

		mocks.stage = "warning";
		expect(await ids()).toEqual(["cline", "cline-pass", "anthropic"]);
		mocks.stage = "removed";
		expect(await ids()).toEqual(["anthropic"]);
	});
});
