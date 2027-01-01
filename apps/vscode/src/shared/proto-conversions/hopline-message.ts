import {
	HoplineAsk as AppHoplineAsk,
	HoplineMessage as AppHoplineMessage,
	HoplineSay as AppHoplineSay,
} from "@shared/ExtensionMessage"
import { HoplineAsk, HoplineMessageType, HoplineSay, HoplineMessage as ProtoHoplineMessage } from "@shared/proto/hopline/ui"

// Helper function to convert HoplineAsk string to enum
function convertHoplineAskToProtoEnum(ask: AppHoplineAsk | undefined): HoplineAsk | undefined {
	if (!ask) {
		return undefined
	}

	const mapping: Record<AppHoplineAsk, HoplineAsk> = {
		followup: HoplineAsk.FOLLOWUP,
		plan_mode_respond: HoplineAsk.PLAN_MODE_RESPOND,
		act_mode_respond: HoplineAsk.ACT_MODE_RESPOND,
		command: HoplineAsk.COMMAND,
		command_output: HoplineAsk.COMMAND_OUTPUT,
		completion_result: HoplineAsk.COMPLETION_RESULT,
		tool: HoplineAsk.TOOL,
		api_req_failed: HoplineAsk.API_REQ_FAILED,
		resume_task: HoplineAsk.RESUME_TASK,
		resume_completed_task: HoplineAsk.RESUME_COMPLETED_TASK,
		mistake_limit_reached: HoplineAsk.MISTAKE_LIMIT_REACHED,
		browser_action_launch: HoplineAsk.BROWSER_ACTION_LAUNCH,
		use_mcp_server: HoplineAsk.USE_MCP_SERVER,
		new_task: HoplineAsk.NEW_TASK,
		condense: HoplineAsk.CONDENSE,
		summarize_task: HoplineAsk.SUMMARIZE_TASK,
		report_bug: HoplineAsk.REPORT_BUG,
		use_subagents: HoplineAsk.USE_SUBAGENTS,
	}

	const result = mapping[ask]
	if (result === undefined) {
	}
	return result
}

// Helper function to convert HoplineAsk enum to string
function convertProtoEnumToHoplineAsk(ask: HoplineAsk): AppHoplineAsk | undefined {
	if (ask === HoplineAsk.UNRECOGNIZED) {
		return undefined
	}

	const mapping: Record<Exclude<HoplineAsk, HoplineAsk.UNRECOGNIZED>, AppHoplineAsk> = {
		[HoplineAsk.FOLLOWUP]: "followup",
		[HoplineAsk.PLAN_MODE_RESPOND]: "plan_mode_respond",
		[HoplineAsk.ACT_MODE_RESPOND]: "act_mode_respond",
		[HoplineAsk.COMMAND]: "command",
		[HoplineAsk.COMMAND_OUTPUT]: "command_output",
		[HoplineAsk.COMPLETION_RESULT]: "completion_result",
		[HoplineAsk.TOOL]: "tool",
		[HoplineAsk.API_REQ_FAILED]: "api_req_failed",
		[HoplineAsk.RESUME_TASK]: "resume_task",
		[HoplineAsk.RESUME_COMPLETED_TASK]: "resume_completed_task",
		[HoplineAsk.MISTAKE_LIMIT_REACHED]: "mistake_limit_reached",
		[HoplineAsk.BROWSER_ACTION_LAUNCH]: "browser_action_launch",
		[HoplineAsk.USE_MCP_SERVER]: "use_mcp_server",
		[HoplineAsk.NEW_TASK]: "new_task",
		[HoplineAsk.CONDENSE]: "condense",
		[HoplineAsk.SUMMARIZE_TASK]: "summarize_task",
		[HoplineAsk.REPORT_BUG]: "report_bug",
		[HoplineAsk.USE_SUBAGENTS]: "use_subagents",
	}

	return mapping[ask]
}

// Helper function to convert HoplineSay string to enum
function convertHoplineSayToProtoEnum(say: AppHoplineSay | undefined): HoplineSay | undefined {
	if (!say) {
		return undefined
	}

	const mapping: Record<AppHoplineSay, HoplineSay> = {
		task: HoplineSay.TASK,
		error: HoplineSay.ERROR,
		api_req_started: HoplineSay.API_REQ_STARTED,
		api_req_finished: HoplineSay.API_REQ_FINISHED,
		text: HoplineSay.TEXT,
		reasoning: HoplineSay.REASONING,
		completion_result: HoplineSay.COMPLETION_RESULT_SAY,
		plan_completion_result: HoplineSay.PLAN_COMPLETION_RESULT,
		user_feedback: HoplineSay.USER_FEEDBACK,
		user_feedback_diff: HoplineSay.USER_FEEDBACK_DIFF,
		command: HoplineSay.COMMAND_SAY,
		command_output: HoplineSay.COMMAND_OUTPUT_SAY,
		tool: HoplineSay.TOOL_SAY,
		shell_integration_warning: HoplineSay.SHELL_INTEGRATION_WARNING,
		shell_integration_warning_with_suggestion: HoplineSay.SHELL_INTEGRATION_WARNING,
		browser_action_launch: HoplineSay.BROWSER_ACTION_LAUNCH_SAY,
		browser_action: HoplineSay.BROWSER_ACTION,
		browser_action_result: HoplineSay.BROWSER_ACTION_RESULT,
		mcp_server_request_started: HoplineSay.MCP_SERVER_REQUEST_STARTED,
		mcp_server_response: HoplineSay.MCP_SERVER_RESPONSE,
		mcp_notification: HoplineSay.MCP_NOTIFICATION,
		use_mcp_server: HoplineSay.USE_MCP_SERVER_SAY,
		diff_error: HoplineSay.DIFF_ERROR,
		deleted_api_reqs: HoplineSay.DELETED_API_REQS,
		hoplineignore_error: HoplineSay.HOPLINEIGNORE_ERROR,
		command_permission_denied: HoplineSay.COMMAND_PERMISSION_DENIED,
		checkpoint_created: HoplineSay.CHECKPOINT_CREATED,
		load_mcp_documentation: HoplineSay.LOAD_MCP_DOCUMENTATION,
		info: HoplineSay.INFO,
		hook_status: HoplineSay.HOOK_STATUS,
		hook_output_stream: HoplineSay.HOOK_OUTPUT_STREAM,
		conditional_rules_applied: HoplineSay.CONDITIONAL_RULES_APPLIED,
		subagent: HoplineSay.SUBAGENT_STATUS,
		use_subagents: HoplineSay.USE_SUBAGENTS_SAY,
		subagent_usage: HoplineSay.SUBAGENT_USAGE,
		compaction: HoplineSay.COMPACTION,
		cloud_provisioning: HoplineSay.CLOUD_PROVISIONING,
	}

	const result = mapping[say]

	return result
}

// Helper function to convert HoplineSay enum to string
function convertProtoEnumToHoplineSay(say: HoplineSay): AppHoplineSay | undefined {
	if (say === HoplineSay.UNRECOGNIZED) {
		return undefined
	}

	const mapping: Record<Exclude<HoplineSay, HoplineSay.UNRECOGNIZED>, AppHoplineSay> = {
		[HoplineSay.TASK]: "task",
		[HoplineSay.ERROR]: "error",
		[HoplineSay.API_REQ_STARTED]: "api_req_started",
		[HoplineSay.API_REQ_FINISHED]: "api_req_finished",
		[HoplineSay.TEXT]: "text",
		[HoplineSay.REASONING]: "reasoning",
		[HoplineSay.COMPLETION_RESULT_SAY]: "completion_result",
		[HoplineSay.PLAN_COMPLETION_RESULT]: "plan_completion_result",
		[HoplineSay.USER_FEEDBACK]: "user_feedback",
		[HoplineSay.USER_FEEDBACK_DIFF]: "user_feedback_diff",
		[HoplineSay.COMMAND_SAY]: "command",
		[HoplineSay.COMMAND_OUTPUT_SAY]: "command_output",
		[HoplineSay.TOOL_SAY]: "tool",
		[HoplineSay.SHELL_INTEGRATION_WARNING]: "shell_integration_warning",
		[HoplineSay.BROWSER_ACTION_LAUNCH_SAY]: "browser_action_launch",
		[HoplineSay.BROWSER_ACTION]: "browser_action",
		[HoplineSay.BROWSER_ACTION_RESULT]: "browser_action_result",
		[HoplineSay.MCP_SERVER_REQUEST_STARTED]: "mcp_server_request_started",
		[HoplineSay.MCP_SERVER_RESPONSE]: "mcp_server_response",
		[HoplineSay.MCP_NOTIFICATION]: "mcp_notification",
		[HoplineSay.USE_MCP_SERVER_SAY]: "use_mcp_server",
		[HoplineSay.DIFF_ERROR]: "diff_error",
		[HoplineSay.DELETED_API_REQS]: "deleted_api_reqs",
		[HoplineSay.HOPLINEIGNORE_ERROR]: "hoplineignore_error",
		[HoplineSay.COMMAND_PERMISSION_DENIED]: "command_permission_denied",
		[HoplineSay.CHECKPOINT_CREATED]: "checkpoint_created",
		[HoplineSay.LOAD_MCP_DOCUMENTATION]: "load_mcp_documentation",
		[HoplineSay.INFO]: "info",
		[HoplineSay.HOOK_STATUS]: "hook_status",
		[HoplineSay.HOOK_OUTPUT_STREAM]: "hook_output_stream",
		[HoplineSay.CONDITIONAL_RULES_APPLIED]: "conditional_rules_applied",
		[HoplineSay.SUBAGENT_STATUS]: "subagent",
		[HoplineSay.USE_SUBAGENTS_SAY]: "use_subagents",
		[HoplineSay.SUBAGENT_USAGE]: "subagent_usage",
		[HoplineSay.COMPACTION]: "compaction",
		[HoplineSay.CLOUD_PROVISIONING]: "cloud_provisioning",
	}

	return mapping[say]
}

/**
 * Convert application HoplineMessage to proto HoplineMessage
 */
export function convertHoplineMessageToProto(message: AppHoplineMessage): ProtoHoplineMessage {
	// For sending messages, we need to provide values for required proto fields
	const askEnum = message.ask ? convertHoplineAskToProtoEnum(message.ask) : undefined
	const sayEnum = message.say ? convertHoplineSayToProtoEnum(message.say) : undefined

	// Determine appropriate enum values based on message type
	let finalAskEnum: HoplineAsk = HoplineAsk.FOLLOWUP // Proto default
	let finalSayEnum: HoplineSay = HoplineSay.TEXT // Proto default

	if (message.type === "ask") {
		finalAskEnum = askEnum ?? HoplineAsk.FOLLOWUP // Use FOLLOWUP as default for ask messages
	} else if (message.type === "say") {
		finalSayEnum = sayEnum ?? HoplineSay.TEXT // Use TEXT as default for say messages
	}

	const protoMessage: ProtoHoplineMessage = {
		ts: message.ts,
		type: message.type === "ask" ? HoplineMessageType.ASK : HoplineMessageType.SAY,
		ask: finalAskEnum,
		say: finalSayEnum,
		text: message.text ?? "",
		reasoning: message.reasoning ?? "",
		images: message.images ?? [],
		files: message.files ?? [],
		partial: message.partial ?? false,
		// Convergent-replica fields (default 0 = unstamped, e.g. classic/legacy path).
		seq: message.seq ?? 0,
		epoch: message.epoch ?? 0,
		lastCheckpointHash: message.lastCheckpointHash ?? "",
		isCheckpointCheckedOut: message.isCheckpointCheckedOut ?? false,
		isOperationOutsideWorkspace: message.isOperationOutsideWorkspace ?? false,
		conversationHistoryIndex: message.conversationHistoryIndex ?? 0,
		conversationHistoryDeletedRange: message.conversationHistoryDeletedRange
			? {
					startIndex: message.conversationHistoryDeletedRange[0],
					endIndex: message.conversationHistoryDeletedRange[1],
				}
			: undefined,
		// Additional optional fields for specific ask/say types
		sayTool: undefined,
		sayBrowserAction: undefined,
		browserActionResult: undefined,
		askUseMcpServer: undefined,
		planModeResponse: undefined,
		askQuestion: undefined,
		askNewTask: undefined,
		apiReqInfo: undefined,
		modelInfo: message.modelInfo ?? undefined,
	}

	return protoMessage
}

/**
 * Convert proto HoplineMessage to application HoplineMessage
 */
export function convertProtoToHoplineMessage(protoMessage: ProtoHoplineMessage): AppHoplineMessage {
	const message: AppHoplineMessage = {
		ts: protoMessage.ts,
		type: protoMessage.type === HoplineMessageType.ASK ? "ask" : "say",
	}

	// Convert ask enum to string
	if (protoMessage.type === HoplineMessageType.ASK) {
		const ask = convertProtoEnumToHoplineAsk(protoMessage.ask)
		if (ask !== undefined) {
			message.ask = ask
		}
	}

	// Convert say enum to string
	if (protoMessage.type === HoplineMessageType.SAY) {
		const say = convertProtoEnumToHoplineSay(protoMessage.say)
		if (say !== undefined) {
			message.say = say
		}
	}

	// Convert other fields - preserve empty strings as they may be intentional
	if (protoMessage.text !== "") {
		message.text = protoMessage.text
	}
	if (protoMessage.reasoning !== "") {
		message.reasoning = protoMessage.reasoning
	}
	if (protoMessage.images.length > 0) {
		message.images = protoMessage.images
	}
	if (protoMessage.files.length > 0) {
		message.files = protoMessage.files
	}
	if (protoMessage.partial) {
		message.partial = protoMessage.partial
	}
	if (protoMessage.lastCheckpointHash !== "") {
		message.lastCheckpointHash = protoMessage.lastCheckpointHash
	}
	if (protoMessage.isCheckpointCheckedOut) {
		message.isCheckpointCheckedOut = protoMessage.isCheckpointCheckedOut
	}
	if (protoMessage.isOperationOutsideWorkspace) {
		message.isOperationOutsideWorkspace = protoMessage.isOperationOutsideWorkspace
	}
	if (protoMessage.conversationHistoryIndex !== 0) {
		message.conversationHistoryIndex = protoMessage.conversationHistoryIndex
	}

	// Convert conversationHistoryDeletedRange from object to tuple
	if (protoMessage.conversationHistoryDeletedRange) {
		message.conversationHistoryDeletedRange = [
			protoMessage.conversationHistoryDeletedRange.startIndex,
			protoMessage.conversationHistoryDeletedRange.endIndex,
		]
	}

	// Convergent-replica fields. 0 means unstamped (classic/legacy path) — leave undefined so
	// the webview reducer treats such messages as always-applicable rather than epoch 0.
	if (protoMessage.seq && protoMessage.seq !== 0) {
		message.seq = protoMessage.seq
	}
	if (protoMessage.epoch && protoMessage.epoch !== 0) {
		message.epoch = protoMessage.epoch
	}

	return message
}
