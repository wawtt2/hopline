import { toProtobufModelInfo } from "@shared/proto-conversions/models/typeConversion"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useDynamicProviderSelection } from "@/hooks/useDynamicProviderSelection"
import { useProviderConfig } from "@/hooks/useProviderConfig"
import { useProviderModels } from "@/hooks/useProviderModels"
import HoplineModelPicker from "./HoplineModelPicker"

const mocks = vi.hoisted(() => ({
	commitSelection: vi.fn(async () => undefined),
	writeProviderConfig: vi.fn(async () => undefined),
	updateApiConfigurationProto: vi.fn(async () => undefined),
	makeUnaryRequest: vi.fn(async () => ({
		recommended: [
			{
				id: "hopline-next",
				name: "Hopline Next",
				description: "Next Hopline model",
				tags: ["recommended"],
			},
		],
		free: [],
	})),
	toggleFavoriteModel: vi.fn(async () => undefined),
}))

vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: vi.fn(),
}))

vi.mock("@/hooks/useDynamicProviderSelection", () => ({
	useDynamicProviderSelection: vi.fn(),
}))

vi.mock("@/hooks/useProviderModels", () => ({
	useProviderModels: vi.fn(),
}))

vi.mock("@/hooks/useProviderConfig", () => ({
	useProviderConfig: vi.fn(),
}))

vi.mock("@/services/grpc-client", () => ({
	ModelsServiceClient: {
		makeUnaryRequest: mocks.makeUnaryRequest,
		updateApiConfigurationProto: mocks.updateApiConfigurationProto,
	},
	StateServiceClient: {
		toggleFavoriteModel: mocks.toggleFavoriteModel,
	},
}))

describe("HoplineModelPicker", () => {
	beforeEach(() => {
		vi.clearAllMocks()

		vi.mocked(useExtensionState).mockReturnValue({
			apiConfiguration: {
				actModeHoplineModelId: "hopline-default",
				actModeHoplineModelInfo: {
					name: "Hopline Default",
					supportsPromptCache: true,
				},
			},
			favoritedModelIds: [],
			planActSeparateModelsSetting: true,
		} as ReturnType<typeof useExtensionState>)

		vi.mocked(useProviderModels).mockReturnValue({
			models: {
				"hopline-default": { name: "Hopline Default", supportsPromptCache: true },
				"hopline-next": {
					name: "Hopline Next",
					supportsPromptCache: true,
					contextWindow: 128_000,
				},
			},
			defaultModelId: "hopline-default",
			isLoading: false,
			isStale: false,
			error: undefined,
			refresh: vi.fn(),
			fingerprint: "fingerprint",
		})

		vi.mocked(useProviderConfig).mockReturnValue({
			config: undefined,
			write: mocks.writeProviderConfig,
			commitSelection: mocks.commitSelection,
		})

		vi.mocked(useDynamicProviderSelection).mockReturnValue({
			selectedModelId: "hopline-default",
			selectedModelInfo: { name: "Hopline Default", supportsPromptCache: true },
			hideUsageCost: false,
		})
	})

	it("commits Hopline model selections through provider config so providers.json is updated", async () => {
		render(<HoplineModelPicker currentMode="act" />)

		// Featured cards render the display name from the RPC, but selection
		// still commits the underlying model id.
		fireEvent.click(await screen.findByText("Hopline Next"))

		await waitFor(() => expect(mocks.commitSelection).toHaveBeenCalledTimes(1))
		expect(mocks.commitSelection).toHaveBeenCalledWith("act", {
			providerId: "cline",
			modelId: "hopline-next",
		})
	})

	it("edits the cloud selection without touching the Plan/Act model", async () => {
		const onChange = vi.fn()
		render(
			<HoplineModelPicker
				cloudSelection={{ modelId: "hopline-default", onChange, includeClinePass: true }}
				currentMode="act"
			/>,
		)

		fireEvent.click(await screen.findByText("Hopline Next"))

		expect(onChange).toHaveBeenCalledWith("hopline-next")
		expect(mocks.commitSelection).not.toHaveBeenCalled()
		expect(mocks.updateApiConfigurationProto).not.toHaveBeenCalled()
	})

	it("offers the cloud catalogs as Usage-Billing, ClinePass and HoplineFree tabs", async () => {
		mocks.makeUnaryRequest.mockResolvedValueOnce({
			recommended: [{ id: "hopline-next", name: "Hopline Next", description: "", tags: [] }],
			free: [{ id: "local-free", name: "Local Free", description: "", tags: [] }],
			hoplinePass: [{ id: "cline-pass/glm-5.3", name: "GLM 5.3", description: "", tags: [] }],
			hoplineCloud: [{ id: "hopline-cloud/deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", description: "", tags: [] }],
		})
		const onChange = vi.fn()
		const { rerender } = render(
			<HoplineModelPicker
				cloudSelection={{
					modelId: "cline-pass/glm-5.3",
					onChange,
					includeClinePass: true,
					hoplinePassNotice: <p>Subscribe to ClinePass</p>,
				}}
				currentMode="act"
			/>,
		)

		// Opens on the tab holding the selected model.
		expect(await screen.findByText("GLM 5.3")).toBeInTheDocument()
		expect(screen.getByText("Usage-Billing")).toBeInTheDocument()
		expect(screen.queryByText("Free")).not.toBeInTheDocument()
		expect(screen.getByText("Subscribe to ClinePass")).toBeInTheDocument()

		fireEvent.click(screen.getByText("HoplineFree"))
		expect(screen.queryByText("Subscribe to ClinePass")).not.toBeInTheDocument()
		fireEvent.click(screen.getByText("DeepSeek V4.1 Flash"))
		expect(onChange).toHaveBeenCalledWith("hopline-cloud/deepseek-v4.1-flash")

		// Organization accounts don't get ClinePass.
		rerender(
			<HoplineModelPicker
				cloudSelection={{ modelId: "hopline-next", onChange, includeClinePass: false }}
				currentMode="act"
			/>,
		)
		expect(screen.queryByText("ClinePass")).not.toBeInTheDocument()
	})

	it("searches the ClinePass and HoplineFree lists in cloud mode, which the local Hopline catalog lacks", async () => {
		mocks.makeUnaryRequest.mockResolvedValueOnce({
			recommended: [{ id: "hopline-next", name: "Hopline Next", description: "", tags: [] }],
			free: [],
			hoplinePass: [{ id: "cline-pass/glm-5.3", name: "GLM 5.3", description: "", tags: [] }],
			hoplineCloud: [{ id: "hopline-cloud/deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", description: "", tags: [] }],
		})
		const onChange = vi.fn()
		render(
			<HoplineModelPicker
				cloudSelection={{ modelId: "hopline-next", onChange, includeClinePass: true }}
				currentMode="act"
			/>,
		)
		await screen.findByText("Hopline Next")

		// The search field is a toolkit web component with no value setter in jsdom;
		// give it a writable one before firing input.
		const search = screen.getByRole("combobox") as HTMLInputElement
		fireEvent.focus(search)
		let typed = ""
		Object.defineProperty(search, "value", {
			configurable: true,
			get: () => typed,
			set: (value: string) => {
				typed = value
			},
		})
		fireEvent.input(search, { target: { value: "deepseek" } })

		const option = await screen.findByRole("option")
		expect(option).toHaveTextContent("hopline-cloud/deepseek-v4.1-flash")
		fireEvent.click(option)
		expect(onChange).toHaveBeenCalledWith("hopline-cloud/deepseek-v4.1-flash")
	})

	it("renders RPC-provided display names on featured cards, falling back to ids", async () => {
		// Names arrive display-ready: the extension host resolves them against
		// the model catalog in fetchHoplineRecommendedModels.
		mocks.makeUnaryRequest.mockResolvedValueOnce({
			recommended: [{ id: "anthropic/claude-opus-5", name: "Claude Opus 5", description: "Frontier model", tags: ["NEW"] }],
			free: [
				{ id: "deepseek/deepseek-v4-flash", name: "DeepSeek V4 Flash", description: "Fast and efficient", tags: [] },
				{ id: "unknown/mystery-model", name: "", description: "No display name", tags: [] },
			],
		})

		render(<HoplineModelPicker currentMode="act" />)

		expect(await screen.findByText("Claude Opus 5")).toBeInTheDocument()

		fireEvent.click(screen.getByText("Free"))

		expect(await screen.findByText("DeepSeek V4 Flash")).toBeInTheDocument()
		// A missing display name degrades to the raw id
		expect(screen.getByText("unknown/mystery-model")).toBeInTheDocument()
	})

	it("hydrates the selected Hopline model from provider config when legacy settings are empty", () => {
		vi.mocked(useExtensionState).mockReturnValue({
			apiConfiguration: {},
			favoritedModelIds: [],
			planActSeparateModelsSetting: true,
		} as ReturnType<typeof useExtensionState>)
		vi.mocked(useProviderConfig).mockReturnValue({
			config: {
				providerId: "cline",
				actSelection: {
					providerId: "cline",
					modelId: "hopline-next",
					modelInfo: toProtobufModelInfo({
						name: "Hopline Next",
						supportsPromptCache: true,
						contextWindow: 128_000,
					}),
				},
			},
			write: mocks.writeProviderConfig,
			commitSelection: mocks.commitSelection,
		})

		render(<HoplineModelPicker currentMode="act" />)

		expect(screen.getByRole("combobox")).toHaveValue("hopline-next")
	})

	it("uses live catalog reasoning support when the saved Hopline model snapshot is stale", () => {
		vi.mocked(useExtensionState).mockReturnValue({
			apiConfiguration: {
				actModeHoplineModelId: "glm-5.2",
				actModeHoplineModelInfo: {
					name: "GLM 5.2",
					supportsPromptCache: true,
				},
			},
			favoritedModelIds: [],
			planActSeparateModelsSetting: true,
		} as ReturnType<typeof useExtensionState>)
		vi.mocked(useProviderModels).mockReturnValue({
			models: {
				"glm-5.2": {
					name: "GLM 5.2",
					supportsPromptCache: true,
					contextWindow: 1_048_576,
					supportsReasoning: true,
				},
			},
			defaultModelId: "glm-5.2",
			isLoading: false,
			isStale: false,
			error: undefined,
			refresh: vi.fn(),
			fingerprint: "fingerprint",
		})
		vi.mocked(useProviderConfig).mockReturnValue({
			config: {
				providerId: "cline",
				actSelection: {
					providerId: "cline",
					modelId: "glm-5.2",
					modelInfo: toProtobufModelInfo({
						name: "GLM 5.2",
						supportsPromptCache: true,
					}),
				},
			},
			write: mocks.writeProviderConfig,
			commitSelection: mocks.commitSelection,
		})
		vi.mocked(useDynamicProviderSelection).mockReturnValue({
			selectedModelId: "glm-5.2",
			selectedModelInfo: { name: "GLM 5.2", supportsPromptCache: true },
			hideUsageCost: false,
		})

		render(<HoplineModelPicker currentMode="act" />)

		expect(screen.getByText("Reasoning Effort")).toBeInTheDocument()
	})
})
