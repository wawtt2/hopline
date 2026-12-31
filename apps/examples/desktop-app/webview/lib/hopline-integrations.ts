import { isHoplineAccountNotAuthenticatedResult } from "@/lib/hopline-account-state";
import type {
	HoplineGitHubRepository,
	HoplineIntegration,
} from "@/lib/hopline-integrations-types";
import { desktopClient, openExternalUrl } from "@/lib/desktop-client";

export * from "@/lib/hopline-integrations-types";

export type HoplineIntegrationsListResult =
	| { status: "ok"; integrations: HoplineIntegration[] }
	| { status: "not-authenticated" };

export async function listHoplineIntegrations(): Promise<HoplineIntegrationsListResult> {
	const result = await desktopClient.invoke("hopline_integrations", {
		operation: "list",
	});
	if (isHoplineAccountNotAuthenticatedResult(result)) {
		return { status: "not-authenticated" };
	}
	return {
		status: "ok",
		integrations: Array.isArray(result) ? (result as HoplineIntegration[]) : [],
	};
}

export async function listHoplineGitHubRepositories(): Promise<
	HoplineGitHubRepository[]
> {
	const result = await desktopClient.invoke("hopline_integrations", {
		operation: "listGitHubRepositories",
	});
	return Array.isArray(result) ? (result as HoplineGitHubRepository[]) : [];
}

export async function fetchGitHubInstallUrl(): Promise<string> {
	const result = await desktopClient.invoke("hopline_integrations", {
		operation: "githubInstallUrl",
	});
	if (isHoplineAccountNotAuthenticatedResult(result)) {
		throw new Error("sign in to your Hopline account first");
	}
	const url = (result as { url?: unknown } | null)?.url;
	if (typeof url !== "string" || !url.trim()) {
		throw new Error("no GitHub install URL was returned");
	}
	return url;
}

export async function openPersonalGitHubInstallUrl(
	fallbackUrl: string,
): Promise<void> {
	let url = fallbackUrl;
	try {
		url = await fetchGitHubInstallUrl();
	} catch {}
	await openExternalUrl(url);
}
