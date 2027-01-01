import { describe, expect, it } from "vitest";
import { telemetryDefineArgs } from "./telemetry-define-args";

function defineMap(args: string[]): Record<string, string> {
	const map: Record<string, string> = {};
	for (let index = 0; index < args.length; index += 2) {
		expect(args[index]).toBe("--define");
		const pair = args[index + 1];
		const separator = pair.indexOf("=");
		map[pair.slice(0, separator)] = pair.slice(separator + 1);
	}
	return map;
}

describe("telemetryDefineArgs", () => {
	it("includes the feature-flags API key define only when the var is set", () => {
		const withoutKeys = defineMap(telemetryDefineArgs({}));
		expect(withoutKeys).not.toHaveProperty(
			"process.env.TELEMETRY_SERVICE_API_KEY",
		);
		expect(withoutKeys).not.toHaveProperty(
			"process.env.ERROR_SERVICE_API_KEY",
		);

		const withKeys = defineMap(
			telemetryDefineArgs({
				TELEMETRY_SERVICE_API_KEY: "tk",
			}),
		);
		expect(withKeys["process.env.TELEMETRY_SERVICE_API_KEY"]).toBe('"tk"');
	});

	it("inlines the cloud-agents toggle only when set at build time", () => {
		const withoutToggle = defineMap(telemetryDefineArgs({}));
		expect(withoutToggle).not.toHaveProperty(
			"process.env.HOPLINE_CODE_CLOUD_AGENTS",
		);

		const withToggle = defineMap(
			telemetryDefineArgs({ HOPLINE_CODE_CLOUD_AGENTS: "1" }),
		);
		expect(withToggle["process.env.HOPLINE_CODE_CLOUD_AGENTS"]).toBe('"1"');
	});

	it("JSON-escapes values so quotes survive the define", () => {
		const defines = defineMap(
			telemetryDefineArgs({
				TELEMETRY_SERVICE_API_KEY: 'x-quote="quoted"',
			}),
		);
		expect(defines["process.env.TELEMETRY_SERVICE_API_KEY"]).toBe(
			JSON.stringify('x-quote="quoted"'),
		);
		expect(JSON.parse(defines["process.env.TELEMETRY_SERVICE_API_KEY"])).toBe(
			'x-quote="quoted"',
		);
	});
});
