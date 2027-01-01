/**
 * Build-time inlining of optional secrets/features for the packaged
 * sidecar binary, mirroring the CLI bundle (`apps/cli/bun.mts`).
 * Remote telemetry reporting (OpenTelemetry/OTLP exporters) has been
 * removed, so no OTEL_* vars are inlined any more.
 */

/** Inlined only when present so secrets never inline as empty markers. */
const OPTIONAL_SECRET_ENV_VARS = ["TELEMETRY_SERVICE_API_KEY"] as const;

/** Optional build-time overrides for packaged dogfood builds. */
const OPTIONAL_FEATURE_ENV_VARS = ["HOPLINE_CODE_CLOUD_AGENTS"] as const;

/**
 * `--define` argument pairs for `bun build`, e.g.
 * `["--define", 'process.env.TELEMETRY_SERVICE_API_KEY="..."']`.
 */
export function telemetryDefineArgs(
	env: Record<string, string | undefined> = process.env,
): string[] {
	const args: string[] = [];
	const define = (name: string, value: string) => {
		args.push("--define", `process.env.${name}=${JSON.stringify(value)}`);
	};
	for (const name of [
		...OPTIONAL_SECRET_ENV_VARS,
		...OPTIONAL_FEATURE_ENV_VARS,
	]) {
		const value = env[name];
		if (value) {
			define(name, value);
		}
	}
	return args;
}
