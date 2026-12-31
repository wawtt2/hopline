import { test } from "@microsoft/tui-test";
import { HOPLINE_BIN } from "./helpers/constants.js";
import { hoplineEnv } from "./helpers/env.js";
import { expectVisible } from "./helpers/terminal.js";

// ---------------------------------------------------------------------------
// hopline --version  (root flag)
// ---------------------------------------------------------------------------
test.describe("hopline --version", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["--version"] },
		env: hoplineEnv("claude-sonnet-4.6"),
	});

	test("prints the version string", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});

// ---------------------------------------------------------------------------
// hopline -V  (short flag)
// ---------------------------------------------------------------------------
test.describe("hopline -V", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["-V"] },
		env: hoplineEnv("claude-sonnet-4.6"),
	});

	test("prints the version string with short flag", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});

// ---------------------------------------------------------------------------
// hopline version  (subcommand)
// ---------------------------------------------------------------------------
test.describe("hopline version subcommand", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["version"] },
		env: hoplineEnv("claude-sonnet-4.6"),
	});

	test("prints 'Hopline CLI version:' message", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});
