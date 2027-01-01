import type { HoplineMessage } from "@shared/ExtensionMessage"
import { HOPLINE_PROVIDER_REMOVED_GUIDANCE } from "@shared/hopline-provider-stage"
import { memo } from "react"
import { HoplineAuthStatus } from "@/components/account/HoplineAuthStatus"
import CreditLimitError from "@/components/chat/CreditLimitError"
import EntitlementError from "@/components/chat/EntitlementError"
import HoplineFreeModelLimitError from "@/components/chat/HoplineFreeModelLimitError"
import HoplineFreePromotionEndedError from "@/components/chat/HoplineFreePromotionEndedError"
import ClinePassLimitError from "@/components/chat/HoplinePassLimitError"
import OrgClinePassRestrictionError from "@/components/chat/OrgHoplinePassRestrictionError"
import SpendLimitError from "@/components/chat/SpendLimitError"
import { Button } from "@/components/ui/button"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useHoplineAuth, useHoplineSignIn } from "@/context/HoplineAuthContext"
import { HoplineError, HoplineErrorType, MODEL_NOT_FOUND_GUIDANCE } from "../../../../src/services/error/HoplineError"

const _errorColor = "var(--vscode-errorForeground)"

interface ErrorRowProps {
	message: HoplineMessage
	errorType: "error" | "mistake_limit_reached" | "diff_error" | "hoplineignore_error"
	apiRequestFailedMessage?: string
	apiReqStreamingFailedMessage?: string
	retryFailedRequest?: () => Promise<boolean>
}

const ErrorRow = memo((props: ErrorRowProps) => {
	const { message, errorType, apiRequestFailedMessage, apiReqStreamingFailedMessage, retryFailedRequest } = props
	const { hoplineUser } = useHoplineAuth()
	const { navigateToSettings } = useExtensionState()
	const rawApiError = apiRequestFailedMessage || apiReqStreamingFailedMessage

	const { isLoginLoading, authStatusMessage, handleSignIn } = useHoplineSignIn()

	const renderErrorContent = () => {
		switch (errorType) {
			case "error":
			case "mistake_limit_reached":
				// Handle API request errors with special error parsing
				if (rawApiError) {
					// FIXME: HoplineError parsing should not be applied to non-Hopline providers, but it seems we're using hoplineErrorMessage below in the default error display
					const hoplineError = HoplineError.parse(rawApiError)
					const errorMessage = hoplineError?._error?.message || hoplineError?.message || rawApiError
					const requestId = hoplineError?._error?.request_id
					const providerId = hoplineError?.providerId || hoplineError?._error?.providerId
					// Deliberately narrower than the shared isHoplineManagedProvider (which
					// also matches cline-pass): only usage-billing errors get the credit
					// and login prompts below.
					const isHoplineUsageBillingProvider = providerId === "cline"
					const errorCode = hoplineError?._error?.code

					if (hoplineError?.isErrorType(HoplineErrorType.Balance)) {
						const errorDetails = hoplineError._error?.details
						if (isHoplineUsageBillingProvider || errorDetails?.buy_credits_url) {
							return (
								<CreditLimitError
									buyCreditsUrl={errorDetails?.buy_credits_url}
									currentBalance={errorDetails?.current_balance}
									message={errorDetails?.message}
									retryFailedRequest={retryFailedRequest}
									totalPromotions={errorDetails?.total_promotions}
									totalSpent={errorDetails?.total_spent}
								/>
							)
						}
					}

					if (hoplineError?.isErrorType(HoplineErrorType.SpendLimit)) {
						const d = hoplineError._error?.details
						return (
							<SpendLimitError
								budgetPeriod={d?.budget_period}
								limitUsd={d?.limit_usd}
								message={d?.message || errorMessage}
								resetsAt={d?.resets_at}
								spentUsd={d?.spent_usd}
							/>
						)
					}

					if (hoplineError?.isErrorType(HoplineErrorType.Entitlement)) {
						const detailMessage = hoplineError?._error?.details?.message || errorMessage
						return <EntitlementError message={detailMessage} retryFailedRequest={retryFailedRequest} />
					}

					if (hoplineError?.isErrorType(HoplineErrorType.OrgClinePassRestriction)) {
						return <OrgClinePassRestrictionError />
					}

					if (hoplineError?.isErrorType(HoplineErrorType.ClinePassLimit)) {
						const detailMessage = hoplineError?._error?.details?.message || errorMessage
						return <ClinePassLimitError message={detailMessage} />
					}

					if (hoplineError?.isErrorType(HoplineErrorType.HoplineFreeModelLimit)) {
						const detailMessage = hoplineError?._error?.details?.message || errorMessage
						return <HoplineFreeModelLimitError message={detailMessage} />
					}

					// A retired free model answers model-not-found once its promotion
					// ends — dedicated copy plus a route into the model picker,
					// since retrying the deleted model can never succeed.
					if (hoplineError?.isErrorType(HoplineErrorType.HoplineFreePromotionEnded)) {
						return <HoplineFreePromotionEndedError />
					}

					if (hoplineError?.isErrorType(HoplineErrorType.RateLimit)) {
						return (
							<p className="m-0 whitespace-pre-wrap text-error wrap-anywhere">
								{errorMessage}
								{requestId && <div>Request ID: {requestId}</div>}
							</p>
						)
					}

					if (hoplineError?.isErrorType(HoplineErrorType.QuotaExceeded)) {
						const detailMessage = hoplineError?._error?.details?.message || errorMessage
						return <p className="m-0 whitespace-pre-wrap text-error wrap-anywhere">{detailMessage}</p>
					}

					// A 404/405/410 is the server saying the model id or endpoint
					// path does not exist. The host already appends this guidance
					// when it can recognise the message text; add it here only
					// when the status alone carried the verdict.
					const notFoundGuidance =
						hoplineError?.isErrorType(HoplineErrorType.NotFound) && !errorMessage.includes(MODEL_NOT_FOUND_GUIDANCE)
							? `The model or endpoint was not found. ${MODEL_NOT_FOUND_GUIDANCE}`
							: undefined

					if (hoplineError?.isErrorType(HoplineErrorType.Auth) && isHoplineUsageBillingProvider) {
						return !hoplineUser ? (
							// User is using Hopline provider and is not logged in
							<div className="flex flex-col gap-3">
								<div className="flex items-center justify-center rounded border border-neutral-500/30 bg-vscode-editor-background p-6 text-center text-vscode-foreground">
									Whoops looks like you're logged out – click below to sign in
								</div>
								<Button className="w-full" disabled={isLoginLoading} onClick={handleSignIn}>
									Sign in to Hopline
									{isLoginLoading && (
										<span className="ml-1 animate-spin">
											<span className="codicon codicon-refresh" />
										</span>
									)}
								</Button>
								<HoplineAuthStatus message={authStatusMessage} />
							</div>
						) : (
							// Don't show sign in button after the user has logged in, just ask them to retry
							<div className="mt-4">
								<span className="text-description">(Click "Retry" below)</span>
							</div>
						)
					}

					return (
						<p className="m-0 whitespace-pre-wrap text-error wrap-anywhere flex flex-col gap-3">
							{/* Display the well-formatted error extracted from the HoplineError instance */}

							<header>
								{providerId && <span className="uppercase">[{providerId}] </span>}
								{errorCode && <span>{errorCode}</span>}
								{errorMessage}
								{requestId && <div>Request ID: {requestId}</div>}
							</header>

							{notFoundGuidance && <div>{notFoundGuidance}</div>}

							{/* Windows Powershell Issue */}
							{errorMessage?.toLowerCase()?.includes("powershell") && (
								<div>
									It seems like you're having Windows PowerShell issues, please see this{" "}
									<a
										className="underline text-inherit"
										href="https://github.com/wawtt2/hopline/wiki/TroubleShooting-%E2%80%90-%22PowerShell-is-not-recognized-as-an-internal-or-external-command%22">
										troubleshooting guide
									</a>
									.
								</div>
							)}

							{/* Display raw API error if different from parsed error message */}
							{errorMessage !== rawApiError && <div>{rawApiError}</div>}
						</p>
					)
				}

				// A task blocked after the Hopline provider removal: guidance, not a crash.
				if (message.text?.endsWith(HOPLINE_PROVIDER_REMOVED_GUIDANCE)) {
					return (
						<div className="flex flex-col items-start gap-2 rounded-sm bg-quote p-2">
							<p className="m-0 wrap-anywhere">{message.text}</p>
							<Button onClick={() => navigateToSettings("api-config")} size="sm" variant="secondary">
								Open settings
							</Button>
						</div>
					)
				}

				// Regular error message
				return <p className="m-0 mt-0 whitespace-pre-wrap text-error wrap-anywhere">{message.text}</p>

			case "diff_error":
				return (
					<div className="flex flex-col p-2 rounded text-xs opacity-80 bg-quote text-foreground">
						<div>The model used search patterns that don't match anything in the file. Retrying...</div>
					</div>
				)

			case "hoplineignore_error":
				return (
					<div className="flex flex-col p-2 rounded text-xs opacity-80 bg-quote text-foreground">
						<div>
							Hopline tried to access <code>{message.text}</code> which is blocked by the{" "}
							<code>.hoplineignore</code>
							file.
						</div>
					</div>
				)

			default:
				return null
		}
	}

	// For diff_error and hoplineignore_error, we don't show the header separately
	if (errorType === "diff_error" || errorType === "hoplineignore_error") {
		return renderErrorContent()
	}

	// For other error types, show header + content
	return renderErrorContent()
})

export default ErrorRow
