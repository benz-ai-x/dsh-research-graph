# DSH Research Graph 0.2.3-alpha.3.1 release acceptance

Status: published and independently verified. The release evidence below does not claim external adoption or the 90-day growth targets.

## Scope

This is the first plugin revision for DSH `0.2.3-alpha.3`, so the plugin version is `0.2.3-alpha.3.1` while the exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency remain pinned to DSH `0.2.3-alpha.3`. Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`; Cordis is `~4.2.0-alpha.2`; Schemastery is `~3.20.0-alpha.2`; Zod remains `4.6.6`. There is no Session-data migration or deployment change.

- Promotion and conversion [PR #117](https://github.com/benz-ai-x/dsh-research-graph/pull/117) merged ordinarily as **`fa094c1f8a934d02d79eb19e4d0ddd11b2160d06`**.
- The header More menu in Graph and Knowledge links to the GitHub project, structured feedback, Star, and release subscription without changing the Session, selection, or graph. Menu overflow and version-badge wrapping were corrected at 1280px and checked at 390×844.
- The bilingual READMEs use current real-interface screenshots and link to separate Chinese and English 50-second MP4s. The media use an isolated profile with fixed demo responses, not external user testimonials or real-provider quality claims.
- Guided-test [Issue #116](https://github.com/benz-ai-x/dsh-research-graph/issues/116) collects external first-use evidence. No volunteer result, adoption target, or reciprocal-promotion agreement is claimed.
- [Promotion and coexistence acceptance](promotion-coexistence.md) records the browser evidence, official-package checks for both supported Host lines, and installation/start/shutdown coexistence with `dsh-rewind-plugin@0.26.0` and `dsh-auto-memory@1.12.0`. It does not establish every workflow or long-term API compatibility.

## Inherited baseline

The matching Host is official `dsh-v0.2.3-alpha.3`, commit `841f76d3c51966375ebed9b25512ebce4ac02079`. The unchanged Host contract and migration boundary are covered by the [alpha.3 compatibility record](dsh-0.2.3-alpha.3-compatibility.md) and [alpha.3 release acceptance](release-0.2.3-alpha.3.md).

Before the PR #117 merge, local validation passed **32 files / 282 standalone tests**, all four compiler faces, and **29 files / 395 Harness tests**. Official `0.2.3-alpha.3` bytes passed **19 deterministic fixture model calls**, restart persistence, and clean installation/removal; official `0.2.2-rc.5` bytes passed the matching release-line acceptance and an additional post-restore call. These are earlier verified results, not substitute results for this candidate.

PR #117 did not register pull-request checks. The explicit merge decision used those local results; it is not recorded as PR CI passing. Post-merge main CI [run 46995072218](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46995072218) passed Node.js 24, Node.js 26, and Matching DSH release.

## Candidate validation

- `RELEASE_TAG=v0.2.3-alpha.3.1 pnpm run check`: **32 files / 282 standalone tests passed** under official Node.js `26.13.1` and pnpm `11.28.5`, including release policy, strict types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **29 files / 395 tests passed**. The Host checkout remained clean at tag `dsh-v0.2.3-alpha.3`, commit `841f76d3c51966375ebed9b25512ebce4ac02079`.
- Final candidate archive: `.artifacts/release-0.2.3-alpha.3.1/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.3.1.tgz`, **763694 bytes**, SHA-256 **`8f25741040ed4cbb13df335e7fcda71f49b8f650ce88ae999963394de1d3b268`**, SHA-1 **`cbca4307c4b6ee4cb78828f29bcad37d583485ed`**, Build ID **`local-68ac3a1b`**. These are local-candidate values, not official npm artifact values.
- The archive contains 13 files. Direct inspection confirmed plugin version `0.2.3-alpha.3.1`, exact LLM peer `0.2.3-alpha.3`, both direct DSH dependencies at `0.2.3-alpha.3`, and the unchanged Node.js range.
- The candidate bytes passed **19 deterministic fixture model calls**, historical Branch continuation, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean installation/removal.
- The isolated standard preview was restarted to install the current candidate, rather than reusing the preceding preview process. A real browser confirmed **`Research Graph v0.2.3-alpha.3.1 · local-68ac3a1b`** in the More menu, with the expected project, feedback, Star, and release links at 1280×720. No credential-bearing URL, `state.json`, or retained profile data is published.

## Release preparation and main gates

- Release preparation [PR #118](https://github.com/benz-ai-x/dsh-research-graph/pull/118) passed Node.js 24, Node.js 26, and Matching DSH release in [CI run 46997967992](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46997967992). It merged ordinarily as **`c3345257d0347ab0ea30da860644c65524bdbcfe`**; the merge tree is identical to validated release head `e9b06d265f0e218e4d765b56f028d6f9a354f57f`.
- Post-merge main CI [run 46999358378](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/46999358378) passed Node.js 24, Node.js 26, and Matching DSH release before tagging.

## Release boundary

This revision does not claim real-provider model quality, deployment, arbitrary dense graph routing, full vendored UI re-synchronization, external adoption, or real Directory browser acceptance. Fixed-response smoke verifies workflows rather than model quality. Adjacent-plugin evidence is limited to the named versions and installation/start/shutdown. Publishing uses npm `next`; `latest` remains `0.2.2-rc.5` and is not promoted.

## Publication

- Annotated tag `v0.2.3-alpha.3.1` points to merge commit `c3345257d0347ab0ea30da860644c65524bdbcfe`. The [GitHub prerelease](https://github.com/benz-ai-x/dsh-research-graph/releases/tag/v0.2.3-alpha.3.1) triggered OIDC Publish [run 47000413603](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/47000413603), which completed successfully. The official registry resolves **`next=0.2.3-alpha.3.1`** and **`latest=0.2.2-rc.5`**. `latest` was not promoted and nothing was deployed.
- The independently downloaded official archive is `.artifacts/release-0.2.3-alpha.3.1/official/benz-ai-x-dsh-research-graph-0.2.3-alpha.3.1.tgz`: **763480 bytes**, SHA-256 **`2b9dc17c96f0b36eecf65893b492247c6219ad9305abd8b6b72d61b50af629a4`**, SHA-1 **`c6554b87945b770a7e4bfde67c264fa9507f1092`**, integrity **`sha512-XENNQBrgcoGtlhtwZ4Jab8piLzjyCEBwYKuL8HUjuUDBr2b7qregiAw02rpZbBqpt5pdSZvT3pGpjQfLr2zGCg==`**, and Build ID **`local-68ac3a1b`**. These official-artifact values differ from the local candidate archive and must not be interchanged.
- The official bytes independently passed **19 deterministic fixture model calls**, historical Branch continuation, research persistence, restart, and clean installation/removal. Manifest version, exact LLM peer, Node range, both direct DSH dependency pins, integrity, and the 13-file package contents were verified directly from the archive. The official and candidate Build IDs match.
- `npm audit signatures --json --include-attestations --registry=https://registry.npmjs.org` returned `invalid: []` and `missing: []`, with three verified packages carrying attestations. The SLSA subject SHA-512 is **`5c434d401ae07281ad961b7067825a6fca622f38f208407060ab8bf07523b940c1af66fbaab7a0880c34daba596c1aa9b79a5d499bd3de91a98d07cbaf6cc60a`**, matching the official archive. Provenance identifies repository `benz-ai-x/dsh-research-graph`, ref `refs/tags/v0.2.3-alpha.3.1`, workflow `.github/workflows/publish.yml`, event `release`, commit `c3345257d0347ab0ea30da860644c65524bdbcfe`, and invocation `https://github.com/benz-ai-x/dsh-research-graph/actions/runs/47000413603/attempts/1`. Publish and SLSA transparency-log entries are **`4222612178`** and **`4222606795`**, respectively. The audit is retained at `.artifacts/release-0.2.3-alpha.3.1/official/signature-audit.json`.
- The official `.tgz`, `SHA256SUMS`, and both MP4s were uploaded to the GitHub Release. All four server-side SHA-256 digests match the verified local bytes. Each asset was downloaded again and matched byte-for-byte with `cmp`; the downloaded archive also passed `shasum -a 256 -c SHA256SUMS`.
- [DSH Discussion #6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670) now links the actual bilingual Release videos, exact matching installation commands, limitations, and guided-test Issue #116. [Discussion #5029](https://github.com/deepseek-ai/deepseek-harness/discussions/5029) received one pointer to #6670 rather than another duplicate project thread. External volunteer results and maintainer approvals are not claimed.
