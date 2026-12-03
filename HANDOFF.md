# Research Graph Handoff

Updated: 2026-12-03 (Asia/Shanghai, 当前插件发布为 `0.2.3-alpha.3.1`，适配 DSH `0.2.3-alpha.3`；真实 Directory 浏览器场景仍待完成)

根 `HANDOFF.md` 是唯一实时交接，不另维护历史快照。需求与进度以 GitHub Issues 为准，领域边界以 [CONTEXT.md](CONTEXT.md) 和 [ADR](docs/adr/) 为准；历史发布证据保留在 `docs/reviews/`，不在此复制发布流水账。

## 当前状态

- **当前发布：`0.2.3-alpha.3.1`**：推广承接 PR #117 合并为 `fa094c1f8a934d02d79eb19e4d0ddd11b2160d06`，发布准备 PR #118 合并为 `c3345257d0347ab0ea30da860644c65524bdbcfe`，annotated tag `v0.2.3-alpha.3.1` 指向该发布合并提交。npm **`next=0.2.3-alpha.3.1`、`latest=0.2.2-rc.5`**；未部署，也未提升 `latest`。官方 npm 归档、签名/SLSA、完整隔离冒烟、四个 Release 资产及回读均已独立验证。正式包 SHA-256 为 `2b9dc17c96f0b36eecf65893b492247c6219ad9305abd8b6b72d61b50af629a4`，Build ID 为 `local-68ac3a1b`；完整数据见 [release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)。
- **当前兼容目标**：`package.json` 的精确 `@deepseek-ai/dsh-llm` peer 与全部直接 DSH 依赖均为 `0.2.3-alpha.3`；Node.js 为 `^24.22.3 || >=26.13.1`，pnpm 为 `11.28.5`，Cordis/Schemastery 为 `~4.2.0-alpha.2` / `~3.20.0-alpha.2`。本版适配 React 19、Side Conversation 边界和 vendored Renderer/动画变化；完整矩阵见 [dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- **alpha.3.1 发布验收基线**：`pnpm run check` **32 文件 / 282 项**；匹配 DSH 四编译面与完整 Harness **29 文件 / 395 项**；候选与官方字节分别通过 19 次固定模型冒烟、重启和安装/移除。真实隔离浏览器复核了 1280×720 的 `.1` 版本徽标与 More 菜单；PR #117 的浏览器证据覆盖 Workspace/Topic、390px、Original 和侧栏操作；**真实 Directory 未验收**。这些是发布时证据，不是后续文档修改时重跑的结果。
- **Session Backup/Restore 已退役**：自 `0.2.3-alpha.2` 起，插件不再提供自有 ZIP 下载命名、恢复入口或上传路由。宿主 Session Header／`/export` 导出仍可用；既有 Session、附件和研究数据未迁移或删除。见 [ADR 0021](docs/adr/0021-restore-native-session-backups-without-overwriting.md) 和 [alpha.2 退役记录](docs/reviews/dsh-0.2.3-alpha.2-compatibility.md)。
- **当前优先级**：图谱使用体验第一，知识库归纳第二。[Issue #32](https://github.com/benz-ai-x/dsh-research-graph/issues/32) 的 P5 两项仍暂缓；新工作以 Issue 当前范围和用户要求为准。

## 当前工作树与本地证据

- 主工作树：`/Users/pc2026/DSH-Space/DSH-Research-Graph-Space/dsh-research-graph`，当前分支 `main`。已合并的功能、发布和文档分支均已从本地和远程清理；两个既有 stash 保留，不属于当前发布基线。独立 DSH rc.5 验收工作树保留在 `.artifacts/acceptance-0.2.2-rc.5`（detached），不是当前开发基线。
- 匹配 Harness：`/Users/pc2026/DSH-Space/deepseek-harness`，验收时位于 `dsh-v0.2.3-alpha.3` / `841f76d3c51966375ebed9b25512ebce4ac02079`，使用官方 Node `26.13.1` 和 pnpm `11.28.5` 重建 native/lib/web。
- alpha.3.1 最终候选与正式 npm 验证证据分别位于 `.artifacts/release-0.2.3-alpha.3.1/candidate/` 和 `official/`，不得混用。旧版本的候选、正式包与验收数值以各自版本记录为准。
- 原型工作树及 `prototype/research-workbench` 分支已移除；其恢复包和私有资料保存在 `.artifacts/prototype-cleanup/`。该原型不是当前产品实现。
- `.artifacts/` 中的预览 profile、日志和验收证据可能含研究数据或凭据，清理前先保留或归档，只公开经过检查和脱敏的证据。`docs/research/` 中已跟踪文档按正常文档流程维护；未跟踪私有资料保持不动。

## 未完成事项与边界

- **增长目标尚未达成**：2026-12-03 基线为 9 stars、最近完整 30 天 3,905 次下载，20 个非发版日的日均仅 66；外部试用反馈仍为 0，awesome PR 与互链询问仍待外部处理。每周数据、渠道状态和复核口径见[每周增长看板](docs/reviews/promotion-weekly-dashboard.md)，不得以本地验收或发版峰值冒充用户采用。
- 真实 Directory 浏览器验收仍未完成；不能以 Workspace/Topic 或自动化测试代替。
- 固定模型冒烟验证工作流，不代表真实供应商的提炼、综合、标题或摘要质量。
- vendored 侧栏仍是针对性兼容移植，不是完整上游重同步；延期项和每轮记录见 [VENDORED.md](VENDORED.md)。
- alpha.3.1 发布验收针对 DSH Web；Desktop 安装方式已记录，但不能把本机桌面端使用当作本轮发布验收。
- 任意密集图、真实多设备并发和大规模性能仍不在固定验收保证内。

## 历史索引

- 当前发布与兼容性：[release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)、[dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- Session Backup 退役：[release-0.2.3-alpha.2.md](docs/reviews/release-0.2.3-alpha.2.md)、[session-backup-restore.md](docs/reviews/session-backup-restore.md)。
- 其余版本验收、功能评审和模型质量记录统一从 `docs/reviews/` 查找；历史 Git tag、Release 和 npm 版本保持不变。
