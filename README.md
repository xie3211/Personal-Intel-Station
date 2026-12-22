# Personal Intel Station · GitHub Radar

中文开源项目雷达。默认打开芯片实验室，按 CPU、NPU、AI for Chip 和 EDA 分组，每组提供可点击的学习路线。支持按项目名、语言、简介搜索。点击项目名称查看 Star 曲线和版本链接。

## 启动

在仓库根目录运行 `python3 -m http.server 8000 --directory docs`，浏览器打开 http://localhost:8000 。静态页面无需安装依赖。

## 数据与更新

- GitHub Actions 每天自动刷新，无需个人运行。仅本地调试时执行 `python3 radar.py`。脚本从环境变量 GH_TOKEN 读取凭据，请勿提交密钥。
- 编辑 radar.py 的 groups 和 queries 可调整固定跟踪名单和搜索条件。每组补充近期推送且累计 Star 较多的搜索结果，按仓库去重。搜索匹配可能包含外围工具。榜单只覆盖本站样本，和 GitHub Trending 统计口径不同。
- 每天保存一个 UTC 快照，保留最近 90 天及基准日。日、周、月分别对比 1、7、30 天前的快照。缺失显示 —。项目行日期为最近推送日，版本动态显示最近收录的 Release 发布日，含预发布。
- 我的收藏由浏览器打开时请求 xie3211 的公开 Star。没有登录功能，任何访客看到的都是该账号的公开收藏。未授权请求会受 GitHub 限流。修改 docs/app.js 中的账号即可换源。
- 初次发布时，在 Settings → Pages → Build and deployment → Source 选择 GitHub Actions，再从 Actions → Radar → Run workflow 手动运行。计划时间为北京时间每天 08:17，可能延迟。工作流需要允许写入 main 和部署 Pages。公开仓库长期没有活动时定时任务可能暂停。
- GitHub Pages 会公开展示页面和快照。请勿加入私有数据。没有使用付费模型或外部分析服务。

即使尚未开启 Pages，也可以打开 Actions → Radar，选择成功的运行记录，在 Artifacts 下载 Personal-Intel-Station，解压后打开 index.html。每次构建保留 7 天。

## 榜单与分类

在[网站](https://xie3211.github.io/Personal-Intel-Station/)选择「热门项目」或「芯片实验室」，从项目数右侧的菜单切换榜单。统计限本站样本，不代表全站排名。

- 昨日新增按上一个 UTC 自然日创建的仓库筛选。新兴潜力按最近 90 天创建、20–999 Star、未归档筛选，取累计 Star 除以含创建日在内的天数排序。
- 日、周、月增长分别使用 1、7、30 天前的基数。增长率为净增量除以基数。基数为零时只参与净增量排序。缺少任一端快照时不参与对应榜单。
- 最近发布包含预发布。至少 365 天未推送的仓库会单独标记，归档状态另列。
- CPU、NPU、AI for Chip、SoC 支持二级筛选。另设 EDA、FPGA、GPU、Chiplet、硬件验证和体系结构模拟器。分类来自人工名单及关键词匹配，可能交叉或误分。
- 每天最多更新 420 个仓库，优先固定名单与当前搜索结果，以控制请求量。
