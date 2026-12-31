# DSH 0.4.0-rc.2 compatibility

This record covers two pieces of work completed on 2026-12-31:

1. **Research Graph adaptation to DSH `0.4.0-rc.2`** on branch `feat/dsh-0.4.0-rc.2` (PR #129). Plugin source code is unchanged; `package.json` moves the plugin version, exact `@deepseek-ai/dsh-llm` peer, and every direct `@deepseek-ai/dsh-*` dependency to `0.4.0-rc.2`, with `pnpm-lock.yaml` updated accordingly. This is a **local candidate only**: it is **not published to npm**, has no release tag or GitHub Release, and npm `next` and `latest` both remain `0.4.0-rc.1`.
2. **8010 production deployment upgrade from DSH `0.3.0-rc.4` to `0.4.0-rc.2`**, together with the private 24PA bundle, the four official profile plugins, and Research Graph (installed on 8010 from the local candidate archive). The deployment passed two isolated rehearsals, a joint quiesced cutover with automatic rollback protection, post-cutover ledger/session checks, and real-browser acceptance.

## Scope and method

- Plugin `rc.1` → `rc.2` baseline: `dsh-v0.4.0-rc.1` (`a27af8b2726eccfcbdbffc1c79b5100248bb81bc`) to `dsh-v0.4.0-rc.2` (`29eacede0b60be1d4943f53ab40854d55a207ffd`, fetched over HTTPS tag ref). Official npm `@deepseek-ai/dsh@0.4.0-rc.2` integrity is `sha512-n5YMXGD3N7V6EtogLmrHo7zGZvLMU6NbLnDn5yFBEaZAyGocSGbWIiLa/Yr0mksP9BAbniGJtEMszHIwIQPNyg==` (published `2026-12-29T11:51:58Z`, already past pnpm 12's default 24 h `minimumReleaseAge` at install time).
- Between `0.4.0-rc.1` and `0.4.0-rc.2`, upstream changes outside version bumps are the native fork gate on turn-tail state (interrupted turns or turns without a closing reply), Conversation/Sidebar CSS, and the `new-text-file-permissions` upgrade guide (`write`/`apply_patch`/`ctx.fs.writeText` request mode `0644` for new text files, subject to umask). Research Graph's persistence, graph, and bundle contracts are unaffected.
- 8010 crossed `0.3.0-rc.4` → `0.4.0-rc.2`, so the deployment also reviewed every official upgrade guide from `v0.4.0-alpha.1` through `v0.4.0-rc.2`: removal of `workflow` and `ralph` (`0.4.0-alpha.1`), `Workspace.path`/`status()` removal with `workspace` storage domain v3 and `environment/change` session events, `schedule` storage v3 and `workspaceId` targeting, `workspace/session-stop` `{ sessionIds }` payload, `agentCarrier` and `parentAgentOptionsForDelegation` removal, `ctx.agentLoop.create` removal, `ctx.timer` → `std:timer`, `JobRegistry.detach`, associated service keys `:` vs `.`, listener `EventOptions`, session search stream, and `0.4.0-rc.2` file permissions. 8010's `start.sh` keeps `umask 077`, so requested `0644` text files are created as `0600`.

## Research Graph verification (local candidate)

| Gate | Result |
| --- | --- |
| `pnpm run check` (typecheck + build + standalone Vitest) | **33 files / 291 tests passed** |
| `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm run check:harness` | Harness build freshness check reported no `STALE` output; four compiler faces (source/published × Host/Client) all report `0.4.0-rc.2` match; **32 files / 438 tests passed** |
| Packed-candidate `smoke:harness` against DSH `0.4.0-rc.2` | **19** fixed model calls plus research workflow, restart, and install/remove assertions passed |
| Level-4 `pnpm preview:dsh` isolated browser preview | Built and packed current tree (`788200` bytes archive, prior `0.4.0-rc.1` archive and retained profile data preserved), installed into isolated `.artifacts/workbench-dsh/profile` on `dsh-v0.4.0-rc.2` with demo model and synthetic fixture. In a real browser opened a sample multi-turn discussion and explicitly switched via `More conversation views → Research Graph` to the graph (`Graph`) view; `Fit` then 100% rendered **5 session cards** including the `Branch · 2` cluster, edge arrow, minimap, and `Merge / Branch` legend with readable card titles and summaries. The graph `···` menu badge read **`Research Graph v0.4.0-rc.2 · local-1c5f267f`**. Closed the browser tab, ran `pnpm preview:dsh --stop` (`running: false`, loopback port closed, research data retained). Synthetic-only screenshots saved locally at `.artifacts/release-0.4.0-rc.2/preview-rc2-workspace.png` and `preview-rc2-badge.png`. |

- Local candidate archive: `.artifacts/release-0.4.0-rc.2/candidate/benz-ai-x-dsh-research-graph-0.4.0-rc.2.tgz`, **788200 bytes**, SHA-256 **`d0dda0c8a4d6899fe50a439c369fb2fcaf0fa67196455bd02fe66ea8c79726dd`**, Build ID **`local-1c5f267f`**.
- The README install examples on this branch intentionally still cite the published `0.4.0-rc.1` release. Do not treat the local archive above as an official npm tarball.

## Private 24PA adaptation for 8010

8010 previously ran private `@benz-ai-x/dsh-24pa` `0.3.0-rc.4.8010.1`, built from 24PA upstream `origin/main` `b3efa798` plus the prior `0.3.0-rc.4` compatibility patch (retrieved from the 8010 release directory; `compatibility.patch` left core `src/` unchanged). To run on `0.4.0-rc.2`, 24PA needed real source-level compatibility changes because DSH removed `workflow` and `ralph` starting in `0.4.0-alpha.1` (upstream commit `cfe24186a1f67b8445b3306e5a5fdb8e04011f5e`, PR #10511; `dsh-tool-workflow`, `dsh-workflow-ptc`, and `dsh-tool-ralph` have no `0.4.0` npm releases, and `@deepseek-ai/dsh-experimental-ralph-bundle` was removed).

All work was done in the isolated copy `.artifacts/24pa-source` (`git clone --shared` + detach at `b3efa798` + prior `compatibility.patch` applied). The user's local checkout `/Users/pc2026/DSH-Space/dsh-24-PA` was not modified.

### Changes in candidate `0.4.0-rc.2.8010.1`

- **Manifest and lockfile**: `version` `0.4.0-rc.2.8010.1`, `engines.dsh` `0.4.0-rc.2`, `peerDependencies` `@deepseek-ai/dsh` and `@deepseek-ai/dsh-schedule` pinned to `0.4.0-rc.2`, direct `@deepseek-ai/dsh-*` dependencies/devDependencies pinned to `0.4.0-rc.2`, `@deepseek-ai/cordis` `~4.3.0` (matching upstream `dsh-web-app@0.4.0-rc.2` peer range) and `@deepseek-ai/schemastery` `~3.21.0` (matching upstream `0.4.0-rc.2` schemastery dependency range, kept in 24PA's `peerDependencies` as before). `package-lock.json` was regenerated cleanly (`npm install` without `--force`/`--legacy-peer-deps`); `npm ls` shows `@deepseek-ai/cordis@4.3.0` and `@deepseek-ai/schemastery@3.21.0` deduped without peer conflicts. `engines.node` stays `^24.22.3 || >=26.13.1`.
- **Preset generator (`scripts/sync-preset.mjs`)**: upstream `standard.patch.yml` dissolved the `delegation` group into top-level plugin rows and removed `workflow-ptc`/`tool-workflow`/`tool-ralph`, while adding `progress-updates`. The generator now locates `tool-subagent` / `tool-subagent-fork` directly in `config.plugins`, keeps the schedule `toolFilter` / `modelSelectionSettings` guards, inserts `tool-subagent-codex` and `tool-subagent-claude-code` immediately after `tool-subagent-fork`, no longer inserts `tool-ralph`, and writes updated provenance/feature comments. `cordis.patch.yml` was regenerated with `preset:sync` and verified with `preset:check`.
- **Local tool whitelist (`src/local-tool-access.ts`)**: removed `'workflow'` and `'ralph'` from `STANDARD_CODING_TOOLS`. Upstream `tools.restrict()` (`packages/core/tools/src/index.ts`) throws on unknown inherited tool names, so keeping them would break local session creation under `local-robot` and skill delegation. A consequence verified at runtime is that saving a Skill whose `metadata.tools` declares `workflow` or `ralph` is now rejected up front by 24PA's permission-ceiling check.
- **Prompts and README**: `src/prompts.ts` and `README.md` no longer tell the model about `workflow` or `ralph`; parallel code work points to `subagent` / `subagent_fork`, and external Codex/Claude Code CLI delegation guidance is unchanged.
- **`Workspace.path` removal follow-ups**: `runtime.ts` `availableWorkspaces` and `application-sample.ts` session recovery guard now resolve the workspace directory through `workspaceRegistry.environments.mainDirectory(defaultEnvironmentId)` (falling back to legacy `path` for test doubles); `types` in `src/host.ts` gained optional `defaultEnvironmentId` / `environments` and optional `path`. `runtime.ts` material-action `beginMaterial` now passes `this.workspace.statePath` instead of `this.workspace.path`. `feishu.ts`, `weixin-session.ts`, and `repo/worker-run.ts` `.path` reads were checked and operate on 24PA-internal `{ path }` objects, not Host `Workspace` entities.
- **Unaffected Host APIs verified against `0.4.0-rc.2` declarations/source**: `tools.execute`, `agents.create`/`resume` (`ctx.agents`), `sessionController.create`/`state`/`prompt`/`resolveAgent`/`rename`, `connection.fetch.register`, `pluginManager.listBundles`/`listPlugins` (`BundleInfo` fields match), `agentPresets.select`/`mount`/`composedPreset`, and `Workspace.attachSession` are all still present with compatible shapes. 24PA does not use `agentCarrier`, `ctx.timer`, boolean `prepend` listener flags, or `workspace/session-stop`.
- **Tests updated**: `preset-sync.test.mjs` (flat subagent order, absence of `delegation`/`workflow`/`ralph` rows, `~4.3.0` cordis and `~3.21.0` schemastery), `local-tool-access.test.mjs` (retired tools filtered by `skillDelegationTools`), `installation.test.mjs` (fake `installAnchor` host version now read from package `engines.dsh` so it stops drifting), `f13.e2e.mjs` (`workflow`/`ralph` asserted absent), and `manticore-skill-run.e2e.mjs` (replaced removed upstream `workflow`/`ralph` native-tool cases with a test asserting declaration rejection and clean `bash` tool surface).

### 24PA validation

- `npm run build` (`tsc`), `npm run preset:sync`, and `npm run preset:check` all pass.
- SQLite unit suite (`PA24_E2E_STORAGE=sqlite`): **26 test files passed, 485 tests passed, 49 skipped** (backend-matrix skips). Compatibility scope is SQLite per 24PA `AGENTS.md`.
- Real Host E2E on `dsh-v0.4.0-rc.2` (`apps/cli/lib/bin.js` with packed candidate installed into throwaway profiles, `PA24_E2E_STORAGE=sqlite`): **22/22 passed**:
  - `tests/e2e/f13.e2e.mjs`: **5/5** (local tool surface and `restrict()` on `0.4.0-rc.2`, no `workflow`/`ralph`/schedule leakage, Feishu access whitelist).
  - `tests/e2e/host-upgrade.e2e.mjs`: **1/1** — real upgrade from legacy DSH `0.3.0-rc.4` + legacy `0.3.0-rc.4.8010.1` (producing a waiting work item, run, sessions, and inputs) to DSH `0.4.0-rc.2` + candidate `0.4.0-rc.2.8010.1`, restoring the original work item/run/parent session and completing after supplement.
  - `tests/e2e/manticore-skill-run.e2e.mjs`: **16/16** (skill publish/run/restart recovery, background jobs, subtask receipts, worker business scope, retired-tool rejection, SIGKILL reconciliation).
- Candidate archive: `benz-ai-x-dsh-24pa-0.4.0-rc.2.8010.1.tgz`, **1,267,618 bytes**, SHA-256 **`72742c269de8e3408c035af8ec2c69468b1eff98956bc8e4e6b973a91e3f75ee`**. It is **not published to npm**. Reproducible source diff (excluding `package-lock.json`) and the regenerated `package-lock.json` are saved locally under `.artifacts/release-0.4.0-rc.2/deployment/` (`24pa-0.4.0-rc.2.8010.1-source.patch`, `24pa-package-lock.json`).

## 8010 production deployment

### Environment and topology (verified facts)

- Remote host is Linux `aarch64` with Node `/usr/bin/node` `v24.22.3` and pnpm `12.10.1` at `/usr/local/bin/pnpm`. `systemd` unit `pa24.service` (`Type=simple`, `ExecStart=/DSH/24-PA/start.sh`, `Restart=on-failure`) runs `/DSH/24-PA/start.sh`, which sets `umask 077` and executes the release's `node_modules/.bin/dsh --profile web --host 127.0.0.1 --port 8010 --no-open` with `env -i`.
- **`/usr/local/bin/dsh` is a separate stale `0.2.1-rc.5` install and was never used** for installation, verification, or running 8010.
- `/DSH/24-PA/home/profiles/web` was a symlink to `/var/lib/pa24-8010/releases/20261218-rc4/staging-home/profiles/web`. Package operations were performed only in new staging directories with isolated `HOME`/`DSH_HOME` and never against the production symlink target before cutover.
- Production 24PA workspace is `/DSH/24-PA/home/24pa-workspace-D4V6Je` (resolved from `/DSH/24-PA/home/24pa/workspace.json`; the `cd` directory `/DSH/24-PA/workspace` is empty and is not the ledger workspace). Its `AGENTS.md` has `storage: sqlite` and `mode: feishu`; ledger `data/pa24.db` is SQLite at schema migration `46`. Contrary to the older 2026-12-18 deployment note (which recorded demo Feishu), **8010 is currently connected to real Feishu over `sdk-ws`**, so every rehearsal used `PA24_TRANSPORT=fake` (which instantiates `FakeFeishuTransport` and never opens a Feishu socket) and isolated workspace paths.

### Versions before and after

| Component | Before | After (live on 8010) |
| --- | --- | --- |
| DSH Host (`@deepseek-ai/dsh`) | `0.3.0-rc.4` (`20261218-rc4`) | **`0.4.0-rc.2`** (`/var/lib/pa24-8010/releases/20261231-rc2`) |
| `@benz-ai-x/dsh-24pa` | `0.3.0-rc.4.8010.1` | **`0.4.0-rc.2.8010.1`** (candidate tgz above) |
| `@benz-ai-x/dsh-research-graph` | not installed | **`0.4.0-rc.2`** (local candidate tgz above, registered in `dsh.profile.bundles`) |
| `@deepseek-ai/dsh-feishu` / `dsh-wecom` | `0.3.0-rc.4` | **`0.4.0-rc.2`** |
| `@deepseek-ai/dsh-subagent-codex` / `dsh-subagent-claude-code` | `0.3.0-rc.4` | **`0.4.0-rc.2`** |
| Vendor CLIs | `lark-cli 1.0.100`, `wecom-cli 1.3.4` | unchanged versions (`@larksuite/cli` postinstall ran, `lark-cli v1.0.100 installed successfully`) |
| Workspace storage domain (`storages/workspace.json`) | `unit.version: 2` | **`unit.version: 3`** with `environments` table |

New release directory `/var/lib/pa24-8010/releases/20261231-rc2` (mode `0700`) contains its own `host` (`@deepseek-ai/dsh` exact `0.4.0-rc.2`, own `pnpm-lock.yaml` and store), both candidate `.tgz` files, `staging-home/profiles/web`, and verification helpers (`verify-panel.mjs`, `ledger-check.cjs`). Host `pnpm-workspace.yaml` declares explicit `allowBuilds`: `@deepseek-ai/dsh-subprocess-local: true` (its `ensure-spawn-helper.mjs` restores `node-pty` helper exec bits), `protobufjs: true`, `koffi: false` and `node-pty: false` (prebuilt platform artifacts ship in tarballs, matching prior host practice). Profile `pnpm-workspace.yaml` keeps `nodeLinker: hoisted`, `autoInstallPeers: false`, and `allowBuilds` for `protobufjs` and `@larksuite/cli@1.0.100`. `plugin list --depth=0` with isolated profile environment lists all six dependencies at the exact target versions. `dsh plugin add` automatically appended `@benz-ai-x/dsh-research-graph` to `dsh.profile.bundles` while preserving all 15 prior bundle IDs, and `cordis.patch.yml` is byte-identical to the prior profile's file (`welcomeNoticeVersion`, `agent-default-model` `deepseek-account`/`deepseek-flash`/`high`, `locale` `zh`).

`start.sh` differs from the prior script by exactly one line: the release directory path from `20261218-rc4` to `20261231-rc2`. `umask 077`, `env -i` variables, HOME/DSH_HOME paths, cache path, and CLI flags are unchanged, and `PA24_WORKSPACE` remains unset in production so `home/24pa/workspace.json` binds the production workspace. Old release `/var/lib/pa24-8010/releases/20261218-rc4` is untouched.

### Isolated rehearsals before production switch

Both rehearsals ran on loopback port `18012` with isolated HOME and workspace copies under the new release directory, using `PA24_TRANSPORT=fake` to guarantee zero external Feishu delivery, and were stopped with port `18012` confirmed closed before the next step.

1. **Rehearsal 1 — fresh workspace and fresh HOME**: copied staging profile (`cp -a`), demo mode + SQLite `AGENTS.md`, `PA24_TRANSPORT=fake`. `verify-panel.mjs` passed with `panel: ok`, `bound: true`, `host`/`config`/`postgres` (SQLite ledger readiness id)/`workspace`/`vendor-cli`/`sessions` all `ok`, and `feishu` `warn` (expected for demo/fake without an account). Host log had zero lines matching error/fail/warn/skip/incompatible.
2. **Rehearsal 2 — copy of real production state**: copied `sessions`, `storages` (including production v2 `workspace.json`), `.credentials.yaml` (read only inside the isolated fake transport), and workspace `.24pa` identity/config; `pa24.db` was produced by SQLite `VACUUM INTO` from a read-only production handle for a consistent online snapshot; rehearsal `24pa/workspace.json` pointed to the rehearsal workspace. On `0.4.0-rc.2` with `PA24_TRANSPORT=fake`:
   - `verify-panel.mjs` returned `panel: ok`, all 7 readiness items `ok`, `transport.connected: true` (`name: "fake"`), `workRows: 4`, `outboxRows: 11` (matching production baseline).
   - Ledger after clean stop: `quick_check: ok`, schema `46 → 46`, `ledger-identity.json` `workspaceId` and `pa24_ledger_owner` unchanged, and **0 missing rows and 0 changes** to title/status/`active_worker_run_id`/session/parent/delivery fields across all 4 original work items, 4 worker runs, and 11 outbox rows (outbox `dedup_key`/`channel` unchanged).
   - `storages/workspace.json` in the rehearsal HOME migrated from `unit.version: 2` to `unit.version: 3` with `tables.environments` created, and `availableWorkspaces` returned non-empty `path` values for all workspaces.
   - Because `pa24_workspace_state` is keyed by workspace path and the rehearsal copy lived at a different path, first bind created a rehearsal-path row (leaving the original row intact); on second boot `snapshot().workspace.localSessionId` was `hasLocalSession: true` and `robot.open` returned that same session ID.
   - Production during both rehearsals stayed `active`, kept its v2 `workspace.json`, and passed `verify-panel.mjs`. After cutover acceptance, all rehearsal directories (including the copied `.credentials.yaml`) were deleted.

### Formal cutover and acceptance

Cutover ran at `2026-12-31 10:00:21` (Asia/Shanghai) with an `ERR` trap wired to automatic paired rollback (never triggered):

1. `systemctl stop pa24.service`; verified `MainPID=0` and no listener on `8010`.
2. Created joint quiesced backup `/var/lib/pa24-8010/rollback/pre-rc2-20261231-100018` (mode `0700`; `home/` copied with `cp -a` preserving modes, hidden files, and symlinks — including pre-migration `storages/workspace.json` v2 and quiesced `pa24.db` — plus `start.sh.before`, `old-profile-location`, `workspace-location`, `ledger.before.json`, `session.before.json`, `panel.before.json`). Pre-upgrade panel baseline had `hasLocalSession: true`, `bound: true`, `transport` `sdk-ws` connected, 7/7 readiness `ok`, `workRows: 4`, `outboxRows: 11`. Rollback path is recorded in `/var/lib/pa24-8010/releases/20261231-rc2/production-rollback-path`.
3. Atomically replaced `/DSH/24-PA/home/profiles/web` symlink (`ln -s` + `mv -Tf`) to `/var/lib/pa24-8010/releases/20261231-rc2/staging-home/profiles/web`, installed candidate `start.sh`, and `systemctl start pa24.service`.
4. Post-start hard checks all passed in ~16.5 s total script wall time:
   - `pa24.service` `active`; listening process is Node running `.../releases/20261231-rc2/.../@deepseek-ai/dsh@0.4.0-rc.2/.../lib/bin.js`; bound on `127.0.0.1:8010` only.
   - Panel `verify-panel.mjs` passed; real Feishu `sdk-ws` reconnected (`transport.connected: true`, `name: "sdk-ws"`, readiness `feishu: ok`).
   - Ledger `quick_check: ok`, schema `46 → 46`, workspace identity unchanged, `missingWork: 0`, `missingRuns: 0`, `missingOutbox: 0`, `workStatusChanges: 0` (`4/4/11` counts identical before and after).
   - Production `localSessionId` and `accessSessionId` are **identical to pre-upgrade**; `workspacePath` unchanged; `robot.open` succeeded and `hasLocalSession: true`. (`workspaceBinding` is a per-activation fence UUID by design and rotates on restart.)
   - Production `storages/workspace.json` migrated to `unit.version: 3` with `environments` table; production `24pa/workspace.json` still points to `/DSH/24-PA/home/24pa-workspace-D4V6Je`.
   - Journal since cutover contained zero lines matching error/fail/warn/skipping/incompatible.
   - After stabilization, a fresh panel snapshot saved to `panel.stable.json` in the backup directory was **byte-for-byte identical** (`diff` clean) to `panel.before.json`. Production panel remained `active` and identical after rehearsal cleanup.
5. **Browser acceptance** through the existing local SSH tunnel `http://127.0.0.1:8010` (tunnel PID `6618` preserved untouched):
   - Opened an existing non-empty production session (title intentionally omitted here) without sending any message. Session tabs `对话 / 轨迹 / 研图 / 统计` rendered.
   - Clicked `24私助工作区`: 24PA panel loaded fully (`24私助已加载`, `本地工作区 · SQLite`, `/DSH/24-PA/home/24pa-workspace-D4V6Je`), showing existing local session history and connection progress.
   - Clicked `研图`: rendered both real Workspace session cards cleanly at 87% zoom with the merge/branch legend, scope selector, search, merge, and card toolbar. Opened the graph `···` (`更多`) menu: version badge reads **`Research Graph v0.4.0-rc.2 · local-1c5f267f`**. The temporary browser tab we opened was closed after verification.

## Rollback procedure (paired restore required)

Because `0.4.0-rc.2` rewrites `storages/workspace.json` to version 3 (refused by `0.3.0-rc.4` with `version-mismatch`) and sessions that run turns can write `environment/change` events (also refused by older readers), **never roll back code/symlink alone**. Restore the joint quiesced backup:

1. `systemctl stop pa24.service`; verify `MainPID` is `0` and nothing listens on `8010`. Ensure no second Host process connects to the same ledger or Feishu `sdk-ws` app.
2. Preserve post-cutover state for inspection and restore the quiesced tree cleanly:
   ```sh
   mv /DSH/24-PA/home "/DSH/24-PA/home.post-rc2-failed-$(date +%Y%m%d%H%M%S)"
   cp -a /var/lib/pa24-8010/rollback/pre-rc2-20261231-100018/home /DSH/24-PA/home
   ```
   `/var/lib/pa24-8010/rollback/pre-rc2-20261231-100018/home/profiles/web` is the preserved symlink to `/var/lib/pa24-8010/releases/20261218-rc4/staging-home/profiles/web` (old release directory was never modified). Verify `readlink /DSH/24-PA/home/profiles/web` resolves there and `AGENTS.md`/`.24pa/ledger-identity.json` are intact.
3. `cp -a /var/lib/pa24-8010/rollback/pre-rc2-20261231-100018/start.sh.before /DSH/24-PA/start.sh` (its release path points back to `20261218-rc4`).
4. `systemctl start pa24.service`, confirm `active` and listener on `127.0.0.1:8010`, then verify with `node /var/lib/pa24-8010/releases/20261231-rc2/verify-panel.mjs 8010 journal`.
5. If real Feishu messages arrived between cutover and rollback, review inbox/outbox dedup state in the preserved failed-home copy before resuming normal use; never start both old and new stacks simultaneously against the same workspace/ledger.

## Remaining boundaries

- Research Graph `0.4.0-rc.2` is **not on npm** (npm `next` and `latest` are still `0.4.0-rc.1`) and has no Git tag/GitHub Release; it is delivered here as the `feat/dsh-0.4.0-rc.2` compatibility branch. Merging this adaptation into `main` does not publish npm or move any dist-tag. README and user-guide version references (install commands, compatibility tables, and the full-text-indexing default-off version list) intentionally stay at published `0.4.0-rc.1` in this compatibility PR so cross-document version lists do not diverge; they move together in a separate release-preparation PR, as in #127/#128. On 8010, Research Graph runs from the local candidate `.tgz` installed via `file:...` in profile `package.json`. Upgrading 8010 later to an official npm `0.4.0-rc.2` requires: (1) with the production environment (`HOME=/DSH/24-PA/home`, `DSH_HOME=/DSH/24-PA/home`, `PATH=/usr/local/bin:/usr/bin:/bin`) and the `0.4.0-rc.2` release CLI at `/var/lib/pa24-8010/releases/20261231-rc2/host/node_modules/.bin/dsh` (never `/usr/local/bin/dsh`), running `dsh plugin --profile web add @benz-ai-x/dsh-research-graph@0.4.0-rc.2 --save-exact`; (2) restarting the Host (`systemctl restart pa24.service`, after a normal stop/start check, because a running Node process does not watch profile dependency changes); and (3) verifying the loaded Research Graph badge version and Build ID change from `local-1c5f267f` to the official archive's Build ID (and `plugin list --depth=0` resolves the package from registry rather than `file:...tgz`).
- Private 24PA `0.4.0-rc.2.8010.1` is an 8010 deployment candidate only: not pushed to `benz-ai-x/dsh-24-pa` and not published to npm. Its source edits remain in `.artifacts/24pa-source/packages/24pa` and the exported patch/lockfile under `.artifacts/release-0.4.0-rc.2/deployment/`.
- `pnpm peers check` run inside the profile directory reports missing host-provided peers (`@deepseek-ai/cordis`, `@deepseek-ai/dsh-agent`, etc.); this is expected for a `hoisted` profile with `autoInstallPeers: false`, where peers resolve from the Host installation at runtime (proven by Loader boot, `plugin list`, and real Host E2E).
- Real Feishu `sdk-ws` reconnection and readiness are verified, and `lark-cli`/`wecom-cli` executability is verified (`vendor-cli: ok`), but automated acceptance deliberately sent **no real external chat messages**. Actual inbound/outbound message round-trip on Feishu, WeCom, and WeChat remains for the owner to exercise naturally.
