/**
 * DSH 0.2.3-alpha.4 Session fixtures: the Store plugin moved to
 * `@deepseek-ai/dsh-session-store`, and Sessions are constructed over
 * caller-owned Session data instead of the removed Store create/prepare/fork
 * overloads.
 */

import type { Context } from '@deepseek-ai/cordis'
import { buildSessionHeader, checkSessionLog, SessionLogOffset } from '@deepseek-ai/dsh-session'
import type {
  Session,
  SessionEvent,
  SessionHeader,
  SessionHeaderMeta,
  SessionId,
  SessionSeq,
} from '@deepseek-ai/dsh-session'
import { appendInheritedSeedMarker } from '@deepseek-ai/dsh-session-data'
import type { SessionData, SessionDataCreateOptions } from '@deepseek-ai/dsh-session-data'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import { PersistedSessionData } from '@deepseek-ai/dsh-session-data-persisted/src/data.ts'
import SessionStore from '@deepseek-ai/dsh-session-store'

export { SessionStore }

/**
 * Session data provider for tests. Stored Sessions open through the mounted
 * persistence backend exactly like the released provider, while created
 * Sessions — fork children included — stay in memory until a test persists
 * them, which is what the removed in-memory Store overloads provided.
 */
export class InMemorySessionData extends PersistedSessionDataService {
  protected override async createData(header: SessionHeader, options: SessionDataCreateOptions): Promise<SessionData> {
    const log = checkSessionLog(header.id, header, options.seed, options.inheritedEventCount, 'snapshot')
    if (options.parentSource !== undefined) appendInheritedSeedMarker(log)
    return new PersistedSessionData(log, this.ctx)
  }
}

/** Mount the Session Store and the in-memory creating data provider. */
export async function mountSessionStore(ctx: Context): Promise<void> {
  await ctx.plugin(SessionStore)
  await ctx.plugin(InMemorySessionData)
}

/** Implicit `session-<n>` identities, numbered per Context like the removed Store counter. */
const counters = new WeakMap<Context, number>()
function nextSessionId(ctx: Context): SessionId {
  const next = (counters.get(ctx) ?? 0) + 1
  counters.set(ctx, next)
  return `session-${next}` as SessionId
}

export interface CreateSessionOptions {
  readonly seed?: readonly SessionEvent[]
  readonly inheritedEventCount?: SessionLogOffset
  readonly meta?: SessionHeaderMeta
}

function creation(options: CreateSessionOptions): SessionDataCreateOptions {
  return {
    ...options.seed === undefined ? {} : { seed: options.seed },
    ...options.inheritedEventCount === undefined ? {} : { inheritedEventCount: options.inheritedEventCount },
  }
}

/**
 * Build a store-owned Session that stays read-only until a test announces it,
 * the shape the removed `ctx.sessions.prepare(id, options)` returned.
 */
export async function prepareSession(
  ctx: Context,
  id?: SessionId,
  options: CreateSessionOptions = {},
): Promise<Session> {
  const sessionId = id ?? nextSessionId(ctx)
  if (ctx.sessions.get(sessionId) !== undefined) throw new Error(`session "${sessionId}" already exists`)
  return ctx.sessions.prepare(
    await ctx.sessionData.create(buildSessionHeader(sessionId, options.meta), creation(options)),
    { mode: 'create' },
  )
}

/**
 * Create a live Session through the real Store lifecycle; the calling fiber
 * owns it, the removed synchronous `ctx.sessions.create(id, options)` shape.
 */
export async function createSession(
  ctx: Context,
  id?: SessionId,
  options: CreateSessionOptions = {},
): Promise<Session> {
  const session = await prepareSession(ctx, id, options)
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'test: create live Session')
  return session
}

/**
 * Fork a live Session through its last event, or through `boundary`, and
 * publish the child; the removed synchronous `ctx.sessions.fork(source, …)` shape.
 */
export async function forkSession(
  ctx: Context,
  source: Session,
  boundary?: SessionSeq,
  childId?: SessionId,
): Promise<Session> {
  const sessionId = childId ?? nextSessionId(ctx)
  if (ctx.sessions.get(sessionId) !== undefined) throw new Error(`session "${sessionId}" already exists`)
  const events = source.snapshotEvents()
  const last = events.at(-1)?.seq
  if (boundary === undefined && last === undefined) {
    // An empty source forks an empty seeded child.
    return await createSession(ctx, sessionId, {
      seed: [], inheritedEventCount: SessionLogOffset(0),
      meta: { ...source.header.cwd === undefined ? {} : { cwd: source.header.cwd }, isSeeded: true },
    })
  }
  const data = await source.readonlyView().fork(sessionId, { at: boundary ?? last! })
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  await data.flush()
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'test: fork live Session')
  return session
}
