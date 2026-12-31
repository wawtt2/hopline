import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const MARKETPLACE_CATALOG_URL =
	process.env.HOPLINE_MARKETPLACE_CATALOG_URL?.trim();

// Fork decision: the marketplace catalog is vendored at
// `public/marketplace/catalog.json` (a snapshot of the upstream catalog) so
// the app no longer depends on hopline.github.io. Set
// HOPLINE_MARKETPLACE_CATALOG_URL to fetch a remote catalog instead.
const VENDORED_CATALOG_PATH = fileURLToPath(
	new URL("../../../../public/marketplace/catalog.json", import.meta.url),
);

export const dynamic = "force-static";

const EMPTY_MARKETPLACE_CATALOG = {
	version: 1,
	counts: {
		total: 0,
		plugins: 0,
		skills: 0,
		mcps: 0,
	},
	tags: [],
	entries: [],
};

export async function GET() {
	try {
		if (MARKETPLACE_CATALOG_URL) {
			const response = await fetch(MARKETPLACE_CATALOG_URL, {
				headers: { Accept: "application/json" },
			});
			if (!response.ok) {
				return Response.json({
					...EMPTY_MARKETPLACE_CATALOG,
					error:
						`Failed to fetch marketplace catalog: ${response.status} ${response.statusText}`.trim(),
				});
			}
			return Response.json(await response.json());
		}
		return Response.json(
			JSON.parse(await readFile(VENDORED_CATALOG_PATH, "utf8")) as unknown,
		);
	} catch (error) {
		return Response.json({
			...EMPTY_MARKETPLACE_CATALOG,
			error:
				error instanceof Error
					? error.message
					: "Failed to fetch marketplace catalog",
		});
	}
}
