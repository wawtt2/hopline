import { Empty, StringRequest } from "@shared/proto/hopline/common"
import * as vscode from "vscode"

const HOPLINE_OUTPUT_CHANNEL = vscode.window.createOutputChannel("Hopline")

// Appends a log message to all Hopline output channels.
export async function debugLog(request: StringRequest): Promise<Empty> {
	HOPLINE_OUTPUT_CHANNEL.appendLine(request.value)
	return Empty.create({})
}

// Register the Hopline output channel within the VSCode extension context.
export function registerHoplineOutputChannel(context: vscode.ExtensionContext): vscode.OutputChannel {
	context.subscriptions.push(HOPLINE_OUTPUT_CHANNEL)
	return HOPLINE_OUTPUT_CHANNEL
}
