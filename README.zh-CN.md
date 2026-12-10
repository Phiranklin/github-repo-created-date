# GitHub 仓库创建日期

[English](./README.md) | 简体中文

一个轻量的油猴脚本，在 GitHub 的仓库名旁显示该仓库的**创建日期**，让你一眼看出这个项目还在维护还是早已停更。

> GitHub 本身不显示仓库的创建时间。本脚本只从公开 REST API 读取这一个字段，再渲染到页面上。

<!-- 发布前请放一张你自己仓库页头的截图到 assets/preview.png -->
![效果预览](assets/preview.png)

## 功能

- 在仓库名旁显示创建日期（例如 `created at 2025-03-14`）。
- 找不到可见性标签时，退化为插入到仓库标题末尾。
- 支持公开仓库。私有仓库会显示 `created at unavailable`，因为 API 是匿名查询的，读不到私有仓库。
- 能在 GitHub 的前端导航（从仓库 A 切到仓库 B）下正常工作，不重复插入元素、不残留旧日期。
- 在非仓库页面完全不动作。

## 安装

1. 先安装一个油猴管理器：[Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 从下面两个渠道之一安装脚本。
3. 打开任意一个公开仓库页面，创建日期会出现在仓库名旁。

### 渠道 A —— Greasy Fork（推荐）

从 [Greasy Fork](https://greasyfork.org/zh-CN/scripts/610082-github-repository-creation-date) 安装。从该站安装的脚本由 Greasy Fork 自己负责更新。

### 渠道 B —— GitHub（源码直装）

打开 [`github-repo-created-date.user.js`](./github-repo-created-date.user.js)，让管理器提示安装。这样安装的脚本，更新走元数据块里声明的 `@updateURL`。

## 使用

无需任何配置。进入公开仓库首页，就能在页头读到创建日期。把鼠标悬停在日期上，可以看到 API 返回的完整 UTC 时间戳。

## 工作原理

1. `getRepositoryName()` 从 GitHub 自己的 `octolytics-dimension-repository_nwo` meta 标签读取 `owner/name`。读不到就什么都不做——非仓库页面正是这样被排除的。
2. 匿名请求 `GET https://api.github.com/repos/:owner/:name`，只用其中的 `created_at` 字段。
3. 结果注入成唯一的 `<span id="github-repo-created-at">`，并以 `dataset.repo` 做幂等守卫，所以反复渲染也不会堆出多个元素。
4. 用 `requestToken` 计数器丢弃“用户已经切到别处之后才返回”的响应。

没有构建步骤，没有打包器，没有 `dist/`。你安装的文件，就是你审查的文件。

## 限制

- **匿名 GitHub API 每小时每 IP 只允许 60 次请求。** v1.0.0 按既定决策不做缓存，所以密集浏览仓库页可能耗尽额度，此时标签显示 `created at unavailable`。
- 仓库名来自一个 GitHub 特定的 meta 标签。若 GitHub 删除或重命名它，脚本会静默不动作——这是有意的：脚本绝不能弄坏页面。
- 创建日期是一个“某一刻的事实”，永远不会变，所以缓存下来的值也不会过期。缓存是下一版最自然的功能。

## 发布流程（维护者用）

Greasy Fork 没有写操作 API。脚本列表靠**GitHub webhook** 触发更新——GF 收到推送通知后自己去拉新代码：

1. Greasy Fork → 你的用户页 → Webhook info（需登录）拿到 URL 和 secret。
2. GitHub 仓库 → Settings → Webhooks → Add webhook → 填入 URL 与 secret，
   内容类型选 `application/json`，事件勾选 **push** 和 **release**。
3. 改 `@version`、推送、打 tag —— GF 会自动取到新版本。

若未配置 webhook，列表只能手动更新：GF 脚本页 → "更新" → 粘贴新源码。

## 维护备忘

`octolytics-dimension-repository_nwo` 这个 meta 标签已于 2026-12-09 对真实仓库页重新核验过。GitHub 会在无通知的情况下改动页头结构；如果标签不再出现，第一排查对象就是这个选择器，以及 `getRepositoryTitle()` 里的 `h1` 选择器。

## 关键决策

| 问题 | 选择 | 理由 |
| --- | --- | --- |
| 许可证 | MIT | 最宽松；与元数据块的 `@license` 一致。 |
| 代码形态 | 单文件、无构建 | Greasy Fork 要求提交完整可审查的源码；引入打包器只增风险。 |
| 分发渠道 | Greasy Fork + GitHub 双轨 | Greasy Fork 负责被发现与安装，GitHub 负责源码与版本。 |
| 更新路径 | Greasy Fork 会为其安装者改写 `@updateURL`/`@downloadURL`；直装者走元数据地址 | 两个入口，各自一条更新链路。 |
| 分支模型 | trunk-based（`main` + tag） | 单人维护；Git Flow 是纯开销。 |
| 版本策略 | SemVer，从 1.0.0 起 | 用户脚本更新器只比较版本号大小。 |
| 匹配范围 | `https://github.com/*/*` + 运行时自检 | GitHub 没有可收窄的仓库 URL 前缀，`@match` 也无法表达排除。 |
| CI | ESLint + 推 tag 自动发布 + 版本/tag 一致性检查 | 成本低，防住最常见的一类静默发布事故。 |
| 缓存 | v1.0.0 之后再做 | 按明确决策，1.0.0 不做。 |

## 参与贡献

问题与 PR 请提交到
<https://github.com/Phiranklin/github-repo-created-date/issues>。

请附上你的浏览器、油猴管理器版本，以及带 `[GitHub Created Date]` 前缀的控制台输出。

## 许可证

[MIT](./LICENSE)