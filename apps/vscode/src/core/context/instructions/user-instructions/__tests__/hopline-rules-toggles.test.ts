import { describe, it } from "bun:test"
import { expect } from "chai"
import fs from "fs/promises"
import os from "os"
import path from "path"
import type { Controller } from "@/core/controller"
import { refreshHoplineRulesToggles } from "../hopline-rules"

/**
 * Minimal Controller stub: refreshHoplineRulesToggles only touches the
 * stateManager toggle accessors.
 */
function makeControllerStub(initial: {
	globalHoplineRulesToggles?: Record<string, boolean>
	localHoplineRulesToggles?: Record<string, boolean>
}) {
	const globalState = new Map<string, unknown>([["globalHoplineRulesToggles", initial.globalHoplineRulesToggles ?? {}]])
	const workspaceState = new Map<string, unknown>([["localHoplineRulesToggles", initial.localHoplineRulesToggles ?? {}]])
	const controller = {
		stateManager: {
			getGlobalSettingsKey: (key: string) => globalState.get(key) ?? {},
			getGlobalStateKey: (key: string) => globalState.get(key),
			getWorkspaceStateKey: (key: string) => workspaceState.get(key) ?? {},
			setGlobalState: (key: string, value: unknown) => globalState.set(key, value),
			setWorkspaceState: (key: string, value: unknown) => workspaceState.set(key, value),
		},
	}
	return controller as unknown as Controller
}

describe("refreshHoplineRulesToggles workspace layouts", () => {
	it("discovers rules in both .hoplinerules and .hopline/rules", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "hopline-rules-layouts-"))
		try {
			const legacyDir = path.join(workspace, ".hoplinerules")
			const hoplineRulesDir = path.join(workspace, ".hopline", "rules")
			await fs.mkdir(legacyDir, { recursive: true })
			await fs.mkdir(hoplineRulesDir, { recursive: true })
			await fs.writeFile(path.join(legacyDir, "legacy-rule.md"), "Legacy layout rule")
			await fs.writeFile(path.join(hoplineRulesDir, "new-rule.md"), "New layout rule")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshHoplineRulesToggles(controller, workspace)

			expect(localToggles).to.have.property(path.join(legacyDir, "legacy-rule.md"), true)
			expect(localToggles).to.have.property(path.join(hoplineRulesDir, "new-rule.md"), true)
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("discovers .hopline/rules rules when no .hoplinerules directory exists", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "hopline-rules-newonly-"))
		try {
			const hoplineRulesDir = path.join(workspace, ".hopline", "rules")
			await fs.mkdir(hoplineRulesDir, { recursive: true })
			await fs.writeFile(path.join(hoplineRulesDir, "only-rule.md"), "Only .hopline/rules layout")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshHoplineRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[path.join(hoplineRulesDir, "only-rule.md")]: true,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("preserves disabled toggles per layout and prunes deleted files", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "hopline-rules-toggles-"))
		try {
			const legacyDir = path.join(workspace, ".hoplinerules")
			const hoplineRulesDir = path.join(workspace, ".hopline", "rules")
			await fs.mkdir(legacyDir, { recursive: true })
			await fs.mkdir(hoplineRulesDir, { recursive: true })
			const legacyRule = path.join(legacyDir, "a.md")
			const newRule = path.join(hoplineRulesDir, "b.md")
			// Disabled rules carry `disabled: true`, which is what the SDK loader
			// and the panel read.
			await fs.writeFile(legacyRule, "---\ndisabled: true\n---\nA")
			await fs.writeFile(newRule, "---\ndisabled: true\n---\nB")

			const controller = makeControllerStub({
				localHoplineRulesToggles: {
					[legacyRule]: false,
					[newRule]: false,
					[path.join(hoplineRulesDir, "deleted.md")]: true,
				},
			})
			const { localToggles } = await refreshHoplineRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[legacyRule]: false,
				[newRule]: false,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("still excludes .hoplinerules workflows/hooks/skills sub-directories", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "hopline-rules-excl-"))
		try {
			const legacyDir = path.join(workspace, ".hoplinerules")
			await fs.mkdir(path.join(legacyDir, "workflows"), { recursive: true })
			await fs.mkdir(path.join(legacyDir, "hooks"), { recursive: true })
			await fs.writeFile(path.join(legacyDir, "rule.md"), "Rule")
			await fs.writeFile(path.join(legacyDir, "workflows", "flow.md"), "Workflow")
			await fs.writeFile(path.join(legacyDir, "hooks", "hook.sh"), "#!/bin/sh")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshHoplineRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[path.join(legacyDir, "rule.md")]: true,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})
})
