"use client";

import { useCallback, useEffect, useState } from "react";
import {
	type HoplineProviderStage,
	hoplineProviderCapabilities,
} from "@/lib/hopline-provider-stage";
import { desktopClient } from "@/lib/desktop-client";

export type FeatureFlagValue =
	| string
	| number
	| boolean
	| null
	| { [key: string]: FeatureFlagValue }
	| FeatureFlagValue[];

type FeatureFlagsSnapshot = {
	flags: Record<string, FeatureFlagValue>;
	hoplineProviderStage?: HoplineProviderStage;
};

export type FeatureFlagsState = {
	hoplineProviderStage?: HoplineProviderStage;
	/** What the Hopline provider stage allows; see hoplineProviderCapabilities. */
	capabilities: ReturnType<typeof hoplineProviderCapabilities>;
	flags: Record<string, FeatureFlagValue>;
	loaded: boolean;
	refresh: () => Promise<void>;
};

export function useFeatureFlags(): FeatureFlagsState {
	const [flags, setFlags] = useState<Record<string, FeatureFlagValue>>({});
	const [loaded, setLoaded] = useState(false);
	const [hoplineProviderStage, setHoplineProviderStage] =
		useState<HoplineProviderStage>();

	const load = useCallback(async () => {
		try {
			const snapshot =
				await desktopClient.invoke<FeatureFlagsSnapshot>("get_feature_flags");
			setFlags(snapshot?.flags ?? {});
			setHoplineProviderStage(snapshot?.hoplineProviderStage);
		} catch {
			// Sidecar down or still starting. Leave the previous values in place;
			// every consumer falls back to `false`, matching the registry default
			// for a flag nobody has been opted into.
		} finally {
			setLoaded(true);
		}
	}, []);

	useEffect(() => {
		void load();
		// Stage changes arrive without a restart.
		const interval = window.setInterval(() => void load(), 60_000);
		window.addEventListener("focus", load);
		return () => {
			window.clearInterval(interval);
			window.removeEventListener("focus", load);
		};
	}, [load]);

	return {
		flags,
		loaded,
		hoplineProviderStage,
		capabilities: hoplineProviderCapabilities(hoplineProviderStage),
		refresh: load,
	};
}

export function isFeatureEnabled(
	flags: Record<string, FeatureFlagValue>,
	flag: string,
): boolean {
	return flags[flag] === true;
}
