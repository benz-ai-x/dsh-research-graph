// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import { bindSnapshotSelector } from '@deepseek-ai/dsh-client-test-runtime'
import type {
  EnvironmentResource, EnvironmentView, WorkspaceSnapshot, WorkspaceView,
} from '@deepseek-ai/dsh-api-workspace-controller/client'
import type {
  DirectoryFlowOwnerProps, EditProjectDialogInjected, EditProjectDialogProps,
} from '../src/client/workspace/contract/slots.ts'
import { EditProjectDialog } from '../src/client/workspace/EditProjectDialog.tsx'
import { zh } from '../src/client/workspace/locales.ts'
import { faceOf, mountedWorkspaceClient, overlay, wid } from './fixtures/workspace-client.ts'

const dirs = (...paths: string[]): EnvironmentResource[] => paths.map(path => ({ kind: 'dir', path }))

const alphaEnvironment: EnvironmentView = {
  environmentId: 'alpha-environment' as never,
  resources: dirs('/alpha'), createdAt: '', updatedAt: '',
}
const betaEnvironment: EnvironmentView = {
  environmentId: 'beta-environment' as never,
  resources: dirs('/old-main', '/secondary'), createdAt: '', updatedAt: '',
}
const alpha: WorkspaceView = {
  workspaceId: wid('alpha'), defaultEnvironmentId: alphaEnvironment.environmentId,
  path: '/alpha', title: 'Alpha', sessionIds: [], createdAt: '', updatedAt: '',
}
const beta: WorkspaceView = {
  workspaceId: wid('beta'), defaultEnvironmentId: betaEnvironment.environmentId,
  path: '/old-main', title: 'Beta', sessionIds: [], createdAt: '', updatedAt: '',
}

function translate(key: string, params: Record<string, unknown> = {}): string {
  const common: Record<string, string> = {
    cancel: '取消', close: '关闭', save: '保存', 'workspace.defaultName': '默认工作区',
  }
  const text = common[key] ?? (zh as Record<string, string>)[key] ?? key
  return Object.entries(params).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, String(value)), text)
}

function refusal(code: string): Error {
  return Object.assign(new Error(`workspace command failed: ${code}: refused`), {
    name: 'WorkspaceCommandError', rpcError: { code, message: 'refused', details: {} },
  })
}

interface BenchOptions {
  readonly environments?: readonly EnvironmentView[]
  readonly refused?: readonly string[]
  readonly flow?: boolean
}

function bench(options: BenchOptions = {}) {
  const request = createSnapshotStore<WorkspaceView['workspaceId'] | null>(null)
  const workspaceSnapshot = createSnapshotStore<WorkspaceSnapshot>({
    items: [alpha, beta], archivedSessionIds: [], pinnedSessionIds: [], state: 'idle', phase: 'ready', error: null,
  })
  const environments = createSnapshotStore<readonly EnvironmentView[]>(options.environments ?? [alphaEnvironment, betaEnvironment])
  const unavailableDirectories = createSnapshotStore<ReadonlySet<string>>(new Set())
  const saveProject = vi.fn<EditProjectDialogInjected['saveProject']>(async () => {})
  const settleEditProject = vi.fn<EditProjectDialogInjected['settleEditProject']>(() => { request.set(null) })
  const checkFolders = vi.fn<EditProjectDialogInjected['checkFolders']>()
  let pickedPath = '/third'
  const props = {
    useEditProjectRequest: bindSnapshotSelector(request),
    useWorkspaces: bindSnapshotSelector(workspaceSnapshot),
    useEnvironments: bindSnapshotSelector(environments),
    useHostInfo: bindSnapshotSelector(createSnapshotStore({ isLoopback: true })),
    useDirectoryFlow: selector => selector(options.flow !== false),
    useUnavailableDirectories: bindSnapshotSelector(unavailableDirectories),
    useRemoteAccess: action => !(options.refused ?? []).includes(action),
    renderSlot: (_name, owner: DirectoryFlowOwnerProps) => {
      if (options.flow === false || !owner.open) return null
      return (
        <div data-testid="directory-flow">
          <button type="button" onClick={() => { owner.onPicked(pickedPath) }}>picker pick</button>
          <button type="button" onClick={owner.onCancel}>picker cancel</button>
          <button type="button" onClick={() => { owner.onError('picker unavailable') }}>picker fail</button>
        </div>
      )
    },
    saveProject,
    settleEditProject,
    checkFolders,
    t: translate,
  } as EditProjectDialogProps
  render(<EditProjectDialog {...props} />)
  return {
    saveProject, settleEditProject, checkFolders, unavailableDirectories,
    ask(project: WorkspaceView = beta): void {
      act(() => { request.set(project.workspaceId) })
    },
    addFolder(path: string): void {
      pickedPath = path
      fireEvent.click(button('添加文件夹'))
      fireEvent.click(screen.getByRole('button', { name: 'picker pick' }))
    },
    setEnvironments(next: readonly EnvironmentView[]): void {
      act(() => { environments.set(next) })
    },
    setUnavailable(paths: readonly string[]): void {
      act(() => { unavailableDirectories.set(new Set(paths)) })
    },
  }
}

const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>('button', { name })
const nameField = (): HTMLInputElement => screen.getByLabelText<HTMLInputElement>('工作区名称')
const folderList = (): HTMLElement => screen.getByRole('list', { name: '目录' })
const folderPaths = (): (string | null)[] => within(folderList()).queryAllByRole('listitem')
  .map(row => row.querySelector('[title]')?.getAttribute('title') ?? null)

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('Edit workspace dialog', () => {
  it('edits the requested Workspace, allows a duplicate title, and saves reordered and added resources', async () => {
    const b = bench()
    b.ask()
    expect(nameField().value).toBe('Beta')
    expect(b.checkFolders).toHaveBeenCalledWith(dirs('/old-main', '/secondary'))

    fireEvent.click(button('设为主目录'))
    b.addFolder('/third')
    fireEvent.change(nameField(), { target: { value: ' Alpha ' } })
    expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.click(button('保存'))

    await waitFor(() => {
      expect(b.saveProject).toHaveBeenCalledWith(beta, {
        title: 'Alpha', resources: dirs('/secondary', '/old-main', '/third'),
      })
    })
    await waitFor(() => { expect(b.settleEditProject).toHaveBeenCalledOnce() })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes without a Host write when nothing changed', () => {
    const b = bench()
    b.ask()
    fireEvent.click(button('保存'))
    expect(b.saveProject).not.toHaveBeenCalled()
    expect(b.settleEditProject).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the dialog and all close actions blocked until a pending save settles', async () => {
    const b = bench()
    const saving = Promise.withResolvers<void>()
    b.saveProject.mockReturnValueOnce(saving.promise)
    b.ask()
    fireEvent.change(nameField(), { target: { value: 'Renamed' } })
    fireEvent.click(button('保存'))

    expect(nameField().disabled).toBe(true)
    for (const name of ['保存', '取消', '添加文件夹', '设为主目录', '移除 old-main', '移除 secondary']) {
      expect(button(name).disabled).toBe(true)
    }
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(button('关闭'))
    expect(b.settleEditProject).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: '编辑工作区' })).toBeDefined()

    await act(async () => { saving.resolve() })
    expect(b.settleEditProject).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('restores editing after a rejected save and closes after a successful retry', async () => {
    const b = bench()
    b.saveProject.mockRejectedValueOnce(new Error('carrier lost'))
    b.ask()
    fireEvent.change(nameField(), { target: { value: 'Renamed' } })
    fireEvent.click(button('保存'))

    expect((await screen.findByRole('alert')).textContent).toBe('保存失败，请重试。')
    expect(nameField().disabled).toBe(false)
    expect(button('保存').disabled).toBe(false)
    expect(b.settleEditProject).not.toHaveBeenCalled()
    fireEvent.change(nameField(), { target: { value: 'Renamed again' } })
    expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.click(button('保存'))
    await waitFor(() => { expect(b.settleEditProject).toHaveBeenCalledOnce() })
    expect(b.saveProject).toHaveBeenLastCalledWith(beta, { title: 'Renamed again' })
  })

  it.each(['workspace/not-found', 'workspace/environment-not-found'])('explains when the Workspace disappeared: %s', async code => {
    const b = bench()
    b.saveProject.mockRejectedValueOnce(refusal(code))
    b.ask()
    fireEvent.change(nameField(), { target: { value: 'Renamed' } })
    fireEvent.click(button('保存'))
    expect((await screen.findByRole('alert')).textContent).toBe('这个工作区已不存在。')
    expect(b.settleEditProject).not.toHaveBeenCalled()
  })

  it('explains invalid folders, checks the edited list, and points at unavailable rows when the Host identifies them', async () => {
    const b = bench()
    b.saveProject.mockRejectedValueOnce(refusal('workspace/environment-resources-invalid'))
    b.ask()
    fireEvent.click(button('设为主目录'))
    fireEvent.click(button('保存'))

    expect((await screen.findByRole('alert')).textContent).toBe('有文件夹不存在或不是文件夹，请移除后重试。')
    expect(b.checkFolders).toHaveBeenLastCalledWith(dirs('/secondary', '/old-main'))
    expect(folderPaths()).toEqual(['/secondary', '/old-main'])
    expect(button('保存').disabled).toBe(false)
    b.setUnavailable(['/old-main'])
    expect(screen.getByRole('alert').textContent).toBe('标为「不可用」的文件夹不存在或不是文件夹，请移除后重试。')
    expect(screen.getByText('不可用').getAttribute('title')).toBe('这个文件夹不存在，或者不是文件夹')
    fireEvent.click(button('移除 old-main'))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows folders without editing controls when environment writes are refused, while still saving the title', () => {
    const b = bench({ refused: ['workspace/updateEnvironment'] })
    b.ask()
    expect(folderPaths()).toEqual(['/old-main', '/secondary'])
    expect(within(folderList()).queryAllByRole('button')).toEqual([])
    expect(screen.queryByRole('button', { name: '添加文件夹' })).toBeNull()
    expect(screen.queryByText('目录的修改对这个工作区的全部会话生效，已有会话从下一轮开始使用新的目录')).toBeNull()
    fireEvent.change(nameField(), { target: { value: 'Handbook' } })
    fireEvent.click(button('保存'))
    expect(b.saveProject).toHaveBeenCalledWith(beta, { title: 'Handbook' })
  })

  it('does not check folders without the check grant, including after an invalid-folder refusal', async () => {
    const b = bench({ refused: ['workspace/checkResources'] })
    b.ask()
    fireEvent.focus(window)
    expect(b.checkFolders).not.toHaveBeenCalled()
    expect(screen.queryByText('不可用')).toBeNull()

    b.addFolder('/third')
    b.saveProject.mockRejectedValueOnce(refusal('workspace/environment-resources-invalid'))
    fireEvent.click(button('保存'))
    expect((await screen.findByRole('alert')).textContent).toBe('有文件夹不存在或不是文件夹，请移除后重试。')
    expect(b.checkFolders).not.toHaveBeenCalled()
  })

  it('shows only the Workspace main folder until its environment arrives, then enables directory editing', () => {
    const b = bench({ environments: [alphaEnvironment] })
    b.ask()
    expect(folderPaths()).toEqual(['/old-main'])
    expect(within(folderList()).queryAllByRole('button')).toEqual([])
    expect(screen.queryByRole('button', { name: '添加文件夹' })).toBeNull()
    expect(screen.queryByText('目录的修改对这个工作区的全部会话生效，已有会话从下一轮开始使用新的目录')).toBeNull()

    b.setEnvironments([alphaEnvironment, betaEnvironment])
    expect(folderPaths()).toEqual(['/old-main', '/secondary'])
    expect(button('设为主目录')).toBeDefined()
    expect(button('添加文件夹')).toBeDefined()
    expect(screen.getByText('目录的修改对这个工作区的全部会话生效，已有会话从下一轮开始使用新的目录')).toBeDefined()
  })

  it('deduplicates picked folders and handles picker cancellation and failure without losing the list', () => {
    const b = bench()
    b.ask(alpha)
    b.addFolder('/third')
    b.addFolder('/third')
    b.addFolder('/alpha')
    expect(folderPaths()).toEqual(['/alpha', '/third'])

    fireEvent.click(button('添加文件夹'))
    fireEvent.click(screen.getByRole('button', { name: 'picker cancel' }))
    expect(screen.queryByTestId('directory-flow')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.click(button('添加文件夹'))
    fireEvent.click(screen.getByRole('button', { name: 'picker fail' }))
    expect(screen.queryByTestId('directory-flow')).toBeNull()
    expect(screen.getByRole('alert').textContent).toBe('picker unavailable')
    expect(folderPaths()).toEqual(['/alpha', '/third'])
    b.addFolder('/fourth')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(folderPaths()).toEqual(['/alpha', '/third', '/fourth'])
  })
})

describe('Edit workspace wiring', () => {
  it('opens the requested Workspace, declares the fourth directory flow, and saves title and resources', async () => {
    const b = await mountedWorkspaceClient()
    const registration = overlay(b, 'workspace.edit-project')
    expect(registration).toBeDefined()
    expect(b.slots.spec('workspace.dialogs.directoryFlow')).toMatchObject({ kind: 'single', scope: 'root' })
    b.ctx.uiWorkspace.editProject(wid('alpha'))
    const edit = faceOf(registration) as EditProjectDialogInjected
    expect(edit.hooks.editProjectRequest.getSnapshot()).toBe('alpha')

    const disposeFlow = b.slots.register({ name: 'workspace.dialogs.directoryFlow' }, () => null)
    expect(edit.hooks.directoryFlow.getSnapshot()).toBe(true)
    disposeFlow()
    expect(edit.hooks.directoryFlow.getSnapshot()).toBe(false)
    edit.checkFolders(dirs('/new-main'))
    expect(b.checkResources).toHaveBeenCalledWith(dirs('/new-main'))

    await edit.saveProject(alpha, { title: 'Shared title', resources: dirs('/new-main') })
    expect(b.renameWorkspace).toHaveBeenCalledWith('alpha', 'Shared title')
    expect(b.updateEnvironment).toHaveBeenCalledWith('alpha-environment', dirs('/new-main'))
    expect(edit.hooks.editProjectRequest.getSnapshot()).toBe('alpha')
    await b.ctx.fiber.dispose()
  })

  it('does not open without workspace/rename permission and opens when the grant allows it', async () => {
    const b = await mountedWorkspaceClient()
    b.accessSource.mockImplementation((_kind, _id, action) => createSnapshotStore(action !== 'workspace/rename'))
    b.ctx.uiWorkspace.editProject(wid('alpha'))
    const edit = faceOf(overlay(b, 'workspace.edit-project')) as EditProjectDialogInjected
    expect(edit.hooks.editProjectRequest.getSnapshot()).toBeNull()

    b.accessSource.mockImplementation(() => createSnapshotStore(true))
    b.ctx.uiWorkspace.editProject(wid('alpha'))
    expect(edit.hooks.editProjectRequest.getSnapshot()).toBe('alpha')
    await b.ctx.fiber.dispose()
  })
})
