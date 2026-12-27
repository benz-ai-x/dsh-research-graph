// @vitest-environment jsdom
/**
 * Workspace client integration on the real framework stack: Workspace-wide
 * archive behavior and notices, exact navigation boundaries, and blank-session
 * realignment through the shared Workspace client fixture.
 */
import { RemoteError } from '@deepseek-ai/dsh-typert-protocol'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type {
  EditProjectDialogInjected, RowToastInjected, WorkspaceBrowserInjected, WorkspaceViewStoreHandle,
} from '../src/client/workspace/contract/slots.ts'
import type { ArchiveToastInjected, ToastDisplayInjected } from '../src/client/workspace/contract/toast.ts'
import {
  faceOf, mountedWorkspaceClient as mounted, notice, sid, translate, wid,
} from './fixtures/workspace-client.ts'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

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
    const toast = faceOf(b.slots.entries('shell.overlay').find(candidate => candidate.options.id === 'workspace.row-toast')) as RowToastInjected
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

describe('Workspace navigation', () => {
  it('forwards an exact fork boundary through atSeq', async () => {
    const b = await mounted()
    await expect(b.ctx.uiWorkspace.forkSession(sid('current'), undefined, { atSeq: 42, allowMigration: false }))
      .resolves.toBe('forked')
    expect(b.forkSession).toHaveBeenCalledWith({
      sessionId: 'current', increaseTitle: true, allowMigration: false, atSeq: 42,
    })
    await b.ctx.fiber.dispose()
  })

  it('uses environment resources before Workspace.path for blank creation', async () => {
    const b = await mounted({ blankCwds: ['/projects/alpha', '/new-main'] })
    b.environments.set([])
    await b.ctx.uiWorkspace.connectWorkspace(wid('alpha'))
    expect(b.createSession).toHaveBeenLastCalledWith({ workspaceId: 'alpha', sessionId: 'blank-0' })

    b.environments.set([{
      environmentId: 'alpha-environment' as never,
      resources: [{ kind: 'dir', path: '/new-main' }, { kind: 'dir', path: '/projects/alpha' }],
      createdAt: '', updatedAt: '',
    }])
    await b.ctx.uiWorkspace.connectWorkspace(wid('alpha'))
    expect(b.createSession).toHaveBeenLastCalledWith({ workspaceId: 'alpha', sessionId: 'blank-1' })
    await b.ctx.fiber.dispose()
  })

  it('does not restore a saved blank created outside the current environment main folder', async () => {
    localStorage.setItem('dsh.sessions.current', JSON.stringify({ sessionId: 'blank-0' }))
    const b = await mounted({ blankCwds: ['/projects/alpha'], mainFolder: '/new-main', ready: true })
    expect(b.createSession).toHaveBeenCalledWith({ workspaceId: 'alpha' })
    expect(b.createSession).not.toHaveBeenCalledWith({ workspaceId: 'alpha', sessionId: 'blank-0' })
    await b.ctx.fiber.dispose()
  })

  it('realigns the current blank after an environment update lands before the Workspace row', async () => {
    const b = await mounted({ blankCwds: ['/projects/alpha', '/new-main'] })
    b.ctx.uiWorkspace.openSession(sid('blank-0'))
    b.environments.set([{
      environmentId: 'alpha-environment' as never,
      resources: [{ kind: 'dir', path: '/new-main' }, { kind: 'dir', path: '/projects/alpha' }],
      createdAt: '', updatedAt: '',
    }])
    const edit = faceOf(b.slots.entries('shell.overlay').find(candidate => candidate.options.id === 'workspace.edit-project')) as EditProjectDialogInjected
    await edit.saveProject(
      { workspaceId: wid('alpha'), defaultEnvironmentId: 'alpha-environment' as never },
      { resources: [{ kind: 'dir', path: '/new-main' }, { kind: 'dir', path: '/projects/alpha' }] },
    )
    await vi.waitFor(() => {
      expect(b.createSession).toHaveBeenCalledWith({ workspaceId: 'alpha', sessionId: 'blank-1' })
    })
    expect(b.renameWorkspace).not.toHaveBeenCalled()
    await b.ctx.fiber.dispose()
  })
})
