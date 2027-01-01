import type { OpenTelemetryClientConfig, TelemetryMetadata } from "./telemetry";

export interface HoplineTelemetryServiceConfig extends OpenTelemetryClientConfig {
	metadata: TelemetryMetadata;
}

/**
 * Remote telemetry reporting (OpenTelemetry/OTLP exporters) has been
 * removed, so build-time telemetry config is always disabled. The type is
 * retained for backwards-compatible call sites; exporter fields are ignored
 * by the local-only telemetry factory in `@hopline/core`.
 */
function getTelemetryBuildTimeConfig(): OpenTelemetryClientConfig {
	return {
		enabled: false,
	};
}

export function createHoplineTelemetryServiceMetadata(
	overrides: Partial<TelemetryMetadata> = {},
): TelemetryMetadata {
	return {
		extension_version: "unknown",
		hopline_type: "unknown",
		platform: "terminal",
		platform_version: process?.version || "unknown",
		os_type: process?.platform || "unknown",
		os_version:
			process?.platform === "win32"
				? (process?.env?.OS ?? "unknown")
				: "unknown",
		...overrides,
	};
}

export function createHoplineTelemetryServiceConfig(
	configOverrides: Partial<HoplineTelemetryServiceConfig> = {},
): HoplineTelemetryServiceConfig {
	return {
		...getTelemetryBuildTimeConfig(),
		...configOverrides,
		metadata: createHoplineTelemetryServiceMetadata(configOverrides.metadata),
	};
}
