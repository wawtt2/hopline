// Shared between the sidecar (which produces this result) and the webview
// (which consumes it), like the desktop transport types.

/**
 * Typed result the `hopline_account` sidecar command returns when no Hopline
 * account credentials exist. Being signed out is an expected state, so it
 * travels as a structured response instead of a thrown error: it must not be
 * reported to error telemetry or rendered as a raw error string.
 */
export const HOPLINE_ACCOUNT_NOT_AUTHENTICATED_CODE =
	"ACCOUNT_NOT_AUTHENTICATED" as const;

export type HoplineAccountNotAuthenticatedResult = {
	signedIn: false;
	code: typeof HOPLINE_ACCOUNT_NOT_AUTHENTICATED_CODE;
};

export const HOPLINE_ACCOUNT_NOT_AUTHENTICATED_RESULT: HoplineAccountNotAuthenticatedResult =
	{
		signedIn: false,
		code: HOPLINE_ACCOUNT_NOT_AUTHENTICATED_CODE,
	};

export function isHoplineAccountNotAuthenticatedResult(
	value: unknown,
): value is HoplineAccountNotAuthenticatedResult {
	return (
		typeof value === "object" &&
		value !== null &&
		(value as HoplineAccountNotAuthenticatedResult).code ===
			HOPLINE_ACCOUNT_NOT_AUTHENTICATED_CODE &&
		(value as HoplineAccountNotAuthenticatedResult).signedIn === false
	);
}
