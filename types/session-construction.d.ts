/**
 * Standalone declaration of the Session construction primitives the historical
 * Branch seed is built from. The Harness compiler faces resolve the package
 * itself; this stub serves the standalone typecheck via tsconfig paths, where
 * the real package root would also declare the Host `ctx.sessions` service
 * against the structural Session adapter in types/context.d.ts.
 */
import type { SessionEvent, SessionHeader, SessionId, SessionLogOffset, SessionOrigin } from '@deepseek-ai/dsh-session/types'

export type { SessionLogOffset } from '@deepseek-ai/dsh-session/types'
export declare function SessionLogOffset(value: number): SessionLogOffset

export interface SessionHeaderMeta {
  readonly cwd?: string
  readonly parentSession?: SessionId
  readonly createdAt?: number
  readonly isSeeded?: boolean
  readonly origin?: SessionOrigin
  readonly delegationDepth?: number
  readonly agentPreset?: string
}

export interface CheckSessionLogResult {
  readonly header: SessionHeader
  readonly inheritedEventCount: SessionLogOffset
  readonly events: SessionEvent[]
}

export declare function buildSessionHeader(id: SessionId, meta?: SessionHeaderMeta): SessionHeader
export declare function checkSessionLog(
  id: SessionId,
  header: SessionHeader | undefined,
  seed: readonly SessionEvent[] | undefined,
  inheritedEventCount: SessionLogOffset | undefined,
  mode: 'snapshot',
): CheckSessionLogResult
