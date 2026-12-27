/**
 * The Edit workspace dialog, answered from one pending request: a Workspace's name
 * and its folders. The folders are the resources of the environment the
 * Workspace owns, the main folder first. Saving writes a changed name to the
 * Workspace and a changed list to that environment.
 */
import {
  useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent,
} from 'react'
import {
  Button, IconCloseOutlineRegular, IconFolderCloseRegular, IconPlusOutlineRegular, IconWarningTriangleOutlineRegular,
  Modal, Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type {
  EnvironmentResource, WorkspaceCommandError, WorkspaceView,
} from '@deepseek-ai/dsh-api-workspace-controller/client'
// Local delta vs upstream: inline the controller's default-workspace helper.
import { workspaceDisplayTitle } from './default-workspace.ts'
import { abbreviateHomePath, pathPartsOf } from '@deepseek-ai/dsh-util-workspace-path'
import type { DirectoryFlowOwnerProps, EditProjectDialogProps } from './contract/slots.ts'
import css from './EditProjectDialog.module.css'

const ROOT = /^(?:[/\\]|[A-Za-z]:[/\\])$/

type Translate = EditProjectDialogProps['t']

/** Why the dialog shows its error line: a refused save by its kind, or a failed folder pick in the picker's words. */
type ShownError =
  | { readonly kind: 'foldersInvalid' | 'gone' | 'saveFailed' }
  | { readonly kind: 'pick'; readonly message: string }

/** Select a refused save by its Host error code; client bundles do not share error-class identity. */
function failureOf(reason: unknown): ShownError {
  const code = reason instanceof Error && reason.name === 'WorkspaceCommandError'
    ? (reason as WorkspaceCommandError).rpcError.code
    : undefined
  if (code === 'workspace/environment-resources-invalid') return { kind: 'foldersInvalid' }
  if (code === 'workspace/not-found' || code === 'workspace/environment-not-found') return { kind: 'gone' }
  return { kind: 'saveFailed' }
}

/** The words of the error line. */
function errorText(error: ShownError, anyUnavailable: boolean, t: Translate): string {
  if (error.kind === 'pick') return error.message
  if (error.kind === 'foldersInvalid' && anyUnavailable) return t('project.error.foldersUnavailable')
  return t(`project.error.${error.kind}`)
}

/** A folder as its name and its parent folder, with the account home shown as `~`. */
function folderParts(path: string, home: string | undefined): { readonly name: string; readonly parent: string } {
  const { directory, name } = pathPartsOf(abbreviateHomePath(path, home))
  return { name, parent: ROOT.test(directory) ? directory : directory.replace(/[/\\]+$/, '') }
}

/** One list of resources as text: every resource's kind and path, in order. NUL occurs in neither. */
function resourceListKey(resources: readonly EnvironmentResource[]): string {
  return resources.map(resource => `${resource.kind}\0${resource.path}`).join('\0')
}

/** Whether two resource lists hold the same resources in the same order. */
function sameResources(left: readonly EnvironmentResource[], right: readonly EnvironmentResource[]): boolean {
  return resourceListKey(left) === resourceListKey(right)
}

/** Render the Edit workspace dialog of the Workspace the pending request names. */
export function EditProjectDialog(props: EditProjectDialogProps) {
  const workspaceId = props.useEditProjectRequest(value => value)
  const project = props.useWorkspaces(snapshot => snapshot.items.find(item => item.workspaceId === workspaceId))
  if (project === undefined) return null
  return <ProjectForm key={project.workspaceId} {...props} project={project} />
}

/** One folder of the Workspace being edited, with its place in the list. */
function FolderRow({ path, home, main, sole, editable, unavailable, busy, onMakeMain, onRemove, t }: {
  readonly path: string
  readonly home: string | undefined
  readonly main: boolean
  readonly sole: boolean
  readonly editable: boolean
  readonly unavailable: boolean
  readonly busy: boolean
  readonly onMakeMain: (path: string) => void
  readonly onRemove: (path: string) => void
  readonly t: Translate
}) {
  const { name, parent } = folderParts(path, home)
  const makeMain = useCallback((): void => { onMakeMain(path) }, [onMakeMain, path])
  const remove = useCallback((): void => { onRemove(path) }, [onRemove, path])
  return (
    <li className={css.folderRow} data-project-folder="" data-unavailable={unavailable ? '' : undefined}>
      <span className={css.folderIcon} aria-hidden="true">
        {unavailable ? <IconWarningTriangleOutlineRegular size={16} /> : <IconFolderCloseRegular size={16} />}
      </span>
      <span className={css.folder} title={path}>
        <span className={css.folderName}>{name}</span>
        {unavailable
          ? <span className={css.unavailable} title={t('project.folder.unavailableReason')}>{t('project.folder.unavailable')}</span>
          : parent !== '' && <span className={css.folderParent}>{parent}</span>}
      </span>
      {main && !sole && <span className={css.mainTag}>{t('project.folder.main')}</span>}
      {!main && editable && (
        <Button size="sm" disabled={busy || unavailable} onClick={makeMain}>{t('project.folder.makeMain')}</Button>
      )}
      {editable && (
        <Tooltip label={t('project.folder.remove', { name })} side="bottom" delayMs={500} portal>
          <Button
            size="sm"
            className={css.removeFolder}
            aria-label={t('project.folder.remove', { name })}
            disabled={busy || sole}
            onClick={remove}
          >
            <IconCloseOutlineRegular size={14} />
          </Button>
        </Tooltip>
      )}
    </li>
  )
}

type ProjectFormProps = EditProjectDialogProps & {
  readonly project: WorkspaceView
}

/** The name field and folder list of one Workspace, with the save that writes what changed. */
function ProjectForm({
  project, useEnvironments, useHostInfo, useDirectoryFlow, useUnavailableDirectories, useRemoteAccess, renderSlot,
  saveProject, settleEditProject, checkFolders, t,
}: ProjectFormProps) {
  const savedResources = useEnvironments(list => list.find(row => row.environmentId === project.defaultEnvironmentId)?.resources)
  const home = useHostInfo(info => info.home)
  const flowAvailable = useDirectoryFlow(occupied => occupied)
  const mayChangeFolders = useRemoteAccess('workspace/updateEnvironment')
  const foldersEditable = mayChangeFolders && savedResources !== undefined
  const listedFolders = useMemo(
    (): readonly EnvironmentResource[] => savedResources ?? [{ kind: 'dir', path: project.path }],
    [savedResources, project.path],
  )
  const shownTitle = workspaceDisplayTitle(project.title, t('workspace.defaultName'))
  const [editedName, setEditedName] = useState<string | null>(null)
  const draft = editedName ?? shownTitle
  const [editedFolders, setEditedFolders] = useState<readonly EnvironmentResource[] | null>(null)
  const folders = editedFolders ?? listedFolders
  const [flowOpen, setFlowOpen] = useState(false)
  useEffect(() => {
    if (flowOpen && !flowAvailable) setFlowOpen(false)
  }, [flowOpen, flowAvailable])
  const unavailable = useUnavailableDirectories(paths => paths)
  const mayCheckFolders = useRemoteAccess('workspace/checkResources')
  useEffect(() => {
    if (!mayCheckFolders) return undefined
    const check = (): void => { checkFolders(listedFolders) }
    check()
    window.addEventListener('focus', check)
    return () => { window.removeEventListener('focus', check) }
  }, [checkFolders, listedFolders, mayCheckFolders])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ShownError | null>(null)
  const composing = useRef(false)
  const foldersLabelId = useId()
  const trimmed = draft.trim()
  const titleChanged = trimmed !== project.title && trimmed !== shownTitle
  const foldersChanged = !sameResources(folders, listedFolders)
  const blocked = saving || trimmed === ''

  const close = useCallback((): void => {
    if (!saving) settleEditProject()
  }, [saving, settleEditProject])
  const save = useCallback((): void => {
    if (blocked) return
    if (!titleChanged && !foldersChanged) {
      settleEditProject()
      return
    }
    setSaving(true)
    setError(null)
    saveProject(project, {
      ...titleChanged ? { title: trimmed } : {},
      ...foldersChanged ? { resources: folders } : {},
    }).then(settleEditProject, (reason: unknown) => {
      const failure = failureOf(reason)
      setSaving(false)
      setError(failure)
      if (failure.kind === 'foldersInvalid' && mayCheckFolders) checkFolders(folders)
    })
  }, [blocked, checkFolders, folders, foldersChanged, mayCheckFolders, project, saveProject, settleEditProject, titleChanged, trimmed])

  const selectName = useCallback((event: FocusEvent<HTMLInputElement>): void => { event.target.select() }, [])
  const changeName = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setEditedName(event.target.value)
    setError(null)
  }, [])
  const startComposition = useCallback((): void => { composing.current = true }, [])
  const endComposition = useCallback((): void => { composing.current = false }, [])
  const saveOnEnter = useCallback((event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key !== 'Enter' || composing.current) return
    event.preventDefault()
    save()
  }, [save])

  const changeFolders = useCallback((next: readonly EnvironmentResource[]): void => {
    setEditedFolders(next)
    setError(null)
  }, [])
  const makeMain = useCallback((path: string): void => {
    changeFolders([...folders.filter(other => other.path === path), ...folders.filter(other => other.path !== path)])
  }, [changeFolders, folders])
  const removeFolder = useCallback((path: string): void => {
    changeFolders(folders.filter(other => other.path !== path))
  }, [changeFolders, folders])
  const openFlow = useCallback((): void => { setFlowOpen(true) }, [])
  const addPicked = useCallback((path: string): void => {
    setFlowOpen(false)
    setError(null)
    if (!folders.some(other => other.path === path)) setEditedFolders([...folders, { kind: 'dir', path }])
  }, [folders])
  const cancelFlow = useCallback((): void => { setFlowOpen(false) }, [])
  const failFlow = useCallback((message: string): void => {
    setFlowOpen(false)
    setError({ kind: 'pick', message })
  }, [])
  const flowOwner = useMemo((): DirectoryFlowOwnerProps => ({
    open: flowOpen, busy: false, onPicked: addPicked, onCancel: cancelFlow, onError: failFlow,
  }), [addPicked, cancelFlow, failFlow, flowOpen])

  return (
    <>
      <Modal
        open
        onClose={close}
        closeLabel={t('close')}
        className={css.dialog as string}
        title={t('project.edit.title')}
        footer={(
          <>
            <Button variant="outline" disabled={saving} onClick={close}>{t('cancel')}</Button>
            <Button variant="primary" disabled={blocked} onClick={save}>{t('save')}</Button>
          </>
        )}
      >
        <input
          className={css.nameInput}
          value={draft}
          aria-label={t('field.workspaceName')}
          data-modal-autofocus
          disabled={saving}
          onFocus={selectName}
          onChange={changeName}
          onCompositionStart={startComposition}
          onCompositionEnd={endComposition}
          onKeyDown={saveOnEnter}
        />
        <div className={css.fieldLabel} id={foldersLabelId}>{t('project.field.folders')}</div>
        <div className={css.folderList}>
          <ul className={css.folders} aria-labelledby={foldersLabelId}>
            {folders.map(({ path }, index) => (
              <FolderRow
                key={path}
                path={path}
                home={home}
                main={index === 0}
                sole={folders.length === 1}
                editable={foldersEditable}
                unavailable={unavailable.has(path)}
                busy={saving}
                onMakeMain={makeMain}
                onRemove={removeFolder}
                t={t}
              />
            ))}
          </ul>
          {foldersEditable && flowAvailable && (
            <button type="button" className={css.addFolder} disabled={saving || flowOpen} onClick={openFlow}>
              <IconPlusOutlineRegular size={14} />
              {t('project.folder.add')}
            </button>
          )}
        </div>
        {foldersEditable && <p className={css.hint}>{t('project.field.foldersHint')}</p>}
        {error !== null && (
          <div className={css.error} role="alert">{errorText(error, folders.some(folder => unavailable.has(folder.path)), t)}</div>
        )}
      </Modal>
      {renderSlot('workspace.dialogs.directoryFlow', flowOwner)}
    </>
  )
}
