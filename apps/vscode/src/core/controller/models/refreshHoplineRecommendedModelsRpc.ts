import { EmptyRequest } from "@shared/proto/hopline/common"
import { HoplineRecommendedModel, HoplineRecommendedModelsResponse } from "@shared/proto/hopline/models"
import type { Controller } from "../index"
import { refreshHoplineRecommendedModels } from "./refreshHoplineRecommendedModels"

export async function refreshHoplineRecommendedModelsRpc(
	_controller: Controller,
	_request: EmptyRequest,
): Promise<HoplineRecommendedModelsResponse> {
	const models = await refreshHoplineRecommendedModels()
	return HoplineRecommendedModelsResponse.create({
		recommended: models.recommended.map((model) =>
			HoplineRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		free: models.free.map((model) =>
			HoplineRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		hoplinePass: (models.hoplinePass ?? []).map((model) =>
			HoplineRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		hoplineCloud: (models.hoplineCloud ?? []).map((model) =>
			HoplineRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
	})
}
