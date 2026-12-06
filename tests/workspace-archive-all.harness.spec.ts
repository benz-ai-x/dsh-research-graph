// @vitest-environment jsdom
/**
 * Workspace-wide "archive all sessions" on the real framework stack: the
 * navigation service forwards to the Workspace Controller and clears the
 * selection only when the archive includes it, the browser action reports the
 * outcome through the Workspace notice and announces the archived Sessions,
 * and the three new notices carry the shipped Chinese copy.
 */
import { Context } from '@deepseek-ai/cordis'
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client'
import type { WorkspaceSnapshot, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { RemoteError } from '@deepseek-ai/dsh-typert-protocol'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { StoredEntry } from '@deepseek-ai/dsh-client-ui-slots/client'
import { apply as localeApply, inject as localeInject } from '@deepseek-ai/dsh-client-locale/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apply } from '../src/client/workspace/index.ts'
import type { RowToastInjected, WorkspaceBrowserInjected, WorkspaceViewStoreHandle } from '../src/client/workspace/contract/slots.ts'
import type { ArchiveToastInjected, ToastDisplayInjected } from '../src/client/workspace/contract/toast.ts'
import { zh } from '../src/client/workspace/locales.ts'

const sid = (id: string): SessionId => id as SessionId
const wid = (id: string): WorkspaceView['workspaceId'] => id as WorkspaceView['workspaceId']

function session(value: string): SessionSummary {
  return {
    id: sid(value), displayTitle: `Session ${value}`, running: false, blank: false, updatedAt: 1_000, cwd: '/w',
  }
}

// The list stays `pending`: the service's initial Session restoration creates through the
// Host and has no place in these cases.
function listState(byId: Record<string, SessionSummary>): SessionListState {
  return { ids: Object.keys(byId), byId, current: undefined, phase: 'pending', projectionsBySession: {} }
}

function workspacesState(items: readonly WorkspaceView[]): WorkspaceSnapshot {
  return { items, archivedSessionIds: [], state: 'idle', phase: 'ready', error: null }
}

function translate(key: string, params: Record<string, unknown> = {}): string {
  const text = (zh as Record<string, string>)[key] ?? key
  return Object.entries(params).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, String(value)), text)
}

/** Let the injected callbacks' Host-call chains settle: one macrotask drains every pending microtask. */
const settled = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 0) })

interface Bench {
  readonly ctx: Context
  readonly slots: SlotRegistry
  readonly archiveAllSessions: ReturnType<typeof vi.fn<() => Promise<readonly SessionId[]>>>
  readonly selectPanel: ReturnType<typeof vi.fn>
  readonly releases: ReturnType<typeof vi.fn>[]
}

async function bench(): Promise<Bench> {
  const ctx = new Context()
  const slots = new SlotRegistry(ctx)
  const releases: ReturnType<typeof vi.fn>[] = []
  const retain = vi.fn((target: string) => {
    const release = vi.fn()
    releases.push(release)
    return { sessionId: target, binding: {}, ready: Promise.resolve({}), release }
  })
  const selectPanel = vi.fn()
  const archiveAllSessions = vi.fn<() => Promise<readonly SessionId[]>>(async () => [])
  ctx.provide('sessions', {
    list: createSnapshotStore(listState({ current: session('current') })), retain, subagentAddress: () => undefined,
  })
  ctx.provide('workspaces', {
    list: createSnapshotStore(workspacesState([{
      workspaceId: wid('alpha'), path: '/projects/alpha', title: 'alpha', sessionIds: [sid('current'), sid('other')],
      createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
    }])),
    archiveAllSessions,
  } as never)
  ctx.provide('remote', { $host: { home: undefined, isLoopback: true } } as never)
  ctx.provide('remote.directoryPicker', {})
  ctx.provide('layout', {
    beginNavigation: () => new AbortController().signal,
    selectPanel,
    toggleSidebar: () => {},
    panelInfo: createSnapshotStore({ activePanelId: null }),
  } as never)
  ctx.provide('shortcuts', { register: () => () => {}, catalog: createSnapshotStore([]) } as never)
  ctx.provide('remoteAccess', { source: () => true } as never)
  ctx.provide('remote.sessionGraphFolders', { list: async () => ({ ok: true, value: [] }) } as never)
  ctx.provide('remote.sessionGraphWorkspaces', { restore: async () => ({ ok: true, value: { sessionIds: [] } }) } as never)
  ctx.provide('configForms', { get: () => undefined } as never)
  await ctx.plugin({ inject: [...localeInject], apply: localeApply })
  return { ctx, slots, archiveAllSessions, selectPanel, releases }
}

/** The vendored workspace apply with the two holes its injected registrations wait for. */
async function mounted(): Promise<Bench> {
  const b = await bench()
  b.slots.register({ name: 'root', children: {
    'sidebar.workspaces': { kind: 'single', scope: 'root' },
    'shell.overlay': { kind: 'list', scope: 'root' },
  } } as never, () => null)
  apply(b.ctx)
  await settled()
  return b
}

/** An entry's injected face; the shipped factories ignore the positional store actions. */
function faceOf(registration: StoredEntry | undefined): unknown {
  if (registration === undefined || registration.inject === undefined) throw new Error('no injectable registration')
  return (registration.inject as () => unknown)()
}

function overlay(b: Bench, id: string): StoredEntry | undefined {
  return b.slots.entries('shell.overlay').find(candidate => candidate.options.id === id)
}

function notice(b: Bench, key: string): StoredEntry | undefined {
  return b.slots.entries('workspace.toast').find(candidate => candidate.options.key === key)
}

afterEach(() => { vi.restoreAllMocks() })

describe('Workspace archive all sessions', () => {
  it("forwards to the Workspace Controller and clears the selection only when the archive includes it", async () => {
    const b = await mounted()
    b.ctx.uiWorkspace.openSession(sid('current'))
    expect(b.releases).toHaveLength(1)

    b.archiveAllSessions.mockResolvedValueOnce([sid('other')])
    await expect(b.ctx.uiWorkspace.archiveAllSessions(wid('alpha'))).resolves.toEqual(['other'])
    expect(b.archiveAllSessions).toHaveBeenLastCalledWith('alpha')
    expect(b.releases[0]).not.toHaveBeenCalled()

    b.archiveAllSessions.mockResolvedValueOnce([sid('current'), sid('other')])
    await expect(b.ctx.uiWorkspace.archiveAllSessions(wid('alpha'))).resolves.toEqual(['current', 'other'])
    expect(b.releases[0]).toHaveBeenCalledOnce()
    expect(b.selectPanel).toHaveBeenCalledWith(null)

    // With nothing selected the archive leaves the selection alone.
    b.archiveAllSessions.mockResolvedValueOnce([sid('current')])
    await expect(b.ctx.uiWorkspace.archiveAllSessions(wid('alpha'))).resolves.toEqual(['current'])

    // A Host refusal reaches the caller unchanged.
    const refusal = new Error('workspace/sessions-active')
    b.archiveAllSessions.mockRejectedValueOnce(refusal)
    await expect(b.ctx.uiWorkspace.archiveAllSessions(wid('alpha'))).rejects.toBe(refusal)
    await b.ctx.fiber.dispose()
  })

  it("archives a Workspace's Sessions from the browser action and reports the outcome", async () => {
    const b = await mounted()
    const browser = faceOf(b.slots.entries('sidebar.workspaces')[0]) as WorkspaceBrowserInjected
    const toast = faceOf(overlay(b, 'workspace.row-toast')) as RowToastInjected
    const archiveAll = vi.spyOn(b.ctx.uiWorkspace, 'archiveAllSessions').mockResolvedValue([sid('one'), sid('two')])
    const announced = vi.fn()
    b.ctx.on('workspace/sessions-archived', announced)

    browser.archiveAllSessions('alpha')
    expect(archiveAll).toHaveBeenCalledWith('alpha')
    await vi.waitFor(() => { expect(toast.hooks.toast.getSnapshot()).toMatchObject({ kind: 'workspaceSessionsArchived', count: 2 }) })
    expect(announced).toHaveBeenCalledWith([sid('one'), sid('two')])
    expect(b.releases).toHaveLength(0)

    // Nothing archived announces nothing.
    archiveAll.mockResolvedValueOnce([])
    browser.archiveAllSessions('alpha')
    await vi.waitFor(() => { expect(toast.hooks.toast.getSnapshot()).toMatchObject({ kind: 'workspaceSessionsArchived', count: 0 }) })
    expect(announced).toHaveBeenCalledTimes(1)

    // Running work refuses the whole archive; the notice names how many Sessions still run.
    archiveAll.mockRejectedValueOnce(Object.assign(new Error('workspace session archive failed: workspace/sessions-active'), {
      name: 'WorkspaceArchiveError',
      rpcError: new RemoteError('workspace/sessions-active', 'active', {
        workspaceId: wid('alpha'),
        sessions: [{ sessionId: sid('one'), activity: [] }, { sessionId: sid('two'), activity: [] }],
      }),
    }))
    browser.archiveAllSessions('alpha')
    await vi.waitFor(() => { expect(toast.hooks.toast.getSnapshot()).toMatchObject({ kind: 'workspaceSessionsActive', count: 2 }) })

    // Any other rejection is reported as a failure and logged with its reason.
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const failure = new Error('carrier lost')
    archiveAll.mockRejectedValueOnce(failure)
    browser.archiveAllSessions('alpha')
    await vi.waitFor(() => { expect(toast.hooks.toast.getSnapshot()).toMatchObject({ kind: 'workspaceSessionsArchiveFailed' }) })
    expect(warning).toHaveBeenCalledWith('workspace sessions archive rejected:', failure)
    const missing = Object.assign(new Error('missing'), {
      name: 'WorkspaceArchiveError',
      rpcError: new RemoteError('workspace/not-found', 'gone', { workspaceId: wid('alpha') }),
    })
    archiveAll.mockRejectedValueOnce(missing)
    browser.archiveAllSessions('alpha')
    await vi.waitFor(() => { expect(warning).toHaveBeenCalledWith('workspace sessions archive rejected:', missing) })
    await b.ctx.fiber.dispose()
  })

  it('maps the three Workspace-archive notices and keeps the single-Session archive notices as they were', async () => {
    const b = await mounted()
    const dismiss = vi.fn()
    // The keyed registrations share one mapping; read it through the success notice.
    const archive = faceOf(notice(b, 'workspaceSessionsArchived')) as ArchiveToastInjected

    expect(archive.display({ kind: 'workspaceSessionsArchived', count: 2 }, translate as never, dismiss))
      .toEqual({ text: '已归档 2 个会话', tone: 'success', holdMs: 6000 })
    expect(archive.display({ kind: 'workspaceSessionsArchived', count: 1 }, translate as never, dismiss).text)
      .toBe('已归档 1 个会话')
    const filter = archive.filterAction({ kind: 'workspaceSessionsArchived', count: 2 }, translate as never, dismiss)
    expect(filter).toMatchObject({ prefix: '，可', label: '筛选已归档会话' })
    expect(`${filter.prefix}${filter.label}`).toBe('，可筛选已归档会话')

    // A single Session keeps its undo action and the "or" before the filter.
    const single = archive.display({ kind: 'archived', sessionId: sid('one') }, translate as never, dismiss) as { text: string; actions: readonly { label: string; onClick: () => void }[] }
    expect(single.text).toBe('会话已归档，可')
    expect(single.actions.map(action => action.label)).toEqual(['撤销'])
    const stopped = archive.display({ kind: 'stoppedAndArchived', sessionId: sid('one') }, translate as never, dismiss) as { text: string }
    expect(stopped.text).toBe('已停止并归档，可')
    const singleFilter = archive.filterAction({ kind: 'archived', sessionId: sid('one') }, translate as never, dismiss)
    expect(singleFilter).toMatchObject({ prefix: '或', label: '筛选已归档会话' })
    expect(archive.filterAction({ kind: 'stoppedAndArchived', sessionId: sid('one') }, translate as never, dismiss).prefix).toBe('或')

    const active = faceOf(notice(b, 'workspaceSessionsActive')) as ToastDisplayInjected<'workspaceSessionsActive'>
    expect(active.display({ kind: 'workspaceSessionsActive', count: 1 }, translate as never, dismiss))
      .toEqual({ text: '有 1 个会话正在执行任务，请先停止后重试', tone: 'warning', holdMs: 6000 })
    expect(active.display({ kind: 'workspaceSessionsActive', count: 2 }, translate as never, dismiss).text)
      .toBe('有 2 个会话正在执行任务，请先停止后重试')

    const failed = faceOf(notice(b, 'workspaceSessionsArchiveFailed')) as ToastDisplayInjected<'workspaceSessionsArchiveFailed'>
    expect(failed.display({ kind: 'workspaceSessionsArchiveFailed' }, translate as never, dismiss))
      .toEqual({ text: '归档失败，请稍后重试', tone: 'warning' })

    // The actions of the real registrations reach the undo and filter callbacks and dismiss.
    const unarchive = vi.spyOn(b.ctx.uiWorkspace, 'unarchiveSession').mockResolvedValue()
    single.actions[0]!.onClick()
    expect(unarchive).toHaveBeenCalledWith('one')
    expect(dismiss).toHaveBeenCalledOnce()
    const view = (b.slots.entries('sidebar.workspaces')[0]!.store as WorkspaceViewStoreHandle).create()
    expect(view.getSnapshot().archivedFilter ?? 'default').toBe('default')
    filter.onClick()
    expect(dismiss).toHaveBeenCalledTimes(2)
    await vi.waitFor(() => { expect(view.getSnapshot().archivedFilter).toBe('show') })
    await b.ctx.fiber.dispose()
  })
})
