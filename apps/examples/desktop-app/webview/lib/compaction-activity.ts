import { en, zhCN } from "./i18n-ext/chat-sessions";
import { createExtTranslate } from "./i18n-ext/shared";
import type { Locale } from "./locale";

export type CompactionActivity =
	| { phase: "started"; label: string }
	| { phase: "finished" };

const COMPACTION_KINDS = new Set([
	"auto_compaction",
	"manual_compaction",
	"overflow_recovery_compaction",
]);

/**
 * Reads a compaction status notice from a `chat_core_log` chunk's metadata.
 * Core emits these while it summarizes the context (auto, manual `/compact`,
 * or overflow recovery) before the next model call; the desktop otherwise
 * has no signal that the wait is compaction rather than thinking, so the
 * indicator would just read "Thinking...". `started` supplies the label to
 * show in place of it; `completed`/`skipped` clear it. Other notices
 * return undefined.
 */
export function readCompactionActivity(
	metadata: unknown,
	locale: Locale = "en",
): CompactionActivity | undefined {
	const te = createExtTranslate(en, zhCN)(locale);
	if (!metadata || typeof metadata !== "object") return undefined;
	const record = metadata as Record<string, unknown>;
	const kind = record.kind ?? record.reason;
	if (typeof kind !== "string" || !COMPACTION_KINDS.has(kind)) {
		return undefined;
	}
	switch (record.phase) {
		case "started":
			return {
				phase: "started",
				label: te(
					kind === "manual_compaction"
						? "chatSessions.activity.compacting"
						: "chatSessions.activity.autoCompacting",
				),
			};
		case "completed":
		case "skipped":
			return { phase: "finished" };
		default:
			return undefined;
	}
}
