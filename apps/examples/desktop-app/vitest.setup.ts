// Shared jsdom polyfills for every vitest file in this package.
//
// Node 26 ships experimental Web Storage globals: when vitest populates
// the jsdom globals, `window.localStorage` / `window.sessionStorage` can
// end up undefined (Node warns: "localStorage is not available because
// --localstorage-file was not provided"), which made every test that
// touches storage fail in its beforeEach/afterEach. jsdom also lacks
// ResizeObserver / IntersectionObserver. Previously each test file
// re-implemented these stubs ad hoc (and some, e.g. workspace-paths and
// model-selection, did not, so they failed outright).
//
// This setup runs once per test file, before the test module loads, and
// installs in-memory replacements only where the host does not already
// provide a working implementation. Node-environment (sidecar) files
// have no `window` and are unaffected.

class MemoryStorage implements Storage {
	#store = new Map<string, string>();

	get length(): number {
		return this.#store.size;
	}

	clear(): void {
		this.#store.clear();
	}

	getItem(key: string): string | null {
		return this.#store.get(String(key)) ?? null;
	}

	key(index: number): string | null {
		return [...this.#store.keys()][index] ?? null;
	}

	removeItem(key: string): void {
		this.#store.delete(String(key));
	}

	setItem(key: string, value: string): void {
		this.#store.set(String(key), String(value));
	}
}

function isUsableStorage(value: unknown): value is Storage {
	return (
		!!value &&
		typeof (value as Storage).getItem === "function" &&
		typeof (value as Storage).setItem === "function" &&
		typeof (value as Storage).removeItem === "function" &&
		typeof (value as Storage).clear === "function" &&
		typeof (value as Storage).key === "function"
	);
}

function installStorage(name: "localStorage" | "sessionStorage"): void {
	const targets: Record<string, unknown>[] = [globalThis];
	if (typeof window !== "undefined") {
		targets.push(window);
	}
	for (const target of targets) {
		if (isUsableStorage(target[name])) {
			continue;
		}
		try {
			Object.defineProperty(target, name, {
				configurable: true,
				value: new MemoryStorage(),
			});
		} catch {
			// A non-configurable native getter wins; leave it as-is.
		}
	}
}

class ObserverStub {
	observe(): void {}
	unobserve(): void {}
	disconnect(): void {}
	takeRecords(): never[] {
		return [];
	}
}

function installObserver(
	name: "ResizeObserver" | "IntersectionObserver",
): void {
	const targets: Record<string, unknown>[] = [globalThis];
	if (typeof window !== "undefined") {
		targets.push(window);
	}
	for (const target of targets) {
		if (typeof target[name] === "function") {
			continue;
		}
		try {
			Object.defineProperty(target, name, {
				configurable: true,
				value: ObserverStub,
			});
		} catch {
			// Leave the host implementation (or absence) as-is.
		}
	}
}

installStorage("localStorage");
installStorage("sessionStorage");
installObserver("ResizeObserver");
installObserver("IntersectionObserver");

if (typeof window !== "undefined") {
	if (typeof HTMLElement !== "undefined") {
		if (typeof HTMLElement.prototype.scrollIntoView !== "function") {
			HTMLElement.prototype.scrollIntoView = () => {};
		}
		if (typeof HTMLElement.prototype.scrollTo !== "function") {
			HTMLElement.prototype.scrollTo = () => {};
		}
	}
	if (typeof window.matchMedia !== "function") {
		window.matchMedia = (query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addListener: () => {},
			removeListener: () => {},
			addEventListener: () => {},
			removeEventListener: () => {},
			dispatchEvent: () => false,
		});
	}
}
