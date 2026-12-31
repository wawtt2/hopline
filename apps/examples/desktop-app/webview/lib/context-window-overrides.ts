/**
 * Manual context-window overrides, keyed by provider then model id.
 *
 * Only used when neither the provider catalog nor a live endpoint reports a
 * window for the selected model (e.g. a llama.cpp server whose `/v1/models`
 * returns bare ids). Server/catalog-reported windows always win and are never
 * overridden here; the UI disables editing while an authoritative value
 * exists. Persisted in localStorage so the value survives restarts.
 */
export type ContextWindowOverrides = Record<string, Record<string, number>>;

/**
 * Common context windows offered by the manual-entry combo. Custom values
 * stay available: the combo is free-text and parses K/M suffixes (see
 * {@link parseManualContextWindowInput}).
 */
export const MANUAL_CONTEXT_WINDOW_PRESETS: readonly {
	value: number;
	label: string;
}[] = [
	{ value: 8_000, label: "8K" },
	{ value: 16_000, label: "16K" },
	{ value: 32_000, label: "32K" },
	{ value: 64_000, label: "64K" },
	{ value: 128_000, label: "128K" },
	{ value: 200_000, label: "200K" },
	{ value: 256_000, label: "256K" },
	{ value: 512_000, label: "512K" },
	{ value: 1_000_000, label: "1M" },
];

/**
 * Parses a manual context-window entry. Bare numbers are in K units
 * (`"128"` → 128000), and an explicit `K`/`k` or `M`/`m` suffix multiplies
 * by 1,000 or 1,000,000 (`"128K"`, `"1.5M"`). Commas and spaces are ignored.
 * Returns `undefined` for empty or invalid input (including zero/negative).
 */
export function parseManualContextWindowInput(raw: string): number | undefined {
	const normalized = raw.trim().replace(/[\s,]/g, "");
	if (!normalized) return undefined;
	const match = /^(\d+(?:\.\d+)?)([kKmM])?$/.exec(normalized);
	if (!match) return undefined;
	const amount = Number(match[1]);
	if (!Number.isFinite(amount) || amount <= 0) return undefined;
	const multiplier = match[2]?.toLowerCase() === "m" ? 1_000_000 : 1_000;
	const value = Math.floor(amount * multiplier);
	return value > 0 ? value : undefined;
}

/**
 * Formats a stored token count back into combo text: `M` at or above one
 * million, otherwise `K` (`128000` → `"128K"`, `32768` → `"32.768K"`).
 * Round-trips through {@link parseManualContextWindowInput}.
 */
export function formatManualContextWindowInput(value: number): string {
	if (!Number.isFinite(value) || value <= 0) return "";
	if (value >= 1_000_000) {
		return `${trimDecimal(value / 1_000_000)}M`;
	}
	return `${trimDecimal(value / 1_000)}K`;
}

function trimDecimal(value: number): string {
	return String(Math.round(value * 1000) / 1000);
}

export const CONTEXT_WINDOW_OVERRIDES_STORAGE_KEY =
	"hopline.contextWindowOverrides.v1";

export function readContextWindowOverrides(
	storage: Pick<Storage, "getItem"> | undefined,
): ContextWindowOverrides {
	if (!storage) return {};
	try {
		const parsed: unknown = JSON.parse(
			storage.getItem(CONTEXT_WINDOW_OVERRIDES_STORAGE_KEY) ?? "null",
		);
		if (!parsed || typeof parsed !== "object") return {};
		const result: ContextWindowOverrides = {};
		for (const [provider, models] of Object.entries(parsed)) {
			if (!provider || !models || typeof models !== "object") continue;
			const entries: Record<string, number> = {};
			for (const [model, value] of Object.entries(models)) {
				if (
					model &&
					typeof value === "number" &&
					Number.isFinite(value) &&
					value > 0
				) {
					entries[model] = Math.floor(value);
				}
			}
			if (Object.keys(entries).length > 0) result[provider] = entries;
		}
		return result;
	} catch {
		return {};
	}
}

export function writeContextWindowOverrides(
	storage: Pick<Storage, "setItem"> | undefined,
	overrides: ContextWindowOverrides,
): void {
	if (!storage) return;
	try {
		storage.setItem(
			CONTEXT_WINDOW_OVERRIDES_STORAGE_KEY,
			JSON.stringify(overrides),
		);
	} catch {
		// Storage full or unavailable; the in-memory value still applies.
	}
}

/** Returns a new map with one provider/model entry set (or removed when undefined). */
export function setContextWindowOverride(
	overrides: ContextWindowOverrides,
	provider: string,
	model: string,
	value: number | undefined,
): ContextWindowOverrides {
	const next: ContextWindowOverrides = {
		...overrides,
		...(provider in overrides
			? { [provider]: { ...overrides[provider] } }
			: {}),
	};
	if (!value) {
		if (next[provider]) {
			delete next[provider][model];
			if (Object.keys(next[provider]).length === 0) delete next[provider];
		}
		return next;
	}
	next[provider] = { ...next[provider], [model]: Math.floor(value) };
	return next;
}
