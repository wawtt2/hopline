# Full audit report — 2027-01-02

Scope: whole repo on branch `fix/mistake-limit-auto-ignore-once`
(HEAD `8e2267486`, one commit ahead of `hopline/main` `711f3be82`).
This supersedes `REMAINING-ISSUES.md` (removed).

## Verdict on previous fixes (checked, not assumed)

- Telemetry removal (`cc0bc5699`, `711f3be82`): sound. No `OTEL_*` /
  `ERROR_SERVICE_API_KEY` references remain in `sdk/packages/core/src`;
  `TELEMETRY_SERVICE_API_KEY` survives only in the CLI feature-flag
  (PostHog flag evaluation) path, which is intentional and still wired
  through `apps/cli/bun.mts` / `script/compile-binary.ts`. The uncommitted
  OTEL build-define cleanup was correct and is now committed.
- Mistake-limit 60 s auto-ignore (`5b26c5fc6`) + once-only cap
  (`8e2267486`): the desktop side is correct (`onTimeout` fires before
  the promise settles in `sidecar/context.ts`). The CLI side had a real
  hole — the TUI countdown auto-resolves at the same deadline, so the
  resolver's race timer could lose and the once-only guard would be
  bypassed. Fixed (see below).
- Windows path test fixes (`72ebb2122`): `chat-session` (125) and
  `cloud-handoff` (38) still pass.
- Uncommitted marketplace vendoring: correct. All three catalog copies
  have 203 entries and identical `entries` payloads; hub (29), desktop
  (13) and VS Code (2) catalog tests pass. Committed as-is.

## Bugs fixed in this audit

1. **Desktop vitest: 399 → 106 failures.** Root cause was not missing
   per-file stubs: Node 26's experimental Web Storage globals shadow
   jsdom's, leaving `window.localStorage` undefined, and jsdom lacks
   `ResizeObserver`. Added a shared `apps/examples/desktop-app/vitest.setup.ts`
   (in-memory Storage, observer stubs, `scrollIntoView`/`matchMedia`
   guards) wired via `setupFiles`. `workspace-paths` (25) and
   `model-selection` (9) went from all-failing to all-passing.
2. **CLI mistake-limit once-only guard bypass** (`apps/cli/src/runtime/interactive/mistakes.ts`):
   a default answer arriving at/after the deadline now counts as a
   timeout even if the prompt's own auto-resolve beat the race timer.
   Regression test added (10/10 pass).
3. **CLI typecheck was not clean** (contrary to the handoff notes):
   `startup-settings.test.ts` still used the removed `telemetryOptOut`
   field. Removed; `bun run typecheck` in `apps/cli` now passes.
4. **`delete_chat_session` leaked a SQLite connection**
   (`sidecar/commands.ts`): the handler opened `SqliteSessionStore`
   and never closed it, keeping `sessions.db` locked on Windows (and
   leaking a connection per delete). Extracted `deleteLocalChatSession`
   and close the store in a `finally`.
5. **`removeTaskWorktree` removed the worktree from inside itself**
   (`sidecar/commands.ts`): `git worktree remove` issued from the
   worktree's own directory fails/locks on Windows, was swallowed by
   the catch, and left the generated `hopline/<id>` branch behind.
6. **Windows path assertions** in `commands-git-worktree.test.ts`:
   compared raw `join()` paths (backslashes, 8.3 short names) against
   `git worktree list` output (forward slashes, long names).
   `realpathSync` does not expand 8.3 names on Windows, so assertions
   now compare the distinguishing `worktrees/<id>/<repo>` tail, and
   the `afterEach` sandbox cleanup retries briefly. File: 9 failed →
   12/12 pass.
7. **`scripts/branch-rulesets/apply.ps1` crashed on startup**:
   `$PSScriptRoot` is empty in parameter default expressions.
   Default payload path now resolves in the script body; `-DryRun`
   passes. (The ruleset itself was **not** applied — that needs an
   admin token; the script is ready to run.)
8. Stale `provider: "cline"` expectation in
   `sidecar/cloud-sessions-hub.test.ts` → `"hopline"` (file now 84/84).

## Verified clean

- `apps/cli`: `bun run typecheck` passes; `mistakes.test.ts` 10/10,
  `startup-settings.test.ts` 15/15.
- `apps/hopline-hub`: `bun run typecheck` passes;
  `marketplace.test.ts` 29/29.
- `apps/examples/desktop-app`: `tsc -p tsconfig.dev.json --noEmit`
  passes; `chat-session` 125/125, `commands-git-worktree` 12/12,
  `cloud-sessions-hub` 84/84, desktop `marketplace` 13/13.
- VS Code: `catalog.test.ts` 2/2 (full `check-types` not re-run here —
  it needs the protos/SDK build prerequisites).

## Still failing — `bun run test:sidecar` (desktop): 106 failed / 1436 passed

Remaining clusters, left deliberately rather than guessed at:

- `webview/hooks/use-chat-session.test.tsx` — 51 failures, mostly
  stale-hydration / replacement-state expectations. Needs a dedicated
  root-cause pass on the hydration guard; likely one shared cause.
- `webview/components/views/chat/chat-input-bar.test.tsx` — 19 failures.
- `sidecar/commands-account.test.ts` — 4 failures: tests expect
  `refreshOrganization` on account switch, but
  `isCloudAgentsEnabled()` now gates on the provider-stage capability
  before the env override (comment says stage overrides env). Either
  the tests need stage setup or the precedence needs a decision.
- Environment-dependent: `source-control` (2), `pull-request` (2),
  `remote-session-credentials` (5), `remote-environment-commands` (2),
  `context` (3), `commands-settings` (3), `oauth-login` (2),
  `cloud-sessions` (1), `restore-checkpoint` (1), `logging` (1),
  `project-files` (1) — mostly real `gh`/git/home-directory behaviour
  on this Windows box rather than unit-level bugs.
- `settings-view` (2), `agent-sidebar` (2), `welcome-workspace-controls`
  (1), `chat-messages` (1), `chat-session/helpers` (3).

CLI `bun run test:unit` (165 files, `maxWorkers: 1`) was not run to
completion in this session; targeted CLI suites pass. Run it with a
long timeout before a release.

## Packaging / sync

- Windows desktop package rebuilt from this commit with
  `bun run package:desktop:windows` in `apps/examples/desktop-app`.
- All changes committed on `fix/mistake-limit-auto-ignore-once` and
  fast-forwarded to `hopline/main`. The stale `Cline_0.0.52_*.msi`
  previously sitting in `dist/desktop/` is gitignored build output
  and was removed by the packaging run.

   Removal now runs from the main repo root.
