/**
 * Standalone module augmentation exposing the Host `session` and `models`
 * Remote namespaces on `ctx.remote`. The Harness compiler faces resolve the
 * same names from the checkout's generated declarations instead; this file
 * never enters those entry-driven programs.
 */
export {}

type ModelSelection = import('@deepseek-ai/dsh-api-session-controller/client').ModelSelection

declare module '@deepseek-ai/dsh-typert-protocol' {
  interface TypertRemoteMap {
    'session/selectModel': (
      request: import('@deepseek-ai/dsh-api-session-controller/remote').SessionSelectModelRequest,
    ) => Promise<import('@deepseek-ai/dsh-typert-protocol').RemoteResult<
      import('@deepseek-ai/dsh-api-session-controller/remote').SessionSelectModelValue
    >>
    'session/rename': (
      request: import('@deepseek-ai/dsh-api-session-controller/remote').SessionRenameRequest,
    ) => Promise<import('@deepseek-ai/dsh-typert-protocol').RemoteResult<
      import('@deepseek-ai/dsh-api-session-controller/remote').SessionRenameValue
    >>
    // The official SessionReadModel declarations require this namespace even though product code does not invoke it.
    'sessionStatus/mark': (
      sessionId: import('@deepseek-ai/dsh-session/types').SessionId,
      action: { readonly type: 'unread' } | { readonly type: 'read' | 'acknowledge'; readonly throughTurn: number },
    ) => Promise<import('@deepseek-ai/dsh-typert-protocol').RemoteResult<void>>
    // The deployment model catalog left the Session Controller for the Settings
    // Controller's `models` namespace in DSH 0.2.3-alpha.4.
    'models/catalog': () => Promise<import('@deepseek-ai/dsh-typert-protocol').RemoteResult<{
      readonly default: ModelSelection
      readonly groups: readonly { readonly id: string; readonly name: string; readonly models: readonly { readonly id: string; readonly name: string }[] }[]
    }>>
  }
  interface TypertRemoteNamespaceMap {
    session: {
      selectModel: TypertRemoteMap['session/selectModel']
      rename: TypertRemoteMap['session/rename']
    }
    sessionStatus: {
      mark: TypertRemoteMap['sessionStatus/mark']
    }
    models: {
      catalog: TypertRemoteMap['models/catalog']
    }
  }
}
