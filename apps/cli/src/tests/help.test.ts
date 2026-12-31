import { test } from "@microsoft/tui-test";
import { HOPLINE_BIN } from "./helpers/constants.js";
import { hoplineEnv } from "./helpers/env.js";
import { expectVisible } from "./helpers/terminal.js";

const HELP_TERMINAL = { columns: 120, rows: 50 };

// ===========================================================================
// hopline --help  (root help)
// ===========================================================================
test.describe("hopline --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows Usage line and lists all subcommands", async ({ terminal }) => {
		await expectVisible(terminal, [
			"Usage:",
			"history|h",
			"auth [options]",
			"version",
			"update [options]",
			"hub ",
		]);
	});

	test("shows all root-level option flags", async ({ terminal }) => {
		await expectVisible(terminal, [
			"--plan",
			"--timeout",
			"--model",
			"--verbose",
			"--cwd",
			"--config",
			"--thinking",
			"--retries",
			"--json",
			"--acp",
			"--update",
		]);
	});
});

// ===========================================================================
// hopline -h  (short help flag)
// ===========================================================================
test.describe("hopline -h", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["-h"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows Usage line with short flag", async ({ terminal }) => {
		await expectVisible(terminal, "Usage:");
	});
});

// ===========================================================================
// hopline history --help
// ===========================================================================
test.describe("hopline history --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["history", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows history usage and all flags", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--limit", "--config"]);
	});
});

// ===========================================================================
// hopline h --help  (history alias)
// ===========================================================================
test.describe("hopline h --help (history alias)", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["h", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows history usage and flags via alias", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--limit"]);
	});
});

// ===========================================================================
// hopline config --help
// ===========================================================================
test.describe("hopline config --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["config", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows config usage and --config flag", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--config"]);
	});
});

// ===========================================================================
// hopline auth --help
// ===========================================================================
test.describe("hopline auth --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["auth", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows auth usage and all flags", async ({ terminal }) => {
		await expectVisible(terminal, [
			"Usage:",
			"--provider",
			"--apikey",
			"--modelid",
			"--baseurl",
			"--config",
		]);
	});
});

// ===========================================================================
// hopline version --help
// ===========================================================================
test.describe("hopline version --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["version", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows version command usage", async ({ terminal }) => {
		await expectVisible(terminal, "Usage:");
	});
});

// ===========================================================================
// hopline update --help
// ===========================================================================
test.describe("hopline update --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["update", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows update usage and --verbose flag", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--verbose"]);
	});
});

// ===========================================================================
// hopline doctor --help
// ===========================================================================
test.describe("hopline doctor --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["doctor", "--help"] },
		env: hoplineEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows doctor usage and lists fix and log subcommands", async ({
		terminal,
	}) => {
		await expectVisible(terminal, ["Usage:", "fix", "log"]);
	});
});
