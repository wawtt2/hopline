import {
	type HoplineClientIdentity,
	getHoplineClientIdentity,
} from "@hopline/shared";
import { DEFAULT_HOPLINE_REQUEST_HEADERS } from "./request-headers";

function trimNonEmpty(value: string | undefined): string | undefined {
	const trimmed = value?.trim();
	return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function buildHoplineClientHeaders(
	identity: HoplineClientIdentity | undefined = getHoplineClientIdentity(),
): Record<string, string> {
	const clientType =
		trimNonEmpty(identity?.name) ??
		DEFAULT_HOPLINE_REQUEST_HEADERS["X-CLIENT-TYPE"];
	const clientVersion = trimNonEmpty(identity?.version) ?? "unknown";
	return {
		...DEFAULT_HOPLINE_REQUEST_HEADERS,
		"User-Agent": `Hopline/${clientVersion}`,
		"X-CLIENT-TYPE": clientType,
		"X-CLIENT-VERSION": clientVersion,
		"X-PLATFORM": trimNonEmpty(identity?.platform) ?? clientType,
		"X-PLATFORM-VERSION":
			trimNonEmpty(identity?.platformVersion) ?? clientVersion,
	};
}
