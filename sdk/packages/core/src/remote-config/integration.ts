import {
	type AgentExtension,
	buildRemoteConfigSessionBlobUploadMetadata,
	clearRemoteConfigSessionBlobUpload,
	createHoplineTelemetryServiceConfig,
	createSessionId,
	createRemoteConfigSessionMessagesArtifactUploader as createSharedRemoteConfigSessionMessagesArtifactUploader,
	type ITelemetryService,
	type PreparedRemoteConfigRuntime,
	type PrepareRemoteConfigRuntimeOptions,
	prepareRemoteConfigRuntime,
	REMOTE_CONFIG_SESSION_BLOB_UPLOAD_METADATA_KEY,
	readRemoteConfigSessionBlobUploadMetadata,
	registerRemoteConfigSessionBlobUpload,
} from "@hopline/shared";
import type { HoplineCoreStartInput } from "../hopline-core/types";
import {
	type ConfiguredTelemetryOptions,
	createConfiguredTelemetryService,
} from "../services/telemetry";
import type { SessionMessagesArtifactUploader } from "../types/session";

export interface PrepareRemoteConfigCoreIntegrationOptions
	extends PrepareRemoteConfigRuntimeOptions {
	telemetryService?: Omit<ConfiguredTelemetryOptions, "metadata">;
}

export interface PreparedRemoteConfigCoreIntegration {
	prepared: PreparedRemoteConfigRuntime;
	extensions: AgentExtension[];
	telemetry?: ITelemetryService;
	applyToStartSessionInput(input: HoplineCoreStartInput): HoplineCoreStartInput;
	dispose(): Promise<void>;
}

function createTelemetryService(
	options: PrepareRemoteConfigCoreIntegrationOptions,
): ITelemetryService | undefined {
	if (!options.telemetryService) {
		return undefined;
	}

	return createConfiguredTelemetryService({
		...createHoplineTelemetryServiceConfig(options.telemetryService),
		...options.telemetryService,
	}).telemetry;
}

export function createRemoteConfigSessionMessagesArtifactUploader(): SessionMessagesArtifactUploader {
	const uploader = createSharedRemoteConfigSessionMessagesArtifactUploader();
	return {
		async uploadMessagesFile(input) {
			await uploader.uploadMessagesFile(input);
		},
	};
}

export async function prepareRemoteConfigCoreIntegration(
	options: PrepareRemoteConfigCoreIntegrationOptions,
): Promise<PreparedRemoteConfigCoreIntegration> {
	const prepared = await prepareRemoteConfigRuntime(options);
	const telemetry = createTelemetryService(options);
	const extensions = [prepared.pluginDefinition];
	const userDistinctId = prepared.claims?.subject;
	const blobUploadMetadataTemplate = buildRemoteConfigSessionBlobUploadMetadata(
		prepared.bundle?.remoteConfig,
		userDistinctId,
	);
	let registeredSessionId: string | undefined;

	return {
		prepared,
		extensions,
		telemetry,
		applyToStartSessionInput(input: HoplineCoreStartInput): HoplineCoreStartInput {
			const existingExtensions = input.config.extensions ?? [];
			const existingTelemetry = input.config.telemetry;
			const sessionId = blobUploadMetadataTemplate
				? input.config.sessionId?.trim() || createSessionId()
				: input.config.sessionId;
			if (sessionId && blobUploadMetadataTemplate) {
				registeredSessionId = sessionId;
			}
			const blobUploadMetadata =
				sessionId && blobUploadMetadataTemplate
					? registerRemoteConfigSessionBlobUpload(
							sessionId,
							prepared.bundle?.remoteConfig,
							userDistinctId,
						)
					: undefined;
			const sessionMetadata = blobUploadMetadata
				? {
						...(input.sessionMetadata ?? {}),
						[REMOTE_CONFIG_SESSION_BLOB_UPLOAD_METADATA_KEY]:
							blobUploadMetadata,
					}
				: input.sessionMetadata;
			return {
				...input,
				...(sessionMetadata ? { sessionMetadata } : {}),
				config: {
					...input.config,
					...(sessionId ? { sessionId } : {}),
					extensions: [...existingExtensions, ...extensions],
					telemetry: telemetry ?? existingTelemetry,
				},
			};
		},
		async dispose(): Promise<void> {
			if (registeredSessionId) {
				clearRemoteConfigSessionBlobUpload(registeredSessionId);
			}
		},
	};
}

export {
	buildRemoteConfigSessionBlobUploadMetadata,
	REMOTE_CONFIG_SESSION_BLOB_UPLOAD_METADATA_KEY,
	readRemoteConfigSessionBlobUploadMetadata,
	registerRemoteConfigSessionBlobUpload,
};
