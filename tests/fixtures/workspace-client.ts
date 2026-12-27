import { Context } from '@deepseek-ai/cordis'
import { createSnapshotStore, type SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client'
import type { ClientRemoteAccess } from '@deepseek-ai/dsh-api-remote-access/client'
import type { EnvironmentView, WorkspaceSnapshot, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { StoredEntry } from '@deepseek-ai/dsh-client-ui-slots/client'
import { apply as localeApply, inject as localeInject } from '@deepseek-ai/dsh-client-locale/client'
import { vi } from 'vitest'
import { apply } from '../../src/client/workspace/index.ts'
import { zh } from '../../src/client/workspace/locales.ts'

export const sid = (id: string): SessionId => id as SessionId
export const wid = (id: string): WorkspaceView['workspaceId'] => id as WorkspaceView['workspaceId']

export function session(value: string): SessionSummary {
  return {
    id: sid(value), displayTitle: `Session ${value}`, running: false, blank: false, updatedAt: 1_000, cwd: '/w',
  }
}

export function listState(byId: Record<string, SessionSummary>): SessionListState {
  return { ids: Object.keys(byId), byId, current: undefined, phase: 'pending', projectionsBySession: {} }
}

export function workspacesState(items: readonly WorkspaceView[]): WorkspaceSnapshot {
  return { items, archivedSessionIds: [], state: 'idle', phase: 'ready', error: null }
}

export function translate(key: string, params: Record<string, unknown> = {}): string {
  const text = (zh as Record<string, string>)[key] ?? key
  return Object.entries(params).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, String(value)), text)
}

export const settled = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 0) })

export interface BenchOptions {
  readonly blankCwds?: readonly string[]
  readonly mainFolder?: string
  readonly ready?: boolean
}

export interface WorkspaceClientBench {
  readonly ctx: Context
  readonly slots: SlotRegistry
  readonly archiveAllSessions: ReturnType<typeof vi.fn<() => Promise<readonly SessionId[]>>>
  readonly createSession: ReturnType<typeof vi.fn>
  readonly forkSession: ReturnType<typeof vi.fn>
  readonly renameWorkspace: ReturnType<typeof vi.fn>
  readonly updateEnvironment: ReturnType<typeof vi.fn>
  readonly checkResources: ReturnType<typeof vi.fn>
  readonly accessSource: ReturnType<typeof vi.fn<ClientRemoteAccess['source']>>
  readonly environments: SnapshotStore<readonly EnvironmentView[]>
  readonly selectPanel: ReturnType<typeof vi.fn>
  readonly releases: ReturnType<typeof vi.fn>[]
}

export async function workspaceClientBench(options: BenchOptions = {}): Promise<WorkspaceClientBench> {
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
  const blankCwds = options.blankCwds ?? []
  const blanks = Object.fromEntries(blankCwds.map((cwd, index) => [`blank-${index}`, {
    ...session(`blank-${index}`), blank: true, cwd,
  }]))
  const createSession = vi.fn(async (request: { readonly sessionId?: string }) => request.sessionId ?? 'created')
  const forkSession = vi.fn(async () => 'forked')
  const refreshProjections = vi.fn(async () => {})
  ctx.provide('sessions', {
    list: createSnapshotStore({
      ...listState({ current: session('current'), ...blanks }), phase: options.ready === true ? 'ready' : 'pending',
    }),
    retain, subagentAddress: () => undefined, create: createSession, fork: forkSession, refreshProjections,
  })
  const workspace: WorkspaceView = {
    workspaceId: wid('alpha'), defaultEnvironmentId: 'alpha-environment' as never,
    path: '/projects/alpha', title: 'alpha',
    sessionIds: [sid('current'), sid('other'), ...blankCwds.map((_, index) => sid(`blank-${index}`))],
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  }
  const initialEnvironments: readonly EnvironmentView[] = [{
    environmentId: 'alpha-environment' as never, resources: [{ kind: 'dir', path: options.mainFolder ?? '/projects/alpha' }],
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  }]
  const environments = createSnapshotStore<readonly EnvironmentView[]>(initialEnvironments)
  const renameWorkspace = vi.fn(async () => workspace)
  const updateEnvironment = vi.fn(async (environmentId: string, resources: readonly { kind: 'dir'; path: string }[]) => ({
    environmentId, resources, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  }))
  const checkResources = vi.fn(async () => true)
  ctx.provide('workspaces', {
    list: createSnapshotStore(workspacesState([workspace])),
    environments,
    unavailableDirectories: createSnapshotStore(new Set<string>()),
    rename: renameWorkspace,
    updateEnvironment,
    checkResources,
    archiveAllSessions,
  } as never)
  ctx.provide('remote', { $host: { home: undefined, isLoopback: true } } as never)
  ctx.provide('remote:directoryPicker', {})
  ctx.provide('layout', {
    beginNavigation: () => new AbortController().signal,
    selectPanel,
    toggleSidebar: () => {},
    panelInfo: createSnapshotStore({ activePanelId: null }),
  } as never)
  ctx.provide('shortcuts', { register: () => () => {}, catalog: createSnapshotStore([]) } as never)
  const accessSource = vi.fn<ClientRemoteAccess['source']>(() => createSnapshotStore(true))
  ctx.provide('remoteAccess', { source: accessSource } as never)
  ctx.provide('remote:sessionGraphFolders', { list: async () => ({ ok: true, value: [] }) } as never)
  ctx.provide('remote:sessionGraphWorkspaces', { restore: async () => ({ ok: true, value: { sessionIds: [] } }) } as never)
  ctx.provide('configForms', { get: () => undefined } as never)
  await ctx.plugin({ inject: [...localeInject], apply: localeApply })
  return {
    ctx, slots, archiveAllSessions, createSession, forkSession, renameWorkspace, updateEnvironment, checkResources,
    accessSource, environments, selectPanel, releases,
  }
}

export async function mountedWorkspaceClient(options: BenchOptions = {}): Promise<WorkspaceClientBench> {
  const b = await workspaceClientBench(options)
  b.slots.register({ name: 'root', children: {
    'sidebar.workspaces': { kind: 'single', scope: 'root' },
    'shell.overlay': { kind: 'list', scope: 'root' },
  } } as never, () => null)
  apply(b.ctx)
  await settled()
  return b
}

export function faceOf(registration: StoredEntry | undefined): unknown {
  if (registration === undefined || registration.inject === undefined) throw new Error('no injectable registration')
  return (registration.inject as () => unknown)()
}

export function overlay(b: WorkspaceClientBench, id: string): StoredEntry | undefined {
  return b.slots.entries('shell.overlay').find(candidate => candidate.options.id === id)
}

export function notice(b: WorkspaceClientBench, key: string): StoredEntry | undefined {
  return b.slots.entries('workspace.toast').find(candidate => candidate.options.key === key)
}
