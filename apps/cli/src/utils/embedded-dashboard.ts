declare const __HOPLINE_DASHBOARD_RUNTIME_DIR__: string | undefined;

export function resolveEmbeddedDashboard(): string | undefined {
	return typeof __HOPLINE_DASHBOARD_RUNTIME_DIR__ === "undefined"
		? undefined
		: __HOPLINE_DASHBOARD_RUNTIME_DIR__;
}
