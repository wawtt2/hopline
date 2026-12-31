"use client";

import { ThinkingBlock } from "@hopline/ui/components/agent-chat";
import { useLocale } from "@/contexts/locale-context";
import { en, zhCN } from "@/lib/i18n-ext/chat-sessions";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { MemoizedMarkdown } from "../../../ui/markdown";

/** The shared ThinkingBlock with the app's Markdown pipeline as its body. */
export function ReasoningBlock({
	content,
	durationMilliseconds,
	redacted,
	streaming = false,
}: {
	content: string;
	durationMilliseconds?: number;
	redacted: boolean;
	streaming?: boolean;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const displayContent = content || (redacted ? te("chatSessions.reasoning.redacted") : "");
	if (!displayContent) {
		return null;
	}
	// Mirrors formatThoughtLabel in @hopline/ui, localized: "Thinking" while
	// streaming or the duration is unknown, "Thought for Ns" once finished.
	const label = streaming || durationMilliseconds === undefined
		? te("chatSessions.reasoning.thinking")
		: te("chatSessions.reasoning.thoughtFor", {
				seconds:
					durationMilliseconds === 0
						? 0
						: Math.max(1, Math.round(durationMilliseconds / 1000)),
			});

	return (
		<ThinkingBlock
			className="my-0"
			durationMilliseconds={durationMilliseconds}
			isStreaming={streaming}
			label={label}
			redacted={redacted}
		>
			<MemoizedMarkdown
				classNames="text-sm"
				content={displayContent}
				streaming={streaming}
			/>
		</ThinkingBlock>
	);
}
