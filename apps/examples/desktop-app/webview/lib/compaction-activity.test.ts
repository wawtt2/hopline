// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { readCompactionActivity } from "./compaction-activity";

describe("readCompactionActivity", () => {
	it("names auto-compaction instead of Thinking", () => {
		expect(
			readCompactionActivity({
				kind: "auto_compaction",
				reason: "auto_compaction",
				phase: "started",
			}),
		).toEqual({
			phase: "started",
			label: "Auto-compacting context...",
		});
	});

	it("labels manual and overflow-recovery compaction distinctly", () => {
		expect(
			readCompactionActivity({ kind: "manual_compaction", phase: "started" })
				?.label,
		).toBe("Compacting context...");
		expect(
			readCompactionActivity({
				reason: "overflow_recovery_compaction",
				phase: "started",
			})?.label,
		).toBe("Auto-compacting context...");
	});

	it("localizes compaction labels for zh-CN", () => {
		expect(
			readCompactionActivity(
				{ kind: "auto_compaction", phase: "started" },
				"zh-CN",
			)?.label,
		).toBe("正在自动压缩上下文...");
		expect(
			readCompactionActivity(
				{ kind: "manual_compaction", phase: "started" },
				"zh-CN",
			)?.label,
		).toBe("正在压缩上下文...");
	});

	it("finishes on completed and skipped phases", () => {
		for (const phase of ["completed", "skipped"]) {
			expect(
				readCompactionActivity({ kind: "auto_compaction", phase }),
			).toEqual({ phase: "finished" });
		}
	});

	it("ignores other notices and malformed metadata", () => {
		expect(readCompactionActivity({ kind: "auto_compaction" })).toBeUndefined();
		expect(
			readCompactionActivity({ kind: "auto_compaction", phase: "running" }),
		).toBeUndefined();
		expect(
			readCompactionActivity({ kind: "hubReconnect", phase: "started" }),
		).toBeUndefined();
		expect(readCompactionActivity(undefined)).toBeUndefined();
		expect(readCompactionActivity("auto_compaction")).toBeUndefined();
	});
});
