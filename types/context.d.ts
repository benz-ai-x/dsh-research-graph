import '@deepseek-ai/cordis'
import '@deepseek-ai/dsh-llm'

declare module '@deepseek-ai/dsh-typert-protocol' {
  interface RemoteErrorDetailsMap {
    'session/workspace-attach-failed': { readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId; readonly workspaceId: string }
  }
}

declare module '@deepseek-ai/cordis' {
  interface Events {
    'agent/error'(payload: { readonly agent: import('@deepseek-ai/dsh-agent').Agent; readonly error: unknown }): void
    'connection/reset'(): void
    /** Sessions one Workspace archive action archived, in Workspace order (DSH 0.2.3-alpha.4 `workspace/sessions-archived`). */
    'workspace/sessions-archived'(sessionIds: readonly import('@deepseek-ai/dsh-session/types').SessionId[]): void
  }
  interface Context {
    readonly storageDomain: {
      open: <Spec extends import('@deepseek-ai/dsh-storage-domain').DomainSpec>(spec: Spec) => Promise<import('@deepseek-ai/dsh-storage-domain').Domain<Spec>>
    }
    readonly locale: {
      register: (namespace: string, dictionaries: Readonly<Record<string, object>>) => () => void
      bind: (namespace: string) => (key: string, params?: Record<string, unknown>) => string
      subscribe: (listener: () => void) => () => void
    }
    readonly slots: {
      inject: (name: string, install: () => unknown) => () => void
      register: (
        definition: Readonly<Record<string, unknown>>,
        component: unknown,
      ) => () => void
      registerFactory: (definition: Readonly<Record<string, unknown>>, factory: unknown) => () => void
      provideRoot: (entries: {
        readonly hooks?: unknown
        readonly keyedHooks?: Readonly<Record<string, (id: string, member?: string) => unknown>>
      }) => void
      entriesOfSlot: (name: string) => readonly {
        readonly options: { readonly id?: string; readonly order?: number; readonly label?: import('@deepseek-ai/dsh-client-ui-slots').SlotLabel | undefined }
      }[]
      entries: (name: string) => readonly unknown[]
      subscribe: (name: string, listener: () => void) => () => void
    }
    readonly sessions: {
      /** Store-owned, unentered Session over caller-owned data (DSH 0.2.3-alpha.4 Session data layer). */
      prepare: (data: import('@deepseek-ai/dsh-session-data').SessionData, options: { readonly mode: 'create' | 'restore' }) => {
        readonly header: { readonly id: import('@deepseek-ai/dsh-session/types').SessionId; readonly cwd?: string; readonly parentSession?: import('@deepseek-ai/dsh-session/types').SessionId; readonly isSeeded?: boolean }
        snapshotEvents(): readonly { readonly type: string; readonly seq: number; readonly time: number; readonly data: unknown }[]
      }
      readonly list: {
        getSnapshot: () => import('@deepseek-ai/dsh-api-session-controller/client').SessionListState
        subscribe: (listener: () => void) => () => void
      }
      create: (options: { readonly workspaceId?: string; readonly cwd?: string }) => Promise<
        import('@deepseek-ai/dsh-session/types').SessionId
      >
      refreshProjections: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId) => Promise<void>
      fork: (request: {
        readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId
        readonly increaseTitle: boolean
      }) => Promise<import('@deepseek-ai/dsh-session/types').SessionId>
      binding: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId) => {
        readonly session: {
          rename: (title: string) => Promise<
            | { readonly ok: true; readonly value: { readonly title: string; readonly seq: number } }
            | { readonly ok: false; readonly error: { readonly code: string; readonly message: string } }
          >
        }
      } | undefined
    }
    readonly workspaces: import('@deepseek-ai/dsh-api-workspace-controller/client').IWorkspaces
    uiWorkspace: import('../src/client/workspace/navigation.ts').UiWorkspace
    readonly shortcuts: {
      register: (command: import('@deepseek-ai/dsh-client-shortcuts/client').ShortcutCommand) => () => void
      readonly catalog: {
        getSnapshot: () => readonly import('@deepseek-ai/dsh-client-shortcuts/client').ShortcutCatalogEntry[]
        subscribe: (listener: () => void) => () => void
      }
    }
    readonly layout: {
      toggleSidebar: () => void
      selectPanel: (id: import('@deepseek-ai/dsh-client-ui-layout/client').MainPanelId | null) => void
      beginNavigation: () => AbortSignal
      readonly panelInfo: {
        getSnapshot: () => { readonly activePanelId: string | null }
        subscribe: (listener: () => void) => () => void
      }
    }
    readonly remoteAccess: {
      source: (scope: string, id: string, action?: import('@deepseek-ai/dsh-api-remote-access/client').RemoteEndpoint) => import('@deepseek-ai/dsh-client-ui-slots').HostObservable<boolean>
    }
    readonly sessionData: import('@deepseek-ai/dsh-session-data').SessionDataService
    readonly sessionPersistence: {
      stat: (id: import('@deepseek-ai/dsh-session/types').SessionId) => Promise<unknown | undefined>
      create: (header: BranchSessionHandle['header'], options: { readonly inheritedEventCount: import('@deepseek-ai/dsh-session/types').SessionLogOffset }) => Promise<BranchSessionHandle>
      open: (id: import('@deepseek-ai/dsh-session/types').SessionId, access: 'read' | 'write') => Promise<BranchSessionHandle>
    }
    readonly remote: {
      $mount: (
        contribution: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteContribution,
      ) => Promise<() => Promise<void>>
      session: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['session']
      models: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['models']
      sessionGraphDigest: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphDigest']
      sessionGraphTitle: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphTitle']
      sessionGraphMerge: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphMerge']
      sessionGraphHistory: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphHistory']
      sessionGraphSearch: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphSearch']
      sessionGraphTopics: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphTopics']
      sessionGraphFolders: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphFolders']
      sessionGraphWorkspaces: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphWorkspaces']
      readonly $host: import('@deepseek-ai/dsh-api-remotes/client').RemoteHostFacts
      readonly directoryPicker: import('@deepseek-ai/dsh-api-remotes/client').ClientRemote['directoryPicker']
      sessionGraphKnowledge: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphKnowledge']
      sessionGraphBranch: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphBranch']
      sessionGraphReuse: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphReuse']
      sessionGraphBranchOrigin: import('@deepseek-ai/dsh-typert-protocol').TypertRemoteNamespaceMap['sessionGraphBranchOrigin']
    }
    readonly sessionProjections: {
      register: (definition: unknown) => Promise<unknown>
      getProjections: (session: unknown, keys?: readonly string[]) => {
        readonly values: Partial<import('@deepseek-ai/dsh-session-projection/types').SessionProjectionMap>
        readonly meta: Readonly<Record<string, { readonly error: boolean }>>
        readonly error?: unknown
      }
      onChanged: (listener: (
        session: unknown,
        key: string,
        value: unknown,
        seq: number,
      ) => void) => () => void
    }
    readonly sessionController: {
      rename: (request: { readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId; readonly title: string }) => Promise<{ readonly title: string; readonly seq: number }>
      events: (request: {
        readonly address: { readonly kind: 'session'; readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId }
        readonly throughSeq: number
      }, signal: AbortSignal) => Promise<unknown>
      create: (request: {
        readonly sessionId?: import('@deepseek-ai/dsh-session/types').SessionId
        readonly workspaceId?: import('@deepseek-ai/dsh-workspace/types').WorkspaceId
        readonly cwd?: string
      }) => Promise<{ readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId }>
      prompt: (request: {
        readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId
        readonly requestId: import('@deepseek-ai/dsh-api-session-controller').SessionRequestId
        readonly mode: 'queue' | 'steer'
        readonly content: readonly { readonly type: 'text'; readonly text: string }[]
      }, signal: AbortSignal) => Promise<{ readonly accepted: true }>
      resolveAgent: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId) => Promise<
        | { readonly agent: import('@deepseek-ai/dsh-agent').Agent }
        | { readonly error: { readonly message: string } }
      >
    }
    readonly sessionReferenceResolver: {
      remoteExportCandidates: (
        agent: unknown,
        query: string,
        signal: AbortSignal,
      ) => Promise<readonly {
        readonly sessionId: import('@deepseek-ai/dsh-session/types').SessionId
        readonly cwd?: string
        readonly mention: string
      }[]>
    }
    readonly sessionProjectionCache: {
      write: (session: unknown) => Promise<void>
    }
    readonly agents: {
      get: (id: import('@deepseek-ai/dsh-session/types').SessionId) => import('@deepseek-ai/dsh-agent').Agent | undefined
      resume: (options: {
        readonly resumeSessionId: import('@deepseek-ai/dsh-session/types').SessionId
        readonly agentOptions?: { readonly provider: string; readonly model: string }
      }) => Promise<unknown>
    }
    readonly workspaceRegistry: {
      readonly archivedSessionIds: readonly import('@deepseek-ai/dsh-session/types').SessionId[]
      readonly environments: {
        mainDirectory: (id: string) => string
      }
      list: () => readonly {
        readonly id: import('@deepseek-ai/dsh-workspace/types').WorkspaceId
        readonly title: string
        readonly defaultEnvironmentId: string
        readonly sessionIds: readonly import('@deepseek-ai/dsh-session/types').SessionId[]
        attachSession: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId) => Promise<void>
      }[]
    }
    readonly sessionQuery: {
      observeSession: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId, options?: {
        readonly signal?: AbortSignal
        readonly projectionMode?: 'all' | 'none'
      }) => Promise<{
        readonly source: 'live' | 'prepared'
        readonly header: {
          readonly id: import('@deepseek-ai/dsh-session/types').SessionId
          readonly cwd?: string
          readonly origin?: 'subagent' | 'side'
          readonly parentSession?: import('@deepseek-ai/dsh-session/types').SessionId
          readonly agentPreset?: string
        }
        readonly events: readonly { readonly type: string; readonly seq: number; readonly time: number; readonly data: unknown }[]
        readonly cursor: number
        readonly persistedEventCount?: import('@deepseek-ai/dsh-session/types').SessionLogOffset
        readonly data: {
          readEvents: (
            start: import('@deepseek-ai/dsh-session/types').SessionLogOffset,
            end?: import('@deepseek-ai/dsh-session/types').SessionLogOffset,
          ) => Promise<readonly { readonly type: string; readonly seq: number; readonly time: number; readonly data: unknown }[]>
        }
        [Symbol.dispose]: () => void
      }>
      listSessions: (signal?: AbortSignal) => Promise<readonly {
        readonly header: {
          readonly id: import('@deepseek-ai/dsh-session/types').SessionId
          readonly cwd?: string
          readonly origin?: 'subagent' | 'side'
          readonly parentSession?: import('@deepseek-ai/dsh-session/types').SessionId
        }
      }[]>
      searchSessions: (request: {
        readonly query: string
        readonly sessionFilters: readonly { readonly kind: 'id'; readonly values: readonly import('@deepseek-ai/dsh-session/types').SessionId[] }[]
        readonly eventFilters: readonly { readonly kind: 'type'; readonly values: readonly string[] }[]
        readonly limit: number
        readonly cursor?: string
      }, exec?: { readonly signal?: AbortSignal }) => Promise<{
        readonly items: readonly {
          readonly header: {
            readonly id: import('@deepseek-ai/dsh-session/types').SessionId
            readonly cwd?: string
            readonly origin?: 'subagent' | 'side'
          }
        }[]
        readonly nextCursor?: string
      }>
      readTitle: (sessionId: import('@deepseek-ai/dsh-session/types').SessionId, signal?: AbortSignal) => Promise<{ readonly title: string } | undefined>
    }
  }
}

interface BranchSessionHandle {
  readonly header: { readonly id: import('@deepseek-ai/dsh-session/types').SessionId; readonly cwd?: string; readonly parentSession?: import('@deepseek-ai/dsh-session/types').SessionId; readonly isSeeded?: boolean }
  readonly inheritedEventCount: import('@deepseek-ai/dsh-session/types').SessionLogOffset
  readonly access: 'read' | 'write'
  read(): Promise<{ readonly events: readonly { readonly type: string; readonly seq: number; readonly time: number; readonly data: unknown }[] }>
  append(events: readonly { readonly type: string; readonly seq: number; readonly time: number; readonly data: unknown }[]): Promise<void>
  flush(): Promise<void>
  close(): Promise<void>
}
