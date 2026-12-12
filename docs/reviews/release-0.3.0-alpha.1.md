# DSH Research Graph 0.3.0-alpha.1 release acceptance

This is the first plugin release for DSH `0.3.0-alpha.1`, so the plugin uses the full target version without a revision suffix. The exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency are pinned to DSH `0.3.0-alpha.1`; Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`; Cordis and Schemastery move to `~4.2.0-alpha.4` and `~3.20.0-alpha.4`.

The matching Host is official `dsh-v0.3.0-alpha.1`, commit `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90`. The compatibility analysis is in [dsh-0.3.0-alpha.1-compatibility.md](dsh-0.3.0-alpha.1-compatibility.md).

## Scope

- Compatibility [PR #124](https://github.com/benz-ai-x/dsh-research-graph/pull/124) passed both review axes with zero remaining findings and merged ordinarily as **`289e15938891de3e0cd7c4e0cc0087dcccde7404`**. Its merge tree `aaa9deb61fb0738860f2f3f663dcead473e6dfb1` is identical to reviewed head `5281e2821d24f8de392403c078d1e41d6ded90bb`. PR CI passed Node.js 24, Node.js 26, and Matching DSH release in [run 48945941907](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/48945941907); post-merge main CI [run 48946957963](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/48946957963) passed the same three.
- Historical Branches bind their in-memory `ArraySessionData` to the current `sessionData` service, with the service explicitly injected. Frozen-seed journaling still precedes persistence, native resume, Workspace attachment, and naming.
- Merge Projection registration is awaited before the Merge service is published inside the existing optional Host composition. Merge reads use `getProjections`, cache reads use `getProjectionsFromCache`, and replay uses service-bound in-memory data. The durable Merge `stateVersion` stays `1`.
- Rewind Sessions enter the existing Canvas, Workspace, Topic, Discussion Search, Historical Branch, and Merge-source workflows. An absent archived source leaves a scope-relative Root Session; a visible archived Topic reference can still form a Branch. Subagent and Side Conversations remain excluded, and a rewind child is not an independent Merge target.
- The official `ui-sidebar/src`, `ui-workspace/src`, and `default-workspace.ts` diffs are empty for this round, so the vendored sources are unchanged. No canvas, layout, routing, research-storage, or migration change is included.
- The temporary `pnpm_config_minimum_release_age` override remains in CI and Publish: the newest direct target package, `@deepseek-ai/dsh-client-store@0.3.0-alpha.1`, was published at `2026-12-11T14:07:23.741Z`, inside the 24-hour policy window during adaptation and release preparation.

## Candidate validation

- `RELEASE_TAG=v0.3.0-alpha.1 pnpm run check`: **33 files / 290 standalone tests passed**, including release policy, strict types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **30 files / 405 tests passed**. The Host checkout stayed clean at tag `dsh-v0.3.0-alpha.1`, and its declaration freshness check reported no stale outputs.
- Final release candidate: `.artifacts/release-0.3.0-alpha.1/candidate/benz-ai-x-dsh-research-graph-0.3.0-alpha.1.tgz`, **771973 bytes**, SHA-256 **`9492e813cf5a8c27f9c50f87adfccbb6fbe41330d0af1908f86a42bf03fb3c56`**, SHA-1 **`5a85b3efc16dd6a0fae1d4ebf9adc1fdcff03f43`**, Build ID **`local-76d6f5eb`**. These are local-candidate values, not official npm artifact values. This archive supersedes the earlier compatibility-candidate bytes after the bilingual release-documentation update; the production Build ID is unchanged.
- The archive contains 13 files. Direct inspection confirmed plugin version `0.3.0-alpha.1`, exact LLM peer `0.3.0-alpha.1`, every direct DSH dependency at `0.3.0-alpha.1`, the unchanged Node.js range, and the updated install command in both READMEs.
- The final archive independently passed **19 deterministic fixture model calls**, a native Historical Branch inheriting two of five turns with independent continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean installation/removal.
- The isolated real browser displayed **`Research Graph v0.3.0-alpha.1 · local-76d6f5eb`** at 1280×720 ([screenshot](assets/dsh-0.3.0-alpha.1-badge.png)) and rendered Workspace and Topic graphs ([Topic screenshot](assets/dsh-0.3.0-alpha.1-topic.png)). A Historical Branch retained its Topic reference and continued independently to **2 turns / 2 steps**. A new cross-workspace Merge used two explicit sources and still displayed **Merge · 2 sources** after a full page reload.
- The standard preview did not mount the experimental rewind plugin, so acceptance explicitly enabled the official `client-ui-rewind` package in the isolated profile. Retracting the Historical Branch's second prompt produced a rewind child with one retained turn and archived its source. The child `session-e713188f-0fba-4744-85e0-565cefbb6a37` appeared as an independent Canvas Session, and Discussion Search returned and opened that exact identity. The 390px responsive sidebar drawer opened and closed correctly. The preview and browser tab were closed and the experimental package was removed afterward.

## Release boundary

The fixed model smoke and browser acceptance do not establish real-provider model quality. The release does not claim deployment, a real Directory browser scenario, arbitrary dense graph routing, or full vendored UI re-synchronization. The two-scope × wide/narrow geometry pass was not rerun because no canvas, layout, or routing code changed. Publishing uses npm `next`; no `latest` promotion is included.

Existing profiles need no plugin-side migration. Session format remains V4, but older DSH V4 validators cannot read newly created rewind headers; this upstream rollback boundary is documented in the user guides and compatibility record.

## Publication

Release preparation evidence is complete. The tag, registry, provenance, Release assets, and independently downloaded official-artifact verification are recorded here after publication.
