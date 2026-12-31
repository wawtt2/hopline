import { AccountServiceClient } from "@hopline-grpc/account"
import { BrowserServiceClient } from "@hopline-grpc/browser"
import { CheckpointsServiceClient } from "@hopline-grpc/checkpoints"
import { CommandsServiceClient } from "@hopline-grpc/commands"
import { FileServiceClient } from "@hopline-grpc/file"
import { McpServiceClient } from "@hopline-grpc/mcp"
import { ModelsServiceClient } from "@hopline-grpc/models"
import { SlashServiceClient } from "@hopline-grpc/slash"
import { StateServiceClient } from "@hopline-grpc/state"
import { TaskServiceClient } from "@hopline-grpc/task"
import { UiServiceClient } from "@hopline-grpc/ui"
import { WebServiceClient } from "@hopline-grpc/web"
import { credentials } from "@grpc/grpc-js"
import { promisify } from "util"

const serviceRegistry = {
	"hopline.AccountService": AccountServiceClient,
	"hopline.BrowserService": BrowserServiceClient,
	"hopline.CheckpointsService": CheckpointsServiceClient,
	"hopline.CommandsService": CommandsServiceClient,
	"hopline.FileService": FileServiceClient,
	"hopline.McpService": McpServiceClient,
	"hopline.ModelsService": ModelsServiceClient,
	"hopline.SlashService": SlashServiceClient,
	"hopline.StateService": StateServiceClient,
	"hopline.TaskService": TaskServiceClient,
	"hopline.UiService": UiServiceClient,
	"hopline.WebService": WebServiceClient,
} as const

export type ServiceClients = {
	-readonly [K in keyof typeof serviceRegistry]: InstanceType<(typeof serviceRegistry)[K]>
}

export class GrpcAdapter {
	private clients: Partial<ServiceClients> = {}

	constructor(address: string) {
		for (const [name, Client] of Object.entries(serviceRegistry)) {
			this.clients[name as keyof ServiceClients] = new (Client as any)(address, credentials.createInsecure())
		}
	}

	async call(service: keyof ServiceClients, method: string, request: any): Promise<any> {
		const client = this.clients[service]
		if (!client) {
			throw new Error(`No gRPC client registered for service: ${String(service)}`)
		}

		const fn = (client as any)[method]
		if (typeof fn !== "function") {
			throw new Error(`Method ${method} not found on service ${String(service)}`)
		}

		try {
			const fnAsync = promisify(fn).bind(client)
			const response = await fnAsync(request.message)
			return response?.toObject ? response.toObject() : response
		} catch (error) {
			console.error(`[GrpcAdapter] ${service}.${method} failed:`, error)
			throw error
		}
	}

	close(): void {
		for (const client of Object.values(this.clients)) {
			if (client && typeof (client as any).close === "function") {
				;(client as any).close()
			}
		}
	}
}
