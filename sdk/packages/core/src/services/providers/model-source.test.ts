import { afterEach, describe, expect, it, vi } from "vitest";
import {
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
		{ id: "llama-model", contextWindow: 524_288 },
		{ id: "vllm-model", contextWindow: 32_768 },
		{ id: "bare-model" },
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
