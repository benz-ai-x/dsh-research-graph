import { useEffect, useRef, useState, type ReactElement } from 'react'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { KnowledgeDiscussionAddress } from '../knowledge.ts'
import type { ExtractionPreparation, ExtractionResult } from '../knowledge-extraction.ts'
import type { SessionMergeModelSelection } from '../session-merge.ts'
import { ExtractionModelSelect } from './ExtractionModelSelect.tsx'
import type { KnowledgeApi } from './knowledge-remote.ts'
import type { GraphViewInjected } from './GraphView.tsx'
import type { SessionGraphKey } from './locales.ts'
import { KnowledgeEditor } from './Knowledge.tsx'
import { useDraftProtection } from './DraftGuard.tsx'
import { SourcePreview } from './SourcePreview.tsx'
import styles from './GraphView.module.css'

/** Each model response appends a new batch, so in-progress edits never get replaced. */
export function KnowledgeExtraction({ source, api, topics, read, models, openSession, branchSession, topicId, changed, t }: {
  readonly source: KnowledgeDiscussionAddress
  readonly api: KnowledgeApi
  readonly topics: GraphViewInjected['topics']
  readonly read: GraphViewInjected['readSessionHistory']
  readonly models: GraphViewInjected['models']
  readonly openSession: GraphViewInjected['openSession']
  readonly branchSession: GraphViewInjected['branchSession']
  readonly topicId: string | undefined
  readonly changed: () => void
  readonly t: (key: SessionGraphKey, params?: Record<string, unknown>) => string
}): ReactElement {
  const [budgetChars, setBudgetChars] = useState(20_000)
  const [task, setTask] = useState('')
  const [prepared, setPrepared] = useState<ExtractionPreparation>()
  const [route, setRoute] = useState<SessionMergeModelSelection>({ provider: '', model: '' })
  const [modelAvailable, setModelAvailable] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string>()
  const [canceled, setCanceled] = useState(false)
  const [batches, setBatches] = useState<readonly { readonly id: string; readonly result: ExtractionResult; readonly preparation: ExtractionPreparation }[]>([])
  const scrollContainer = useRef<HTMLDivElement>(null)
  useDraftProtection(false, busy)
  const active = useRef<AbortController>(undefined)
  useEffect(() => () => { active.current?.abort() }, [])
  const cancel = (): void => {
    active.current?.abort()
    setBusy(false)
    setCanceled(true)
  }
  const run = async (generate: boolean): Promise<void> => {
    active.current?.abort()
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setFailed(undefined)
    setCanceled(false)
    try {
      if (generate && prepared !== undefined) {
        const result = await api.extract({ preparationId: prepared.preparationId, provider: route.provider, model: route.model,
          ...(task.trim() === '' ? {} : { instruction: task.trim() }) }, controller.signal)
        if (!controller.signal.aborted) setBatches(value => [...value, { id: crypto.randomUUID(), result, preparation: prepared }])
      } else {
        setPrepared(undefined)
        const value = await api.prepareExtraction({ source, budgetChars }, controller.signal)
        if (controller.signal.aborted) return
        setPrepared(value)
        setRoute({ provider: value.route?.provider ?? '', model: value.route?.model ?? '' })
      }
    } catch (error) {
      if (!controller.signal.aborted) setFailed(error instanceof Error ? error.message : String(error))
    } finally { if (!controller.signal.aborted) setBusy(false) }
  }
  return <div ref={scrollContainer} className={styles.knowledgeBody}>
    <h3>{t('extract.selected')}</h3><p>{source.sessionId} · {t('knowledge.sourceRange', { start: source.startSeq, end: source.endSeq })}</p>
    <label>{t('extract.budget')}<input type="number" min={500} max={64_000} step={500} disabled={busy} value={budgetChars}
      onChange={event => { setBudgetChars(event.target.valueAsNumber); setPrepared(undefined) }} /></label>
    <button type="button" disabled={busy || !Number.isSafeInteger(budgetChars) || budgetChars < 500 || budgetChars > 64_000}
      onClick={() => { void run(false) }}>{t('extract.preview')}</button>
    {prepared === undefined ? null : <>
      <h3>{t('extract.included')}</h3>
      <p>{t('knowledge.sourceRange', { start: prepared.included.source.startSeq, end: prepared.included.source.endSeq })} · {prepared.materialText.length}/{prepared.budgetChars}</p>
      <SourcePreview source={prepared.included} t={t} />
      <details><summary>{t('knowledge.exactPayload')}</summary><pre className={styles.historyText}>{prepared.materialText}</pre></details>
      <h4>{t('extract.omitted')}</h4>
      {prepared.omitted.length === 0 ? <p>{t('extract.noneOmitted')}</p> : <ul>{prepared.omitted.map(range => <li key={range.startSeq}>
        {t('knowledge.sourceRange', { start: range.startSeq, end: range.endSeq })}</li>)}</ul>}
      <p>{t('extract.hint')}</p>
      <label>{t('extract.instruction')}<input disabled={busy} maxLength={2_000} value={task} placeholder={t('extract.instructionHint')} onChange={event => { setTask(event.target.value) }} /></label>
      <ExtractionModelSelect catalog={models?.catalog} value={route} busy={busy} onChange={setRoute} onAvailabilityChange={setModelAvailable} t={t} />
      <button className={styles.primaryButton} type="button" disabled={busy || !modelAvailable || route.provider.trim() === '' || route.model.trim() === ''} onClick={() => { void run(true) }}>
        {t(batches.length === 0 ? 'extract.generate' : 'extract.append')}</button>
      <p>{t('extract.preserve')}</p><p>{t('extract.snapshot')}</p>
    </>}
    {busy ? <div role="status"><p>{t('extract.generating')} <button type="button" onClick={cancel}>{t('extract.cancel')}</button></p>
      <div className={styles.digestActions}>
        <button type="button" onClick={() => { cancel(); openSession(source.sessionId as SessionId) }}>{t('panel.open')}</button>
        <button type="button" onClick={() => {
          cancel()
          void branchSession(source.sessionId as SessionId).catch(error => { setFailed(error instanceof Error ? error.message : String(error)) })
        }}>{t('panel.branch')}</button>
      </div>
    </div> : null}
    {canceled ? <p role="status">{t('search.canceled')}</p> : null}
    {failed === undefined ? null : <p role="alert">{t('knowledge.error')} {failed}</p>}
    {batches.map(batch => <section key={batch.id}>
      <h3>{batch.result.provider} / {batch.result.model}</h3>
      {batch.result.drafts.map(draft => <KnowledgeEditor key={draft.cardId} cardId={undefined} source={undefined} topicId={topicId}
        draft={draft} preparation={batch.preparation} scrollContainer={scrollContainer} api={api} topics={topics} read={read} t={t} changed={changed}
        close={() => { setBatches(value => value.map(item => item.id !== batch.id ? item : { ...item,
          result: { ...item.result, drafts: item.result.drafts.filter(card => card.cardId !== draft.cardId) } })) }} />)}
    </section>)}
  </div>
}
