import { join } from "node:path";
import { resolveHoplineDataDir } from "@hopline/core";
import { getCliBuildInfo } from "../utils/common";

/**
 * The CLI log file: `HOPLINE_LOG_PATH` when set, otherwise
 * `<data dir>/logs/<cli name>.log`. The CLI logger writes here by default and
 * `hopline doctor` reads here, so both resolve the path through this function.
 */
export function resolveCliLogPath(): string {
	return (
		process.env.HOPLINE_LOG_PATH?.trim() ||
		join(resolveHoplineDataDir(), "logs", `${getCliBuildInfo().name}.log`)
	);
}
