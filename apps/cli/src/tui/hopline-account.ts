import {
	type HoplineAccountBalance,
	type HoplineAccountOrganization,
	type HoplineAccountOrganizationBalance,
	HoplineAccountService,
	type HoplineAccountUser,
	type HoplineSubscriptionPlan,
	formatProviderOAuthApiKey,
	getPersistedProviderApiKey,
	getProviderOAuthCredentialsFromSettings,
	getValidHoplineCredentials,
	type ProviderSettings,
	ProviderSettingsManager,
	persistHoplineAccountTelemetryIdentity,
	resolveHoplineAccountTelemetryIdentity,
	saveLocalProviderOAuthCredentials,
	type UserCurrentPlan,
} from "@hopline/core";
import { getHoplineEnvironmentConfig, resolveHoplineAppUrl } from "@hopline/shared";
import { formatCreditBalance, normalizeCreditBalance } from "../utils/output";
import { identifyTelemetryAccount } from "../utils/telemetry";
import type { Config } from "../utils/types";

export const HOPLINE_CREDITS_DASHBOARD_URL =
	"https://app.cline.bot/dashboard/account?tab=credits";

type HoplineAccountConfig = Pick<Config, "apiKey" | "logger" | "providerId">;

const CLINE_PASS_PROVIDER_ID = "cline-pass";

export interface HoplineAccountSnapshot {
	user: HoplineAccountUser;
	balance: HoplineAccountBalance;
	organizationBalance: HoplineAccountOrganizationBalance | null;
	organizations: HoplineAccountOrganization[];
	activeOrganization: HoplineAccountOrganization | null;
	displayedBalance: number;
	privacySettingsUrl?: string;
}

export function formatHoplineCredits(value: number): string {
	return formatCreditBalance(normalizeCreditBalance(value));
}

// FIXME: These message checks are temporary until structured error types are
// passed through to the CLI instead of plain error strings.
export function isHoplineAccountAuthErrorMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	return (
		normalized === "no hopline account auth token found" ||
		normalized.includes("requires re-authentication")
	);
}

export function isHoplineAccountCreditsErrorMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	// The Hopline API's 402 response carries `code: "insufficient_credits"` and
	// the message "Not enough credits available". Depending on how much of the
	// payload survives error extraction, the CLI may see the raw JSON blob or
	// just the human-readable message, so match both. The
	// "insufficient balance" pair is an older backend phrasing kept for safety.
	return (
		normalized.includes("insufficient_credits") ||
		normalized.includes("not enough credits") ||
		(normalized.includes("insufficient balance") &&
			normalized.includes("hopline credits balance"))
	);
}

function resolveAccountApiBaseUrl(input: {
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
}): string {
	const settingsBaseUrl = input.hoplineProviderSettings?.baseUrl?.trim();
	if (settingsBaseUrl) {
		return settingsBaseUrl;
	}
	const configuredBaseUrl = input.hoplineApiBaseUrl?.trim();
	if (configuredBaseUrl) {
		return configuredBaseUrl;
	}
	return getHoplineEnvironmentConfig().apiBaseUrl;
}

function resolveHoplineAccountAuthToken(input: {
	config: HoplineAccountConfig;
	hoplineProviderSettings?: ProviderSettings;
}): string | undefined {
	const configApiKey =
		input.config.providerId === "cline" ? input.config.apiKey.trim() : "";
	return (
		getPersistedProviderApiKey("hopline", input.hoplineProviderSettings) ||
		configApiKey ||
		undefined
	);
}

async function resolveValidHoplineAccountAuthToken(input: {
	config: HoplineAccountConfig;
	hoplineProviderSettings?: ProviderSettings;
	manager: ProviderSettingsManager;
	apiBaseUrl: string;
}): Promise<string | undefined> {
	const settings = input.hoplineProviderSettings;
	const credentials = settings
		? getProviderOAuthCredentialsFromSettings("hopline", settings)
		: null;
	if (settings && credentials) {
		const nextCredentials = await getValidHoplineCredentials(credentials, {
			apiBaseUrl: input.apiBaseUrl,
		});
		if (!nextCredentials) {
			throw new Error(
				"Hopline account requires re-authentication. Run hopline auth hopline.",
			);
		}
		const nextAccessToken = formatProviderOAuthApiKey("hopline", nextCredentials);
		if (nextCredentials !== credentials) {
			saveLocalProviderOAuthCredentials(
				input.manager,
				"hopline",
				settings,
				nextCredentials,
				{ setLastUsed: false },
			);
		}
		return nextAccessToken;
	}
	return resolveHoplineAccountAuthToken({
		config: input.config,
		hoplineProviderSettings: settings,
	});
}

export async function createHoplineAccountService(input: {
	config: HoplineAccountConfig;
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
	providerSettingsManager?: ProviderSettingsManager;
}): Promise<HoplineAccountService | undefined> {
	const manager =
		input.providerSettingsManager ?? new ProviderSettingsManager();
	const settings =
		manager.getProviderSettings("cline") ?? input.hoplineProviderSettings;
	const apiBaseUrl = resolveAccountApiBaseUrl({
		hoplineApiBaseUrl: input.hoplineApiBaseUrl,
		hoplineProviderSettings: settings,
	});
	const authToken = await resolveValidHoplineAccountAuthToken({
		config: input.config,
		hoplineProviderSettings: settings,
		manager,
		apiBaseUrl,
	});
	if (!authToken) {
		return undefined;
	}
	return new HoplineAccountService({
		apiBaseUrl,
		getAuthToken: async () => authToken,
	});
}

export async function loadHoplineAccountSnapshot(input: {
	config: HoplineAccountConfig;
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
}): Promise<HoplineAccountSnapshot> {
	const service = await createHoplineAccountService(input);
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}

	const user = await service.fetchMe();
	const organizations = user.organizations ?? [];
	const activeOrganization =
		organizations.find((organization) => organization.active) ?? null;
	const [balance, organizationBalance] = await Promise.all([
		service.fetchBalance(user.id),
		activeOrganization
			? service.fetchOrganizationBalance(activeOrganization.organizationId)
			: Promise.resolve(null),
	]);
	const displayedBalance = activeOrganization
		? (organizationBalance?.balance ?? balance.balance)
		: balance.balance;
	const accountContext = resolveHoplineAccountTelemetryIdentity(user);
	identifyTelemetryAccount(accountContext, input.config.logger);
	persistHoplineAccountTelemetryIdentity(
		new ProviderSettingsManager(),
		accountContext,
	);

	return {
		user,
		balance,
		organizationBalance,
		organizations,
		activeOrganization,
		displayedBalance,
		privacySettingsUrl: resolveHoplineAppUrl(
			user.dataPrivacyPath,
			getHoplineEnvironmentConfig().appBaseUrl,
		),
	};
}

export async function switchHoplineAccount(input: {
	config: HoplineAccountConfig;
	organizationId?: string | null;
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
}): Promise<void> {
	const service = await createHoplineAccountService(input);
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}
	await service.switchAccount(input.organizationId);
}

export async function loadIndividualSubscriptionPlans(input: {
	config: HoplineAccountConfig;
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
}): Promise<HoplineSubscriptionPlan[]> {
	const service = await createHoplineAccountService(input);
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}
	return service.fetchAvailableSubscriptionPlans({ type: "individual" });
}

export async function loadCurrentUserPlan(input: {
	config: HoplineAccountConfig;
	hoplineApiBaseUrl?: string;
	hoplineProviderSettings?: ProviderSettings;
}): Promise<UserCurrentPlan | undefined> {
	const service = await createHoplineAccountService(input);
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}
	return service.fetchCurrentUserPlan();
}

export async function loadCurrentUserPlanFromProviderSettings(input: {
	providerSettingsManager: ProviderSettingsManager;
	hoplineApiBaseUrl?: string;
}): Promise<UserCurrentPlan | undefined> {
	const service = await createHoplineAccountService({
		config: { apiKey: "", logger: undefined, providerId: "cline" },
		hoplineApiBaseUrl: input.hoplineApiBaseUrl,
		providerSettingsManager: input.providerSettingsManager,
	});
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}
	return service.fetchCurrentUserPlan();
}

export async function loadIndividualSubscriptionPlansFromProviderSettings(input: {
	providerSettingsManager: ProviderSettingsManager;
	hoplineApiBaseUrl?: string;
}): Promise<HoplineSubscriptionPlan[]> {
	const service = await createHoplineAccountService({
		config: { apiKey: "", logger: undefined, providerId: "cline" },
		hoplineApiBaseUrl: input.hoplineApiBaseUrl,
		providerSettingsManager: input.providerSettingsManager,
	});
	if (!service) {
		throw new Error("No Hopline account auth token found");
	}
	return service.fetchAvailableSubscriptionPlans({ type: "individual" });
}

async function onChangeToClinePass(config: HoplineAccountConfig) {
	try {
		await switchHoplineAccount({
			config: config,
			organizationId: null,
		});
	} catch (error) {
		config.logger?.debug("Failed to switch ClinePass to personal account", {
			error,
		});
	}
}

export async function onProviderChange(input: {
	config: HoplineAccountConfig;
	providerId: string;
}): Promise<void> {
	if (input.providerId === CLINE_PASS_PROVIDER_ID) {
		return onChangeToClinePass(input.config);
	}

	return;
}
