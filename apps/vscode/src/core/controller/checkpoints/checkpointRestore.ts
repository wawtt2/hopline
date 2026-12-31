import { CheckpointRestoreRequest } from "@shared/proto/hopline/checkpoints"
import { Empty } from "@shared/proto/hopline/common"
import { HoplineCheckpointRestore } from "../../../shared/WebviewMessage"
import { Controller } from ".."

export async function checkpointRestore(controller: Controller, request: CheckpointRestoreRequest): Promise<Empty> {
	const sdkRestoreCheckpoint = (
		controller as Controller & {
			restoreCheckpoint?: (input: { checkpointRunCount: number; restoreType: HoplineCheckpointRestore }) => Promise<void>
		}
	).restoreCheckpoint
	if (sdkRestoreCheckpoint) {
		if (request.number) {
			await sdkRestoreCheckpoint.call(controller, {
				checkpointRunCount: Number(request.number),
				restoreType: request.restoreType as HoplineCheckpointRestore,
			})
		}
		return Empty.create({})
	}

	return Empty.create({})
}
