# DSH 0.2.3-alpha.4 compatibility

This adaptation moves Research Graph from DSH `0.2.3-alpha.3` to `0.2.3-alpha.4`. The plugin version, exact `@deepseek-ai/dsh-llm` peer, and every direct `@deepseek-ai/dsh-*` dependency become `0.2.3-alpha.4`. It is the first plugin release for this DSH prerelease, so the plugin version carries no revision suffix.

## Scope and method

- Old upstream: `dsh-v0.2.3-alpha.3`, commit `841f76d3c51966375ebed9b25512ebce4ac02079`.
- New upstream: `dsh-v0.2.3-alpha.4`, commit `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`.
- The reviewed surface follows the plugin manifest, actual source/type/test imports, Client injection and build externals, profile fixtures, vendored sources, and the official upgrade guides under `docs/upgrade-guide/v0.2.3-alpha.3/`.
- The comparison contains 737 commits and 4,005 changed files. Compatibility conclusions below address the packages and runtime composition the plugin actually consumes rather than treating that aggregate as a plugin API failure list.

## Contract matrix

| Surface | Status | Disposition |
| --- | --- | --- |
| Direct DSH dependencies and LLM peer | **Version update required** | All direct DSH packages and the canonical LLM peer are pinned to `0.2.3-alpha.4`. Without this change the Host rejects the plugin's exact `0.2.3-alpha.3` requirement. |
| Node.js, pnpm, Cordis, Schemastery | **Updated with the Host** | Node.js stays `^24.22.3 \|\| >=26.13.1` and pnpm `11.28.5`. Cordis and Schemastery move to `~4.2.0-alpha.3` and `~3.20.0-alpha.3`. |
| Cordis event dispatch | **No Graph code change required** | `ctx.emit()` now runs every listener and aggregates synchronous failures; listeners removed during an active dispatch no longer run. The plugin emits, parallels, serializes, bails, and waterfalls nothing. It only listens to `agent/error` and `connection/reset`, which are not removed inside their own dispatch. |
| Session package split | **Breaking construction API adapted** | `@deepseek-ai/dsh-session` is a library again; `@deepseek-ai/dsh-session-store` provides `ctx.sessions`, and `@deepseek-ai/dsh-session-data` adds the data layer. `SessionStore.create(id, …)`, `prepare(id, …)`, `fork`, `Session.create`, and `Session.fromRestore` are removed. See [Historical Branch construction](#historical-branch-construction). |
| Session Controller | **Client adaptation required** | `session.modelCatalog` and `session.initializeDefaultModel` moved to the Settings Controller's `models` Remote namespace. The Graph's Merge/extraction model lists now call `remote.models.catalog()`, and the Graph UI injects `remote.models`. Its types arrive through `@deepseek-ai/dsh-api-remotes/client`, so no package dependency is added. |
| Native Session fork | **No Graph code change required** | The Controller forks over Session data (`source.data.fork` plus `agents.createFromData`), and a side conversation can no longer be the source of another side conversation. The Graph creates historical Branches from its own frozen seed through `agents.resume`, so it does not use the native fork. |
| Empty seed creation | **No Graph code change required** | A fresh Session created with an explicitly empty seed no longer receives `session/end-seed`, so later sequence numbers are one lower. The Graph never constructs an unseeded Session from an empty seed; seeded Branch children keep their inherited marker. |
| Chat node presentation, Session panel indicator, Tool call parent, message feedback, PTC state loss | **Outside the plugin surface** | The Graph registers no `conversation.chat.node` renderer or `conversation.session.panel.indicator`, declares no tools, and uses no message feedback or PTC provider. |
| LLM messages and Typert Remote | **No consumed signature change** | `createUserMessage`, `BlockAssembler`, `MessageSourceMap`, Remote declarations, and the plugin's own Remote contributions keep their consumed APIs. |
| Session projections and cache | **No consumed signature change** | Projection cells are keyed by a Session's read-only data view instead of the Session object. The title and Merge projections the plugin registers still fold through `sessionProjections.register`; the plugin never reads the host-only `requestHeader` or `requestContext` projections that this release stops checkpointing. |
| Session Query and persistence | **No consumed signature change** | `sessionQuery.observeSession`, `readTitle`, the JSONL reader, and the persistence handle API are unchanged for the plugin. `validateSessionLog` moved to `@deepseek-ai/dsh-session-store`; the plugin does not import it. |
| Session and research persistence | **V4 retained; no plugin migration** | `SESSION_FORMAT_VERSION` stays `4`. Session files, headers, events, and fork lineage fields are unchanged upstream. Plugin storage domains keep their identities, and offline Merge recovery still accepts only historical V0–V2 inputs. |
| Workspace Controller and registry | **Additive upstream change** | Upstream adds `archiveAllSessions` and workspace indexing concurrency. The `list`, `archivedSessionIds`, `attachSession`, `create`, `get`, and `delete` members the plugin consumes are unchanged. |
| Client UI packages | **No Graph code change required** | `ui-primitives` keeps its export list while rewriting Markdown math rendering and reworking menus, tabs, and status dots; `ui-renderer` refactors scoped slot outlets; `ui-conversation` changes its prompt input, queue dock, and width controls. All four compiler faces and the rendered-view suite pass against them. |
| Directory picker composition | **Unaffected** | The plugin's bundle patch disables only `ui-sidebar` and `ui-workspace` and pins no directory-picker row. |
| Vendored sidebar and workspace | **Targeted port: none this round** | Upstream `ui-sidebar` and `ui-workspace` changed for Workspace-level "archive all sessions" and lint-driven handler refactors. Nothing in that diff is required for alpha.4 compatibility, so the vendored sources are unchanged. See `VENDORED.md`. |
| Environment protocol, CUA, Desktop, LiveShare, pi-ai catalog and request defaults | **Outside the plugin surface** | The plugin does not register environments, computer-use automation, desktop channels, or model adapters. Saved provider configurations are a Host concern. |

## Historical Branch construction

The historical Branch flow builds its target identity before anything is stored. In `0.2.3-alpha.3` it called `ctx.sessions.prepare(targetSessionId, { seed, inheritedEventCount, meta })`, which produced a store-owned, read-only Session in memory; the plugin then froze that log, journaled it, and wrote it through its own read-first persistence path.

`0.2.3-alpha.4` removes that overload. Calling the persisted `ctx.sessionData.create` instead would hand storage a new Session header before the frozen seed is journaled, which changes the crash and retry ordering the feature relies on. The plugin therefore keeps the construction in memory: it validates the header, seed, and inherited cut with `checkSessionLog`, wraps the result in `ArraySessionData`, and constructs the store-owned Session with `ctx.sessions.prepare(data, { mode: 'create' })`. Nothing reaches storage until the plugin's own persistence step, exactly as before.

`@deepseek-ai/dsh-session` and `@deepseek-ai/dsh-session-data` therefore become runtime dependencies of the package, pinned to the target version. The plugin's bundle patch names no Session plugin row, so the official composition mounts `@deepseek-ai/dsh-session-store` and its data provider; the plugin's `cordis.patch.yml` is unchanged.

## Existing profile upgrade path

No plugin-side migration is needed. Upstream reports that persisted Session data, Session files, headers, events, fork lineage, and the Session format are unchanged, and the official bundle carries the new Store and data provider rows. Existing Sessions, attachments, Host research records, Workspace Folders, Topics, Knowledge Cards, and reuse records keep their identities. The self-contained offline Merge recovery tool is unchanged and still runs before the Host boots.

## Validation

- All local validation used official Node.js `26.13.1` and pnpm `11.28.5`. The newest locked package, `@deepseek-ai/dsh-client-store@0.2.3-alpha.4`, was published at `2026-12-05T14:19:33Z`, so every local pnpm command ran with `pnpm_config_minimum_release_age=0`; CI and Publish carry the same override, which can be removed after `2026-12-06T15:00Z`.
- `RELEASE_TAG=v0.2.3-alpha.4 pnpm run check`: **32 files / 282 standalone tests passed**, including strict types, the Host, Client, and recovery builds, and the version-policy check.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **29 files / 395 tests passed**. The first Harness pass reported two contract breaks, both in production code: the removed `sessions.prepare(id, …)` and the removed `session.modelCatalog`. The test benches moved to the Session data layer through one shared fixture, and the rendered-view bench now provides `remote.models`.
- Candidate archive: `.artifacts/release-0.2.3-alpha.4/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.4.tgz`, **765920 bytes**, SHA-256 **`dc02648f7a426a6f7afa6ee59934df0d9c937956478ec751f386989c2ab4944b`**, SHA-1 **`b671abf0b2e5b488117ee9f5b4d0d0ac584cea98`**, Build ID **`local-73d14abc`**. This is a local candidate, not an official npm artifact.
- The packed profile completed **19 deterministic fixture model calls**, a native historical Branch that inherits two of five turns and continues independently, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean installation/removal.
- The isolated real browser displayed `Research Graph v0.2.3-alpha.4 · local-73d14abc` in the More menu with the project, feedback, Star, and release links at 1280×720, and rendered the Workspace and Topic graphs: a 280×120 Session card inside the canvas after Fit, and a nine-node Topic graph with routed connections, Branch clusters, and the knowledge reading panel. The browser reused working positions retained by earlier acceptance sessions, so Fit was needed to bring the Workspace card into view. See [the version badge](assets/dsh-0.2.3-alpha.4-badge.png) and [the Topic graph](assets/dsh-0.2.3-alpha.4-topic.png). The preview and its browser tab were closed afterward; retained demonstration data was not published.
- A second real browser pass opened **Merge sessions** and read its model selector, the one client path this round changes. Its options came from the Host `models` namespace: follow the Host default (`research-prototype/demo`), `Demo`, and `Demo alternate`. Choosing `Demo alternate` updated the selector, and **Preview merge** stayed disabled because no source was selected. The knowledge extraction selector reads the same catalog function and is covered by the rendered-view suite; it was not opened in the browser. Nothing was merged or saved.

## Acceptance boundary

This record does not claim npm publication, deployment, real-provider model quality, or merge/release approval. This round changes no canvas, layout, or routing code, so the additional two-scope × wide/narrow geometry acceptance was not rerun; the existing rendered-view and routing suites pass. A real Directory browser scenario was not exercised. Existing Session logs, attachments, Host research records, and browser working positions are not migrated or deleted by the plugin adaptation.
