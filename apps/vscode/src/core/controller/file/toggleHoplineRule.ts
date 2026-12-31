import {
	type RuleFrontmatterWriteResult,
	resolveRuleWriteRoots,
	setRuleDisabledInFrontmatter,
} from "@core/context/instructions/user-instructions/hopline-rules"
import { getWorkspaceBasename } from "@core/workspace"
import type { ToggleHoplineRuleRequest } from "@shared/proto/hopline/file"
import { RuleScope, ToggleHoplineRules } from "@shared/proto/hopline/file"
import { telemetryService } from "@/services/telemetry"
import { Logger } from "@/shared/services/Logger"
import type { Controller } from "../index"

/**
 * Toggles a Hopline rule (enable or disable)
 * @param controller The controller instance
 * @param request The toggle request
 * @returns The updated Hopline rule toggles
 */
export async function toggleHoplineRule(controller: Controller, request: ToggleHoplineRuleRequest): Promise<ToggleHoplineRules> {
	const { scope, rulePath, enabled } = request

	if (!rulePath || typeof enabled !== "boolean" || scope === undefined) {
		Logger.error("toggleHoplineRule: Missing or invalid parameters", {
			rulePath,
			scope,
			enabled: typeof enabled === "boolean" ? enabled : `Invalid: ${typeof enabled}`,
		})
		throw new Error("Missing or invalid parameters for toggleHoplineRule")
	}

	// Handle the three different scopes
	switch (scope) {
		case RuleScope.GLOBAL: {
			const toggles = controller.stateManager.getGlobalSettingsKey("globalHoplineRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setGlobalState("globalHoplineRulesToggles", toggles)
			break
		}
		case RuleScope.LOCAL: {
			const toggles = controller.stateManager.getWorkspaceStateKey("localHoplineRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setWorkspaceState("localHoplineRulesToggles", toggles)
			break
		}
		case RuleScope.REMOTE: {
			const toggles = controller.stateManager.getGlobalStateKey("remoteRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setGlobalState("remoteRulesToggles", toggles)
			break
		}
		default:
			throw new Error(`Invalid scope: ${scope}`)
	}

	// The SDK rule loader reads the document's `disabled` frontmatter flag, not
	// the extension's toggle state, so file-backed global and workspace rules
	// are written as well. The write is confined to rule documents directly
	// inside the scope's rule roots; anything else keeps only the state toggle.
	// If a rule file cannot be written, the state toggle is reverted so the
	// panel keeps showing what the SDK will actually load.
	if (scope !== RuleScope.REMOTE) {
		let result: RuleFrontmatterWriteResult = "failed"
		try {
			const allowedRoots = await resolveRuleWriteRoots(scope === RuleScope.GLOBAL ? "global" : "local")
			result = await setRuleDisabledInFrontmatter(rulePath, enabled, allowedRoots)
		} catch (error) {
			Logger.warn(`toggleHoplineRule: could not persist frontmatter for ${rulePath}`, error)
		}
		if (result === "failed") {
			Logger.warn(`toggleHoplineRule: reverting toggle for ${rulePath}; the rule file could not be updated`)
			if (scope === RuleScope.GLOBAL) {
				const toggles = controller.stateManager.getGlobalSettingsKey("globalHoplineRulesToggles")
				toggles[rulePath] = !enabled
				controller.stateManager.setGlobalState("globalHoplineRulesToggles", toggles)
			} else {
				const toggles = controller.stateManager.getWorkspaceStateKey("localHoplineRulesToggles")
				toggles[rulePath] = !enabled
				controller.stateManager.setWorkspaceState("localHoplineRulesToggles", toggles)
			}
		}
	}

	// Track rule toggle telemetry with current task context
	if (controller.task?.ulid) {
		// Extract just the filename for privacy (no full paths)
		const ruleFileName = getWorkspaceBasename(rulePath, "Controller.toggleHoplineRule")
		const isGlobal = scope === RuleScope.GLOBAL
		telemetryService.captureHoplineRuleToggled(controller.task.ulid, ruleFileName, enabled, isGlobal)
	}

	// Get the current state to return in the response
	const globalToggles = controller.stateManager.getGlobalSettingsKey("globalHoplineRulesToggles")
	const localToggles = controller.stateManager.getWorkspaceStateKey("localHoplineRulesToggles")
	const remoteToggles = controller.stateManager.getGlobalStateKey("remoteRulesToggles")

	return ToggleHoplineRules.create({
		globalHoplineRulesToggles: { toggles: globalToggles },
		localHoplineRulesToggles: { toggles: localToggles },
		remoteRulesToggles: { toggles: remoteToggles },
	})
}
