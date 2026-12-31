"use client";

import { AgentImageLightboxContent } from "@hopline/ui";
import { useLocale } from "@/contexts/locale-context";
import type { ChatMessageImage } from "@/lib/chat-schema";
import { en, zhCN } from "@/lib/i18n-ext/chat-sessions";
import { createExtTranslate } from "@/lib/i18n-ext/shared";

export function ChatImageLightbox({
	image,
	onClose,
}: {
	image: ChatMessageImage;
	onClose: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	return (
		<div
			aria-label={te("chatSessions.lightbox.expandedAttachment")}
			aria-modal="true"
			className="absolute inset-0 z-50 flex items-center justify-center bg-background/95 p-4 backdrop-blur-sm"
			role="dialog"
		>
			<AgentImageLightboxContent
				src={`data:${image.mediaType};base64,${image.data}`}
				alt={te("chatSessions.lightbox.expandedAttachment")}
				onClose={onClose}
			/>
		</div>
	);
}
