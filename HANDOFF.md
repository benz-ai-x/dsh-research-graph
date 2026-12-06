# Research Graph Handoff

Updated: 2026-12-06 (Asia/Shanghai, DSH 0.2.3-alpha.4 适配代码与验证完成，位于 `feat/dsh-0.2.3-alpha.4`，未合并、未发版；当前发布仍为 `0.2.3-alpha.3.1`；真实 Directory 浏览器场景仍待完成)

根 `HANDOFF.md` 是唯一实时交接，不另维护历史快照。需求与进度以 GitHub Issues 为准，领域边界以 [CONTEXT.md](CONTEXT.md) 和 [ADR](docs/adr/) 为准；历史发布证据保留在 `docs/reviews/`，不在此复制发布流水账。

## 当前状态

- **DSH 0.2.3-alpha.4 适配（2026-12-06，分支 `feat/dsh-0.2.3-alpha.4`，未合并、未发版）**：官方 Harness `/Users/pc2026/DSH-Space/deepseek-harness` 位于 `dsh-v0.2.3-alpha.4` / `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`，已用官方 Node `26.13.1` 和 pnpm `11.28.5` 重建 native/lib/web。插件版本、精确 LLM peer 和全部直接 DSH 依赖钉到 `0.2.3-alpha.4`（新 DSH 线首次适配，无修订后缀）。上游把 `dsh-session` 拆成库、`dsh-session-store` 插件和 `dsh-session-data` 数据层，并把模型目录 Remote 从 `session` 移到 `models` 命名空间；生产代码只改两处：历史分支改用 `ArraySessionData` + `ctx.sessions.prepare(data, { mode: 'create' })` 纯内存构造，保持先写日志再落盘的顺序；图谱 UI 改调 `remote.models.catalog()` 并注入 `remote.models`。Session 格式仍为 V4，插件存储域不变。独立检查 **32 文件 / 282 项**、四编译面与完整 Harness **29 文件 / 395 项**全绿；候选 `.artifacts/release-0.2.3-alpha.4/candidate/benz-ai-x-dsh-research-graph-0.2.3-alpha.4.tgz` 为 **765920 bytes**、SHA-256 `dc02648f7a426a6f7afa6ee59934df0d9c937956478ec751f386989c2ab4944b`、Build ID `local-73d14abc`，实包通过 19 次固定模型冒烟、重启及安装/移除。真实浏览器核对 1280×720 的 alpha.4 版本徽标与 More 菜单、Workspace/Topic 图谱，以及汇聚面板的模型下拉（由 Host `models` 命名空间填充且可交互）；真实 Directory 未验收。完整矩阵见 [dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- **当前发布：`0.2.3-alpha.3.1`**：推广承接 PR #117 合并为 `fa094c1f8a934d02d79eb19e4d0ddd11b2160d06`，发布准备 PR #118 合并为 `c3345257d0347ab0ea30da860644c65524bdbcfe`，annotated tag `v0.2.3-alpha.3.1` 指向该发布合并提交。npm **`next=0.2.3-alpha.3.1`、`latest=0.2.2-rc.5`**；未部署，也未提升 `latest`。官方 npm 归档、签名/SLSA、完整隔离冒烟、四个 Release 资产及回读均已独立验证。正式包 SHA-256 为 `2b9dc17c96f0b36eecf65893b492247c6219ad9305abd8b6b72d61b50af629a4`，Build ID 为 `local-68ac3a1b`；完整数据见 [release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)。
- **兼容目标**：已发布的 `0.2.3-alpha.3.1`（`main`）钉到 DSH `0.2.3-alpha.3`，Cordis/Schemastery 为 `~4.2.0-alpha.2` / `~3.20.0-alpha.2`，完整矩阵见 [dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。alpha.4 适配分支把精确 `@deepseek-ai/dsh-llm` peer 与全部直接 DSH 依赖钉到 `0.2.3-alpha.4`，Cordis/Schemastery 为 `~4.2.0-alpha.3` / `~3.20.0-alpha.3`；Node.js `^24.22.3 || >=26.13.1` 与 pnpm `11.28.5` 未变。
- **alpha.3.1 发布验收基线**：`pnpm run check` **32 文件 / 282 项**；匹配 DSH 四编译面与完整 Harness **29 文件 / 395 项**；候选与官方字节分别通过 19 次固定模型冒烟、重启和安装/移除。真实隔离浏览器复核了 1280×720 的 `.1` 版本徽标与 More 菜单；PR #117 的浏览器证据覆盖 Workspace/Topic、390px、Original 和侧栏操作；**真实 Directory 未验收**。这些是发布时证据，不是后续文档修改时重跑的结果。
- **Session Backup/Restore 已退役**：自 `0.2.3-alpha.2` 起，插件不再提供自有 ZIP 下载命名、恢复入口或上传路由。宿主 Session Header／`/export` 导出仍可用；既有 Session、附件和研究数据未迁移或删除。见 [ADR 0021](docs/adr/0021-restore-native-session-backups-without-overwriting.md) 和 [alpha.2 退役记录](docs/reviews/dsh-0.2.3-alpha.2-compatibility.md)。
- **当前优先级**：图谱使用体验第一，知识库归纳第二。[Issue #32](https://github.com/benz-ai-x/dsh-research-graph/issues/32) 的 P5 两项仍暂缓；新工作以 Issue 当前范围和用户要求为准。

## 当前工作树与本地证据

- 主工作树：`/Users/pc2026/DSH-Space/DSH-Research-Graph-Space/dsh-research-graph`，当前分支 `feat/dsh-0.2.3-alpha.4`；`main` 与 `origin/main` 同为 `c558ddc`，即 `0.2.3-alpha.3.1` 发布记录，annotated tag `v0.2.3-alpha.3.1` 指向发布合并提交 `c3345257d0347ab0ea30da860644c65524bdbcfe`。已合并的功能、发布和文档分支均已从本地和远程清理；两个既有 stash 保留，不属于当前发布基线。独立 DSH rc.5 验收工作树保留在 `.artifacts/acceptance-0.2.2-rc.5`（detached），不是当前开发基线。
- 匹配 Harness：`/Users/pc2026/DSH-Space/deepseek-harness`，当前位于 `dsh-v0.2.3-alpha.4` / `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`，已用官方 Node `26.13.1` 和 pnpm `11.28.5` 重建 native/lib/web，并逐包核对构建信息新于源码。alpha.3.1 发布验收时位于 `dsh-v0.2.3-alpha.3` / `841f76d3c51966375ebed9b25512ebce4ac02079`。
- alpha.4 本地候选、冒烟结果和浏览器证据位于 `.artifacts/release-0.2.3-alpha.4/`（`candidate/` 与一张汇聚模型下拉截图），不是正式 npm 证据，不得与后续正式包数值混用。alpha.3.1 最终候选与正式 npm 验证证据分别位于 `.artifacts/release-0.2.3-alpha.3.1/candidate/` 和 `official/`，不得混用。旧版本的候选、正式包与验收数值以各自版本记录为准。
- 原型工作树及 `prototype/research-workbench` 分支已移除；其恢复包和私有资料保存在 `.artifacts/prototype-cleanup/`。该原型不是当前产品实现。
- `.artifacts/` 中的预览 profile、日志和验收证据可能含研究数据或凭据，清理前先保留或归档，只公开经过检查和脱敏的证据。`docs/research/` 中已跟踪文档按正常文档流程维护；未跟踪私有资料保持不动。

## 未完成事项与边界

- **增长目标尚未达成**：2026-12-03 基线为 9 stars、最近完整 30 天 3,905 次下载，20 个非发版日的日均仅 66；外部试用反馈仍为 0，awesome PR 与互链询问仍待外部处理。每周数据、渠道状态和复核口径见[每周增长看板](docs/reviews/promotion-weekly-dashboard.md)，不得以本地验收或发版峰值冒充用户采用。
- 真实 Directory 浏览器验收仍未完成；不能以 Workspace/Topic 或自动化测试代替。
- 固定模型冒烟验证工作流，不代表真实供应商的提炼、综合、标题或摘要质量。
- alpha.4 适配分支的合并与发版均待维护者明确指令。`ci.yml` / `publish.yml` 中的 `pnpm_config_minimum_release_age: 0` 是 24 小时发布期豁免，`2026-12-06T15:00Z` 后应移除（官方 npm 核对：锁文件内最新的包为 `@deepseek-ai/dsh-client-store@0.2.3-alpha.4`，发布于 `2026-12-05T14:19:33Z`）。
- 官方 alpha.4 新增的工作区级「归档所有会话」菜单尚未移植到 vendored 侧栏，本插件安装期间该菜单不可用；是否移植待维护者决定，延期项见 [VENDORED.md](VENDORED.md)。
- vendored 侧栏仍是针对性兼容移植，不是完整上游重同步；延期项和每轮记录见 [VENDORED.md](VENDORED.md)。
- alpha.3.1 发布验收针对 DSH Web；Desktop 安装方式已记录，但不能把本机桌面端使用当作本轮发布验收。
- 任意密集图、真实多设备并发和大规模性能仍不在固定验收保证内。

## 历史索引

- 当前发布与兼容性：[release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)、[dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- 进行中的适配（未发版）：[dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- Session Backup 退役：[release-0.2.3-alpha.2.md](docs/reviews/release-0.2.3-alpha.2.md)、[session-backup-restore.md](docs/reviews/session-backup-restore.md)。
- 其余版本验收、功能评审和模型质量记录统一从 `docs/reviews/` 查找；历史 Git tag、Release 和 npm 版本保持不变。
