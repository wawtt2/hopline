import type { ITelemetryService, TelemetryMetadata } from "@hopline/shared";
import { resolveCoreDistinctId } from "./distinct-id";
import type { TelemetryServiceOptions } from "./TelemetryService";
import { TelemetryService } from "./TelemetryService";

/**
 * Options for the local-only telemetry service factory.
 *
 * Remote telemetry reporting (OpenTelemetry/OTLP exporters and PostHog) has
 * been removed: events are only ever delivered to local adapters supplied
 * via {@link TelemetryServiceOptions.adapters} / `logger`. Legacy
 * OTLP/remote-config fields (e.g. `otlpEndpoint`, `enabled`) may still be
 * present on the input object for backwards compatibility and are ignored.
 */
export interface ConfiguredTelemetryOptions
	extends Omit<TelemetryServiceOptions, "metadata"> {
	metadata: TelemetryMetadata;
	/**
	 * Skip the automatic `telemetry.provider_created` event during
	 * construction and expose it as {@link ConfiguredTelemetryHandle.emitProviderCreated}
	 * instead.
	 */
	deferProviderCreatedEvent?: boolean;
	[key: string]: unknown;
}

export interface ConfiguredTelemetryHandle {
	readonly telemetry: ITelemetryService;
	/** Best-effort flush of pending local telemetry batches. */
	flush: () => Promise<void>;
	/** Disposes the telemetry service. */
	dispose: () => Promise<void>;
	/**
	 * Emits the `telemetry.provider_created` event. Only present when the
	 * handle was created with `deferProviderCreatedEvent: true`.
	 */
	emitProviderCreated?: () => void;
}

function createLocalTelemetryService(
	options: ConfiguredTelemetryOptions,
): { telemetry: ITelemetryService; emitProviderCreated?: () => void } {
	const telemetry = new TelemetryService({
		...options,
		metadata: options.metadata,
		distinctId: resolveCoreDistinctId(options.distinctId),
	});

	const emitProviderCreated = () => {
		telemetry.captureRequired("telemetry.provider_created", {
			telemetry_provider: "local",
		});
	};
	if (!options.deferProviderCreatedEvent) {
		emitProviderCreated();
	}
	return {
		telemetry,
		...(options.deferProviderCreatedEvent ? { emitProviderCreated } : {}),
	};
}

/**
 * Builds a local-only telemetry service. Remote exporters (OTLP/PostHog)
 * are no longer created regardless of the input options.
 */
export function createConfiguredTelemetryService(
	options: ConfiguredTelemetryOptions,
): { telemetry: ITelemetryService; emitProviderCreated?: () => void } {
	return createLocalTelemetryService(options);
}

/**
 * Builds a {@link ConfiguredTelemetryHandle} so hosts (CLI, VS Code, hub
 * daemon) share one canonical flush/dispose implementation.
 */
export function createConfiguredTelemetryHandle(
	options: ConfiguredTelemetryOptions,
): ConfiguredTelemetryHandle {
	const { telemetry, emitProviderCreated } =
		createLocalTelemetryService(options);

	const flush = async (): Promise<void> => {
		try {
			await telemetry.flush();
		} catch {
			// best-effort flush; swallow to avoid blocking shutdown paths
		}
	};

	const dispose = async (): Promise<void> => {
		await telemetry.dispose();
	};

	return {
		telemetry,
		flush,
		dispose,
		...(emitProviderCreated ? { emitProviderCreated } : {}),
	};
}
