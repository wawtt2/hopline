import { describe, expect, it } from "bun:test";
import { generateManifest } from "./gen-manifest.mjs";

const shared = {
	name: "hopline",
	publisher: "wawtt2",
	main: "./dist/extension.js",
	engines: { vscode: "^1.84.0" },
	displayName: "Hopline",
};

function pkg(overrides) {
	return {
		...shared,
		activationEvents: ["onStartupFinished"],
		contributes: {
			viewsContainers: {
				activitybar: [{ id: "c", title: "Hopline", icon: "assets/icon.svg" }],
			},
			views: { c: [{ type: "webview", id: "hopline.SidebarProvider" }] },
			commands: [],
			keybindings: [],
			menus: {},
			icons: {},
			...overrides.contributes,
		},
		...Object.fromEntries(
			Object.entries(overrides).filter(([k]) => k !== "contributes"),
		),
	};
}

describe("generateManifest", () => {
	it("unions commands, menus, keybindings and activation events", () => {
		const next = pkg({
			contributes: {
				commands: [
					{ command: "hopline.a", title: "A" },
					{ command: "hopline.shared", title: "S" },
				],
				menus: { "view/title": [{ command: "hopline.a", when: "x" }] },
			},
		});
		const legacy = pkg({
			activationEvents: ["onStartupFinished", "workspaceContains:evals.env"],
			contributes: {
				commands: [
					{ command: "hopline.b", title: "B" },
					{ command: "hopline.shared", title: "S" },
				],
				menus: {
					"view/title": [{ command: "hopline.b", when: "y" }],
					"comments/commentThread/title": [{ command: "hopline.b" }],
				},
				keybindings: [{ command: "hopline.b", key: "ctrl+k" }],
			},
		});
		const manifest = generateManifest(next, legacy, "4.1.0");
		expect(manifest.version).toBe("4.1.0");
		expect(manifest.main).toBe("./extension.js");
		expect(manifest.contributes.commands.map((c) => c.command).sort()).toEqual([
			"hopline.a",
			"hopline.b",
			"hopline.shared",
		]);
		expect(manifest.contributes.menus["view/title"]).toHaveLength(2);
		expect(
			manifest.contributes.menus["comments/commentThread/title"],
		).toHaveLength(1);
		expect(manifest.contributes.keybindings).toHaveLength(1);
		expect(manifest.activationEvents).toContain("workspaceContains:evals.env");
	});

	it("gates cohort-exclusive menu entries and keybindings on the context key", () => {
		const next = pkg({
			contributes: {
				commands: [
					{ command: "hopline.a", title: "A" },
					{ command: "hopline.shared", title: "S" },
				],
				menus: {
					"view/title": [
						{ command: "hopline.a", when: "x" },
						{ command: "hopline.shared", when: "v" },
					],
				},
			},
		});
		const legacy = pkg({
			contributes: {
				commands: [
					{ command: "hopline.b", title: "B" },
					{ command: "hopline.shared", title: "S" },
				],
				menus: {
					"view/title": [
						{ command: "hopline.b", when: "y" },
						{ command: "hopline.shared", when: "v" },
					],
				},
				keybindings: [{ command: "hopline.b", key: "ctrl+k", when: "focus" }],
			},
		});
		const manifest = generateManifest(next, legacy, "4.1.0");
		const viewTitle = manifest.contributes.menus["view/title"];
		expect(viewTitle.find((e) => e.command === "hopline.a").when).toBe(
			"(x) && hopline.sdkBundle",
		);
		expect(viewTitle.find((e) => e.command === "hopline.b").when).toBe(
			"(y) && !hopline.sdkBundle",
		);
		expect(viewTitle.find((e) => e.command === "hopline.shared").when).toBe("v");
		expect(manifest.contributes.keybindings[0].when).toBe(
			"(focus) && !hopline.sdkBundle",
		);
	});

	it("hides cohort-exclusive commands from the other cohort's palette", () => {
		const next = pkg({
			contributes: {
				commands: [
					{ command: "hopline.nextOnly", title: "N" },
					{ command: "hopline.shared", title: "S" },
				],
			},
		});
		const legacy = pkg({
			contributes: {
				commands: [
					{ command: "hopline.legacyOnly", title: "L" },
					{ command: "hopline.shared", title: "S" },
				],
			},
		});
		const palette = generateManifest(next, legacy, "4.1.0").contributes.menus
			.commandPalette;
		expect(palette).toContainEqual({
			command: "hopline.nextOnly",
			when: "hopline.sdkBundle",
		});
		expect(palette).toContainEqual({
			command: "hopline.legacyOnly",
			when: "!hopline.sdkBundle",
		});
		expect(palette.find((e) => e.command === "hopline.shared")).toBeUndefined();
	});

	it("leaves commands alone when a bundle already declares a palette entry for them", () => {
		const next = pkg({
			contributes: { commands: [{ command: "hopline.shared", title: "S" }] },
		});
		const legacy = pkg({
			contributes: {
				commands: [
					{ command: "hopline.hidden", title: "H" },
					{ command: "hopline.shared", title: "S" },
				],
				menus: { commandPalette: [{ command: "hopline.hidden", when: "false" }] },
			},
		});
		const palette = generateManifest(next, legacy, "4.1.0").contributes.menus
			.commandPalette;
		expect(palette.filter((e) => e.command === "hopline.hidden")).toEqual([
			{ command: "hopline.hidden", when: "(false) && !hopline.sdkBundle" },
		]);
	});

	it("dedupes structurally identical menu entries", () => {
		const entry = { command: "hopline.a", when: "view == hopline" };
		const next = pkg({
			contributes: {
				commands: [{ command: "hopline.a", title: "A" }],
				menus: { "view/title": [entry] },
			},
		});
		const legacy = pkg({
			contributes: {
				commands: [{ command: "hopline.a", title: "A" }],
				menus: { "view/title": [{ ...entry }] },
			},
		});
		expect(
			generateManifest(next, legacy, "1.0.0").contributes.menus["view/title"],
		).toHaveLength(1);
	});

	it("rejects diverged views/viewsContainers", () => {
		const next = pkg({});
		const legacy = pkg({
			contributes: { views: { c: [{ type: "webview", id: "other" }] } },
		});
		expect(() => generateManifest(next, legacy, "1.0.0")).toThrow(/views/);
	});

	it("rejects structurally diverged walkthroughs", () => {
		const walkthrough = (stepId, media) => ({
			contributes: {
				walkthroughs: [
					{
						id: "HoplineWalkthrough",
						title: "Meet Hopline",
						steps: [{ id: stepId, title: "Start here", media }],
					},
				],
			},
		});
		expect(() =>
			generateManifest(
				pkg(walkthrough("welcome", { markdown: "walkthrough/step1.md" })),
				pkg(walkthrough("hello", { markdown: "walkthrough/step1.md" })),
				"1.0.0",
			),
		).toThrow(/walkthroughs diverged structurally/);
		expect(() =>
			generateManifest(
				pkg(walkthrough("welcome", { markdown: "walkthrough/step1.md" })),
				pkg(walkthrough("welcome", { markdown: "walkthrough/other.md" })),
				"1.0.0",
			),
		).toThrow(/walkthroughs diverged structurally/);
	});

	it("tolerates copy-only walkthrough divergence, shipping next's text", () => {
		const walkthrough = (description) => ({
			contributes: {
				walkthroughs: [
					{
						id: "HoplineWalkthrough",
						title: "Meet Hopline",
						steps: [
							{
								id: "welcome",
								title: "Start here",
								description,
								media: { markdown: "walkthrough/step1.md" },
							},
						],
					},
				],
			},
		});
		const manifest = generateManifest(
			pkg(walkthrough("Connect via MCP.")),
			pkg(walkthrough("Discover the MCP Marketplace.")),
			"1.0.0",
		);
		expect(manifest.contributes.walkthroughs[0].steps[0].description).toBe(
			"Connect via MCP.",
		);
	});

	it("rejects diverged configuration", () => {
		const next = pkg({
			contributes: {
				configuration: {
					title: "Hopline",
					properties: {
						"hopline.enabled": { type: "boolean", default: false },
					},
				},
			},
		});
		const legacy = pkg({
			contributes: {
				configuration: {
					title: "Hopline",
					properties: {
						"hopline.enabled": { type: "boolean", default: 0 },
					},
				},
			},
		});
		expect(() => generateManifest(next, legacy, "1.0.0")).toThrow(
			/contributes\.configuration diverged/,
		);
	});

	it("injects the loader-owned bundleOverride setting into the union", () => {
		const manifest = generateManifest(pkg({}), pkg({}), "4.1.0");
		const prop =
			manifest.contributes.configuration.properties[
				"hopline.rollout.bundleOverride"
			];
		expect(prop).toBeDefined();
		expect(prop.enum).toEqual(["auto", "next", "legacy"]);
		expect(prop.default).toBe("auto");
		expect(prop.scope).toBe("application");
	});

	it("rejects bundles that declare the loader-owned setting themselves", () => {
		const withClash = {
			contributes: {
				configuration: {
					title: "Hopline",
					properties: { "hopline.rollout.bundleOverride": { type: "string" } },
				},
			},
		};
		expect(() =>
			generateManifest(pkg(withClash), pkg(withClash), "4.1.0"),
		).toThrow(/loader-owned setting/);
	});

	it("derives gates and the injected setting from the nightly identity", () => {
		const nightly = (overrides) => ({
			...pkg(overrides),
			name: "hopline-nightly",
			displayName: "Hopline (Nightly)",
		});
		const next = nightly({
			contributes: {
				commands: [{ command: "hopline-nightly.nextOnly", title: "N" }],
				menus: {
					"view/title": [{ command: "hopline-nightly.nextOnly", when: "x" }],
				},
			},
		});
		const legacy = nightly({
			contributes: {
				commands: [{ command: "hopline-nightly.legacyOnly", title: "L" }],
				keybindings: [{ command: "hopline-nightly.legacyOnly", key: "ctrl+k" }],
			},
		});
		const manifest = generateManifest(next, legacy, "4.0.1752600000");
		expect(manifest.name).toBe("hopline-nightly");
		expect(manifest.contributes.menus["view/title"][0].when).toBe(
			"(x) && hopline-nightly.sdkBundle",
		);
		expect(manifest.contributes.keybindings[0].when).toBe(
			"!hopline-nightly.sdkBundle",
		);
		expect(manifest.contributes.menus.commandPalette).toContainEqual({
			command: "hopline-nightly.legacyOnly",
			when: "!hopline-nightly.sdkBundle",
		});
		const properties = manifest.contributes.configuration.properties;
		expect(properties["hopline-nightly.rollout.bundleOverride"]).toBeDefined();
		expect(properties["hopline.rollout.bundleOverride"]).toBeUndefined();
	});

	it("unions diverged engines to the newer requirement (either direction)", () => {
		const olderLegacy = { ...pkg({}), engines: { vscode: "^1.74.0" } };
		expect(generateManifest(pkg({}), olderLegacy, "1.0.0").engines).toEqual({
			vscode: "^1.84.0",
		});
		const newerLegacy = { ...pkg({}), engines: { vscode: "^1.101.0" } };
		expect(generateManifest(pkg({}), newerLegacy, "1.0.0").engines).toEqual({
			vscode: "^1.101.0",
		});
	});

	it("rejects diverged engines it cannot compare", () => {
		const legacy = { ...pkg({}), engines: { vscode: ">=1.84.0 <2.0.0" } };
		expect(() => generateManifest(pkg({}), legacy, "1.0.0")).toThrow(
			/uncomparable/,
		);
	});

	it("rejects conflicting icon definitions", () => {
		const next = pkg({
			contributes: {
				icons: {
					"hopline-logo": {
						description: "d",
						default: { fontPath: "a.woff", fontCharacter: "\\E900" },
					},
				},
			},
		});
		const legacy = pkg({
			contributes: {
				icons: {
					"hopline-logo": {
						description: "d",
						default: { fontPath: "b.woff", fontCharacter: "\\E900" },
					},
				},
			},
		});
		expect(() => generateManifest(next, legacy, "1.0.0")).toThrow(/icons/);
	});
});
