import { describe, expect, it } from "bun:test";
import { nightlifyPackageJson } from "./nightlify.mjs";

const fixture = {
	name: "hopline",
	displayName: "Hopline",
	publisher: "wawtt2",
	version: "4.0.0",
	main: "./dist/extension.js",
	contributes: {
		viewsContainers: {
			activitybar: [
				{
					id: "hopline-ActivityBar",
					title: "Hopline",
					icon: "assets/icon.svg",
				},
			],
		},
		views: {
			"hopline-ActivityBar": [
				{ type: "webview", id: "hopline.SidebarProvider" },
			],
		},
		commands: [{ command: "hopline.plusButtonClicked", title: "New Task" }],
		keybindings: [{ command: "hopline.addToChat", key: "ctrl+'" }],
		menus: {
			"view/title": [
				{
					command: "hopline.plusButtonClicked",
					when: "view == hopline.SidebarProvider",
				},
				// Mid-string references are NOT rewritten — a known limitation
				// shared with the standalone nightly's publish-nightly.mjs.
				{ command: "hopline.addToChat", when: "config.hopline.enableExtras" },
			],
		},
		configuration: {
			title: "Hopline",
			properties: { "hopline.enableExtras": { type: "boolean" } },
		},
	},
};

describe("nightlifyPackageJson", () => {
	const pkg = JSON.parse(
		nightlifyPackageJson(JSON.stringify(fixture, null, "\t"), "4.0.1752600000"),
	);

	it("sets the nightly identity and the supplied version", () => {
		expect(pkg.name).toBe("hopline-nightly");
		expect(pkg.displayName).toBe("Hopline (Nightly)");
		expect(pkg.version).toBe("4.0.1752600000");
		expect(pkg.publisher).toBe("wawtt2");
	});

	it("rewrites hopline IDs and the hopline.* namespace", () => {
		expect(pkg.contributes.viewsContainers.activitybar[0].id).toBe(
			"hopline-nightly-ActivityBar",
		);
		expect(pkg.contributes.viewsContainers.activitybar[0].title).toBe(
			"Hopline (Nightly)",
		);
		expect(Object.keys(pkg.contributes.views)).toEqual([
			"hopline-nightly-ActivityBar",
		]);
		expect(pkg.contributes.views["hopline-nightly-ActivityBar"][0].id).toBe(
			"hopline-nightly.SidebarProvider",
		);
		expect(pkg.contributes.commands[0].command).toBe(
			"hopline-nightly.plusButtonClicked",
		);
		expect(pkg.contributes.keybindings[0].command).toBe(
			"hopline-nightly.addToChat",
		);
		expect(Object.keys(pkg.contributes.configuration.properties)).toEqual([
			"hopline-nightly.enableExtras",
		]);
	});

	it("rewrites when-clauses that start with a rewritten ID, but not mid-string references", () => {
		const [gated, midString] = pkg.contributes.menus["view/title"];
		expect(gated.when).toBe("view == hopline-nightly.SidebarProvider");
		// Documented limitation: `config.hopline.` does not match the `"hopline.`
		// pattern, so it survives unrewritten (matches publish-nightly.mjs).
		expect(midString.when).toBe("config.hopline.enableExtras");
	});

	it("requires a version", () => {
		expect(() => nightlifyPackageJson("{}", undefined)).toThrow(/version/);
	});
});
