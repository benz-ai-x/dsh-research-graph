// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { registerToasts } from '../src/client/workspace/toast/register.ts'
import type { ArchiveToastInjected, ToastDisplayInjected } from '../src/client/workspace/contract/toast.ts'
import { en, zh } from '../src/client/workspace/locales.ts'

type Translate = (key: string, params?: Record<string, unknown>) => string

function dictionary(dict: Record<string, string>): Translate {
  return (key, params = {}) => Object.entries(params).reduce(
    (out, [name, value]) => out.replaceAll(`{${name}}`, String(value)),
    dict[key] ?? key,
  )
}

/** Register the notices against a recording registry; each keyed entry keeps its injected face. */
function noticeFaces(): Map<string, () => unknown> {
  const faces = new Map<string, () => unknown>()
  registerToasts({
    slots: {
      registerFactory: vi.fn(),
      inject: (_name: string, install: () => Generator<unknown>) => {
        for (const disposal of install()) void disposal
      },
      register: (definition: { key?: unknown; inject?: () => unknown }) => {
        faces.set(String(definition.key), definition.inject ?? (() => undefined))
        return () => {}
      },
    },
  } as never, {} as never, { undoArchive: vi.fn(), showArchived: vi.fn(), openForkSource: vi.fn() })
  return faces
}

describe('Workspace archive-all notices', () => {
  const zhT = dictionary(zh)
  const enT = dictionary(en)

  it('registers every notice kind exactly once, the three Workspace-archive kinds included', () => {
    const keys = [...noticeFaces().keys()].sort()
    for (const key of ['archived', 'stoppedAndArchived', 'workspaceSessionsArchived', 'workspaceSessionsActive', 'workspaceSessionsArchiveFailed']) {
      expect(keys.filter(candidate => candidate === key)).toHaveLength(1)
    }
  })

  it('reports the archived count and offers only the archived filter', () => {
    const archive = noticeFaces().get('workspaceSessionsArchived')!() as ArchiveToastInjected
    expect(archive.display({ kind: 'workspaceSessionsArchived', count: 1 }, zhT as never, vi.fn()))
      .toEqual({ text: '已归档 1 个会话', tone: 'success', holdMs: 6000 })
    expect(archive.display({ kind: 'workspaceSessionsArchived', count: 3 }, enT as never, vi.fn()))
      .toEqual({ text: 'Archived 3 sessions', tone: 'success', holdMs: 6000 })
    expect(archive.display({ kind: 'workspaceSessionsArchived', count: 1 }, enT as never, vi.fn()).text).toBe('Archived 1 session')
    const dismiss = vi.fn()
    const filter = archive.filterAction({ kind: 'workspaceSessionsArchived', count: 3 }, enT as never, dismiss)
    expect(`${filter.prefix}${filter.label}`).toBe('. You can filter archived sessions')
    expect(archive.filterAction({ kind: 'workspaceSessionsArchived', count: 3 }, zhT as never, dismiss)).toMatchObject({ prefix: '，可' })
  })

  it('keeps undo and the "or" filter for one archived Session', () => {
    const archive = noticeFaces().get('stoppedAndArchived')!() as ArchiveToastInjected
    const dismiss = vi.fn()
    const shown = archive.display({ kind: 'stoppedAndArchived', sessionId: 's' }, enT as never, dismiss)
    expect(shown).toMatchObject({ text: 'Session stopped and archived. You can ', tone: 'success', holdMs: 6000 })
    expect(archive.filterAction({ kind: 'stoppedAndArchived', sessionId: 's' }, enT as never, dismiss))
      .toMatchObject({ prefix: ' or ', label: 'filter archived sessions' })
    expect(archive.display({ kind: 'archived', sessionId: 's' }, zhT as never, dismiss)).toMatchObject({ text: '会话已归档，可' })
  })

  it('warns how many Sessions still run, or that the archive failed', () => {
    const faces = noticeFaces()
    const active = faces.get('workspaceSessionsActive')!() as ToastDisplayInjected<'workspaceSessionsActive'>
    expect(active.display({ kind: 'workspaceSessionsActive', count: 1 }, enT as never, vi.fn()))
      .toEqual({ text: '1 session is still running. Stop it and try again.', tone: 'warning', holdMs: 6000 })
    expect(active.display({ kind: 'workspaceSessionsActive', count: 2 }, zhT as never, vi.fn()))
      .toEqual({ text: '有 2 个会话正在执行任务，请先停止后重试', tone: 'warning', holdMs: 6000 })
    const failed = faces.get('workspaceSessionsArchiveFailed')!() as ToastDisplayInjected<'workspaceSessionsArchiveFailed'>
    expect(failed.display({ kind: 'workspaceSessionsArchiveFailed' }, zhT as never, vi.fn()))
      .toEqual({ text: '归档失败，请稍后重试', tone: 'warning' })
    expect(failed.display({ kind: 'workspaceSessionsArchiveFailed' }, enT as never, vi.fn()).text).toBe('Archive failed. Try again later.')
  })
})
