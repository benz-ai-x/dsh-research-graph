import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { topicHost } from './fixtures/research-topics-host.ts'
import { ownerPeer } from './fixtures/owner-peer.ts'
import { inspectSession } from './fixtures/sessions.ts'
import { createSession } from './fixtures/session-store.ts'

const cleanups: (() => Promise<void>)[] = []
afterEach(async () => { for (const dispose of cleanups.splice(0).reverse()) await dispose() })

describe('Knowledge extraction public Host workflow', () => {
  it('previews the included range, validates model citations and saves only explicit reviewed drafts', async () => {
    const root = await mkdtemp(join(tmpdir(), 'session-graph-extraction-'))
    cleanups.push(() => rm(root, { recursive: true, force: true }))
    let host = await topicHost(root, cleanups)
    const session = await createSession(host.ctx, undefined, { meta: { cwd: '/a' } })
    for (let turn = 1; turn <= 3; turn += 1) {
      session.append('turn/start', { turn })
      session.append('user/message', createUserMessage({ source: { kind: 'user' },
        content: [{ type: 'text', text: `证据 ${turn}：${'长文本'.repeat(200)}` }] }), { surfaceOp: 'append' })
      session.append('turn/end', { turn, reason: { kind: 'completed' } })
    }
    const before = await inspectSession(host.ctx, session.id)
    const starts = before.events.filter(event => event.type === 'turn/start').map(event => event.seq)
    const ends = before.events.filter(event => event.type === 'turn/end').map(event => event.seq)
    const invoke = (method: string, request: unknown, signal = new AbortController().signal) => host.ctx.typertGateway.invoke({ peer: ownerPeer(host.ctx),
      namespace: 'sessionGraphKnowledge', method, args: { request }, signal,
    })
    const preview = await invoke('prepareExtraction', {
      source: { kind: 'discussion', sessionId: session.id, startSeq: starts[0], endSeq: ends[2] }, budgetChars: 1200,
    })
    expect(preview.selected.source.turns).toHaveLength(3)
    expect(preview.included.source.turns).toHaveLength(1)
    expect(preview.omitted).toEqual([{ startSeq: starts[1], endSeq: ends[1] }, { startSeq: starts[2], endSeq: ends[2] }])
    expect(host.ctx.llm.stream).not.toHaveBeenCalled()
    await host.ctx.fiber.dispose()
    host = await topicHost(root, cleanups)
    const base = { title: '提炼方法', question: '如何处理证据', conclusion: '先检查条件', rationale: '', openQuestions: '', kind: 'method', status: 'confirmed' }
    vi.mocked(host.ctx.llm.stream).mockImplementation(async function* (options) {
      expect(options.provider).toBe('fixture')
      expect(options.model).toBe('fixed-v1')
      expect(options.system).toContain('每个景点分别生成一张知识卡片')
      const input = JSON.stringify(options.messages)
      expect(input).toContain('证据 1')
      expect(input).not.toContain('证据 2')
      yield { type: 'text-delta', index: 0, text: JSON.stringify({ cards: [
        { ...base, citations: [{ startSeq: starts[0], endSeq: ends[0] }] },
        { ...base, title: '越界引用', citations: [{ startSeq: starts[1], endSeq: ends[1] }] },
        { ...base, title: '无引用', citations: [] },
      ] }) }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })
    const generated = await invoke('extract', { preparationId: preview.preparationId, provider: 'fixture', model: 'fixed-v1',
      instruction: '每个景点分别生成一张知识卡片' })
    expect(generated.drafts).toHaveLength(3)
    expect(generated.drafts[0]).toMatchObject({ content: { status: 'draft' }, needsVerification: false, invalidCitations: 0,
      sources: [{ kind: 'extraction', preparationId: preview.preparationId, startSeq: starts[0], endSeq: ends[0] }] })
    expect(generated.drafts[1]).toMatchObject({ sources: [], needsVerification: true, invalidCitations: 1 })
    expect(generated.drafts[2]).toMatchObject({ sources: [], needsVerification: true, invalidCitations: 0 })
    expect(await invoke('search', { query: '' })).toEqual([])
    const draft = generated.drafts[0]
    const saved = await invoke('save', { cardId: draft.cardId, revisionId: draft.revisionId,
      content: { ...draft.content, conclusion: '人工修订后的方法' }, sources: draft.sources })
    expect(saved.revisions[0].content.conclusion).toBe('人工修订后的方法')
    expect(saved.revisions[0].sources[0]).toEqual(preview.included)
    await expect(invoke('save', { cardId: generated.drafts[1].cardId, revisionId: generated.drafts[1].revisionId,
      content: generated.drafts[1].content, sources: [{ kind: 'extraction', preparationId: preview.preparationId,
        startSeq: starts[1], endSeq: ends[1] }] })).rejects.toThrow('outside')

    let release!: () => void
    let started!: () => void
    const waiting = new Promise<void>(resolve => { release = resolve })
    const entered = new Promise<void>(resolve => { started = resolve })
    let modelSignal: AbortSignal | undefined
    vi.mocked(host.ctx.llm.stream).mockImplementationOnce(async function* (options) {
      modelSignal = options.signal
      started()
      await waiting
      yield { type: 'text-delta', index: 0, text: '{}' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })
    const controller = new AbortController()
    const canceled = expect(invoke('extract', { preparationId: preview.preparationId, provider: 'fixture', model: 'fixed-v1' }, controller.signal)).rejects.toThrow()
    await entered
    controller.abort(new Error('User canceled'))
    expect(modelSignal?.aborted).toBe(true)
    release()
    await canceled
    expect(await invoke('search', { query: '' })).toEqual([saved])
    // The attached-only original disappeared with the first Host; its retained
    // extraction snapshot still supports generation and the explicit save.
    await expect(inspectSession(host.ctx, session.id)).rejects.toThrow('not found')
    expect(session.snapshotEvents()).toEqual(before.events)
  })

  it('saves reviewed per-attraction fixture drafts into the selected Topic with exact sources', async () => {
    const root = await mkdtemp(join(tmpdir(), 'session-graph-itinerary-extraction-'))
    cleanups.push(() => rm(root, { recursive: true, force: true }))
    const host = await topicHost(root, cleanups)
    const session = await createSession(host.ctx, undefined, { meta: { cwd: '/a' } })
    session.append('turn/start', { turn: 1 })
    session.append('user/message', createUserMessage({ source: { kind: 'user' },
      content: [{ type: 'text', text: '大同行程：华严寺、云冈石窟、大同古城墙。' }] }), { surfaceOp: 'append' })
    session.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
    const events = (await inspectSession(host.ctx, session.id)).events
    const startSeq = events.find(event => event.type === 'turn/start')!.seq
    const endSeq = events.find(event => event.type === 'turn/end')!.seq
    const invoke = (method: string, request: unknown) => host.ctx.typertGateway.invoke({ peer: ownerPeer(host.ctx),
      namespace: 'sessionGraphKnowledge', method, args: { request }, signal: new AbortController().signal,
    })
    const preview = await invoke('prepareExtraction', { source: { kind: 'discussion', sessionId: session.id, startSeq, endSeq }, budgetChars: 20_000 })
    const attractions = ['华严寺', '云冈石窟', '大同古城墙']
    vi.mocked(host.ctx.llm.stream).mockImplementation(async function* (options) {
      expect(options.system).toContain('每个景点分别生成一张知识卡片')
      yield { type: 'text-delta', index: 0, text: JSON.stringify({ cards: attractions.map(title => ({
        title, question: `${title}的行程要点是什么？`, conclusion: `${title}的参观安排仍需人工核对。`, rationale: '', openQuestions: '', kind: 'conclusion',
        citations: [{ startSeq, endSeq }],
      })) }) }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })
    const generated = await invoke('extract', { preparationId: preview.preparationId, provider: 'fixture', model: 'fixed-v1',
      instruction: '每个景点分别生成一张知识卡片' })
    expect(generated.drafts.map(draft => draft.content.title)).toEqual(attractions)
    expect(await invoke('search', { query: '' })).toEqual([])
    const topicId = crypto.randomUUID()
    await host.ctx.sessionGraphTopics.write({ kind: 'create', topicId, title: '大同旅行研究' }, new AbortController().signal)
    for (const draft of generated.drafts) {
      const saved = await invoke('save', { cardId: draft.cardId, revisionId: draft.revisionId, topicId,
        content: { ...draft.content, conclusion: `人工核对：${draft.content.title}` }, sources: draft.sources })
      expect(saved.topicIds).toEqual([topicId])
      expect(saved.revisions[0].sources[0].source).toMatchObject({ startSeq, endSeq })
    }
    const cards = await invoke('search', { query: '', topicId })
    expect(new Set(cards.map(card => card.revisions[0].content.title))).toEqual(new Set(attractions))
    expect(cards.every(card => card.revisions[0].content.conclusion.startsWith('人工核对：'))).toBe(true)
  })
})
