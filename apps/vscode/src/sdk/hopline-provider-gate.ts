import { featureFlagsService } from "@/services/feature-flags"
import { hoplineProviderCapabilities, hoplineProviderRemovedMessage } from "@/shared/hopline-provider-stage"
import { isHoplineManagedProvider } from "@/shared/utils/hopline"

export class HoplineProviderRemovedError extends Error {
	constructor(stage = featureFlagsService.getHoplineProviderStage()) {
		super(hoplineProviderRemovedMessage(stage))
		this.name = "HoplineProviderRemovedError"
	}
}

/** True once the provider stage reaches "removed" and the provider is Hopline-managed. */
export function isHoplineProviderRemoved(providerId: string | undefined): boolean {
	return (
		!hoplineProviderCapabilities(featureFlagsService.getHoplineProviderStage()).canUseHoplineProvider &&
		isHoplineManagedProvider(providerId)
	)
}

/** Chat text for a task that failed to start or resume. The removal notice is guidance, so it gets no prefix. */
export function taskErrorText(prefix: string, error: unknown): string {
	if (error instanceof HoplineProviderRemovedError) {
		return error.message
	}
	return `${prefix}: ${error instanceof Error ? error.message : String(error)}`
}

export function assertHoplineProviderAvailable(providerId: string | undefined): void {
	if (isHoplineProviderRemoved(providerId)) {
		throw new HoplineProviderRemovedError()
	}
}
