// Under vitest, `@hopline/core` is aliased to src/test/hopline-core-vitest-stub.ts
// (see vitest.config.ts), which holds models.json state in memory and exposes
// the stub-only `resetModelsFileState` — hence the cast below.
import * as HoplineCore from "@hopline/core"
import { resetRegistry } from "@hopline/llms"
import { beforeEach } from "vitest"

const { resetModelsFileState } = HoplineCore as typeof HoplineCore & { resetModelsFileState(): void }

beforeEach(() => {
	resetModelsFileState()
	// The stub's syncStoredProviderRegistration mutates the real shared
	// @hopline/llms registry; reset it so registrations never leak across tests.
	resetRegistry()
})
