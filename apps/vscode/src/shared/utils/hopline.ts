export function isHoplineManagedProvider(provider: string | undefined) {
	return provider === "hopline" || provider === "cline" || provider === "cline-pass"
}
