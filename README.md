# Personal Intel Station · GitHub Radar

中文开源项目雷达。默认打开芯片实验室，按 CPU、NPU、AI for Chip 和 EDA 分组，每组提供可点击的学习路线。支持按项目名、语言、简介搜索。点击项目名称查看 Star 曲线和版本链接。

## 启动

在仓库根目录运行 `python3 -m http.server 8000 --directory docs`，浏览器打开 http://localhost:8000 。静态页面无需安装依赖。

## 数据与更新

- 运行 `python3 radar.py` 刷新数据。完整更新需要 GitHub API 额度，建议通过 Actions 运行。脚本从环境变量 GH_TOKEN 读取凭据，请勿提交密钥。
- 编辑 radar.py 的 groups 和 queries 可调整固定跟踪名单和搜索条件。每组补充近期推送且累计 Star 较多的搜索结果，按仓库去重。搜索匹配可能包含外围工具。榜单只覆盖本站样本，和 GitHub Trending 统计口径不同。
- 每天保存一个 UTC 快照，保留最近 90 天及基准日。日、周、月分别对比 1、7、30 天前的快照。缺失显示 —。项目行日期为最近推送日，版本动态显示最近收录的 Release 发布日，含预发布。
- 我的收藏由浏览器打开时请求 xie3211 的公开 Star。没有登录功能，任何访客看到的都是该账号的公开收藏。未授权请求会受 GitHub 限流。修改 docs/app.js 中的账号即可换源。
- 初次发布时，在 Settings → Pages → Build and deployment → Source 选择 GitHub Actions，再从 Actions → Radar → Run workflow 手动运行。计划时间为北京时间每天 08:17，可能延迟。工作流需要允许写入 main 和部署 Pages。公开仓库长期没有活动时定时任务可能暂停。
- GitHub Pages 会公开展示页面和快照。请勿加入私有数据。没有使用付费模型或外部分析服务。

即使尚未开启 Pages，也可以打开 Actions → Radar，选择成功的运行记录，在 Artifacts 下载 Personal-Intel-Station，解压后打开 index.html。每次构建保留 7 天。
