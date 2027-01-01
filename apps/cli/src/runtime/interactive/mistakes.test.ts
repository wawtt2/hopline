import { describe, expect, it, vi } from "vitest";
import {
	createMistakeLimitDecisionResolver,
	MISTAKE_LIMIT_PROMPT_TIMEOUT_MS,
} from "./mistakes";

describe("createMistakeLimitDecisionResolver", () => {
	it("stops immediately when auto-approve is enabled", async () => {
		const decide = createMistakeLimitDecisionResolver({
			autoApproveAllRef: { current: true },
			askQuestionRef: { current: null },
		});

		await expect(
			decide({
				iteration: 1,
				consecutiveMistakes: 3,
				maxConsecutiveMistakes: 3,
				reason: "api_error",
			}),
		).resolves.toMatchObject({
			action: "stop",
		});
	});

	it("continues with retry guidance for the default answer", async () => {
		const decide = createMistakeLimitDecisionResolver({
			autoApproveAllRef: { current: false },
			askQuestionRef: { current: null },
		});

		await expect(
			decide({
				iteration: 4,
				consecutiveMistakes: 2,
				maxConsecutiveMistakes: 3,
				reason: "tool_execution_failed",
				details: "bad args",
			}),
		).resolves.toMatchObject({
			action: "continue",
			guidance: expect.stringContaining("retry with a different approach"),
		});
	});

	it.each(["Ignore this and keep going", "3", "ignore"])(
		"ignores the prompt and continues without guidance for %s",
		async (answer) => {
			const seenOptions: string[][] = [];
			const decide = createMistakeLimitDecisionResolver({
				autoApproveAllRef: { current: false },
				askQuestionRef: {
					current: async (_question, options) => {
						seenOptions.push(options);
						return answer;
					},
				},
			});

			await expect(
				decide({
					iteration: 4,
					consecutiveMistakes: 2,
					maxConsecutiveMistakes: 3,
					reason: "tool_execution_failed",
					details: "bad args",
				}),
			).resolves.toEqual({ action: "continue" });
			expect(seenOptions).toEqual([
				["Try a different approach", "Stop this run", "Ignore this and keep going"],
			]);
		},
	);

	it("defaults to ignoring the prompt when unanswered for the timeout", async () => {
		vi.useFakeTimers();
		try {
			const seenAutoResolve: unknown[] = [];
			const decide = createMistakeLimitDecisionResolver({
				autoApproveAllRef: { current: false },
				askQuestionRef: {
					current: (_question, _options, autoResolve) => {
						seenAutoResolve.push(autoResolve);
						return new Promise<string>(() => {});
					},
				},
				timeoutMs: 60_000,
			});

			const decision = decide({
				iteration: 4,
				consecutiveMistakes: 2,
				maxConsecutiveMistakes: 3,
				reason: "tool_execution_failed",
				details: "bad args",
			});
			await vi.advanceTimersByTimeAsync(60_000);
			await expect(decision).resolves.toEqual({ action: "continue" });
			expect(seenAutoResolve).toEqual([
				{ timeoutMs: 60_000, defaultAnswer: "Ignore this and keep going" },
			]);
		} finally {
			vi.useRealTimers();
		}
	});

	it("stops on a second unanswered prompt instead of auto-ignoring forever", async () => {
		vi.useFakeTimers();
		try {
			const decide = createMistakeLimitDecisionResolver({
				autoApproveAllRef: { current: false },
				askQuestionRef: {
					current: () => new Promise<string>(() => {}),
				},
				timeoutMs: 60_000,
			});
			const context = {
				iteration: 4,
				consecutiveMistakes: 3,
				maxConsecutiveMistakes: 3,
				reason: "tool_execution_failed" as const,
				details: "bad args",
			};
			const first = decide(context);
			await vi.advanceTimersByTimeAsync(60_000);
			await expect(first).resolves.toEqual({ action: "continue" });

			// The mistake counter resets on a guidance-free continue, so
			// without a cap every further failure would auto-ignore again.
			const second = decide({ ...context, iteration: 10 });
			await vi.advanceTimersByTimeAsync(60_000);
			await expect(second).resolves.toMatchObject({ action: "stop" });
		} finally {
			vi.useRealTimers();
		}
	});

	it("stops on a second prompt when the prompt itself auto-resolves at the deadline", async () => {
		vi.useFakeTimers();
		try {
			// Mimics the TUI countdown: the prompt resolves with the
			// default answer at the deadline, before the resolver's own
			// race timer fires. The once-only guard must still apply.
			const decide = createMistakeLimitDecisionResolver({
				autoApproveAllRef: { current: false },
				askQuestionRef: {
					current: (_question, _options, autoResolve) =>
						new Promise<string>((resolve) => {
							setTimeout(
								() => resolve(autoResolve?.defaultAnswer ?? ""),
								autoResolve?.timeoutMs ?? 60_000,
							);
						}),
				},
				timeoutMs: 60_000,
			});
			const context = {
				iteration: 4,
				consecutiveMistakes: 3,
				maxConsecutiveMistakes: 3,
				reason: "tool_execution_failed" as const,
				details: "bad args",
			};
			const first = decide(context);
			await vi.advanceTimersByTimeAsync(60_000);
			await expect(first).resolves.toEqual({ action: "continue" });

			const second = decide({ ...context, iteration: 10 });
			await vi.advanceTimersByTimeAsync(60_000);
			await expect(second).resolves.toMatchObject({ action: "stop" });
		} finally {
			vi.useRealTimers();
		}
	});

	it("uses the default 60s prompt timeout", () => {
		expect(MISTAKE_LIMIT_PROMPT_TIMEOUT_MS).toBe(60_000);
	});

	it("honors an explicit stop answer", async () => {
		const decide = createMistakeLimitDecisionResolver({
			autoApproveAllRef: { current: false },
			askQuestionRef: { current: async () => "Stop this run" },
		});

		await expect(
			decide({
				iteration: 4,
				consecutiveMistakes: 2,
				maxConsecutiveMistakes: 3,
				reason: "invalid_tool_call",
			}),
		).resolves.toMatchObject({
			action: "stop",
		});
	});
});
