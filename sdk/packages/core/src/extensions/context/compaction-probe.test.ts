import type { MessageWithMetadata } from "@hopline/shared";
import { describe, expect, it, vi } from "vitest";
import type {
	CoreCompactionConfig,
	CoreCompactionContext,
} from "../../types/config";
import { createContextCompactionPrepareTurn } from "./compaction";

const resolveProviderConfigMock = vi.fn();

vi.mock("../../services/llms/provider-defaults", () => ({
	resolveProviderConfig: (...args: unknown[]) =>
		resolveProviderConfigMock(...args),
}));

function makePrepareTurn(compact: NonNullable<CoreCompactionConfig["compact"]>) {
	return createContextCompactionPrepareTurn(
		{
			providerId: "llama-swap",
			modelId: "glimmer",
			baseUrl: "https://llama-swap.example/v1",
			compaction: { enabled: true, compact },
		},
		{ mode: "auto" },
	);
}

function makeContext(messages: MessageWithMetadata[]) {
	return {
		agentId: "agent-1",
		conversationId: "conv-1",
		parentAgentId: null as string | null,
		iteration: 1,
		abortSignal: new AbortController().signal,
		systemPrompt: "You are helpful.",
		tools: [],
		messages,
		apiMessages: messages,
		// Runtime-registered providers only carry model ids in their
		// stored list, so the runtime's model info has no limit.
		model: { id: "glimmer", provider: "llama-swap" },
	};
}

describe("auto-compaction limit probing", () => {
	it("probes the endpoint for the input limit when model info carries none, and caches the result", async () => {
		resolveProviderConfigMock.mockResolvedValue({
			knownModels: { glimmer: { id: "glimmer", contextWindow: 1_000 } },
		});
		const compact = vi.fn((_context: CoreCompactionContext) => ({
			messages: [{ role: "user" as const, content: "Compacted" }],
		}));
		const prepareTurn = makePrepareTurn(compact);
		const messages: MessageWithMetadata[] = [
			{ role: "user", content: "x".repeat(3_000) },
		];

		const first = await prepareTurn?.(makeContext(messages));
		expect(first?.messages).toEqual([{ role: "user", content: "Compacted" }]);
		expect(compact).toHaveBeenCalledTimes(1);
		expect(compact.mock.calls[0]?.[0]).toMatchObject({
			budget: { request: { maxInputTokens: 1_000, triggerTokens: 900 } },
		});

		await prepareTurn?.(makeContext(messages));
		// The successful probe is cached per factory instance.
		expect(resolveProviderConfigMock).toHaveBeenCalledTimes(1);
	});

	it("stays idle when the probe reports no limit", async () => {
		resolveProviderConfigMock.mockResolvedValue({ knownModels: {} });
		const compact = vi.fn();
		const prepareTurn = makePrepareTurn(compact);
		const messages: MessageWithMetadata[] = [
			{ role: "user", content: "x".repeat(3_000) },
		];

		const result = await prepareTurn?.(makeContext(messages));
		expect(result).toBeUndefined();
		expect(compact).not.toHaveBeenCalled();
	});
});
