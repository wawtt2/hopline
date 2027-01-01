import { EmptyRequest } from "@shared/proto/hopline/common"
import { TestConnectionResult } from "@shared/proto/hopline/state"
import { Controller } from ".."

/**
 * Remote OpenTelemetry reporting has been removed, so there is no OTLP
 * collector connection to test. Kept as a stub so the generated RPC
 * surface stays stable.
 */
export async function testOtelConnection(_controller: Controller, _: EmptyRequest): Promise<TestConnectionResult> {
	return TestConnectionResult.create({
		success: false,
		error: "OpenTelemetry remote telemetry has been removed",
	})
}
