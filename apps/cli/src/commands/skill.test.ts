import { SKILLS_CLI_PACKAGE } from "@hopline/core";
import { describe, expect, it } from "vitest";
import { buildSkillsArgs } from "./skill";

describe("buildSkillsArgs", () => {
	it("runs the skills package through npx with -y", () => {
		expect(buildSkillsArgs(["list"])).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"list",
		]);
	});

	it("injects --agent hopline for install-style subcommands", () => {
		expect(buildSkillsArgs(["install", "owner/repo"])).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"add",
			"owner/repo",
			"--agent",
			"hopline",
		]);
		expect(buildSkillsArgs(["add", "owner/repo"])).toContain("hopline");
		expect(buildSkillsArgs(["i", "owner/repo"])).toContain("hopline");
		expect(buildSkillsArgs(["update", "owner/repo"])).toContain("hopline");
	});

	it("aliases uninstall to the skills remove subcommand", () => {
		expect(buildSkillsArgs(["uninstall", "my-skill"])).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"remove",
			"my-skill",
			"--agent",
			"hopline",
		]);
	});

	it("does not inject when the user already targeted an agent", () => {
		expect(
			buildSkillsArgs(["install", "owner/repo", "--agent", "cursor"]),
		).not.toContain("hopline");
		expect(
			buildSkillsArgs(["install", "owner/repo", "-a", "cursor"]),
		).not.toContain("hopline");
		expect(
			buildSkillsArgs(["install", "owner/repo", "--agent=cursor"]),
		).not.toContain("hopline");
	});

	it("aliases install and uninstall when agent options come before the subcommand", () => {
		expect(
			buildSkillsArgs(["--agent", "cursor", "install", "owner/repo"]),
		).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"--agent",
			"cursor",
			"add",
			"owner/repo",
		]);
		expect(
			buildSkillsArgs(["--agent=cursor", "uninstall", "my-skill"]),
		).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"--agent=cursor",
			"remove",
			"my-skill",
		]);
	});

	it("does not scope non-install subcommands to hopline", () => {
		expect(buildSkillsArgs(["use", "owner/repo"])).not.toContain("--agent");
		expect(buildSkillsArgs(["list"])).not.toContain("--agent");
	});

	it("scopes remove-style subcommands to hopline", () => {
		expect(buildSkillsArgs(["remove"])).toEqual([
			"-y",
			SKILLS_CLI_PACKAGE,
			"remove",
			"--agent",
			"hopline",
		]);
		expect(buildSkillsArgs(["rm", "my-skill"])).toContain("hopline");
		expect(buildSkillsArgs(["r", "my-skill"])).toContain("hopline");
	});

	it("ignores leading flags when detecting the subcommand", () => {
		expect(buildSkillsArgs(["--global", "install", "owner/repo"])).toContain(
			"hopline",
		);
	});

	it("forwards an empty arg list unchanged", () => {
		expect(buildSkillsArgs([])).toEqual(["-y", SKILLS_CLI_PACKAGE]);
	});
});
