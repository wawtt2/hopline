import type { HoplineCore } from "@hopline/core";
import type { MessageWithMetadata } from "@hopline/shared";

export async function loadInteractiveResumeMessages(
	sessionManager: HoplineCore,
	resumeSessionId?: string,
): Promise<MessageWithMetadata[] | undefined> {
	const target = resumeSessionId?.trim();
	if (!target) {
		return undefined;
	}
	return await sessionManager.readMessages(target);
}
