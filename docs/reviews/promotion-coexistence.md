# Promotion and adjacent-plugin coexistence acceptance

Date: 2026-12-03 (Asia/Shanghai)

## Scope

This record covers the conversion work in PR #117: GitHub project/feedback/Star/release links, menu layout, demo media, and adjacent-plugin composition. It is not a release acceptance record and does not claim external user adoption.

## Real-browser checks

- DSH `0.2.3-alpha.3`, isolated profile with fixed demo responses.
- At 1280×720, the header More menu fits inside the viewport and shows GitHub project, feedback, Star, and Watch releases links.
- At 390×844, the menu remains usable without horizontal overflow; the version badge wraps correctly.
- The same links work from Graph and Knowledge views.
- Workflow captures cover discussion search, exact Original, Branch preview, Merge setup, and a saved Knowledge Card.

Images under `docs/assets/promotion/` were captured from those actual UI states. The two MP4s contain **50.000 seconds**, **1280×720**, and **1500 frames** each. The English GIF is a reduced 640×360 derivative. These assets use isolated fixed demo data and are not external user testimonials.

## Official package checks

- Official `0.2.2-rc.5` archive in a clean matching DSH `0.2.2-rc.5` profile: installation, historical Branch continuation, research persistence, restart, backup restore, and clean removal passed with **19 fixed model calls plus one post-restore call**.
- Official `0.2.3-alpha.3` archive in a clean matching DSH `0.2.3-alpha.3` profile: installation, historical Branch continuation, research persistence, restart, and clean removal passed with **19 fixed model calls**.
- Current PR source: `pnpm run check` passed **32 files / 282 standalone tests**; `pnpm check:harness` passed all four compiler faces and **29 files / 395 tests**.

## Adjacent-plugin composition

Installed the local PR archive together with `dsh-rewind-plugin@latest` and `dsh-auto-memory@latest` into a separate temporary DSH `0.2.3-alpha.3` profile.

- All three package names were present in the resolved profile: `@benz-ai-x/dsh-research-graph`, `dsh-rewind-plugin`, and `dsh-auto-memory`.
- The Host started without an `incompatible-version` or skipped-bundle error.
- The Host shut down cleanly with the expected SIGINT exit status.
- The temporary profile was removed after the successful check.

This establishes installation/start/shutdown coexistence for the named package versions on that date. It does not establish every workflow, every Host line, or long-term API compatibility, and it is not a reciprocal-promotion agreement.

## Feedback

Guided-test issue #116 is open for external volunteers. No external volunteer result is claimed in this record.
