import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	getHoplineCliMigrationNotice,
	isHoplineCliNoticeShown,
	markHoplineCliMigrationNoticeShown,
	resolveCliNoticeStatePath,
	shouldSuppressHoplineCliMigrationNoticeForActiveProvider,
} from "./notice";

const tempDirs: string[] = [];

function createTempDataDir(): string {
	const dir = mkdtempSync(join(tmpdir(), "hopline-cli-notice-"));
	tempDirs.push(dir);
	return dir;
}

describe("migration notice", () => {
	afterEach(() => {
		for (const dir of tempDirs.splice(0)) {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("remembers a provider stage notice per stage", () => {
		const dataDir = createTempDataDir();
		const warning = "hopline-cli-hopline-provider-warning";
		expect(isHoplineCliNoticeShown(warning, dataDir)).toBe(false);

		markHoplineCliMigrationNoticeShown(dataDir, warning);

		expect(isHoplineCliNoticeShown(warning, dataDir)).toBe(true);
		expect(
			isHoplineCliNoticeShown("hopline-cli-hopline-provider-removed", dataDir),
		).toBe(false);
	});

	it("returns the notice for a fresh data dir", () => {
		const dataDir = createTempDataDir();

		expect(getHoplineCliMigrationNotice(dataDir)?.title).toBe("Try ClinePass");
	});

	it("shows when only the old Kanban notice was marked as shown", () => {
		const dataDir = createTempDataDir();
		const noticePath = resolveCliNoticeStatePath(dataDir);
		mkdirSync(dirname(noticePath), { recursive: true, mode: 0o700 });
		writeFileSync(
			noticePath,
			`${JSON.stringify(
				{ shown: { "hopline-cli-tui-default": true } },
				null,
				2,
			)}\n`,
			"utf8",
		);

		expect(getHoplineCliMigrationNotice(dataDir)?.id).toBe(
			"hopline-cli-cline-pass-intro",
		);
	});

	it("does not show after every notice is marked as shown", () => {
		const dataDir = createTempDataDir();

		markHoplineCliMigrationNoticeShown(dataDir);
		markHoplineCliMigrationNoticeShown(dataDir, "hopline-cli-desktop-launch");

		expect(getHoplineCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows the desktop launch notice once the ClinePass intro was shown", () => {
		const dataDir = createTempDataDir();

		markHoplineCliMigrationNoticeShown(dataDir);

		const notice = getHoplineCliMigrationNotice(dataDir);
		expect(notice?.id).toBe("hopline-cli-desktop-launch");
		expect(notice?.url).toBe("https://cline.bot/desktop");
	});

	it("shows only one notice per launch", () => {
		const dataDir = createTempDataDir();

		expect(getHoplineCliMigrationNotice(dataDir)?.id).toBe(
			"hopline-cli-cline-pass-intro",
		);
	});

	it("marks the desktop launch notice as shown by id", () => {
		const dataDir = createTempDataDir();

		markHoplineCliMigrationNoticeShown(dataDir);
		markHoplineCliMigrationNoticeShown(dataDir, "hopline-cli-desktop-launch");

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain('"hopline-cli-cline-pass-intro": true');
		expect(rawState).toContain('"hopline-cli-desktop-launch": true');
		expect(getHoplineCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows after the notice is marked as shown when forced", () => {
		const dataDir = createTempDataDir();

		markHoplineCliMigrationNoticeShown(dataDir);

		expect(
			getHoplineCliMigrationNotice(dataDir, {
				HOPLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("does not show when disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getHoplineCliMigrationNotice(dataDir, {
				HOPLINE_DISABLE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeUndefined();
	});

	it("does not show the ClinePass intro when ClinePass is already the active provider", () => {
		const dataDir = createTempDataDir();

		expect(
			getHoplineCliMigrationNotice(
				dataDir,
				{},
				{ activeProviderId: "cline-pass" },
			)?.id,
		).toBe("hopline-cli-desktop-launch");
	});

	it("skips the ClinePass intro when hidden", () => {
		const dataDir = createTempDataDir();

		expect(
			getHoplineCliMigrationNotice(dataDir, {}, { hideClinePass: true })?.id,
		).toBe("hopline-cli-desktop-launch");
	});

	it("suppresses the active ClinePass provider even when the provider id has surrounding whitespace", () => {
		expect(
			shouldSuppressHoplineCliMigrationNoticeForActiveProvider(" cline-pass "),
		).toBe(true);
	});

	it("does not suppress the active ClinePass provider when forced", () => {
		expect(
			shouldSuppressHoplineCliMigrationNoticeForActiveProvider("cline-pass", {
				HOPLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBe(false);
	});

	it("shows for the active ClinePass provider when forced", () => {
		const dataDir = createTempDataDir();

		expect(
			getHoplineCliMigrationNotice(
				dataDir,
				{ HOPLINE_FORCE_CLINE_PASS_NOTICE: "1" },
				{ activeProviderId: "cline-pass" },
			),
		).toBeDefined();
	});

	it("shows when forced even if disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getHoplineCliMigrationNotice(dataDir, {
				HOPLINE_DISABLE_CLINE_PASS_NOTICE: "1",
				HOPLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("marks the notice as shown", () => {
		const dataDir = createTempDataDir();

		markHoplineCliMigrationNoticeShown(dataDir);

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain("hopline-cli-cline-pass-intro");
		expect(getHoplineCliMigrationNotice(dataDir)?.id).not.toBe(
			"hopline-cli-cline-pass-intro",
		);
	});
});
