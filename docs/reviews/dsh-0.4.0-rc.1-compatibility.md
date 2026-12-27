# DSH 0.4.0-rc.1 compatibility

This adaptation moves Research Graph from DSH `0.3.0-alpha.1` to `0.4.0-rc.1`. The plugin version, exact `@deepseek-ai/dsh-llm` peer, and every direct `@deepseek-ai/dsh-*` dependency become `0.4.0-rc.1`. It is the first plugin release line for this DSH prerelease, so the plugin version carries no revision suffix.

## Scope and method

- Old upstream: `dsh-v0.3.0-alpha.1`, commit `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90`.
- New upstream: `dsh-v0.4.0-rc.1`, commit `a27af8b2726eccfcbdbffc1c79b5100248bb81bc`.
- The reviewed surface follows the package manifest, actual source/type/test imports, Client injection and build externals, profile fixtures, vendored sources, persistence declarations, and the official upgrade guides added between the two tags.
- The comparison contains 1,323 commits and 10,063 changed files. Compatibility conclusions address the packages and runtime composition the plugin consumes rather than treating that aggregate as a plugin API failure list.
- The dependency-only standalone build and all 290 standalone tests pass. The first source-facing Harness check then exposed the real Host and Client drift that standalone ambient declarations cannot detect; the first Harness run exposed two additional runtime failure groups.

## Contract matrix

| Surface | Finding | Required disposition |
| --- | --- | --- |
| Direct DSH dependencies and LLM peer | **Version update required** | Pin all direct DSH packages and the canonical LLM peer to `0.4.0-rc.1`; the previous exact peer is rejected by the new Host. |
| Node.js and pnpm | **Unchanged** | Node.js remains `^24.22.3 \|\| >=26.13.1`; pnpm remains `11.28.5`. |
| Cordis and Schemastery | **Version update required** | Move to `~4.3.0` and `~3.21.0`, matching the target Harness. |
| Cordis associated service keys | **Breaking key syntax migrated** | Use `remote:<namespace>` and `uiSession:sessionStatus` in injection and service-key APIs while retaining dotted property reads. The target runtime's dot normalization is only a temporary compatibility layer. |
| Cordis listener options | **No consumed boolean shorthand** | No plugin `ctx.on` or `ctx.once` call passes a boolean third argument. |
| Workspace environments on the Host | **Breaking API and behavior adapted** | Replace `Workspace.path` with the main directory of `defaultEnvironmentId`. Preserve formal membership before directory fallback and the existing first-registry-order resolution when several Workspaces share a directory. |
| Workspace environments on the Client | **Additive wire/state requirements** | Keep `WorkspaceView.path`, which still carries the default environment's main directory; supply `defaultEnvironmentId` and independent environment sources in implementations and fixtures. |
| Vendored `UiWorkspace` replacement | **Public service expanded** | Because the package disables the official Workspace UI, port the consumed `editProject` / Edit Workspace environment flow and preserve `atSeq` through native fork calls; a rename-only alias would leave current Host callers broken. |
| Workspace identity | **Ids are authoritative** | Duplicate titles are now valid and several Workspaces may share a main directory. Keep persisted arrangements and explicit actions id-keyed; separate formal Workspace ownership from the plugin's documented directory-fallback scope behavior. |
| Workspace membership restoration | **Runtime regression reproduced** | The removed `Workspace.path` made restoration return an empty set. Restore canonical-directory matching through the environment registry and retain idempotent interrupted recovery. |
| Reuse target recovery | **Removed API reproduced at runtime** | Replace `sessionController.page` with the equivalent empty `events` read so authoritative missing-session errors retain their meaning without activating the target or returning source text. |
| Native Session content search | **Unary API removed** | Replace the vendored `ctx.sessions.search` workflow with the streamed Session search contract and the current `SessionSearchItem` type. This is separate from the package-owned `sessionGraphSearch` Remote. |
| LLM message-source declarations | **Declaration merge moved** | Merge `MessageSourceMap` into `@deepseek-ai/dsh-llm/types`; runtime message envelopes and the `dsh-session-graph` provenance string remain unchanged. |
| Agent and Session construction | **Existing public calls retained under stricter rules** | Historical Branch uses in-memory prepared data followed by `agents.resume`; ordinary creation does not pass a forbidden seed to `agents.create`. Existing construction and recovery tests remain mandatory. |
| Fork boundaries and persistence | **Stored-prefix rules tightened** | Historical Branch must calculate its turns, source hash, and inherited cut from the stored prefix, excluding an in-memory `interrupted` closer added by a cold read. The plugin does not call `SessionPersistence.create` with the removed `parentSource.events` field. |
| Session history events | **New same-version event** | `environment/change` records a saved environment identity. Existing discussion readers must ignore it as a non-discussion event and retain exact event boundaries. |
| Session and research persistence | **V4 retained; no plugin migration** | `SESSION_FORMAT_VERSION` stays `4`. Plugin storage identities and offline Merge recovery input generations remain unchanged. |
| Workspace storage | **Host migration to version 3** | The Host moves Workspace paths into environments and preserves Workspace and Session identities. No plugin-side storage rewrite is required. |

## Compiler-face policy

The target's LLM `/types` augmentation and its root barrel produce an upstream-internal `TS2308` when a consumer checks declaration internals more strictly than the Harness itself. The standalone, Host, and Client source faces therefore retain the target Harness's own `skipLibCheck` setting; every plugin call is still checked against the declarations consumed by that face. Published Host and Published Client faces keep `skipLibCheck: false`, so the package's emitted declarations retain strict library validation. No upstream source is patched and library checking is not disabled globally.

## Existing profile upgrade and rollback

The first target Host start migrates the Workspace storage domain to version 3 and creates one environment per existing Workspace. Earlier releases refuse that rewritten store. A Workspace Session that runs a turn can also contain the new required-on-read `environment/change` event; older Session readers reject that log. Users who may roll back must stop the Host and restore the prior Workspace and schedule stores and affected Session logs from a pre-upgrade backup.

Research Topics, Knowledge Cards, Workspace Folders, Branch Origins, Merge projections, reuse records, arrangements, and browser working positions retain their plugin-owned identities. The adaptation does not rewrite those records or the self-contained offline Merge recovery executable.

## Initial compatibility evidence

- `pnpm run check` on the pre-adaptation baseline: **33 files / 290 standalone tests passed**.
- Target Harness preparation: frozen installation, native build, Host and Client library builds, and Web build completed on the exact target tag.
- After the dependency bump, the standalone typecheck and **33 files / 290 tests** still passed.
- The first four-face Harness type check passed both published faces and exposed the source-facing Workspace, history, LLM declaration, and native Client Search errors described above.
- The first Harness run passed **399 of 405 tests**. The six failures were three Reuse recovery cases caused by the removed `page` method and three Workspace restoration cases caused by the removed `Workspace.path`; the other **28 files**, including Historical Branch, Merge, knowledge, projections, and rendered views, passed.

## Final validation

- All package installation and validation commands ran with `pnpm_config_minimum_release_age=0` because the target packages were published inside the 24-hour policy window. CI and Publish retain the same temporary override.
- `pnpm run check`: **33 files / 291 standalone tests passed**, including source types, Host, Client and recovery builds, and the version-policy check.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: Host, Client, Published Host, and Published Client types matched Harness `0.4.0-rc.1`; **32 files / 438 Harness tests passed**. The exact target checkout was rebuilt before this run, including native, Host and Client libraries, and Web.
- Candidate archive: `.artifacts/benz-ai-x-dsh-research-graph-0.4.0-rc.1.tgz`, **788113 bytes**, SHA-256 **`2579f7c597275034cfa12a004487e032b0c8a99ad9c22fd36a1ae8a235eb60d4`**, Build ID **`local-fca1cb5a`**. This is a local candidate, not an official npm artifact.
- The packed profile passed installation and removal and completed **19 deterministic fixture model calls**, a native Historical Branch inheriting two of five turns with independent continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, and restart persistence.
- The isolated real browser displayed **`Research Graph v0.4.0-rc.1 · local-fca1cb5a`** and rendered the Workspace graph. At 43% the existing level-of-detail pass hides card text; at 100% titles, summaries, status, minimap, and relation legend render normally. See [the Workspace graph](assets/dsh-0.4.0-rc.1-workspace.png).
- Both the Workspace menu and the native Session panel Environment row opened Edit workspace. A duplicate Workspace title saved successfully and two same-title Workspaces remained distinct by id. The fourth directory flow added a folder; reordering it to main, saving, removing it, and restoring the original directory all completed through the real Host. See [Edit workspace](assets/dsh-0.4.0-rc.1-edit-workspace.png).
- Native sidebar `searchStream` returned CJK title and body hits with Workspace labels and snippets, and presented the incomplete-index status. Opening a result navigated to the expected Session.
- A browser-created Historical Branch inherited turns 1–2, opened with **2 turns / 2 steps**, retained its Workspace and Topic relationships, and left the five-turn source unchanged.
- The cross-workspace Topic showed A/B Sessions in different Workspaces and the Merge relation. A second browser-created Merge used those two sources, the separate research-hub Workspace, and the selected Demo model, completed **1 turn / 1 step**, and retained **Merge · 2 sources** after a full page reload.
- At 390px, Fit worked, card text remained readable, and the left sidebar drawer opened and closed correctly. See [the narrow drawer](assets/dsh-0.4.0-rc.1-narrow.png). The browser tab and preview were closed afterward; retained demonstration data was not published.

## Acceptance boundary

This record does not claim merge/release approval, npm publication, deployment, or real-provider model quality. The adaptation changes no canvas layout or edge-routing algorithm, so the complete two-scope × wide/narrow geometry matrix was not rerun; the existing rendered-view and routing suites pass. A real Directory browser scenario and a non-owner remote-access role were not exercised. Existing Session logs, attachments, Host research records, and browser working positions are not migrated or deleted by the plugin adaptation.
