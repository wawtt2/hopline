import { describe, expect, it } from "vitest";
import {
	assertHoplineProviderAvailable,
	HoplineProviderRemovedError,
} from "./hopline-provider-stage";

describe("assertHoplineProviderAvailable", () => {
	it.each(["cline", "cline-pass"])("blocks %s only when removed", (id) => {
		for (const stage of ["paused", "warning"] as const) {
			expect(() => assertHoplineProviderAvailable({ stage }, id)).not.toThrow();
		}
		expect(() => assertHoplineProviderAvailable(undefined, id)).not.toThrow();
		expect(() =>
			assertHoplineProviderAvailable({ stage: "removed" }, id),
		).toThrow(HoplineProviderRemovedError);
	});

	it.each(["anthropic", "openrouter", undefined])("allows %s", (id) => {
		expect(() =>
			assertHoplineProviderAvailable({ stage: "removed" }, id),
		).not.toThrow();
	});
});
