import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./webview", import.meta.url)),
		},
	},
	test: {
		environment: "node",
		// Shared jsdom polyfills (in-memory Web Storage, ResizeObserver, …);
		// see vitest.setup.ts. Node-environment files are unaffected.
		setupFiles: ["./vitest.setup.ts"],
		// First test in a file pays the @hopline/core → llms module-graph import
		// cost, which sits near the 5s default under CI contention.
		testTimeout: 20_000,
	},
});
