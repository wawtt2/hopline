import { afterEach, describe, expect, it, vi } from "vitest";
import {
	extractCapabilityFlagsFromEntry,
	extractContextWindowFromEntry,
	fetchModelEntriesFromSource,
	fetchModelIdsFromSource,
} from "./model-source";

afterEach(() => vi.unstubAllGlobals());

it.each([
	undefined,
	"catalog.example/v1",
	"localhost:1234",
	"/v1",
	"https://",
])("fetches public catalogs without credentials when the base URL is %s", async (baseUrl) => {
	const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
		Response.json(["public-model"]),
	);
	vi.stubGlobal("fetch", fetchMock);
	await expect(
		fetchModelIdsFromSource("https://catalog.example/models", "custom", {
			baseUrl,
			apiKey: "secret",
			headers: { "X-Secret": "secret" },
		}),
	).resolves.toEqual(["public-model"]);
	expect(fetchMock).toHaveBeenCalledOnce();
	expect([...new Headers(fetchMock.mock.calls[0][1].headers)]).toEqual([]);
});

it("honors explicit authorization headers without duplicating bearer auth", async () => {
	const fetchMock = vi.fn(
		async (_url: string, _init: RequestInit) => new Response('["agent_test"]'),
	);
	vi.stubGlobal("fetch", fetchMock);
	await fetchModelIdsFromSource("https://host.example/models", "custom", {
		baseUrl: "https://host.example/v1",
		apiKey: "key",
		headers: { authorization: "Basic custom" },
	});
	const init = fetchMock.mock.calls[0][1];
	expect([...new Headers(init.headers)]).toEqual([
		["authorization", "Basic custom"],
	]);
	expect(init.redirect).toBe("error");
});

describe("extractContextWindowFromEntry", () => {
	it.each([
		["llama.cpp context_length", { context_length: 524_288 }, 524_288],
		["vLLM max_model_len", { max_model_len: 32_768 }, 32_768],
		["LM Studio max_context_length", { max_context_length: 131_072 }, 131_072],
		["generic context_window", { context_window: 65_536 }, 65_536],
		["llama.cpp meta.n_ctx", { meta: { n_ctx: 32_768 } }, 32_768],
		[
			"LM Studio loaded_context_length",
			{ loaded_context_length: 16_384 },
			16_384,
		],
		["numeric string", { context_length: "262144" }, 262_144],
	])("reads %s", (_label, entry, expected) => {
		expect(extractContextWindowFromEntry(entry)).toBe(expected);
	});

	it("prefers the loaded context over the model maximum", () => {
		expect(
			extractContextWindowFromEntry({
				context_length: 524_288,
				max_context_length: 1_048_576,
			}),
		).toBe(524_288);
	});

	it.each([
		{},
		{ context_length: 0 },
		{ context_length: -1 },
		{ context_length: "nope" },
	])("returns undefined for %j", (entry) => {
		expect(extractContextWindowFromEntry(entry)).toBeUndefined();
	});
});

it("fetches entries with server-reported context windows", async () => {
	const fetchMock = vi.fn(async () =>
		Response.json({
			data: [
				{
					id: "llama-model",
					context_length: 524_288,
					meta: { n_ctx: 524_288 },
				},
				{ id: "vllm-model", max_model_len: 32_768 },
				{ id: "bare-model" },
			],
		}),
	);
	vi.stubGlobal("fetch", fetchMock);
	await expect(
		fetchModelEntriesFromSource("https://host.example/v1/models", "custom"),
	).resolves.toEqual([
		{ id: "llama-model", contextWindow: 524_288, isLlamaCpp: true },
		{ id: "vllm-model", contextWindow: 32_768 },
		{ id: "bare-model" },
	]);
});

describe("extractCapabilityFlagsFromEntry", () => {
	it.each([
		["supported_features", { supported_features: ["reasoning", "tools"] }, { supportsReasoning: true }],
		["capabilities thinking", { capabilities: ["thinking"] }, { supportsReasoning: true }],
		["reasoning boolean", { reasoning: true }, { supportsReasoning: true }],
		["vision feature", { supported_features: ["vision"] }, { supportsImages: true }],
		[
			"llama-swap architecture modalities",
			{ architecture: { input_modalities: ["text", "image", "video"] } },
			{ supportsImages: true },
		],
		[
			"top-level input_modalities",
			{ input_modalities: ["text", "image"] },
			{ supportsImages: true },
		],
		[
			"modalities vision flag",
			{ modalities: { vision: true, video: false, audio: false } },
			{ supportsImages: true },
		],
	])("reads %s", (_label, entry, expected) => {
		expect(extractCapabilityFlagsFromEntry(entry)).toEqual(expected);
	});

	it("reports nothing when the payload carries no capability signal", () => {
		// The llama.cpp/llama-swap shape for a reasoning model: modalities
		// say nothing about reasoning, and no feature field exists.
		expect(
			extractCapabilityFlagsFromEntry({
				id: "Muse-Glimmer-1.5-30B-INT4-Q4_K",
				context_length: 524_288,
				architecture: { input_modalities: ["text", "image", "video"] },
			}),
		).toEqual({ supportsImages: true });
		expect(extractCapabilityFlagsFromEntry({ id: "bare-model" })).toEqual({});
		expect(extractCapabilityFlagsFromEntry({ supported_features: [] })).toEqual({});
	});
});

it("fetches entries with server-reported capability flags", async () => {
	const fetchMock = vi.fn(async () =>
		Response.json({
			data: [
				{
					id: "reasoner",
					supported_features: ["reasoning", "tools"],
					input_modalities: ["text", "image"],
				},
				{ id: "plain" },
			],
		}),
	);
	vi.stubGlobal("fetch", fetchMock);
	await expect(
		fetchModelEntriesFromSource("https://host.example/v1/models", "custom"),
	).resolves.toEqual([
		{ id: "reasoner", supportsReasoning: true, supportsImages: true },
		{ id: "plain" },
	]);
});

it("does not send provider credentials to a different origin", async () => {
	const fetchMock = vi.fn(
		async (_url: string, _init: RequestInit) =>
			new Response('["public-model"]'),
	);
	vi.stubGlobal("fetch", fetchMock);
	await fetchModelIdsFromSource("https://catalog.example/models", "custom", {
		baseUrl: "https://host.example/v1",
		apiKey: "secret",
		headers: { "X-Secret": "secret" },
	});
	const init = fetchMock.mock.calls[0][1];
	expect([...new Headers(init.headers)]).toEqual([]);
});
