import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	installMcpServer,
	installPlugin,
	parseMcpInstallArgs,
	SKILLS_CLI_AGENT,
	SKILLS_CLI_PACKAGE,
} from "@hopline/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	fetchMarketplaceCatalog,
	getOfficialPluginInstallPath,
	installMarketplaceEntry,
	listMarketplaceInstalledEntries,
	uninstallLocalPrimitive,
	uninstallMarketplaceEntry,
} from "./marketplace";
import type { JsonRecord } from "./types";

// Marketplace plugin installs run in-process through @hopline/core (spawning a
// `hopline` binary fails with 'Executable not found in $PATH: "hopline"' in the
// packaged app). Stub only installPlugin; everything else stays real.
vi.mock(import("@hopline/core"), async (importOriginal) => ({
	...(await importOriginal()),
	installPlugin: vi.fn(),
}));
const installPluginMock = vi.mocked(installPlugin);

describe("fetchMarketplaceCatalog", () => {
	it("serves the vendored catalog by default without any network call", async () => {
		const fetchImpl = vi.fn();
		const catalog = (await fetchMarketplaceCatalog(fetchImpl as never)) as {
			entries: unknown[];
			counts: { total: number };
		};
		expect(fetchImpl).not.toHaveBeenCalled();
		expect(catalog.entries.length).toBeGreaterThan(100);
		expect(catalog.counts.total).toBe(catalog.entries.length);
	});

	it("vendored catalog skill installs reference the upstream cline/* repos, not hopline/*", async () => {
		// The upstream skill repos still live under the `cline` GitHub org;
		// `github.com/hopline/skills` 404s, so `npx skills add hopline/skills`
		// fails with "Authentication failed" (public repo, wrong org).
		// A brand rename must not rewrite upstream source identifiers.
		const catalog = (await fetchMarketplaceCatalog(vi.fn() as never)) as {
			entries: Array<{
				type?: string;
				repo?: string;
				homepage?: string;
				icon?: string;
				install?: { args?: string[]; command?: string };
			}>;
		};
		for (const entry of catalog.entries) {
			const serialized = JSON.stringify(entry);
			expect(serialized).not.toContain("github.com/hopline/");
			expect(serialized).not.toContain("hopline.github.io");
		}
		const skillSources = catalog.entries
			.filter((entry) => entry.type === "skill")
			.flatMap((entry) => entry.install?.args ?? []);
		expect(skillSources.length).toBeGreaterThan(0);
		expect(skillSources.some((arg) => arg === "cline/skills")).toBe(true);
		expect(skillSources.some((arg) => arg === "cline/sdk-skill")).toBe(true);
	});

	it("fetches the remote catalog when HOPLINE_MARKETPLACE_CATALOG_URL is set", async () => {
		vi.stubEnv(
			"HOPLINE_MARKETPLACE_CATALOG_URL",
			"https://example.test/catalog.json",
		);
		const fetchImpl = vi.fn(async () => ({
			ok: true,
			json: async () => ({ version: 1, entries: [] }),
		}));
		await expect(fetchMarketplaceCatalog(fetchImpl as never)).resolves.toEqual({
			version: 1,
			entries: [],
		});
		expect(fetchImpl).toHaveBeenCalledWith(
			"https://example.test/catalog.json",
			expect.anything(),
		);
	});
});

const GOAL_ENTRY = {
	id: "goal",
	type: "plugin",
	name: "Goal",
	install: { args: ["goal"] },
};

const SKILL_ENTRY = {
	id: "example-skill",
	type: "skill",
	name: "Example Skill",
	install: { args: ["https://github.com/cline/skills.git"] },
};

let tempHoplineDir: string;
let previousHoplineDir: string | undefined;

beforeEach(async () => {
	tempHoplineDir = await mkdtemp(join(tmpdir(), "desktop-marketplace-"));
	previousHoplineDir = process.env.HOPLINE_DIR;
	process.env.HOPLINE_DIR = tempHoplineDir;
	installPluginMock.mockReset().mockImplementation(async (options) => ({
		source: options.source,
		installPath: goalInstallDir(),
		entryPaths: [],
		mcpSyncFailures: [],
		mcpOAuthCandidates: [],
	}));
});

afterEach(async () => {
	vi.unstubAllEnvs();
	if (previousHoplineDir === undefined) {
		delete process.env.HOPLINE_DIR;
	} else {
		process.env.HOPLINE_DIR = previousHoplineDir;
	}
	await rm(tempHoplineDir, { recursive: true, force: true });
});

function goalInstallDir(): string {
	const path = getOfficialPluginInstallPath("goal");
	if (!path) {
		throw new Error("expected an official install path for goal");
	}
	return path;
}

describe("official plugin install detection", () => {
	it("installs plugins in-process through @hopline/core", async () => {
		const result = await installMarketplaceEntry({ entry: GOAL_ENTRY });

		expect(result).toMatchObject({
			status: "installed",
			message: "Installed Goal.",
		});
		expect(installPluginMock).toHaveBeenCalledWith({
			source: "goal",
			force: false,
		});
	});

	it("does not treat a leftover empty install directory as installed", async () => {
		// Regression: a failed or interrupted install can leave the directory
		// behind with nothing in it. The next install attempt then returned
		// "already installed" without running the installer, so the UI flipped
		// the entry to Uninstall with no error while nothing actually worked.
		await mkdir(goalInstallDir(), { recursive: true });
		installPluginMock.mockRejectedValueOnce(new Error("install exploded"));

		await expect(
			installMarketplaceEntry({ entry: GOAL_ENTRY }),
		).rejects.toThrow(/install exploded/);
		expect(installPluginMock).toHaveBeenCalledTimes(1);
	});

	it("passes force so a retry can reclaim the leftover directory", async () => {
		// Without force the installer refuses to replace the existing path
		// ("Plugin is already installed at ... Use --force to replace it."),
		// so every retry from the UI would fail against the stale directory.
		await mkdir(goalInstallDir(), { recursive: true });

		const result = await installMarketplaceEntry({ entry: GOAL_ENTRY });

		expect(result).toMatchObject({
			status: "installed",
			message: "Installed Goal.",
		});
		expect(installPluginMock).toHaveBeenCalledWith({
			source: "goal",
			force: true,
		});
	});

	it("still short-circuits when the directory contains a plugin module", async () => {
		const installDir = goalInstallDir();
		await mkdir(join(installDir, "package"), { recursive: true });
		await writeFile(
			join(installDir, "package.json"),
			JSON.stringify({
				name: "goal",
				private: true,
				hopline: { plugins: [{ paths: ["./package/index.ts"] }] },
			}),
		);
		await writeFile(
			join(installDir, "package", "index.ts"),
			"export default {};",
		);

		const result = await installMarketplaceEntry({ entry: GOAL_ENTRY });

		expect(result).toMatchObject({
			status: "installed",
			message: "Goal is already installed.",
		});
		expect(installPluginMock).not.toHaveBeenCalled();
	});

	it("uses the Hub inventory and deletion API for Marketplace MCP removal", async () => {
		const entry = {
			id: "local",
			type: "mcp",
			install: { args: ["local", "--", "node"] },
		};
		expect(
			listMarketplaceInstalledEntries(
				{ entries: [entry] },
				{ mcp: { servers: [{ name: "local" }] } },
			).installedKeys,
		).toEqual(["mcp:local"]);
		const remove = vi.fn(async () => ({
			settingsPath: "/hub/settings.json",
			hasSettingsFile: true,
			servers: [],
		}));
		const mcp = { install: vi.fn(), delete: remove };
		expect(await uninstallMarketplaceEntry({ entry }, { mcp })).toMatchObject({
			status: "uninstalled",
			details: { mcp: { servers: [] } },
		});
		expect(
			await uninstallLocalPrimitive({ type: "mcp", id: "local" }, { mcp }),
		).toMatchObject({ status: "uninstalled" });
		expect(remove).toHaveBeenNthCalledWith(1, "local");
		expect(remove).toHaveBeenNthCalledWith(2, "local");
	});

	it("registers MCP servers through the Hub API, honoring the -- args separator", async () => {
		const settingsPath = join(tempHoplineDir, "hopline_mcp_settings.json");
		const previousSettingsPath = process.env.HOPLINE_MCP_SETTINGS_PATH;
		process.env.HOPLINE_MCP_SETTINGS_PATH = settingsPath;
		try {
			const install = vi.fn(async (args: string[]) =>
				installMcpServer(parseMcpInstallArgs(args)),
			);
			const result = await installMarketplaceEntry(
				{
					entry: {
						id: "aikido",
						type: "mcp",
						name: "Aikido",
						install: {
							args: ["aikido", "--", "npx", "-y", "@aikidosec/mcp@1.0.9"],
						},
					},
				},
				{ mcp: { install, delete: vi.fn() } },
			);

			expect(install).toHaveBeenCalledWith([
				"aikido",
				"--",
				"npx",
				"-y",
				"@aikidosec/mcp@1.0.9",
			]);
			expect(result).toMatchObject({
				status: "installed",
				message: "Installed Aikido.",
			});
			const settings = JSON.parse(await readFile(settingsPath, "utf8")) as {
				mcpServers: Record<string, { transport?: unknown }>;
			};
			expect(settings.mcpServers.aikido?.transport).toEqual({
				type: "stdio",
				command: "npx",
				args: ["-y", "@aikidosec/mcp@1.0.9"],
			});
		} finally {
			if (previousSettingsPath === undefined) {
				delete process.env.HOPLINE_MCP_SETTINGS_PATH;
			} else {
				process.env.HOPLINE_MCP_SETTINGS_PATH = previousSettingsPath;
			}
		}
	});

	it("excludes partial install directories from the installed entries list", async () => {
		await mkdir(goalInstallDir(), { recursive: true });

		const empty = listMarketplaceInstalledEntries({ entries: [GOAL_ENTRY] }, {
			plugins: [],
		} as JsonRecord);
		expect(empty.installedKeys).toEqual([]);

		const installDir = goalInstallDir();
		await mkdir(join(installDir, "package"), { recursive: true });
		await writeFile(
			join(installDir, "package", "index.ts"),
			"export default {};",
		);
		const populated = listMarketplaceInstalledEntries(
			{ entries: [GOAL_ENTRY] },
			{ plugins: [] } as JsonRecord,
		);
		expect(populated.installedKeys).toEqual(["plugin:goal"]);
	});

	it("does not match portable Agent Plugins to Hopline marketplace entries", () => {
		const result = listMarketplaceInstalledEntries({ entries: [GOAL_ENTRY] }, {
			plugins: [
				{
					id: "agent-plugin:goal",
					name: "goal",
					path: "/home/user/.agents/plugins/goal",
					agentPlugin: true,
				},
			],
		} as JsonRecord);

		expect(result.installedKeys).toEqual([]);
	});
});

describe("skill install failures", () => {
	it("explains the missing Git dependency when the skills CLI cannot spawn git", async () => {
		vi.stubEnv("HOME", tempHoplineDir);
		const spawnCommand = vi.fn().mockResolvedValue({
			exitCode: 1,
			stdout: "",
			stderr:
				"Failed to clone https://github.com/cline/skills.git: Error: spawn git ENOENT",
		});

		await expect(
			installMarketplaceEntry({ entry: SKILL_ENTRY }, { spawnCommand }),
		).rejects.toThrow(
			/Git is required to install this skill\. Install Git, make sure it is on PATH, and retry\./,
		);
		expect(spawnCommand).toHaveBeenCalledWith("npx", [
			"-y",
			SKILLS_CLI_PACKAGE,
			"add",
			"https://github.com/cline/skills.git",
			"-g",
			"-a",
			SKILLS_CLI_AGENT,
			"-y",
		]);
	});

	it("keeps unrelated CLI errors without Git guidance", async () => {
		vi.stubEnv("HOME", tempHoplineDir);
		const spawnCommand = vi.fn().mockResolvedValue({
			exitCode: 1,
			stdout: "",
			stderr: "Network request failed",
		});

		await expect(
			installMarketplaceEntry({ entry: SKILL_ENTRY }, { spawnCommand }),
		).rejects.toThrow(
			"Skill install failed with exit code 1:\nNetwork request failed",
		);
	});
});
