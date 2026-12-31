import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ProviderSettingsManager } from "@hopline/core";
import { afterEach, describe, expect, it } from "vitest";
import {
	getPersistedProviderApiKey,
	isProviderConfigured,
} from "../../../utils/provider-auth";
import {
	buildClinePassSubscriptionPageUrl,
	resolveOAuthWaitKeyAction,
	saveManualProviderApiKey,
} from "./provider-picker-helpers";

describe("resolveOAuthWaitKeyAction", () => {
	it("switches to manual API key entry on K when the fallback is available", () => {
		expect(resolveOAuthWaitKeyAction({ name: "k" }, true)).toBe("use_api_key");
	});

	it("cancels on K when the fallback is not available", () => {
		expect(resolveOAuthWaitKeyAction({ name: "k" }, false)).toBe("cancel");
	});

	it("cancels on any other unmodified key so users are never stuck waiting on a browser flow", () => {
		for (const name of ["escape", "q", "return", "space", "up", "x"]) {
			expect(resolveOAuthWaitKeyAction({ name }, true)).toBe("cancel");
			expect(resolveOAuthWaitKeyAction({ name }, false)).toBe("cancel");
		}
	});

	it("ignores modifier-held keys so holding Cmd/Ctrl to click the auth link never cancels", () => {
		expect(resolveOAuthWaitKeyAction({ name: "k", ctrl: true }, true)).toBe(
			"ignore",
		);
		expect(resolveOAuthWaitKeyAction({ name: "c", ctrl: true }, false)).toBe(
			"ignore",
		);
		expect(resolveOAuthWaitKeyAction({ name: "x", meta: true }, true)).toBe(
			"ignore",
		);
		expect(resolveOAuthWaitKeyAction({ name: "x", super: true }, false)).toBe(
			"ignore",
		);
		// A bare modifier press (empty name) is ignored, not a cancel.
		expect(resolveOAuthWaitKeyAction({ name: "" }, true)).toBe("ignore");
	});
});

describe("buildClinePassSubscriptionPageUrl", () => {
	it("opens the personal subscription page on production by default", () => {
		expect(
			buildClinePassSubscriptionPageUrl(undefined).startsWith(
				"https://app.cline.bot/dashboard/subscription?personal=true",
			),
		).toBe(true);
	});

	it("keeps the configured app base URL", () => {
		expect(
			buildClinePassSubscriptionPageUrl(
				"https://staging-app.cline.bot",
			).startsWith(
				"https://staging-app.cline.bot/dashboard/subscription?personal=true",
			),
		).toBe(true);
	});
});

describe("saveManualProviderApiKey", () => {
	const tempDirs: string[] = [];

	afterEach(() => {
		for (const dir of tempDirs.splice(0)) {
			rmSync(dir, { force: true, recursive: true });
		}
	});

	function createManager(): ProviderSettingsManager {
		const dir = mkdtempSync(join(tmpdir(), "hopline-cli-provider-picker-"));
		tempDirs.push(dir);
		return new ProviderSettingsManager({
			filePath: join(dir, "providers.json"),
		});
	}

	it("clears stored OAuth tokens so the manual key takes effect", async () => {
		const manager = createManager();
		manager.saveProviderSettings({
			provider: "cline",
			auth: {
				accessToken: "stale-access-token",
				refreshToken: "stale-refresh-token",
				accountId: "acct_123",
			},
		});

		await saveManualProviderApiKey(manager, "hopline", "manual-api-key");

		const settings = manager.getProviderSettings("cline");
		expect(settings?.apiKey).toBe("manual-api-key");
		expect(settings?.auth?.accessToken).toBeUndefined();
		expect(settings?.auth?.refreshToken).toBeUndefined();
		expect(settings?.auth?.accountId).toBe("acct_123");
		expect(getPersistedProviderApiKey("hopline", settings)).toBe(
			"manual-api-key",
		);
		expect(isProviderConfigured("hopline", settings)).toBe(true);
	});

	it("saves cline-pass keys to the shared hopline auth storage entry", async () => {
		const manager = createManager();
		manager.saveProviderSettings({
			provider: "cline",
			auth: {
				accessToken: "stale-access-token",
				refreshToken: "stale-refresh-token",
			},
		});

		await saveManualProviderApiKey(manager, "cline-pass", "manual-api-key");

		// cline-pass inherits auth storage from the "hopline" entry, so the key
		// must land there and the stale tokens must be gone for both providers.
		const hoplineSettings = manager.getProviderSettings("cline");
		expect(hoplineSettings?.apiKey).toBe("manual-api-key");
		expect(hoplineSettings?.auth?.accessToken).toBeUndefined();

		const hoplinePassSettings = manager.getProviderSettings("cline-pass");
		expect(getPersistedProviderApiKey("cline-pass", hoplinePassSettings)).toBe(
			"manual-api-key",
		);
		expect(isProviderConfigured("cline-pass", hoplinePassSettings)).toBe(true);
	});

	it("clears stale credentials copied into a direct cline-pass entry", async () => {
		const manager = createManager();
		manager.saveProviderSettings({
			provider: "cline",
			auth: {
				accessToken: "stale-access-token",
				refreshToken: "stale-refresh-token",
			},
		});
		// Provider switching copies the merged settings (including auth) into
		// a direct cline-pass entry, which shadows the shared "hopline" entry.
		manager.saveProviderSettings({
			provider: "cline-pass",
			apiKey: "stale-copied-key",
			auth: {
				accessToken: "stale-access-token",
				refreshToken: "stale-refresh-token",
			},
		});

		await saveManualProviderApiKey(manager, "cline-pass", "manual-api-key");

		const hoplinePassSettings = manager.getProviderSettings("cline-pass");
		expect(hoplinePassSettings?.auth?.accessToken).toBeUndefined();
		expect(getPersistedProviderApiKey("cline-pass", hoplinePassSettings)).toBe(
			"manual-api-key",
		);
	});
});
