# Vendored sidebar and workspace halves

This package vendors the browser halves of two official DeepSeek Harness
client plugins and ships them inside its own browser bundle. The bundle patch
(`cordis.patch.yml`) disables the official `ui-sidebar` and `ui-workspace`
rows while this package is installed, so the vendored copies below are the
live sidebar. Uninstalling the package restores the official rows unchanged.

## Provenance

| Vendored location | Upstream package | Upstream path |
| --- | --- | --- |
| `src/client/sidebar/**` | `@deepseek-ai/dsh-client-ui-sidebar` | `packages/client/ui-sidebar/src/client/**` |
| `src/client/workspace/**` | `@deepseek-ai/dsh-client-ui-workspace` | `packages/client/ui-workspace/src/client/**` |
| `src/client/workspace/default-workspace.ts` | `@deepseek-ai/dsh-api-workspace-controller` | `packages/api/workspace-controller/src/default-workspace.ts` |

Extracted with `git show dsh-v0.2.1-rc.5:<path>` from the Harness checkout
(tag `dsh-v0.2.1-rc.5`, commit `b830ec950faba0a46dda564be3e2d854afed94f1`).
File layout inside the vendored directories mirrors upstream one-to-one so a
future DSH adaptation round can diff each module with
`git diff dsh-v<old>..dsh-v<new> -- <upstream path>` and port changes file by
file. License: MIT (see `THIRD-PARTY-NOTICES.md`).

## Local deltas

Every intentional difference from upstream is marked with a
`Local delta vs upstream` comment in the source. Summary:

- `src/client/workspace/contract/slots.ts` — drops the type-only reference to
  the official `@deepseek-ai/dsh-client-ui-sidebar/client` (this package
  vendors the shell, so the sidebar SlotMap merges come from
  `src/client/sidebar/contract/slots.ts`); adds the `folders` hook and
  `writeFolder` action to `WorkspaceBrowserInjected`.
- `src/client/workspace/index.ts` and `folder-sync.ts` — inject
  `remote.sessionGraphFolders` (this package's own Host service), synchronize
  folder records through polling and window-focus refreshes, and discard stale
  list responses so they cannot overwrite newer writes.
- `src/client/workspace/create-workspace.ts`, `src/client/workspace/index.ts`, and
  `src/client/workspace-membership-remote.ts` — every picked-directory creation first uses
  native `workspaces.create`, then calls the package-owned
  `sessionGraphWorkspaces.restore` Remote to attach currently unaccounted Sessions whose
  canonical directory matches. Native creation failures short-circuit; restoration failures
  surface in the existing picker dialog and can be retried idempotently.
- `src/client/workspace/tree.ts` — `GroupNode` gains `folders`
  (`FolderNode`), `deriveGroups` partitions each Workspace's visible members
  between its folders and the unassigned remainder, and `TreeView` gains
  `expandedFolders` (`folderViewKey`). Origin classification also uses the
  package-shared `isCanvasSessionOrigin` predicate as a marked local delta.
- `src/client/workspace/stores.ts` — persisted `folderExpansion` view state
  (optional so pre-folder snapshots hydrate) with `setFolderExpanded`.
- `src/client/workspace/rows/Rows.tsx` — new `FolderRowItem` (header, count,
  rename/delete menu, Session-drag drop target) and `UngroupedLabelRow`
  (loose-section heading and drag-out target); `ProjectRowItem`'s menu gains
  a `createFolder` action and, since the alpha.4 revision below, the
  Workspace-wide `archiveAllSessions` row.
- `src/client/workspace/rows/WorkspaceBrowser.tsx` — folder rows render inside
  each Workspace group, folder create/rename/delete dialogs, folder reveal on
  search navigation, and Session-drag assignment (drop on a folder header
  assigns; drop on the Ungrouped label removes).
- `src/client/workspace/rows/Rows.module.css` — folder row, count, drop
  highlight, and ungrouped-label styles.
- `src/client/workspace/locales.ts` — `folder.*` dictionary keys (zh is the
  key-set source of truth, as upstream).
- `src/client/index.ts` (this package's entry, not vendored) — mounts the two
  vendored halves as child plugins.

## Semantics

Workspace folders are virtual: assignment never alters Session ownership,
history, or Workspace accounting, and deleting a folder returns its members
to the Workspace's ungrouped section. One level of nesting only
(Workspace → folder → Session). Folders are always enabled — a Workspace
without folders renders the native flat layout — and the row-level native
slot lists (`sidebar.workspaces.session.menu.item`,
`sidebar.workspaces.session.row.action`, `sidebar.session.row.leading`,
`sidebar.session.row.hover`) keep rendering for every Session row, folder
members included. Positional drag reorder stays native behavior for the
ungrouped section; folder members drag onto folder headers to move.

### DSH 0.2.2-rc.1 (2026-11-06): kept at `dsh-v0.2.1-rc.5`, runtime-verified

The 0.2.2-rc.1 adaptation round kept both vendored halves at the rc.5
extraction above instead of re-vendoring: the plugin's four compiler faces
compile this code against the 0.2.2-rc.1 checkout's real declarations and
pass unchanged, and the runtime acceptance (harness suite incl. the four
workspace-folder specs, packed-profile smoke with folder CRUD and restart,
and a real-browser preview: sidebar tree, folder-create entry, narrow-screen
collapse/expand) confirmed the rc.5 halves behave correctly under the
0.2.2-rc.1 host layout. Known upstream drift deferred to a future re-vendor
round (`dsh-v0.2.1-rc.5..dsh-v0.2.2-rc.1`):

- `ui-sidebar` (+808/−229): drawer-mode adaptation for ui-layout's new
  required `SidebarOwnerProps.drawer`, `useRemoteAccess`-related header
  entries, and six new built-in languages (ja/es/fr/de/ru/pt).
- `ui-workspace` (+3099/−1401): built-in session/workspace menu actions moved
  to the new `ctx.contextMenus` service (`@deepseek-ai/dsh-client-ui-context-menu`,
  a new official bundle row); local `rows/AnimatedRows.tsx` moved up into
  ui-primitives; new `WorkspaceDialogs.tsx`/`path-suffix.ts`; slot-priority
  shadowing of built-in menu items no longer works upstream.

### DSH 0.2.2-rc.2 (2026-11-13): kept at `dsh-v0.2.1-rc.5`, Menu anchor migration

The vendored halves remain at the rc.5 extraction above. The rc.2 `Menu` contract
removed `getAnchorRect`; `WorkspacePicker.tsx` now follows the upstream
`anchorRef` migration with a stable empty ref when the owner supplies none. The
standalone structural declarations carry the new `anchorRef` and `anchorPoint`
fields. This is a targeted compatibility port, not a full re-vendor.

Deferred upstream drift from rc.1 to rc.2 includes the sidebar panel-icon
Factory, panel unpin controls and viewport scroll handoff; workspace shared
`contextMenu.button` triggers, section scrolling and archive follow-up notices;
and the associated style changes. The existing context-menu service and native
row slots continue to serve the local Workspace Folder implementation.

Validation on the rc.2 checkout passed the standalone suite, all four compiler
faces, the complete Harness suite, packed-profile smoke, and real-browser checks
of workspace selection, Workspace/Topic graphs, session-header More, narrow-screen
sidebar collapse/expand, and Workspace Folder creation/restart/delete.

### DSH 0.2.2-rc.3 (2026-11-14): ported picker Factory and New Session HOC

The rc.3 upstream introduces a reusable `workspace.picker` Factory and a third
`workspace.picker.directoryFlow` declaration. Both official directory-picker
backends inject that hole. The vendored workspace now registers the Factory,
its occupancy source, and its shared surface flow; the standalone declarations
cover `WorkspacePickerInput`, the Factory props, and the third slot. Omitting the
port would leave the directory-picker composition waiting for a declaration.

The New Session row now renders through the `sidebar.session.action` HOC slot.
The vendored sidebar declares that slot and preserves the original Tooltip and
button as its children, including the row layout and narrow-screen behavior.
Workspace Folders, native row menus, and all local deltas remain intact. Other
upstream drift from the rc.5 base remains deferred; this is still not a full
re-vendor.

Validation passed the standalone suite, all four compiler faces, the complete
Harness suite (including a dedicated composition case), packed-profile smoke,
and real-browser Host startup, workspace-menu selection, Workspace/Topic graphs,
narrow-screen sidebar collapse/expand, and the folder-creation entry.

### DSH 0.2.2-rc.5 (2026-11-19): unchanged vendored sources

The rc.3 → rc.5 diff is empty for `ui-sidebar/src`, `ui-workspace/src`, and the
vendored `default-workspace.ts`; only their upstream package versions changed.
The rc.3 picker Factory/New Session HOC ports and all local deltas therefore
remain unchanged, with no re-vendor in this round.

Validation passed the standalone suite (302 tests), all four compiler faces,
the complete Harness suite (389 tests), packed-profile smoke (19 fixed model
calls plus one post-restore call), and real-browser Workspace/Directory/Topic rendering, Workspace Folder
creation/deletion, knowledge/source reading, and narrow-screen sidebar open/close.

### DSH 0.2.3-alpha.1 (2026-11-22): Session status and conversation retention ports

The unified Session status table moved from `@deepseek-ai/dsh-client-ui-session` to `@deepseek-ai/dsh-client-ui-session-status`. The vendored workspace imports the new public type, explicitly injects `uiSession.sessionStatus`, and retains the main Session with the `conversation` facet required by the new Session Controller and Conversation composition. Session rows and hover cards also select and display the projected current working directory before the original header cwd.

Upstream `completionUnread` now covers both Host-confirmed unread completion and an explicit unread mark, while `completionFailed` distinguishes an unread failed completion. Session rows therefore present **Unread** or **Run failed**, not the old Completed label; the local projection field is named `unread` rather than upstream's ambiguous `completed`. The Research Graph canvas independently refuses to treat either unread form as confirmed completion.

This remains a targeted compatibility port, not a full re-vendor. Workspace Folders, restoring Workspace creation, native row slots, and all marked local deltas remain intact. Optional upstream additions are deferred: recent-view retention and its synced configuration, manual read/unread menus and shortcuts, fuzzy picker/session search, panel trailing content, shared Marquee migration, external Session drag copy, and unrelated scrollbar/style changes. The original extraction provenance above is unchanged.

### DSH 0.2.3-alpha.2 (2026-11-23): retired plugin-owned Session Backup/Restore

The `dsh-v0.2.3-alpha.1..dsh-v0.2.3-alpha.2` diff is empty for `ui-sidebar/src`, `ui-workspace/src`, and the vendored `default-workspace.ts`; only their upstream package versions changed. No vendored source port is required.

The local Session Backup row action, Workspace-aware download naming, restore HOC, and their contracts/locales/toasts were removed. Native Session Header and `/export` downloads remain Host-owned. Workspace Folders, same-directory Workspace membership restoration, native row slots, and the New Session HOC used by other plugins remain intact.

### DSH 0.2.3-alpha.3 (2026-11-29): side Sessions and Renderer roots

This is a targeted compatibility port, not a full re-vendor. `currentRowSessionId` maps a viewed subagent or side Session to its nearest ancestor eligible as a Canvas Session, and every Workspace row/search path excludes both origins. The sidebar consumes the layout's `animating` owner prop and its reduced-motion rule. New Session HOC selectors account for the renderer's `[data-slot-children]` outlet, including list/item roots around contributed controls. The Workspace search dismissal uses the mount-independent DOM containment path.

The official package-root TypeScript and browser compatibility commitments remain in use. Harness tests alias the exact `ui-primitives` and `ui-slots` roots to their Client sources because Node's package root now exports only an empty Host `apply`. The vendored `default-workspace.ts` remains unchanged.

Workspace Folders, same-directory membership restoration, native row slots, New Session HOC, and local status labels remain intact. Upstream's shared context-menu opener migration, manual-fork ordering addition, and unrelated fullscreen/style refinements are deferred; the local shell still owns its existing menu implementation. The original extraction provenance above is unchanged.

Validation passed the standalone suite (282 tests), all four compiler faces, the complete Harness suite (394 tests), packed-profile smoke (19 fixed model calls plus restart), and real-browser Workspace/Topic rendering, Original actions, 390px inspection, and sidebar open/close. A real Directory browser scenario was not exercised.

### DSH 0.2.3-alpha.4 (2026-12-06): unchanged vendored sources

No vendored source changed in this round. The `dsh-v0.2.3-alpha.3..dsh-v0.2.3-alpha.4` diff is empty for the vendored `default-workspace.ts`; `ui-sidebar/src` changes one file (`SidebarRoot.tsx`, +11/−9) and `ui-workspace/src` changes 13 files (+303/−116). None of it is required for alpha.4 compatibility: all four compiler faces compile the vendored halves against the alpha.4 declarations unchanged, and the round's two production changes sit outside the vendored trees (Session data construction on the Host and the `models` Remote namespace in the Graph UI).

Deferred upstream drift from alpha.3 to alpha.4:

- Workspace "archive all sessions" (`81f3269159` and its follow-ups): a `workspace.archiveAllSessions` context-menu action, `uiWorkspace.archiveAllSessions`, three archive notice kinds, and a `workspace/sessions-archived` Client event that the experimental Forge plugin uses for per-Session follow-up. Not ported in this round, so the menu action was unavailable while this package was installed at `0.2.3-alpha.4`; ported in revision `0.2.3-alpha.4.1` below.
- Handler refactors (`02422c0133`, `a371904790`): render-created event handlers are wrapped in `useCallback` under the new Oxlint `react-perf` function-prop rule.
- Rename-guard wording (`locales.ts`) and the archive-notice typing that belongs to the feature above (`contract/toast.ts`, `toast/register.ts`).

Workspace Folders, same-directory membership restoration, native row slots, New Session HOC, local status labels, and all marked local deltas remain intact. The original extraction provenance above is unchanged.

Validation on the alpha.4 checkout passed the standalone suite (282 tests), all four compiler faces, the complete Harness suite (395 tests), packed-profile smoke (19 fixed model calls plus restart), and real-browser Workspace/Topic rendering and the Merge model selector. A real Directory browser scenario was not exercised.

### DSH 0.2.3-alpha.4, revision `0.2.3-alpha.4.1` (2026-12-06): ported Workspace "archive all sessions"

This is a targeted port of upstream `81f3269159` and its follow-ups at `dsh-v0.2.3-alpha.4`, not a full re-vendor. The Workspace row menu gains **Archive all sessions** between Rename and Delete, in upstream's order. It archives every unarchived Session the Workspace accounts regardless of the list filter, is disabled once all of them are archived (a Workspace without Sessions counts), and is absent when the calling Peer's remote-access grant does not cover `workspace/archiveAllSessions`. While any of those Sessions runs work the Host refuses and archives none; each archived Session is restored individually from the archived filter.

Ported as upstream wrote it: `uiWorkspace.archiveAllSessions` in `navigation.ts` (clears the current selection only when the archive includes it); the browser action's outcome notices and the `workspace/sessions-archived` Client event in `index.ts`; the `workspaceSessionsArchived`, `workspaceSessionsActive`, and `workspaceSessionsArchiveFailed` notice kinds and the archive mapping shared by all three success notices in `contract/slots.ts`, `contract/toast.ts`, `toast/register.ts`, and `toast/Toast.tsx`; and the zh/en copy in `locales.ts`. The Host endpoint and its Remote-access resource come from the official Workspace Controller; no Host code changed.

Local wiring differences, each marked `Local delta vs upstream`:

- `rows/Rows.tsx` — `ProjectRowItem`'s own menu renders the row. Upstream registers a `workspace.archiveAllSessions` context-menu action instead, because this older shell still owns its row menu.
- `rows/WorkspaceBrowser.tsx` — `ArchiveAllProjectRow` reads the calling Peer's grant through the standard `useWorkspaceAccess` hook and derives the disabled state from the Workspace's full membership (`allSessionsArchived`). Upstream rechecks `ctx.remoteAccess.source(...)` and the snapshot when its menu opens.
- `types/deepseek-harness.d.ts`, `types/context.d.ts` — the standalone declarations cover `IWorkspaces.archiveAllSessions`, a code-discriminated archive failure whose `workspace/sessions-active` details name the running Sessions, and the new Client event.

Archived Sessions keep their folder membership, so an unarchived Session returns to its folder. Still deferred from alpha.3 and alpha.4: the handler `useCallback` refactors, the shared context-menu opener migration, manual read/unread menus, and the unrelated style refinements. Workspace Folders, same-directory membership restoration, native row slots, New Session HOC, local status labels, and all marked local deltas remain intact. The original extraction provenance above is unchanged.

Validation on the alpha.4 checkout passed the standalone suite (286 tests), all four compiler faces, the complete Harness suite (401 tests), and packed-profile smoke (19 fixed model calls plus restart). A real-browser check of the isolated preview exercised the menu at 1280×800 and in the 390px sidebar drawer: archiving a Workspace's three Sessions showed “已归档 3 个会话” with the archived-filter action and removed them from the list; the entry was disabled once all were archived; archiving while one Session ran was refused with “有 1 个会话正在执行任务，请先停止后重试” and archived nothing; archiving the Workspace of the viewed Session cleared the main view; every Session was then restored individually from the archived filter. The single-owner preview has no scenario for a missing endpoint grant; that path is covered by the Harness browser spec.

### DSH 0.3.0-alpha.1 (2026-12-12): unchanged vendored sources

The `dsh-v0.2.3-alpha.4..dsh-v0.3.0-alpha.1` diff is empty for `ui-sidebar/src`, `ui-workspace/src`, and the vendored `default-workspace.ts`; only their upstream package versions changed. No re-vendor or targeted source port is required. The official Layout and Primitives changes retain the consumed interfaces.

The new Host `rewind` origin is handled through the package-shared `isCanvasSessionOrigin` predicate already used by the marked local delta in `workspace/tree.ts`: rewind rows are Canvas Sessions, while subagent and side rows remain excluded. An archived rewind source is absent from the visible graph, so its child follows the existing scope-relative Root Session rule. The vendored files themselves are unchanged, as are Workspace Folders, same-directory membership restoration, native row slots, New Session HOC, local status labels, and the archive-all action.

Validation and acceptance boundaries are recorded in [the compatibility record](docs/reviews/dsh-0.3.0-alpha.1-compatibility.md).

### DSH 0.4.0-rc.1 (2026-12-27): streamed Search and Workspace environment ports

This remains a targeted compatibility port with the original extraction provenance and local Workspace Folder deltas intact. Native Session content search now consumes `sessions.searchStream`: ranked `matches` batches update incrementally, the final `done` supplies `hasMore`, availability, and completeness, and archived filters map explicitly to exclude/include/only. The package-owned `sessionGraphSearch` Remote is unchanged and retains its existing `sessionQuery` index configuration.

The vendored Workspace service now covers the current Host-facing environment contract. `UiWorkspace.editProject` opens an Edit workspace dialog for both title and ordered environment directories; the fourth `workspace.dialogs.directoryFlow` opens the native directory picker. Blank creation and realignment read the default environment's first directory with `WorkspaceView.path` as the row-fallback, native fork preserves `atSeq`, and duplicate Workspace titles follow the Host's id-based identity rules. The Sidebar passes the new `collapsed` owner through to WorkspaceBrowser.

Cordis associated service keys use `remote:<namespace>` and `uiSession:sessionStatus` throughout injection and test providers; dotted property reads are unchanged. The vendored `default-workspace.ts` remains unchanged. Full context-menu/recent-view re-vendoring and unrelated upstream UI refactors remain deferred.

Validation and acceptance boundaries are recorded in [the compatibility record](docs/reviews/dsh-0.4.0-rc.1-compatibility.md).

## Upstream sync checklist (per DSH adaptation round)


1. Re-extract the upstream trees at the new tag into a scratch directory and
   diff them against `src/client/sidebar` and `src/client/workspace`,
   excluding the local-delta files' marked sections.
2. Port upstream changes file by file; keep every `Local delta vs upstream`
   hunk intact unless the round's ADR says otherwise.
3. Re-run `pnpm run check`, `check:harness`, and `smoke:harness`; the harness
   faces compile this package against the checkout's real declarations, so
   contract drift fails loudly there.
4. If the round re-vendors the upstream trees, update the provenance table's tag
   and commit above. Otherwise retain the original extraction provenance and
   record the targeted ports or unchanged sources in the version section.
