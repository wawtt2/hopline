import { setHoplineClientIdentity } from "@hopline/shared"
import { HostProvider } from "@/hosts/host-provider"
import { ExtensionRegistryInfo } from "@/registry"
import { HoplineClient } from "@/shared/hopline"
import { EmptyRequest } from "@/shared/proto/hopline/common"
import { Logger } from "@/shared/services/Logger"

export async function registerHoplineClientIdentity(): Promise<void> {
	try {
		const host = await HostProvider.env.getHostVersion(EmptyRequest.create({}))
		setHoplineClientIdentity({
			name: host.hoplineType || HoplineClient.VSCode,
			version: host.hoplineVersion || ExtensionRegistryInfo.version,
			platform: host.platform || undefined,
			platformVersion: host.version || undefined,
		})
	} catch (error) {
		Logger.log("Failed to get IDE/platform info via HostBridge EnvService.getHostVersion", error)
		setHoplineClientIdentity({
			name: HoplineClient.VSCode,
			version: ExtensionRegistryInfo.version,
		})
	}
}
