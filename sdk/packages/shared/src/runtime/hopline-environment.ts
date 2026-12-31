export const HOPLINE_ENVIRONMENT_ENV = "HOPLINE_ENVIRONMENT";
export const HOPLINE_ENVIRONMENT_OVERRIDE_ENV = "HOPLINE_ENVIRONMENT_OVERRIDE";

export type HoplineEnvironment = "production" | "staging" | "local";

export interface HoplineEnvironmentConfig {
	readonly environment: HoplineEnvironment;
	readonly appBaseUrl: string;
	readonly apiBaseUrl: string;
	readonly mcpBaseUrl: string;
	readonly workOsClientId: string;
}

export const HOPLINE_ENVIRONMENTS: Readonly<
	Record<HoplineEnvironment, HoplineEnvironmentConfig>
> = {
	production: {
		environment: "production",
		appBaseUrl: "https://app.cline.bot",
		apiBaseUrl: "https://api.cline.bot",
		mcpBaseUrl: "https://api.cline.bot/v1/mcp",
		workOsClientId: "client_01K3A541FN8TA3EPPHTD2325AR",
	},
	staging: {
		environment: "staging",
		appBaseUrl: "https://staging-app.cline.bot",
		apiBaseUrl: "https://core-api.staging.int.cline.bot",
		mcpBaseUrl: "https://core-api.staging.int.cline.bot/v1/mcp",
		workOsClientId: "client_01K3A5415VF6QBQBG3XYCW91G6",
	},
	local: {
		environment: "local",
		appBaseUrl: "http://localhost:3000",
		apiBaseUrl: "http://localhost:7777",
		mcpBaseUrl: "http://localhost:7777/v1/mcp",
		workOsClientId: "client_01K6XQAY7JK6T5HXVSZW2S5VYK",
	},
};

export const DEFAULT_HOPLINE_ENVIRONMENT: HoplineEnvironment = "production";

export interface ResolveHoplineEnvironmentOptions {
	env?: Partial<NodeJS.ProcessEnv>;
}

function normalizeHoplineEnvironment(
	value: string | undefined,
): HoplineEnvironment | undefined {
	const normalized = value?.trim().toLowerCase();
	if (
		normalized === "production" ||
		normalized === "staging" ||
		normalized === "local"
	) {
		return normalized;
	}
	return undefined;
}

function readProcessEnv(): NodeJS.ProcessEnv {
	// `process` may be absent in browser-style runtimes (this module ships
	// from the browser entry of `@hopline/shared`). Treat its absence as "no
	// env vars set" so callers always get a deterministic default.
	if (typeof process === "undefined" || !process?.env) {
		return {};
	}
	return process.env;
}

export function resolveHoplineEnvironment(): HoplineEnvironment {
	const env = readProcessEnv();
	return (
		normalizeHoplineEnvironment(env[HOPLINE_ENVIRONMENT_OVERRIDE_ENV]) ??
		normalizeHoplineEnvironment(env[HOPLINE_ENVIRONMENT_ENV]) ??
		DEFAULT_HOPLINE_ENVIRONMENT
	);
}

function getEnvConfig(env?: HoplineEnvironment) {
	if (typeof env === "string") {
		return HOPLINE_ENVIRONMENTS[env];
	}
	return HOPLINE_ENVIRONMENTS[resolveHoplineEnvironment()];
}

function applyConfigOverrides(
	config: HoplineEnvironmentConfig,
	env: NodeJS.ProcessEnv,
): HoplineEnvironmentConfig {
	if (env.HOPLINE_API_BASE_URL) {
		config = {
			...config,
			apiBaseUrl: env.HOPLINE_API_BASE_URL,
			mcpBaseUrl: `${env.HOPLINE_API_BASE_URL}/v1/mcp`,
		};
	}

	return config;
}

export function getHoplineEnvironmentConfig(
	env?: HoplineEnvironment,
): HoplineEnvironmentConfig {
	const config = getEnvConfig(env);

	return applyConfigOverrides(config, readProcessEnv());
}

/**
 * Resolves a web app path, such as a server-provided
 * `HoplineAccountUser.dataPrivacyPath`, against the Hopline web app. Returns
 * undefined when either input is missing or the result would leave the app's
 * origin, so a bad path never becomes a link to somewhere else.
 */
export function resolveHoplineAppUrl(
	path: string | undefined,
	appBaseUrl: string | undefined,
): string | undefined {
	if (!path || !appBaseUrl) {
		return undefined;
	}
	try {
		const url = new URL(path, appBaseUrl);
		return url.origin === new URL(appBaseUrl).origin ? url.href : undefined;
	} catch {
		return undefined;
	}
}
