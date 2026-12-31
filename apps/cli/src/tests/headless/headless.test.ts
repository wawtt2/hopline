// ---------------------------------------------------------------------------
// CLI headless use cases  (hopline -y / hopline --json / piped stdin)
//
// These tests run hopline as a child process (no TUI harness) and assert on
// stdout, stderr, and exit codes.
//
// Tests tagged @live require a configured provider and are skipped by default.
// Run them with:  HOPLINE_BIN=... npm test -- headless @live
//
// Cassette-backed runs pass --act. The cassettes were recorded in act mode,
// where a text-only reply ends the run. The default yolo mode ends only on a
// submit_and_exit call, so it sends a follow-up request the cassettes lack.
// ---------------------------------------------------------------------------

import { test } from "@microsoft/tui-test";
import {
	HOPLINE_BIN,
	EXIT_CODE_FAIL,
	EXIT_CODE_SUCCESS,
	TERMINAL_WIDE,
} from "../helpers/constants.js";
import { hoplineEnv } from "../helpers/env.js";
import { expectExitCode, expectVisible } from "../helpers/terminal.js";

// ---------------------------------------------------------------------------
// hopline -y "tell me a joke"
// Golden path: prints only LLM output (no chrome), then exits 0.
// Unauthenticated: prints "Not authenticated" and exits 1.
// ---------------------------------------------------------------------------
test.describe("hopline -y (headless auth failure mode) - unauthenticated", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["-y", "tell me a joke"] },
		...TERMINAL_WIDE,
		env: hoplineEnv("unauthenticated"),
	});

	test("prints Not authenticated and exits 1", async ({ terminal }) => {
		await expectVisible(terminal, /Unauthorized|Missing API key/i);
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

// ---------------------------------------------------------------------------
// echo "max paulus" | hopline "print only the second word I gave you"
// Piped stdin test - uses TUI harness with stdin pre-written
// ---------------------------------------------------------------------------
test.describe("piped stdin | hopline - unauthenticated", () => {
	test.use({
		program: {
			file: "sh",
			args: [
				"-c",
				`echo "max paulus" | ${HOPLINE_BIN} "print only the second word I gave you"`,
			],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("unauthenticated"),
	});

	test("prints Not Authenticated for piped stdin", async ({ terminal }) => {
		await expectVisible(terminal, /Unauthorized|Missing API key/i);
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

// ---------------------------------------------------------------------------
// hopline -y --verbose "tell me a joke" 2>&1
// Golden path: prints model info, prompt, api request, reasoning, task_completion lines
// ---------------------------------------------------------------------------
test.describe("hopline -y --verbose - unauthenticated", () => {
	test.use({
		program: {
			file: "sh",
			args: ["-c", `${HOPLINE_BIN} -y --verbose "tell me a joke" 2>&1`],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("unauthenticated"),
	});

	test("shows verbose output or not-authenticated", async ({ terminal }) => {
		await expectVisible(terminal, /Unauthorized|Missing API key/i);
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

// ---------------------------------------------------------------------------
// hopline -y --json "tell me a joke"
// Headless yolo with JSON output (one JSON object per line)
// ---------------------------------------------------------------------------
test.describe("hopline -y --json - unauthenticated", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["-y", "--json", "tell me a joke"] },
		...TERMINAL_WIDE,
		env: hoplineEnv("unauthenticated"),
	});

	test("outputs JSON error for unauthenticated", async ({ terminal }) => {
		await expectVisible(terminal, /"type":"error"/i);
		await expectVisible(terminal, /Unauthorized|Missing API key/i);
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("hopline (headless prompt mode) - authenticated @live", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["--act", "tell me a joke"] },
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-yolo-basic.json",
		}),
	});

	test("prints only LLM output", async ({ terminal }) => {
		// In headless non-verbose mode, only the LLM response text is printed.
		await expectVisible(terminal, /why/i);
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

// ---------------------------------------------------------------------------
// echo "max paulus" | hopline "..." - authenticated
// Piped stdin test with valid credentials
// ---------------------------------------------------------------------------
test.describe("piped stdin | hopline - authenticated", () => {
	test.use({
		program: {
			file: "sh",
			args: [
				"-c",
				`echo "butterfly horse country" | ${HOPLINE_BIN} --act "print only the second word I gave you"`,
			],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-piped-stdin.json",
		}),
	});

	test("prints only LLM output for piped stdin", async ({ terminal }) => {
		// In headless non-verbose mode, only the LLM response text is printed.
		await expectVisible(terminal, /horse/i);
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

// ---------------------------------------------------------------------------
// hopline --verbose "tell me a joke" 2>&1 - authenticated
// Golden path: prints model info, prompt, api request, reasoning, task_completion
// ---------------------------------------------------------------------------
test.describe("hopline --verbose - authenticated @live", () => {
	test.use({
		program: {
			file: "sh",
			args: ["-c", `${HOPLINE_BIN} --act --verbose "tell me a joke" 2>&1`],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-verbose.json",
		}),
	});

	test("shows verbose output with model info and LLM response", async ({
		terminal,
	}) => {
		// In verbose mode, extra chrome like model info is printed.
		await expectVisible(terminal, /\[model\]/i);
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

// ---------------------------------------------------------------------------
// hopline --json "tell me a joke" - authenticated
// All output must conform to JSON (one JSON object per line)
// ---------------------------------------------------------------------------
test.describe("hopline --json - authenticated @live", () => {
	test.use({
		program: { file: HOPLINE_BIN, args: ["--act", "--json", "tell me a joke"] },
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-json.json",
		}),
	});

	test("outputs JSON-formatted messages", async ({ terminal }) => {
		await expectVisible(terminal, /\{.*"type"/i);
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

// ---------------------------------------------------------------------------
// hopline -t 2 -y "tell me a joke"
// Timeout: should print "Error: Timeout" and exit 1
// ---------------------------------------------------------------------------
test.describe("hopline -t (timeout) - headless yolo", () => {
	test.use({
		program: {
			file: HOPLINE_BIN,
			args: ["-t", "2", "-y", "tell me a long detailed joke"],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-timeout.json",
		}),
	});

	test.skip("prints timeout error when timeout exceeded", async ({
		terminal,
	}) => {
		await expectVisible(terminal, /timed out|timeout/i, { timeout: 15_000 });
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("hopline --json -t (timeout) - JSON mode", () => {
	test.use({
		program: {
			file: HOPLINE_BIN,
			args: ["--json", "-t", "2", "tell me a long detailed joke"],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-json-timeout.json",
		}),
	});

	test.skip("outputs JSON timeout error", async ({ terminal }) => {
		await expectVisible(terminal, /timeout/i, { timeout: 15_000 });
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

// ---------------------------------------------------------------------------
// hopline -y -m <model-id> "what model are you"
// Model flag in headless mode - should use specified model but not persist
// ---------------------------------------------------------------------------
test.describe("hopline -m (model flag in headless) @live", () => {
	test.use({
		program: {
			file: HOPLINE_BIN,
			args: ["--act", "-m", "anthropic/claude-sonnet-4", "what model are you"],
		},
		...TERMINAL_WIDE,
		env: hoplineEnv("default", {
			HOPLINE_VCR_CASSETTE: "./fixtures/headless-model-flag.json",
		}),
	});

	test("prints a message and exits 0 with --model flag", async ({
		terminal,
	}) => {
		await expectVisible(terminal, /Hopline/i);
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});
