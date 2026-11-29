import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { isCanvasSessionOrigin } from '../session-origin.ts'
import type { SessionListState } from '@deepseek-ai/dsh-api-session-controller/client'
import type { KnowledgeCard } from '../knowledge.ts'
import type { SessionGraph } from './graph-model.ts'

/** Project saved provenance explicitly, including sources outside topic membership. */
export function withKnowledgeCards(graph: SessionGraph, cards: readonly KnowledgeCard[], list: SessionListState, archived: ReadonlySet<string>): SessionGraph {
  const nodes = new Map(graph.nodes)
  const clusters = [...graph.clusters]
  const children = new Map(graph.children)
  const edges = [...graph.edges]
  const edgeIds = new Set(edges.map(edge => edge.id))
  for (const card of cards) {
    const revision = card.revisions.at(-1)!
    const id = `card:${card.cardId}` as const
    for (const source of revision.sources) {
      if (!nodes.has(source.sessionId)) {
        const sessionId = source.sessionId as SessionId
        const row = list.byId[sessionId]
        nodes.set(sessionId, {
          id: sessionId, clusterId: sessionId, title: source.title, blank: false, displayStatus: undefined, viewed: false,
          updatedAt: source.source.turns.at(-1)!.startedAt, subagentCount: 0, runningSubagents: 0, branchFrom: undefined, mergeSources: [],
          retainedSource: source.source,
          topicSource: { sessionId, title: source.title, status: row === undefined || !isCanvasSessionOrigin(row.origin) ? 'unavailable' : 'listed', archived: archived.has(sessionId),
            ...(source.cwd === undefined ? {} : { cwd: source.cwd }) },
        })
        children.set(sessionId, [])
        clusters.push({ rootId: sessionId, label: source.title, memberIds: [sessionId] })
      }
      const edgeId = `source:${source.sessionId}:${id}`
      if (!edgeIds.has(edgeId)) {
        edges.push({ id: edgeId, kind: 'source', from: source.sessionId, to: id })
        edgeIds.add(edgeId)
      }
    }
    nodes.set(id, {
      kind: 'knowledge', card, id, clusterId: id, title: revision.content.title, updatedAt: revision.savedAt,
    })
    children.set(id, [])
    clusters.push({ rootId: id, label: revision.content.title, memberIds: [id] })
  }
  for (const card of cards) {
    const synthesis = card.revisions.at(-1)!.synthesis
    if (synthesis === undefined) continue
    const cited = new Set(synthesis.claims.flatMap(claim => claim.citations.map(citation => citation.materialIndex)))
    synthesis.materials.forEach((material, index) => {
      if (material.kind !== 'card' || !cited.has(index) || !nodes.has(`card:${material.cardId}`)) return
      const id = `synthesis:${material.cardId}:${card.cardId}`
      if (edgeIds.has(id)) return
      edges.push({ id, kind: 'synthesis', from: `card:${material.cardId}`, to: `card:${card.cardId}`,
        synthesis: { revisionId: material.revisionId, revisionNumber: material.revisionNumber } })
      edgeIds.add(id)
    })
  }
  return { ...graph, nodes, clusters, children, edges }
}
