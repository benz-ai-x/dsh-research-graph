import { Context } from '@deepseek-ai/cordis'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import * as JsonlSessionPersistence from '@deepseek-ai/dsh-session-persistence-jsonl'
import SqliteSessionQueryEngine from '@deepseek-ai/dsh-session-query-sqlite'
import TypertRegistry from '@deepseek-ai/dsh-typert-registry'
import TypertGatewayService from '@deepseek-ai/dsh-api-gateway'
import { createSessionTestController } from 'harness-session-controller-test-support'
import Storage from '@deepseek-ai/dsh-storage'
import * as StorageJson from '@deepseek-ai/dsh-storage-json'
import * as StorageDomain from '@deepseek-ai/dsh-storage-domain'
import { join } from 'node:path'
import { expect, vi } from 'vitest'
import { apply, inject } from '../../src/index.ts'
import { ownerPeer } from './owner-peer.ts'
import { mountSessionStore } from './session-store.ts'

interface TopicHostWorkspace {
  id: string
  title: string
  defaultEnvironmentId: string
  sessionIds: string[]
  attachSession(sessionId: string): Promise<void>
}

export async function topicHost(
  root: string,
  cleanups: (() => Promise<void>)[],
  beforeApply?: (ctx: Context, workspaces: TopicHostWorkspace[]) => Promise<void>,
) {
  const ctx = new Context()
  cleanups.push(async () => {
    await ctx.fiber.dispose()
  })
  await ctx.plugin(Storage)
  await ctx.plugin(StorageJson, { root: join(root, 'data') })
  await ctx.plugin(StorageDomain, { backend: 'json' })
  expect(ctx.get('storageDomain'), 'storage domain fixture is available').toBeDefined()
  await mountSessionStore(ctx)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(JsonlSessionPersistence, { root: join(root, 'sessions'), compression: 'none' })
  await ctx.plugin(TypertRegistry)
  await ctx.plugin(SqliteSessionQueryEngine, { path: ':memory:', openAt: 'never' })
  const workspaces = [
    { id: 'a', title: 'Research A', defaultEnvironmentId: 'environment-a', sessionIds: [] as string[] },
    { id: 'b', title: 'Research B', defaultEnvironmentId: 'environment-b', sessionIds: [] as string[] },
  ].map(row => Object.assign(row, {
    attachSession: async (sessionId: string) => {
      if (!row.sessionIds.includes(sessionId)) row.sessionIds.push(sessionId)
    },
  }))
  const workspaceDirectories: Record<string, string> = { 'environment-a': '/a', 'environment-b': '/b' }
  const archivedSessionIds: string[] = []
  ctx.provide('workspaceRegistry', {
    list: () => workspaces,
    archivedSessionIds,
    environments: { mainDirectory: (id: string) => workspaceDirectories[id]! },
  })
  ctx.provide('llm', { stream: vi.fn(() => { throw new Error('Topics must not call a model') }) })
  // The released branch flow adopts its persisted seed through agents.resume.
  ctx.provide('agents', { get: () => undefined, resume: vi.fn(async () => {}) })
  ctx.provide('agentDefaultModel', { currentSelection: () => ({ provider: 'test', model: 'test' }) })
  await createSessionTestController(ctx, {
    cwd: '/a', defaultModelSelection: () => ({ provider: 'test', model: 'test' }),
  })
  await beforeApply?.(ctx, workspaces)
  expect(ctx.get('sessionController'), 'Session Controller fixture is available').toBeDefined()
  await ctx.plugin({ apply, inject })
  expect(ctx.get('sessionGraphTopics'), 'topic service is ready when plugin startup completes').toBeDefined()
  expect(ctx.get('sessionGraphFolders'), 'Workspace folder service is ready when plugin startup completes').toBeDefined()
  await ctx.plugin(TypertGatewayService)
  const invoke = (method: string, request?: unknown, signal = new AbortController().signal) => ctx.typertGateway.invoke({
    namespace: 'sessionGraphTopics', method, args: request === undefined ? {} : { request },
    peer: ownerPeer(ctx), signal,
  })
  const invokeFolders = (method: string, request?: unknown, signal = new AbortController().signal) => ctx.typertGateway.invoke({
    namespace: 'sessionGraphFolders', method, args: request === undefined ? {} : { request },
    peer: ownerPeer(ctx), signal,
  })
  return { ctx, workspaces, workspaceDirectories, archivedSessionIds, invoke, invokeFolders }
}
