# DSH Research Graph 0.2.3-alpha.3 release acceptance

This is the first Research Graph adaptation for DSH `0.2.3-alpha.3`, so the plugin uses the full target version. The exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency are pinned to DSH `0.2.3-alpha.3`. Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`; Cordis is `~4.2.0-alpha.2`; Schemastery is `~3.20.0-alpha.2`; Zod remains `4.6.6`. Session data remains V4 with no plugin-owned migration or deployment change.

The matching Host is official `dsh-v0.2.3-alpha.3`, commit `841f76d3c51966375ebed9b25512ebce4ac02079`. Its native, Host/Client declaration, and Web outputs were rebuilt before validation.

## Scope

- Adaptation [PR #114](https://github.com/benz-ai-x/dsh-research-graph/pull/114) merged ordinarily as **`6c9772b8ae705e03ab0a749165295d4f79796310`**; its merge tree is identical to final reviewed head `66d6e0a45f91c63faef9cea92744e798e6645f7d`. Both final code-review axes reported zero findings. PR CI passed Node.js 24, Node.js 26, and Matching DSH release.
- React 19 types/runtime, dynamic Client package test aliases, and current Conversation Focus/test injection contracts are adapted without bundling a private React copy.
- Side Conversations do not become Canvas Sessions, Branches, Merge sources, historical Branch sources, Discussion Search candidates, or new Topic References. Existing Topic References remain saved. The shared Canvas-origin predicate keeps Host and Client classification aligned.
- Vendored Workspace Folders, native row actions, membership restoration, and local status labels remain intact; the Canvas-eligible ancestor selection, animation state, Renderer roots, HOC selectors, and mount-independent DOM containment are ported.
- The full matrix is [dsh-0.2.3-alpha.3-compatibility.md](dsh-0.2.3-alpha.3-compatibility.md).

## Candidate validation

- `pnpm run check`: **32 files / 282 standalone tests passed** under official Node.js `26.13.1` and pnpm `11.28.5`, including release policy, strict types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **29 files / 394 tests passed**.
- The cancellation regression was reproduced with its exact focused test, fixed by waiting for model availability and the busy-state cancel action, and then passed **10/10** focused repetitions before the complete suite.
- Final candidate archive: `.artifacts/release-0.2.3-alpha.3/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.3.tgz`, **761820 bytes**, SHA-256 **`5a6eaba9704af7513cf61db7d77d6f9961846fe4370998f7e41ecf77dc5bedb1`**, Build ID **`local-c5465d59`**. These are local-candidate values, not official npm artifact values.
- The post-merge main CI failure `352px ≠ 472px` was reproduced locally. It was a read-before-restore assertion in the Topic arrangement test; `waitFor` now observes the dragged position, and the focused loop passed **10/10** before the complete suite. The release PR carries this test-only fix.
- Packed acceptance covers **19 deterministic fixture model calls**, historical Branch continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean install/removal.
- The isolated real browser checks the final version badge, Workspace/Topic rendering, Fit, Session inspection, Original actions, 390px narrow-container reading, and sidebar open/close. No credential-bearing URL, `state.json`, or retained profile data is published.

## Release boundary

The release does not claim real-provider model quality, deployment, arbitrary dense graph routing, full vendored UI re-synchronization, or real Directory browser acceptance. The optional upstream SQLite migration is not run by this plugin. Publishing uses npm `next`; no `latest` promotion is included.

## Publication

- Release preparation [PR #115](https://github.com/benz-ai-x/dsh-research-graph/pull/115) passed CI [46338140297](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46338140297) and merged ordinarily as **`aab7658780b1547b8ab924b579854b75d92bf059`**. Its merge tree is identical to the validated release head. Post-merge main CI [46339003918](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46339003918) passed Node.js 24, Node.js 26, and Matching DSH release.
- Annotated tag `v0.2.3-alpha.3` points to that merge commit. The [GitHub prerelease](https://github.com/benz-ai-x/dsh-research-graph/releases/tag/v0.2.3-alpha.3) triggered OIDC Publish run [46340077570](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46340077570), which completed successfully; npm returned PUT 202 before the package became visible. npm now resolves **`next=0.2.3-alpha.3`** and **`latest=0.2.2-rc.5`**. `latest` was not promoted and nothing was deployed.
- The independently downloaded official archive is `.artifacts/release-0.2.3-alpha.3/official/benz-ai-x-dsh-research-graph-0.2.3-alpha.3.tgz`: **761750 bytes**, SHA-256 **`8cf0c565d9e6f22d697b2290a5e5cf1451e247abb6fee3efd3e91e8eb13a66d8`**, SHA-1 **`3c7bbb00ee4c22e037ab7138f29bdd4d67cf0c78`**, integrity **`sha512-NjHM90n1OQSyhKyVs+GIvJlPT+iZG+rnFoWhGcQ1GsSaus2Hqp42L/0zmx1P8owhoWJWQp5MW8a6ois051QQFQ==`**, and Build ID **`local-c5465d59`**. These official-artifact values differ from the local candidate above and must not be interchanged.
- The official bytes independently passed **19 deterministic fixture model calls**, historical Branch continuation, research persistence, restart, and clean install/removal. Manifest version, exact LLM peer, Node range, all direct DSH dependency pins, integrity, and the 13-file package contents were verified directly from the archive.
- `npm audit signatures --json --include-attestations --registry=https://registry.npmjs.org` returned `invalid: []` and `missing: []`, with three verified packages carrying attestations. The SLSA subject SHA-512 matches the official archive. Provenance identifies repository `benz-ai-x/dsh-research-graph`, ref `refs/tags/v0.2.3-alpha.3`, workflow `.github/workflows/publish.yml`, event `release`, commit `aab7658780b1547b8ab924b579854b75d92bf059`, and invocation `https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46340077570/attempts/1`. Publish and SLSA transparency-log entries are **`4186556521`** and **`4186553213`**, respectively. The audit is retained at `.artifacts/release-0.2.3-alpha.3/official/signature-audit.json`.
- The official `.tgz` and `SHA256SUMS` were uploaded to the GitHub Release. Server-side SHA-256 digests match the uploaded bytes. Both assets were downloaded again and matched the official files byte-for-byte with `cmp`; the downloaded archive also passed `shasum -a 256 -c SHA256SUMS`.
