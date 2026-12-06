# DSH Research Graph 0.2.3-alpha.4.1 release acceptance

This is the second plugin release for DSH `0.2.3-alpha.4`, so the plugin appends revision `.1` to the full target version. The exact `@deepseek-ai/dsh-llm` peer and every direct `@deepseek-ai/dsh-*` dependency remain pinned to DSH `0.2.3-alpha.4`; Node.js remains `^24.22.3 || >=26.13.1`; pnpm is `11.28.5`. No dependency, contract, storage, or migration change is included: the release ports one official sidebar action into the vendored sidebar.

The matching Host is official `dsh-v0.2.3-alpha.4`, commit `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`, the checkout rebuilt for the [alpha.4 round](dsh-0.2.3-alpha.4-compatibility.md) and unchanged since.

## Scope

- Port [PR #122](https://github.com/benz-ai-x/dsh-research-graph/pull/122) merged ordinarily as **`489b98deff52cb2ffff335efd037c3ce8ab6a245`**; its merge tree is identical to reviewed head `9fff616638ccc9fc898ca3ced24a7ba75d88b78d`. PR CI passed Node.js 24, Node.js 26, and Matching DSH release in [CI run 47656686114](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/47656686114); post-merge main CI [run 47659522383](https://github.com/benz-ai-x/dsh-research-graph/actions/runs/47659522383) passed the same three.
- The Workspace row menu gains **Archive all sessions**, ported from upstream `81f3269159` and its follow-ups: `uiWorkspace.archiveAllSessions`, the three outcome notices and the archive mapping shared with the single-Session notices, the `workspace/sessions-archived` Client event, and the zh/en copy. The entry sits between Rename and Delete, is absent without the `workspace/archiveAllSessions` grant, and is disabled once every Session the Workspace accounts is archived. While any of them runs work the Host refuses and archives nothing. Archived Sessions keep their folder membership.
- The Host endpoint comes from the official Workspace Controller; no Host code changed. Only the menu wiring differs from upstream, because the vendored shell predates the `contextMenus` service. Each difference is marked in the source and summarized in [VENDORED.md](../../VENDORED.md).
- The temporary `pnpm_config_minimum_release_age` override leaves CI and Publish: the newest locked package, `@deepseek-ai/dsh-client-store@0.2.3-alpha.4`, was published 2026-12-05T14:19:33Z and is past the 24-hour window.
- No canvas, layout, routing, or research code changed. The user guide's current-limitation entry about the missing menu action is removed and the action is documented in the Workspace section.

## Candidate validation

- `RELEASE_TAG=v0.2.3-alpha.4.1 pnpm run check`: **33 files / 286 standalone tests passed** under official Node.js `26.13.1` and pnpm `11.28.5`, including release policy, strict types, and Host/Client/recovery builds.
- `DSH_HARNESS_ROOT=/path/to/deepseek-harness pnpm check:harness`: all four compiler faces and **30 files / 401 tests passed**. The Host checkout stayed clean at tag `dsh-v0.2.3-alpha.4`.
- Final candidate archive: `.artifacts/release-0.2.3-alpha.4.1/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.4.1.tgz`, **770446 bytes**, SHA-256 **`bf4b9d293e126bb2233ddab6d627f156edd9021ac91c3d7856463ee79134c3b0`**, SHA-1 **`2be48160ef22ce7166ff33e86626bbeadf063429`**, Build ID **`local-f56b312a`**. These are local-candidate values, not official npm artifact values.
- The archive contains 13 files. Direct inspection confirmed plugin version `0.2.3-alpha.4.1`, exact LLM peer `0.2.3-alpha.4`, every direct DSH dependency at `0.2.3-alpha.4`, and the unchanged Node.js range.
- Packed acceptance covers **19 deterministic fixture model calls**, a native historical Branch that inherits two of five turns and continues independently, durable topics/sidebar/Merge/knowledge, reviewed extraction/synthesis, accepted reuse, frozen Markdown, read-only title/Digest/History/Search, restart persistence, and clean install/removal. The fixed model smoke drives Host services only; the new menu is a browser-only Remote path and is covered by the browser checks below.
- The isolated real browser shows **`Research Graph v0.2.3-alpha.4.1 · local-f56b312a`** in the Research Graph More menu of the release build ([screenshot](assets/dsh-0.2.3-alpha.4.1-badge.png)), and that build's Workspace row menu offers the action.
- The behavior pass ran in the same preview on feature head `9fff616` (Build ID `local-36dfa9e9`), whose browser inputs differ from the release build only by the embedded version string and Build ID:
  - 1280×800: archiving a Workspace's three Sessions showed “已归档 3 个会话” with the archived-filter action and removed them from the list; other Workspaces were untouched ([menu](assets/dsh-0.2.3-alpha.4.1-archive-all-menu.png), [notice](assets/dsh-0.2.3-alpha.4.1-archive-all-toast.png)).
  - The entry was disabled once all three were archived and enabled again as they were restored one by one.
  - Archiving while one Session ran was refused with “有 1 个会话正在执行任务，请先停止后重试”; nothing was archived ([refused](assets/dsh-0.2.3-alpha.4.1-archive-all-refused.png)).
  - Archiving the Workspace of the viewed Session cleared the main view, as archiving that Session alone does.
  - The 390px sidebar drawer offers the same menu ([narrow](assets/dsh-0.2.3-alpha.4.1-archive-all-narrow.png)).
- Every archived Session was restored afterwards. No credential-bearing URL, `state.json`, or non-demo profile data is published.

## Release boundary

The single-owner preview has no scenario for a Peer without the `workspace/archiveAllSessions` grant; that path is covered by the Harness browser spec. The release does not claim real Directory browser acceptance, real-provider model quality, deployment, arbitrary dense graph routing, or full vendored UI re-synchronization. The two-scope × wide/narrow geometry pass was not rerun because no canvas, layout, or routing code changed. Publishing uses npm `next`; no `latest` promotion is included.
