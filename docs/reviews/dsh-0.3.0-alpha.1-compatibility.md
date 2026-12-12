# DSH 0.3.0-alpha.1 compatibility

This adaptation moves Research Graph from DSH `0.2.3-alpha.4` to `0.3.0-alpha.1`. The plugin version, exact `@deepseek-ai/dsh-llm` peer, and every direct `@deepseek-ai/dsh-*` dependency become `0.3.0-alpha.1`. It is the first plugin release line for this DSH prerelease, so the plugin version carries no revision suffix.

## Scope and method

- Old upstream: `dsh-v0.2.3-alpha.4`, commit `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`.
- New upstream: `dsh-v0.3.0-alpha.1`, commit `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90`.
- The reviewed surface follows the plugin manifest, actual source/type/test imports, Client injection and build externals, profile fixtures, vendored sources, persistence declarations, and the official upgrade guides added under `docs/upgrade-guide/v0.2.3-alpha.4/`; upstream has no separate `v0.3.0-alpha.1` guide directory at this tag.
- The comparison contains 744 commits and 3,763 changed files. Compatibility conclusions address the packages and runtime composition the plugin consumes rather than treating that aggregate as a plugin API failure list.
- A read-only TypeScript probe against the new Harness declarations initially reported three Host errors and zero Client errors: one unbound `ArraySessionData` construction and two Merge origin types. Projection readiness and rewind eligibility required behavioral review beyond those diagnostics.

## Contract matrix

| Surface | Status | Disposition |
| --- | --- | --- |
| Direct DSH dependencies and LLM peer | **Version update required** | All direct DSH packages and the canonical LLM peer are pinned to `0.3.0-alpha.1`; the previous exact peer is rejected by the new Host. |
| Node.js and pnpm | **Unchanged** | Node.js remains `^24.22.3 \|\| >=26.13.1`; pnpm remains `11.28.5`. |
| Cordis and Schemastery | **Version update required** | Both move to alpha.4: `~4.2.0-alpha.4` and `~3.20.0-alpha.4`. Their consumed source contracts have no additional plugin adaptation in this diff. |
| Session Data service binding | **Breaking construction API adapted** | `ArraySessionData` and `ReadonlyArraySessionData` require the creating `sessionData` service as their second argument. Historical Branch passes `this.ctx.sessionData`, its enclosing inject explicitly includes `sessionData`, and the in-memory-before-journal ordering is unchanged. |
| Session State Map and Projection registration | **Breaking lifecycle adapted** | State registration moves to `ctx.sessionData`; `sessionProjections.register()` is asynchronous. The existing optional injection now awaits registration before publishing the Merge service. Test fixtures mount the data provider before the Store. |
| Projection reads and cache | **Removed APIs migrated** | Merge reads use `getProjections` and propagate a stopped unit's error. Cache reads use `getProjectionsFromCache`; log replay uses service-bound in-memory data and `getProjections`. `sessionProjectionCache.write(session)` and Merge `stateVersion: 1` remain unchanged. |
| `origin: 'rewind'` | **Behavior and type adaptation required** | Rewind Sessions are eligible for the existing Canvas workflows. Subagent and side Sessions remain excluded. Merge target/source contracts use the complete upstream `SessionOrigin` union. |
| Session Controller and projections on the Client | **No Client source change required** | `SessionListState`, `refreshProjections`, summary rows, projection values, and Subagent addresses retain their consumed forms. `SessionSnapshot.removed` and batched publication semantics do not change the Graph derivation. |
| Agent creation and Subagent providers | **No Graph code change required** | `agents.resume` retains the historical Branch call signature. Upstream's provider-local continuable-fork refactor is internal to Subagent creation; the plugin consumes the resulting catalog and lineage facts. |
| Workspace Controller and registry | **No consumed signature change** | Workspace membership, archive facts, and the archive-all endpoint retain their consumed APIs. The `workspace-root/change` environment-to-host rename does not alter the `cwd` read by the plugin. |
| LLM messages and Typert Remote | **No consumed signature change** | `createUserMessage`, `BlockAssembler`, `MessageSourceMap`, Remote declarations, and `remote.models.catalog()` remain compatible. Declarative `agents:` configuration was removed upstream but is absent from this package's profiles and fixtures. |
| Client UI packages | **No Graph code change required** | Layout width persistence, additive HoverCard options, Markdown presentation, and live-stream publication changes retain the interfaces used by the Graph. |
| Vendored sidebar and workspace | **Unchanged sources** | The diff is empty for `ui-sidebar/src`, `ui-workspace/src`, and `default-workspace.ts`. The shared Canvas predicate admits rewind without editing the vendored files. See `VENDORED.md`. |
| Session and research persistence | **V4 retained; no plugin migration** | `SESSION_FORMAT_VERSION` stays `4`; the rewind origin is a same-version additive header value. Research domains keep their identities. Upstream Projection Cache domain v7 accepts v3–v6. Offline Merge recovery still accepts only historical V0–V2 inputs. |
| Storage JSON | **Existing records remain readable** | Per-record documents are now written compactly; the reader still accepts indented documents. Plugin storage schemas and identities are unchanged. |

## Historical Branch construction

The historical Branch flow still constructs its target identity and complete inherited prefix in memory before writing anything. In `0.3.0-alpha.1`, the array data must be bound to the live Session Data service:

```ts
const data = new ArraySessionData(checkSessionLog(
  targetSessionId,
  header,
  inheritedEvents,
  inheritedEventCount,
  'snapshot',
), ctx.sessionData)
const child = ctx.sessions.prepare(data, { mode: 'create' })
```

The prepared log is frozen and journaled before the package's read-first persistence step. Only then does the existing `agents.resume` and Workspace attachment path run. Tests cover inherited queued-input cancellation, identical retry identity, persistence and restart recovery, continuation, and a rewind source.

## Projection readiness and reads

`ctx.sessionProjections.register()` now hands off asynchronously through `ctx.sessionData`. The plugin retains its optional Host composition: within the existing Projection injection, it awaits registration and only then injects and publishes the Merge service. A lightweight Host without the Projection capability is not given a new global hard dependency.

Merge capture reads use `getProjections(session, ['sessionGraphMerge'])`; an `error` in the selected snapshot is rethrown so a stopped Merge unit keeps the failure semantics of the previous direct state read. The notification listener remains `onChanged`, now under the upstream per-driven-event publication contract.

The removed `cachedSnapshot` and `coldSnapshot` test calls are replaced respectively by `getProjectionsFromCache` and a service-bound in-memory replay followed by `getProjections`. Durable Merge restart coverage remains in place.

## Rewind semantics

Upstream lists a rewind child like an ordinary Session and archives its source. Research Graph therefore admits `rewind` anywhere it already admits a Canvas Session: Workspace rows and scopes, Topic references, Discussion Search, Historical Branch sources, and Merge sources. Subagent and side Sessions remain ineligible.

When the archived source is absent from the visible Workspace graph, the rewind child is a scope-relative Root Session and has no Branch edge to that missing source. A visible Host parent still follows the existing Branch rule. A rewind child is not an independent Merge target because its Host parent invalidates target independence; this check is unchanged.

## Existing profile upgrade and rollback

No plugin-side migration is needed. Existing Session logs, attachments, Workspace Folders, Topics, Knowledge Cards, reuse records, arrangements, and browser working positions retain their identities. The offline Merge recovery executable remains self-contained and its accepted input range is unchanged.

A rewind record is a V4 header value understood by the new Host. Older DSH V4 validators accept only `subagent` and `side`, so a profile containing newly created rewind Sessions cannot be rolled back to those older validators without those Sessions being rejected. This is an upstream persistence boundary, not a plugin migration.

## Validation

- All package installation and validation commands ran with `pnpm_config_minimum_release_age=0`: the newest direct target package, `@deepseek-ai/dsh-client-store@0.3.0-alpha.1`, was published at `2026-12-11T14:07:23.741Z`, still inside the 24-hour policy window. CI and Publish carry the same temporary override.
- `pnpm run check`: **33 files / 290 standalone tests passed**, including strict types, Host, Client and recovery builds, and the version-policy check.
- Focused Harness regression passes covered Projection registration and cache replay, Topic references, Search, Historical Branch construction and rewind eligibility. The first Historical Branch pass exposed the missing `sessionData` injection; after adding it, its **10 tests passed**.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: Host, Client, Published Host, and Published Client types all matched Harness `0.3.0-alpha.1`; **30 files / 405 Harness tests passed**. The checkout remained on the exact target tag and the freshness check reported no stale `lib` outputs.
- Candidate archive: `.artifacts/release-0.3.0-alpha.1/candidate/benz-ai-x-dsh-research-graph-0.3.0-alpha.1.tgz`, **771960 bytes**, SHA-256 **`427113018c3ad2d3c6b117c3fe0e0b738212c17606cebaa186ce6e79baada99e`**, Build ID **`local-76d6f5eb`**. This is a local candidate, not an official npm artifact.
- The packed profile passed installation and removal and completed **19 deterministic fixture model calls**, a native Historical Branch inheriting two of five turns with independent continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, and restart persistence.
- The isolated real browser displayed `Research Graph v0.3.0-alpha.1 · local-76d6f5eb` at 1280×720 and rendered Workspace and Topic graphs. A Historical Branch inherited the first turn, preserved its Topic reference, and continued independently to **2 turns / 2 steps**. A new cross-workspace Merge used two explicit sources and the separate research-hub Workspace, completed its demo answer, and still displayed **Merge · 2 sources** after a full page reload. See [the version badge](assets/dsh-0.3.0-alpha.1-badge.png) and [the Topic graph](assets/dsh-0.3.0-alpha.1-topic.png).
- The standard preview does not mount the experimental rewind plugin, so the acceptance explicitly enabled the official `client-ui-rewind` package in the isolated profile. Retracting the Historical Branch's second prompt produced a rewind child with one retained turn and no inherited-history divider; the source was archived. The child `session-e713188f-0fba-4744-85e0-565cefbb6a37` appeared as an independent Canvas Session, and Discussion Search returned and opened that exact identity. The 390px responsive sidebar drawer opened and closed correctly. The browser tab and preview were closed, and the experimental package was removed afterward; retained demonstration data was not published.

## Acceptance boundary

This record does not claim merge/release approval, npm publication, deployment, or real-provider model quality. The adaptation changes no canvas, layout, or routing code, so the additional two-scope × wide/narrow geometry acceptance was not rerun; the existing rendered-view and routing suites pass. A real Directory browser scenario was not exercised. Existing Session logs, attachments, Host research records, and browser working positions are not migrated or deleted by the plugin adaptation.
