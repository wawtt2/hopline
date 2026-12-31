import { setHoplineClientIdentity } from "@hopline/shared";
import { getCliBuildInfo } from "./common";

export function registerHoplineClientIdentity(name: string): void {
	const { version } = getCliBuildInfo();
	setHoplineClientIdentity({
		name,
		version,
		platform: "cli",
		platformVersion: version,
	});
}
