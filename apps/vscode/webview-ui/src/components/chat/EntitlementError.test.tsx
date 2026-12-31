import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import EntitlementError from "./EntitlementError"

const mockAuth: { hoplineUser: { appBaseUrl?: string } | null } = {
	hoplineUser: null,
}

const mockCapabilities = { canPurchase: true }

vi.mock("@/context/HoplineAuthContext", () => ({
	useHoplineAuth: () => mockAuth,
}))

const navigateToSettings = vi.hoisted(() => vi.fn())
vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: () => ({ navigateToSettings }),
}))

vi.mock("@/hooks/useHoplineProviderCapabilities", () => ({
	useHoplineProviderCapabilities: () => mockCapabilities,
}))

const getSubscribeHref = () => screen.getByRole("link", { name: /get clinepass/i }).getAttribute("href")
const querySubscribeLink = () => screen.queryByRole("link", { name: /get clinepass/i })

describe("EntitlementError", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockAuth.hoplineUser = null
		mockCapabilities.canPurchase = true
	})

	it("offers no subscription once purchases stop", () => {
		mockCapabilities.canPurchase = false
		mockAuth.hoplineUser = { appBaseUrl: "https://app.cline.bot" }
		const detail = "No access to ClinePass subscription models yet. Subscribe to ClinePass: https://app.cline.bot/x"
		render(<EntitlementError message={detail} />)
		expect(querySubscribeLink()).toBeNull()
		expect(screen.queryByText(detail)).toBeNull()
		expect(screen.queryByText(/subscribe to clinepass/i)).toBeNull()
		expect(
			screen.getByText("ClinePass is no longer accepting new subscribers. Choose another provider to continue."),
		).toBeInTheDocument()
		fireEvent.click(screen.getByText("Open settings"))
		expect(navigateToSettings).toHaveBeenCalledWith("api-config")
		expect(screen.getByText("Retry Request")).toBeInTheDocument()
	})

	it("shows friendly copy with the backend detail as muted support text", () => {
		render(<EntitlementError message="Error 403: the user is not subscribed to required model plan" />)
		expect(screen.getByText("This model requires a ClinePass subscription.")).toBeInTheDocument()
		expect(screen.getByText("Error 403: the user is not subscribed to required model plan")).toBeInTheDocument()
		expect(screen.queryByText("Open settings")).not.toBeInTheDocument()
	})

	it("omits the subscribe link when no usable app base URL is available", () => {
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()

		mockAuth.hoplineUser = {}
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()

		mockAuth.hoplineUser = { appBaseUrl: "not a valid url" }
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()
	})

	it("builds the subscribe link from the authenticated user's app base URL", () => {
		mockAuth.hoplineUser = { appBaseUrl: "https://staging-app.cline.bot" }
		const { unmount } = render(<EntitlementError />)
		expect(getSubscribeHref()).toBe("https://staging-app.cline.bot/dashboard/subscription?personal=true")
		unmount()

		mockAuth.hoplineUser = {
			appBaseUrl: "https://proxy.enterprise.com/hopline/app",
		}
		render(<EntitlementError />)
		expect(getSubscribeHref()).toBe("https://proxy.enterprise.com/hopline/app/dashboard/subscription?personal=true")
	})

	it("uses the shared recovery handler when Retry Request is clicked", () => {
		const retryFailedRequest = vi.fn().mockResolvedValue(true)
		render(<EntitlementError retryFailedRequest={retryFailedRequest} />)
		// VSCodeButton has no ARIA role in jsdom; click by label text instead.
		fireEvent.click(screen.getByText("Retry Request"))
		expect(retryFailedRequest).toHaveBeenCalledTimes(1)
	})
})
