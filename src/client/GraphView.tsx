/**
 * The Session Graph tab body: a scope-bound lineage forest of Canvas Sessions
 * (Branch edges within clusters, Merge provenance across clusters, and
 * Subagent Derivations folded into Subagent Summary badges). Derives from the sessions/workspaces
 * standard feeds; selection stays in the graph while double-click and the
 * details panel navigate through the sessions verbs.
 */
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { isCanvasSessionOrigin } from '../session-origin.ts'
import type { ConvViewProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { InjectFace, PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { SessionDigestResult } from '../session-digest.ts'
import type { SessionTitleResult } from '../session-title.ts'
import type { SessionHistoryRequest, SessionHistoryResult } from '../session-history.ts'
import type { SessionMergeModelSelection } from '../session-merge.ts'
import type { DiscussionSearchRequest, DiscussionSearchResult } from '../session-search.ts'
import type { ResearchTopic, ResearchTopicSnapshot, ResearchTopicWrite } from '../research-topic.ts'
import { readBranchOriginMap, type ReadBranchOrigins } from './branch-links-remote.ts'
import { SESSION_GRAPH_BUILD_LABEL, SESSION_GRAPH_BUILD_TITLE, SESSION_GRAPH_REPOSITORY_URL } from './build-info.ts'
import { GraphCanvas } from './GraphCanvas.tsx'
import { ActionMenu } from './ActionMenu.tsx'
import { DiscussionSearch } from './DiscussionSearch.tsx'
import { KnowledgeLibrary } from './KnowledgeLibrary.tsx'
import { ResearchMerge } from './ResearchMerge.tsx'
import { ResearchTopics } from './ResearchTopics.tsx'
import { KnowledgeProvider, KnowledgeSavedNotice, useKnowledge } from './Knowledge.tsx'
import type { KnowledgeApi } from './knowledge-remote.ts'
import { ResearchMaterialPicker } from './ResearchMaterialPicker.tsx'
import type { HistoryBranchApi } from '../history-branch.ts'
import { HistoryBranchProvider } from './HistoryBranch.tsx'
import { ResearchReuseEntry, ResearchReuseProvider } from './ResearchReuse.tsx'
import type { ResearchReuseApi } from './research-reuse-remote.ts'
import { deriveSessionGraph, resolveGraphScope } from './graph-model.ts'
import { layoutSessionGraph } from './layout.ts'
import { retainDialogFocus } from './dialog-focus.ts'
import styles from './GraphView.module.css'
import { loadWorkingPosition, saveWorkingPosition, workingPositionKey } from './working-position.ts'

/** Projection refresh concurrency per scope pass, bounding cold-start disk reads. */
const PROJECTION_REFRESH_BATCH = 6

/** Host model-catalog projection consumed by model-route pickers. */
export interface MergeModelCatalog {
  /** Route unconfigured Sessions use; null when the Host reports none. */
  readonly default: { readonly provider: string; readonly model: string } | null
  readonly groups: readonly {
    readonly id: string
    readonly name: string
    readonly models: readonly { readonly id: string; readonly name: string }[]
  }[]
}

/** Business face the browser entry injects into the view (navigation verbs). */
export interface GraphViewInjected {
  readonly historyBranch?: HistoryBranchApi
  readonly generateSessionTitle: (id: SessionId, signal: AbortSignal) => Promise<SessionTitleResult>
  readonly renameSessionTitle: (id: SessionId, title: string, expectedTitle: string) => Promise<string>
  readonly mergeResearchSessions?: (request: {
    readonly sourceIds: readonly SessionId[]
    readonly instruction: string
    readonly workspaceId: string
    readonly targetSessionId?: SessionId
    /** Session-local model route for the Merge turn; omitted follows the Host default. */
    readonly model?: SessionMergeModelSelection
  }, signal: AbortSignal) => Promise<SessionId>
  readonly hostId: string
  readonly reuse: ResearchReuseApi
  readonly knowledge: KnowledgeApi
  topics: {
    readonly list: (signal: AbortSignal) => Promise<readonly ResearchTopic[]>
    readonly read: (request: { readonly topicId: string }, signal: AbortSignal) => Promise<ResearchTopicSnapshot>
    readonly write: (request: ResearchTopicWrite, signal: AbortSignal) => Promise<ResearchTopic>
  }
  searchDiscussion: (request: DiscussionSearchRequest, signal: AbortSignal) => Promise<DiscussionSearchResult>
  /** Read addressed discussion text without activating an Agent. */
  readSessionHistory: (request: SessionHistoryRequest, signal: AbortSignal) => Promise<SessionHistoryResult>
  /** Open one session on its own last view (double-click and panel verb). */
  openSession: (id: SessionId) => void
  /** Refresh the native catalog and open a delegated discussion through its direct-parent address. */
  readonly openSubagent: (parentId: SessionId, childId: SessionId, signal: AbortSignal) => Promise<void>
  /**
   * Load one canvas Session's non-activating projections (durable title plus
   * stats/outline facts). The Host single-flights per connection and
   * short-circuits ready reads, so repeat calls are free.
   */
  readonly refreshSessionProjections?: (id: SessionId) => Promise<void>
  /** Create a Branch from one session (the panel's New-branch verb). */
  branchSession: (id: SessionId) => Promise<void>
  /**
   * Read plugin-owned Branch Origins for ordinary forks that no longer carry
   * Host parentage (DSH 0.2.2 independent forks).
   */
  readonly readBranchOrigins?: ReadBranchOrigins
  /** Explicitly generate or refresh one read-only Session Digest. */
  generateSessionDigest: (
    id: SessionId,
    options: { readonly refresh: boolean },
    signal: AbortSignal,
  ) => Promise<SessionDigestResult>
  /** Create, capture, and open one independent Merge Session. */
  mergeSessions: (
    sourceIds: readonly SessionId[],
    instruction: string,
    signal: AbortSignal,
    model?: SessionMergeModelSelection,
  ) => Promise<SessionId>
  /** Retry a failed Merge using its already-created target Session. */
  retrySessionMerge: (
    targetSessionId: SessionId,
    sourceIds: readonly SessionId[],
    instruction: string,
    signal: AbortSignal,
    model?: SessionMergeModelSelection,
  ) => Promise<SessionId>
  /** List the Host model catalog backing Merge and extraction model selection. */
  readonly models?: {
    readonly catalog: () => Promise<MergeModelCatalog>
  }
}

/** The graph view tab's composed props: runtime share + inject face + locale. */
export type GraphViewProps =
  ConvViewProps
  & InjectFace<GraphViewInjected>
  & PropsLocale<'sessionGraph'>

/**
 * Render the session graph tab body.
 * @param props - the composed view props (standard kit, inject face, locale seat).
 * @returns the tab body element.
 */
export function GraphView(props: GraphViewProps): ReactElement {
  const workspaces = props.useWorkspaces(state => state)
  return <div className={styles.knowledgeBoundary}><ResearchReuseProvider key={props.hostId} stayInResearch api={props.reuse}
    picker={<ResearchMaterialPicker api={props.knowledge} useSessions={props.useSessions} read={props.readSessionHistory} t={props.t} />}
    workspaces={workspaces.items} viewedId={props.sessionId} openSession={props.openSession} t={props.t}>
    <KnowledgeProvider api={props.knowledge} useSessions={props.useSessions}
    topics={props.topics} read={props.readSessionHistory} models={props.models} openSession={props.openSession} branchSession={props.branchSession} t={props.t}>
    <HistoryBranchProvider api={props.historyBranch} hostId={props.hostId} openSession={props.openSession} t={props.t}>
      <GraphViewBody {...props} />
    </HistoryBranchProvider>
  </KnowledgeProvider></ResearchReuseProvider></div>
}

function GraphViewBody(props: GraphViewProps): ReactElement {
  const {
    sessionId, useSessions, useSessionStatus, useWorkspaces,
    hostId, openSession, branchSession, generateSessionDigest, readSessionHistory, searchDiscussion, mergeSessions, retrySessionMerge, topics, knowledge, reuse, readBranchOrigins, t,
  } = props
  const knowledgeContext = useKnowledge()
  const sessions = useSessions(state => state)
  const sessionStatus = useSessionStatus(state => state)
  const workspaces = useWorkspaces(state => state)
  const [searchOpen, setSearchOpen] = useState(false)
  const [knowledgeEntryKey, setKnowledgeEntryKey] = useState<string>()
  const workbenchKey = workingPositionKey(hostId, 'workbench')
  const [topicMode, setTopicMode] = useState(false)
  const [view, setView] = useState<'graph' | 'reading'>(() => loadWorkingPosition(workbenchKey).workbenchView ?? 'graph')
  const [mergeOpen, setMergeOpen] = useState(false)
  const [mergedTarget, setMergedTarget] = useState<SessionId>()
  const [toolbarTarget, setToolbarTarget] = useState<HTMLDivElement | null>(null)
  const mergeTrigger = useRef<HTMLButtonElement>(null)
  useEffect(() => { saveWorkingPosition(workbenchKey, { workbenchView: view }) }, [workbenchKey, view])
  const closeMerge = (): void => { setMergeOpen(false); queueMicrotask(() => { restoreFocus(mergeTrigger.current) }) }
  const [adding, setAdding] = useState<SessionId>()
  const [topicRevision, setTopicRevision] = useState(0)
  const addTrigger = useRef<HTMLElement>(null)
  const addToTopic = (id: SessionId): void => {
    if (document.activeElement instanceof HTMLElement) addTrigger.current = document.activeElement
    setAdding(id)
  }
  const closePicker = (): void => {
    setAdding(undefined)
    queueMicrotask(() => { addTrigger.current?.focus() })
  }
  const searchButton = useRef<HTMLButtonElement>(null)
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const moreButton = useRef<HTMLButtonElement>(null)
  const restoreFocus = (trigger: HTMLElement | null | undefined): void => {
    if (trigger?.isConnected) trigger.focus()
    else moreButton.current?.focus({ preventScroll: true })
  }

  const scope = useMemo(
    () => resolveGraphScope(sessionId, sessions, workspaces),
    [sessionId, sessions, workspaces],
  )
  // Plugin-owned Branch Origins restore Branch edges for ordinary forks that
  // DSH 0.2.2 stopped parenting. Host parentage always wins inside derivation.
  const [branchOrigins, setBranchOrigins] = useState<ReadonlyMap<string, string>>(() => new Map())
  const [branchOriginRevision, setBranchOriginRevision] = useState(0)
  const createBranch = async (id: SessionId): Promise<void> => {
    await branchSession(id)
    setBranchOriginRevision(value => value + 1)
  }
  const scopeSessionKey = useMemo(
    () => scope === undefined ? '' : [...scope.members].sort().join('\u0000'),
    [scope],
  )
  useEffect(() => {
    if (scope === undefined || readBranchOrigins === undefined) {
      setBranchOrigins(current => current.size === 0 ? current : new Map())
      return
    }
    const controller = new AbortController()
    void readBranchOriginMap(readBranchOrigins, [...scope.members], controller.signal).then(origins => {
      if (controller.signal.aborted) return
      setBranchOrigins(origins)
    }, () => {
      if (controller.signal.aborted) return
      setBranchOrigins(current => current.size === 0 ? current : new Map())
    })
    return () => { controller.abort() }
  }, [scopeSessionKey, readBranchOrigins, branchOriginRevision])
  const graph = useMemo(
    () => deriveSessionGraph(sessions, scope, sessionId, sessionStatus, branchOrigins),
    [sessions, scope, sessionId, sessionStatus, branchOrigins],
  )
  const laid = useMemo(() => layoutSessionGraph(graph), [graph])

  // Cold-scope fact recovery: read each canvas member's projections without
  // activating its Agent, restoring durable titles over directory-name
  // fallbacks and filling node fact fields. The Host single-flights each
  // Session per connection and short-circuits ready reads, so scope-churn
  // re-runs cost nothing; failures stay silent (the Host records the error
  // state and a later scope change retries naturally).
  const refreshSessionProjections = props.refreshSessionProjections
  useEffect(() => {
    if (refreshSessionProjections === undefined || scope === undefined) return
    const targets = [...scope.members]
      .filter(member => isCanvasSessionOrigin(sessions.byId[member]?.origin))
    let stale = false
    void (async () => {
      for (let index = 0; index < targets.length; index += PROJECTION_REFRESH_BATCH) {
        if (stale) return
        await Promise.all(targets.slice(index, index + PROJECTION_REFRESH_BATCH).map(
          member => refreshSessionProjections(member).catch(() => undefined),
        ))
      }
    })()
    return () => { stale = true }
  }, [refreshSessionProjections, scope, sessions])

  const now = Date.now()
  const workingKey = workingPositionKey(hostId, scope?.arrangement.key ?? `viewed:${sessionId}`)
  const searchKey = topicMode ? workingPositionKey(hostId, workingKey, knowledgeContext?.topicId ?? 'topic-list') : workingKey
  // The library entry applies only to its opening scope. Clear it before a keyed
  // remount so returning to that scope also restores the user's saved choice.
  if (knowledgeEntryKey !== undefined && knowledgeEntryKey !== searchKey) {
    setKnowledgeEntryKey(undefined)
  }

  const scopeControl = <select className={styles.scopeSelect} aria-label={t('workbench.scope')}
    value={topicMode ? 'topics' : 'workspace'} onChange={event => { setTopicMode(event.target.value === 'topics') }}>
    <option value="workspace">{view === 'reading' ? t('knowledge.all') : t(scope?.kind === 'directory' ? 'reading.directory' : 'workbench.workspace')}</option>
    <option value="topics">{t('workbench.topics')}</option>
  </select>
  const chatTarget = t('reading.chatTarget', { title: sessions.byId[sessionId]?.displayTitle || t('node.newSession') })
  const contextTools = <div className={styles.researchContextTools}>
    <p className={styles.workbenchComposerHint} title={`${chatTarget}\n${t('reading.chatHint')}`}>{chatTarget}</p>
    <div className={styles.canvasToolbarSlot} ref={setToolbarTarget} />
  </div>

  return (
    // The free canvas owns its viewport. Extend the view behind the floating
    // composer so GraphCanvas's live clearance reserves the seat exactly once.
    <div className={styles.root} data-research-root="" data-conversation-composer-overlay="">
      <div className={styles.graphBody} aria-hidden={searchOpen || mergeOpen || adding !== undefined || undefined}
        ref={element => { if (element !== null) element.inert = searchOpen || mergeOpen || adding !== undefined }}>
        <header className={styles.workbenchHeader}>
          <div className={styles.workbenchBrand}><span aria-hidden="true">◈</span><strong>{t('workbench.title')}</strong></div>
          <nav className={styles.workbenchViews} aria-label={t('workbench.views')}>
            <button type="button" aria-pressed={view === 'graph'} onClick={() => { setView('graph') }}>{t('workbench.graph')}</button>
            <button type="button" aria-pressed={view === 'reading'} onClick={() => { setView('reading') }}>{t('reading.library')}</button>
          </nav>
          <div className={styles.workbenchActions}>
            <button className={styles.searchEntry} type="button" ref={searchButton} aria-label={t('search.open')} onClick={event => { searchTrigger.current = event.currentTarget; setKnowledgeEntryKey(undefined); setSearchOpen(true) }}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg><span>{t('reading.search')}</span>
            </button>
            {props.mergeResearchSessions ? <button className={`${styles.searchEntry} ${styles.workbenchDesktopAction}`} type="button" onClick={event => { mergeTrigger.current = event.currentTarget; setMergeOpen(true) }}>{t('workbench.merge')}</button> : null}
            <button className={`${styles.primaryButton} ${styles.workbenchDesktopAction}`} type="button" aria-label={t('knowledge.new')} onClick={() => { knowledgeContext?.create() }}><span aria-hidden="true">+ </span>{t('reading.newKnowledge')}</button>
            <ActionMenu label={t('workbench.more')} triggerRef={moreButton} iconOnly>
              <div className={styles.workbenchCompactActions}>
                {props.mergeResearchSessions ? <button className={styles.searchEntry} type="button" onClick={event => { mergeTrigger.current = event.currentTarget; setMergeOpen(true) }}>{t('workbench.merge')}</button> : null}
                <button className={styles.searchEntry} type="button" onClick={() => { knowledgeContext?.create() }}>{t('knowledge.new')}</button>
              </div>
              <button className={styles.searchEntry} type="button" onClick={event => { searchTrigger.current = event.currentTarget; setKnowledgeEntryKey(searchKey); setSearchOpen(true) }}>{t('knowledge.title')}</button>
              <ResearchReuseEntry t={t} />
              <span className={styles.buildInfo} title={SESSION_GRAPH_BUILD_TITLE}>{SESSION_GRAPH_BUILD_LABEL}</span>
              <div className={styles.projectLinks} role="group" aria-label={t('reading.project')}>
                <p>{t('reading.projectHint')}</p>
                <a href={SESSION_GRAPH_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">{t('reading.repository')}</a>
                <a href={`${SESSION_GRAPH_REPOSITORY_URL}/issues/new`} target="_blank" rel="noopener noreferrer">{t('reading.feedback')}</a>
                <a href={SESSION_GRAPH_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">{t('reading.star')}</a>
                <a href={`${SESSION_GRAPH_REPOSITORY_URL}/subscription`} target="_blank" rel="noopener noreferrer" title={t('reading.watchHint')}>{t('reading.watchReleases')}</a>
              </div>
              <p>{t('knowledge.localLayout')}</p>
            </ActionMenu>
          </div>
        </header>
        {topicMode ? null : <div className={styles.researchContext}>
          <div className={styles.contextScope}>
            {scopeControl}<span className={styles.contextDivider} aria-hidden="true">/</span>
            <h1>{view === 'reading' ? t('knowledge.title') : scope?.label || t('reading.directory')}</h1>
            {view === 'reading' || scope === undefined ? null : <span className={styles.count}>{t('reading.discussionCount', { count: graph.sessionCount })}</span>}
          </div>
          {contextTools}
        </div>}
        <KnowledgeSavedNotice t={t} />
        {mergedTarget ? <div className={styles.workbenchNotice} role="status">{t('workbench.mergeSaved')} <button type="button" onClick={() => { openSession(mergedTarget) }}>{t('panel.open')}</button><button type="button" onClick={() => { setMergedTarget(undefined) }} aria-label={t('panel.close')}>×</button></div> : null}
        {topicMode ? <ResearchTopics key={workingKey} scopeControl={scopeControl} contextTools={contextTools} api={topics} refresh={topicRevision} view={view} context={{ sessions, workspaces, sessionStatus, viewedId: sessionId, toolbarTarget,
          workingKey, actions: { ...props, hostId, topics, knowledge, reuse, openSession, branchSession, generateSessionDigest, readSessionHistory, searchDiscussion, mergeSessions, retrySessionMerge },
        }} t={t} /> : view === 'reading' ? <KnowledgeLibrary key={workingKey} workingKey={workingKey} actions={props} t={t} /> : scope === undefined ? <div className={styles.empty}>{t('empty.outside')}</div>
          : graph.nodes.size === 0 ? <div className={styles.empty}>{t('empty.none')}</div> : <GraphCanvas
          key={workingKey} workingKey={workingKey} laid={laid} toolbarTarget={toolbarTarget}
          clusters={graph.clusters}
          arrangement={{ key: workingKey, legacyKey: undefined }}
          now={now}
          t={t}
          onOpen={openSession}
          onOpenSubagent={props.openSubagent}
          onBranch={createBranch}
          onGenerateDigest={generateSessionDigest}
          onGenerateTitle={props.generateSessionTitle}
          onRenameTitle={props.renameSessionTitle}
          onReadHistory={readSessionHistory}
          onMerge={mergeSessions}
          onRetryMerge={retrySessionMerge}
          models={props.models}
          onAddToTopic={addToTopic}
        />}
      </div>
      <ResearchMerge props={props} visible={mergeOpen} close={closeMerge} completed={(target, topicId) => {
        setMergedTarget(target)
        setTopicRevision(value => value + 1)
        if (topicId) {
          saveWorkingPosition(workingKey, { topicId })
          saveWorkingPosition(workingPositionKey(hostId, workingKey, topicId), { selected: target })
          setTopicMode(true)
          setView('graph')
        }
      }} />
      {searchOpen ? <div className={styles.searchLayer} aria-hidden={adding !== undefined || undefined}
        ref={element => { if (element !== null) element.inert = adding !== undefined }}><DiscussionSearch key={searchKey}
        workingKey={searchKey} initialType={knowledgeEntryKey === searchKey ? 'knowledge' : undefined} initialScope={scope === undefined ? { kind: 'all' } : scope.kind === 'workspace' ? { kind: 'workspace', workspaceId: scope.workspaceId } : { kind: 'directory', cwd: scope.path }}
        workspaces={workspaces.items} search={searchDiscussion} read={readSessionHistory} open={openSession} t={t}
        onAddToTopic={addToTopic}
        onClose={() => { setSearchOpen(false); queueMicrotask(() => { restoreFocus(searchTrigger.current ?? searchButton.current) }) }} /></div> : null}
      {adding === undefined ? null : <section className={styles.searchOverlay} role="dialog" aria-modal="true" aria-label={t('topic.add')}
        onKeyDown={event => {
          if (event.key === 'Escape') { event.stopPropagation(); closePicker() }
          retainDialogFocus(event)
        }}>
        <div className={styles.searchHeader}><div><h2>{t('topic.add')}</h2><p className={styles.topicSourceId}>{adding}</p></div>
          <button type="button" autoFocus onClick={closePicker}>{t('topic.close')}</button></div>
        <ResearchTopics api={topics} add={{ sessionId: adding, done: () => { setTopicRevision(value => value + 1); closePicker() } }} t={t} />
      </section>}
    </div>
  )
}
