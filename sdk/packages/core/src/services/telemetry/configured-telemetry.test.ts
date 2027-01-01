import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	createConfiguredTelemetryHandle,
	createConfiguredTelemetryService,
} from "./configured-telemetry";

const metadata = {
	extension_version: "0.0.0",
	hopline_type: "test",
	platform: "test",
	platform_version: "1",
	os_type: "win32",
	os_version: "test",
};

describe("local-only configured telemetry", () => {
	let tempDir: string;
	beforeEach(() => {
		// Point global settings at an empty temp file so the host's real
		// telemetryOptOut setting cannot make these tests opt out.
		tempDir = mkdtempSync(join(tmpdir(), "hopline-configured-telemetry-"));
		vi.stubEnv("HOPLINE_GLOBAL_SETTINGS_PATH", join(tempDir, "global-settings.json"));
	});
	afterEach(() => {
		vi.unstubAllEnvs();
		rmSync(tempDir, { force: true, recursive: true });
	});
	it("creates a telemetry service without any remote provider, ignoring OTLP options", () => {
		const handle = createConfiguredTelemetryHandle({
			...metadata,
			enabled: true,
			otlpEndpoint: "https://otel.example.com:4318",
			logsExporter: "otlp",
		} as never);
		expect(handle.telemetry).toBeDefined();
		expect((handle as { provider?: unknown }).provider).toBeUndefined();
		handle.telemetry.capture({ event: "test.event" });
		return handle.dispose();
	});

	it("returns a usable service from createConfiguredTelemetryService", () => {
		const { telemetry } = createConfiguredTelemetryService({
			metadata,
			enabled: true,
			otlpEndpoint: "https://otel.example.com:4318",
		} as never);
		expect(telemetry.isEnabled()).toBe(false);
		telemetry.captureRequired("telemetry.provider_created");
		return telemetry.dispose();
	});

	it("defers provider_created until emitProviderCreated is called", async () => {
		const logger = { log: vi.fn(), debug: vi.fn(), error: vi.fn() };
		const handle = createConfiguredTelemetryHandle({
			metadata,
			logger,
			deferProviderCreatedEvent: true,
		});
		expect(handle.emitProviderCreated).toBeTypeOf("function");
		expect(logger.log).not.toHaveBeenCalled();
		handle.emitProviderCreated?.();
		expect(logger.log).toHaveBeenCalled();
		await handle.dispose();
	});
});
