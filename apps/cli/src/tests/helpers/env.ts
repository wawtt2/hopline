// ---------------------------------------------------------------------------
// Environment helpers for test setup.
//
// Usage:
//   test.use({ env: hoplineEnv("default") });
//   test.use({ env: hoplineEnv("claude-sonnet-4.6") });
//   test.use({ env: hoplineEnv("/absolute/path/to/config") });
// ---------------------------------------------------------------------------

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const TEST_SUITE_ROOT = new URL("../", import.meta.url).pathname;

let envCounter = 0;

/**
 * Trusts the folders the suites launch the CLI in (this checkout and `/tmp`)
 * so the workspace trust prompt stays out of tests that run in a terminal.
 */
export function trustTestWorkspaces(dataDir: string): void {
	const checkoutRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
		encoding: "utf8",
	}).trim();
	const settingsDir = path.join(dataDir, "settings");
	mkdirSync(settingsDir, { recursive: true });
	writeFileSync(
		path.join(settingsDir, "trusted-workspaces.json"),
		JSON.stringify({ trustedWorkspaces: [checkoutRoot, "/tmp"] }),
	);
}

function createIsolatedHoplineDir(sourceDir: string): string {
	const tempRoot = mkdtempSync(path.join(os.tmpdir(), "hopline-tui-test-"));
	const targetDir = path.join(tempRoot, "hopline");
	cpSync(sourceDir, targetDir, {
		recursive: true,
		errorOnExist: false,
		force: true,
	});
	mkdirSync(path.join(targetDir, "home"), { recursive: true });
	return targetDir;
}

function nextHubPort(): string {
	envCounter += 1;
	const basePort = 30_000 + (process.pid % 10_000);
	return String(basePort + (envCounter % 10_000));
}

/**
 * Build the process environment for a hopline test.
 *
 * @param configDir - Named config under `configs/`, or an absolute path.
 * @param extra     - Additional env vars to merge in (override defaults).
 */
export function hoplineEnv(
	configDir: string,
	extra: NodeJS.ProcessEnv = {},
): NodeJS.ProcessEnv {
	const hoplinePath = path.isAbsolute(configDir)
		? configDir
		: path.join(TEST_SUITE_ROOT, "configs", configDir);
	const isolatedHoplinePath = createIsolatedHoplineDir(hoplinePath);
	const dataDir = path.join(isolatedHoplinePath, "data");
	trustTestWorkspaces(dataDir);

	// Determine effective VCR mode: extra overrides > parent env > default "playback"
	const effectiveVcrMode =
		extra.HOPLINE_VCR ?? process.env.HOPLINE_VCR ?? "playback";

	// During recording, authenticated configs read real OAuth credentials from
	// ~/.hopline/data/settings/providers.json while keeping all other settings
	// (model, provider, global state) from the mock config directory.
	const isRecording = effectiveVcrMode === "record";
	const isAuthenticated = configDir !== "unauthenticated";
	const realProvidersFile =
		isRecording && isAuthenticated
			? path.join(os.homedir(), ".hopline", "data", "settings", "providers.json")
			: undefined;

	// Remove CI so terminal renderers treat the spawned process as interactive.
	// Remove VITEST so the spawned CLI binary doesn't skip initVcr().
	// cli/src/index.ts guards `initVcr` behind `process.env.VITEST !== "true"`,
	// so if the parent vitest process's VITEST=true leaks into the child, VCR
	// recording/playback is silently skipped.
	const { CI: _ci, VITEST: _vitest, ...cleanEnv } = process.env;
	if (!isAuthenticated) {
		delete cleanEnv.HOPLINE_API_KEY;
	}

	// Only enable VCR when a cassette path is provided (via extra or parent env),
	// otherwise tests without cassettes would trigger a spurious
	// "[VCR] No HOPLINE_VCR_CASSETTE" warning on every run.
	const hasCassette = !!(
		extra.HOPLINE_VCR_CASSETTE ?? process.env.HOPLINE_VCR_CASSETTE
	);
	const vcrDefaults = hasCassette
		? { HOPLINE_VCR: "playback", HOPLINE_VCR_FILTER: "" }
		: {};

	// the order of these env vars matter; later ones override earlier ones
	return {
		...vcrDefaults,
		...cleanEnv,
		...(realProvidersFile
			? { HOPLINE_PROVIDER_SETTINGS_PATH: realProvidersFile }
			: {}),
		HOPLINE_TELEMETRY_DISABLED: "1",
		HOME: path.join(isolatedHoplinePath, "home"),
		HOPLINE_DIR: isolatedHoplinePath,
		HOPLINE_DATA_DIR: dataDir,
		HOPLINE_DB_DATA_DIR: path.join(dataDir, "db"),
		HOPLINE_GLOBAL_SETTINGS_PATH: path.join(
			dataDir,
			"settings",
			"global-settings.json",
		),
		HOPLINE_HOOKS_LOG_PATH: path.join(dataDir, "logs", "hooks.jsonl"),
		HOPLINE_HUB_DISCOVERY_PATH: path.join(
			dataDir,
			"locks",
			"hub",
			"discovery.json",
		),
		HOPLINE_HUB_PORT: nextHubPort(),
		HOPLINE_MCP_SETTINGS_PATH: path.join(
			dataDir,
			"settings",
			"hopline_mcp_settings.json",
		),
		...(realProvidersFile
			? {}
			: {
					HOPLINE_PROVIDER_SETTINGS_PATH: path.join(
						dataDir,
						"settings",
						"providers.json",
					),
				}),
		HOPLINE_SESSION_DATA_DIR: path.join(dataDir, "sessions"),
		HOPLINE_TEAM_DATA_DIR: path.join(dataDir, "teams"),
		HOPLINE_DISABLE_CLINE_PASS_NOTICE: "1",
		NO_UPDATE_NOTIFIER: "1",
		HOPLINE_NO_AUTO_UPDATE: "1",
		...extra,
	};
}
