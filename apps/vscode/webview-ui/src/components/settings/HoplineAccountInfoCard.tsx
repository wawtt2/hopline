import { StringRequest } from "@shared/proto/hopline/common"
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react"
import { useEffect, useState } from "react"
import { HoplineAuthStatus } from "@/components/account/HoplineAuthStatus"
import { useHoplineAuth, useHoplineSignIn } from "@/context/HoplineAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useHoplineProviderCapabilities } from "@/hooks/useHoplineProviderCapabilities"
import { UiServiceClient } from "@/services/grpc-client"

export const HoplineAccountInfoCard = ({ usageLink }: { usageLink?: string }) => {
	const { hoplineUser } = useHoplineAuth()
	const { navigateToAccount } = useExtensionState()
	const { canSignUp } = useHoplineProviderCapabilities()
	const { isLoginLoading, authStatusMessage, handleSignIn } = useHoplineSignIn()
	const [didStartLogin, setDidStartLogin] = useState(false)

	const user = hoplineUser || undefined

	const handleLogin = () => {
		setDidStartLogin(true)
		handleSignIn()
	}

	useEffect(() => {
		if (didStartLogin && user) {
			navigateToAccount()
		}
	}, [didStartLogin, navigateToAccount, user])

	const handleShowAccount = () => {
		if (!usageLink) {
			return navigateToAccount()
		}

		UiServiceClient.openUrl(StringRequest.create({ value: usageLink })).catch((err) => {
			console.error("Failed to open usage link:", err)
		})
	}

	return (
		<div className="max-w-[600px]">
			{user ? (
				<VSCodeButton appearance="secondary" onClick={handleShowAccount}>
					View Billing & Usage
				</VSCodeButton>
			) : (
				<div className="flex flex-col gap-3">
					<VSCodeButton className="mt-0" disabled={isLoginLoading} onClick={handleLogin}>
						{canSignUp ? "Sign Up with Hopline" : "Sign in to Hopline"}
						{isLoginLoading && (
							<span className="ml-1 animate-spin">
								<span className="codicon codicon-refresh" />
							</span>
						)}
					</VSCodeButton>
					<HoplineAuthStatus message={authStatusMessage} />
				</div>
			)}
		</div>
	)
}
