export function isHoplineManagedProvider(provider: string | undefined) {
	return provider === "cline" || provider === "cline-pass"
}
