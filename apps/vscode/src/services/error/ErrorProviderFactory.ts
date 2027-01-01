import { Logger } from "@/shared/services/Logger"
import { HoplineError } from "./HoplineError"
import { IErrorProvider } from "./providers/IErrorProvider"

/**
 * Configuration for error providers. Remote error reporting (PostHog) has
 * been removed, so the only provider is the local no-op sink.
 */
export interface ErrorProviderConfig {
	type: "no-op"
}

/**
 * Factory class for creating error providers.
 */
export class ErrorProviderFactory {
	/**
	 * Creates the local-only error provider.
	 */
	public static async createProvider(_config: ErrorProviderConfig): Promise<IErrorProvider> {
		return new NoOpErrorProvider()
	}

	/**
	 * Gets the default error provider configuration
	 * @returns Default configuration using the no-op provider
	 */
	public static getDefaultConfig(): ErrorProviderConfig {
		return {
			type: "no-op",
		}
	}
}

/**
 * No-operation error provider for when error logging is disabled
 * or for testing purposes
 */
class NoOpErrorProvider implements IErrorProvider {
	async captureException(error: Error | HoplineError, properties?: Record<string, unknown>): Promise<void> {
		Logger.error("[NoOpErrorProvider] captureException called", { error: error.message || String(error), properties })
	}

	public logException(error: Error | HoplineError, _properties?: Record<string, unknown>): void {
		// Use Logger.error directly to avoid potential infinite recursion through Logger
		Logger.error("[NoOpErrorProvider]", error.message || String(error))
	}

	public logMessage(
		message: string,
		level?: "error" | "warning" | "log" | "debug" | "info",
		properties?: Record<string, unknown>,
	): void {
		Logger.log("[NoOpErrorProvider]", { message, level, properties })
	}

	public isEnabled(): boolean {
		return true
	}

	public getSettings() {
		return {
			enabled: true,
			hostEnabled: true,
			level: "all" as const,
		}
	}

	public async dispose(): Promise<void> {
		Logger.info("[NoOpErrorProvider] Disposing")
	}
}
