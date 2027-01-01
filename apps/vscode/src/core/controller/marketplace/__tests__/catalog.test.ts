import { describe, expect, it } from "bun:test"
import catalog from "../catalog.json"

// The vendored catalog is the marketplace's default source (no network
// fetch). Its skill installs must reference the upstream `cline/*` repos:
// `github.com/hopline/skills` 404s, so `npx skills add hopline/skills`
// fails with "Authentication failed". A brand rename must not rewrite
// upstream source identifiers.
describe("vendored marketplace catalog", () => {
	it("does not reference the nonexistent hopline GitHub org or hopline.github.io", () => {
		for (const entry of catalog.entries) {
			const serialized = JSON.stringify(entry)
			expect(serialized).not.toContain("github.com/hopline/")
			expect(serialized).not.toContain("hopline.github.io")
		}
	})

	it("skill installs reference cline/skills and cline/sdk-skill", () => {
		const skillSources = catalog.entries
			.filter((entry) => entry.type === "skill")
			.flatMap((entry) => entry.install?.args ?? [])
		expect(skillSources.some((arg) => arg === "cline/skills")).toBe(true)
		expect(skillSources.some((arg) => arg === "cline/sdk-skill")).toBe(true)
	})
})
