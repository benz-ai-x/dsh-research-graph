# DSH Research Graph 推广调研：真实基线、生态渠道与 90 天计划（2026-12-02）

- 研究日期：2026-12-02；除特别注明外，所有 URL 均在该日查询。
- 产品：`@benz-ai-x/dsh-research-graph`；仓库：`benz-ai-x/dsh-research-graph`。
- 范围：本产品 GitHub/npm 基线与趋势、DSH 外部生态、同类/相邻项目、分发渠道、平台规则、精确 Host 钉版及 90 天执行计划。
- 证据口径：**事实**是一手来源直接支持的内容；**推断**是由事实导出的判断；**建议/目标**是后续可选择执行的动作或规划情景，不代表已经执行或结果预测。未用营销博客替代平台规则或项目事实。
- 指标口径：除本产品固定历史区间外，案例 star 与 npm 下载是 2026-12-02 的快照，只用于描述分发位置与相关性；没有证据把任何增长归因于某个渠道、发帖或兼容策略。

## 结论

1. **不再需要“首次提交 awesome-dsh-plugin”。** 本产品已经位于 `session` 分类，且已被 dsh-market 的目录数据收录。当前重点应改为更新自己的条目、展示素材和版本呈现，而不是重复投稿。[事实：awesome 条目](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/benz-ai-x__dsh-research-graph.yml)；[事实：dsh-market 提交规则](https://github.com/dsh-market/dsh-market#submit-your-plugin)
2. **最高优先级是修复“双 Host 频道—双 npm 标签—目录只显示一个版本”的转化断点。** DSH `latest` 与 `alpha` 并存；本产品也分别以 `latest`、`next` 发布。目录中的裸包名命令只解析到 `latest`，不能同时服务 alpha 用户。不能为了显示新版而简单把 `latest` 切到 alpha，否则会伤害 `latest` 用户。[事实：DSH dist-tags](https://registry.npmjs.org/-/package/@deepseek-ai/dsh/dist-tags)；[事实：本产品 dist-tags](https://registry.npmjs.org/-/package/@benz-ai-x/dsh-research-graph/dist-tags)
3. **官方 GitHub 生态已有本产品两条 Discussion。** 应更新 #6670 的兼容版本与实质内容，并将 #5029 明确视为旧入口；不应再发第三条相同介绍。官方仓库当前关闭 Issues，以 Discussions 承接反馈和插件展示。[事实：#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670)；[事实：#5029](https://github.com/deepseek-ai/deepseek-harness/discussions/5029)；[事实：官方仓库状态](https://api.github.com/repos/deepseek-ai/deepseek-harness)
4. **DSH 原生 Discover 是额外的精确版本入口，但不是预置官方市场。** 该实验功能默认不启用、不自带索引；用户须主动添加第三方索引。支持 format-1 协议不等于 DSH 审核、收录或背书。[事实：官方 Plugin indexes 指南](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/docs/user/guide/plugin-market.md)
5. **精确 peer 钉版在 DSH 中是硬安装/启动边界。** 它减少不兼容安装和模糊承诺，也把可服务人群限制到已验证 Host 版本，并增加每次 Host 发布后的适配与目录同步工作。不能仅为扩大曝光而放宽范围；只能把真实集成测试覆盖的版本写入声明。[事实：DSH 兼容检查](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/packages/boot/app-boot/README.md#profiles)
6. **案例支持“分发与可安装性是基础”，不支持“收录或宽 peer 导致增长”。** 高下载与低下载项目都可见于 awesome/npm；也有 tarball-only 和 Host 声明缺失的项目。泛开发者平台缺少 DSH 目标受众的一手证据，优先级应低于生态内渠道。

## 一、当前可触达渠道的真实状态

### 1. awesome-dsh-plugin → dsh-market 是核心生态分发链

**事实：**

- 当前 awesome 条目为 `benz-ai-x/dsh-research-graph`，分类是 `session`，中英文描述均存在。[条目源文件](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/benz-ai-x__dsh-research-graph.yml)
- dsh-market 明确说明其插件清单来自 awesome；要进入市场，应向 awesome 提交，而不是向 dsh-market 仓库提插件条目 PR。市场安装来源也限制在已加载目录内。[dsh-market README](https://github.com/dsh-market/dsh-market#submit-your-plugin)
- dsh-market 自身是需要另行安装的社区插件，npm 包名是 `dshmarket`，不是每个 DSH 用户天然已有的官方市场；Web 与 Desktop 的安装入口也不同。因此“进入市场”只触达其实际安装用户，公开目录本身没有给出这部分用户总量。[安装说明](https://github.com/dsh-market/dsh-market#install)
- awesome 当前投稿单位是 `data/plugins/<owner>__<repo>.yml` 的一个文件；README 由脚本生成。更新自己的条目只改自己的 YAML，不直接编辑生成后的 README。描述必须准确、无营销夸张，并会与代码核对。[贡献规则](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md)
- npm 包通过 manifest 的 `repository` 回链自动关联；不需要也不允许在自己的 YAML 手写 `npm:`。发布 npm 后，市场可展示和按下载量排序，但这与是否被收录无关。[同一贡献规则的 npm 部分](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md#npm-package--npm-%E5%8C%85optional--%E5%8F%AF%E9%80%89)
- 市场支持 Host-aware discovery：读取 `engines.dsh` 或 lockstep DSH peers，显示要求并隐藏“确认不匹配”的条目；未知声明仍可显示。收录不等于官方或安全背书。[dsh-market Host-aware discovery 与安全边界](https://github.com/dsh-market/dsh-market#what-you-get)

**当前目录产物，而非推测：**

- 固定到查询时的 `dsh-plugin-catalog@2026.1202.30743`，dsh-market 使用的 `plugins.json` 对本产品记录的版本是 `0.2.2-rc.5`，安装字符串是 `dsh plugin --profile web add @benz-ai-x/dsh-research-graph`，即没有显式版本。[固定快照](https://cdn.jsdelivr.net/npm/dsh-plugin-catalog@2026.1202.30743/plugins.json)
- 同一包的 format-1 `index.json` 只列 `0.2.2-rc.5`，该版本的 `engines` 是 `{}`；没有列 `0.2.3-alpha.3`。英文描述在 “Knowledge Cards with…” 处截断，`metadata.keywords` 也是空数组。[固定快照](https://cdn.jsdelivr.net/npm/dsh-plugin-catalog@2026.1202.30743/index.json)
- 两个 JSON 是不同消费面：前者是 dsh-market 目录数据，后者可供 DSH 原生 Discover 添加。不能把其中一个的字段状态当成另一个的完整 UI 状态。

**推断：** “已经被市场收录”目前只证明有入口，不证明 alpha 用户能看到正确版本，也不证明裸包名命令在所有 Host 上可安装。版本与描述验收比再开一个新目录条目更有价值。

### 2. DSH GitHub Discussions 是已存在的一手目标用户入口

**事实：**

- DSH 根 README 将 GitHub Discussions 列为反馈/bug 入口，并推荐插件仓库添加 `dsh-plugin` topic；同时列出官方 Discord。[官方 README](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/README.md#community-and-support)
- 官方仓库 API 当前返回 `has_issues: false`、`has_discussions: true`。因此不能计划“去官方 Issues 发推广帖”；插件展示的既有实践位于 `Show Your Plugins!` 分类。[仓库 API](https://api.github.com/repos/deepseek-ai/deepseek-harness)
- 本产品已有 [#5029](https://github.com/deepseek-ai/deepseek-harness/discussions/5029)（2026-08-29）和 [#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670)（2026-09-15，2026-11-25 更新）。#6670 当前仍列 DSH `0.2.3-alpha.2` 的安装示例，而 DSH `0.2.3-alpha.3` Release 于 2026-11-28 发布。[alpha.3 Release](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.3)
- 相邻项目也使用该分类：`dsh-auto-memory` [#7790](https://github.com/deepseek-ai/deepseek-harness/discussions/7790)、`dsh-rewind` [#4592](https://github.com/deepseek-ai/deepseek-harness/discussions/4592)、`dsh-checkpoint-rewind` [#10315](https://github.com/deepseek-ai/deepseek-harness/discussions/10315)。这些帖子证明渠道存在，不证明发帖造成了下载。

**建议：** 后续有实质版本或研究工作流内容时更新 #6670：先写 DSH 版本与精确插件版本，再写一个可复现任务、截图/短视频、限制和反馈问题；不再重复开新帖。#5029 可由维护者补充“后续见 #6670”，避免两个入口继续漂移。此次调研没有编辑或发布任何帖子。

### 3. DSH 原生 Discover 可承接多版本，但默认覆盖有限

**事实：**

- 用户需先启用实验性的 **Custom plugin indexes**，再主动添加索引 URL；DSH 不预置任何索引来源。[官方指南：开启 Discover](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/docs/user/guide/plugin-market.md#turn-on)
- Discover 的详情页列出版本，并允许安装 Host 接受的旧版和预发布版；安装仍走正常兼容与 registry 检查。默认推荐版本的规则也以“与运行中 DSH 兼容”为条件。[官方指南：浏览安装](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/docs/user/guide/plugin-market.md#browse-and-install)
- 官方参考生成器会列 npm 的非废弃、非 private bundle 版本；没有 `engines.dsh` 时，会从所有 DSH peer 范围推导兼容范围，而不是要求作者为了展示另造一个宽范围。[官方生成器](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/apps/plugin-market-generator/README.md#what-gets-listed)

**推断：** format-1 很适合表达本产品的 `latest`/alpha 多版本矩阵，但“用户须启用并添加来源”使其不能替代 awesome/dsh-market 的默认触达。自有单插件索引可以作为精确安装 fallback，不宜把搭建索引本身当成流量来源。

### 4. GitHub 与 npm 可发现性

**事实：**

- GitHub 官方文档说明 topics 用于探索同类仓库；每个仓库最多 20 个 topics。DSH 官方特别推荐 `dsh-plugin`。[GitHub topics 文档](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics)
- 本产品仓库当前已有 `dsh-plugin`、`deepseek-harness`、`session-management`、`knowledge-management` 等 19 个 topics，无需重复堆叠无关热词。[仓库元数据](https://api.github.com/repos/benz-ai-x/dsh-research-graph)
- npm 官方文档明确说 `description` 与 `keywords` 会帮助 `npm search` 发现；`repository` 连接源码。它们是可发现性基础，不是排名保证。[npm package.json 文档](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)
- npm 默认安装 `latest`；发布时用 `--tag` 可避免改动 `latest`。其他标签可表达预发布流，但除 `latest` 外没有 npm 层面的特殊优先级。[npm dist-tag 文档](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/)
- 查询时本产品 `latest=0.2.2-rc.5`、`next=0.2.3-alpha.3`，alpha.3 registry 清单的 `@deepseek-ai/dsh-llm` peer 精确为 `0.2.3-alpha.3`。[dist-tags](https://registry.npmjs.org/-/package/@benz-ai-x/dsh-research-graph/dist-tags)；[alpha.3 manifest](https://registry.npmjs.org/@benz-ai-x/dsh-research-graph/0.2.3-alpha.3)
- 无 scope 的 `dsh-research-graph` 是另一作者的 finance research 包；所有外部文案必须使用完整的 `@benz-ai-x/dsh-research-graph`。[无 scope 包 manifest](https://registry.npmjs.org/dsh-research-graph/latest)

### 5. Product Hunt、HN、Reddit 与中文技术社区

**事实：** Product Hunt 官方发布规则允许向已有受众分享 launch，但明确禁止索要/购买 upvotes、激励投票、假账号、批量私信和向陌生社区复制粘贴链接；官方建议请求试用、评论和反馈。[Product Hunt Help Center](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid)

**证据边界：** 本轮没有取得这些泛平台中“DSH 用户集中度、实际触达或转化”的一手证据。HN/Reddit 的具体发布规范还必须落到当时选择的社区/subreddit；未核实具体社区规则前，不应给出可随意自发推广的结论。中文技术社区同样需要具体站点、具体版块的一手规则与受众证据，不能以营销文章代替。

**建议：** 这些渠道暂列 P3。若以后有真实用户案例和成熟演示，可做一次以反馈为目标的 Product Hunt 实验；不在此前冷启动群发，不承诺下载增量。HN/Reddit/中文社区只有在核实具体版块规则与已有相关讨论后再单独评估。

## 二、渠道优先级、动作与反指标

| 优先级 | 渠道/动作 | 可验证的预期作用机制 | 主要风险与反指标 |
| --- | --- | --- | --- |
| P0 | **按 Host 频道验收安装与目录产物**：`latest`/alpha 各用匹配 Host 的干净 Web profile 安装精确版本；Desktop 走它实际管理的 profile/UI。发布后复查 `plugins.json` 与 `index.json`。 | 在增加曝光前消除“点击—解析错版—安装拒绝”的断点；保留可复现的 Host、插件版本和日期证据。 | 不兼容安装数、`incompatible-version` 报告、目录版本/命令错配数、发布到目录更新的滞后、Web/Desktop 验收差异。 |
| P1 | **更新现有 awesome 条目**：缩短并重写自己的双语 YAML 描述，准确覆盖找回讨论、历史轮次分支、2–3 会话汇聚、Topics/Knowledge Cards；不要编辑生成 README。 | 改善 awesome、dsh-market 及其索引中的检索和首屏理解；避免长描述在不同消费者处被截断。 | 描述与代码不一致会被退回；反指标是条目被拒、功能表述争议、目录英文仍截断。 |
| P1 | **补齐目录展示素材**：可选添加 GitHub 托管的方形位图 icon；在插件仓库新增 `screenshots.json`，声明 1–8 张有顺序的真实截图。 | awesome 规则明确允许市场卡片 icon 和详情截图；自己的仓库更新截图可在下一次构建生效，无需每条截图 PR。 | 截图过期、展示不存在的工作流、图片外链失效；反指标为 404、用户询问“界面为何不同”。无声明时市场会从 README 回抽取图，所以这不是收录硬门槛。[规则](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md#screenshots--%E6%88%AA%E5%9B%BEoptional-recommended--%E5%8F%AF%E9%80%89%E6%8E%A8%E8%8D%90) |
| P1 | **维护 #6670，而不是重复曝光**：只有实质更新才编辑/回复；同一帖子放双频道精确版本表、一个完整用例、限制和验证日期。 | 直接触达正在浏览 DSH 插件讨论的人，同时减少版本误装和分散讨论。 | 无实质内容反复顶帖会被视为 spam；反指标为重复帖、无效评论、旧版命令导致的安装失败。 |
| P1 | **保持 npm/GitHub 自有页面一致**：完整 scope、准确 description/keywords/repository/topics；Release 与 README 都指向匹配 Host 的 npm 预构建包。 | npm 搜索、GitHub topic 与仓库跳转形成可验证的拥有者路径；预构建 npm 包避免 Git 源码安装的构建授权步骤。[DSH 发布教程](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/docs/user/develop/basic/publish.md#installing-from-github-the-build-script-catch) | 错链到无 scope 同名包、tag 漂移、截图与发布物不一致；反指标为装错包、源码构建授权请求、release/install 文档互相矛盾。 |
| P2 | **修复/补充 format-1 多版本呈现**：先用 DSH 官方生成器对本产品 npm 包做一次本地产物检查，确认各版本及 peer 推导范围；若 awesome 转换产物仍只有单版本/空 engines，向 awesome 提一个聚焦 Issue/PR，附实际 JSON 与复现步骤。 | 让 Discover 能按 Host 选择旧版/预发布版，避免把缺少 `engines.dsh` 误当作“不支持任何版本”。 | 不能把自有生成器产物冒充现有 awesome 产物；反指标为版本缺失、空/错误范围、索引更新后安装目标仍错误。 |
| P2 | **相邻插件共存验证与自愿互链**：与 rewind/memory/sidebar 类插件做真实共存测试；只有结果可复现且双方维护者同意时才互链。 | 降低组合安装风险，并从相邻工作流获得相关读者，而非交换 star。 | 新兼容矩阵增加维护成本；反指标为共存 bug、互相推诿的支持问题、未经同意的关系宣传。 |
| P2 | **官方 Discord**：先读实际频道规则，在适合的插件/展示频道分享同一技术内容。官方 README 只证明社区存在。 | 可能触达实时 DSH 用户并获得反馈。 | 本轮未验证频道与自发推广规则；没有核实前不行动，不跨频道复制粘贴。 |
| P3 | **Product Hunt 等泛平台**：仅在已有相关受众、成熟演示和可承接的精确安装文档后做一次实验；请求反馈，不请求投票。 | 泛开发者曝光与产品反馈；当前没有可量化的 DSH 受众机制证据。 | 冷社区发布、低质量流量、投票违规；反指标是大量无关访问、零有效反馈、账号/帖子处罚。 |

### 双频道安装文案边界

| 用户 Host | 当前一手事实 | 建议文案边界 |
| --- | --- | --- |
| DSH `latest` / `next`：`0.2.2-rc.5` | 本产品 npm `latest=0.2.2-rc.5`；市场目录记录该版本和裸包名命令。 | 跨频道说明仍写 `@benz-ai-x/dsh-research-graph@0.2.2-rc.5`，让读者能复制不可漂移的命令；裸包名只放在“当前 latest 对 latest”的局部上下文。 |
| DSH `alpha=0.2.3-alpha.3` | 本产品 npm `next=0.2.3-alpha.3`；其 peer 精确钉同版 Host；当前两个目录 JSON 都只呈现 `latest` 版。 | 经验证后写 `@benz-ai-x/dsh-research-graph@0.2.3-alpha.3`。不要把市场裸包名命令称为 alpha 可用，也不要声称市场已展示 alpha.3。 |

**不建议：** 单纯为了目录醒目而把 npm `latest` 移到 alpha.3，或把 alpha 包改成宽 peer。前者破坏 `latest` 默认安装，后者制造未经验证的兼容承诺。

## 三、精确 DSH 版本钉版：转化与维护影响

### 官方机制

1. bundle 可用 `engines.dsh` 声明 SemVer 范围；没有它时，DSH 检查所有 `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` peer。预发布版参与匹配；没有相关声明才不施加约束。[App boot 规则](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/packages/boot/app-boot/README.md#profiles)
2. 如果声明 `engines.dsh`，它单独决定这项 DSH 版本准入，peer 范围在这项检查中被忽略。因此不能拿一个宽 `engines.dsh` 当作绕过精确 peer 的“市场优化”。[同一规则](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/packages/boot/app-boot/README.md#profiles)
3. 对 registry 包，安装器会在 pnpm 运行前解析所选版本并检查兼容；不满足时不会开始下载或运行构建脚本。启动/重组还会再次检查，不兼容 bundle 会被跳过并记录。[Plugin Manager 兼容规则](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/packages/boot/plugin-manager/README.md#version-compatibility-and-exemptions)
4. 用户可针对精确 `package@version` 与精确 DSH runtime 授予例外，但必须显式 `acceptRisk`；官方警告不兼容插件可能导致崩溃或数据丢失。插件升级或 DSH 升级不会继承该例外。[同一规则](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/packages/boot/plugin-manager/README.md#version-compatibility-and-exemptions)
5. DSH 仍自称 developer preview，并明确警告会有兼容性破坏变更。[官方 README](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.3/README.md#developer-preview)
6. npm 的通用建议是让插件 peer 尽可能宽，避免锁到特定 patch；但该建议以 Host 遵守 SemVer 为前提。DSH 的预发布快速变化是采用更窄、实测范围的具体背景，而不是可以忽略 npm 建议的理由。[npm peerDependencies](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#peerdependencies)

### 推断：收益、损失和维护成本

- **转化收益：** 精确声明让兼容过滤、安装前检查和用户文档使用同一事实，减少“下载后才发现不能用”的负面体验，也让作者能诚实说出测试边界。
- **转化损失：** 每个插件版本只服务其声明覆盖的 Host 版本。`latest` 与 alpha 并存时，单一裸包名或单版本目录不能完成全部分发；确认不匹配时，市场还可能直接隐藏条目。
- **维护成本：** 每个新 Host 版本都需要评估 API/Client slot/vendored UI 漂移，运行真实 Harness 验收，发布对应包，再等待并检查目录更新。本文没有维护工时的历史数据，因此不估算每次适配需要多少小时。
- **旧版用户：** 保留可安装的旧插件版本和兼容矩阵，不应为了让目录只显示新版而废弃旧 Host 仍在用的包。
- **扩宽条件：** 只有编译、真实 Host 启动、核心会话操作和受影响的 Web/Desktop 路径均通过，才把对应版本加入范围；预发布 SemVer 分支须显式验证，不能只凭“看起来相近”。

### Truthful 推广边界

可以说：

- “独立维护的非官方 DSH 插件；以下精确组合在某日通过列出的验收。”
- “已被社区 awesome 目录收录；目录/市场不是 DSH 官方认证。”
- “`latest` 与 alpha 各有独立安装命令和限制；失败时提供 Host 与插件的完整版本。”

不能说：

- “兼容 DSH 0.2.x / 所有新版”，除非声明中的每个版本都实际覆盖并有足够测试。
- “官方推荐、官方市场认证、经 DSH 安全审查”。
- “Web/Desktop 一键安装均可用”，除非两种实际 profile 路径都通过验收。
- “下载量就是用户数”，或把案例中的 star/download 同时出现写成增长因果。

版本例外只应是用户知情的故障排查手段，不应成为推广文案里的标准安装步骤，也不应引导用户批量绕过兼容检查。

## 四、同类与相邻项目案例（9 个）

### 口径

- 选择：会话/回退/记忆/图可视化等相邻插件，加两个发现基础设施项目；另保留一个 tarball-only 对照。不是随机样本，也不代表整个 DSH 生态。
- GitHub star 为 2026-12-02 查询快照；npm 下载为各官方 `last-week` API 返回的 **2026-11-25 至 2026-12-01** 七天总量。所有项目都在查询时有 awesome 条目，因此“awesome → dsh-market 数据源”是共同分发位置，不重复塞满表格。
- npm 官方说明下载是 tarball HTTP 200 计数，包含自动化构建、镜像和分析机器人，也受缓存影响，只能作为方向性热度指标，不等于安装成功或用户。[npm 下载口径](https://blog.npmjs.org/post/92574016600/numeric-precision-matters-how-npm-download-counts-work.html)

| 项目 | 可验证分发位置 | Stars | npm 近 7 天下载 | 当前 Host 声明/观察 |
| --- | --- | ---: | ---: | --- |
| [omdsh-dev/DSH-better-sidebar](https://github.com/omdsh-dev/DSH-better-sidebar) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/omdsh-dev__DSH-better-sidebar.yml)、npm `dsh-better-sidebar` | [5,409](https://api.github.com/repos/omdsh-dev/DSH-better-sidebar) | [65,793](https://api.npmjs.org/downloads/point/last-week/dsh-better-sidebar) | latest `engines.dsh >=0.2.2-rc.3 <0.3.0`；开放平台并有相邻 tab 生态，但本文不把共存当已验证。[manifest](https://registry.npmjs.org/dsh-better-sidebar/latest) |
| [dsh-market/dsh-market](https://github.com/dsh-market/dsh-market) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/dsh-market__dsh-market.yml)、npm `dshmarket`、Web/Desktop 插件入口 | [14,015](https://api.github.com/repos/dsh-market/dsh-market) | [215,873](https://api.npmjs.org/downloads/point/last-week/dshmarket) | 分发基础设施，不是 Research Graph 的可比功能竞品；其分发位置还包含桌面客户端预置/推荐，与本产品不同，不能拿来推算本插件上限。[manifest](https://registry.npmjs.org/dshmarket/latest) |
| [SiriLee/dsh-rewind](https://github.com/SiriLee/dsh-rewind) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/SiriLee__dsh-rewind.yml)、npm `dsh-rewind-plugin`、[Show Your Plugins #4592](https://github.com/deepseek-ai/deepseek-harness/discussions/4592) | [320](https://api.github.com/repos/SiriLee/dsh-rewind) | [13,564](https://api.npmjs.org/downloads/point/last-week/dsh-rewind-plugin) | latest 同时声明 `engines.dsh` 与多 peers，范围从 `0.2.2-rc.1` 起；与本产品同属会话工作流，可观察但不能归因增长。[manifest](https://registry.npmjs.org/dsh-rewind-plugin/latest) |
| [AskTheWay/dsh-auto-memory](https://github.com/AskTheWay/dsh-auto-memory) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/AskTheWay__dsh-auto-memory.yml)、npm `dsh-auto-memory`、[Show Your Plugins #7790](https://github.com/deepseek-ai/deepseek-harness/discussions/7790) | [143](https://api.github.com/repos/AskTheWay/dsh-auto-memory) | [8,045](https://api.npmjs.org/downloads/point/last-week/dsh-auto-memory) | latest 无 `engines.dsh`，多个 peers 为 `>=0.1.5-rc.2 <0.3.0`；与 Knowledge Cards 的“跨会话保留”相邻，但机制不同。[manifest](https://registry.npmjs.org/dsh-auto-memory/latest) |
| [PerryLink/dsh-memento](https://github.com/PerryLink/dsh-memento) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/PerryLink__dsh-memento.yml)、npm `dsh-memento` | [147](https://api.github.com/repos/PerryLink/dsh-memento) | [1,543](https://api.npmjs.org/downloads/point/last-week/dsh-memento) | latest `engines.dsh >=0.2.0-0 <0.4.0-0`，peers 有显式预发布分支；宽声明是该项目的事实，不是本产品应照搬的证据。[manifest](https://registry.npmjs.org/dsh-memento/latest) |
| [PerryLink/dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/PerryLink__dsh-checkpoint-rewind.yml)、npm `dsh-checkpoint-rewind`、[Show Your Plugins #10315](https://github.com/deepseek-ai/deepseek-harness/discussions/10315) | [35](https://api.github.com/repos/PerryLink/dsh-checkpoint-rewind) | [976](https://api.npmjs.org/downloads/point/last-week/dsh-checkpoint-rewind) | latest 用显式预发布范围覆盖 0.2.1–0.2.3 线；展示、下载和范围并存仍不证明某一项造成另一项。[manifest](https://registry.npmjs.org/dsh-checkpoint-rewind/latest) |
| [awesome-dsh-plugin/dsh-find-plugin](https://github.com/awesome-dsh-plugin/dsh-find-plugin) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/awesome-dsh-plugin__dsh-find-plugin.yml)、npm `dsh-find-plugin` | [244](https://api.github.com/repos/awesome-dsh-plugin/dsh-find-plugin) | [1,262](https://api.npmjs.org/downloads/point/last-week/dsh-find-plugin) | latest peer 分支只明确列至 0.1.7 线；说明下载快照本身不能证明当前 Host 可安装或活跃使用。[manifest](https://registry.npmjs.org/dsh-find-plugin/latest) |
| [KevinZhangNothing/dsh-task-graph](https://github.com/KevinZhangNothing/dsh-task-graph) | [awesome](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/KevinZhangNothing__dsh-task-graph.yml)、npm `dsh-task-graph` | [2](https://api.github.com/repos/KevinZhangNothing/dsh-task-graph) | [167](https://api.npmjs.org/downloads/point/last-week/dsh-task-graph) | 图可视化相邻案例；npm 顶层没有 `engines.dsh` 或 DSH peers，源码把兼容字段放在非官方准入字段 `dsh.engines.dsh`，不能当作官方 Host 检查。[npm manifest](https://registry.npmjs.org/dsh-task-graph/latest)；[源码 manifest](https://github.com/KevinZhangNothing/dsh-task-graph/blob/master/package.json) |
| [2002XiaoYu/dsh-session-diff](https://github.com/2002XiaoYu/dsh-session-diff) | [awesome 条目指向固定 GitHub Release `.tgz`](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/2002XiaoYu__dsh-session-diff.yml)；未发同名 npm 包 | [1](https://api.github.com/repos/2002XiaoYu/dsh-session-diff) | [N/A：API 404](https://api.npmjs.org/downloads/point/last-week/dsh-session-diff) | tarball-only 是官方目录支持的分发形态，但没有 npm 下载展示/排序，也没有顶层 DSH 兼容声明；适合作为“收录不等于 npm 数据”的对照。[manifest](https://github.com/2002XiaoYu/dsh-session-diff/blob/main/package.json) |

### 从案例能推出什么、不能推出什么

**可作出的有限推断：**

- awesome、npm、GitHub Release tarball 是真实存在且规则公开的互补分发面；预构建 npm 是 DSH 官方教程推荐的低摩擦路径之一。
- Host 兼容声明、目录展示、npm 标签和实际安装结果需要分别验收。`dsh-find-plugin` 与 `dsh-task-graph` 说明“有下载/已收录”并不自动证明当前 Host 兼容。
- `dsh-market` 和 Better Sidebar 还承担平台/集成入口角色；对 Research Graph 更有用的是进入其真实用户工作流并验证共存，而不是把它们的总量当直接目标。

**不能作出的结论：**

- 不能说 awesome 收录、Discussion 发帖、宽 peer、截图、star 数或 npm 标签中的任何一个“带来”了表中的下载。
- 不能用这些不同功能、不同年龄、不同预置位置的项目计算本产品的渠道转化率或预测 90 天下载。
- 不能通过重复发包、互 star、互投、买量式机器人下载来追求指标；这些行为既污染判断，也违反本研究的推广边界。

## 五、执行验收与反指标

每次外部推广前，先完成以下可复核清单；这些清单不是本次调研已经完成的验证：

1. **版本与产物**：npm registry 的目标版本、dist-tag、tarball、manifest peers 一致；对外命令固定版本，不用“最新版”代替版本号。
2. **真实 Host**：匹配 DSH 的干净 Web profile 从安装、启动到核心工作流通过；Desktop 使用实际 Desktop 管理入口，不能把装进 `profiles/web` 当作 Desktop 成功。
3. **目录两个视图**：分别检查 `plugins.json` 和 format-1 `index.json` 的版本、Host 范围、安装目标、描述和截图；记录查询日期或固定包版本。
4. **内容真实性**：功能描述能链接到当前代码/指南；独立维护身份、模型调用边界和已知限制不弱化。
5. **反馈质量**：按 Host 频道记录可复现问题、成功安装反馈和具体功能建议；不把一般点赞当安装成功。

持续反指标：

- 同一版本在 README、Discussion、npm、awesome、market、Discover 中出现两种以上互斥安装命令。
- 发布后目录长期只显示另一 Host 频道的版本，或 `engines` 丢失导致实际安装才拒绝。
- 因版本兼容产生的支持问题增速超过有效功能反馈；维护者持续为未测试 Host 提供例外绕过。
- 帖子数量增加但重复、无实质更新，具体用户反馈没有增加。
- npm 下载上升集中在发布镜像/自动化时段，却没有对应的版本分布、真实安装反馈或使用证据；此时只能承认“下载计数变化”，不能称用户增长。
- 为追求 star/download 而刷量、互投、批量私信、陌生社区复制粘贴或无意义顶帖：均应停止，而不是作为增长实验。

## 六、无法验证与后续取证缺口

- **没有运行真实 dsh-market UI 或 DSH Discover 安装。** 本研究核实了静态目录产物和官方机制，但没有声称 Web/Desktop 的实际卡片、过滤、点击安装已经端到端通过。
- **不知道目录展示的转化。** 没有曝光、卡片点击、安装成功、卸载或留存数据，无法计算 awesome/dsh-market/Discover 的转化率。
- **没有渠道因果数据。** 案例只观察到当前分发位置、star 和下载快照，没有其历史活动与逐日指标的准实验数据。
- **Product Hunt 只有规则，没有 DSH 受众证据。** HN、Reddit 和中文技术社区也未完成具体站点/版块的官方规则与相关受众核实，因此不给出发布收益结论。
- **官方 Discord 的具体频道和自发推广规则未核实。** 只确认 DSH 官方 README 给出社区入口。
- **awesome 的 format-1 转换为何只保留单版本、`engines` 为何为空，本轮未审完其生成器源码。** 已确认产物事实，原因仍是未知；应通过官方生成器对照和聚焦 Issue 取证，而不是猜测维护者意图。
- **目录更新 SLA 未实测。** dsh-market README 的“usually within a day”是项目自己的说明，不是本次对发布时间的独立测量。

**2026-12-06 补充取证（官方生成器对照已完成）**

- 用 DSH `dsh-v0.2.3-alpha.4` 自带的 `@deepseek-ai/dsh-plugin-market-generator` 对 `@benz-ai-x/dsh-research-graph` 实跑一次，输入只有本包，输出 1 个插件、0 个失败来源。生成器列出 **40 个版本**，含当天发布的 `0.2.3-alpha.4`；每个版本的 `engines.dsh` 都由精确 DSH peer 推导，例如 `0.2.3-alpha.4` → `0.2.3-alpha.4`、`0.2.2-rc.3.5` → `0.2.2-rc.3`。
- 因此“没有 `engines.dsh` 声明”不会让官方工具把本包当成不支持任何版本，也不需要为它单独发版；上一条缺口里“`engines` 为何为空”只适用于 awesome 的转换产物。
- 同日复核两份 format-1 产物：awesome 根索引（`dshmarket.com/index.json`，与 npm `dsh-plugin-catalog` 同一份）7739 个条目、dshopen.org 1590 个条目，**每个条目都恰好一个版本**；本包条目仍是 `0.2.2-rc.5`、`engines` 为空。单版本是这两处转换对所有包的一致行为，不是本包特有。原因见下一条追加。
- **2026-12-06 追加（awesome 侧根因与请求状态）**：单版本的原因在 awesome 仓库自己的脚本——`scripts/probe-npm.mjs` 只把 `dist-tags.latest` 记进 `data/npm-map.json`，`scripts/lib/market-index.mjs` 再据此为每个条目写出一个单元素的 `versions` 数组；format 1 本身支持多版本。聚焦请求并非待定：2026-12-02 已提交 awesome-dsh-plugin [#20656](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/issues/20656)（多版本模型）与 [PR #20655](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20655)（缺 `engines.dsh` 时从 DSH peer 推导 Host 范围）。维护者 `fkysly` 当日确认定位，并说明这涉及探测配额、缓存体积与索引产物形态，要等仓库所有者拍板；PR 已初审并挂 `held: maintainer`。2026-12-06 复测根索引为 7751 个条目、仍全部只有一个版本（6.34 MB，平均每个版本条目约 103 字节），本包 `next` 已前移而索引仍是 `0.2.2-rc.5`、`engines` 为空；这些数据已作为所有者决策的体量参考补在 #20656 下。

## 七、本产品真实基线与增长缺口

以下数据由主代理在 2026-12-02 独立查询。GitHub Traffic 只覆盖最近 14 天；npm 下载不是独立用户或安装成功数。本产品的固定历史下载区间来自 [npm range API](https://api.npmjs.org/downloads/range/2026-10-03:2026-12-01/@benz-ai-x/dsh-research-graph)，发布时间来自 [registry metadata](https://registry.npmjs.org/@benz-ai-x%2Fdsh-research-graph)。

### 1. GitHub：目标需要新增 91 stars，当前合格触达很小

| 指标 | 查询结果 | 含义 |
| --- | ---: | --- |
| Stars | **9**，其中维护者本人 1 个 | 到 100 需要新增 **91**；不能购买或交换 |
| Forks / Subscribers | **0 / 0** | 尚未形成可见的贡献者和关注者社区 |
| 2026-11-18 至 12-01 页面访问 | **143 views / 38 unique visitors** | 约 **2.7 位独立访客/天**，不是足够支撑目标的顶层流量 |
| 同期已报告引荐 | GitHub 16 views；Google 2；Bing 1；其他 1 | 外部内容引荐很少；直接访问和未列出来源不能被当作零 |
| 社区健康度 | **42%**，官方检查仅识别 README 与 LICENSE | 贡献者入口可补强，但这不是直接增长渠道 |

来源：[仓库 API](https://api.github.com/repos/benz-ai-x/dsh-research-graph)、[stargazers API](https://api.github.com/repos/benz-ai-x/dsh-research-graph/stargazers)、[Traffic views](https://api.github.com/repos/benz-ai-x/dsh-research-graph/traffic/views)、[referrers](https://api.github.com/repos/benz-ai-x/dsh-research-graph/traffic/popular/referrers)、[community profile](https://api.github.com/repos/benz-ai-x/dsh-research-graph/community/profile)。Traffic API 需要仓库权限；clone 数可能含自动化，不计作用户。

### 2. npm：有增长，但发版活动贡献显著

统计只包含当前包 `@benz-ai-x/dsh-research-graph`；旧改名包和无 scope 同名包均不混入目标。

| 完整 30 天区间 | 总下载 | 日均 | 发版日均值 | 非发版日均值 | 非发版日中位数 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2026-10-03 至 11-01 | **2,250** | **75.00** | 200.50（8 天） | **29.36** | 28.0 |
| 2026-11-02 至 12-01 | **3,905** | **130.17** | 258.40（10 天） | **66.05** | 57.5 |

补充事实：

- 最近七天（11-25 至 12-01）为 **856 次**，与本文案例表使用同一时间段。[当前包 last-week API](https://api.npmjs.org/downloads/point/last-week/@benz-ai-x/dsh-research-graph)
- 最近完整 30 天中，10 个发版日贡献 **2,584 次，约 66%** 下载。它说明发版/升级活动与下载高度相关，但不能在没有安装日志时把全部峰值归为 CI，也不能把全部下载称为自然新增。
- 积极信号是非发版日均值从 **29.36 → 66.05，约 2.25 倍**；总日均从 **75 → 130.17，约 1.74 倍**。产品不是完全没有增长，而是基数仍小。
- 目标若定义为**滚动 30 天日均 1,000**，需要每月 **30,000 次**，相对当前 3,905 增加 **26,095 次、达到 7.68 倍**；按周比较则是 **856 → 7,000，达到 8.18 倍**。若只看非发版基线，66 → 1,000 约为 **15.1 倍**。

### 3. 当前转化断点

1. **旧版信息仍在高意图入口。** #6670 当前仍写 alpha.2 命令，查询时为 0 评论、0 点赞；#5029 又是更早入口。[#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670)
2. **定位没有完全统一。** README 已转向“找回—分支—汇聚”，GitHub About 与 `package.json` description 仍更偏“研究知识”，推广点击后的第一信息不一致。[仓库 API](https://api.github.com/repos/benz-ai-x/dsh-research-graph)、[package.json](https://github.com/benz-ai-x/dsh-research-graph/blob/main/package.json)
3. **安装后的回流路径弱。** 产品源码中的项目外链主要用于搜索启用文档，没有常规“项目主页 / 反馈 / Star”入口。[当前 locales 来源](https://github.com/benz-ai-x/dsh-research-graph/blob/main/src/client/locales.ts)
4. **展示素材能证明界面完整，但不能单独讲清任务价值。** 当前全界面截图信息密度较高；最近 Release 主要描述 React、类型和 Host 契约，适合技术验收，不是新用户演示故事。[Release API](https://api.github.com/repos/benz-ai-x/dsh-research-graph/releases)
5. **缺少公开外部用户证据。** 0 forks、0 subscribers、Discussion 无互动并不意味着没有用户，但意味着潜在用户看不到足够的同行使用证据。

## 八、目标可行性与量化情景

### 1. GitHub 100 stars：可作为 90 天主目标，但取决于合格访客与安装后转化

需要 91 个新 stars。以下只是**规划情景，不是行业转化率基准或结果保证**：

| 假设合格独立访客 → Star | 90 天需要的合格独立访客 | 平均每天 |
| ---: | ---: | ---: |
| 5% | **1,820** | **20.2** |
| 10% | **910** | **10.1** |
| 20% | **455** | **5.1** |

当前流量若不变，90 天约只有 244 位独立访客。以 10% 情景计算，需要约 910 位，即当前自然趋势的 **3.7 倍**。因此“多发低意向曝光”不够，必须同时提高 DSH 用户占比、安装成功率和获得价值后的回访/Star 路径。

### 2. npm 日均 1,000：生态中有量级先例，但应视为 90 天拉伸目标

- 目标 7,000/周低于案例 `dsh-auto-memory` 当前 8,045/周，说明该量级在 DSH 插件生态中并非不存在。
- 本产品当前 856/周，需要 8.18 倍；功能、年龄、Host 范围、受众和分发位置均不同，不能用案例直接预测。
- **100 stars 不会自动产生 1,000/天。** Stars 主要由社会证明与关注驱动；下载还受安装、升级、重装、镜像和自动化影响，两个目标必须分别设计漏斗。
- 建议成功口径：滚动 30 天总日均达到 1,000，同时单独公布非发版日均，避免一次发版或机器人峰值冒充持续增长。

## 九、推荐增长策略

### 1. 定位与目标用户

**首要受众：** 已经使用 DSH Web、积累较多 Sessions、需要并行比较方案或追溯结论来源的用户。其次是需要跨会话组织研究的技术用户和相邻插件维护者。泛 AI 聊天用户不是第一阶段目标。

建议统一首屏信息：

> 别再翻 AI 聊天记录：在一张图上找回、分支并汇聚 DSH 会话，把结论留成带来源的知识卡片。
>
> Stop scrolling AI history. Find, branch, and merge DSH Sessions on one canvas, then keep source-linked Knowledge Cards.

对外始终使用 **DSH Research Graph** 和完整 scoped npm 包名，避免宽泛的“Research Graph”与同名金融包造成搜索和安装歧义。

### 2. 推广前 P0：先修复承接能力

1. **双 Host 频道干净安装验收**：`latest` 与 alpha 各用匹配 Host 的干净 Web profile 验证精确命令；Desktop 只有在实际 Desktop 管理路径通过后才宣传。
2. **修复目录多版本呈现**：更新自己的 awesome YAML；分别检查 `plugins.json` 和 format-1 `index.json`。对 alpha.3 缺失、空 `engines` 用官方生成器对照后提交聚焦 Issue/PR，不放宽 peer 绕过。
3. **更新既有官方入口**：#6670 放双频道精确版本表、一个新演示、限制和验证日期；#5029 指向 #6670，不再发第三条相同介绍。
4. **统一元数据**：GitHub About、npm description、awesome 双语描述和 Release 首段使用同一任务定位；keywords 保持相关，不堆热词。
5. **制作一个 45–60 秒主演示**：按“找回一个旧讨论 → 从某轮分支 → 汇聚两个方向 → 保存带来源卡片”讲一个完整故事。保留全界面截图作为证据，另做局部放大和字幕，不要求观众阅读整屏小字。
6. **补齐回流入口**：在 Graph options/About 中提供非打断式“项目主页 / 反馈 / Star / Watch releases”，README 在安装和价值演示后放一次明确 CTA；不要弹窗阻断操作，也不添加 postinstall 营销脚本。
7. **建立每周基线表**：记录合格访客、来源、双频道安装反馈、`incompatible-version`、stars、总下载和非发版下载。没有埋点时以 GitHub/npm 现有数据和自愿反馈为主，不为了推广加入隐藏遥测。

### 3. 用真实用户证据替代功能清单

- 招募 **10–20 位匹配 Host 的 DSH 用户**做设计伙伴，目标不是求 Star，而是观察能否独立完成安装和第一个任务；至少沉淀 **5 个可公开的具体反馈/案例**。
- 首批内容只做三个故事：
  1. **找回：** 只记得讨论内容，不记得会话标题，如何回到准确轮次。
  2. **分支与汇聚：** 从技术讨论中的一个决策点并行比较方案，再汇聚成可追溯结论。
  3. **沉淀：** 用行程规划“一个景点一张卡”展示非编码工作流，但 CTA 仍指向匹配 DSH Host 的安装。
- 每个故事同时提供英文/中文、长文/短视频的适配版本，不跨社区机械复制同一文案。
- 技术兼容 Release 继续保留；对外另做**月度用户价值摘要**，不把每次适配发包都当成推广事件。
- 后续补 `CONTRIBUTING.md`、真实 good-first issues 和用户路线图，以促进贡献与留存；不能为了社区健康分制造空 Issue。

### 4. 渠道顺序

| 顺序 | 投入方向 | 原因 |
| --- | --- | --- |
| P0 | 精确安装、awesome/dsh-market 产物、#6670、npm/GitHub 自有页 | 已经存在高意图入口，先消除错版和断点 |
| P1 | 真实试用、演示视频、三个任务案例、用户反馈 | 解决“看过但不知道为什么装”的信任问题 |
| P2 | 相邻 rewind/memory/sidebar 插件共存验证与自愿互链、官方 Discord 合规分享、贡献者计划 | 触达相关工作流，增加回访与推荐 |
| P3 | Product Hunt、HN、Reddit、泛中文技术社区 | 只有在案例与承接成熟后做一次实验；当前没有足够 DSH 受众证据 |

不建议第一阶段投付费广告。先用少量生态内实验测出哪种消息能带来成功安装；付费放大一个尚未验证的漏斗，只会放大无关访问和兼容问题。

## 十、90 天执行计划与检查点

下表数字是**管理目标和实验阈值，不是预测或承诺**。访客均为从 Day 1 起累计的合格独立访客；npm 为滚动 30 天平均。

| 阶段 | 主要动作 | 退出条件 / 目标检查点 |
| --- | --- | --- |
| Day 1–7 | 双频道安装验收；更新元数据、awesome、#6670/#5029；检查两个目录 JSON；建立基线表 | 两条 Web 安装路径通过；对外无互斥命令；已知目录问题有复现与负责人 |
| Day 8–21 | 完成主视频与局部截图；补产品内回流入口；招募并观察设计伙伴；修复前两大激活阻碍 | 至少 10 位外部用户完成真实试用、5 份具体反馈；主素材上线；前两大问题有关闭证据 |
| Day 22–30 | 发布“找回”和“分支与汇聚”双语案例；目录修复落地；做一次用户价值摘要 | **检查点：**累计约 300 合格访客、总 stars 约 30、npm 日均 200–250；未达则复盘消息和承接，不扩大投放 |
| Day 31–60 | 发布第三个案例；完成 2 个相邻插件共存/互链实验；在核实规则的垂直社区做少量定制分享；补贡献者入口 | **检查点：**累计约 650 合格访客、总 stars 约 60、npm 日均 400–600；总下载与非发版下载同时增长 |
| Day 61–90 | 把投入集中到反馈最好的两个渠道；发布真实用户案例；仅在激活稳定时做一次泛平台实验 | **拉伸检查点：**累计 1,000–1,200 合格访客、总 stars 100、npm 滚动日均 1,000；未达目标也保留真实数据和渠道结论 |

检查点的访客/Star 关系大致对应 7%–9% 的规划转化，不是外部基准。实际转化率形成后，应按第八节情景重新计算所需流量。

### 停止与纠偏规则

- Day 21 仍有大量版本不匹配或用户无法完成首个任务：暂停广泛发布，先修安装和首次使用。
- Day 30 合格访客不足 150 或没有外部有效反馈：更换受众/故事，不增加发帖频率。
- Day 60 总下载上涨但非发版日均、有效反馈或真实使用证据不增长：停止把下载当增长，检查自动化和一次性升级成分。
- 任一渠道带来大量无关访问、`incompatible-version`、垃圾评论或支持负担：停止该渠道，即使页面访问增加。
- 不购买 stars/upvotes、不互刷、不批量私信、不重复顶帖、不用额外 CI 或机器人制造 npm 下载。

## 十一、每周增长看板

| 漏斗阶段 | 每周记录 | 判断重点 |
| --- | --- | --- |
| Reach | GitHub unique visitors、top referrers、各渠道发布日期 | 是否触达匹配 DSH 用户，而非只看 impressions |
| Activation | 双频道试用人数、成功安装/首个任务反馈、耗时、失败版本 | 精确钉版与索引配置是否阻断价值 |
| Value | 完成找回/分支/汇聚/留卡的人数与具体案例 | 用户是否得到可复述的结果 |
| Advocacy | 新增 stars、Watch releases、反馈、案例、贡献者 | 获得价值后是否有低摩擦回流路径 |
| npm | 7/30 天总下载、非发版日均、发版日占比 | 是持续采用还是一次性/自动化峰值 |
| 反指标 | 不兼容报告、无关流量、重复支持问题、垃圾互动 | 增长是否伤害用户与维护者 |

不新增隐藏遥测。需要更细转化时，先通过自愿试用访谈、渠道独立落地页和明确告知的隐私友好统计补足；npm 下载与 GitHub stars 永远只作方向性指标。

## 十二、执行入口

首轮三阶段动作、公开基线、渠道状态和后续复核日期见[每周增长看板](../reviews/promotion-weekly-dashboard.md)。本报告保留调研时的市场证据与实验阈值，不用后续发版峰值回填历史结论。

