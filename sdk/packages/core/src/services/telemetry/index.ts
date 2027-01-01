export { resolveCoreDeviceId, resolveCoreDistinctId } from "./distinct-id";
export type {
	ITelemetryAdapter,
	TelemetryArray,
	TelemetryMetadata,
	TelemetryObject,
	TelemetryPrimitive,
	TelemetryProperties,
	TelemetryValue,
} from "./ITelemetryAdapter";
export {
	type ConfiguredTelemetryHandle,
	type ConfiguredTelemetryOptions,
	createConfiguredTelemetryHandle,
	createConfiguredTelemetryService,
} from "./configured-telemetry";
export {
	type ClientTelemetryContext,
	createClientScopedTelemetryService,
	createScopedTelemetryService,
	resolveClientTelemetryProperties,
} from "./scoped-telemetry";
