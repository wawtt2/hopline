import { describe, expect, it } from "vitest";
import { isSameRepoStatus, parseGitHubRepoFullName } from "./repo-status";

describe("isSameRepoStatus", () => {
	it("treats identical statuses as equal", () => {
		expect(
			isSameRepoStatus(
				{ branch: "main", diffStats: { files: 1, additions: 2, deletions: 3 } },
				{ branch: "main", diffStats: { files: 1, additions: 2, deletions: 3 } },
			),
		).toBe(true);
		expect(
			isSameRepoStatus(
				{ branch: null, diffStats: null },
				{ branch: null, diffStats: null },
			),
		).toBe(true);
	});

	it("detects branch and diff changes", () => {
		expect(
			isSameRepoStatus(
				{ branch: "main", diffStats: null },
				{ branch: "feature", diffStats: null },
			),
		).toBe(false);
		expect(
			isSameRepoStatus(
				{ branch: "main", diffStats: null },
				{ branch: "main", diffStats: { files: 1, additions: 0, deletions: 0 } },
			),
		).toBe(false);
		expect(
			isSameRepoStatus(
				{ branch: "main", diffStats: { files: 1, additions: 2, deletions: 3 } },
				{ branch: "main", diffStats: { files: 1, additions: 2, deletions: 4 } },
			),
		).toBe(false);
	});
});

describe("parseGitHubRepoFullName", () => {
	it.each([
		["https://github.com/wawtt2/hopline.git", "hopline/hopline"],
		["https://github.com/Hopline/Hopline", "hopline/hopline"],
		["git@github.com:hopline/hopline.git", "hopline/hopline"],
		["ssh://git@github.com/wawtt2/hopline-docs/", "hopline/hopline-docs"],
		["https://x-access-token:secret@github.com/wawtt2/hopline.git", "hopline/hopline"],
	])("reads %s", (remote, expected) => {
		expect(parseGitHubRepoFullName(remote)).toBe(expected);
	});

	it.each([
		undefined,
		"",
		"https://gitlab.com/hopline/hopline.git",
	])("ignores %s", (remote) => {
		expect(parseGitHubRepoFullName(remote)).toBeUndefined();
	});
});
