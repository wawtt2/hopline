import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { SqliteSessionStore } from "@hopline/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleCommand } from "./commands";
import type { SidecarContext } from "./types";

let sandbox: string;
let repo: string;

function git(cwd: string, ...args: string[]): string {
	return execFileSync(
		"git",
		["-c", "user.name=test", "-c", "user.email=test@example.com", ...args],
		{ cwd, encoding: "utf8" },
	).trim();
}

// git prints worktree paths with forward slashes and long (non-8.3) names,
// while join()/mkdtempSync() on Windows use backslashes and may carry short
// names (e.g. ADMINI~1), which realpathSync does not expand. Compare the
// distinguishing tail (worktrees/<id>/<repo>) instead of the full path.
function worktreeListContains(list: string, candidate: string): boolean {
	const tail = (path: string): string =>
		path
			.split(String.fromCharCode(92))
			.join("/")
			.split("/")
			.slice(-3)
			.join("/")
			.toLowerCase();
	return list
		.split("\n")
		.map((line) => line.trim())
		.some((line) => tail(line.split(/\s+/)[0] ?? "") === tail(candidate));
}

beforeEach(() => {
	sandbox = mkdtempSync(join(tmpdir(), "hopline-worktree-"));
	repo = join(sandbox, "my-app");
	git(sandbox, "init", "-q", "-b", "main", repo);
	git(repo, "commit", "-q", "--allow-empty", "-m", "init");
	vi.stubEnv("HOPLINE_DIR", join(sandbox, "hopline-dir"));
});

afterEach(async () => {
	vi.unstubAllEnvs();
	// Windows can hold directory handles briefly after git child
	// processes finish; retry the cleanup instead of failing the suite
	// on EPERM for a sandbox that the test itself already verified.
	for (let attempt = 0; attempt < 10; attempt++) {
		try {
			rmSync(sandbox, { recursive: true, force: true });
			return;
		} catch (error) {
			if (attempt === 9) throw error;
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
	}
});

async function run(cwd: string) {
	return (await handleCommand(
		{} as unknown as SidecarContext,
		"create_git_worktree",
		{ cwd },
	)) as { path: string; branch: string };
}

describe("create_git_worktree command", () => {
	it("creates a worktree on a new branch under ~/.hopline/worktrees/<id>/<repo>", async () => {
		const result = await run(repo);

		expect(
			result.path.startsWith(join(sandbox, "hopline-dir", "worktrees")),
		).toBe(true);
		expect(result.path.endsWith(join("my-app"))).toBe(true);
		expect(result.branch).toMatch(/^hopline\/[0-9a-f]{5}$/);
		expect(existsSync(join(result.path, ".git"))).toBe(true);
		expect(git(result.path, "branch", "--show-current")).toBe(result.branch);
		// The original checkout is untouched.
		expect(git(repo, "branch", "--show-current")).toBe("main");
		expect(
			worktreeListContains(git(repo, "worktree", "list"), result.path),
		).toBe(true);
	});

	it("reports the worktree root it creates under in the process context", async () => {
		const result = await run(repo);
		const hubClient = {
			getUrl: () => null,
			isConnected: () => false,
			getConnectionError: () => undefined,
		};
		const ctx = {
			activeEnvironmentId: "local",
			liveSessions: new Map(),
			sessionEnvironmentIds: new Map(),
			runtimeBindings: new Map([
				[
					"local",
					{
						kind: "local",
						environmentId: "local",
						workspaceRoot: repo,
						hubClient,
						sessionManager: {},
					},
				],
			]),
		} as unknown as SidecarContext;

		const context = (await handleCommand(ctx, "get_process_context")) as {
			taskWorktreeRoot?: string;
		};

		// The webview matches task worktrees against this root, so it must be
		// the same HOPLINE_DIR-aware location the worktree was created under.
		expect(context.taskWorktreeRoot).toBe(
			join(sandbox, "hopline-dir", "worktrees"),
		);
		expect(dirname(dirname(result.path))).toBe(context.taskWorktreeRoot);
	});

	it("resolves the repo root from a nested cwd", async () => {
		const nested = join(repo, "src", "deep");
		mkdirSync(nested, { recursive: true });

		const result = await run(nested);

		expect(result.path.endsWith("my-app")).toBe(true);
		expect(
			worktreeListContains(git(repo, "worktree", "list"), result.path),
		).toBe(true);
	});

	it("rejects a folder that is not a git repository", async () => {
		const plain = join(sandbox, "plain");
		mkdirSync(plain, { recursive: true });

		await expect(run(plain)).rejects.toThrow("Not a git repository");
	});
});

describe("remove_git_worktree command", () => {
	const ctx = {
		logger: { log: vi.fn(), error: vi.fn(), debug: vi.fn() },
	} as unknown as SidecarContext;

	it("rolls back a worktree whose session never started", async () => {
		const worktree = await run(repo);

		await handleCommand(ctx, "remove_git_worktree", { path: worktree.path });

		expect(existsSync(dirname(worktree.path))).toBe(false);
		expect(
			worktreeListContains(git(repo, "worktree", "list"), worktree.path),
		).toBe(false);
		expect(git(repo, "branch", "--list", worktree.branch)).toBe("");
	});

	it("refuses paths outside ~/.hopline/worktrees/<id>/<repo>", async () => {
		await expect(
			handleCommand(ctx, "remove_git_worktree", { path: repo }),
		).rejects.toThrow("Not a task worktree");
		expect(existsSync(repo)).toBe(true);
	});
});

describe("delete_chat_session worktree cleanup", () => {
	function sessionRecord(sessionId: string, cwd: string) {
		return {
			sessionId,
			source: "desktop",
			pid: 1,
			startedAt: new Date().toISOString(),
			status: "completed",
			interactive: true,
			provider: "cline",
			model: "test",
			cwd,
			workspaceRoot: cwd,
			enableTools: true,
			enableSpawn: false,
			enableTeams: false,
			isSubagent: false,
		};
	}

	async function deleteSession(store: SqliteSessionStore, sessionId: string) {
		const events: Array<{ name: string; payload: unknown }> = [];
		const ctx = {
			liveSessions: new Map(),
			sessionEnvironmentIds: new Map(),
			wsClients: new Set([
				{
					send: (raw: string) => {
						events.push(JSON.parse(raw).event);
					},
				},
			]),
			runtimeBindings: new Map([
				[
					"local",
					{
						kind: "local",
						environmentId: "local",
						sessionManager: {
							get: async () => ({}),
							delete: async () => true,
						},
					},
				],
			]),
			logger: { log: vi.fn(), error: vi.fn(), debug: vi.fn() },
		} as unknown as SidecarContext;
		const deleted = await handleCommand(ctx, "delete_chat_session", {
			sessionId,
		});
		store.close();
		return { deleted, events };
	}

	it("removes the task worktree and its branch, even with uncommitted changes", async () => {
		const worktree = await run(repo);
		writeFileSync(join(worktree.path, "wip.txt"), "unsaved work");
		const store = new SqliteSessionStore();
		store.create(sessionRecord("session-wt", worktree.path) as never);

		const { deleted, events } = await deleteSession(store, "session-wt");

		expect(deleted).toBe(true);
		// The UI needs both paths to move off the vanished workspace.
		// repoRoot comes from git (forward slashes, long names on Windows),
		// so compare its tail rather than the join()-style `repo` string.
		const removed = (
			events[0] as { payload?: { removedWorktree?: { repoRoot?: string } } }
		)?.payload?.removedWorktree;
		expect(events).toContainEqual({
			name: "session_deleted",
			payload: expect.objectContaining({
				sessionId: "session-wt",
				removedWorktree: expect.objectContaining({ path: worktree.path }),
			}),
		});
		expect(removed?.repoRoot?.replace(/\\/g, "/").toLowerCase()).toMatch(
			/\/my-app$/,
		);
		expect(existsSync(worktree.path)).toBe(false);
		expect(existsSync(dirname(worktree.path))).toBe(false);
		expect(
			worktreeListContains(git(repo, "worktree", "list"), worktree.path),
		).toBe(false);
		expect(git(repo, "branch", "--list", worktree.branch)).toBe("");
	});

	it("keeps a branch the task switched to, deleting only hopline/<id>", async () => {
		const worktree = await run(repo);
		git(worktree.path, "checkout", "-q", "-b", "feature/keep-me");
		git(worktree.path, "commit", "-q", "--allow-empty", "-m", "task work");
		const store = new SqliteSessionStore();
		store.create(sessionRecord("session-wt", worktree.path) as never);

		await deleteSession(store, "session-wt");

		expect(existsSync(worktree.path)).toBe(false);
		expect(git(repo, "branch", "--list", worktree.branch)).toBe("");
		expect(git(repo, "branch", "--list", "feature/keep-me")).toContain(
			"feature/keep-me",
		);
	});

	it("keeps a worktree that another session still uses", async () => {
		const worktree = await run(repo);
		const store = new SqliteSessionStore();
		store.create(sessionRecord("session-a", worktree.path) as never);
		store.create(sessionRecord("session-b", worktree.path) as never);

		const { events } = await deleteSession(store, "session-a");

		expect(existsSync(worktree.path)).toBe(true);
		expect(
			worktreeListContains(git(repo, "worktree", "list"), worktree.path),
		).toBe(true);
		expect(events[0]?.payload).not.toHaveProperty("removedWorktree.path");
	});

	it("keeps a worktree that another session uses from a subfolder", async () => {
		const worktree = await run(repo);
		const store = new SqliteSessionStore();
		store.create(sessionRecord("session-a", worktree.path) as never);
		store.create(
			sessionRecord(
				"session-b",
				join(worktree.path, "packages", "ui"),
			) as never,
		);

		await deleteSession(store, "session-a");

		expect(existsSync(worktree.path)).toBe(true);
	});

	it("never removes anything for a cwd that is not a <id>/<repo> worktree", async () => {
		const worktree = await run(repo);
		const store = new SqliteSessionStore();
		// A session pointed at the <id> folder itself, or at the worktrees home.
		store.create(
			sessionRecord("session-id-dir", dirname(worktree.path)) as never,
		);
		store.create(
			sessionRecord("session-home", dirname(dirname(worktree.path))) as never,
		);

		await deleteSession(store, "session-id-dir");
		await deleteSession(new SqliteSessionStore(), "session-home");

		expect(existsSync(worktree.path)).toBe(true);
		expect(
			worktreeListContains(git(repo, "worktree", "list"), worktree.path),
		).toBe(true);
	});

	it("leaves a regular workspace folder alone", async () => {
		const store = new SqliteSessionStore();
		store.create(sessionRecord("session-plain", repo) as never);

		await deleteSession(store, "session-plain");

		expect(existsSync(repo)).toBe(true);
		expect(git(repo, "branch", "--show-current")).toBe("main");
	});
});
