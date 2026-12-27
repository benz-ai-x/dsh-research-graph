---
name: dsh-compat-fix
description: DeepSeek Harness 升级后对本插件（dsh-research-graph）做兼容性适配的完整流程：契约差异分析、代码适配、四级验证、PR 与发布。当用户说 harness 升级/适配/兼容性修复时由用户手动调用。
whenToUse: 用户指出 DeepSeek Harness 出了新版本、要求适配新版 DSH、修复升级后的兼容性问题，或要求发布适配版本时
disable-model-invocation: true
---

# DSH 兼容性适配与发布

目标：让插件跟上官方 DSH 新版本，**功能行为不变**，通过全部验证门禁后按用户指令发布。先读根 `HANDOFF.md`（当前基线、Harness 路径、未竟事项）和 `AGENTS.md`（行为不变式、发布政策），再动手。

## 0. 前置确认

- 从 HANDOFF.md「当前工作树与本地证据」读取匹配 Harness checkout 路径；在该目录确认新版本 tag（`git fetch --tags && git tag -l 'dsh-v*' | tail`）并检出，工作树保持干净，只构建不改源码。
- 插件当前兼容目标 = `package.json` 中**精确的** `@deepseek-ai/dsh-llm` peer 依赖，不许从版本号截断猜测。
- 版本政策：新 DSH 线首次适配，插件取**完整目标版本**（如 `0.1.7-rc.1`）；同一 DSH 预发布的后续修订追加正整数（`0.1.7-rc.1.1`）。所有直接 `@deepseek-ai/dsh-*` 依赖钉到目标版本。
- 新包发布未满 24 小时时，一切 pnpm 命令带 `pnpm_config_minimum_release_age=0`（pnpm 11.7 的运行前校验不读 `minimumReleaseAgeExclude`；`pnpm install` 会自动把新版本的精确豁免追加到 `pnpm-workspace.yaml`）。
- GitHub API 直连超时就用 `https_proxy=http://127.0.0.1:8888 gh ...`（本机 8888 代理，已确认）；git over SSH 不受影响。

## 1. 契约差异分析

在 Harness checkout 对两个 tag 做差异分析（`git log 旧tag..新tag --oneline`、`git diff 旧tag 新tag --stat`），重点核对插件实际依赖的面。已知敏感面（逐版本重新核对，不凭此清单默认无变化）：

- `dsh-llm` 消息模型（`MessageSourceMap` / `createUserMessage` / `BlockAssembler`）
- Session Controller 客户端列表状态与刷新方法（`SessionListState` / `refreshProjections` / `subagentCatalog`）
- `useSessionStatus`、`SessionSummary`、`ctx.uiWorkspace.openSession`、`SubagentAddress`
- Typert codec（`{ mode: 'strict', create: () => schema }`）、Remote 命名空间
- Session 格式目录（`sessionFormatCatalog` / `historicalSessionFormatCatalog` / `createSessionFormatCatalogWithChildren`）与 `sessionProjectionCache` 签名
- Session 构造入口与数据层（`ctx.sessions.prepare` / `ctx.sessionData.create` / `ArraySessionData` / `checkSessionLog`），以及 Remote 命名空间归属（模型目录 `models`、列表 `session`）——0.2.3-alpha.4 的两处生产破坏都在这里
- locale/configForms 等注入服务名、Conversation 视图标准挂钩
- `cordis.patch.yml` wiring 与 profile 启动期的插件 peer 版本强制校验

对每处记录「变了/没变/不确定 + 文件:行号」。破坏性变化逐条定位插件改动点（`grep` 全仓含 `types/`、`tests/`、`scripts/`）。

**契约面必须从插件的实际依赖推导，不能只凭上面的经验清单**（清单会过时）：列出 `package.json` 的 `dsh.client.inject` 与全仓 `from '@deepseek-ai/...'` 导入，对涉及的每个上游包逐一核对 diff；`types/` 里的独立适配声明和 `tests/fixtures/`（含 `profile-smoke.mjs`）也是契约面的一部分。静态 diff 必然有漏网——0.1.7 适配时 inject 服务改名、新视图挂钩、缓存签名三处都是测试阶段才暴露的。

## 2. 适配修改

- 先 bump：`package.json` 版本与全部直接 DSH 依赖、精确 peer；`pnpm install` 更新锁文件。
- 修编译错误（`pnpm run typecheck`），再修行为；同步 `types/deepseek-harness.d.ts`、`types/context.d.ts` 独立适配声明与全部测试 fixture。
- 消息来源等持久格式改动必须同时考虑**旧日志兼容**：projection/迁移工具要同时接受新旧信封形态（参考 0.1.7：`dsh-session-graph` / `plugin:dsh-session-graph` / 旧 `plugin` 三种）。
- 持久化格式变化（Session 格式版本、存储域 schema、投影状态）必须前置回答：**用户现有 profile 的升级路径是什么**？插件工具没有的证据（如 V3→V4 的子会话事实）不能自己编，交给 Host 启动迁移路径，并写清工具产物停在哪个代际。
- 离线恢复工具 `scripts/migrate-merge-history.mjs` 保持自包含、可在 Host 首次启动前运行；V2→V3 分类器只认 `plugin` 信封，写入形态不能随意改。
- 不改写未跟踪的私有研究资料；`docs/research/` 中已跟踪的研究记录按正常文档流程维护，私有资料继续留在忽略目录。

## 3. 验证阶梯（逐级通过，缺级不算完成）

1. `pnpm run check`（独立套件；发布验证用 `RELEASE_TAG=v<版本> pnpm run check`）
2. 确认 Harness checkout 已构建（`build:native-system`、`build:lib`，冒烟还需 `build:web`），然后 `DSH_HARNESS_ROOT=<checkout> pnpm check:harness`（四个编译面 + 完整 Harness 套件）。换 tag 后先核对构建产物新于 tag 提交时间，避免拿旧构建当新契约；在 checkout 里跑 `bash -c 'for lib in $(find packages -maxdepth 5 -type d -name lib -not -path "*/node_modules/*"); do src="$(dirname "$lib")/src"; info=$(ls -t "$lib"/*.tsbuildinfo 2>/dev/null | head -1); [ -d "$src" ] && [ -n "$info" ] && [ -n "$(find "$src" -type f -newer "$info" | head -1)" ] && echo "STALE $lib"; done'`，无 `STALE` 输出即全部新鲜（必须和包内**最新**的 `*.tsbuildinfo` 比：不少包同时留有历史的 `tsconfig.tsbuildinfo` 与现行的 `tsconfig.host/client.tsbuildinfo`，只看无后缀那个会误报）。**首轮 check:harness 失败是正常的契约发现环节**：失败日志就是上游真实契约，逐条修，不为赶绿而改测试语义。
3. `pnpm pack --pack-destination .artifacts` 后 `DSH_HARNESS_ROOT=... pnpm smoke:harness`（实包隔离 profile：安装/离线恢复/研究读写/移除，固定模型 19 次）
4. `pnpm preview:dsh` 起隔离预览，真实浏览器打开样例讨论切到「研图」，核对徽标 `Research Graph v<版本> · <Build ID>` 与图谱渲染；改动若触及画布/布局/连线，另按 AGENTS.md 补两种范围 × 宽窄窗口的几何验收。**本轮改到的每条只走浏览器 Remote 的路径都要在浏览器里真的点一次**（固定模型冒烟只走 Host 服务，覆盖不到；例如 0.2.3-alpha.4 的 `remote.models.catalog()` 要打开汇聚面板看模型下拉）。用完 `pnpm preview:dsh --stop`
   - 应用内浏览器里 Playwright locator 的 click 常超时：改用页面内 `getBoundingClientRect` 取坐标再 `tab.cua.click({x,y})`。
   - 保留的演示 profile 会用 `dsh.session-graph.position.*` 恢复旧视口，节点看似跑出画布时先点「适应」，不是回归。

## 4. PR 与合并

- 分支 `feat/dsh-<目标版本>`（或 `fix/...`），Conventional Commit；PR 正文写清用户可见影响、上游破坏性变化清单、验证证据。排除未跟踪研究资料。
- 盯 CI 三项（Node 24、Node 26 + Matching DSH release）；失败先拉日志定位，修好再推。**Matching DSH release 的实包冒烟是最后一道网**——本地全绿不代表 CI 绿（0.1.7 首轮就因 smoke fixture 按旧信封断言而失败），把它当流程内事件而非意外。
- **合并必须等用户明确指令**；合并用普通 merge，合并后核对合并树与已验收 head 的 tree 一致，根 main 快进同步，看合并后 main CI。

## 5. 发布（仅在用户明确说 release 后）

1. 预检：`npm view` 确认候选版本不存在、远端无同名 tag、main 与 origin 同步。
2. 发布准备 PR（`release/<版本>`）：双语 README 与 `docs/user-guide*.md` 的版本表/安装命令/适配说明，新增 `docs/reviews/release-<版本>.md`（结构沿用上一版，含验收边界）；`RELEASE_TAG` 检查通过；四项 CI 绿；用户确认后合并并核对 tree。
3. `git tag -a v<版本>` 指向合并提交并推送；`gh release create --prerelease` 触发 OIDC 发布。
4. 正式包回验（与候选分开，不混用哈希）：一律以 `registry.npmjs.org` 为准查询 integrity/shasum（本机默认 registry 是 npmmirror 镜像）；发布后 npm 有分钟级传播延迟，404 时稍等重试，不要用代理的缓存负面响应当证据。SLSA provenance 核对仓库/tag/publish.yml/运行 ID 与归档摘要，官方字节再跑一次隔离冒烟，Release 挂归档 + SHA256SUMS 并下载回读，验收记录补正式数值。
5. 更新 `docs/reviews/release-<版本>.md` 与根 HANDOFF.md 并推送；徽章读取 `package.json`，不在源码里写第二处版本号。

## 红线

- 测试红、验证缺级、版本政策不符时不宣称完成；合并与发布必须用户明确指令。
- HANDOFF.md 是唯一实时交接，原地更新，不另维护历史快照；历史发布证据保留在 `docs/reviews/`。
- 凭证、token、预览 URL 不进 GitHub 与公开文档。

## 模式沉淀

每轮适配结束后，把**可复用的上游契约模式**追加到这里（只收跨版本反复出现或 likely 重现的，一次性的版本细节进 HANDOFF/验收记录）：

- 上游自有 kind 在 0.4.0-rc.1 起一律用 `declare module '@deepseek-ai/dsh-llm/types' { interface MessageSourceMap }` 合并声明，并从该子路径导入所需类型；源码和测试里的旧根入口声明必须同轮全部迁移，避免两组声明因加载顺序静默丢失。provenance 字符串沿用 `dsh-session-graph`（0.1.7 起），运行时消息信封不变。
- 客户端读取子代理/标题等派生数据走 `refreshProjections` + `list.getSnapshot().projectionsBySession[id].values.<key>`，不读已删除的专用列表字段（0.1.7 起）。
- 测试 bench 里上游注入服务改名（如 `settingsScope`→`configForms`）会让 locale 插件静默不加载、视图不注册——症状是"插件 tab 不出现"，先查 inject 链。
- Gateway 自 0.2.1-alpha.3 起要求每次 `typertGateway.invoke` 显式带 `peer`：建 per-root owner Peer（`new Peer(ctx.root, { principal: { kind: 'owner' } })`，来自 `@deepseek-ai/dsh-client-connection`，WeakMap 缓存）传入；最小手搭 Host 还需装 `remote-access` 服务（Gateway `inject ['typert','remoteAccess']`）。
- `session.create` 自 0.2.1-alpha.3 不再按命名 id 收养已持久化的带种子 Session（复用语义会另铸新 id）：预持久化种子改走 `agents.resume({ resumeSessionId, agentOptions: ctx.agentDefaultModel.currentSelection() })` 再自行 `workspace.attachSession`；漏传 agentOptions 时子会话首个 turn 以错误静默结束（turn/end 计数不含 reason，验收要断言 reason.kind === 'completed'）。
- 上游包删除默认导出（如 `dsh-session-persistence-jsonl` 0.2.1-alpha.3）时，`ctx.plugin(X)` 报 invalid plugin 的堆栈行即缺省导入处，改 `import * as X` 命名空间形态。
- 编译面修复三板斧：包 index 未再导出的声明合并（slot factory/locale namespace）在 `check-harness-types.mjs` 加显式 paths 映射或补 `import type {}`；发布面要带上 `src/css-modules.d.ts` 入口；独立面缺的 Host 服务用 `types/*.d.ts` 桩 + tsconfig paths 承接（桩文件必须 `import '@deepseek-ai/cordis'` 使 declare module 成为增强而非遮蔽）。
- 上游包发布未满 24h 时 pnpm 11.7 的运行前校验连 `pnpm run typecheck` 都会拦：**一切** pnpm 命令（含脚本内嵌 install）都要带 `pnpm_config_minimum_release_age=0`；窗口判定用最新一个包的 npm publish 时间，过了就按 PR #52 先例从 ci.yml/publish.yml 移除（注意别把同 env 块里的 DSH_REPOSITORY 一并删掉，空 env 会让 CI 0 秒失败）。
- Session 数据层（0.2.3-alpha.4 起）：`dsh-session` 只是库，`ctx.sessions` 在 `dsh-session-store` 插件，数据在 `dsh-session-data`。构造 Session 先问**落盘时机**：`ctx.sessionData.create(header)` 在持久化 provider 挂载时立刻创建存储；要求"先写自己的日志再落盘"的流程（历史分支）改用 `new ArraySessionData(checkSessionLog(id, header, seed, inheritedEventCount, 'snapshot'), ctx.sessionData)` + `ctx.sessions.prepare(data, { mode: 'create' })`，全程在内存里。`checkSessionLog` 的参数顺序是 header 在 seed 之前；离线恢复侧对应 `Session.fromData(new ArraySessionData(checkSessionLog(…, 'detached'), ctx.sessionData), { mode: 'restore' })`。旧的 `sessions.create(id, …)`、`sessions.prepare(id, …)`、`sessions.fork`、`Session.fromRestore` 已全部删除。
- Remote 命名空间搬家（0.2.3-alpha.4 起）：`remote.session.modelCatalog()` → `remote.models.catalog()`。客户端代码要在 `ctx.inject([...])` 加 `'remote:models'`，漏了会让 UI 子 Context 一直等依赖，症状是「研图」tab 不出现；类型经 `@deepseek-ai/dsh-api-remotes/client` 到达，不要显式 import `dsh-api-settings-controller/remote`（上游 tsconfig paths 没有该子路径，Client 编译面会报找不到模块）。测试 bench 同步 `ctx.provide('remote:models', { catalog } as never)`；`client-bundle.client.spec.ts` 断言注入清单，改 inject 必须同步。
- Harness 测试统一用 `tests/fixtures/session-store.ts` 造 Session：`mountSessionStore` 挂官方 `SessionStore` 加内存版 `PersistedSessionDataService` 子类，`createSession` / `prepareSession` / `forkSession` 对应旧的 `sessions.create` / `prepare` / `fork`。不要退回真实持久化 provider，否则"未显式持久化前不算冷"这类既有断言会变。
- 独立面打桩的两种情形要分清：缺的 Host 服务用 ambient `declare module` 增强 Context（即上面「编译面修复三板斧」里 `import '@deepseek-ai/cordis'` 那种）；给"已安装、但根入口声明 Host 服务"的包（如 `dsh-session`）打桩则**不能**写 ambient `declare module`——它会整程序遮蔽真实 d.ts，连带弄坏依赖它的其它包声明（0.2.3-alpha.4 一次冒出 49 个错误），这时只用 `types/<name>.d.ts` + tsconfig `paths` 映射（先例 `agent-default-model`）。
- Session Projection 状态迁移到 `ctx.sessionData`（0.3.0-alpha.1 起）：数据 provider 要先于 Store/Projection Registry 挂载；直接构造数组数据必须传当前 `ctx.sessionData`，使用该服务的 Context 也要显式注入 `sessionData`。`sessionProjections.register()` 必须 await，依赖 Projection 的服务在注册 ready 后再发布；保留可选 inject 的插件应在原组合内串联，而不是把可选能力改成全局硬依赖。热读用 `getProjections` 并检查 `error`，缓存读用 `getProjectionsFromCache`；旧的 registry `stateOf`、`cachedSnapshot`、`coldSnapshot` 不再作为新适配代码的入口。
- Cordis 关联服务键在 0.4.0-rc.1 起用 `remote:<namespace>`、`uiSession:<name>`、`connection:<name>`，属性读取仍写 `ctx.remote.<namespace>`。inject/provide/get/isolate/intercept、测试 bench 和 bundle 断言同轮迁移；当版本的点号归一化只是临时兼容层。
- Host Workspace 在 0.4.0-rc.1 起通过 `workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)` 读主目录，`Workspace.path` 已删除；Client `WorkspaceView.path` 仍保留。实际 membership 只看 `sessionIds`，目录回退只用于插件明确记录的 scope/恢复语义，同目录多个 Workspace 时用 registry 顺序并保持 ID 身份。
- 历史分支与原生 fork 一样只从 stored prefix 选 cut（0.3.0-rc.2 起）：冷 observation 可能在内存补 `interrupted` closer，必须用 `observation.data.readEvents()` 和 cold `persistedEventCount` / live `cursor + 1` 计算 turns、hash 与 seed，不能直接使用完整 `observation.events`。
- 四编译面要区分源码与发布声明：上游声明内部的增强/barrel 冲突在源码面按上游 tsconfig 的 `skipLibCheck` 政策处理，所有消费调用仍检查真实 API；Published Host/Client 继续保持 `skipLibCheck: false`，避免放宽本插件交付声明验证。
