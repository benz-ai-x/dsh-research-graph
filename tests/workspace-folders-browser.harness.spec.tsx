// @vitest-environment jsdom
import React from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SessionSearchFrame } from '@deepseek-ai/dsh-api-session-controller/client'
import type { WorkspaceBrowserInjected } from '../src/client/workspace/contract/slots.ts'
import type { WorkspaceFolderRecord, WorkspaceFolderWrite } from '../src/workspace-folder.ts'
import { WorkspaceBrowser } from '../src/client/workspace/rows/WorkspaceBrowser.tsx'
import { zh } from '../src/client/workspace/locales.ts'

vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => {
  const icon = () => <span aria-hidden="true" />
  const entries = (items, onSelect) => items.map(item => {
    if (item.type === 'separator') return <hr key={item.id} />
    return <div key={item.id}>
      <button type="button" data-menu-item-id={item.id} disabled={item.disabled} onClick={() => { onSelect(item.id) }}>{item.label}</button>
      {item.submenu === undefined ? null : entries(item.submenu, onSelect)}
    </div>
  })
  return {
    Button: ({ children, disabled, onClick }) => <button type="button" disabled={disabled} onClick={onClick}>{children}</button>,
    HoverCard: ({ anchor }) => <>{anchor}</>,
    HoverCardGroup: ({ children }) => <>{children}</>,
    IconArchiveCheckOutlineRegular: icon,
    IconArchiveOffOutlineRegular: icon,
    IconArchiveOutlineRegular: icon,
    IconBranchOutlineRegular: icon,
    IconChevronsUpDownOutlineRegular: icon,
    IconClockOutlineRegular: icon,
    IconCloseFillRegular: icon,
    IconCopyOutlineRegular: icon,
    IconEditOutlineRegular: icon,
    IconEllipsisOutlineRegular: icon,
    IconFlatListOutlineRegular: icon,
    IconFolderCloseRegular: icon,
    IconFolderOpenRegular: icon,
    IconNewChatOutlineRegular: icon,
    IconPinFillRegular: icon,
    IconPinOutlineRegular: icon,
    IconProjectAddOutlineRegular: icon,
    IconQueueOutlineRegular: icon,
    IconSearchOutlineRegular: icon,
    IconSlidersTwoOutlineRegular: icon,
    IconTrashOutlineRegular: icon,
    IconTriangleRightFillRegular: icon,
    IconUnarchiveOutlineRegular: icon,
    IconWorkspaceTreeOutlineRegular: icon,
    Menu: ({ open, anchor, items, onSelect, children }) => (
      <div>{anchor}{children}{open ? <div role="menu">{entries(items ?? [], onSelect)}</div> : null}</div>
    ),
    MenuItemButton: ({ children, onSelect }) => <button type="button" onClick={onSelect}>{children}</button>,
    Modal: ({ open, title, description, footer, children }) => open ? (
      <div role="dialog" aria-label={typeof title === 'string' ? title : undefined}>
        {title}{description}{children}{footer}
      </div>
    ) : null,
    relativeTime: () => ({ unit: 'day', n: 1 }),
    ShortcutKeys: () => <span aria-hidden="true" />,
    StateDot: () => <span aria-hidden="true" />,
    Toast: () => <span aria-hidden="true" />,
    Tooltip: ({ children }) => <>{children}</>,
  }
})

const F1 = '1bb797e8-16ad-4d78-8f41-c0a5efaf8451'

function translate(key: string, params: Record<string, unknown> = {}): string {
  const text = (zh as Record<string, string>)[key] ?? key
  return Object.entries(params).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, String(value)), text)
}

const session = (id: string) => ({
  id,
  title: `Session ${id}`,
  displayTitle: `Session ${id}`,
  running: false,
  blank: false,
  updatedAt: 1_000,
  retainedBy: {},
  cwd: '/a',
})

interface Fixture {
  readonly writes: WorkspaceFolderWrite[]
  readonly archiveCalls: string[]
  readonly editCalls: string[]
  readonly rerender: (records: readonly WorkspaceFolderRecord[]) => void
  readonly setCollapsed: (collapsed: boolean) => void
}

interface MountOptions {
  /** Sessions the registry already archived. */
  readonly archivedSessionIds?: readonly string[]
  /** Whether the calling Peer may call `workspace/archiveAllSessions`. */
  readonly archiveAllowed?: boolean
  readonly refusedActions?: readonly string[]
  readonly archivedFilter?: 'default' | 'show' | 'only'
  readonly searchSessions?: WorkspaceBrowserInjected['searchSessions']
}

async function* emptySearch(): AsyncIterable<SessionSearchFrame> {
  yield { type: 'done', hasMore: false, available: true, complete: true }
}

function mountBrowser(initialRecords: readonly WorkspaceFolderRecord[], options: MountOptions = {}): Fixture {
  const writes: WorkspaceFolderWrite[] = []
  const archiveCalls: string[] = []
  const editCalls: string[] = []
  let records = [...initialRecords]
  let collapsed = false
  let wide = true
  const initialList = {
    ids: ['s1', 's2'],
    byId: { s1: session('s1'), s2: session('s2') },
    current: undefined,
    phase: 'ready',
    projectionsBySession: {},
  }
  const workspaceSnapshot = {
    items: [{
      workspaceId: 'w1',
      defaultEnvironmentId: 'w1-environment',
      path: '/host/w1',
      title: 'Workspace w1',
      sessionIds: ['s1', 's2'],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    }],
    archivedSessionIds: [...options.archivedSessionIds ?? []],
    pinnedSessionIds: [],
    state: 'idle',
    phase: 'ready',
    error: undefined,
  }
  const storeState = {
    groupBy: 'workspace',
    orderBy: 'updated',
    groupExpansion: { w1: true },
    folderExpansion: {},
    sessionOrderByAccount: {},
    archivedFilter: options.archivedFilter ?? 'default',
  }
  const fixture: Fixture = {
    writes,
    archiveCalls,
    editCalls,
    rerender: next => { records = [...next]; rerenderFn() },
    setCollapsed: next => {
      collapsed = next
      wide = !next
      rerenderFn()
    },
  }
  let rerenderFn: () => void = () => {}
  render(<BrowserHarness />)
  return fixture

  function BrowserHarness(): React.ReactElement {
    const [, bump] = React.useReducer(x => x + 1, 0)
    rerenderFn = bump
    const writeFolder = (request: WorkspaceFolderWrite): Promise<WorkspaceFolderRecord> => {
      writes.push(request)
      const record: WorkspaceFolderRecord = records.find(item => item.workspaceId === 'w1')
        ?? { workspaceId: 'w1', folders: [] }
      const next = applyWrite(record, request, writes.length)
      records = [next]
      bump()
      return Promise.resolve(next)
    }
    return (
      <WorkspaceBrowser
        wide={wide}
        collapsed={collapsed}
        expandSidebar={() => {}}
        usePanelInfo={selector => selector({ activePanelId: null })}
        useSessions={selector => selector(initialList)}
        useSessionStatus={selector => selector(new Map())}
        useWorkspaces={selector => selector(workspaceSnapshot)}
        useFolders={selector => selector(records)}
        useHostInfo={selector => selector({ home: '/host' })}
        useShortcuts={selector => selector([])}
        useWorkspaceShortcuts={selector => selector({ renameTarget: null, searchRequest: 0, addRequested: false, directoryBusy: false })}
        useDirectoryFlow={selector => selector(false)}
        useStore={selector => selector(storeState)}
        actions={{
          setGroupBy: () => {},
          setOrderBy: () => {},
          setGroupExpanded: (key, expanded) => { storeState.groupExpansion[key] = expanded },
          setFolderExpanded: (key, expanded) => { storeState.folderExpansion = { ...storeState.folderExpansion, [key]: expanded }; bump() },
          retainAccountKeys: () => {},
          syncSessionOrders: () => {},
          setSessionOrder: () => {},
          pinSessionOrder: () => {},
          setArchivedFilter: () => {},
        }}
        startSession={() => {}}
        open={() => {}}
        requestSessionRename={() => {}}
        notifyArchivedNotOpenable={() => {}}
        editProject={(workspaceId) => { editCalls.push(workspaceId) }}
        deleteWorkspace={() => Promise.resolve()}
        insertWorkspaceBefore={() => Promise.resolve()}
        unarchiveSession={() => Promise.resolve()}
        archiveAllSessions={(workspaceId) => { archiveCalls.push(workspaceId) }}
        useWorkspaceAccess={(_workspaceId, action) => (action !== 'workspace/archiveAllSessions' || (options.archiveAllowed ?? true))
          && !(options.refusedActions ?? []).includes(action)}
        writeFolder={writeFolder}
        createWorkspace={() => Promise.resolve(workspaceSnapshot.items[0])}
        searchSessions={options.searchSessions ?? emptySearch}
        searchResultLimit={20}
        requestSearch={() => {}}
        requestAddWorkspace={() => {}}
        closeAddWorkspace={() => {}}
        setDirectoryBusy={() => {}}
        renderSlot={() => null}
        t={translate as unknown as (key: never, params?: Record<string, unknown>) => string}
      />
    )
  }
}

function applyWrite(
  record: WorkspaceFolderRecord,
  request: WorkspaceFolderWrite,
  seq: number,
): WorkspaceFolderRecord {
  if (request.kind === 'create') {
    return {
      ...record,
      folders: [...record.folders, { folderId: request.folderId, title: request.title, sessionIds: request.sessionId === undefined ? [] : [request.sessionId] }],
    }
  }
  if (request.kind === 'delete') {
    return { ...record, folders: record.folders.filter(folder => folder.folderId !== request.folderId) }
  }
  if (request.kind === 'rename') {
    return {
      ...record,
      folders: record.folders.map(folder => folder.folderId === request.folderId ? { ...folder, title: request.title } : folder),
    }
  }
  return {
    ...record,
    folders: record.folders.map(folder => ({
      ...folder,
      sessionIds: folder.folderId === request.folderId
        ? [...folder.sessionIds.filter(id => id !== request.sessionId), request.sessionId]
        : folder.sessionIds.filter(id => id !== request.sessionId),
    })),
  }
}

afterEach(cleanup)

describe('Workspace browser folders', () => {
  it('renders the native flat layout while the Workspace has no folders', async () => {
    mountBrowser([])
    expect(screen.getAllByText('Session s1')).toHaveLength(1)
    expect(screen.queryByText('新建文件夹')).toBeNull()
    expect(screen.queryByText('未分组')).toBeNull()
  })

  it('creates a folder from the Workspace row menu', async () => {
    const fixture = mountBrowser([])
    fireEvent.click(screen.getByRole('button', { name: '工作区“Workspace w1”的操作' }))
    fireEvent.click(screen.getByRole('button', { name: '新建文件夹' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.change(dialog.querySelector('input'), { target: { value: '研究' } })
    fireEvent.click(screen.getAllByRole('button', { name: '创建' }).at(-1))
    await waitFor(() => expect(fixture.writes).toHaveLength(1))
    expect(fixture.writes[0]).toMatchObject({ kind: 'create', workspaceId: 'w1', title: '研究' })
    await waitFor(() => expect(screen.getByText('研究')).toBeDefined())
  })

  it('groups folder members, keeps loose rows under Ungrouped, and drag-assigns into folders', async () => {
    const fixture = mountBrowser([{ workspaceId: 'w1', folders: [{ folderId: F1, title: '研究', sessionIds: ['s2'] }] }])
    // The folder header shows with its count; s2 is hidden until the folder opens.
    expect(screen.getByText('研究')).toBeDefined()
    expect(screen.getByText('1')).toBeDefined()
    expect(screen.getByText('未分组')).toBeDefined()
    expect(screen.getByText('Session s1')).toBeDefined()
    expect(screen.queryByText('Session s2')).toBeNull()
    fireEvent.click(screen.getByText('研究'))
    expect(screen.getByText('Session s2')).toBeDefined()
    // Dragging a loose row onto the folder header commits a move write.
    fireEvent.dragStart(screen.getByText('Session s1'), { dataTransfer: { effectAllowed: 'move', setData: () => {} } })
    const folderRow = screen.getByText('研究').closest('[data-row-key]')
    expect(folderRow?.getAttribute('data-row-key')).toBe(`folder:${F1}`)
    fireEvent.drop(folderRow, { dataTransfer: { dropEffect: 'move', getData: () => 's1' } })
    await waitFor(() => expect(fixture.writes).toEqual([
      { kind: 'move', workspaceId: 'w1', sessionId: 's1', folderId: F1 },
    ]))
  })

  it('deletes a folder from its menu and returns members to the ungrouped section', async () => {
    const fixture = mountBrowser([{ workspaceId: 'w1', folders: [{ folderId: F1, title: '研究', sessionIds: ['s2'] }] }])
    fireEvent.click(screen.getByRole('button', { name: '文件夹“研究”的操作' }))
    fireEvent.click(screen.getByRole('button', { name: '删除文件夹' }))
    fireEvent.click(screen.getAllByRole('button', { name: '删除文件夹' }).at(-1))
    await waitFor(() => expect(fixture.writes).toEqual([{ kind: 'delete', workspaceId: 'w1', folderId: F1 }]))
    await waitFor(() => expect(screen.queryByText('研究')).toBeNull())
  })
})

describe('Workspace browser edit action', () => {
  const openWorkspaceMenu = (): HTMLElement[] => {
    fireEvent.click(screen.getByRole('button', { name: '工作区“Workspace w1”的操作' }))
    return within(screen.getByRole('menu')).getAllByRole('button')
  }

  it('uses the edit menu id and opens the requested Workspace', () => {
    const fixture = mountBrowser([])
    expect(openWorkspaceMenu().map(button => button.dataset.menuItemId))
      .toEqual(['new-folder', 'edit', 'archive-all-sessions', 'delete'])
    fireEvent.click(screen.getByRole('button', { name: '编辑工作区…' }))
    expect(fixture.editCalls).toEqual(['w1'])
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('hides Edit workspace without the rename grant', () => {
    mountBrowser([], { refusedActions: ['workspace/rename'] })
    expect(openWorkspaceMenu().map(button => button.dataset.menuItemId))
      .toEqual(['new-folder', 'archive-all-sessions', 'delete'])
  })
})

describe('Workspace browser archive all sessions', () => {
  const openWorkspaceMenu = (): HTMLElement[] => {
    fireEvent.click(screen.getByRole('button', { name: '工作区“Workspace w1”的操作' }))
    return within(screen.getByRole('menu')).getAllByRole('button')
  }

  it('offers the action between Edit and Delete and archives the Workspace', () => {
    const fixture = mountBrowser([])
    expect(openWorkspaceMenu().map(button => button.textContent)).toEqual(['新建文件夹', '编辑工作区…', '归档所有会话', '删除工作区'])
    fireEvent.click(screen.getByRole('button', { name: '归档所有会话' }))
    expect(fixture.archiveCalls).toEqual(['w1'])
    // The menu closes after the pick, like its other actions.
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('keeps the action enabled while any Session is unarchived, and disables it once all are', () => {
    const partial = mountBrowser([], { archivedSessionIds: ['s1'] })
    expect(openWorkspaceMenu()[2]?.disabled).toBe(false)
    cleanup()
    const complete = mountBrowser([], { archivedSessionIds: ['s1', 's2'] })
    const disabled = openWorkspaceMenu()[2]
    expect(disabled?.disabled).toBe(true)
    fireEvent.click(disabled as HTMLElement)
    expect(complete.archiveCalls).toEqual([])
  })

  it('hides the action when the Peer lacks the endpoint grant', () => {
    mountBrowser([], { archiveAllowed: false })
    expect(openWorkspaceMenu().map(button => button.textContent)).toEqual(['新建文件夹', '编辑工作区…', '删除工作区'])
  })
})

describe('Workspace browser streamed search', () => {
  it('streams highlighted hits and follows the archived filter', async () => {
    let finish = (): void => {}
    const gate = new Promise<void>((resolve) => { finish = () => { resolve() } })
    const requests: Parameters<WorkspaceBrowserInjected['searchSessions']>[0][] = []
    const searchSessions: WorkspaceBrowserInjected['searchSessions'] = async function* (request, signal) {
      requests.push(request)
      yield {
        type: 'matches',
        items: [{
          sessionId: 's1' as never,
          field: 'prompt',
          snippet: 'before needle after',
          highlights: [{ start: 7, end: 13 }],
        }],
      }
      await gate
      signal.throwIfAborted()
      yield { type: 'done', hasMore: false, available: true, complete: true }
    }
    mountBrowser([], { archivedFilter: 'show', searchSessions })
    fireEvent.click(screen.getByRole('button', { name: '搜索会话' }))
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'needle' } })

    expect(await screen.findByText('needle', undefined, { timeout: 2_000 })).toBeDefined()
    expect(requests).toEqual([{ query: 'needle', archived: 'include' }])
    expect(screen.getByRole('status', { name: '正在搜索会话历史…' })).toBeDefined()
    finish()
    await waitFor(() => expect(screen.queryByRole('status', { name: '正在搜索会话历史…' })).toBeNull())
    expect(screen.getByText('Session s1')).toBeDefined()
  })

  it('explains metadata-only search when the Host index is unavailable', async () => {
    const requests: Parameters<WorkspaceBrowserInjected['searchSessions']>[0][] = []
    const searchSessions: WorkspaceBrowserInjected['searchSessions'] = async function* (request) {
      requests.push(request)
      yield { type: 'done', hasMore: false, available: false, complete: true }
    }
    mountBrowser([], { archivedFilter: 'only', searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'missing' } })

    expect(await screen.findByText('仅搜索会话标题、工作区和会话 ID', undefined, { timeout: 2_000 })).toBeDefined()
    expect(requests).toEqual([{ query: 'missing', archived: 'only' }])
    expect(screen.queryByText('无匹配会话')).toBeNull()
  })

  it('reports incomplete index coverage without claiming there are no matches', async () => {
    const searchSessions: WorkspaceBrowserInjected['searchSessions'] = async function* () {
      yield {
        type: 'done', hasMore: false, available: true, complete: false,
      }
    }
    mountBrowser([], { searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'missing' } })

    expect(await screen.findByText('部分会话历史尚未索引，请稍后重试。', undefined, { timeout: 2_000 })).toBeDefined()
    expect(screen.queryByText('无匹配会话')).toBeNull()
  })

  it('aborts and resets an incomplete search while collapsed, then resumes the retained query', async () => {
    const gate = Promise.withResolvers<void>()
    const searchSessions = vi.fn<WorkspaceBrowserInjected['searchSessions']>(async function* (_request, signal) {
      yield { type: 'done', hasMore: false, available: true, complete: false }
      await gate.promise
      signal.throwIfAborted()
    })
    const fixture = mountBrowser([], { searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'needle' } })
    expect(await screen.findByText('部分会话历史尚未索引，请稍后重试。')).toBeDefined()
    const firstSignal = searchSessions.mock.calls[0]![1]

    act(() => { fixture.setCollapsed(true) })
    expect(firstSignal.aborted).toBe(true)
    expect(screen.queryByPlaceholderText('搜索会话名称')).toBeNull()
    expect(screen.queryByText('部分会话历史尚未索引，请稍后重试。')).toBeNull()
    gate.resolve()
    await act(async () => { await new Promise(resolve => { setTimeout(resolve, 300) }) })
    expect(searchSessions).toHaveBeenCalledOnce()

    act(() => { fixture.setCollapsed(false) })
    expect(screen.getByPlaceholderText<HTMLInputElement>('搜索会话名称').value).toBe('needle')
    expect(await screen.findByText('部分会话历史尚未索引，请稍后重试。')).toBeDefined()
    expect(searchSessions).toHaveBeenCalledTimes(2)
    expect(searchSessions).toHaveBeenLastCalledWith({ query: 'needle', archived: 'exclude' }, expect.any(AbortSignal))
  })

  it('leaves the loading state and reports no matches when stream iteration rejects', async () => {
    const searchSessions: WorkspaceBrowserInjected['searchSessions'] = async function* () {
      throw new Error('connection lost')
    }
    mountBrowser([], { searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'missing' } })

    expect(await screen.findByText('无匹配会话')).toBeDefined()
    expect(screen.queryByRole('status', { name: '正在搜索会话历史…' })).toBeNull()
    expect(screen.queryByText('仅搜索会话标题、工作区和会话 ID')).toBeNull()
    expect(screen.queryByText('部分会话历史尚未索引，请稍后重试。')).toBeNull()
  })

  it('does not repeat a title match as a content snippet', async () => {
    const searchSessions = vi.fn<WorkspaceBrowserInjected['searchSessions']>(async function* () {
      yield {
        type: 'matches',
        items: [{ sessionId: 's1' as never, field: 'title', snippet: 'Session s1 duplicate excerpt', highlights: [] }],
      }
      yield { type: 'done', hasMore: false, available: true, complete: true }
    })
    mountBrowser([], { searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'Session' } })

    expect(await screen.findByText('Session s1')).toBeDefined()
    await waitFor(() => { expect(searchSessions).toHaveBeenCalledOnce() })
    await waitFor(() => { expect(screen.queryByRole('status', { name: '正在搜索会话历史…' })).toBeNull() })
    expect(screen.getAllByText('Session s1')).toHaveLength(1)
    expect(screen.queryByText('Session s1 duplicate excerpt')).toBeNull()
  })

  it('skips overlapping, reversed, empty, and out-of-bounds highlights without losing later valid ranges', async () => {
    const searchSessions: WorkspaceBrowserInjected['searchSessions'] = async function* () {
      yield {
        type: 'matches',
        items: [{
          sessionId: 's1' as never,
          field: 'response',
          snippet: 'abcdefghij',
          highlights: [
            { start: 0, end: 2 },
            { start: 1, end: 3 },
            { start: 5, end: 4 },
            { start: 4, end: 4 },
            { start: 8, end: 20 },
            { start: 3, end: 5 },
          ],
        }],
      }
      yield { type: 'done', hasMore: false, available: true, complete: true }
    }
    mountBrowser([], { searchSessions })
    fireEvent.change(screen.getByPlaceholderText('搜索会话名称'), { target: { value: 'missing' } })

    const valid = await screen.findByText('de', { selector: 'mark' })
    const snippet = valid.parentElement!
    expect(snippet.textContent).toBe('abcdefghij')
    expect([...snippet.querySelectorAll('mark')].map(mark => mark.textContent)).toEqual(['ab', 'de'])
  })
})
