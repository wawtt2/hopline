import { BannerActionType, type BannerCardData } from "@shared/hopline/banner"
import { describe, expect, it } from "vitest"
import { pushesHoplineProvider } from "../WelcomeSection"

const banner = (overrides: Partial<BannerCardData> = {}): BannerCardData => ({
	id: "b",
	title: "t",
	description: "d",
	...overrides,
})

describe("pushesHoplineProvider", () => {
	it("keeps banners that only target signed-in users", () => {
		expect(pushesHoplineProvider(banner({ isHoplineUserOnly: true }))).toBe(false)
	})

	it("keeps banners that open settings for another provider", () => {
		expect(
			pushesHoplineProvider(banner({ actions: [{ title: "x", action: BannerActionType.ShowApiSettings, arg: "openai" }] })),
		).toBe(false)
	})

	it.each([
		{ action: BannerActionType.ShowAccount },
		{ action: BannerActionType.SetModel, arg: "anthropic/claude" },
		{ action: BannerActionType.ShowApiSettings, arg: "hopline" },
		{ action: BannerActionType.ShowApiSettings, arg: "cline-pass" },
	])("hides banners that push Hopline ($action $arg)", (action) => {
		expect(pushesHoplineProvider(banner({ actions: [{ title: "x", ...action }] }))).toBe(true)
	})
})
