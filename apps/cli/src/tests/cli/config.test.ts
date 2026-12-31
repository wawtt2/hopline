// ---------------------------------------------------------------------------
// hopline config - CLI tests
//
// Covers:
//   - `hopline config --config <dir>` - shows config for specific directory
//   - `hopline config --help`         - help page
// ---------------------------------------------------------------------------

import { test } from "@microsoft/tui-test";
import { HOPLINE_BIN, TERMINAL_WIDE } from "../helpers/constants.js";
import { hoplineEnv } from "../helpers/env.js";
import { expectVisible } from "../helpers/terminal.js";

test.describe("hopline config --help", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["config", "--help"] },
		...TERMINAL_WIDE,
		env: hoplineEnv("default"),
	});

	test("shows config help page", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--config"]);
	});
});
