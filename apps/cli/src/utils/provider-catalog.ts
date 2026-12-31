import {
	listLocalProviders as internalListLocalProviders,
	type ProviderSettingsManager,
} from "@hopline/core";
import { isHoplineProviderRemoved } from "./hopline-provider-stage";

export async function listLocalProviders(
	manager: ProviderSettingsManager,
): ReturnType<typeof internalListLocalProviders> {
	const catalog = await internalListLocalProviders(manager, {
		isClinePassEnabled: true,
	});
	return {
		...catalog,
		providers: catalog.providers.filter((p) => !isHoplineProviderRemoved(p.id)),
	};
}
