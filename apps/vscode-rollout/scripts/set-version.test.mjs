import { describe, expect, it } from "bun:test";
import { setPackageVersion } from "./set-version.mjs";

const fixture = JSON.stringify(
	{
		name: "hopline",
		displayName: "Hopline",
		publisher: "wawtt2",
		version: "4.0.0",
		contributes: {
			commands: [{ command: "hopline.plusButtonClicked", title: "New Task" }],
		},
	},
	null,
	"\t",
);

describe("setPackageVersion", () => {
	it("stamps the version and touches nothing else", () => {
		const pkg = JSON.parse(setPackageVersion(fixture, "4.1.0"));
		expect(pkg.version).toBe("4.1.0");
		expect(pkg.name).toBe("hopline");
		expect(pkg.displayName).toBe("Hopline");
		expect(pkg.publisher).toBe("wawtt2");
		expect(pkg.contributes.commands[0].command).toBe(
			"hopline.plusButtonClicked",
		);
	});

	it("requires a version", () => {
		expect(() => setPackageVersion(fixture, undefined)).toThrow(/version/);
		expect(() => setPackageVersion(fixture, "")).toThrow(/version/);
	});
});
