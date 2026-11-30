# DSH 0.2.3-alpha.3 compatibility

This adaptation moves Research Graph from DSH `0.2.3-alpha.2` to `0.2.3-alpha.3`. The plugin version, exact `@deepseek-ai/dsh-llm` peer, and every direct `@deepseek-ai/dsh-*` dependency become `0.2.3-alpha.3`.

## Scope and method

- Old upstream: `dsh-v0.2.3-alpha.2`, commit `4b399c39a6d1479cd84ca591b4d7c88e24d38a96`.
- New upstream: `dsh-v0.2.3-alpha.3`, commit `841f76d3c51966375ebed9b25512ebce4ac02079`.
- The reviewed surface follows the plugin manifest, actual source/type/test imports, Client injection and build externals, profile fixtures, vendored sources, and the official upgrade guides under `docs/upgrade-guide/v0.2.3-alpha.2/`.
- The comparison contains 1,150 commits and 6,033 changed files. Compatibility conclusions below address the packages and runtime composition the plugin actually consumes rather than treating that aggregate as a plugin API failure list.

## Contract matrix

| Surface | Status | Disposition |
| --- | --- | --- |
| Direct DSH dependencies and LLM peer | **Version update required** | All direct DSH packages and the canonical LLM peer are pinned to `0.2.3-alpha.3`. Without this change the Host rejects the plugin's exact `0.2.3-alpha.2` requirement. |
| Node.js | **Unchanged** | The supported range remains `^24.22.3 \|\| >=26.13.1`. |
| pnpm, Cordis and Schemastery | **Updated with the Host** | pnpm moves to `11.28.5`; Cordis and Schemastery move to `~4.2.0-alpha.2` and `~3.20.0-alpha.2`. Their source trees have no relevant differences. Zod remains `4.6.6`. Expired alpha.2 release-age overrides are removed from CI and Publish. |
| React | **Breaking runtime and type update adapted** | Web and Desktop now supply React 19.3. The plugin builds against React 19 types, keeps React external, supplies initial ref values, and updates nullable `RefObject` consumers. The removed `react-dom/test-utils` alias is deleted. |
| Client package roots | **Compatibility retained** | Official DSH tests guarantee that published root types and browser module-table imports match `/client`. Harness tests alias the exact `ui-primitives` and `ui-slots` roots to their Client source entries because Node's package root now exports only an empty Host `apply`. |
| `origin: 'side'` | **Behavior adaptation required** | Side Conversations are excluded from Canvas Sessions. They do not become Canvas Sessions, Branches, Merge sources, historical Branch sources, Discussion Search candidates, or new Topic References. Their source parent is not a Branch. Existing Topic References remain saved and read as unavailable to the direct-discussion workflow. |
| Vendored sidebar/workspace | **Targeted port** | Port the Canvas-eligible ancestor row lookup, side filtering, sidebar animation state, HOC children selectors, and mount-independent DOM containment. Workspace Folders and all marked local deltas remain intact. See `VENDORED.md`. |
| Conversation Views | **No Graph code change required** | Focus values become tagged unions, but the Graph neither parses focus strings nor calls `openView`. The newly supplied request-inspection hook remains unused. |
| LLM messages and Typert Remote | **No consumed signature change** | `createUserMessage`, `BlockAssembler`, `MessageSourceMap`, Remote declarations, Session binding and prompt admission files retain their consumed APIs. The new LLM failure code and cross-realm JSON handling are additive for this plugin. |
| Session projections and Workspace | **No consumed signature change** | Projection/cache, stats, turn outline, token, goal, Workspace Client and `default-workspace` sources are unchanged. Subagent catalog identity and mode checks remain in place. |
| Session/research persistence | **V4 retained; no plugin migration** | Session format remains V4, with `side` added to the Header origin union. Plugin storage domains retain their identities. Offline Merge recovery still accepts only historical V0–V2 inputs. |
| Optional SQLite Session provider | **Upstream migration outside the plugin** | Only profiles replacing default JSONL with SQLite are affected. The upstream schema-1→3 upgrade is irreversible by older DSH releases and needs the documented database/WAL/SHM backup. The plugin does not perform that migration. |

## Validation

- All local validation used official Node.js `26.13.1` and pnpm `11.28.5`. `pnpm install --frozen-lockfile` passed without a release-age override.
- `pnpm run check`: **32 files / 282 standalone tests passed**, including strict types, Host/Client/recovery builds, side-origin graph rules and Workspace filtering.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **29 files / 394 tests passed**. This includes real Host side-Session rejection in Discussion Search, Topic references and historical Branch preparation. The first rendered-view round exposed the new `useInspectRequest` injection; the test bench now supplies it and uses the tagged Conversation Focus type. Disabled-generation waits are explicit instead of relying on event timing. The PR's cancellation failure was reproduced through its exact focused test and fixed by waiting for model availability and the busy-state cancel action; the focused loop passed 10/10 before the complete suite.
- Candidate archive: `.artifacts/benz-ai-x-dsh-research-graph-0.2.3-alpha.3.tgz`, **761271 bytes**, SHA-256 **`7bec8e13caf7b99ec2d2f5178f58c99c769a39369a735b81d39c94263668e8cb`**, Build ID **`local-265def00`**. This is a local candidate, not an official npm artifact.
- The packed profile completed **19 deterministic fixture model calls**, historical Branch continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean install/removal.
- The isolated real browser rendered Workspace and Topic graphs, displayed `Research Graph v0.2.3-alpha.3 · local-265def00`, and passed Fit, Session inspection, Original actions, 390px narrow-container reading and sidebar open/close. The browser tab and preview process were closed afterward; retained demonstration data was not published.

## Acceptance boundary

This record does not claim npm publication, deployment, real-provider model quality, or merge/release approval. A real Directory browser scenario was not exercised; the Directory paths are covered by the standalone and Harness suites. Existing Session logs, attachments, Host research records, and browser working positions are not migrated or deleted by the plugin adaptation.
