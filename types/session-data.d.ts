/**
 * Standalone declaration of the in-memory Session data the historical Branch
 * seed is built over. The Harness compiler faces resolve the package itself;
 * this stub serves the standalone typecheck via tsconfig paths and mirrors the
 * real package root by adding no Host service declarations.
 */
import type { CheckSessionLogResult } from './session-construction.d.ts'

/** Writable array-backed Session data without a write handle. */
export declare class ArraySessionData {
  constructor(log: CheckSessionLogResult)
}

export interface SessionData extends ArraySessionData {}
