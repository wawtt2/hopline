import { hoplineProviderCapabilities } from "@shared/hopline-provider-stage"
import { useExtensionState } from "@/context/ExtensionStateContext"

/** What the current Hopline provider stage allows; see hoplineProviderCapabilities. */
export function useHoplineProviderCapabilities() {
	return hoplineProviderCapabilities(useExtensionState().hoplineProviderStage)
}
