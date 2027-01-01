export interface MistakeLimitContext {
	iteration: number;
	consecutiveMistakes: number;
	maxConsecutiveMistakes: number;
	reason: "api_error" | "invalid_tool_call" | "tool_execution_failed";
	details?: string;
}

/**
 * How long the mistake-limit prompt waits for an answer before falling back
 * to "Ignore this and keep going", so a run never stalls when the user has
 * walked away.
 */
export const MISTAKE_LIMIT_PROMPT_TIMEOUT_MS = 60_000;

/** Auto-answer applied when the prompt times out (the ignore option). */
export interface AskQuestionAutoResolve {
	timeoutMs: number;
	defaultAnswer: string;
}

export function createMistakeLimitDecisionResolver(input: {
	autoApproveAllRef: { current: boolean };
	askQuestionRef: {
		current:
			| ((
					question: string,
					options: string[],
					autoResolve?: AskQuestionAutoResolve,
			  ) => Promise<string>)
			| null;
	};
	/** Overrides {@link MISTAKE_LIMIT_PROMPT_TIMEOUT_MS}; used by tests. */
	timeoutMs?: number;
}) {
	// Auto-ignoring is allowed only once per resolver (one interactive
	// session). A guidance-free "continue" resets the core's consecutive
	// mistake counter, so auto-ignoring every timeout would let a run
	// that keeps failing the same way loop forever while the user is
	// away, burning API calls and re-running side-effecting tools. The
	// first timeout still avoids a stall; a second unanswered prompt
	// stops the run until the user answers one explicitly.
	let hasAutoIgnored = false;
	return async (context: MistakeLimitContext) => {
		if (input.autoApproveAllRef.current) {
			return {
				action: "stop" as const,
				reason: `max consecutive mistakes reached (${context.maxConsecutiveMistakes}) in yolo mode`,
			};
		}
		const detail = context.details?.trim();
		const summary = detail
			? `${context.reason}: ${detail}`
			: `${context.reason} at iteration ${context.iteration}`;
		const timeoutMs = input.timeoutMs ?? MISTAKE_LIMIT_PROMPT_TIMEOUT_MS;
		const questionOptions = [
			"Try a different approach",
			"Stop this run",
			"Ignore this and keep going",
		];
		const questionText = `mistake_limit_reached (${context.consecutiveMistakes}/${context.maxConsecutiveMistakes})\nLatest: ${summary}\nHow should Hopline continue?\nNo response in ${Math.ceil(timeoutMs / 1000)}s will be treated as "Ignore this and keep going".`;
		const askQuestion = input.askQuestionRef.current;
		let answer: string;
		if (!askQuestion) {
			answer = questionOptions[0] ?? "";
		} else {
			// Race the prompt against the countdown: if the user does not
			// answer in time, fall back to ignoring the warning and keep
			// going exactly as if the prompt had never appeared — but only
			// once (see hasAutoIgnored above).
			const autoResolve: AskQuestionAutoResolve = {
				timeoutMs,
				defaultAnswer: questionOptions[2] ?? "",
			};
			const prompt = askQuestion(questionText, questionOptions, autoResolve);
			let timer: ReturnType<typeof setTimeout> | undefined;
			let timedOut = false;
			const startedAt = Date.now();
			const timeout = new Promise<string>((resolve) => {
				timer = setTimeout(() => {
					timedOut = true;
					resolve(autoResolve.defaultAnswer);
				}, timeoutMs);
			});
			try {
				answer = await Promise.race([prompt, timeout]);
			} finally {
				if (timer) clearTimeout(timer);
			}
			// The prompt itself may auto-resolve at the deadline (the TUI
			// countdown submits the default answer), racing this timer.
			// Treat a default answer arriving at/after the deadline as a
			// timeout too, so the once-only guard cannot be bypassed by
			// which timer fires first.
			const wasAutoResolved =
				timedOut ||
				(answer === autoResolve.defaultAnswer &&
					Date.now() - startedAt >= timeoutMs);
			if (wasAutoResolved) {
				if (hasAutoIgnored) {
					return {
						action: "stop" as const,
						reason:
							"stopped after second unanswered mistake_limit_reached prompt",
					};
				}
				hasAutoIgnored = true;
			}
		}
		const normalized = answer.trim().toLowerCase();
		if (
			normalized === "2" ||
			normalized === "stop this run" ||
			normalized === "stop" ||
			normalized === "n" ||
			normalized === "no"
		) {
			return {
				action: "stop" as const,
				reason: "stopped after mistake_limit_reached prompt",
			};
		}
		// "Ignore this and keep going" dismisses the warning without steering
		// the model: continue with no guidance, so the run proceeds exactly
		// as if the prompt had never appeared (the core resets its mistake
		// counter on a guidance-free continue).
		if (
			normalized === "3" ||
			normalized === "ignore this and keep going" ||
			normalized === "ignore" ||
			normalized === "dismiss"
		) {
			return { action: "continue" as const };
		}
		if (
			normalized === "1" ||
			normalized === "try a different approach" ||
			normalized.length === 0
		) {
			return {
				action: "continue" as const,
				guidance:
					"mistake_limit_reached: retry with a different approach, validate tool parameters before calls, and avoid repeating failed steps.",
			};
		}
		return {
			action: "continue" as const,
			guidance: `mistake_limit_reached: ${answer.trim()}`,
		};
	};
}
