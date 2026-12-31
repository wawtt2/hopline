import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	HOPLINE_ENVIRONMENT_ENV,
	HOPLINE_ENVIRONMENT_OVERRIDE_ENV,
	HOPLINE_ENVIRONMENTS,
	DEFAULT_HOPLINE_ENVIRONMENT,
	getHoplineEnvironmentConfig,
	resolveHoplineAppUrl,
	resolveHoplineEnvironment,
} from "./hopline-environment";

const ENV_KEYS = [
	HOPLINE_ENVIRONMENT_ENV,
	HOPLINE_ENVIRONMENT_OVERRIDE_ENV,
	"HOPLINE_API_BASE_URL",
] as const;

const originalEnvValues = Object.fromEntries(
	ENV_KEYS.map((key) => [key, process.env[key]]),
);

beforeEach(() => {
	vi.unstubAllGlobals();
	for (const key of ENV_KEYS) {
		delete process.env[key];
	}
});

afterEach(() => {
	vi.unstubAllGlobals();
	for (const key of ENV_KEYS) {
		const value = originalEnvValues[key];
		if (typeof value === "string") {
			process.env[key] = value;
		} else {
			delete process.env[key];
		}
	}
});

describe("resolveHoplineEnvironment", () => {
	it("defaults to production when no env var is set", () => {
		expect(resolveHoplineEnvironment()).toBe(DEFAULT_HOPLINE_ENVIRONMENT);
	});

	it("reads HOPLINE_ENVIRONMENT from process.env", () => {
		process.env[HOPLINE_ENVIRONMENT_ENV] = "staging";
		expect(resolveHoplineEnvironment()).toBe("staging");

		process.env[HOPLINE_ENVIRONMENT_ENV] = "local";
		expect(resolveHoplineEnvironment()).toBe("local");
	});

	it("prefers HOPLINE_ENVIRONMENT_OVERRIDE over HOPLINE_ENVIRONMENT", () => {
		process.env[HOPLINE_ENVIRONMENT_OVERRIDE_ENV] = "local";
		process.env[HOPLINE_ENVIRONMENT_ENV] = "staging";

		expect(resolveHoplineEnvironment()).toBe("local");
	});

	it("normalizes case and surrounding whitespace", () => {
		process.env[HOPLINE_ENVIRONMENT_ENV] = "  STAGING  ";

		expect(resolveHoplineEnvironment()).toBe("staging");
	});

	it("ignores unknown values and falls through to the next source", () => {
		process.env[HOPLINE_ENVIRONMENT_OVERRIDE_ENV] = "qa";
		process.env[HOPLINE_ENVIRONMENT_ENV] = "staging";
		expect(resolveHoplineEnvironment()).toBe("staging");

		delete process.env[HOPLINE_ENVIRONMENT_OVERRIDE_ENV];
		process.env[HOPLINE_ENVIRONMENT_ENV] = "qa";
		expect(resolveHoplineEnvironment()).toBe(DEFAULT_HOPLINE_ENVIRONMENT);
	});

	it("defaults to production when process is unavailable", () => {
		vi.stubGlobal("process", undefined);

		expect(resolveHoplineEnvironment()).toBe(DEFAULT_HOPLINE_ENVIRONMENT);
	});
});

describe("getHoplineEnvironmentConfig", () => {
	it("returns the config for an explicit environment", () => {
		expect(getHoplineEnvironmentConfig("staging")).toBe(
			HOPLINE_ENVIRONMENTS.staging,
		);
		expect(getHoplineEnvironmentConfig("local")).toBe(HOPLINE_ENVIRONMENTS.local);
		expect(getHoplineEnvironmentConfig("production")).toBe(
			HOPLINE_ENVIRONMENTS.production,
		);
	});

	it("falls back to production by default", () => {
		expect(getHoplineEnvironmentConfig()).toBe(HOPLINE_ENVIRONMENTS.production);
	});

	it("uses the resolved process.env environment when no explicit environment is provided", () => {
		process.env[HOPLINE_ENVIRONMENT_ENV] = "staging";

		expect(getHoplineEnvironmentConfig()).toBe(HOPLINE_ENVIRONMENTS.staging);
	});

	it("applies HOPLINE_API_BASE_URL without mutating the catalog config", () => {
		process.env.HOPLINE_API_BASE_URL = "http://127.0.0.1:3000";

		expect(getHoplineEnvironmentConfig("local")).toEqual({
			...HOPLINE_ENVIRONMENTS.local,
			apiBaseUrl: "http://127.0.0.1:3000",
			mcpBaseUrl: "http://127.0.0.1:3000/v1/mcp",
		});
		expect(HOPLINE_ENVIRONMENTS.local.apiBaseUrl).toBe("http://localhost:7777");
	});

	it("defaults to production when process is unavailable", () => {
		vi.stubGlobal("process", undefined);

		expect(getHoplineEnvironmentConfig()).toBe(HOPLINE_ENVIRONMENTS.production);
	});
});

describe("resolveHoplineAppUrl", () => {
	const app = "https://app.cline.bot";

	it("resolves a path and its query string on the app", () => {
		expect(resolveHoplineAppUrl("/dashboard/account?tab=privacy", app)).toBe(
			"https://app.cline.bot/dashboard/account?tab=privacy",
		);
	});

	it("returns undefined for a missing path or app URL", () => {
		expect(resolveHoplineAppUrl(undefined, app)).toBeUndefined();
		expect(resolveHoplineAppUrl("", app)).toBeUndefined();
		expect(resolveHoplineAppUrl("/dashboard", undefined)).toBeUndefined();
		expect(resolveHoplineAppUrl("/dashboard", "not a url")).toBeUndefined();
	});

	it.each([
		"https://evil.example/dashboard",
		"//evil.example/dashboard",
		"javascript:alert(1)",
		"http://app.cline.bot/dashboard",
	])("rejects %s, which leaves the app's origin", (path) => {
		expect(resolveHoplineAppUrl(path, app)).toBeUndefined();
	});
});

describe("HOPLINE_ENVIRONMENTS catalog", () => {
	it("exposes an environment field that matches its key", () => {
		for (const [key, config] of Object.entries(HOPLINE_ENVIRONMENTS)) {
			expect(config.environment).toBe(key);
		}
	});

	it("populates appBaseUrl, apiBaseUrl, and mcpBaseUrl for every environment", () => {
		for (const config of Object.values(HOPLINE_ENVIRONMENTS)) {
			expect(config.appBaseUrl).toMatch(/^https?:\/\//);
			expect(config.apiBaseUrl).toMatch(/^https?:\/\//);
			expect(config.mcpBaseUrl).toMatch(/^https?:\/\//);
		}
	});
});
