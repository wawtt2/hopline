/**
 * List of email domains that are considered trusted testers for Hopline.
 */
const HOPLINE_TRUSTED_TESTER_DOMAINS = ["fibilabs.tech"]

/**
 * Checks if the given email belongs to a Hopline bot user.
 * E.g. Emails ending with @cline.bot
 */
function isHoplineBotUser(email: string): boolean {
	return email.endsWith("@cline.bot")
}

export function isHoplineInternalTester(email: string): boolean {
	return isHoplineBotUser(email) || HOPLINE_TRUSTED_TESTER_DOMAINS.some((d) => email.endsWith(`@${d}`))
}
