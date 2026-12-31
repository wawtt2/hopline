import { HostProvider } from "@/hosts/host-provider"
import { ExtensionRegistryInfo } from "@/registry"
import { EmptyRequest } from "@/shared/proto/hopline/common"
import { Logger } from "@/shared/services/Logger"

// Canonical header names for extra client/host context
const HoplineHeaders = {
	PLATFORM: "X-PLATFORM",
	PLATFORM_VERSION: "X-PLATFORM-VERSION",
	CLIENT_VERSION: "X-CLIENT-VERSION",
	CLIENT_TYPE: "X-CLIENT-TYPE",
	CORE_VERSION: "X-CORE-VERSION",
	IS_MULTIROOT: "X-IS-MULTIROOT",
} as const

export function buildExternalBasicHeaders(): Record<string, string> {
	return {
		"User-Agent": `Hopline/${ExtensionRegistryInfo.version}`,
	}
}

export async function buildBasicHoplineHeaders(): Promise<Record<string, string>> {
	const headers: Record<string, string> = buildExternalBasicHeaders()
	try {
		const host = await HostProvider.env.getHostVersion(EmptyRequest.create({}))
		headers[HoplineHeaders.PLATFORM] = host.platform || "unknown"
		headers[HoplineHeaders.PLATFORM_VERSION] = host.version || "unknown"
		headers[HoplineHeaders.CLIENT_TYPE] = host.hoplineType || "unknown"
		headers[HoplineHeaders.CLIENT_VERSION] = host.hoplineVersion || "unknown"
	} catch (error) {
		Logger.log("Failed to get IDE/platform info via HostBridge EnvService.getHostVersion", error)
		headers[HoplineHeaders.PLATFORM] = "unknown"
		headers[HoplineHeaders.PLATFORM_VERSION] = "unknown"
		headers[HoplineHeaders.CLIENT_TYPE] = "unknown"
		headers[HoplineHeaders.CLIENT_VERSION] = "unknown"
	}
	headers[HoplineHeaders.CORE_VERSION] = ExtensionRegistryInfo.version

	return headers
}
