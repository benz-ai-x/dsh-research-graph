# DSH Research Graph 0.2.3-alpha.4 release acceptance

This is the first Research Graph adaptation for DSH `0.2.3-alpha.4`, so the plugin uses the full target version. The exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency are pinned to DSH `0.2.3-alpha.4`. Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`; Cordis moves to `~4.2.0-alpha.3`; Schemastery moves to `~3.20.0-alpha.3`; Zod remains `4.6.6`. Session data remains V4 with no plugin-owned migration or deployment change.

The matching Host is official `dsh-v0.2.3-alpha.4`, commit `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`. Its native, Host/Client declaration, and Web outputs were rebuilt before validation, and every package's build output was checked to be newer than its sources.

## Scope

- Adaptation [PR #120](https://github.com/benz-ai-x/dsh-research-graph/pull/120) merged ordinarily as **`ab96a0a647a85fe97b026ec6c17c50779205c1b4`**; its merge tree is identical to final reviewed head `719fcf2aeb9599b2a7b51582354bf918943b53b4`. PR CI passed Node.js 24, Node.js 26, and Matching DSH release.
- The Host split `dsh-session` into a library, the `dsh-session-store` plugin, and the `dsh-session-data` layer. The historical Branch target is built over in-memory Session data, so nothing reaches storage before the frozen seed is journaled, as before.
- The model catalog moved from the `session` Remote namespace to `models`. The Graph UI injects `remote.models` and reads `remote.models.catalog()`; research behavior does not change.
- Harness tests build Sessions through one shared fixture over the new data layer.
- No vendored sidebar or workspace source changed. The official Workspace "archive all sessions" menu that alpha.4 adds is not ported, so it is unavailable while this package is installed; the user guide lists this under Current limitations.
- The full matrix is [dsh-0.2.3-alpha.4-compatibility.md](dsh-0.2.3-alpha.4-compatibility.md).

## Candidate validation

- `RELEASE_TAG=v0.2.3-alpha.4 pnpm run check`: **32 files / 282 standalone tests passed** under official Node.js `26.13.1` and pnpm `11.28.5`, including release policy, strict types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **29 files / 395 tests passed**. The Host checkout stayed clean at tag `dsh-v0.2.3-alpha.4`.
- Final candidate archive: `.artifacts/release-0.2.3-alpha.4/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.4.tgz`, **765920 bytes**, SHA-256 **`dc02648f7a426a6f7afa6ee59934df0d9c937956478ec751f386989c2ab4944b`**, SHA-1 **`b671abf0b2e5b488117ee9f5b4d0d0ac584cea98`**, Build ID **`local-73d14abc`**. These are local-candidate values, not official npm artifact values.
- The archive contains 13 files. Direct inspection confirmed plugin version `0.2.3-alpha.4`, exact LLM peer `0.2.3-alpha.4`, every direct DSH dependency at `0.2.3-alpha.4`, and the unchanged Node.js range. No source, type, test, or manifest input changed between this archive and the merged commit.
- Packed acceptance covers **19 deterministic fixture model calls**, a native historical Branch that inherits two of five turns and continues independently, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean install/removal.
- The isolated real browser confirms **`Research Graph v0.2.3-alpha.4 · local-73d14abc`** in the More menu, Workspace and Topic rendering, and a Merge model selector filled from the Host `models` namespace that responds to selection. No credential-bearing URL, `state.json`, or retained profile data is published.

## Release boundary

The release does not claim real-provider model quality, deployment, arbitrary dense graph routing, full vendored UI re-synchronization, or real Directory browser acceptance. The knowledge extraction model selector was not opened in the browser; it reads the same catalog function as the verified Merge selector and is covered by the rendered-view suite. The two-scope × wide/narrow geometry pass was not rerun because no canvas, layout, or routing code changed. Publishing uses npm `next`; no `latest` promotion is included.

## Publication

Pending: this section is completed after the tagged GitHub prerelease publishes the official npm archive.
