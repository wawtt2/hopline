import type {
	HoplineRecommendedModel,
	HoplineRecommendedModelsData,
} from "@hopline/core";

export type HoplineModelPickerTier = "recommended" | "subscribed" | "free";

export interface HoplineModelPickerItem {
	kind: "model";
	model: HoplineRecommendedModel;
	tier: HoplineModelPickerTier;
}

export interface HoplineModelPickerBrowse {
	kind: "browse";
}

export type HoplineModelPickerEntry =
	| HoplineModelPickerItem
	| HoplineModelPickerBrowse;

export const HOPLINE_MODEL_PICKER_TIER_LABELS: Record<
	HoplineModelPickerTier,
	string
> = {
	recommended: "Recommended",
	subscribed: "Subscribed",
	free: "Free",
};

// Featured entries for the sectioned picker, keyed by provider: hopline gets
// Recommended/Free with a browse-all escape into the full catalog; cline-pass
// gets Subscribed/Free (see buildClinePassModelEntries for why no browse-all).
export function buildFeaturedModelEntries(
	providerId: string,
	data: HoplineRecommendedModelsData,
): HoplineModelPickerEntry[] {
	return providerId === "cline-pass"
		? buildClinePassModelEntries(data)
		: buildHoplineModelEntries(data);
}

function buildHoplineModelEntries(
	data: HoplineRecommendedModelsData,
): HoplineModelPickerEntry[] {
	const entries: HoplineModelPickerEntry[] = [];
	for (const m of data.recommended) {
		entries.push({ kind: "model", model: m, tier: "recommended" });
	}
	for (const m of data.free) {
		entries.push({ kind: "model", model: m, tier: "free" });
	}
	entries.push({ kind: "browse" });
	return entries;
}

// Shown under the Free section header when picking a model for ClinePass
export const CLINE_PASS_FREE_SECTION_DESCRIPTION =
	"Try with limited usage, separate from ClinePass quota.";

// ClinePass shows the subscription's models plus the Hopline free models — both
// providers hit the same Hopline API, so free models are selectable in place
// (they ride usage billing at $0 instead of the subscription quota).
// No "browse all" entry when the hoplinePass bucket is populated: unlike hopline,
// the ClinePass catalog contains exactly these two buckets, so the sections
// already list every selectable model. An empty hoplinePass bucket means the
// fetch fell back to the bundled list (which has no pass models) — without an
// escape into the full catalog a subscriber could only pick free models, so
// browse-all comes back in that degraded mode.
function buildClinePassModelEntries(
	data: HoplineRecommendedModelsData,
): HoplineModelPickerEntry[] {
	const entries: HoplineModelPickerEntry[] = [];
	for (const m of data.hoplinePass) {
		entries.push({ kind: "model", model: m, tier: "subscribed" });
	}
	for (const m of data.free) {
		entries.push({ kind: "model", model: m, tier: "free" });
	}
	if (data.hoplinePass.length === 0) {
		entries.push({ kind: "browse" });
	}
	return entries;
}

// The quota explainer only makes sense in the ClinePass picker, which is the
// only picker that has a "subscribed" section
export function freeTierDescriptionFor(
	entries: HoplineModelPickerEntry[],
): string | undefined {
	const isClinePassPicker = entries.some(
		(entry) => entry.kind === "model" && entry.tier === "subscribed",
	);
	return isClinePassPicker ? CLINE_PASS_FREE_SECTION_DESCRIPTION : undefined;
}
