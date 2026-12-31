export const LOCALES = ["en", "zh-CN"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_STORAGE_KEY = "hopline.code.locale.v1";
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_CHANGE_EVENT = "hopline-locale-change";

export function isLocale(value: unknown): value is Locale {
	return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function readStoredLocale(): Locale | null {
	try {
		const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
		return isLocale(stored) ? stored : null;
	} catch {
		return null;
	}
}

/** First launch: follow the system language, defaulting to English. */
export function detectLocaleFromNavigator(): Locale {
	try {
		const languages = navigator.languages ?? [navigator.language];
		for (const language of languages) {
			if (language?.toLowerCase().startsWith("zh")) return "zh-CN";
		}
	} catch {
		// Fall through to the default.
	}
	return DEFAULT_LOCALE;
}

export function resolveInitialLocale(): Locale {
	return readStoredLocale() ?? detectLocaleFromNavigator();
}

/**
 * Runs from the document head before the webview paints, mirroring the
 * font-size/theme bootstrap scripts. Keep it self-contained.
 */
export const LOCALE_BOOTSTRAP_SCRIPT = `(() => {
	try {
		const stored = window.localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});
		if (stored === "zh-CN" || stored === "en") {
			document.documentElement.lang = stored;
		} else if ((window.navigator.languages || [window.navigator.language]).some((l) => String(l).toLowerCase().startsWith("zh"))) {
			document.documentElement.lang = "zh-CN";
		}
	} catch {}
})();`;

export function applyLocale(locale: Locale): Locale {
	try {
		document.documentElement.lang = locale;
	} catch {
		// Applying still works for this session when the DOM is unavailable.
	}
	window.dispatchEvent(
		new CustomEvent<Locale>(LOCALE_CHANGE_EVENT, { detail: locale }),
	);
	return locale;
}

export function setStoredLocale(locale: Locale): Locale {
	try {
		window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
	} catch {
		// Applying still works for this session when persistence is unavailable.
	}
	return applyLocale(locale);
}
