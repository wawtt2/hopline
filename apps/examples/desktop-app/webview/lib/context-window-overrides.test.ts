import { describe, expect, it } from "vitest";
import {
	CONTEXT_WINDOW_OVERRIDES_STORAGE_KEY,
	formatManualContextWindowInput,
	MANUAL_CONTEXT_WINDOW_PRESETS,
	parseManualContextWindowInput,
	readContextWindowOverrides,
	setContextWindowOverride,
	writeContextWindowOverrides,
} from "./context-window-overrides";

function memoryStorage(initial: Record<string, string> = {}) {
	const store = new Map(Object.entries(initial));
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value);
		},
	};
}

describe("context-window overrides", () => {
	it("round-trips through storage and drops invalid entries", () => {
		const storage = memoryStorage();
		writeContextWindowOverrides(storage, {
			llama: { "qwen2.5": 32768, bad: 0, worse: Number.NaN },
		});
		expect(readContextWindowOverrides(storage)).toEqual({
			llama: { "qwen2.5": 32768 },
		});
	});

	it("tolerates corrupt or missing storage", () => {
		expect(
			readContextWindowOverrides(
				memoryStorage({
					[CONTEXT_WINDOW_OVERRIDES_STORAGE_KEY]: "{nope",
				}),
			),
		).toEqual({});
		expect(readContextWindowOverrides(undefined)).toEqual({});
	});

	it("offers the common presets in ascending order", () => {
		expect(MANUAL_CONTEXT_WINDOW_PRESETS.map((preset) => preset.value)).toEqual(
			[
				8_000, 16_000, 32_000, 64_000, 128_000, 200_000, 256_000, 512_000,
				1_000_000,
			],
		);
		expect(MANUAL_CONTEXT_WINDOW_PRESETS.map((preset) => preset.label)).toEqual(
			["8K", "16K", "32K", "64K", "128K", "200K", "256K", "512K", "1M"],
		);
	});

	it.each([
		// Bare numbers are K units.
		["128", 128_000],
		[" 32 ", 32_000],
		["12.5", 12_500],
		// Explicit suffixes, case-insensitive.
		["128K", 128_000],
		["128k", 128_000],
		["1M", 1_000_000],
		["1.5M", 1_500_000],
		["2m", 2_000_000],
		["32,768", 32_768_000],
	])("parses %j as %i tokens", (raw, expected) => {
		expect(parseManualContextWindowInput(raw)).toBe(expected);
	});

	it.each([
		"",
		"   ",
		"0",
		"0K",
		"-32",
		"abc",
		"128KB",
		"K",
		"1.2.3K",
		"12x",
	])("rejects %j", (raw) => {
		expect(parseManualContextWindowInput(raw)).toBeUndefined();
	});

	it("formats values in K units (M at or above one million) and round-trips", () => {
		expect(formatManualContextWindowInput(8_000)).toBe("8K");
		expect(formatManualContextWindowInput(128_000)).toBe("128K");
		expect(formatManualContextWindowInput(32_768)).toBe("32.768K");
		expect(formatManualContextWindowInput(1_000_000)).toBe("1M");
		expect(formatManualContextWindowInput(1_500_000)).toBe("1.5M");
		for (const preset of MANUAL_CONTEXT_WINDOW_PRESETS) {
			expect(
				parseManualContextWindowInput(
					formatManualContextWindowInput(preset.value),
				),
			).toBe(preset.value);
		}
		expect(formatManualContextWindowInput(0)).toBe("");
	});

	it("sets and clears entries without mutating the input", () => {
		const base = setContextWindowOverride({}, "llama", "qwen2.5", 32768);
		expect(base).toEqual({ llama: { "qwen2.5": 32768 } });
		const cleared = setContextWindowOverride(
			base,
			"llama",
			"qwen2.5",
			undefined,
		);
		expect(cleared).toEqual({});
		expect(base).toEqual({ llama: { "qwen2.5": 32768 } });
	});
});
