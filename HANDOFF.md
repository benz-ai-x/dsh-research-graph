# Research Graph Handoff

Updated: 2026-12-27 (Asia/Shanghai, 当前发布仍为 `0.3.0-alpha.1`；DSH `0.4.0-rc.1` 适配 PR #127 已合并为 `fc7e3d8964d84ebadb1d835077d08c90326c66ad`，未发布；真实 Directory 浏览器场景仍待完成)

根 `HANDOFF.md` 是唯一实时交接，不另维护历史快照。需求与进度以 GitHub Issues 为准，领域边界以 [CONTEXT.md](CONTEXT.md) 和 [ADR](docs/adr/) 为准；历史发布证据保留在 `docs/reviews/`，不在此复制发布流水账。

## 当前状态

- **当前发布：`0.3.0-alpha.1`**：适配 DSH `0.3.0-alpha.1`，绑定历史分支的 Session Data 服务并显式注入，等待 Merge Projection 异步注册后再发布服务，迁移 Projection 读取/缓存 API，允许 `rewind` 进入现有 Canvas 工作流。适配 PR #124 合并为 `289e15938891de3e0cd7c4e0cc0087dcccde7404`，发布准备 PR #125 合并为 `751d438a8c0408fb6b6438f0cad19e93bc9ea989`，annotated tag `v0.3.0-alpha.1` 指向该发布合并提交。npm **`next=0.3.0-alpha.1`、`latest=0.2.2-rc.5`**；未部署，也未提升 `latest`。独立 **33 文件 / 290 项**、匹配 Harness 四编译面与 **30 文件 / 405 项**均通过；最终候选与官方 npm 字节分别完成 19 次固定模型冒烟、重启与安装/移除。真实浏览器通过徽标、Workspace/Topic、历史分支创建与继续、跨工作区 Merge 与重载、原生 rewind 与精确身份搜索、390px 侧栏抽屉。官方包 772006 bytes，SHA-256 `48262bc1159497b3eaaed445f081f4cde52925fe639be70c9d9c1e9bf95b4f8b`，Build ID `local-76d6f5eb`；完整数据见 [release-0.3.0-alpha.1.md](docs/reviews/release-0.3.0-alpha.1.md) 和 [dsh-0.3.0-alpha.1-compatibility.md](docs/reviews/dsh-0.3.0-alpha.1-compatibility.md)。
- **上一发布：`0.2.3-alpha.4.1`**：「归档所有会话」移植 [PR #122](https://github.com/benz-ai-x/dsh-research-graph/pull/122) 合并为 `489b98deff52cb2ffff335efd037c3ce8ab6a245`，发布准备 [PR 123](https://github.com/benz-ai-x/dsh-research-graph/pull/123) 合并为 `27aec61c644761a7c5fa7288b010cc408d64899e`，annotated tag `v0.2.3-alpha.4.1` 指向该发布合并提交。发布时 npm `next=0.2.3-alpha.4.1`；当前 `next=0.3.0-alpha.1`、`latest=0.2.2-rc.5`；未部署，也未提升 `latest`。官方 npm 归档、SLSA provenance 与透明日志、官方字节的完整隔离冒烟、Release 资产及回读均已独立验证。正式包 770477 bytes，SHA-256 `77cc40bd2724a06b699e2a11708cd7d4f493c7e787a96f9ed1601fb9c2d07759`，Build ID `local-f56b312a`；完整数据见 [release-0.2.3-alpha.4.1.md](docs/reviews/release-0.2.3-alpha.4.1.md)。
- **本版内容**：把官方 DSH `0.2.3-alpha.4` 侧栏的工作区级「归档所有会话」菜单移植进自带侧栏（上游 `81f3269159` 及其后续提交）。工作区行菜单在「重命名」与「删除工作区」之间提供该项：没有 `workspace/archiveAllSessions` 授权时隐藏，工作区内全部会话都已归档时置灰；有会话仍在执行任务时宿主整体拒绝、一个都不归档；成功时提示归档数量并广播 `workspace/sessions-archived`，已归档会话保留文件夹归属，逐个取消归档即可恢复。宿主接口来自官方 Workspace Controller，Host 代码未改；与上游的接线差异逐处标注并汇总在 [VENDORED.md](VENDORED.md)。依赖、契约、存储与迁移均无变化，画布、布局、连线和研究代码未改。本版同时移除了 CI/Publish 的 `pnpm_config_minimum_release_age` 发布期豁免。alpha.4 适配本身（Session 数据层、`models` 模型目录）见 [dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- **兼容目标**：当前工作树的精确 `@deepseek-ai/dsh-llm` peer、插件版本与全部直接 DSH 依赖为 `0.4.0-rc.1`；Node.js `^24.22.3 || >=26.13.1`，pnpm `11.28.5`，Cordis/Schemastery 为 `~4.3.0` / `~3.21.0`。npm `next=0.3.0-alpha.1`，`latest` 仍是适配 DSH `0.2.2-rc.5` 的 `0.2.2-rc.5`（Node.js `>=24.9.0`）；两个 dist-tag 均未在本轮修改。
- **alpha.4.1 发布验收基线**：`pnpm run check` **33 文件 / 286 项**；匹配 DSH 四编译面与完整 Harness **30 文件 / 401 项**；本地候选与官方字节分别通过 19 次固定模型冒烟、重启和安装/移除。真实隔离浏览器在发布构建上核对徽标 `Research Graph v0.2.3-alpha.4.1 · local-f56b312a`；归档成功与提示、全部归档后置灰、运行中整体拒绝、当前会话被归档时清空主视图、逐个恢复、390px 侧栏抽屉菜单在功能构建上走通。无授权隐藏路径只有 Harness 浏览器套件覆盖（预览是单所有者）。画布几何验收未重跑（未改画布代码）；**真实 Directory 未验收**。
- **上一发布 `0.2.3-alpha.4`**：适配 DSH `0.2.3-alpha.4`，发布合并提交 `e74a25364f762ccade64990c0c5efdf7e9ae95a2`，annotated tag `v0.2.3-alpha.4`；正式包 SHA-256 `117e49e5c6bbd48f393a8c370ad9d3124128b191e813c30298b5491a4d628a8c`，Build ID `local-73d14abc`；完整数据见 [release-0.2.3-alpha.4.md](docs/reviews/release-0.2.3-alpha.4.md) 和 [dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- **目录与市场（2026-12-06 核对）**：官方讨论区展示帖 [#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670) 的「按宿主版本安装」区已列出 `0.2.3-alpha.4.1` 的精确安装命令，并移除了「归档所有会话缺失」这条边界。索引型市场当前为本插件列出的唯一版本仍是 npm `latest` 的 `0.2.2-rc.5`——根索引 awesome-dsh-plugin（同时供给 dshmarket 与 `dsh-plugin-catalog` Discover 索引源；2026-12-06 实测 7751 个包全部只有一个版本）和 dshopen.org 都是每个包一个版本条目，LivXue dsh-plugin-shop 明确只跟 `latest`——因此 `next` 上的 alpha 预发布不出现在这些市场，`latest` 未动。多版本收录请求已于 2026-12-02 提交：[awesome-dsh-plugin #20656](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/issues/20656)（多版本模型）和 [PR #20655](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20655)（从 DSH peer 推导 Host 范围）；维护者 `fkysly` 已确认定位，前者要等仓库所有者对探测管线与索引产物形态拍板，后者已初审并挂 `held: maintainer`，2026-12-06 又在 #20656 补充了当日实测数据。dsh-plugin.org 词条仍显示 v0.1.5，已提修正请求 [dsh-plugin-hub #1036](https://github.com/dshplugin/dsh-plugin-hub/issues/1036)；dshworks 登记表的 `verifiedAgainst` 仍是 `0.2.1-rc.5`，已在 [dshworks #260](https://github.com/dshworks/awesome-dsh-plugins/issues/260) 追加发布信息。0xsline/awesome-deepseek-harness PR #882 与 beancookie/awesome-dsh-plugin PR #313 仍待维护者合并；deepseek.club、cordis.run 仍需维护者本人登录提交。第三方维护者的处理结果不计为已完成。
- **Session Backup/Restore 已退役**：自 `0.2.3-alpha.2` 起，插件不再提供自有 ZIP 下载命名、恢复入口或上传路由。宿主 Session Header／`/export` 导出仍可用；既有 Session、附件和研究数据未迁移或删除。见 [ADR 0021](docs/adr/0021-restore-native-session-backups-without-overwriting.md) 和 [alpha.2 退役记录](docs/reviews/dsh-0.2.3-alpha.2-compatibility.md)。
- **当前优先级**：图谱使用体验第一，知识库归纳第二。[Issue #32](https://github.com/benz-ai-x/dsh-research-graph/issues/32) 的 P5 两项仍暂缓；新工作以 Issue 当前范围和用户要求为准。

## 当前工作树与本地证据

- 主工作树：`/Users/pc2026/DSH-Space/DSH-Research-Graph-Space/dsh-research-graph`，当前分支 `main`，与 `origin/main` 同步，包含 PR #127 的 DSH `0.4.0-rc.1` 适配合并提交 `fc7e3d8964d84ebadb1d835077d08c90326c66ad`。两个既有 stash 保留，不属于当前基线。独立 DSH rc.5 验收工作树保留在 `.artifacts/acceptance-0.2.2-rc.5`（detached），不是当前开发基线。
- 匹配 Harness：`/Users/pc2026/DSH-Space/deepseek-harness`，当前位于 `dsh-v0.4.0-rc.1` / `a27af8b2726eccfcbdbffc1c79b5100248bb81bc`（detached）。本轮 frozen install、native、Host/Client lib 与 Web 均已重建，新鲜度检查无 `STALE` 输出。checkout 中既有未跟踪的 `deepseek-harness` symlink 与 `packages/experimental/cua-animations/` 保留，不属于插件交付。
- **0.4.0-rc.1 适配验证**：独立 **33 文件 / 291 项**、匹配 Harness 四编译面与 **32 文件 / 438 项**均通过；本地候选 `.artifacts/benz-ai-x-dsh-research-graph-0.4.0-rc.1.tgz` 为 788113 bytes，SHA-256 `2579f7c597275034cfa12a004487e032b0c8a99ad9c22fd36a1ae8a235eb60d4`，Build ID `local-fca1cb5a`，实包完成 19 次固定模型冒烟、重启与安装/移除。真实浏览器核对徽标、Workspace/Topic、两个 Edit workspace 入口、重复标题、环境目录增删/主目录保存、原生流式搜索、历史分支两轮继承、跨工作区 Merge 与重载、390px 抽屉；详见 [dsh-0.4.0-rc.1-compatibility.md](docs/reviews/dsh-0.4.0-rc.1-compatibility.md)。旧演示 profile 保留在 `.artifacts/workbench-dsh-0.3.0-alpha.1/`，新预览已停止，数据保留在 `.artifacts/workbench-dsh/`。
- 本轮候选与正式 npm 验证证据分别位于 `.artifacts/release-0.3.0-alpha.1/candidate/` 和 `official/`，不得混用；`official/` 另含官方包与候选包的逐文件比对、签名审计、attestation 原文和 provenance 摘要。真实浏览器截图在 `docs/reviews/assets/dsh-0.3.0-alpha.1-*.png`。alpha.4.1 本地候选与正式 npm 验证证据分别位于 `.artifacts/release-0.2.3-alpha.4.1/candidate/` 和 `official/`，不得混用；`official/` 另含官方包与候选包的逐文件比对、签名审计和 provenance 摘要。功能构建的归档冒烟证据在 `.artifacts/feature-archive-all/`，浏览器截图在 `.artifacts/workbench-dsh/archive-all-*.png`。alpha.4 的证据在 `.artifacts/release-0.2.3-alpha.4/`。旧版本的候选、正式包与验收数值以各自版本记录为准。
- 目录词条与展示帖的原稿、修订稿和比对脚本在 `.artifacts/listings-2026-12-06/`，未公开。awesome 仓库索引脚本的只读取证副本在仓库外 `/tmp/drg-awesome/`，不属于交付物。
- 原型工作树及 `prototype/research-workbench` 分支已移除；其恢复包和私有资料保存在 `.artifacts/prototype-cleanup/`。该原型不是当前产品实现。
- `.artifacts/` 中的预览 profile、日志和验收证据可能含研究数据或凭据，清理前先保留或归档，只公开经过检查和脱敏的证据。`docs/research/` 中已跟踪文档按正常文档流程维护；未跟踪私有资料保持不动。

## 未完成事项与边界

- **增长目标尚未达成**：2026-12-03 基线为 9 stars、最近完整 30 天 3,905 次下载，20 个非发版日的日均仅 66；外部试用反馈仍为 0，awesome PR 与互链询问仍待外部处理。每周数据、渠道状态和复核口径见[每周增长看板](docs/reviews/promotion-weekly-dashboard.md)，不得以本地验收或发版峰值冒充用户采用。
- 真实 Directory 浏览器验收仍未完成；不能以 Workspace/Topic 或自动化测试代替。
- 固定模型冒烟验证工作流，不代表真实供应商的提炼、综合、标题或摘要质量；它只走 Host 服务，浏览器 Remote 路径（如归档所有会话菜单）须在真实浏览器里另测。
- **alpha 预发布不进索引型市场**：根索引与 dshopen.org 对所有包都只保留 npm `latest` 一个版本（awesome 侧原因在 `scripts/probe-npm.mjs` 与 `scripts/lib/market-index.mjs`，只记录 `dist-tags.latest`）；多版本请求见 awesome-dsh-plugin #20656 与 PR #20655，待其仓库所有者决定。`engines.dsh` 无需补发版本：`package.json` 未声明它时，宿主和官方索引生成器都从精确 DSH peer 推导兼容范围（见[推广调研的补充取证](docs/research/promotion-growth-2026-12-02.md)）。`latest` 是否/何时从 `0.2.2-rc.5` 前移仍是用户的产品决策。
- vendored 侧栏仍是针对性兼容移植，不是完整上游重同步；延期项（`contextMenus` 服务迁移、处理函数 `useCallback` 重构、已读/未读菜单等）和每轮记录见 [VENDORED.md](VENDORED.md)。
- alpha.4、alpha.4.1 与 `0.3.0-alpha.1` 的发布验收针对 DSH Web；Desktop 安装方式已记录，但不能把本机桌面端使用当作发布验收。
- 任意密集图、真实多设备并发和大规模性能仍不在固定验收保证内。

## 历史索引

- 当前发布：[release-0.3.0-alpha.1.md](docs/reviews/release-0.3.0-alpha.1.md)；Host 契约：[dsh-0.3.0-alpha.1-compatibility.md](docs/reviews/dsh-0.3.0-alpha.1-compatibility.md)。
- 上一发布：[release-0.2.3-alpha.4.1.md](docs/reviews/release-0.2.3-alpha.4.1.md)；Host 契约：[dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- 再上一发布：[release-0.2.3-alpha.4.md](docs/reviews/release-0.2.3-alpha.4.md)；更早：[release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)、[dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- Session Backup 退役：[release-0.2.3-alpha.2.md](docs/reviews/release-0.2.3-alpha.2.md)、[session-backup-restore.md](docs/reviews/session-backup-restore.md)。
- 其余版本验收、功能评审和模型质量记录统一从 `docs/reviews/` 查找；历史 Git tag、Release 和 npm 版本保持不变。
