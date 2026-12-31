import type { Dirent } from "node:fs";
import {
	appendFileSync,
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
} from "node:fs";
import { homedir } from "node:os";
import {
	basename,
	dirname,
	extname,
	isAbsolute,
	join,
	relative,
	resolve,
} from "node:path";
import type { PluginManifest } from "..";
import {
	HOPLINE_CHAT_WORKSPACE_DIRECTORY_NAME,
	HOPLINE_WORKSPACES_DIRECTORY_NAME,
} from "./chat-workspace-paths";

// Keep the structural pieces browser-safe while exposing them through the
// canonical Node storage-path module alongside the data-dir resolver.
export {
	HOPLINE_CHAT_WORKSPACE_DIRECTORY_NAME,
	HOPLINE_WORKSPACES_DIRECTORY_NAME,
	isChatWorkspacePath,
} from "./chat-workspace-paths";

const DEPRECATED_CONFIG_DIR = ".hoplinerules";
const HOPLINE_CONFIG_DIR = ".hopline";
/**
 * Claude Code's project directory. Skills authored for Claude Code live in
 * `.claude/skills`, which is documented as a supported project skill location,
 * so Hopline must scan it too — otherwise the same skill folder works in Claude
 * Code but is silently invisible in Hopline.
 */
const CLAUDE_CONFIG_DIR = ".claude";
/**
 * The vendor-neutral `.agents` directory. Originally adopted only for the
 * agentskills.io skills convention (hence the historical name), it is now also
 * the root for Agent Plugins under `.agents/plugins`.
 */
const LEGACY_AGENT_SKILLS_CONFIG_DIR = ".agents";
const AGENTS_CONFIG_DIR = LEGACY_AGENT_SKILLS_CONFIG_DIR;

export const AGENT_CONFIG_DIRECTORY_NAME = "agents";
export const HOOKS_CONFIG_DIRECTORY_NAME = "hooks";
export const SKILLS_CONFIG_DIRECTORY_NAME = "skills";
export const RULES_CONFIG_DIRECTORY_NAME = "rules";
export const WORKFLOWS_CONFIG_DIRECTORY_NAME = "workflows";
export const PLUGINS_DIRECTORY_NAME = "plugins";
export const AGENTS_RULES_FILE_NAME = "AGENTS.md";

/**
 * Manifest that marks a directory as an Agent Plugin (agent-plugins.org).
 * Per the specification a plugin MUST carry this file at its root, which makes
 * it the discriminator between the two package lanes:
 *
 * - Agent plugin  -> `<root>/plugin.json`, discovered under `.agents/plugins`
 * - Hopline plugin  -> a JS/TS module, discovered under `.hopline/plugins`
 *
 * Hopline plugin discovery treats it as a hard stop: a directory carrying this
 * file is never scanned for Hopline plugin modules, so a plugin authored for
 * another client and dropped into a Hopline plugin root cannot have its skill
 * scripts or another vendor's extension directory imported as Hopline code.
 */
export const AGENT_PLUGIN_MANIFEST_FILE_NAME = "plugin.json";

/**
 * Shared workspace for all sessions started without a `cwd`/`workspaceRoot`.
 * Lives under the hopline data dir (not `os.tmpdir()`) so OS temp reapers never
 * delete user work, the path is private to the user on multi-user hosts, and
 * the directory shares the session store's lifecycle and env overrides.
 */
export function resolveChatWorkspacePath(): string {
	return join(
		resolveHoplineDataDir(),
		HOPLINE_WORKSPACES_DIRECTORY_NAME,
		HOPLINE_CHAT_WORKSPACE_DIRECTORY_NAME,
	);
}

export const HOPLINE_MCP_SETTINGS_FILE_NAME = "hopline_mcp_settings.json";
export const HOPLINE_CONNECTOR_SETTINGS_FILE_NAME = "settings.json";

function resolveDefaultHomeDir(): string {
	const envHome = process?.env?.HOME?.trim();
	if (envHome && envHome !== "~") {
		return envHome;
	}
	const envUserProfile = process?.env?.USERPROFILE?.trim();
	if (envUserProfile) {
		return envUserProfile;
	}
	const envHomeDrive = process?.env?.HOMEDRIVE?.trim();
	const envHomePath = process?.env?.HOMEPATH?.trim();
	if (envHomeDrive && envHomePath) {
		return `${envHomeDrive}${envHomePath}`;
	}
	const osHomeDir = homedir().trim();
	if (osHomeDir && osHomeDir !== "~") {
		return osHomeDir;
	}
	return "~";
}

let HOME_DIR = resolveDefaultHomeDir();
let HOME_DIR_SET_EXPLICITLY = false;

export function setHomeDir(dir: string) {
	const trimmed = dir.trim();
	if (!trimmed) {
		return;
	}
	HOME_DIR = trimmed;
	HOME_DIR_SET_EXPLICITLY = true;
}

export function setHomeDirIfUnset(dir: string) {
	if (HOME_DIR_SET_EXPLICITLY) {
		return;
	}
	const trimmed = dir.trim();
	if (!trimmed) {
		return;
	}
	HOME_DIR = trimmed;
}

let HOPLINE_DIR: string | undefined;
let HOPLINE_DIR_SET_EXPLICITLY = false;

export function setHoplineDir(dir: string): void {
	const trimmed = dir.trim();
	if (!trimmed) {
		return;
	}
	HOPLINE_DIR = trimmed;
	HOPLINE_DIR_SET_EXPLICITLY = true;
}

export function setHoplineDirIfUnset(dir: string): void {
	if (HOPLINE_DIR_SET_EXPLICITLY) {
		return;
	}
	const trimmed = dir.trim();
	if (!trimmed) {
		return;
	}
	HOPLINE_DIR = trimmed;
}

let LEGACY_DIR_MIGRATION_ATTEMPTED = false;

/**
 * One-time migration for pre-rename installs: copy the legacy `~/.cline`
 * directory to `~/.hopline` when the new directory does not exist yet.
 * Only runs on the default (unset) home-relative path, never when the user
 * pinned an explicit dir via `setHoplineDir`/`HOPLINE_DIR`/`CLINE_DIR`.
 * Best-effort: failures leave resolution untouched so startup never breaks.
 */
export function migrateLegacyClineDirIfNeeded(): void {
	if (LEGACY_DIR_MIGRATION_ATTEMPTED || HOPLINE_DIR_SET_EXPLICITLY) {
		return;
	}
	LEGACY_DIR_MIGRATION_ATTEMPTED = true;
	if (process.env.HOPLINE_DIR?.trim() || process.env.CLINE_DIR?.trim()) {
		return;
	}
	const legacyDir = join(HOME_DIR, ".cline");
	const defaultDir = join(HOME_DIR, ".hopline");
	try {
		if (!existsSync(defaultDir) && statSync(legacyDir).isDirectory()) {
			cpSync(legacyDir, defaultDir, { recursive: true });
		}
	} catch {
		// Legacy dir missing or unreadable — resolveHoplineDir() still returns
		// the (fresh) default path below.
	}
}

/**
 * The pre-rename home directory (`~/.cline`). Read-only fallback for
 * artifacts written before the Hopline rename (e.g. a hub discovery
 * record left by a still-running Cline-build daemon); new state is
 * never written here.
 */
export function resolveLegacyClineDir(): string {
	return join(HOME_DIR, ".cline");
}

export function resolveHoplineDir(): string {
	if (HOPLINE_DIR) {
		return HOPLINE_DIR;
	}
	const envDir = process.env.HOPLINE_DIR?.trim();
	if (envDir) {
		return envDir;
	}
	// Deprecated pre-rename override, kept for one release.
	const legacyEnvDir = process.env.CLINE_DIR?.trim();
	if (legacyEnvDir) {
		return legacyEnvDir;
	}
	migrateLegacyClineDirIfNeeded();
	return join(HOME_DIR, ".hopline");
}

/** @deprecated Use `setHoplineDir`. Kept for one release after the rename. */
export const setClineDir = setHoplineDir;
/** @deprecated Use `setHoplineDirIfUnset`. Kept for one release after the rename. */
export const setClineDirIfUnset = setHoplineDirIfUnset;
/** @deprecated Use `resolveHoplineDir`. Kept for one release after the rename. */
export const resolveClineDir = resolveHoplineDir;

export function resolveDocumentsHoplineDirectoryPath(): string {
	return join(HOME_DIR, "Documents", "Hopline");
}

type DocumentsExtensionName =
	| "Agents"
	| "Hooks"
	| "Rules"
	| "Workflows"
	| "Plugins";

export function resolveDocumentsExtensionPath(
	name: DocumentsExtensionName,
): string {
	return join(resolveDocumentsHoplineDirectoryPath(), name);
}

export function resolveHoplineDataDir(): string {
	// `CLINE_DATA_DIR` is the deprecated pre-rename override, kept for one release.
	const explicitDir = process.env.HOPLINE_DATA_DIR?.trim() ?? process.env.CLINE_DATA_DIR?.trim();
	if (explicitDir) {
		return explicitDir;
	}
	return join(resolveHoplineDir(), "data");
}

/** @deprecated Use `resolveHoplineDataDir`. Kept for one release after the rename. */
export const resolveClineDataDir = resolveHoplineDataDir;

export function resolveSessionDataDir(): string {
	const explicitDir = process.env.HOPLINE_SESSION_DATA_DIR?.trim();
	if (explicitDir) {
		return explicitDir;
	}
	return join(resolveHoplineDataDir(), "sessions");
}

export function resolveTeamDataDir(): string {
	const explicitDir = process.env.HOPLINE_TEAM_DATA_DIR?.trim();
	if (explicitDir) {
		return explicitDir;
	}
	return join(resolveHoplineDataDir(), "teams");
}

export function resolveConnectorDataDir(): string {
	const explicitDir = process.env.HOPLINE_CONNECTOR_DATA_DIR?.trim();
	if (explicitDir) {
		return explicitDir;
	}
	return join(resolveHoplineDataDir(), "connectors");
}

/**
 * Where a connector instance's stdout/stderr is captured. Both the CLI (which
 * spawns detached connectors directly) and the hub supervisor (which spawns and
 * reaps them) need to agree on this path, so it lives here rather than in
 * either one.
 */
export function resolveConnectorLogPath(
	channel: string,
	instanceKey: string,
): string {
	const safeChannel = channel.replace(/[^a-zA-Z0-9._-]+/g, "_");
	const safeKey = instanceKey.replace(/[^a-zA-Z0-9._-]+/g, "_");
	return join(
		resolveHoplineDataDir(),
		"logs",
		"connectors",
		safeChannel,
		`${safeKey}.log`,
	);
}

export function resolveConnectorSettingsPath(): string {
	const explicitPath = process.env.HOPLINE_CONNECTOR_SETTINGS_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveConnectorDataDir(), HOPLINE_CONNECTOR_SETTINGS_FILE_NAME);
}

export function resolveDbDataDir(): string {
	const explicitDir = process.env.HOPLINE_DB_DATA_DIR?.trim();
	if (explicitDir) {
		return explicitDir;
	}
	return join(resolveHoplineDataDir(), "db");
}

/**
 * Path to the dedicated connector configuration database.
 * Lives alongside `sessions.db` but is a separate file so connector
 * credentials/config stay decoupled from session storage.
 */
export function resolveConnectorsDbPath(): string {
	const explicitPath = process.env.HOPLINE_CONNECTORS_DB_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveDbDataDir(), "connectors.db");
}

/**
 * Path to the dedicated cron/automation database.
 * Lives alongside `sessions.db` but is a separate file so cron lifecycle,
 * retention, and query patterns stay decoupled from session storage.
 */
export function resolveCronDbPath(): string {
	const explicitPath = process.env.HOPLINE_CRON_DB_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveDbDataDir(), "cron.db");
}

/** Path to the dedicated agenda task queue database. */
export function resolveTasksDbPath(): string {
	const explicitPath = process.env.HOPLINE_TASKS_DB_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveDbDataDir(), "tasks.db");
}

export type TaskSpecsScope = "global" | "workspace";

export interface ResolveTaskSpecsDirOptions {
	/** Explicit directory, primarily for tests and embedded hosts. */
	taskSpecsDir?: string;
	scope: TaskSpecsScope;
	/** Required for workspace-scoped task specs. */
	workspaceRoot?: string;
}

/**
 * Home workspace for agent-created schedules: `~/.hopline/schedules/`.
 * Agent-created schedules are user-level routines, so they anchor here (and
 * their unattended sessions run here) instead of inheriting whichever chat
 * workspace happened to create them.
 */
export function resolveAgentSchedulesDir(): string {
	return join(resolveHoplineDir(), "schedules");
}

/** Global file-backed agenda tasks: `~/.hopline/tasks/`. */
export function resolveGlobalTaskSpecsDir(): string {
	return join(resolveHoplineDir(), "tasks");
}

/** Workspace file-backed agenda tasks: `<workspace>/.hopline/tasks/`. */
export function resolveWorkspaceTaskSpecsDir(workspaceRoot: string): string {
	const normalized = workspaceRoot.trim();
	if (!normalized) {
		throw new Error("workspaceRoot is required for workspace task scope");
	}
	return join(normalized, ".hopline", "tasks");
}

export function resolveTaskSpecsDir(
	options: ResolveTaskSpecsDirOptions,
): string {
	const explicit = options.taskSpecsDir?.trim();
	if (explicit) {
		return explicit;
	}
	if (options.scope === "workspace") {
		return resolveWorkspaceTaskSpecsDir(options.workspaceRoot ?? "");
	}
	return resolveGlobalTaskSpecsDir();
}

export type CronSpecsScope = "global" | "workspace";

export interface ResolveCronSpecsDirOptions {
	/**
	 * Explicit specs directory. Useful for tests and for future hosts that want
	 * to provide their own merged/global/workspace cron source root.
	 */
	cronSpecsDir?: string;
	/** Defaults to `global`, i.e. `~/.hopline/cron`. */
	scope?: CronSpecsScope;
	/** Required when `scope` is `workspace`. */
	workspaceRoot?: string;
}

/**
 * Global file-based cron spec authoring directory:
 *   `~/.hopline/cron/`
 */
export function resolveGlobalCronSpecsDir(): string {
	return join(resolveHoplineDir(), "cron");
}

/**
 * Workspace file-based cron spec authoring directory reserved for future
 * workspace-scoped automation support:
 *   `${workspaceRoot}/.hopline/cron/`
 */
export function resolveWorkspaceCronSpecsDir(workspaceRoot: string): string {
	return join(workspaceRoot, ".hopline", "cron");
}

/**
 * Directory containing file-based cron spec authoring.
 *
 * Default: global `~/.hopline/cron/`.
 * One-off: `*.md`
 * Recurring: `*.cron.md`
 * Event-driven: `events/*.event.md`
 *
 * A string argument is retained as a deprecated compatibility shorthand for
 * workspace scope. New code should pass `{ scope: "workspace", workspaceRoot }`
 * or use `resolveWorkspaceCronSpecsDir(workspaceRoot)` directly.
 */
export function resolveCronSpecsDir(workspaceRoot: string): string;
export function resolveCronSpecsDir(
	options?: ResolveCronSpecsDirOptions,
): string;
export function resolveCronSpecsDir(
	input?: string | ResolveCronSpecsDirOptions,
): string {
	if (typeof input === "string") {
		return resolveWorkspaceCronSpecsDir(input);
	}
	if (input?.cronSpecsDir?.trim()) {
		return input.cronSpecsDir.trim();
	}
	if (input?.scope === "workspace") {
		const workspaceRoot = input.workspaceRoot?.trim();
		if (!workspaceRoot) {
			throw new Error("workspaceRoot is required for workspace cron scope");
		}
		return resolveWorkspaceCronSpecsDir(workspaceRoot);
	}
	return resolveGlobalCronSpecsDir();
}

/** Directory where per-run markdown reports are written. */
export function resolveCronReportsDir(workspaceRoot: string): string;
export function resolveCronReportsDir(
	options?: ResolveCronSpecsDirOptions,
): string;
export function resolveCronReportsDir(
	input?: string | ResolveCronSpecsDirOptions,
): string {
	return join(
		resolveCronSpecsDir(input as ResolveCronSpecsDirOptions),
		"reports",
	);
}

/** Directory where event-spec files live inside the cron specs dir. */
export function resolveCronEventsDir(workspaceRoot: string): string;
export function resolveCronEventsDir(
	options?: ResolveCronSpecsDirOptions,
): string;
export function resolveCronEventsDir(
	input?: string | ResolveCronSpecsDirOptions,
): string {
	return join(
		resolveCronSpecsDir(input as ResolveCronSpecsDirOptions),
		"events",
	);
}

export function resolveProviderSettingsPath(): string {
	const explicitPath = process.env.HOPLINE_PROVIDER_SETTINGS_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveHoplineDataDir(), "settings", "providers.json");
}

export function resolveGlobalSettingsPath(): string {
	const explicitPath = process.env.HOPLINE_GLOBAL_SETTINGS_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveHoplineDataDir(), "settings", "global-settings.json");
}

export function resolveMcpSettingsPath(): string {
	const explicitPath = process.env.HOPLINE_MCP_SETTINGS_PATH?.trim();
	if (explicitPath) {
		return explicitPath;
	}
	return join(resolveHoplineDataDir(), "settings", HOPLINE_MCP_SETTINGS_FILE_NAME);
}

function dedupePaths(paths: ReadonlyArray<string>): string[] {
	const seen = new Set<string>();
	const deduped: string[] = [];
	for (const candidate of paths) {
		if (!candidate || seen.has(candidate)) {
			continue;
		}
		seen.add(candidate);
		deduped.push(candidate);
	}
	return deduped;
}

function getWorkspaceSkillDirectories(workspacePath?: string): string[] {
	if (!workspacePath) {
		return [];
	}
	return [
		DEPRECATED_CONFIG_DIR,
		HOPLINE_CONFIG_DIR,
		CLAUDE_CONFIG_DIR,
		LEGACY_AGENT_SKILLS_CONFIG_DIR,
	].map((dir) => join(workspacePath, dir, SKILLS_CONFIG_DIRECTORY_NAME));
}

export function resolveAgentsConfigDirPath(): string {
	return join(resolveHoplineDir(), AGENT_CONFIG_DIRECTORY_NAME);
}

export function resolveAgentConfigSearchPaths(
	workspacePath?: string,
): string[] {
	return dedupePaths([
		workspacePath
			? join(workspacePath, HOPLINE_CONFIG_DIR, AGENT_CONFIG_DIRECTORY_NAME)
			: "",
		resolveAgentsConfigDirPath(),
	]);
}

export function resolveHooksConfigSearchPaths(
	workspacePath?: string,
): string[] {
	const hooks = [
		resolveDocumentsExtensionPath("Hooks"),
		join(resolveHoplineDir(), HOOKS_CONFIG_DIRECTORY_NAME),
	];
	if (workspacePath) {
		hooks.push(
			join(workspacePath, DEPRECATED_CONFIG_DIR, HOOKS_CONFIG_DIRECTORY_NAME),
			join(workspacePath, HOPLINE_CONFIG_DIR, HOOKS_CONFIG_DIRECTORY_NAME),
		);
	}
	return dedupePaths(hooks);
}

export function resolveSkillsConfigSearchPaths(
	workspacePath?: string,
): string[] {
	return dedupePaths([
		...getWorkspaceSkillDirectories(workspacePath),
		join(resolveHoplineDir(), SKILLS_CONFIG_DIRECTORY_NAME),
		join(
			HOME_DIR,
			LEGACY_AGENT_SKILLS_CONFIG_DIR,
			SKILLS_CONFIG_DIRECTORY_NAME,
		),
	]);
}

export function resolveGlobalAgentsRulesPath(): string {
	return join(HOME_DIR, LEGACY_AGENT_SKILLS_CONFIG_DIR, AGENTS_RULES_FILE_NAME);
}

/**
 * The workspace-local directories rule files may live in: the legacy
 * `<workspace>/.hoplinerules` layout and the current
 * `<workspace>/.hopline/rules` layout. Every Hopline surface (CLI, VS Code
 * extension, desktop app) must honor both — hosts that hardcode one of them
 * silently drop the other's rules (hopline/hopline#14186).
 */
export function resolveWorkspaceRulesConfigPaths(
	workspacePath: string,
): string[] {
	return [
		join(workspacePath, DEPRECATED_CONFIG_DIR),
		join(workspacePath, HOPLINE_CONFIG_DIR, RULES_CONFIG_DIRECTORY_NAME),
	];
}

/**
 * On Windows, the user's Documents folder is frequently redirected by
 * OneDrive "Known Folder Move" to `%OneDrive%\Documents`. The VS Code
 * extension resolves the real Documents folder through the OS (PowerShell
 * `[Environment]::GetFolderPath(MyDocuments)`) and creates global rules
 * there, so the plain `HOME/Documents` guess below never sees them on
 * redirected machines (hopline/hopline#14144). Add the OneDrive candidates so
 * discovery covers both locations; missing directories are skipped by the
 * scanners.
 */
function resolveRedirectedDocumentsPaths(): string[] {
	const paths: string[] = [];
	for (const envKey of ["OneDrive", "OneDriveConsumer", "OneDriveCommercial"]) {
		const value = process.env[envKey]?.trim();
		if (value) {
			paths.push(join(value, "Documents"));
		}
	}
	return paths;
}

/**
 * Global (user-level) directories rule files may live in, ordered from the
 * SDK-native location to the Documents locations used by the VS Code Rules
 * tab.
 */
export function resolveGlobalRulesConfigPaths(): string[] {
	return dedupePaths([
		join(resolveHoplineDir(), RULES_CONFIG_DIRECTORY_NAME),
		// The VS Code Rules tab resolves Documents via `xdg-user-dir DOCUMENTS`,
		// which prints bare $HOME when unconfigured (WSL/headless), putting
		// global rules at ~/Hopline/Rules instead of ~/Documents/Hopline/Rules
		// (hopline/hopline#13542).
		join(HOME_DIR, "Hopline", "Rules"),
		resolveDocumentsExtensionPath("Rules"),
		...resolveRedirectedDocumentsPaths().map((documentsPath) =>
			join(documentsPath, "Hopline", "Rules"),
		),
	]);
}

export function resolveRulesConfigSearchPaths(
	workspacePath?: string,
): string[] {
	const wsPaths = workspacePath
		? resolveWorkspaceRulesConfigPaths(workspacePath)
		: [];
	const workspaceAgentsFile = workspacePath
		? [join(workspacePath, AGENTS_RULES_FILE_NAME)]
		: [];
	return dedupePaths([
		...workspaceAgentsFile,
		...wsPaths,
		resolveGlobalAgentsRulesPath(),
		...resolveGlobalRulesConfigPaths(),
	]);
}

export function resolveWorkflowsConfigSearchPaths(
	workspacePath?: string,
): string[] {
	return dedupePaths([
		workspacePath
			? join(workspacePath, ".hoplinerules", WORKFLOWS_CONFIG_DIRECTORY_NAME)
			: "",
		resolveDocumentsExtensionPath("Workflows"),
		join(resolveHoplineDir(), WORKFLOWS_CONFIG_DIRECTORY_NAME),
		workspacePath
			? join(workspacePath, ".hopline", WORKFLOWS_CONFIG_DIRECTORY_NAME)
			: "",
	]);
}

export function resolvePluginConfigSearchPaths(
	workspacePath?: string,
): string[] {
	return dedupePaths([
		workspacePath ? join(workspacePath, ".hopline", PLUGINS_DIRECTORY_NAME) : "",
		join(resolveHoplineDir(), PLUGINS_DIRECTORY_NAME),
		resolveDocumentsExtensionPath("Plugins"),
	]);
}

/**
 * Root searched for Agent Plugins (agent-plugins.org). Kept separate from
 * {@link resolvePluginConfigSearchPaths} so the two package lanes never share a
 * directory: `.agents/plugins` is the vendor-neutral location, matching the
 * `.agents/skills` convention already honored by skill discovery.
 *
 * Discovery roots are explicitly client-defined by the specification. Hopline
 * only auto-discovers user-installed packages from the Hub host's home so
 * opening a repository cannot activate repository-controlled MCP servers.
 */
export function resolveAgentPluginSearchPaths(): string[] {
	return [join(HOME_DIR, AGENTS_CONFIG_DIR, PLUGINS_DIRECTORY_NAME)];
}

const PLUGIN_MODULE_EXTENSIONS = new Set([".js", ".ts"]);
const PLUGIN_PACKAGE_JSON_FILE_NAME = "package.json";
const PLUGIN_DIRECTORY_INDEX_CANDIDATES = ["index.ts", "index.js"];
/**
 * Never descended during Hopline plugin discovery. A dependency tree is never a
 * set of plugin entries: importing its files individually bypasses each
 * package's own entry point, and for a plugin with real dependencies it means
 * thousands of imports at session startup.
 */
const PLUGIN_SCAN_EXCLUDED_DIRECTORY_NAMES = new Set(["node_modules"]);

/**
 * True when `directoryPath` carries an Agent Plugin manifest at its root.
 *
 * Only the manifest's presence is checked here. Validating its contents
 * (`$schema`, `name`, the closed field set) belongs to the Agent Plugin loader;
 * discovery only needs to know that this directory belongs to the other lane
 * and must not be scanned for Hopline plugin modules.
 */
export function isAgentPluginDirectory(directoryPath: string): boolean {
	try {
		return statSync(
			join(directoryPath, AGENT_PLUGIN_MANIFEST_FILE_NAME),
		).isFile();
	} catch {
		return false;
	}
}

interface PluginPackageManifest {
	plugins?: PluginManifest[];
}

export function isPluginModulePath(path: string): boolean {
	const dot = path.lastIndexOf(".");
	if (dot === -1) {
		return false;
	}
	return PLUGIN_MODULE_EXTENSIONS.has(path.slice(dot));
}

function readPluginPackageManifest(
	packageJsonPath: string,
): PluginPackageManifest | null {
	try {
		const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
			hopline?: PluginPackageManifest;
		};
		if (!packageJson.hopline || typeof packageJson.hopline !== "object") {
			return null;
		}
		return packageJson.hopline;
	} catch {
		return null;
	}
}

function getManifestPluginEntries(
	manifest: PluginPackageManifest | null,
): string[] {
	const entries = manifest?.plugins;
	if (!Array.isArray(entries)) {
		return [];
	}
	return entries.flatMap((entry) => entry.paths ?? []);
}

export function resolvePluginModuleEntries(
	directoryPath: string,
): string[] | null {
	const root = resolve(directoryPath);
	if (!existsSync(root) || !statSync(root).isDirectory()) {
		return null;
	}

	// An Agent Plugin is not a Hopline plugin. Claim nothing from it here so an
	// explicitly configured path pointing at one resolves to zero modules
	// instead of importing whatever JS/TS happens to live inside.
	if (isAgentPluginDirectory(root)) {
		return null;
	}

	const packageJsonPath = join(root, PLUGIN_PACKAGE_JSON_FILE_NAME);
	if (existsSync(packageJsonPath)) {
		const manifest = readPluginPackageManifest(packageJsonPath);
		const entries = getManifestPluginEntries(manifest)
			.map((entry) => resolve(root, entry))
			.filter(
				(entryPath) =>
					existsSync(entryPath) &&
					statSync(entryPath).isFile() &&
					isPluginModulePath(entryPath),
			);
		if (entries.length > 0) {
			return entries;
		}
	}

	for (const candidate of PLUGIN_DIRECTORY_INDEX_CANDIDATES) {
		const entryPath = join(root, candidate);
		if (existsSync(entryPath) && statSync(entryPath).isFile()) {
			return [entryPath];
		}
	}

	return null;
}

function readPackageName(packageJsonPath: string): string | undefined {
	try {
		const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
			name?: unknown;
		};
		return typeof packageJson.name === "string" && packageJson.name.trim()
			? packageJson.name.trim()
			: undefined;
	} catch {
		return undefined;
	}
}

function isPathWithin(parentPath: string, childPath: string): boolean {
	const relativePath = relative(resolve(parentPath), resolve(childPath));
	return (
		relativePath === "" ||
		(!relativePath.startsWith("..") && !isAbsolute(relativePath))
	);
}

/**
 * Human-readable name for a plugin module entry. Package-backed plugins
 * (e.g. `~/.hopline/plugins/_installed/<id>/package/index.ts`) are named after
 * the `name` in the nearest ancestor `package.json` within `searchRoot`, so
 * every install doesn't surface as "index". Bare module files fall back to
 * the file basename.
 */
export function getPluginDisplayName(
	filePath: string,
	searchRoot: string,
): string {
	let current = dirname(filePath);
	const root = resolve(searchRoot);
	while (isPathWithin(root, current)) {
		const packageJsonPath = join(current, PLUGIN_PACKAGE_JSON_FILE_NAME);
		if (existsSync(packageJsonPath)) {
			const packageName = readPackageName(packageJsonPath);
			if (packageName) {
				return packageName;
			}
			break;
		}
		const parent = resolve(current, "..");
		if (parent === current) {
			break;
		}
		current = parent;
	}
	return basename(filePath, extname(filePath));
}

export function discoverPluginModulePaths(directoryPath: string): string[] {
	const root = resolve(directoryPath);
	if (!existsSync(root)) {
		return [];
	}
	// The scan root itself can be a plugin root, e.g. when a configured plugin
	// path points directly at an Agent Plugin.
	if (isAgentPluginDirectory(root)) {
		return [];
	}
	const discovered: string[] = [];
	const stack = [root];
	while (stack.length > 0) {
		const current = stack.pop();
		if (!current) {
			continue;
		}
		let entries: Dirent[];
		try {
			entries = readdirSync(current, { withFileTypes: true });
		} catch {
			continue;
		}
		for (const entry of entries) {
			const candidate = join(current, entry.name);
			if (entry.isDirectory()) {
				// Agent Plugins own their whole subtree. Descending would import a
				// plugin's skill scripts, another vendor's extension directory, and
				// its vendored dependencies as though each were a Hopline plugin —
				// and the loader imports a module before validating it, so that
				// execution cannot be taken back.
				if (isAgentPluginDirectory(candidate)) {
					continue;
				}
				if (
					PLUGIN_SCAN_EXCLUDED_DIRECTORY_NAMES.has(entry.name) ||
					entry.name.startsWith(".")
				) {
					continue;
				}
				const packageJsonPath = join(candidate, PLUGIN_PACKAGE_JSON_FILE_NAME);
				if (existsSync(packageJsonPath)) {
					const manifest = readPluginPackageManifest(packageJsonPath);
					const entries = getManifestPluginEntries(manifest)
						.map((e) => resolve(candidate, e))
						.filter(
							(entryPath) =>
								existsSync(entryPath) &&
								statSync(entryPath).isFile() &&
								isPluginModulePath(entryPath),
						);
					if (entries.length > 0) {
						discovered.push(...entries);
						continue;
					}
				}
				stack.push(candidate);
				continue;
			}
			if (entry.name.startsWith(".")) {
				continue;
			}
			if (entry.isFile() && isPluginModulePath(candidate)) {
				discovered.push(candidate);
			}
		}
	}
	return discovered.sort((a, b) => a.localeCompare(b));
}

export function resolveConfiguredPluginModulePaths(
	pluginPaths: ReadonlyArray<string>,
	cwd: string,
): string[] {
	const resolvedPaths: string[] = [];
	for (const pluginPath of pluginPaths) {
		const trimmed = pluginPath.trim();
		if (!trimmed) {
			continue;
		}
		const absolutePath = resolve(cwd, trimmed);
		if (!existsSync(absolutePath)) {
			throw new Error(`Plugin path does not exist: ${absolutePath}`);
		}
		const stats = statSync(absolutePath);
		if (stats.isDirectory()) {
			const entries = resolvePluginModuleEntries(absolutePath);
			if (entries) {
				resolvedPaths.push(...entries);
				continue;
			}
			resolvedPaths.push(...discoverPluginModulePaths(absolutePath));
			continue;
		}
		if (!isPluginModulePath(absolutePath)) {
			throw new Error(
				`Plugin file must use a supported extension (${[...PLUGIN_MODULE_EXTENSIONS].join(", ")}): ${absolutePath}`,
			);
		}
		resolvedPaths.push(absolutePath);
	}
	return resolvedPaths;
}

export function ensureParentDir(filePath: string): void {
	const parent = dirname(filePath);
	if (!existsSync(parent)) {
		mkdirSync(parent, { recursive: true });
	}
}

export function ensureFileExists(filePath: string): void {
	mkdirSync(dirname(filePath), { recursive: true });
	appendFileSync(filePath, "");
}

export function ensureHookLogDir(filePath?: string): string {
	if (filePath?.trim()) {
		ensureParentDir(filePath);
		return dirname(filePath);
	}
	const dir = join(resolveHoplineDataDir(), "logs");
	if (!existsSync(dir)) {
		mkdirSync(dir, { recursive: true });
	}
	return dir;
}
