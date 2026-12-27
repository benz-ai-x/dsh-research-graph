import { randomUUID } from 'node:crypto'
import { mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { checkSessionLog } from '@deepseek-ai/dsh-session'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
// The Session class moved to the Store package in DSH 0.2.3-alpha.4 and is
// constructed over Session data (`fromData`); `Session` stays an interface in
// `@deepseek-ai/dsh-session`.
import { Session } from '@deepseek-ai/dsh-session-store'
import { topicHost } from './fixtures/research-topics-host.ts'
import { discussionTurns } from '../src/session-discussion.ts'
import { inspectSession, observationOf, writeColdHistory } from './fixtures/sessions.ts'
import { createSession, prepareSession } from './fixtures/session-store.ts'

const cleanups: (() => Promise<void>)[] = []
const signal = (): AbortSignal => new AbortController().signal
afterEach(async () => { for (const close of cleanups.splice(0).reverse()) await close() })

async function fixture({ queued = false } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'research-history-branch-'))
  cleanups.push(() => rm(root, { recursive: true, force: true }))
  const host = await topicHost(root, cleanups)
  const source = await prepareSession(host.ctx, undefined, { meta: { cwd: '/a' } })
  await writeColdHistory(host.ctx, source, source => {
    for (let turn = 1; turn <= 5; turn += 1) {
      source.append('turn/start', { turn })
      source.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: `Question ${turn}` }] }), { surfaceOp: 'append' })
      source.append('turn/end', { turn, reason: { kind: 'completed' } })
      // A prompt queued between turns is inherited by a cut that ends after this turn.
      if (queued && turn === 2) source.append('agent/inbox/spliced', { target: 'next-turn', start: 0,
        inserted: [createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Queued follow-up' }] })] })
    }
  })
  const writer = await host.ctx.sessionPersistence.create(source.header)
  try { await writer.append(source.snapshotEvents()); await writer.flush() } finally { await writer.close() }
  const topicId = randomUUID()
  await host.ctx.sessionGraphTopics.write({ kind: 'create', topicId, title: 'Branch research' }, signal())
  await host.ctx.sessionGraphTopics.write({ kind: 'add', topicId, sessionIds: [source.id] }, signal())
  const turn = discussionTurns(source.snapshotEvents())[1]!
  const request = { operationId: randomUUID(), sessionId: source.id, startSeq: turn.startSeq, endSeq: turn.endSeq!, topicId }
  return { ...host, root, source, request }
}

async function crashedFixture(withCompletedTurn = false) {
  const root = await mkdtemp(join(tmpdir(), 'research-history-branch-crashed-'))
  cleanups.push(() => rm(root, { recursive: true, force: true }))
  const host = await topicHost(root, cleanups)
  const source = await prepareSession(host.ctx, undefined, { meta: { cwd: '/a' } })
  await writeColdHistory(host.ctx, source, source => {
    if (withCompletedTurn) {
      source.append('turn/start', { turn: 1 })
      source.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Stored question' }] }), { surfaceOp: 'append' })
      source.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
      source.append('session/title', { title: 'Standalone title', messageSeqs: [], source: { kind: 'user' } })
    }
    const turn = withCompletedTurn ? 2 : 1
    source.append('turn/start', { turn })
    source.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Crashed question' }] }), { surfaceOp: 'append' })
  })
  const stored = [...source.snapshotEvents()]
  const writer = await host.ctx.sessionPersistence.create(source.header)
  try { await writer.append(stored); await writer.flush() } finally { await writer.close() }
  const observation = await host.ctx.sessionQuery.observeSession(source.id, { projectionMode: 'none' })
  let observedEvents: typeof stored
  try {
    expect(observation.persistedEventCount).toBe(stored.length)
    observedEvents = [...observation.events]
  } finally {
    observation[Symbol.dispose]()
  }
  expect(observedEvents.length).toBeGreaterThan(stored.length)
  const selected = discussionTurns(observedEvents)[0]!
  const request = { operationId: randomUUID(), sessionId: source.id, startSeq: selected.startSeq, endSeq: selected.endSeq! }
  return { ...host, root, source, stored, request }
}

function nativeCreation(host: Awaited<ReturnType<typeof topicHost>>, unavailable = false, workspaceIndex = 0) {
  const workspace = Object.assign(host.workspaces[workspaceIndex]!, {
    attachSession: vi.fn(async (sessionId: SessionId) => {
      if (unavailable) throw new Error('Workspace storage offline')
      if (!workspace.sessionIds.includes(sessionId)) workspace.sessionIds.push(sessionId)
    }),
  })
  Object.assign(host.ctx.workspaceRegistry, { get: () => workspace })
  // Keep the released native adoption seam; the seed is already persisted, so resume is a no-op.
  const resume = vi.spyOn(host.ctx.agents, 'resume').mockResolvedValue(undefined)
  return { workspace, resume }
}

describe('Historical branch public Host workflow', () => {
  it('keeps an adopted child openable after Workspace attachment fails and recovers the same continued child after restart', async () => {
    const host = await fixture()
    const before = host.source.snapshotEvents()
    const native = nativeCreation(host, true)
    const rename = vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    const failed = await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())
    expect(native.resume).toHaveBeenCalledExactlyOnceWith({ resumeSessionId: preview.targetSessionId, agentOptions: { provider: 'test', model: 'test' } })
    expect(native.workspace.attachSession).toHaveBeenCalledExactlyOnceWith(preview.targetSessionId)
    expect(rename).not.toHaveBeenCalled()
    expect(failed).toMatchObject({ stage: 'created', targetSessionId: preview.targetSessionId,
      error: 'Workspace storage offline' })
    expect(await host.ctx.sessionGraphBranch.prepare(host.request, signal())).toEqual(failed)
    // A user can continue the retained child before its Workspace association recovers.
    const inherited = await inspectSession(host.ctx, preview.targetSessionId as SessionId)
    const writer = await host.ctx.sessionPersistence.open(preview.targetSessionId as SessionId, 'write')
    try {
      const continuation = Session.fromData(new ArraySessionData(checkSessionLog(
        preview.targetSessionId as SessionId, structuredClone(writer.header),
        structuredClone(inherited.events), writer.inheritedEventCount, 'detached',
      ), host.ctx.sessionData), { mode: 'restore' })
      continuation.append('turn/start', { turn: 3 })
      continuation.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Continue the retained child' }] }), { surfaceOp: 'append' })
      continuation.append('turn/end', { turn: 3, reason: { kind: 'completed' } })
      await writer.append(continuation.snapshotEvents().slice(inherited.events.length))
      await writer.flush()
    } finally { await writer.close() }
    const continued = await inspectSession(host.ctx, preview.targetSessionId as SessionId)
    await host.ctx.fiber.dispose()
    const restarted = await topicHost(host.root, cleanups)
    const recovery = nativeCreation(restarted)
    vi.spyOn(restarted.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    expect(await restarted.ctx.sessionGraphBranch.read({ operationId: preview.operationId }, signal())).toEqual(failed)
    const ready = await restarted.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())
    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: preview.targetSessionId })
    expect(ready.error).toBeUndefined()
    expect(await restarted.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())).toEqual(ready)
    expect(recovery.resume).toHaveBeenCalledOnce()
    expect(recovery.workspace.sessionIds).toContain(preview.targetSessionId)
    const child = await inspectSession(restarted.ctx, preview.targetSessionId as SessionId)
    expect(child.events).toEqual(continued.events)
    expect(discussionTurns(child.events).map(turn => turn.turn)).toEqual([1, 2, 3])
    expect((await inspectSession(restarted.ctx, host.source.id)).events).toEqual(before)
    expect((await restarted.ctx.sessionGraphTopics.read({ topicId: host.request.topicId }, signal())).sources)
      .toEqual(expect.arrayContaining([expect.objectContaining({ sessionId: preview.targetSessionId, parentSessionId: host.source.id })]))
    expect((await restarted.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toHaveLength(1)
  })

  it('cancels inherited queued input inside the frozen seed so the read-only prepared child is never written', async () => {
    const host = await fixture({ queued: true })
    vi.spyOn(host.ctx.agents, 'resume').mockResolvedValue(undefined)
    vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 9 })
    const record = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    expect(record).toMatchObject({ firstTurn: 1, lastTurn: 2, inheritedEventCount: 7, stage: 'prepared' })
    const ready = await host.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())
    expect(ready.error).toBeUndefined()
    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: record.targetSessionId })
    const child = await inspectSession(host.ctx, record.targetSessionId as SessionId)
    expect(child.inheritedEventCount).toBe(7)
    expect(child.events.map(event => event.seq)).toEqual(child.events.map((_event, index) => index))
    // The inherited admission, the native end-seed marker at the cut, then the cancellation.
    expect(child.events.slice(6).map(event => [event.type, event.data])).toEqual([
      ['agent/inbox/spliced', expect.objectContaining({ target: 'next-turn', start: 0, inserted: [expect.objectContaining({ role: 'user' })] })],
      ['session/end-seed', { inherited: true }],
      ['agent/inbox/spliced', { target: 'next-turn', start: 0, removedCount: 1, inserted: [], outcome: 'canceled' }],
    ])
  })

  it('previews without creating, inherits exactly two of five turns, and retries topic failure on the same child after restart', async () => {
    const host = await fixture()
    const before = host.source.snapshotEvents()
    const resume = vi.spyOn(host.ctx.agents, 'resume').mockResolvedValue(undefined)
    const rename = vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const record = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    expect(record).toMatchObject({ firstTurn: 1, lastTurn: 2, inheritedEventCount: 6, stage: 'prepared' })
    expect(resume).not.toHaveBeenCalled()
    expect(rename).not.toHaveBeenCalled()
    expect(await host.ctx.sessionPersistence.stat(record.targetSessionId as SessionId)).toBeUndefined()
    const membership = vi.spyOn(host.ctx.sessionGraphTopics, 'write').mockRejectedValueOnce(new Error('Topic storage offline'))
    const failed = await host.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())
    expect(failed).toMatchObject({ stage: 'created', targetSessionId: record.targetSessionId, error: 'Topic storage offline' })
    const child = await inspectSession(host.ctx, record.targetSessionId as SessionId)
    expect(child.meta).toMatchObject({ parentSession: host.source.id, cwd: '/a', isSeeded: true })
    expect(child.inheritedEventCount).toBe(6)
    expect(discussionTurns(child.events).map(turn => turn.turn)).toEqual([1, 2])
    expect((await inspectSession(host.ctx, host.source.id)).events).toEqual(before)
    expect(membership).toHaveBeenCalledOnce()
    await host.ctx.fiber.dispose()
    const restarted = await topicHost(host.root, cleanups)
    vi.spyOn(restarted.ctx.agents, 'resume').mockResolvedValue(undefined)
    vi.spyOn(restarted.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    expect(await restarted.ctx.sessionGraphBranch.read({ operationId: record.operationId }, signal())).toEqual(failed)
    const ready = await restarted.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())
    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: record.targetSessionId })
    expect(ready.error).toBeUndefined()
    expect(await restarted.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())).toEqual(ready)
    const topic = await restarted.ctx.sessionGraphTopics.read({ topicId: host.request.topicId }, signal())
    expect(topic.sources.find(item => item.sessionId === record.targetSessionId)).toMatchObject({ parentSessionId: host.source.id })
    expect((await restarted.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toHaveLength(1)
  })

  it('attaches the child to the source formal Workspace before directory fallback', async () => {
    const host = await fixture()
    host.workspaces[1]!.sessionIds.push(host.source.id)
    const native = nativeCreation(host, false, 1)
    const fallback = vi.spyOn(host.workspaces[0]!, 'attachSession')
    vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    const ready = await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())

    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: preview.targetSessionId })
    expect(native.workspace.attachSession).toHaveBeenCalledExactlyOnceWith(preview.targetSessionId)
    expect(fallback).not.toHaveBeenCalled()
  })

  it('rejects a synthetic interrupted closer without creating a target when no stored turn completed', async () => {
    const host = await crashedFixture()
    const resume = vi.spyOn(host.ctx.agents, 'resume')

    await expect(host.ctx.sessionGraphBranch.prepare(host.request, signal())).rejects.toThrow('The selected completed turn is unavailable')
    expect(await host.ctx.sessionGraphBranch.read({ operationId: host.request.operationId }, signal())).toBeNull()
    expect((await host.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toEqual([])
    expect(resume).not.toHaveBeenCalled()
  })

  it('inherits only the stored prefix and standalone events before a crashed open turn', async () => {
    const host = await crashedFixture(true)
    nativeCreation(host)
    vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    expect(preview).toMatchObject({ firstTurn: 1, lastTurn: 1, inheritedEventCount: 4, stage: 'prepared' })

    const ready = await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())

    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: preview.targetSessionId })
    const child = await inspectSession(host.ctx, preview.targetSessionId as SessionId)
    expect(child.inheritedEventCount).toBe(4)
    expect(child.events.slice(0, 4)).toEqual(host.stored.slice(0, 4))
    expect(child.events[3]).toMatchObject({ type: 'session/title' })
    expect(child.events.slice(4).map(event => event.type)).toEqual(['session/end-seed'])
  })

  it('rejects a side conversation before preparing a historical Branch', async () => {
    const host = await fixture()
    const side = await createSession(host.ctx, undefined, {
      meta: { cwd: '/a', origin: 'side', parentSession: host.source.id },
    })
    side.append('turn/start', { turn: 1 })
    side.append('user/message', createUserMessage({
      source: { kind: 'user' }, content: [{ type: 'text', text: 'Side question' }],
    }), { surfaceOp: 'append' })
    side.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
    const resume = vi.spyOn(host.ctx.agents, 'resume')
    await expect(host.ctx.sessionGraphBranch.prepare({
      ...host.request, sessionId: side.id, startSeq: 0, endSeq: 2,
    }, signal())).rejects.toThrow('This source cannot be branched')
    expect(resume).not.toHaveBeenCalled()
  })

  it('prepares and submits a historical Branch from a rewind Session', async () => {
    const host = await fixture()
    const rewind = await createSession(host.ctx, undefined, {
      meta: { cwd: '/a', origin: 'rewind', parentSession: host.source.id },
    })
    rewind.append('turn/start', { turn: 1 })
    rewind.append('user/message', createUserMessage({
      source: { kind: 'user' }, content: [{ type: 'text', text: 'Rewind question' }],
    }), { surfaceOp: 'append' })
    rewind.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
    host.archivedSessionIds.push(host.source.id)
    nativeCreation(host)
    vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const preview = await host.ctx.sessionGraphBranch.prepare({
      ...host.request, sessionId: rewind.id, startSeq: 0, endSeq: 2,
    }, signal())
    const ready = await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())
    expect(ready).toMatchObject({ stage: 'ready', targetSessionId: preview.targetSessionId })
    expect(ready.error).toBeUndefined()
    const child = await inspectSession(host.ctx, preview.targetSessionId as SessionId)
    expect(discussionTurns(child.events).map(turn => turn.turn)).toEqual([1])
    expect(child.meta.parentSession).toBe(rewind.id)
  })

  it('refuses invalid, past-end and stale boundaries before creating a target', async () => {
    const host = await fixture()
    const resume = vi.spyOn(host.ctx.agents, 'resume').mockResolvedValue(undefined)
    await expect(host.ctx.sessionGraphBranch.prepare({ ...host.request, endSeq: 999 }, signal())).rejects.toThrow('unavailable')
    await expect(host.ctx.sessionGraphBranch.prepare({ ...host.request, startSeq: 4 }, signal())).rejects.toThrow('unavailable')
    const record = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    vi.spyOn(host.ctx.sessionQuery, 'observeSession').mockImplementation(async () => { throw new Error('Source unavailable') })
    expect(await host.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())).toMatchObject({ stage: 'prepared', error: 'Source unavailable' })
    expect(resume).not.toHaveBeenCalled()
    await expect(host.ctx.sessionGraphBranch.prepare({ ...host.request, endSeq: 8 }, signal())).rejects.toThrow('another source')
  })

  it('retries failed naming without creating a second identity', async () => {
    const host = await fixture()
    const record = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    vi.spyOn(host.ctx.agents, 'resume').mockResolvedValue(undefined)
    vi.spyOn(host.ctx.sessionController, 'rename').mockRejectedValueOnce(new Error('Rename failed')).mockResolvedValue({ title: 'branch', seq: 7 }).mockResolvedValue({ title: 'branch', seq: 7 })
    expect(await host.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())).toMatchObject({ stage: 'created', error: 'Rename failed' })
    const ready = await host.ctx.sessionGraphBranch.submit({ operationId: record.operationId }, signal())
    expect(ready.stage).toBe('ready')
    expect((await host.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toHaveLength(1)
  })

  it('keeps a persisted seed prepared until native creation acknowledges the same child', async () => {
    const host = await fixture()
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    const resume = vi.spyOn(host.ctx.agents, 'resume').mockRejectedValueOnce(new Error('Native adoption unavailable')).mockResolvedValue(undefined)
    vi.spyOn(host.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    expect(await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal()))
      .toMatchObject({ stage: 'prepared', error: 'Native adoption unavailable' })
    expect(await host.ctx.sessionPersistence.stat(preview.targetSessionId as SessionId)).toBeDefined()
    expect(await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())).toMatchObject({ stage: 'ready' })
    expect(resume.mock.calls.map(([request]) => request.resumeSessionId)).toEqual([preview.targetSessionId, preview.targetSessionId])
    expect((await host.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toHaveLength(1)
  })

  it('recovers the already persisted seed when the independent operation journal becomes unwritable', async () => {
    const host = await fixture()
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    const create = host.ctx.sessionPersistence.create.bind(host.ctx.sessionPersistence)
    const created = vi.spyOn(host.ctx.sessionPersistence, 'create').mockImplementationOnce(async (...args) => {
      const handle = await create(...args)
      const flush = handle.flush.bind(handle)
      vi.spyOn(handle, 'flush').mockImplementationOnce(async () => {
        await flush()
        await rename(join(host.root, 'data'), join(host.root, 'saved-data'))
        await writeFile(join(host.root, 'data'), 'journal unavailable')
      })
      return handle
    })
    try {
      await expect(host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())).rejects.toThrow()
      expect((await inspectSession(host.ctx, preview.targetSessionId as SessionId)).inheritedEventCount).toBe(6)
    } finally {
      await rm(join(host.root, 'data'))
      await rename(join(host.root, 'saved-data'), join(host.root, 'data'))
    }
    await host.ctx.fiber.dispose()
    const restarted = await topicHost(host.root, cleanups)
    vi.spyOn(restarted.ctx.agents, 'resume').mockResolvedValue(undefined)
    vi.spyOn(restarted.ctx.sessionController, 'rename').mockResolvedValue({ title: 'branch', seq: 7 })
    const persistedChild = await restarted.ctx.sessionPersistence.open(preview.targetSessionId as SessionId, 'read')
    try { expect(persistedChild.header).toEqual({ ...created.mock.calls[0]![0], delegationDepth: 0 }) } finally { await persistedChild.close() }
    const recovered = await restarted.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())
    expect(recovered.stage, recovered.error).toBe('ready')
    expect(recovered).toMatchObject({ stage: 'ready', targetSessionId: preview.targetSessionId })
    expect((await restarted.ctx.sessionPersistence.list()).filter(item => item.header.parentSession === host.source.id)).toHaveLength(1)
  })

  it('rejects a changed inherited prefix even when the requested turn boundaries still exist', async () => {
    const host = await fixture()
    const preview = await host.ctx.sessionGraphBranch.prepare(host.request, signal())
    const original = await inspectSession(host.ctx, host.source.id)
    vi.spyOn(host.ctx.sessionQuery, 'observeSession').mockResolvedValue(observationOf({ ...original, events: original.events.map(event => event.type === 'user/message'
      ? { ...event, data: { ...event.data, content: [{ type: 'text', text: 'Changed historical evidence' }] } } : event) }))
    expect(await host.ctx.sessionGraphBranch.submit({ operationId: preview.operationId }, signal())).toMatchObject({ stage: 'prepared', error: expect.stringContaining('history changed') })
    expect(await host.ctx.sessionPersistence.stat(preview.targetSessionId as SessionId)).toBeUndefined()
  })
})
