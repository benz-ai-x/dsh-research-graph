import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import type { SessionListState } from '@deepseek-ai/dsh-api-session-controller/client'
import type { SessionStatusSnapshot } from '@deepseek-ai/dsh-client-ui-session-status/client'
import type { WorkspaceSnapshot } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { ResearchTopic, ResearchTopicSnapshot } from '../research-topic.ts'
import { readBranchOriginMap } from './branch-links-remote.ts'
import type { GraphViewInjected } from './GraphView.tsx'
import type { SessionGraphNode } from './graph-model.ts'
import type { KnowledgeCard } from '../knowledge.ts'
import type { LayoutState } from './layout-store.ts'
import type { SessionGraphKey } from './locales.ts'
import { deriveTopicGraph } from './graph-model.ts'
import { layoutResearchGraph } from './research-layout.ts'
import { GraphCanvas } from './GraphCanvas.tsx'
import { SessionTitleControl } from './SessionTitleControl.tsx'
import { SessionHistory } from './SessionHistory.tsx'
import { InspectorFrame } from './InspectorFrame.tsx'
import { SubagentDetails } from './SubagentDetails.tsx'
import styles from './GraphView.module.css'
import { useKnowledge } from './Knowledge.tsx'
import { useSessionExtraction } from './session-extraction.ts'
import { sessionExtractionSource, type SessionExtractionSelection } from './session-extraction-source.ts'
import { KnowledgeReader } from './KnowledgeReader.tsx'
import { useResearchReuse } from './ResearchReuse.tsx'
import { useResearchRelations } from './research-relations.ts'
import { withResearchRelations } from './research-graph.ts'
import { withKnowledgeCards } from './knowledge-graph.ts'
import { loadWorkingPosition, saveWorkingPosition, workingPositionKey } from './working-position.ts'

type Translate = (key: SessionGraphKey, params?: Record<string, unknown>) => string

export interface TopicGraphContext {
  readonly toolbarTarget: HTMLElement | null
  readonly workingKey: string
  readonly sessions: SessionListState
  readonly workspaces: WorkspaceSnapshot
  readonly sessionStatus: SessionStatusSnapshot
  readonly viewedId: SessionId
  readonly actions: GraphViewInjected
}

/** Each mounted topic owns its cancellable metadata read and source inspector. */
export function TopicGraph({ topic, context, arrangement, onArrange, remove, busy, t }: {
  readonly topic: ResearchTopic
  readonly context: TopicGraphContext
  readonly arrangement: LayoutState
  readonly onArrange: (state: LayoutState) => void
  readonly remove: (sessionId: string) => void
  readonly busy: boolean
  readonly t: Translate
}): ReactElement {
  const knowledge = useKnowledge()!
  const workingKey = workingPositionKey(context.actions.hostId, context.workingKey, topic.topicId)
  const [cards, setCards] = useState<readonly KnowledgeCard[]>([])
  const [sourceCards, setSourceCards] = useState<readonly KnowledgeCard[]>([])
  const [snapshot, setSnapshot] = useState<ResearchTopicSnapshot>()
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error' | 'canceled'>('loading')
  const [revision, setRevision] = useState(0)
  const active = useRef<AbortController>(undefined)
  const reuse = useResearchReuse()
  const relations = useResearchRelations(context.actions.reuse, { cardIds: cards.map(card => card.cardId), sessionIds: topic.references.map(item => item.sessionId) }, revision + (reuse?.refresh ?? 0))
  const membership = JSON.stringify(topic.references.map(reference => reference.sessionId))
  // Ordinary forks lose Host parentage in DSH 0.2.2; the plugin-owned Branch
  // Origins restore their Branch edges in the topic graph.
  const [branchOrigins, setBranchOrigins] = useState<ReadonlyMap<string, string>>(() => new Map())
  const readBranchOrigins = context.actions.readBranchOrigins
  useEffect(() => {
    if (readBranchOrigins === undefined) return
    const controller = new AbortController()
    const sessionIds = topic.references.map(reference => reference.sessionId)
    void readBranchOriginMap(readBranchOrigins, sessionIds, controller.signal).then(origins => {
      if (controller.signal.aborted) return
      setBranchOrigins(origins)
    }, () => {
      if (controller.signal.aborted) return
      setBranchOrigins(current => current.size === 0 ? current : new Map())
    })
    return () => { controller.abort() }
  }, [membership, readBranchOrigins])
  const read = context.actions.topics.read
  const searchCards = knowledge.api.search
  const readCard = knowledge.api.read
  useEffect(() => {
    const controller = new AbortController()
    active.current = controller
    setPhase('loading')
    setSnapshot(undefined)
    void Promise.all([read({ topicId: topic.topicId }, controller.signal),
      searchCards({ query: '', topicId: topic.topicId }, controller.signal)]).then(async ([value, found]) => {
      const missing = [...new Set(found.flatMap(card => card.revisions.at(-1)!.synthesis?.materials.flatMap(material => material.kind === 'card' ? [material.cardId] : []) ?? []))]
        .filter(id => !found.some(card => card.cardId === id))
      const retained = await Promise.all(missing.map(cardId => readCard({ cardId }, controller.signal)))
      if (controller.signal.aborted) return
      setSnapshot(value)
      setCards(found)
      setSourceCards(retained.filter((card): card is KnowledgeCard => card !== null))
      setPhase('ready')
    }).catch(() => { if (!controller.signal.aborted) setPhase('error') })
    return () => { controller.abort() }
  }, [topic.topicId, membership, read, readCard, searchCards, revision, knowledge.refresh])
  const graph = useMemo(() => {
    if (snapshot === undefined) return undefined
    const archived = new Set<string>(context.workspaces.archivedSessionIds)
    const workspaceTitles = new Map(context.workspaces.items.map(workspace => [String(workspace.workspaceId), workspace.title]))
    const sources = snapshot.sources.map(source => ({
      ...source,
      archived: context.workspaces.phase === 'ready' ? archived.has(source.sessionId) : source.archived,
      ...(source.workspace === undefined ? {} : { workspace: {
        ...source.workspace, title: workspaceTitles.get(source.workspace.id) || source.workspace.title,
      } }),
    }))
    return withResearchRelations(withKnowledgeCards(deriveTopicGraph({ sources, topic: snapshot.topic }, context.sessions, context.viewedId, context.sessionStatus, branchOrigins), [...cards, ...sourceCards], context.sessions, archived), relations.relations, context.sessions, context.workspaces)
  }, [snapshot, context.sessions, context.workspaces, context.viewedId, context.sessionStatus, cards, sourceCards, relations.relations, branchOrigins])
  const laid = useMemo(() => graph === undefined ? undefined : layoutResearchGraph(graph), [graph])
  // Keep the last complete graph while a save refreshes cards and relations.
  // An incomplete relation result must not unmount the reader or clear selection.
  const [presented, setPresented] = useState<{
    readonly graph: NonNullable<typeof graph>
    readonly laid: NonNullable<typeof laid>
    readonly relations: typeof relations.relations
  }>()
  useEffect(() => {
    if (phase === 'ready' && !relations.loading && !relations.failed && graph !== undefined && laid !== undefined) {
      setPresented({ graph, laid, relations: relations.relations })
    }
  }, [phase, relations.loading, relations.failed, graph, laid, relations.relations])
  const open = (id: SessionId): void => {
    const node = presented?.graph.nodes.get(id)
    const source = node?.kind === 'knowledge' ? undefined : node?.topicSource
    if (source?.status === 'listed' && !source.archived) context.actions.openSession(id)
  }
  return <div className={styles.topicGraph}>
    {relations.failed ? <p role="alert">{t('workbench.relationsError')} <button type="button" onClick={relations.retry}>{t('topic.retry')}</button></p> : null}
    {phase === 'ready' && relations.loading ? <p role="status">{t('workbench.relationsLoading')}</p> : null}
    {phase === 'loading' ? <div className={styles.topicControls} role="status">{t('topic.loading')} <button type="button" onClick={() => {
      active.current?.abort()
      setPhase('canceled')
    }}>{t('topic.cancel')}</button></div> : null}
    {phase === 'error' || phase === 'canceled' ? <div className={styles.topicControls} role={phase === 'error' ? 'alert' : 'status'}>
      {t(phase === 'error' ? 'topic.readError' : 'topic.canceled')}
      <button type="button" onClick={() => { setRevision(value => value + 1) }}>{t('topic.retry')}</button>
    </div> : null}
    {presented === undefined ? null : <>
      {presented.graph.nodes.size === 0 ? <p>{t('topic.noReferences')}</p> : null}
      <GraphCanvas key={workingKey} workingKey={workingKey} laid={presented.laid} clusters={presented.graph.clusters} toolbarTarget={context.toolbarTarget}
        arrangement={{ key: `topic:${topic.topicId}`, legacyKey: undefined }} now={Date.now()} t={t}
        onOpen={open} onOpenSubagent={context.actions.openSubagent} onBranch={context.actions.branchSession} onGenerateDigest={context.actions.generateSessionDigest}
        onGenerateTitle={context.actions.generateSessionTitle} onRenameTitle={context.actions.renameSessionTitle}
        onReadHistory={context.actions.readSessionHistory} onMerge={context.actions.mergeSessions} onRetryMerge={context.actions.retrySessionMerge}
        models={context.actions.models}
        topic={{ arrangement, onArrange, openCard: knowledge.open,
          actions: <>
            {knowledge.synthesize === undefined ? null : <button type="button" disabled={phase !== 'ready'} onClick={() => { knowledge.synthesize?.(topic.topicId) }}>{t('synthesis.title')}</button>}
            <button type="button" disabled={phase === 'loading'} onClick={() => { setRevision(value => value + 1) }}>{t('topic.refresh')}</button>
            <button type="button" disabled={phase !== 'ready' || cards.length === 0} onClick={() => {
              knowledge.exportCards(cards.map(card => ({ cardId: card.cardId, title: card.revisions.at(-1)!.content.title })))
            }}>{t('export.title')}</button>
          </>, renderInspector: (node, onClose, onUnavailable) => node === undefined ? null
          : node.kind === 'knowledge' ? <KnowledgeReader key={node.card.cardId} inspector={{ onClose }} workingKey={workingKey}
            card={node.card} relations={{ ...relations, relations: presented.relations }} read={context.actions.readSessionHistory} t={t} /> : <TopicSourcePanel key={node.id} workingKey={workingKey} node={node} read={context.actions.readSessionHistory} open={open}
            remove={topic.references.some(reference => reference.sessionId === node.id) ? () => { remove(node.id) } : undefined}
            generateTitle={context.actions.generateSessionTitle} renameTitle={context.actions.renameSessionTitle}
            openSubagent={context.actions.openSubagent}
            sessions={context.sessions} workspaces={context.workspaces} busy={busy || phase !== 'ready' || relations.loading || relations.failed} onClose={onClose} onUnavailable={onUnavailable} t={t} /> }} /></>}
  </div>
}

function TopicSourcePanel({ node, read, open, openSubagent, remove, busy, onClose, onUnavailable, workingKey, sessions, workspaces, generateTitle, renameTitle, t }: {
  readonly openSubagent: GraphViewInjected['openSubagent']
  readonly generateTitle: GraphViewInjected['generateSessionTitle']
  readonly renameTitle: GraphViewInjected['renameSessionTitle']
  readonly onUnavailable: () => void
  readonly workingKey: string
  readonly sessions: SessionListState
  readonly workspaces: WorkspaceSnapshot
  readonly node: SessionGraphNode
  readonly read: GraphViewInjected['readSessionHistory']
  readonly open: GraphViewInjected['openSession']
  readonly remove: (() => void) | undefined
  readonly busy: boolean
  readonly onClose: () => void
  readonly t: Translate
}): ReactElement {
  const reuse = useResearchReuse()
  const [mergeSource, setMergeSource] = useState<string>()
  const [reading, setReading] = useState(() => loadWorkingPosition(workingKey).selected === node.id && loadWorkingPosition(workingKey).tab === 'history')
  useEffect(() => { saveWorkingPosition(workingKey, { tab: reading ? 'history' : 'digest' }) }, [workingKey, reading])
  const source = node.topicSource
  const [extractionSelection, setExtractionSelection] = useState<SessionExtractionSelection>()
  const extraction = useSessionExtraction(node, read, selection => {
    setExtractionSelection(selection)
    setReading(true)
  })
  const inherited = node.mergeSources.length === 0 && !!node.inheritedMergeSources?.length
  const mergeSources = inherited ? node.inheritedMergeSources! : node.mergeSources
  const sourceLinks = mergeSources.map(item => {
    const session = sessions.byId[item.sessionId as SessionId]
    const workspace = workspaces.items.find(workspace => workspace.sessionIds.includes(item.sessionId as SessionId))
      ?? workspaces.items.find(workspace => workspace.path === session?.cwd)
    const title = session?.displayTitle || t('history.title')
    return <section key={item.sessionId}>
      <button type="button" className={styles.readingSourceLink} aria-expanded={mergeSource === item.sessionId}
        onClick={() => { setMergeSource(value => value === item.sessionId ? undefined : item.sessionId) }}>
        <strong>{title}</strong><small>{workspace?.title || session?.cwd || t('topic.noWorkspace')} · {t('topic.readOriginal')}</small>
      </button>
      {mergeSource === item.sessionId ? <SessionHistory sourceTitle={title} sessionId={item.sessionId} read={read} t={t} /> : null}
    </section>
  })
  return <InspectorFrame label={t('topic.source')} title={node.title} workingKey={workingKey}
    testId="topic-source-panel" onClose={onClose} t={t}
    meta={<div className={styles.sessionMeta}><div className={styles.panelMeta}><span>{source?.workspace?.title || source?.cwd || t('topic.noWorkspace')}</span>
      {source?.archived ? <span>{t('search.archived')}</span> : null}</div>
      {source?.status === 'listed' && !source.archived ? <SessionTitleControl key={node.id} sessionId={node.id} title={node.title} generate={generateTitle} rename={renameTitle} t={t} /> : null}
    </div>} actions={<div className={styles.panelActions}>
      <button type="button" className={styles.panelPrimaryAction} onClick={() => { open(node.id) }} disabled={source?.status !== 'listed' || source.archived}>{t('panel.open')}</button>
      <button type="button" className={styles.panelSecondaryAction} onClick={() => { setReading(value => !value) }}>{t(reading ? 'topic.closeOriginal' : 'topic.readOriginal')}</button>
      {remove === undefined ? null : <button type="button" className={styles.panelSecondaryAction} disabled={busy} onClick={remove}>{t('topic.remove')}</button>}
    </div>}>
    {source?.status === 'unavailable' ? <div role="status">{t('topic.unavailable')}</div> : null}
    {source?.archived ? <div role="status">{t('topic.archivedReading')}</div> : null}
    {mergeSources.length ? inherited ? <details className={styles.inheritedSources}>
      <summary>{t('panel.inheritedMergeSources', { count: mergeSources.length })}</summary><p>{t('panel.inheritedMergeHint')}</p>{sourceLinks}
    </details> : <section className={styles.readingSources}><h3>{t('workbench.mergeFrom')}</h3><p>{t('workbench.mergeCaptured')}</p>{sourceLinks}</section> : null}
    <SubagentDetails node={node} onOpen={openSubagent} t={t} />
    {node.reuseRelations?.map(item => <button className={styles.readingSourceLink} type="button" key={item.operationId} onClick={() => { reuse?.inspect(item.operationId) }}><strong>{t('workbench.frozen')}</strong><small>{item.question}</small></button>)}
    <div className={styles.digestActions}><button type="button" className={styles.digestAction}
      disabled={source?.status === 'unavailable' || node.turns === 0 || extraction.extractionLoading}
      onClick={() => { void extraction.openExtraction() }}>{t(extraction.extractionLoading ? 'extract.reading' : 'extract.title')}</button></div>
    {extraction.extractionFailed ? <p role="alert">{t('extract.error')}</p> : null}
    {reading ? <SessionHistory workingKey={workingKey} onUnavailable={onUnavailable} sourceTitle={node.title} showSourceTitle={false} sessionId={node.id} initialSelection={extractionSelection?.sessionId === node.id ? sessionExtractionSource(extractionSelection) : undefined} {...(node.retainedSource === undefined ? {} : { retainedSource: node.retainedSource })} read={read} t={t} /> : null}

  </InspectorFrame>
}
