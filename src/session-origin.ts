import type { SessionOrigin } from '@deepseek-ai/dsh-session/types'

/** Whether the Host origin permits an individual Canvas Session; scope, blankness, and archive checks remain separate. */
export function isCanvasSessionOrigin(origin: SessionOrigin | undefined): boolean {
  return origin === undefined || origin === 'rewind'
}
