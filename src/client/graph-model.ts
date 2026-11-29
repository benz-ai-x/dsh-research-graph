/**
 * Pure derivation of the scope-bound Session Graph from the sessions-list
 * snapshot: graph-scope resolution, Session Cluster partitioning, Branch
 * edge rules, and Subagent Summary aggregation. Subagent Sessions
 * stay off the canvas — their presence folds into every canvas ancestor's
 * badge counts along the uninterrupted chain. React-free; the view memoizes
 * over these functions and the layout module consumes their output.
 * @module @benz-ai-x/dsh-research-graph/src/client/graph-model
 */
import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client'
import { selectSessionDirectory } from './session-directory.ts'
import type { SessionStatusSnapshot } from '@deepseek-ai/dsh-client-ui-session-status/client'
import type { WorkspaceSnapshot } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { isCanvasSessionOrigin } from '../session-origin.ts'
import type { SessionStatsProjection } from '@deepseek-ai/dsh-session-stats/client'
import type { GoalPhase } from '@deepseek-ai/dsh-goal/client'
// Type-only: pull the Host projection-key declarations into the program so the
// merged SessionProjectionMap behind `SessionSummary.projectionValues` carries
// every key this module folds. check:harness compiles these against the real
// Harness declarations.
import type {} from '@deepseek-ai/dsh-session-turn-outline/client'
import type {} from '@deepseek-ai/dsh-token-meter/client'
import type {} from '@deepseek-ai/dsh-tool-todo/client'
import type {} from '@deepseek-ai/dsh-agent-preset-registry/types'
// Since DSH 0.2.2 the list-row type narrows `projectionValues` to the summary
// keys, while exact `session.projections` reads (refreshProjections) still
// carry every registered key on the wire; fold through the full map.
type ProjectionValues = Readonly<
  Partial<import('@deepseek-ai/dsh-session-projection/types').SessionProjectionMap>
>
import type { SessionMergeProjectionSource } from '../session-merge-projection.ts'
import type { ResearchTopicSnapshot, ResearchTopicSource } from '../research-topic.ts'
import type { SessionArrangementIdentity } from './layout-store.ts'
import type { KnowledgeCard } from '../knowledge.ts'
import type { ResearchRelation } from '../research-relations.ts'
import type { SessionDiscussionSource } from '../session-history.ts'

/**
 * The graph scope the view renders. Formal Workspace membership follows the
 * host's own rule — `sessionIds` accounting is authoritative — with two display-only
 * extensions: rows with the same current directory join the member set (a
 * directory's work shows together even when the host accounts it separately),
 * and an unaccounted directory yields a label-less bucket rather than no graph.
 */
interface GraphScopeBase {
  /** Workspace title, or undefined for a Directory Scope. */
  readonly label: string | undefined
  /** Canonical directory path of the scope. */
  readonly path: string
  /** Stable persistence identity for this scope's Session Arrangement. */
  readonly arrangement: SessionArrangementIdentity
  /** Member session ids (archived rows already excluded). */
  readonly members: ReadonlySet<SessionId>
}

/** A named graph scope resolved from Harness Workspace membership or path. */
export interface WorkspaceGraphScope extends GraphScopeBase {
  readonly kind: 'workspace'
  readonly label: string
  readonly workspaceId: string
}

/** An unnamed graph scope resolved only from the Viewed Session's directory. */
export interface DirectoryGraphScope extends GraphScopeBase {
  readonly kind: 'directory'
  readonly label: undefined
}

/** The Workspace Scope or Directory Scope rendered for one Viewed Session. */
export type GraphScope = WorkspaceGraphScope | DirectoryGraphScope

/** Display facts shared by both kinds of canvas node. */
interface GraphNodeBase {
  readonly id: string
  readonly clusterId: string
  readonly title: string
  readonly updatedAt: number
}

/** One canvas node: a visible session with its folded subagent badge totals. */
export interface SessionGraphNode extends GraphNodeBase {
  readonly kind?: 'session'
  readonly id: SessionId
  /** Owning cluster's root session id. */
  readonly clusterId: SessionId
  readonly blank: boolean
  readonly displayStatus: DisplayStatus | undefined
  readonly viewed: boolean
  /** Subagent descendants reachable through an uninterrupted subagent-origin chain. */
  readonly subagentCount: number
  readonly runningSubagents: number
  /** Inspectable delegated discussions, still folded out of the canvas. */
  readonly subagents?: readonly {
    readonly id: SessionId
    readonly parentId: SessionId
    readonly title: string
    readonly displayStatus: DisplayStatus | undefined
  }[]
  /** The parent Canvas Session id for an attached Branch. */
  readonly branchFrom: SessionId | undefined
  /** Captured source snapshots when this node is an explicit Merge Session. */
  readonly mergeSources: readonly SessionMergeProjectionSource[]
  /** Snapshots inherited with Branch history; these do not create new Merge Relations. */
  readonly inheritedMergeSources?: readonly SessionMergeProjectionSource[]
  /** Present only for an explicit Research Topic reference. */
  readonly topicSource?: ResearchTopicSource
  readonly reuseRelations?: readonly ResearchRelation[]
  readonly retainedSource?: SessionDiscussionSource
  /**
   * Non-activating projection facts, present only once the Host's
   * `refreshProjections` read lands. Every field stays absent without the
   * corresponding projection value, so a cold node behaves exactly as before.
   */
  /** Closed turns from the whole-log sessionStats projection. */
  readonly turns?: number
  /** Whole-log step counts and model/tool wall times behind the inspector's stats block. */
  readonly sessionStats?: SessionStatsProjection
  /** Active model route as `provider/model`, preferring the next pending selection. */
  readonly modelLabel?: string
  /** Newest turn's bounded one-line prompt preview. */
  readonly lastPromptPreview?: string
  /** Newest turn's bounded response preview. */
  readonly lastResponsePreview?: string
  /** Cumulative provider tokens summed over all four usage buckets. */
  readonly tokenTotal?: number
  /** Current durable goal objective. */
  readonly goalLabel?: string
  /** Current durable goal lifecycle phase. */
  readonly goalPhase?: GoalPhase
  /** Whole todo list progress (completed of total). */
  readonly todoProgress?: { readonly completed: number; readonly total: number }
  /**
   * projectedTokens/contextWindow as display text, absent without both
   * figures. The upstream fields sample different moments — this is a
   * reference readout, never a threshold input.
   */
  readonly contextPressurePercent?: string
  /** Agent preset the Session runs. */
  readonly presetLabel?: string
}

/** Knowledge nodes have card identities and cannot be passed to Session actions. */
export interface KnowledgeGraphNode extends GraphNodeBase {
  readonly kind: 'knowledge'
  readonly id: `card:${string}`
  readonly card: KnowledgeCard
}
export type GraphNode = SessionGraphNode | KnowledgeGraphNode

/** The one activity label presented when source activity facts overlap. */
export type DisplayStatus = 'running' | 'waiting-input' | 'completed'

/** One typed relationship between two Canvas Sessions. */
export interface GraphEdge {
  readonly id: string
  readonly kind: 'branch' | 'merge' | 'source' | 'reuse' | 'synthesis'
  readonly reuse?: { readonly operationId: string; readonly revisionId?: string; readonly revisionNumber?: number }
  readonly synthesis?: { readonly revisionId: string; readonly revisionNumber: number }
  readonly from: string
  readonly to: string
}

/**
 * One Session Cluster: a Root Session, its Branch descendants, and the
 * folded Subagent Session chains summarized under those Canvas Sessions.
 * Isolated Canvas Sessions form single-member clusters.
 */
export interface ClusterInfo {
  readonly rootId: string
  readonly label: string
  readonly memberIds: readonly string[]
}

/** The derived graph: cluster partitioning plus the canvas node forest. */
export interface SessionGraph<Node extends GraphNode = GraphNode> {
  /** Clusters in display order (root recency descending, id tiebreak). */
  readonly clusters: readonly ClusterInfo[]
  /** Canvas node data keyed by session id. */
  readonly nodes: ReadonlyMap<string, Node>
  /** Attached Branch children in display order (updatedAt descending, id tiebreak). */
  readonly children: ReadonlyMap<string, readonly string[]>
  readonly edges: readonly GraphEdge[]
  /** Count of Canvas Sessions in the graph scope. */
  readonly sessionCount: number
}

/**
 * Resolve the graph scope the graph of one Viewed Session renders.
 * Preference order: the workspace accounting the session in `sessionIds`,
 * then a workspace whose path equals the current working directory, then a
 * directory-only bucket. The current-directory projection takes precedence
 * over the original header cwd. Archived rows never join the member set. A
 * session with neither membership nor directory has no scope.
 * @param sessionId - the viewed session.
 * @param list - the sessions-list snapshot.
 * @param workspaces - the workspaces-list snapshot.
 * @returns the scope, or undefined when unresolvable.
 */
export function resolveGraphScope(
  sessionId: SessionId,
  list: SessionListState,
  workspaces: WorkspaceSnapshot,
): GraphScope | undefined {
  const viewed = list.byId[sessionId]
  const viewedCwd = viewed === undefined ? undefined : selectSessionDirectory(list, sessionId)
  const byAccounting = workspaces.items.find(workspace => workspace.sessionIds.includes(sessionId))
  const byCwd = viewedCwd !== undefined
    ? workspaces.items.find(workspace => workspace.path === viewedCwd)
    : undefined
  const workspace = byAccounting ?? byCwd
  const path = workspace?.path ?? viewedCwd
  if (path === undefined) return undefined
  const archived = new Set(workspaces.archivedSessionIds)
  const accounted = new Set(workspace?.sessionIds)
  const members = new Set<SessionId>()
  for (const row of Object.values(list.byId)) {
    if (archived.has(row.id)) continue
    const rowCwd = selectSessionDirectory(list, row.id)
    if (workspace !== undefined
      ? accounted.has(row.id) || rowCwd === workspace.path
      : rowCwd === path) {
      members.add(row.id)
    }
  }
  if (workspace === undefined) {
    return {
      kind: 'directory',
      label: undefined,
      path,
      arrangement: { key: path, legacyKey: undefined },
      members,
    }
  }
  return {
    kind: 'workspace',
    label: workspace.title,
    workspaceId: workspace.workspaceId,
    path,
    arrangement: { key: `workspace:${workspace.workspaceId}`, legacyKey: path },
    members,
  }
}

/** Badge totals indexed under every canvas ancestor an uninterrupted subagent chain reaches. */
interface BadgeSummary {
  count: number
  runningCount: number
  sessions: SessionSummary[]
}

/**
 * Index subagent badge totals over the visible rows. Semantics match the
 * runtime's `indexSubagentDescendants`: a descendant credits every ancestor
 * it reaches through an uninterrupted Subagent Derivation chain, and a
 * Branch terminates propagation (a Branch child's subagents belong to that
 * Branch's own subtree). Cycles fail soft via the seen set.
 * @param visible - the visible session rows keyed by id.
 * @returns badge and running totals keyed by ancestor id.
 */
function indexBadges(
  visible: ReadonlyMap<SessionId, SessionSummary>,
): ReadonlyMap<SessionId, BadgeSummary> {
  const indexed = new Map<SessionId, BadgeSummary>()
  for (const descendant of visible.values()) {
    if (descendant.origin !== 'subagent') continue
    const seen = new Set<SessionId>()
    let current: SessionSummary | undefined = descendant
    /* jscpd:ignore-start — deliberate semantic twin of the runtime's
       indexSubagentDescendants walk: the client bundle purity gate forbids
       the cross-plugin value import, and the badge semantics must stay
       pinned to the runtime's chain-walk shape. */
    while (current?.origin === 'subagent' && current.parentId !== undefined
      && !seen.has(current.id)) {
      seen.add(current.id)
      const badge = indexed.get(current.parentId) ?? { count: 0, runningCount: 0, sessions: [] }
      badge.count += 1
      if (descendant.running) badge.runningCount += 1
      const parent = visible.get(current.parentId)
      if (parent !== undefined && isCanvasSessionOrigin(parent.origin)) badge.sessions.push(descendant)
      indexed.set(current.parentId, badge)
      current = visible.get(current.parentId)
    }
    /* jscpd:ignore-end */
  }
  return indexed
}

/** Display order: updatedAt descending, then id ascending as the deterministic tiebreak. */
function byRecency(a: SessionSummary, b: SessionSummary): number {
  // Map-keyed ids are unique, so the tiebreak never sees equal ids.
  return b.updatedAt - a.updatedAt || (a.id < b.id ? -1 : 1)
}

/**
 * Derive the session graph for one scope.
 *
 * Rules: blank rows are excluded except the Viewed Session; Subagent and
 * Side Conversation rows never become Canvas Sessions (subagents fold into
 * ancestor badges); a Branch edge requires the parent to be a visible Canvas
 * Session (a Branch whose parent is not a Canvas Session becomes a new Root
 * Session); every canvas node carries the badge totals of its own
 * uninterrupted subagent chain. Session Clusters partition Canvas Sessions by Root Session.
 * @param list - the sessions-list snapshot.
 * @param scope - the resolved graph scope, or undefined for the empty state.
 * @param viewedId - the Viewed Session (kept when blank, highlighted).
 * @param statuses - unified UI status facts keyed by Session id; unread reminders are not completion evidence.
 * @param branchOrigins - plugin-owned child-to-parent origins for ordinary forks without Host parentage.
 * @returns the derived graph.
 */
export function deriveSessionGraph(
  list: SessionListState,
  scope: GraphScope | undefined,
  viewedId: SessionId | undefined,
  statuses: SessionStatusSnapshot,
  branchOrigins?: ReadonlyMap<string, string>,
): SessionGraph<SessionGraphNode> {
  const visible = new Map<SessionId, SessionSummary>()
  if (scope !== undefined) {
    for (const row of Object.values(list.byId)) {
      if (!scope.members.has(row.id)) continue
      if (row.blank && row.id !== viewedId) continue
      visible.set(row.id, row)
    }
  }

  return deriveRowsGraph(visible, viewedId, statuses, undefined, undefined, branchOrigins)
}

/** Project explicit references without widening the scope-bound Canvas rules. */
export function deriveTopicGraph(
  snapshot: ResearchTopicSnapshot,
  list: SessionListState,
  viewedId: SessionId | undefined,
  statuses: SessionStatusSnapshot,
  branchOrigins?: ReadonlyMap<string, string>,
): SessionGraph<SessionGraphNode> {
  const sources = new Map(snapshot.sources.map(source => [source.sessionId, source]))
  const visible = new Map<SessionId, SessionSummary>()
  for (const reference of snapshot.topic.references) {
    const source = sources.get(reference.sessionId)
    const row = source?.status === 'listed' ? list.byId[reference.sessionId as SessionId] : undefined
    const hostParent = row?.parentId ?? source?.parentSessionId
    const parent = hostParent ?? branchOrigins?.get(reference.sessionId)
    visible.set(reference.sessionId as SessionId, {
      id: reference.sessionId as SessionId,
      displayTitle: row?.displayTitle.trim() || reference.title,
      blank: false, running: row?.running ?? false, updatedAt: row?.updatedAt ?? 0,
      retainedBy: row?.retainedBy ?? {},
      ...(parent === undefined ? {} : { parentId: parent as SessionId }),
      ...(row?.projectionValues === undefined ? {} : { projectionValues: row.projectionValues }),
    })
  }
  return deriveRowsGraph(visible, viewedId, statuses, sources, new Map(Object.values(list.byId).map(row => [row.id, row])), branchOrigins)
}

function deriveRowsGraph(
  visible: ReadonlyMap<SessionId, SessionSummary>,
  viewedId: SessionId | undefined,
  statuses: SessionStatusSnapshot,
  sources?: ReadonlyMap<string, ResearchTopicSource>,
  hostRows?: ReadonlyMap<SessionId, SessionSummary>,
  branchOrigins?: ReadonlyMap<string, string>,
): SessionGraph<SessionGraphNode> {

  const badges = indexBadges(hostRows ?? visible)
  const nodes = new Map<string, SessionGraphNode>()
  const children = new Map<string, string[]>()
  const edges: GraphEdge[] = []
  const clusters: ClusterInfo[] = []
  const branchParent = new Map<SessionId, SessionId>()
  const branchChildren = new Map<SessionId, SessionSummary[]>()
  for (const row of visible.values()) {
    // Host parentage between Canvas Sessions wins over a Branch Origin. Side
    // Conversations are excluded: their source parent does not create a Branch.
    const parentId = row.parentId ?? branchOrigins?.get(row.id)
    if (!isCanvasSessionOrigin(row.origin) || parentId === undefined) continue
    const parent = visible.get(parentId as SessionId)
    if (parent === undefined || !isCanvasSessionOrigin(parent.origin) || sources?.get(parent.id)?.status === 'unavailable') continue
    branchParent.set(row.id, parent.id)
    const siblings = branchChildren.get(parent.id)
    if (siblings === undefined) branchChildren.set(parent.id, [row])
    else siblings.push(row)
  }
  for (const siblings of branchChildren.values()) siblings.sort(byRecency)

  /** Place one member; the caller walks descendants with an explicit stack. */
  const placeMember = (row: SessionSummary, clusterRootId: SessionId, members: SessionId[]): void => {
    const badge = sources?.get(row.id)?.status === 'unavailable' ? undefined : badges.get(row.id)
    const status = statuses.get(row.id)
    const pending = status?.pendingInteraction !== undefined
    const mergeSources = row.projectionValues?.sessionGraphMerge?.sources ?? []
    // Merge targets are unparented. Replayed Branch history can carry the
    // same projection, even when its parent is outside this graph's scope.
    const inheritedMerge = sources?.get(row.id)?.parentSessionId !== undefined
      || hostRows?.get(row.id)?.parentId !== undefined || row.parentId !== undefined
      || branchOrigins?.has(row.id) === true
    const projections = row.projectionValues as ProjectionValues | undefined
    const stats = projections?.sessionStats
    const model = projections?.modelSelection?.next ?? projections?.modelSelection?.lastUsed ?? undefined
    const lastTurn = projections?.turnOutline?.at(-1)
    const usage = projections?.tokenUsage
    const goal = projections?.goal ?? undefined
    const todos = projections?.todos ?? undefined
    const pressure = projections?.contextPressure
    const preset = projections?.agentPreset ?? undefined
    const pressurePercent = pressure?.projectedTokens !== undefined
      && pressure.contextWindow !== undefined && pressure.contextWindow > 0
      ? `${String(Math.round((pressure.projectedTokens / pressure.contextWindow) * 100))}%`
      : undefined
    nodes.set(row.id, {
      id: row.id,
      clusterId: clusterRootId,
      title: row.displayTitle,
      blank: row.blank,
      displayStatus: row.running ? 'running'
        : pending ? 'waiting-input' : undefined,
      viewed: row.id === viewedId,
      updatedAt: row.updatedAt,
      subagentCount: badge?.count ?? 0,
      runningSubagents: badge?.runningCount ?? 0,
      ...(badge?.sessions.length ? { subagents: [...badge.sessions].sort(byRecency).map(session => ({
        id: session.id, parentId: session.parentId!, title: session.displayTitle,
        displayStatus: session.running ? 'running' as const
          : statuses.get(session.id)?.pendingInteraction !== undefined ? 'waiting-input' as const : undefined,
      })) } : {}),
      branchFrom: branchParent.get(row.id),
      mergeSources: inheritedMerge ? [] : mergeSources,
      ...(inheritedMerge && mergeSources.length > 0 ? { inheritedMergeSources: mergeSources } : {}),
      ...(sources?.get(row.id) === undefined ? {} : { topicSource: sources.get(row.id)! }),
      ...(stats === undefined ? {} : { turns: stats.turns, sessionStats: stats }),
      ...(model === undefined ? {} : { modelLabel: `${model.provider}/${model.model}` }),
      ...(lastTurn === undefined || lastTurn.prompt === '' ? {} : { lastPromptPreview: lastTurn.prompt }),
      ...(lastTurn === undefined || lastTurn.response === '' ? {} : { lastResponsePreview: lastTurn.response }),
      ...(usage === undefined ? {} : { tokenTotal: usage.uncachedInputTokens + usage.outputTokens
        + usage.cacheReadTokens + usage.cacheWriteTokens }),
      ...(goal === undefined ? {} : { goalLabel: goal.goal.objective, goalPhase: goal.goal.phase }),
      ...(todos === undefined || todos.length === 0 ? {} : { todoProgress: {
        completed: todos.filter(item => item.status === 'completed').length,
        total: todos.length,
      } }),
      ...(pressurePercent === undefined ? {} : { contextPressurePercent: pressurePercent }),
      ...(preset === undefined ? {} : { presetLabel: preset }),
    })
    members.push(row.id)
    const childKeys: string[] = []
    const branchRows = branchChildren.get(row.id) ?? []
    for (const child of branchRows) {
      childKeys.push(child.id)
      edges.push({
        id: `branch:${row.id}->${child.id}`,
        kind: 'branch',
        from: row.id,
        to: child.id,
      })
    }
    if (childKeys.length > 0) children.set(row.id, childKeys)
  }

  const roots = [...visible.values()]
    .filter(row => isCanvasSessionOrigin(row.origin) && !branchParent.has(row.id))
    .sort(byRecency)
  for (const root of roots) {
    const members: SessionId[] = []
    const pending = [root]
    let row = pending.pop()
    while (row !== undefined) {
      placeMember(row, root.id, members)
      const descendants = branchChildren.get(row.id) ?? []
      for (let index = descendants.length - 1; index >= 0; index -= 1) pending.push(descendants[index]!)
      row = pending.pop()
    }
    clusters.push({ rootId: root.id, label: root.displayTitle, memberIds: members })
  }

  for (const target of nodes.values()) {
    for (const source of target.mergeSources) {
      if (!nodes.has(source.sessionId)) continue
      edges.push({
        id: `merge:${source.sessionId}->${target.id}`,
        kind: 'merge',
        from: source.sessionId,
        to: target.id,
      })
    }
  }

  const orderedClusters = orderClustersByMerge(clusters, nodes, edges)

  return {
    clusters: orderedClusters,
    nodes,
    children,
    edges,
    sessionCount: nodes.size,
  }
}

/** Stable topological order: source clusters precede their Merge targets. */
function orderClustersByMerge(
  clusters: readonly ClusterInfo[],
  nodes: ReadonlyMap<string, GraphNode>,
  edges: readonly GraphEdge[],
): readonly ClusterInfo[] {
  const index = new Map(clusters.map((cluster, position) => [cluster.rootId, position]))
  const byId = new Map(clusters.map(cluster => [cluster.rootId, cluster]))
  const outgoing = new Map<string, Set<string>>()
  const indegree = new Map(clusters.map(cluster => [cluster.rootId, 0]))
  for (const edge of edges) {
    if (edge.kind !== 'merge') continue
    const from = nodes.get(edge.from)?.clusterId
    const to = nodes.get(edge.to)?.clusterId
    if (from === undefined || to === undefined || from === to) continue
    const targets = outgoing.get(from) ?? new Set<string>()
    if (targets.has(to)) continue
    targets.add(to)
    outgoing.set(from, targets)
    indegree.set(to, (indegree.get(to) ?? 0) + 1)
  }
  const ready = clusters
    .filter(cluster => indegree.get(cluster.rootId) === 0)
    .map(cluster => cluster.rootId)
  const ordered: ClusterInfo[] = []
  while (ready.length > 0) {
    const next = ready.shift()
    /* v8 ignore next -- ready is non-empty */
    if (next === undefined) break
    const cluster = byId.get(next)
    /* v8 ignore next -- ready ids come from clusters */
    if (cluster === undefined) continue
    ordered.push(cluster)
    for (const target of outgoing.get(next) ?? []) {
      const remaining = (indegree.get(target) ?? 0) - 1
      indegree.set(target, remaining)
      if (remaining !== 0) continue
      ready.push(target)
      ready.sort((left, right) => (index.get(left) ?? 0) - (index.get(right) ?? 0))
    }
  }
  return ordered.length === clusters.length ? ordered : clusters
}

/**
 * The Branch Lineage of one Canvas Session: itself, its Branch ancestors
 * up the {@link SessionGraphNode.branchFrom} chain, and its Branch descendants down
 * the tree — never siblings. The canvas emphasizes this lineage while
 * dimming the rest. Cycles fail soft via the seen set; an unknown key
 * yields an empty set.
 * @param nodes - the canvas nodes.
 * @param key - the node id to center on.
 * @returns the Branch Lineage ids.
 */
export function branchLineage(nodes: Iterable<GraphNode>, key: string): ReadonlySet<string> {
  const byId = new Map<string, GraphNode>()
  const childrenOf = new Map<string, string[]>()
  for (const node of nodes) {
    byId.set(node.id, node)
    if (node.kind === 'knowledge' || node.branchFrom === undefined) continue
    const list = childrenOf.get(node.branchFrom)
    if (list === undefined) childrenOf.set(node.branchFrom, [node.id])
    else list.push(node.id)
  }
  const seen = new Set<string>()
  let current = byId.get(key)
  while (current !== undefined && !seen.has(current.id)) {
    seen.add(current.id)
    current = current.kind === 'knowledge' || current.branchFrom === undefined ? undefined : byId.get(current.branchFrom)
  }
  const stack = [key]
  let next = stack.pop()
  while (next !== undefined) {
    for (const child of childrenOf.get(next) ?? []) {
      if (seen.has(child)) continue
      seen.add(child)
      stack.push(child)
    }
    next = stack.pop()
  }
  return seen
}

/**
 * The title-filter match set: ids of nodes whose title contains the query
 * (case-insensitive, surrounding whitespace ignored). A blank query yields
 * null — the filter is inactive and nothing dims; a non-blank query with
 * no hits yields an empty set (the whole canvas dims).
 * @param nodes - the canvas nodes.
 * @param query - the raw filter input.
 * @returns the matching ids, or null when the filter is inactive.
 */
export function matchFilter(nodes: Iterable<GraphNode>, query: string): ReadonlySet<string> | null {
  const needle = query.trim().toLowerCase()
  if (needle === '') return null
  const matched = new Set<string>()
  for (const node of nodes) {
    if (node.title.toLowerCase().includes(needle)) matched.add(node.id)
  }
  return matched
}
