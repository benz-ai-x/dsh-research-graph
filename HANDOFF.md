# Research Graph Handoff

Updated: 2026-12-06 (Asia/Shanghai, 当前插件发布为 `0.2.3-alpha.4`，适配 DSH `0.2.3-alpha.4`，npm `next`；真实 Directory 浏览器场景仍待完成)

根 `HANDOFF.md` 是唯一实时交接，不另维护历史快照。需求与进度以 GitHub Issues 为准，领域边界以 [CONTEXT.md](CONTEXT.md) 和 [ADR](docs/adr/) 为准；历史发布证据保留在 `docs/reviews/`，不在此复制发布流水账。

## 当前状态

- **当前发布：`0.2.3-alpha.4`**：适配 PR #120 合并为 `ab96a0a647a85fe97b026ec6c17c50779205c1b4`，发布准备 PR #121 合并为 `e74a25364f762ccade64990c0c5efdf7e9ae95a2`，annotated tag `v0.2.3-alpha.4` 指向该发布合并提交。npm **`next=0.2.3-alpha.4`、`latest=0.2.2-rc.5`**；未部署，也未提升 `latest`。官方 npm 归档、SLSA provenance 与透明日志、官方字节的完整隔离冒烟、Release 资产及回读均已独立验证。正式包 765865 bytes，SHA-256 `117e49e5c6bbd48f393a8c370ad9d3124128b191e813c30298b5491a4d628a8c`，Build ID `local-73d14abc`（与本地候选一致）；完整数据见 [release-0.2.3-alpha.4.md](docs/reviews/release-0.2.3-alpha.4.md)。
- **本版内容**：首次适配 DSH `0.2.3-alpha.4`，行为不变。上游把 `dsh-session` 拆成库、`dsh-session-store` 插件和 `dsh-session-data` 数据层，并把模型目录 Remote 从 `session` 移到 `models` 命名空间；生产代码只改两处：历史分支改用 `ArraySessionData` + `ctx.sessions.prepare(data, { mode: 'create' })` 纯内存构造，保持先写日志再落盘的顺序；图谱 UI 改调 `remote.models.catalog()` 并注入 `remote.models`。Session 格式仍为 V4，插件存储域不变。完整矩阵见 [dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- **兼容目标**：精确 `@deepseek-ai/dsh-llm` peer 与全部直接 DSH 依赖为 `0.2.3-alpha.4`；Node.js `^24.22.3 || >=26.13.1`，pnpm `11.28.5`，Cordis/Schemastery 为 `~4.2.0-alpha.3` / `~3.20.0-alpha.3`。npm `latest` 仍是适配 DSH `0.2.2-rc.5` 的 `0.2.2-rc.5`（Node.js `>=24.9.0`）。
- **alpha.4 发布验收基线**：`pnpm run check` **32 文件 / 282 项**；匹配 DSH 四编译面与完整 Harness **29 文件 / 395 项**；本地候选与官方字节分别通过 19 次固定模型冒烟、重启和安装/移除。真实隔离浏览器复核了 1280×720 的版本徽标、Workspace/Topic 图谱和汇聚面板的模型下拉。提炼模型下拉未在浏览器打开（与汇聚共用同一目录函数，渲染套件覆盖），画布几何验收未重跑（未改画布代码）；**真实 Directory 未验收**。
- **上一发布 `0.2.3-alpha.3.1`**：适配 DSH `0.2.3-alpha.3`，发布合并提交 `c3345257d0347ab0ea30da860644c65524bdbcfe`，annotated tag `v0.2.3-alpha.3.1`；正式包 SHA-256 `2b9dc17c96f0b36eecf65893b492247c6219ad9305abd8b6b72d61b50af629a4`，Build ID `local-68ac3a1b`；完整数据见 [release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md) 和 [dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- **目录与市场（2026-12-06 核对）**：官方讨论区展示帖 [#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670) 已列出 `0.2.3-alpha.4` 的精确安装命令和两条 alpha.4 边界。索引型市场当前为本插件列出的唯一版本是 npm `latest` 的 `0.2.2-rc.5`——根索引 awesome-dsh-plugin（同时供给 dshmarket 与 `dsh-plugin-catalog` Discover 索引源）和 dshopen.org 都是每个包一个版本条目，LivXue dsh-plugin-shop 明确只跟 `latest`——因此 `next` 上的 alpha 预发布不出现在这些市场，`latest` 未动。dsh.market 按日更新（其收录流程说明为每日 06:00），2026-12-06 的数据仍是 `0.2.3-alpha.3`。dsh-plugin.org 词条仍显示 v0.1.5，已提修正请求 [dsh-plugin-hub #1036](https://github.com/dshplugin/dsh-plugin-hub/issues/1036)；dshworks 登记表的 `verifiedAgainst` 仍是 `0.2.1-rc.5`，已在 [dshworks #260](https://github.com/dshworks/awesome-dsh-plugins/issues/260) 追加最新发布信息。0xsline/awesome-deepseek-harness PR #882 与 beancookie/awesome-dsh-plugin PR #313 仍待维护者合并；deepseek.club、cordis.run 仍需维护者本人登录提交。第三方维护者的处理结果不计为已完成。
- **Session Backup/Restore 已退役**：自 `0.2.3-alpha.2` 起，插件不再提供自有 ZIP 下载命名、恢复入口或上传路由。宿主 Session Header／`/export` 导出仍可用；既有 Session、附件和研究数据未迁移或删除。见 [ADR 0021](docs/adr/0021-restore-native-session-backups-without-overwriting.md) 和 [alpha.2 退役记录](docs/reviews/dsh-0.2.3-alpha.2-compatibility.md)。
- **当前优先级**：图谱使用体验第一，知识库归纳第二。[Issue #32](https://github.com/benz-ai-x/dsh-research-graph/issues/32) 的 P5 两项仍暂缓；新工作以 Issue 当前范围和用户要求为准。

## 当前工作树与本地证据

- 主工作树：`/Users/pc2026/DSH-Space/DSH-Research-Graph-Space/dsh-research-graph`，当前分支 `main`，与 `origin/main` 同步。本轮的适配分支与发布准备分支已合并，并从本地和远程清理；两个既有 stash 保留，不属于当前发布基线。独立 DSH rc.5 验收工作树保留在 `.artifacts/acceptance-0.2.2-rc.5`（detached），不是当前开发基线。
- 匹配 Harness：`/Users/pc2026/DSH-Space/deepseek-harness`，当前位于 `dsh-v0.2.3-alpha.4` / `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`，已用官方 Node `26.13.1` 和 pnpm `11.28.5` 重建 native/lib/web。
- alpha.4 本地候选与正式 npm 验证证据分别位于 `.artifacts/release-0.2.3-alpha.4/candidate/` 和 `official/`，不得混用；`official/` 另含官方包与候选包的逐文件比对、签名审计和 provenance 摘要。alpha.3.1 的证据在 `.artifacts/release-0.2.3-alpha.3.1/`。旧版本的候选、正式包与验收数值以各自版本记录为准。
- 目录词条与展示帖的原稿、修订稿和比对脚本在 `.artifacts/listings-2026-12-06/`，未公开。
- 原型工作树及 `prototype/research-workbench` 分支已移除；其恢复包和私有资料保存在 `.artifacts/prototype-cleanup/`。该原型不是当前产品实现。
- `.artifacts/` 中的预览 profile、日志和验收证据可能含研究数据或凭据，清理前先保留或归档，只公开经过检查和脱敏的证据。`docs/research/` 中已跟踪文档按正常文档流程维护；未跟踪私有资料保持不动。

## 未完成事项与边界

- **增长目标尚未达成**：2026-12-03 基线为 9 stars、最近完整 30 天 3,905 次下载，20 个非发版日的日均仅 66；外部试用反馈仍为 0，awesome PR 与互链询问仍待外部处理。每周数据、渠道状态和复核口径见[每周增长看板](docs/reviews/promotion-weekly-dashboard.md)，不得以本地验收或发版峰值冒充用户采用。
- 真实 Directory 浏览器验收仍未完成；不能以 Workspace/Topic 或自动化测试代替。
- 固定模型冒烟验证工作流，不代表真实供应商的提炼、综合、标题或摘要质量。
- **CI 发布期豁免待移除**：`ci.yml` / `publish.yml` 中的 `pnpm_config_minimum_release_age: 0` 在 `2026-12-06T15:00Z` 后应移除（官方 npm 核对：锁文件内最新的包为 `@deepseek-ai/dsh-client-store@0.2.3-alpha.4`，发布于 `2026-12-05T14:19:33Z`）。
- **「归档所有会话」菜单待定**：官方 alpha.4 新增的工作区级一键归档菜单尚未移植到 vendored 侧栏，本插件安装期间该菜单不可用（使用指南「当前限制」已写明）；是否移植待维护者决定，延期项见 [VENDORED.md](VENDORED.md)。
- **`engines.dsh` 无需补发版本**：`package.json` 未声明 `engines.dsh`，宿主和官方索引生成器都从精确 DSH peer 推导兼容范围。2026-12-06 用官方 `dsh-plugin-market-generator` 对本包实跑，列出 40 个版本，`0.2.3-alpha.4` 的推导结果正是 `0.2.3-alpha.4`（见[推广调研的补充取证](docs/research/promotion-growth-2026-12-02.md)）。alpha 预发布不进 dshmarket/Discover 的原因在 awesome 索引的转换：7739 个条目全部只保留一个版本。为此单独发版没有效果；是否向 awesome 提多版本收录的请求待维护者决定。
- vendored 侧栏仍是针对性兼容移植，不是完整上游重同步；延期项和每轮记录见 [VENDORED.md](VENDORED.md)。
- alpha.4 发布验收针对 DSH Web；Desktop 安装方式已记录，但不能把本机桌面端使用当作本轮发布验收。
- 任意密集图、真实多设备并发和大规模性能仍不在固定验收保证内。

## 历史索引

- 当前发布与兼容性：[release-0.2.3-alpha.4.md](docs/reviews/release-0.2.3-alpha.4.md)、[dsh-0.2.3-alpha.4-compatibility.md](docs/reviews/dsh-0.2.3-alpha.4-compatibility.md)。
- 上一发布：[release-0.2.3-alpha.3.1.md](docs/reviews/release-0.2.3-alpha.3.1.md)、[dsh-0.2.3-alpha.3-compatibility.md](docs/reviews/dsh-0.2.3-alpha.3-compatibility.md)。
- Session Backup 退役：[release-0.2.3-alpha.2.md](docs/reviews/release-0.2.3-alpha.2.md)、[session-backup-restore.md](docs/reviews/session-backup-restore.md)。
- 其余版本验收、功能评审和模型质量记录统一从 `docs/reviews/` 查找；历史 Git tag、Release 和 npm 版本保持不变。
