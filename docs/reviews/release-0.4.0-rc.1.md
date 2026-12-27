# DSH Research Graph 0.4.0-rc.1 release acceptance

This is the first plugin release for DSH `0.4.0-rc.1`, so the plugin uses the full target version without a revision suffix. The exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency are pinned to DSH `0.4.0-rc.1`; Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`; Cordis and Schemastery move to `~4.3.0` and `~3.21.0`.

The matching Host is official `dsh-v0.4.0-rc.1`, commit `a27af8b2726eccfcbdbffc1c79b5100248bb81bc`. The compatibility analysis is in [dsh-0.4.0-rc.1-compatibility.md](dsh-0.4.0-rc.1-compatibility.md).

## Scope

- Compatibility [PR #127](https://github.com/benz-ai-x/dsh-research-graph/pull/127) passed both final review axes with zero remaining findings and merged ordinarily as **`fc7e3d8964d84ebadb1d835077d08c90326c66ad`**. Its merge tree is identical to reviewed head `124c99ce8b6126adfbec5d6e9288712462b666d3`. PR CI passed Node.js 24, Node.js 26, and Matching DSH release in [run 52085066015](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/52085066015); post-merge main CI [run 52085562895](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/52085562895) passed the same three, followed by final HANDOFF documentation CI [run 52085642754](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/52085642754).
- Host Workspaces resolve their default environment's main directory through `workspaceRegistry.environments`. Formal membership remains id-based, with the documented directory fallback for scopes and explicit restoration. Edit workspace covers titles and ordered environment resources, duplicate titles, a fourth directory-picker flow, and blank realignment.
- Historical Branches calculate turns, source hashes, cuts, and seeds only from stored Session events. A cold read's synthetic `interrupted` closer cannot become inherited history. Reuse recovery uses an empty `sessionController.events` read without activating its target.
- Native Session search uses `searchStream` with incremental result batches, archived filters, title and body highlights, and index availability/completeness states. Cordis associated service keys use colon syntax, and LLM map declarations merge into `@deepseek-ai/dsh-llm/types`.
- Source compiler faces follow the target Harness declaration policy while Published Host and Published Client retain strict library checking. No canvas layout or edge-routing algorithm, research-domain schema, or offline recovery output generation changes are included.
- The temporary `pnpm_config_minimum_release_age` override remains in CI and Publish because the target packages were published inside the 24-hour policy window during adaptation and release preparation.

## Candidate validation

- `RELEASE_TAG=v0.4.0-rc.1 pnpm run check`: **33 files / 291 standalone tests passed**, including release policy, source types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **32 files / 438 tests passed**. The exact target Host was rebuilt before validation and its declaration freshness check reported no stale outputs.
- Final release candidate: `.artifacts/release-0.4.0-rc.1/candidate/benz-ai-x-dsh-research-graph-0.4.0-rc.1.tgz`, **788249 bytes**, SHA-256 **`b2e9f0f9054cb347f3a8056ed25319ff6c3572915776796e39a530d45a333a2a`**, SHA-1 **`d266dd8382e7d252a33ec5a247bd2dd4e6c778e9`**, Build ID **`local-fca1cb5a`**. These are local-candidate values, not official npm artifact values.
- The archive contains 13 files. Direct inspection confirmed plugin version `0.4.0-rc.1`, exact LLM peer `0.4.0-rc.1`, every direct DSH dependency at `0.4.0-rc.1`, the unchanged Node.js range, and the updated install command in both READMEs.
- The final archive independently passed **19 deterministic fixture model calls**, a native Historical Branch inheriting two of five turns with independent continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean installation/removal.
- The isolated real browser displayed **`Research Graph v0.4.0-rc.1 · local-fca1cb5a`** and rendered Workspace and Topic graphs. It verified both Edit workspace entries, duplicate titles, environment resource updates, CJK streamed search, a Historical Branch with **2 turns / 2 steps**, a cross-workspace Merge with **1 turn / 1 step** and durable **Merge · 2 sources** after reload, and the 390px sidebar drawer. Screenshots: [Workspace graph](assets/dsh-0.4.0-rc.1-workspace.png), [Edit workspace](assets/dsh-0.4.0-rc.1-edit-workspace.png), [narrow drawer](assets/dsh-0.4.0-rc.1-narrow.png).

## Release boundary

The fixed model smoke and browser acceptance do not establish real-provider model quality. The release does not claim deployment, a real Directory browser scenario, a non-owner remote-access role, arbitrary dense graph routing, or full vendored UI re-synchronization. The two-scope × wide/narrow geometry pass was not rerun because no canvas, layout, or routing code changed. Publishing uses npm `next`; no `latest` promotion is included.

Existing profiles need no plugin-side migration. The Host upgrades Workspace storage to v3, and Workspace Sessions that run a turn may contain `environment/change`; older Hosts cannot read those rewritten stores or events. Rolling back requires stopping the Host and restoring pre-upgrade Host data. Plugin research records and offline recovery output generations are unchanged.

## Publication

Release preparation and official npm artifact verification are pending. This section will record the preparation PR, merge commit, annotated tag, Publish run, official archive digests, provenance, and independent packed-profile result after publication.
