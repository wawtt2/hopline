import { FeatureFlag } from "@hopline/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
	accountId: "account-1" as string | undefined,
	getAllFlagsAndPayloads: vi.fn(),
	dispose: vi.fn(async () => {}),
}));

vi.mock("../storage/provider-settings-manager", () => ({
	ProviderSettingsManager: class {
		getProviderSettings() {
			return { auth: { accountId: mocks.accountId, email: "dev@cline.bot" } };
		}
	},
}));
vi.mock("@hopline/core/services/feature-flags/posthog", () => ({
	buildHoplinePostHogClient: vi.fn(() => ({})),
	PostHogFeatureFlagsProvider: class {
		getAllFlagsAndPayloads = mocks.getAllFlagsAndPayloads;
		dispose = mocks.dispose;
	},
}));

import {
	isHoplineAccountFeatureEnabled,
	isHoplineConnectorsEnabled,
	isHoplineConnectorsRemoved,
} from "./hopline-account-feature-flags";

const flag = FeatureFlag.HOPLINE_COMPOSIO_BETA;

beforeEach(async () => {
	vi.clearAllMocks();
	vi.stubEnv("TELEMETRY_SERVICE_API_KEY", "test-key");
	mocks.accountId = undefined;
	await isHoplineAccountFeatureEnabled(flag); // clear the previous identity
	mocks.accountId = "account-1";
	mocks.getAllFlagsAndPayloads.mockResolvedValue({
		featureFlags: { [flag]: true },
	});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.useRealTimers();
});

describe("Hopline account beta flags", () => {
	it.each([
		false,
		undefined,
		"true",
		"beta",
		1,
	])("denies %s even for an internal email", async (value) => {
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: value },
		});
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
	});

	it("requires the actual flag, not a truthy payload", async () => {
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: false },
			featureFlagPayloads: { [flag]: true },
		});
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
	});

	it.each([
		[undefined, true],
		["paused", true],
		["warning", true],
		["removed", false],
	])("allows connectors in the %s desktop provider stage: %s", async (stage, enabled) => {
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: true, "code-hopline-provider-stage": stage },
		});
		expect(await isHoplineConnectorsEnabled()).toBe(enabled);
	});

	it("reports removed only for an explicit removed stage, not a failed fetch", async () => {
		mocks.getAllFlagsAndPayloads.mockRejectedValue(new Error("offline"));
		expect(await isHoplineConnectorsRemoved()).toBe(false);
		expect(await isHoplineConnectorsEnabled()).toBe(false);

		mocks.accountId = "account-2"; // fresh evaluation
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: true, "code-hopline-provider-stage": "removed" },
		});
		expect(await isHoplineConnectorsRemoved()).toBe(true);
	});

	it("keeps connectors off without the beta even outside the removed stage", async () => {
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: false, "code-hopline-provider-stage": "paused" },
		});
		expect(await isHoplineConnectorsEnabled()).toBe(false);
	});

	it("evaluates by account ID and shares concurrent evaluations", async () => {
		expect(
			await Promise.all([
				isHoplineAccountFeatureEnabled(flag),
				isHoplineAccountFeatureEnabled(flag),
			]),
		).toEqual([true, true]);
		expect(mocks.getAllFlagsAndPayloads).toHaveBeenCalledOnce();
		expect(mocks.getAllFlagsAndPayloads).toHaveBeenCalledWith({
			flagKeys: expect.arrayContaining([flag]),
			context: { distinctId: "account-1", userId: "account-1" },
		});
		expect(mocks.dispose).toHaveBeenCalledOnce();
	});

	it("denies signed-out accounts and missing provider configuration", async () => {
		mocks.accountId = undefined;
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
		mocks.accountId = "account-1";
		vi.stubEnv("TELEMETRY_SERVICE_API_KEY", "");
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
		expect(mocks.getAllFlagsAndPayloads).not.toHaveBeenCalled();
	});

	it("does not transfer grants to another account or across sign-out", async () => {
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(true);
		mocks.accountId = "account-2";
		mocks.getAllFlagsAndPayloads.mockResolvedValue({});
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
		mocks.accountId = undefined;
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
		mocks.accountId = "account-1";
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
	});

	it("rejects an evaluation completed after the account changes", async () => {
		let complete!: (value: unknown) => void;
		mocks.getAllFlagsAndPayloads.mockReturnValue(
			new Promise((resolve) => {
				complete = resolve;
			}),
		);
		const pending = isHoplineAccountFeatureEnabled(flag);
		mocks.accountId = "account-2";
		complete({ featureFlags: { [flag]: true } });
		expect(await pending).toBe(false);
	});

	it("refreshes cached grants after one minute", async () => {
		vi.useFakeTimers();
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(true);
		mocks.getAllFlagsAndPayloads.mockResolvedValue({
			featureFlags: { [flag]: false },
		});
		vi.advanceTimersByTime(60_001);
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
	});

	it("fails closed on a provider failure and disposes its client", async () => {
		mocks.getAllFlagsAndPayloads.mockRejectedValue(new Error("offline"));
		expect(await isHoplineAccountFeatureEnabled(flag)).toBe(false);
		expect(mocks.dispose).toHaveBeenCalledOnce();
	});
});
