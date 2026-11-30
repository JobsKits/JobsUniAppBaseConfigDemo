# uni-app App 骨架资产盘点

2026-11-28 以 [Swift UIKit App 骨架功能盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/项目相关报告.md/App骨架功能盘点.md>)及 [RN 对齐结构](<../../JobsBaseConfig@JobsRNBaseConfigDemo/项目相关报告/RN App 骨架资产盘点.md>)为基准。全量状态见 [路由对照表](./uni-app%20路由对照表.md)。

## 一、App 入口与行为

| 资产 | 当前行为、默认值和生命周期 | 实现与差异 |
| --- | --- | --- |
| 安装 | `npm ci` 安装五个本地私有工作区并自动运行 `postinstall`。缺少启动资源、解析到工作区之外或版本不一致时失败 | [package.json](../package.json)、[postinstall](../Tools/Postinstall/postinstall.mjs) |
| 启动与开屏 | 默认开启本地图片开屏，自动退出或点按跳过。开屏显隐在设置中保存 | [首页](../src/pages/home/index.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。Swift 的多种开屏素材策略未全部移植 |
| 首页目录 | 默认展开首组。点按展开，长按进入分组排序或置顶菜单。蓝圈随顺序重排。置顶、排序及最近浏览保存在设备 | [首页](../src/pages/home/index.vue)、[目录](../JobsByUniPackages/JobsUniCatalog/src/catalog.ts)。排序入口使用上移、下移和完成 |
| 搜索 | 支持标题、组名、Swift 控制器 ID 与关键词。搜索结果按首页目录行显示标题与图标，并高亮匹配文字。空查询显示历史，可逐条图标删除。清空先确认，左为清空、右为取消 | [搜索](../src/pages/search/index.vue)。历史和最近使用由本地存储保留。当前改动通过类型检查、3 项目录用例和 H5 生产构建 |
| 侧栏与时钟 | 左上和首页左缘打开侧栏。支持内容跟随或固定。首页显示实时本地时间，世界时钟和 12／24 小时制从时间入口进入 | [首页](../src/pages/home/index.vue)、[侧栏](../src/pages/drawer/index.vue)。Swift 调试悬浮入口和部分时钟手势待移植 |
| 主题和语言 | 默认跟随系统。设置主题行直接循环三态，快捷菜单可选单态。支持简繁藏英日法西德俄韩及 Tagalog。偏好立即保存，进程重启恢复 | [设置](../src/pages/settings/index.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。部分 Demo 仍使用简体中文文案 |
| 路由与子页 | 同 Swift 登记 18 组、143 个一级项、25 个二级项。已接入 116 个可操作页面和 6 个子目录，2 个部分实现，44 个待移植 | [页面分发](../src/pages/demo/index.vue)、[演示包](../JobsByUniPackages/JobsUniDemos/DemoScreen.vue) |

## 二、功能与平台差异

- 计时页支持正计时开始、暂停、续接、重置和可配置倒计时，倒计时运行期间禁用重复触发。滚轮、手写、手势、刷新、表格、浮层和富文本使用 uni-app 跨端控件及适配实现。对象类型与绘制、精确动效仍有差异。 [演示注册](../JobsByUniPackages/JobsUniDemos/src/index.ts)
- 任务中枢支持心跳、有限批次和日志，离开页面时清理调度器。多行计时以独立截止时间更新，轮盘显示当前结果，红包雨可点取并停止生成。状态保留在当前页面。 [任务与计时](../JobsByUniPackages/JobsUniDemos/src/TimingGames.vue)
- 微应用在 H5 使用相互隔离的 iframe 和限定能力的消息协议。两套账号分别保存计数。mPaaS 使用本地演示账号和包目录，草稿按模块命名空间保存。PWA 在安全上下文中注册限于 Demo 目录的 Service Worker，并可检查、刷新和清理缓存。App 和微信端使用本地适配，浏览器宿主能力限 H5。 [容器演示](../JobsByUniPackages/JobsUniDemos/src/ContainerLab.vue)
- 富文本标题、方向转场、旋转、浮动点赞、可拖动球形与吸附使用 uni-app 状态、手势和 CSS。区号读取 Swift 同源字典。图形验证码、身份证格式与校验位、异步与二维码均在页内计算。 [控件演示](../JobsByUniPackages/JobsUniDemos/src/MoreControls.vue) · [校验与异步](../JobsByUniPackages/JobsUniDemos/src/UtilityExamples.vue) · [二维码与条形码](../JobsByUniPackages/JobsUniDemos/src/BarcodeDemo.vue)
- 五个数据库入口独立读写 uni 本地存储，包括新增、查询、更新和删除。Core Data、FMDB、Realm、WCDB 和 ObjectBox 的原生引擎及数据库路径能力尚待适配。 [本地 CRUD](../JobsByUniPackages/JobsUniDemos/src/StorageLab.vue)
- 网络页提供公开请求、文件操作、并发和本地 fixture。CONNECT、TRACE 尚待原生适配。微信请求需按运行环境配置域名，HTTPS 页面连接 WebSocket 时使用 WSS。 [网络 Demo](../JobsByUniPackages/JobsUniDemos/src/NetworkLab.vue)
- 资料、草稿、认证、消息、评论和朋友圈使用跨端表单和本地演示状态，认证数据限当前 Demo。本地影像、拍照和剪贴板受对应平台权限及 API 支持限制。 [业务 Demo](../JobsByUniPackages/JobsUniDemos/src/BusinessLab.vue) · [工具 Demo](../JobsByUniPackages/JobsUniDemos/src/ToolsLab.vue)
- 「下拉头像为轮播图」在导航栏下显示当前头像。点按打开相册与照相同组菜单，取消独立且红底白字。H5 和提供 `chooseMedia` 的平台可在相册选图片或视频。轮播复用 `swiper` 与 `video`，默认静音，右上可切换，加载和缓冲显示中央转圈。媒体仅存在于页面，关闭后释放浏览器选取的文件。[轮播](../JobsByUniPackages/JobsUniDemos/src/AvatarCarousel.vue) · [菜单包](../JobsByUniPackages/JobsUniMediaSourceSheet/README.md)
- 「消息」提供紧凑的一般站内信与进阶系统消息模态框。进阶弹窗可切换列表和网格，选择条目、左滑删除、长按置顶或删除。取消保留数据，删除需确认。普通与进阶样本均存在于当前 Demo，进阶操作由独立本地包管理。 [入口](../JobsByUniPackages/JobsUniDemos/src/SocialLab.vue) · [列表包](../JobsByUniPackages/JobsUniAdvancedList/README.md)

## 三、验证记录

| 范围 | 实际证据 |
| --- | --- |
| 安装与编译 | 从独立干净源码重跑 workflow 命令。`npm ci` 自动核验三个私有包和启动资源，`vue-tsc` 与三个目录用例通过。H5、微信小程序、App 资源均通过生产编译和输出校验。日志与产物位于本机 `build/CIRegression/` |
| H5 浏览器 | Chrome 移动视口验证开屏、目录、侧栏、主题三态与实时跟随系统、英文重启恢复、搜索和倒计时，遍历 169 条路由。另抽测本地数据库、草稿与头像恢复、认证与消息、网络取消、WebSocket、任务计时和工具页。日志位于 `build/h5-*-final.log`、`build/TimingQA/runtime-h5.log` 与 `build/network-tools-smoke.log` |
| 头像轮播 | 2026-11-29 类型检查及 H5、微信小程序和 App 资源生产编译通过。Chrome 390px 触控视口实测底部菜单、红底取消和下拉展开。微信与 App 真机相机、相册、声音和缓冲待验。 |
| 搜索历史 | Chrome 390px 触控视口实测图标删除、清空在左、取消在右，取消保留记录，确认后持久化空列表。 |
| 消息 | 类型检查、3 项目录测试及 H5、微信小程序、App 资源编译通过。H5 的 Chrome 390px 触控视口实测普通站内信、进阶弹窗、选中状态、左滑删除、长按置顶、删除确认与取消以及网格切换。 |
| 横向与竖向刷新 | `JobsSwiftRefresherDemoVC` 为唯一入口，目录与 RN 镜像一致。动画插件默认折叠，形变、双球与转圈应用到两个列表，重新加载和追加数据分别处理，随页面释放。类型检查、3 项目录测试、H5／微信小程序／App 资源构建通过，Chrome 390px H5 实测折叠、双球跨轴与独立追加。 |
| 微信与 App | 微信开发者工具及真机交互待验。App CLI 生成 HBuilderX／离线 SDK 使用的资源，原生 App 安装包及真机验证待补 |
| GitHub Actions | [父仓 workflow](../../.github/workflows/uni-app-demo-build.yml) 已配置，本机已做语义和语法校验，托管 runner 待验证 |
