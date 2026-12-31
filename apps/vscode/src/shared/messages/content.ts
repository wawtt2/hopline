import type { Anthropic } from "@anthropic-ai/sdk"
import type { HoplineMessageMetricsInfo, HoplineMessageModelInfo } from "./metrics"

export type HoplinePromptInputContent = string

export type HoplineMessageRole = "user" | "assistant"

export interface HoplineReasoningDetailParam {
	type: "reasoning.text" | string
	text: string
	signature: string
	format: "anthropic-claude-v1" | string
	index: number
}

interface HoplineSharedMessageParam {
	// The id of the response that the block belongs to
	call_id?: string
}

export const REASONING_DETAILS_PROVIDERS = ["hopline", "openrouter"]

/**
 * An extension of Anthropic.MessageParam that includes Hopline-specific fields: reasoning_details.
 * This ensures backward compatibility where the messages were stored in Anthropic format with additional
 * fields unknown to Anthropic SDK.
 */
export interface HoplineTextContentBlock extends Anthropic.TextBlockParam, HoplineSharedMessageParam {
	// reasoning_details only exists for providers listed in REASONING_DETAILS_PROVIDERS
	reasoning_details?: HoplineReasoningDetailParam[]
	// Thought Signature associates with Gemini
	signature?: string
}

export interface HoplineImageContentBlock extends Anthropic.ImageBlockParam, HoplineSharedMessageParam {}

export interface HoplineDocumentContentBlock extends Anthropic.DocumentBlockParam, HoplineSharedMessageParam {}

export interface HoplineUserToolResultContentBlock extends Anthropic.ToolResultBlockParam, HoplineSharedMessageParam {}

/**
 * Assistant only content types
 */
export interface HoplineAssistantToolUseBlock extends Anthropic.ToolUseBlockParam, HoplineSharedMessageParam {
	// reasoning_details only exists for providers listed in REASONING_DETAILS_PROVIDERS
	reasoning_details?: unknown[] | HoplineReasoningDetailParam[]
	// Thought Signature associates with Gemini
	signature?: string
}

export interface HoplineAssistantThinkingBlock extends Anthropic.ThinkingBlock, HoplineSharedMessageParam {
	// The summary items returned by OpenAI response API
	// The reasoning details that will be moved to the text block when finalized
	summary?: unknown[] | HoplineReasoningDetailParam[]
}

export interface HoplineAssistantRedactedThinkingBlock extends Anthropic.RedactedThinkingBlockParam, HoplineSharedMessageParam {}

export type HoplineToolResponseContent = HoplinePromptInputContent | Array<HoplineTextContentBlock | HoplineImageContentBlock>

export type HoplineUserContent =
	| HoplineTextContentBlock
	| HoplineImageContentBlock
	| HoplineDocumentContentBlock
	| HoplineUserToolResultContentBlock

export type HoplineAssistantContent =
	| HoplineTextContentBlock
	| HoplineImageContentBlock
	| HoplineDocumentContentBlock
	| HoplineAssistantToolUseBlock
	| HoplineAssistantThinkingBlock
	| HoplineAssistantRedactedThinkingBlock

export type HoplineContent = HoplineUserContent | HoplineAssistantContent

/**
 * An extension of Anthropic.MessageParam that includes Hopline-specific fields.
 * This ensures backward compatibility where the messages were stored in Anthropic format,
 * while allowing for additional metadata specific to Hopline to avoid unknown fields in Anthropic SDK
 * added by ignoring the type checking for those fields.
 */
export interface HoplineStorageMessage extends Anthropic.MessageParam {
	/**
	 * Response ID associated with this message
	 */
	id?: string
	role: HoplineMessageRole
	content: HoplinePromptInputContent | HoplineContent[]
	/**
	 * NOTE: model information used when generating this message.
	 * Internal use for message conversion only.
	 * MUST be removed before sending message to any LLM provider.
	 */
	modelInfo?: HoplineMessageModelInfo
	/**
	 * LLM operational and performance metrics for this message
	 * Includes token counts, costs.
	 */
	metrics?: HoplineMessageMetricsInfo
	/**
	 * Timestamp of when the message was created
	 */
	ts?: number
}

/**
 * Converts HoplineStorageMessage to Anthropic.MessageParam by removing Hopline-specific fields
 * Hopline-specific fields (like modelInfo, reasoning_details) are properly omitted.
 */
export function convertHoplineStorageToAnthropicMessage(
	hoplineMessage: HoplineStorageMessage,
	provider = "anthropic",
): Anthropic.MessageParam {
	const { role, content } = hoplineMessage

	// Handle string content - fast path
	if (typeof content === "string") {
		return { role, content }
	}

	// Removes thinking block that has no signature (invalid thinking block that's incompatible with Anthropic API)
	const filteredContent = content.filter((b) => b.type !== "thinking" || !!b.signature)

	// Handle array content - strip Hopline-specific fields for non-reasoning_details providers
	const shouldCleanContent = !REASONING_DETAILS_PROVIDERS.includes(provider)
	const cleanedContent = shouldCleanContent
		? filteredContent.map(cleanContentBlock)
		: (filteredContent as Anthropic.MessageParam["content"])

	return { role, content: cleanedContent }
}

/**
 * Hopline stores images as base64, so an image block's source is always a base64 source.
 * The Anthropic SDK types the source as a Base64ImageSource | URLImageSource union, so this
 * narrows to the base64 variant for the transform layer. URL sources are not produced by Hopline,
 * so they degrade to empty values rather than throwing.
 */
export function getBase64ImageSource(source: Anthropic.ImageBlockParam["source"]): { mediaType: string; data: string } {
	if (source.type === "base64") {
		return { mediaType: source.media_type, data: source.data }
	}
	return { mediaType: "", data: "" }
}

/**
 * Builds a base64 data URL from an image block's source. See getBase64ImageSource.
 */
export function getImageDataUrl(source: Anthropic.ImageBlockParam["source"]): string {
	const { mediaType, data } = getBase64ImageSource(source)
	return `data:${mediaType};base64,${data}`
}

/**
 * Clean a content block by removing Hopline-specific fields and returning only Anthropic-compatible fields
 */
export function cleanContentBlock(block: HoplineContent): Anthropic.ContentBlock {
	// Fast path: if no Hopline-specific fields exist, return as-is
	const hasHoplineFields =
		"reasoning_details" in block ||
		"call_id" in block ||
		"summary" in block ||
		(block.type !== "thinking" && "signature" in block)

	if (!hasHoplineFields) {
		return block as Anthropic.ContentBlock
	}

	// Removes Hopline-specific fields & the signature field that's added for Gemini.
	const { reasoning_details, call_id, summary, ...rest } = block as any

	// Remove signature from non-thinking blocks that were added for Gemini
	if (block.type !== "thinking" && rest.signature) {
		rest.signature = undefined
	}

	return rest satisfies Anthropic.ContentBlock
}
