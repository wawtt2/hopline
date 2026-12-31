import * as vscode from "vscode"
import { ExtensionRegistryInfo } from "@/registry"
import { OpenHoplineSidebarPanelRequest, OpenHoplineSidebarPanelResponse } from "@/shared/proto/index.host"

export async function openHoplineSidebarPanel(_: OpenHoplineSidebarPanelRequest): Promise<OpenHoplineSidebarPanelResponse> {
	await vscode.commands.executeCommand(`${ExtensionRegistryInfo.views.Sidebar}.focus`)
	return {}
}
