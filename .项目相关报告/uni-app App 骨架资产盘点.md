# uni-app App 骨架资产盘点

## 🔥 <span id="前言">前言</span>

> 当前总行数：72（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

2026-11-28 以 [Swift UIKit App 骨架功能盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/.项目相关报告/App骨架功能盘点.md>)及 [RN 对齐结构](<../../JobsBaseConfig@JobsRNBaseConfigDemo/.项目相关报告/RN App 骨架资产盘点.md>)为基准。全量状态见 [路由对照表](./uni-app%20路由对照表.md)。

## 一、App 入口与行为

| 资产 | 当前行为、默认值和生命周期 | 实现与差异 |
| --- | --- | --- |
| iPad | 在 Safari 打开 H5，或用 App 资源组装原生包。默认同时面向 iPhone 与 iPad，iPad 声明四个方向，允许共享窗口。首页按窗口和安全区重排，浮钟默认显示，沿用 `showClock`，不保存窗口尺寸。 | [首页](../src/pages/home/index.vue) · [设备清单](../src/manifest.json) · [iOS 配置](../src/Info.plist)。`npm run build:app` [补入配置](../Scripts/Tools/copy-ios-plist.mjs)，[产物检查](../Scripts/Tools/check-artifacts.mjs)校验通用设备类型和配置副本。H5、微信小程序不含该文件。 |
| Unity、网页与 Flutter | 「Unity · Flutter」按路由直达 Unity WebGL 或 Flutter Web，Web 标签演示网页双向消息。默认离线、计数 0，不自动连接。只处理当前页面的固定消息，校验来源与请求号。切换标签保留计数并释放引擎，返回后清除会话和监听。地址、日志不落盘。 | [宿主](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/EngineBridge.vue) · [页面](../src/static/jobs-bridge.html)。2026-12-31，34 项单测和首页点击回归通过。Chrome 159 在H5 生产页连接真实 Flutter Web，先点 Dart 侧加一，再由宿主增加到 2，切换网页后收到第 2 条宿主回执。本站两条深链的触控及鼠标演练通过，Unity 引擎待联调。H5、App 和微信产物构建通过。App 使用视图层 renderjs，微信小程序仅执行本地报文演练。两者实机待验。 |
| 官网两处手机 | [首屏手机](../.官网/index.html#overview)和[下方交互区](../.官网/index.html#lab)分别运行本工程 [**uni-app**](https://uniapp.dcloud.net.cn/) H5 构建，支持搜索、打开、返回与回首页，共 170 条路由（含 25 条子路由）。启动跳过开屏，语言和明暗跟随官网。每部手机独立保留导航、localStorage 和 sessionStorage，刷新即释放。数据库沿用同源浏览器存储，需 HTTPS 或 localhost。 | [路由数据](../.官网/Phone/routes.js) · [交互桥](../.官网/phone.js) · [构建工具](../.官网/Tools/phone.mjs)。保留工程内 44 个待实现入口。限制外联和设备权限。已用本机 Chrome 逐路由检查渲染，抽测计时器、主题语言、微应用和数据库。未验远端和真机。 [交互布局](../.官网/lab.js)由中间手机决定桌面三栏高度。左右各自滚动，切换示例后详情回顶。首屏标题为完整工程名 `JobsUniAppBaseConfigDemo`，名称前不加图标。下方手机在首页时，右栏按[页面](../.官网/index.html)中 `#demo-nearby` 的 `data-examples` 顺序列出五个快捷示例，点选仅在下方手机打开。点机内手势条回首页，点边框或按 Home 复位角度。面板滚动位置不跨刷新保存。 |
| [Fastlane](../Scripts/fastlane/README.md) | 在 macOS 或 [Windows](../Scripts/fastlane/【WindowsOS】🚀Fastlane.ps1/README.md) 手动选择任务后执行一次，无偏好存储。默认构建目标为 H5，微信与 App 资源分别选择，不发布。 | [Fastfile](../Scripts/fastlane/Fastfile) 已在 macOS 实测列出任务、检查工程、读取版本和运行工作区测试。在独立副本通过菜单脚本构建 H5，微信小程序、App 资源和浏览器回归待实测。Windows 的 7 个任务已通过模拟命令核对，Windows 实机待验。 |
| 安装 | `npm ci` 安装 12 个本地私有工作区并自动运行 `postinstall`。缺少启动资源、解析到工作区之外或版本不一致时失败。校验通过后离线同步[官网依赖图谱](../Scripts/README.md#dependency-graph)，缺锁或校验失败保留旧数据。隔离副本已通过 `npm ci` 和图谱核验。 | [package.json](../package.json)、[postinstall](../Scripts/Tools/Postinstall/postinstall.mjs) |
| 启动与开屏 | 默认开启本地图片开屏，自动退出或点按跳过。开屏显隐在设置中保存 | [首页](../src/pages/home/index.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。Swift 的多种开屏素材策略未全部移植 |
| 首页目录 | 默认展开首组。点按展开，长按进入分组排序或置顶菜单。蓝圈随顺序重排。置顶、排序及最近浏览保存在设备。402 CSS px 视口采用 44 px 导航、26 px 卡片侧边距、64 px 单行分组头、56 px Demo 行和 16 px 卡片间距。窄屏组名可换行 | [首页](../src/pages/home/index.vue)、[共享导航](../src/components/LabHeader.vue)、[目录](../JobsByUniPackages/JobsUniCatalog/src/catalog.ts)。排序入口使用上移、下移和完成 |
| 搜索 | 支持标题、组名、Swift 控制器 ID 与关键词。搜索结果按首页目录行显示标题与图标，并高亮匹配文字。空查询显示历史，可逐条图标删除。清空先确认，左为清空、右为取消 | [搜索](../src/pages/search/index.vue)。历史和最近使用由本地存储保留。当前改动通过类型检查、3 项目录用例和 H5 生产构建 |
| 侧滑菜单 | 左上和首页左缘打开，常规手机宽度占 50%，内容默认随侧栏位移，亦可在设置切换为固定。点遮罩、左滑或返回收起。顶部居中显示 52 px 图标和本地首次运行时间，依次进入用户信息、崩溃日志、最近使用、设置、关于 | [首页](../src/pages/home/index.vue)、[侧栏目的页](../src/pages/drawer/index.vue) |
| 用户信息与关于 | 用户与设备分组默认展开，可收起，点设备字段复制。展示当前平台实际提供的本地设备资料，无登录时显示未登录。关于显示应用名、应用版本、构建版本和平台 | [侧栏目的页](../src/pages/drawer/index.vue)。Swift 的设备联网采集站只用于原生参照 |
| 崩溃日志 | 分别展示示例和本机捕获的 JavaScript 错误。点击进入独立详情、支持复制。真实记录最多保存 24 条，清空需确认，示例保留。数据留在当前应用存储 | [日志持久化](../JobsByUniPackages/JobsUniDiagnostics/src/index.ts)、[日志页面](../src/pages/drawer/index.vue)。平台原生崩溃由宿主处理 |
| iPhone Duo 首页 | 触控窗口默认在导航下 8 px 显示浮钟，计时键贴右下安全区，左侧按钮、侧栏和跳过键均避开系统边缘。窗口变化或重新显示时重读尺寸和安全区。显隐沿用 `showClock`，不保存坐标。 | [首页](../src/pages/home/index.vue) · [全局布局](../src/App.vue) · [顶栏](../src/components/LabHeader.vue) · [iPhone 四方向声明](../src/Info.plist)。[组装原生包](https://uniapp.dcloud.net.cn/tutorial/app-nativeresource-ios)时合并方向声明，Android 共用清单保持原状。 |
| 最近使用与世界时钟 | 最近使用支持回到真实 Demo，空态可重新读取。浮钟默认开启，布局在导航下方，打开侧栏时作为背景保留。点按进入标题居中的世界时钟，离开后停止计时。原地长按 450 毫秒后松手直接关闭，在「设置 → 悬浮时间」重开。长按拖动后左右吸边，拖回或中断均不关闭。位置仅在当前页面保留，窗口尺寸变化后复位。设置持久化 `showClock` 及世界时钟 12／24 小时制 | [首页](../src/pages/home/index.vue)、[侧栏目的页](../src/pages/drawer/index.vue)、[导航标题](../src/components/LabHeader.vue)、[设置](../src/pages/settings/index.vue) |
| 主题和语言 | 默认跟随系统。设置主题行直接循环三态。首页右上功能菜单内可快速切换主题、语言及打开搜索，点菜单外收起。支持简繁藏英日法西德俄韩及 Tagalog。偏好立即保存，进程重启恢复 | [设置](../src/pages/settings/index.vue)、[快捷菜单](../src/components/PreferenceMenu.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。跟随系统按首个支持的语言匹配，显式文字优先于地区，fil 对应 tl。无偏好时用简体中文，候选均不支持时用英语。H5 监听语言变化，手动选择优先，回到前台刷新系统偏好 |
| 全局外观 | 默认跟随系统，首页快捷菜单与设置共用 `jobs.uni.shell.prefs.v1` 的 `theme` 字段。手动白天、黑夜固定，切回系统或前台恢复时重新取色。H5 在主包加载前恢复首屏，旧值和损坏记录回退到系统，禁止站点数据时仅在内存生效。窗口、浮钟、开关、输入框、滚动条、菜单和弹窗使用同一组配色 | [颜色角色](../JobsByUniPackages/JobsUniShell/src/theme-colors.ts)、[应用入口](../src/App.vue)、[H5 弹层](../src/h5-theme.css)、[原生窗口](../src/windowTheme.ts)。App 读取 hostTheme，微信读取 theme。原生状态栏、回弹区域、系统选择器及权限弹窗待真机验证 |
| 演示页外观 | 切换系统外观时保留输入、选中、计时、授权、画布笔迹及数据库位置。按宿主生效模式同步嵌入页和离线资源。TraitChange 默认跟随应用，手动模拟只影响卡片。媒体预览、验证码图案与码图保留固有色 | [演示样式](../JobsByUniPackages/JobsUniDemos/src/lab.css)、[局部模拟](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue)、[嵌入页](../src/static/jobs-container/theme.js)、[JobsRemoteKits](../src/static/JobsRemoteKits/index.html)。外部 JobsMobileDB 沿用宿主变量，未改外部包 |
| 演示页多语言 | 按当前语言显示标题、按钮、输入提示、确认框、校验反馈、容器消息和待移植说明。输入、存储键和协议值保留原值。数据库切换语言时等当前操作结束再重建视图，按原账户只读恢复页码，深页恢复耗时随页数增加 | [目录](../JobsByUniPackages/JobsUniCatalog/src/index.ts)、[演示分发](../JobsByUniPackages/JobsUniDemos/DemoScreen.vue)、[数据库适配](../JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.ts)。验证码字符保留原字符集，系统缺少对应地区译名时可能显示英文 |
| 路由与子页 | 登记 19 组、145 个一级项、25 个二级项。已接入 120 个可操作页面和 6 个子目录，2 个部分实现，42 个待移植。数据库采用 uni-app 独立入口 | [页面分发](../src/pages/demo/index.vue)、[演示包](../JobsByUniPackages/JobsUniDemos/DemoScreen.vue) |
| 组件目录 | [汇总官网](../JobsByUniPackages/.官网/index.html)按用途筛选，进入 12 个子站。环图中央显示总数，各扇区依次标注界面 3 个（25%）、基础能力 6 个（50%）、应用 3 个（25%）。筛选和搜索只影响卡片。默认跟随系统，主题与语言仅保存在浏览器本地，交互模型不连接真实设备，离屏暂停。子站共用汇总目录的脚本与样式，导出后整体复制。[版本区间](../Scripts/Tools/ComponentSites/Render.mjs)按清单生成，如 `[22.12.0, +∞)`，已核对桌面与窄屏。 | [包清单](../JobsByUniPackages/README.md) · [站点工具](../Scripts/Tools/ComponentSites/README.md)。与应用运行资源隔离。2026-12-28 在 Chrome 离线核对本地和导出目录，另在禁用 WebGL 时核对 320、390、768、960、1280 px 的明暗主题、扇区文字位置和筛选保留。未验真机及线上站点。 |
| 公共基础能力 | 条码页挂载后绘制；压缩默认编码模式；证件和验证码仅页内计算。触点默认先取活动手指，九宫格优先取变化手指，退出页面丢弃手势状态。包不写入业务存储 | [条码](../JobsByUniPackages/JobsUniBarcode/README.md) · [文本压缩](../JobsByUniPackages/JobsUniTextArchive/README.md) · [校验](../JobsByUniPackages/JobsUniValidation/README.md) · [触控](../JobsByUniPackages/JobsUniTouch/README.md) |
| 数据库适配 | 键值记录首次缺键才迁移，保留原始键。H5 用 people 对象仓，App 按操作串行打开并关闭 SQLite。业务层注入平台对象，名称与路径保持不变。JobsMobileDB 仍由宿主单独提供 | [三种适配器](../JobsByUniPackages/JobsUniStorage/README.md) · [分发页](../JobsByUniPackages/JobsUniDemos/src/Sections/database/StorageLab.vue) |

## 二、功能与平台差异

2026-12-12 主题配色约定。沿用 onThemeChange、H5 系统外观及 shellStyle 计算属性。JobsUniShell 的 theme-colors.ts 集中提供页面与搜索高亮的 CSS 语义色。 应用沿用原有主题选择与持久化。 修复 5 个本地 Demo 文件的同包导入后，按项目入口完成工作区校验、类型检查、4 项目录测试，H5、微信小程序与 App 均构建成功。Chrome 在同一会话连续切换系统外观，H5 高亮色随之更新。原生 App 和小程序真机视觉待验。

- Demo 共用导航和控件尺寸。叶子页面使用各自的内容边距。微应用、应用多开、mPaaS、沙箱、PWA、数据库、计时和消息参考对应 Swift 页面调整排版。控制器 ID 继续用于路由和搜索，有独立说明的 Demo 继续显示副标题。 [详情入口](../src/pages/demo/index.vue) · [Demo 共享样式](../JobsByUniPackages/JobsUniDemos/src/lab.css)
- 「首页联动」子目录中的「首页联动切换子页面」沿用 Swift UIKit 和 RN 的标题。该路由仍待移植。 [目录项](../JobsByUniPackages/JobsUniCatalog/src/catalog.ts)
- 计时页支持正计时开始、暂停、续接、重置和可配置倒计时，倒计时运行期间禁用重复触发。滚轮、手写、手势、刷新、表格、浮层和富文本使用 uni-app 跨端控件及适配实现。对象类型与绘制、精确动效仍有差异。 [演示注册](../JobsByUniPackages/JobsUniDemos/src/index.ts)
- 任务中枢支持心跳、有限批次和日志，离开页面时清理调度器。多行计时以独立截止时间更新，轮盘显示当前结果，红包雨可点取并停止生成。状态保留在当前页面。 [任务与计时](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue)
- 微应用在 H5 使用相互隔离的 iframe 和限定能力的消息协议。两套账号分别保存计数。mPaaS 使用本地演示账号和包目录，草稿按模块命名空间保存。PWA 在安全上下文中注册限于 Demo 目录的 Service Worker，并可检查、刷新和清理缓存。App 和微信端使用本地适配，浏览器宿主能力限 H5。 [容器演示](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue)
- 富文本标题、方向转场、旋转、浮动点赞、可拖动球形与吸附使用 uni-app 状态、手势和 CSS。区号读取 Swift 同源字典。图形验证码、身份证格式与校验位、二维码由本地包计算，页面负责展示与异步交互。 [控件演示](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) · [校验与异步](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) · [二维码与条形码](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/BarcodeDemo.vue)
- 数据库采用 H5 IndexedDB、App SQLite 和 uni Storage 键值持久化，分别记录于浏览器对象仓、App 本地 SQL 文件和对应宿主键值存储。均演示新增、年龄筛选、修改和确认删除，刷新或重进后读回；专属引擎显示实际平台运行条件。旧路由、置顶和历史归一到 uni Storage，旧记录只做首次合并。 [数据库 Demo](../JobsByUniPackages/JobsUniDemos/src/Sections/database/StorageLab.vue) · [平台与路由](./uni-app%20路由对照表.md#uniapp-database)
- [本地包](../Packages/JobsMobileDB/package.json)由 [**npm**](https://www.npmjs.com/) 安装，构建插件提供同版数据库与工作线程。[JobsMobileDB](../JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.vue) 在首页「数据库」分组使用 `JobsMobileDBDemo`。默认账号 A，首次为空。账号 A、B 和压测库分别使用同源 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) 文件，清除站点数据会移除它们。每次操作结束后关闭数据库并释放 [**Worker**](https://developer.mozilla.org/en-US/docs/Web/API/Worker)，离开页面后丢弃迟到的结果。重置需确认，仅清空当前账号的样例消息。 2026-12-15 用 [**Google Chrome**](https://www.google.com/chrome/) 159.0.8154.59 在 [**macOS**](https://www.apple.com/macos/) arm64、390 × 844 视口实测，`0.1.0-dev` 和 [**SQLite**](https://www.sqlite.org/) 3.53.0 通过从首页到返回的 20 步核对，包含 1,000 条样例、离线发送、刷新及重开、每页 50 条、重复确认、回滚、切换和重置。[**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) 实测，[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)与原生 App 仅编译通过且未打包此浏览器核心。独立库分 10 批写入 10,000 条，重开后逐条验证 200 页，含启动与关闭共 1446.9 ms。三宿主并行运行，单次调用只供功能回归，不作正式基准。[原始记录](./JobsMobileDB/Chrome.json) · [截图](./JobsMobileDB/Chrome.png) · [复测脚本](../Scripts/Tools/jobs-mobile-db.mjs)
- 微应用与容器技术学习（H5） → JobsRemoteKits。默认未共享，授权 30 秒后自动失效。练习桌面仅处理画布输入，离开时销毁本地会话，无持久化。已验本机构建和 Chrome 直达、拒绝、授权、点击、收回、拦截、停止。未验真机和远程桌面。[入口](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/RemoteKits.vue) · [离线组件](../src/static/JobsRemoteKits/index.html)
- 网络页提供公开请求、文件操作、并发和本地 fixture。CONNECT、TRACE 尚待原生适配。WebSocket 互聊在 HTTP 的 H5 页面默认填入网页主机名和 `8765`，非 H5 由用户填写服务地址，微信需配置合法 WSS 域名。消息留在当前页面，离开时关闭连接。H5 的 HTTPS 页面须使用 WSS。 [网络 Demo](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue)
- 资料、草稿、认证、消息、评论和朋友圈使用跨端表单和本地演示状态，认证数据限当前 Demo。本地影像、拍照和剪贴板受对应平台权限及 API 支持限制。 [业务 Demo](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) · [工具 Demo](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue)
- 「下拉头像为轮播图」在导航栏下显示当前头像。点按后从底部打开相册与照相同组菜单，移动端两侧留白 12 px，每个动作至少 52 px 高，取消独立且红底白字。H5 和提供 `chooseMedia` 的平台可在相册选图片或视频。轮播复用 `swiper` 与 `video`，默认静音，右上可切换，加载和缓冲显示中央转圈。媒体仅存在于页面，关闭后释放浏览器选取的文件。[轮播](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/AvatarCarousel.vue) · [菜单包](../JobsByUniPackages/JobsUniMediaSourceSheet/README.md)
- 「消息」入口采用分组列表。进阶系统消息在手机上使用底部大弹层，工具栏触区 44 px，可切换列表和网格，选择条目、左滑删除、长按置顶或删除。打开初始采用列表，取消保留数据，删除需确认。普通与进阶样本均存在于当前 Demo，进阶操作由独立本地包管理。 [入口](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/SocialLab.vue) · [列表包](../JobsByUniPackages/JobsUniAdvancedList/README.md)
- 「基础功能与导航容器」有九宫格和朋友圈。九宫格默认启用编辑，最多 9 个资源，长按换位或拖入垃圾桶删除。添加格在末尾。只读资源可点按或长按打开黑底滑动预览，视频默认静音。朋友圈的文案截断和交互使用本地样例，离开页面丢弃选择、点赞和评论。H5 对象 URL 随组件卸载释放，无 `chooseMedia` 的宿主只能选图片。 [Demo](../JobsByUniPackages/JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue) · [模块](../JobsByUniPackages/JobsUniMediaGrid/README.md)

## 三、验证记录

| 范围 | 实际证据 |
| --- | --- |
| 2026-12-31 iPad | iPad Pro 11 英寸模拟器（27.3）在 Safari 打开 H5，已核对首页首组无遮挡。Chrome 159 触控模拟在 320、390、507、834、1194、1366 px 切换，抽屉、功能菜单、世界时钟往返通过。[H5 回归](../Tests/h5-smoke.mjs)增加竖屏、横屏、窄分屏和手机宽度断言。本机 33 项测试和三端构建通过，App 产物已核对 `universal` 和四向配置。[官网首屏](../.官网/explorer.js)十种语言的 iPad 说明已在 320、390、834、1194 px 核对。上下两部手机预览的首组标题无遮挡。未组装 IPA，原生窗口、系统分屏和真机待验。 |
| 2026-12-27 官网主题与语言 | [工程首页](../.官网/index.html)与[组件站](../JobsByUniPackages/.官网/index.html)顶栏并排提供白天、黑夜、跟随系统及十种语言，两项默认跟随系统。[工程偏好](../.官网/preferences.js)与[组件偏好](../Scripts/Tools/ComponentSites/Locale.js)分开保存，组件站使用 `jobs.uni.docs.theme` 和 `jobs.uni.docs.language`，存储不可用时仅当前页生效。[**Chrome**](https://www.google.com/chrome/) 离线验证工程首页 320、390、768、1080、1360 px 的主题与语言切换、刷新及存储异常。组件目录和子站共 13 页逐页验证三态主题、十语导航、刷新和 320 px 布局，在导出副本复测 24 张图、36 处复制和同源页面的语言与主题同步。目录卡片和组件首屏简介另补英文与繁体中文，并离线复测英文首屏和演示操作。其他语种的部分简介及各语言下的技术正文、评分依据和部分演示状态仍保留中文，未做逐句母语审校、真机和线上验收。 |
| 2026-12-27 主题回归 | [H5 逐页脚本](../Tests/h5-themes.mjs)使用 Chrome 159、390 × 844 触控模拟。固定白天与黑夜各搭配相反的系统外观，跟随系统在每个入口执行浅 → 深 → 浅。三种模式分别从首页进入并返回 170 项，合计 510 次导航往返、850 次配色检查，未捕获异常和配色断言失败均为 0。另验 [320 px 英文首帧、设置三态、搜索、侧栏五页、世界时钟和已打开的弹层](../Tests/h5-theme-panels.mjs)。独立浏览器禁用站点存储后仍可切换。 |
| 2026-12-27 交互与对比度 | 除容器、数据库两组外的 160 项另查普通文字与实色背景，白天 21 页、黑夜 4 页曾低于 4.5∶1，修复后该范围均未检出，排除禁用控件、转盘图案和渐变色样。另验 16 个 Demo 的 40 次明暗切换、5 个嵌入与数据库页面的 45 组状态，离线 PWA 旧缓存升级及断网重载通过。未遍历所有业务分支。 |
| 2026-12-27 构建与站点 | [颜色与恢复测试](../Tests/theme.test.mjs)纳入 33 项自动化测试，全数通过。H5、微信小程序和 App 离线资源编译及产物检查通过。11 种语言逐页复验通过。主站图谱、组件汇总与 12 个子站离线检查三态、切换后保留状态、同站多窗口同步，24 张图表配色通过。应用、图谱、组件站分别存储偏好。未验证托管部署及原生真机。 |
| 2026-12-26 多语言 | 修复前英文环境下 163 个入口可见汉字，含验证码内容。修复后 [H5 逐页回归](../Tests/h5-locales.mjs)以 Chrome 159、390 × 844 触控模拟从首页选语言并刷新，11 种语言各核对 19 组、170 个入口的标题、页面状态、返回和宽度。1,870 次无未捕获异常或整页横向溢出。除简中、繁中、日语外的 8 种语言未检出非预期汉字，排除验证码字形。另核对[目录与宿主](../Tests/locale-shell.test.mjs)和[演示词表](../Tests/locale-demos.test.mjs)。共 31 项自动化测试通过，三端编译与产物检查通过，原生 App 和微信小程序未做真机切换。 |
| 2026-12-26 切换与恢复 | H5 另验 320 px 的搜索、侧栏、设置、时钟，77 组控件和 121 组容器与网络状态。JobsMobileDB 使用 B 账户切换语言后保留翻页位置，读取失败后仍选中 B。依赖图谱、组件目录及 12 个子站离线核对 10 种界面语言，修复俄语 320 px 溢出。站点技术正文保留中文。没有逐句母语审校或覆盖每个按钮的所有分支。 |
| 2026-12-26 组件化 | 6 个包增至 12 个，19 组、170 条路由和 5 个页面路径不变。Node.js 26.15.1 在 MacOS arm64 验证 13 个导出入口隔离打包、12 份示例、25 项测试、类型检查及三端构建。独立副本缺少同级 RN 时 24 项通过、1 项跳过。三端产物校验通过，SQLite 内存引擎与桥接桩不代表原生设备。 |
| 2026-12-26 浏览器 | Chrome 159.0.8154.113，390 × 844 触控模拟，从首页进入 10 个 Demo 和侧栏诊断。主题三态及刷新恢复、九宫格与来源菜单、消息网格、条码、压缩异常、证件和验证码、推页拖动、两种存储增改查删及 SQLite 限制提示通过，未捕获异常 0。Code 128 原画布的 200 个码元拉伸到 220 px 后宽度不均，现按整数宽度居中。回归脚本逐码元比对，本机另用 ZXing 3.5.4 从普通二维码、带标志二维码和条码三张截图还原原文。[可复测脚本](../Tests/h5-smoke.mjs)。未触及真实相册、相机权限。 |
| 2026-12-26 官网 | 离线汇总和 12 个子站已在 1280 与 320 px 检查。13 个交互模型、24 张图、36 处复制回调、三态主题、中英导航、跳转和导出复验通过。复制使用测试内存，技术正文中文，未验证 Pages 部署及真机。 |
| 2026-12-22 iPhone Duo | 类型检查、5 项目录测试、H5、微信小程序及 App 离线资源构建通过，`plutil` 已核方向文件。Chrome 触控窗口在 320 至 1024 px 间连续变宽和变窄，模拟顶栏及左右安全区，实测导航避让、计时暂停、拖钟后折展复位及点按进入世界时钟。iOS 27.3 Duo 模拟器临时 WKWebView 通过本机 HTTP 载入 H5 产物，闭合、半折、转向及恢复展开逐图核对通过。未组装 IPA，原生宿主、Safari 与真机待验。 |
| 2026-12-13 首页浮钟 | 类型检查、4 项目录测试及 H5、微信小程序和 App 资源构建通过。Chrome 在 320×700、390×844 视口用鼠标和触控验证点按进入、标题居中、长按松手关闭且不误触下方列表、刷新保持关闭、设置重开，以及拖动吸边、拖回和取消。微信胶囊避让及小程序、App 设备手势待验。 |
| 早期安装与编译 | 从独立干净源码重跑 workflow 命令。`npm ci` 自动核验三个私有包和启动资源，`vue-tsc` 与三个目录用例通过。H5、微信小程序、App 资源均通过生产编译和输出校验。日志与产物位于本机 `build/CIRegression/` |
| CLI 安装与终端运行 | 2026-11-30 使用 npm 备用缓存按当前锁文件恢复依赖，安装钩子核验五个本地私有包及启动资源。已安装的 macOS 右键终端脚本运行 `dev:h5` 返回 HTTP 200，`dev:mp-weixin` 重新生成五个页面入口。隔离工程验证残缺依赖自动补装、H5 生产构建及锁文件未变。类型检查通过，目录测试两项通过，RN 快照比对因「首页联动切换子页面」的副标题不同而失败。微信开发者工具及真机待验。 |
| H5 浏览器 | Chrome 移动视口验证开屏、目录、侧栏、主题三态与实时跟随系统、英文重启恢复、搜索和倒计时，遍历 169 条路由。另抽测本地数据库、草稿与头像恢复、认证与消息、网络取消、WebSocket、任务计时和工具页。日志位于 `build/h5-*-final.log`、`build/TimingQA/runtime-h5.log` 与 `build/network-tools-smoke.log` |
| H5 终端互聊 | 2026-12-01 本机 Chrome 与真实 `websocket_chat` 在回环地址验证连接、双向文本、主动断开及零未捕获页面异常。截图、步骤和日志见 `build/Automation/`。同 Wi-Fi 的其他设备、小程序和原生 App 互聊待验。 [巡检](../Scripts/Tools/browser-inspection.mjs) |
| 2026-12-01 Swift UIKit 界面对照 | iOS 27.2 模拟器截取 402×874 pt 的首页、微应用、沙箱、PWA、Timer、消息和目录设置。Chrome 用同宽视口核对 H5 首页和具体 Demo，在 320／768 px 检查首页换行、主题、语言入口及搜索。进阶消息和头像来源菜单通过窄屏及宽屏确认。Timer 的原生调度选项仍有平台差异。 |
| 2026-12-01 构建及路由 | 类型检查及 H5、微信小程序和 App 资源生产构建通过。本地生产预览核对 168 条注册路由，含 118 个实际 Demo、6 个子目录和 44 个待移植入口。H5 开发模式修复条码依赖影响详情页加载的问题，首页至微应用的正常路径和共 10 个 Demo 通过加载验证。目录测试两项通过，既有 RN 副标题快照差异仍在。微信与 App 界面待实测。 [开发配置](../vite.config.ts) |
| 2026-12-01 侧滑菜单逐页复验 | 参考 Swift iOS 27.2 模拟器展开的真实抽屉。H5 402 px 从菜单依次打开用户信息、崩溃日志、最近使用、设置和关于。实测设备分组及字段复制、真实 JavaScript 错误记录、日志详情和复制、最近重开，以及点击遮罩收起。另验 320 px 英文深色、设置恢复和六个现有 Demo 的关键操作。 |
| 2026-12-01 uni-app 数据库 | H5 从数据库组点入三个入口。IndexedDB 实测索引筛选、增删改查和刷新读回。uni Storage 实测新记录独立持久化、兼容旧链接、两组旧记录迁移、保留源键以及清空后不复活。SQLite 通过 Node SQLite 引擎和桥接桩定向测试，App 资源含 SQLite 模块。类型检查及 H5、微信小程序和 App 资源构建通过。目录测试三项通过，旧 RN 副标题快照差异仍在。微信与 App 原生界面待实测。 |
| 2026-12-02 首页联动目录对照 | 对齐 Swift UIKit 和 RN 的标题后，两个子模块同时检出的 4 项目录测试全部通过，类型检查及 H5、微信小程序、App 资源编译通过。Chrome 402 px 视口从「首页联动」子目录点开该条目，确认导航显示标题。小程序与 App 界面待实测。 |
| 2026-12-04 九宫格与朋友圈 | 6 个私有包安装钩子、类型检查、4 项目录测试和 H5、微信小程序、App 资源构建通过。Chromium 移动视口打开新入口，实点编辑模式切换、视频预览及外点关闭朋友圈菜单。微信小程序与 App 真机手势、相机相册及震动待验。 |
| 头像轮播 | 2026-11-29 类型检查及 H5、微信小程序和 App 资源生产编译通过。Chrome 390px 触控视口实测底部菜单、红底取消和下拉展开。微信与 App 真机相机、相册、声音和缓冲待验。 |
| 搜索历史 | Chrome 390px 触控视口实测图标删除、清空在左、取消在右，取消保留记录，确认后持久化空列表。 |
| 消息 | 类型检查、3 项目录测试及 H5、微信小程序、App 资源编译通过。H5 的 Chrome 390px 触控视口实测普通站内信、进阶弹窗、选中状态、左滑删除、长按置顶、删除确认与取消以及网格切换。 |
| 横向与竖向刷新 | `JobsSwiftRefresherDemoVC` 为唯一入口，目录与 RN 镜像一致。动画插件默认折叠，形变、双球与转圈应用到两个列表，重新加载和追加数据分别处理，随页面释放。类型检查、3 项目录测试、H5／微信小程序／App 资源构建通过，Chrome 390px H5 实测折叠、双球跨轴与独立追加。 |
| 微信与 App | 微信开发者工具及真机交互待验。App CLI 生成 HBuilderX／离线 SDK 使用的资源，原生 App 安装包及真机验证待补 |
| GitHub Actions | [子仓 CI](../.github/workflows/ci.yml)按包和宿主验证，Pages 仅在 main 手动勾选后部署。用 actionlint 1.7.12 检查通过，未执行托管任务。[父仓 workflow](../../.github/workflows/uni-app-demo-build.yml) 已配置，本机已做语义和语法校验，托管 runner 待验证 |


当前源码按首页 Section 整理。19 个原有分组的路由 ID、排序、初始值、偏好键和页面打开／退出方式沿用现有实现。具体 Demo 与跨组共享源码见[分组源码导航](<../JobsByUniPackages/JobsUniDemos/src/Sections/README.md>)。

早期 Section 调整时，隔离目录的 4 项约定测试均通过，覆盖实现路由、旧数据库数据迁移及与 RN 分组对账。已核对移动后的本地导入与 Vue 脚本语法。本轮 H5 及三端构建见上表，小程序设备运行待验。
