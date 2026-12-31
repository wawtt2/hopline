import { isWorkspaceTrusted, trustWorkspace } from "@hopline/shared/storage";
import { writeErr } from "./output";

/**
 * Checks the allow list before Hopline starts in a folder, since the folder's
 * rules, skills, hooks, and plugins load automatically. In a terminal an
 * untrusted folder is asked about; with nobody there to answer it is refused.
 * `HOPLINE_TRUST_WORKSPACE=1` opts a run in without either. Resolves to false
 * when the run should not continue.
 */
export async function ensureWorkspaceTrusted(
	workspaceRoot: string,
	interactive: boolean,
): Promise<boolean> {
	if (
		process.env.HOPLINE_TRUST_WORKSPACE === "1" ||
		isWorkspaceTrusted(workspaceRoot)
	) {
		return true;
	}
	if (!interactive) {
		writeErr(
			`${workspaceRoot} is not a trusted folder. Run \`hopline\` there in a terminal to trust it, or set HOPLINE_TRUST_WORKSPACE=1.`,
		);
		return false;
	}
	const p = await import("@clack/prompts");
	p.intro(workspaceRoot);
	p.log.message(
		[
			"Hopline automatically loads rules, skills, hooks, and plugins from this",
			"folder, and can read, edit, and run its files. Only continue if you",
			"trust where it came from.",
		].join("\n"),
	);
	const trusted = await p.select({
		message: "Do you trust the files in this folder?",
		options: [
			{ value: true, label: "Yes, I trust this folder" },
			{ value: false, label: "No, exit" },
		],
	});
	if (trusted !== true) {
		return false;
	}
	trustWorkspace(workspaceRoot);
	return true;
}
