import { getHoplineClientIdentity, setHoplineClientIdentity } from "@hopline/shared";
import { afterEach, describe, expect, it } from "vitest";
import { buildHoplineClientHeaders } from "./hopline-client-headers";

afterEach(() => {
	setHoplineClientIdentity(undefined);
});

describe("buildHoplineClientHeaders", () => {
	it("falls back to the SDK client type when no identity is registered", () => {
		expect(getHoplineClientIdentity()).toBeUndefined();
		expect(buildHoplineClientHeaders()).toEqual({
			"HTTP-Referer": "https://cline.bot",
			"X-Title": "Hopline",
			"X-IS-MULTIROOT": "false",
			"User-Agent": "Hopline/unknown",
			"X-CLIENT-TYPE": "hopline-sdk",
			"X-CLIENT-VERSION": "unknown",
			"X-PLATFORM": "hopline-sdk",
			"X-PLATFORM-VERSION": "unknown",
		});
	});

	it("stamps the registered client identity", () => {
		setHoplineClientIdentity({
			name: "VSCode Extension",
			version: "3.40.0",
			platform: "Visual Studio Code",
			platformVersion: "1.100.0",
		});

		expect(buildHoplineClientHeaders()).toMatchObject({
			"User-Agent": "Hopline/3.40.0",
			"X-CLIENT-TYPE": "VSCode Extension",
			"X-CLIENT-VERSION": "3.40.0",
			"X-PLATFORM": "Visual Studio Code",
			"X-PLATFORM-VERSION": "1.100.0",
		});
	});

	it("ignores blank identity fields and honors an explicit override", () => {
		setHoplineClientIdentity({ name: "  ", version: "9.9.9" });

		expect(buildHoplineClientHeaders()).toMatchObject({
			"X-CLIENT-TYPE": "hopline-sdk",
			"X-CLIENT-VERSION": "9.9.9",
			"X-PLATFORM": "hopline-sdk",
			"X-PLATFORM-VERSION": "9.9.9",
		});
		expect(
			buildHoplineClientHeaders({ name: "hopline-cli", version: "1.2.3" }),
		).toMatchObject({
			"X-CLIENT-TYPE": "hopline-cli",
			"X-CLIENT-VERSION": "1.2.3",
		});
	});
});
