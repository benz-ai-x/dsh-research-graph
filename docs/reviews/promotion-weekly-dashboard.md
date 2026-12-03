# Research Graph 每周增长看板

基线采集：2026-12-03 07:44（Asia/Shanghai）。下次复核：2026-12-10。

本文记录可复核的公开指标与渠道状态，不是增长承诺。目标是 90 天内争取 GitHub **100 stars**、npm 滚动 30 天日均 **1,000 下载**；当前尚未达到。npm 下载不能区分真实安装、升级、镜像与自动化，GitHub 访客也不能直接视为合格 DSH 用户。

## 基线

| 指标 | 当前实测 | 口径 |
| --- | ---: | --- |
| GitHub stars | **9 / 100** | 仓库公开计数 |
| Watch releases | **0** | GitHub `subscribers_count` |
| GitHub 访客 | **38 unique / 143 views** | 截至 2026-12-01 的最近 14 天，未识别其中多少是合格 DSH 用户 |
| npm 最近完整 7 天 | **856，日均 122.3** | 2026-11-25 至 2026-12-01 |
| npm 最近完整 30 天 | **3,905，日均 130.2** | 2026-11-02 至 2026-12-01 |
| 30 天非发版日均 | **66** | 20 个非发版日共 1,321；10 个发版日共 2,584，占总量 **66.2%** |
| 7 天非发版日均 | **110** | 6 个非发版日共 660；2026-11-30 发版日 196，占周总量 **22.9%** |
| 外部试用反馈 | **0** | 本地验收不计外部用户；招募 Issue #116 暂无反馈 |
| 公开成功案例 | **0** | 演示素材不冒名用户案例 |
| 合格 DSH 访客 / 渠道安装转化 | **暂无数据** | 不新增隐藏遥测；先通过自愿反馈和渠道复核补足 |

发版日按 GitHub Release `published_at` 的 UTC 日期归类，同一天多个 Release 只计一个发版日。最近 30 天覆盖 13 个 Release、10 个发版日。非发版日不是“纯新用户”，只是比总下载更保守的观察口径。

## 渠道执行台账

| 渠道 | 当前状态 | 下一步 / 退出条件 |
| --- | --- | --- |
| 产品承接 | PR #117 已合并；页头项目、反馈、Star、Watch releases 入口已验收；合并后 main CI 通过 | 观察真实首次使用问题，不增加阻断式弹窗或隐藏遥测 |
| npm / GitHub Release | `.1` 已发布到 npm `next`；PR #118 与合并后 main CI 通过；官方 npm 字节、SLSA、19 次固定模型冒烟及四个 Release 资产回读通过 | `latest` 保持 `0.2.2-rc.5`；持续观察非发版日均与真实安装反馈 |
| DSH 官方 Discussion | [#6670](https://github.com/deepseek-ai/deepseek-harness/discussions/6670) 已更新真实演示、双频道安装和试用入口；[#5029](https://github.com/deepseek-ai/deepseek-harness/discussions/5029) 已添加指向 #6670 的说明 | 跟踪回复，不另开重复介绍帖，不重复顶帖 |
| awesome 描述与图标 | PR [awesome-dsh-plugin/awesome-dsh-plugin#20652](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20652) 开放；icon 使用 `main` 固定路径，生成器通过 | 等维护者审核；开放不等于已收录更新 |
| awesome Host range | PR [awesome-dsh-plugin/awesome-dsh-plugin#20655](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20655) 开放；98/98 测试通过 | 等维护者审核，不放宽插件自身 peer |
| 双频道目录索引 | Issue [awesome-dsh-plugin/awesome-dsh-plugin#20656](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/issues/20656) 开放；维护者确认 latest-only 限制 | 等仓库所有者决定目录架构；不声称 Discover 双频道已可用 |
| rewind / auto-memory | 安装、启动、关闭级共存通过；互链询问分别开放于 [SiriLee/dsh-rewind#110](https://github.com/SiriLee/dsh-rewind/issues/110)、[AskTheWay/dsh-auto-memory#25](https://github.com/AskTheWay/dsh-auto-memory/issues/25) | 等自愿回复；不声称全工作流兼容或已经互链 |
| 真实试用 | [#116](https://github.com/benz-ai-x/dsh-research-graph/issues/116) 已创建并置顶；访谈指南与反馈模板已准备 | 收集匹配 Host 的安装、首任务与失败证据；目前 0 份外部反馈 |

## 每周复核方法

1. 在同一时间记录 stars、Watch releases、GitHub traffic views/referrers；traffic 只有最近 14 天，不能当作全历史来源归因。
2. 用 npm 官方 API 获取最近完整 7 天、30 天与逐日下载；排除尚未结束的当天，保留原始区间。
3. 从 GitHub Releases 的 `published_at` 计算发版日，分别记录总量、非发版日均和发版日占比，不用一次发版峰值替代持续采用。
4. 汇总两个 Host 频道的自愿安装反馈、首任务完成情况、`incompatible-version` 和重复支持问题；本地测试不计用户数。
5. 检查每个外链是草稿、开放、合并还是已产生可验证反馈，状态不得提前升级。
6. 若总下载增长但非发版日均、有效反馈和实际工作流没有增长，停止把下载当增长，先排查一次性升级与自动化成分。

可复核来源：

- [仓库](https://github.com/benz-ai-x/dsh-research-graph)与 `gh api repos/benz-ai-x/dsh-research-graph/traffic/views`
- `gh api repos/benz-ai-x/dsh-research-graph/traffic/popular/referrers`
- [npm 最近 7 天](https://api.npmjs.org/downloads/point/last-week/@benz-ai-x/dsh-research-graph)
- [npm 最近 30 天](https://api.npmjs.org/downloads/point/last-month/@benz-ai-x/dsh-research-graph)
- [npm 基线逐日数据](https://api.npmjs.org/downloads/range/2026-11-02:2026-12-01/@benz-ai-x/dsh-research-graph)
- `gh api repos/benz-ai-x/dsh-research-graph/releases?per_page=100`
- [完整调研与 90 天实验阈值](../research/promotion-growth-2026-12-02.md)

不购买或互刷 stars，不批量私信，不重复顶帖，不通过 CI 或机器人制造下载。未获得真实证据前，不写“已增长”“已转化”“已被官方认证”或“目标已达成”。
