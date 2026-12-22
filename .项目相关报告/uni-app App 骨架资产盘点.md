# uni-app App 骨架资产盘点

## 🔥 <span id="前言">前言</span>

> 当前总行数：52（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

2026-11-28 以 [Swift UIKit App 骨架功能盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/项目相关报告.md/App骨架功能盘点.md>)及 [RN 对齐结构](<../../JobsBaseConfig@JobsRNBaseConfigDemo/.项目相关报告/RN App 骨架资产盘点.md>)为基准。全量状态见 [路由对照表](./uni-app%20路由对照表.md)。

## 一、App 入口与行为

| 资产 | 当前行为、默认值和生命周期 | 实现与差异 |
| --- | --- | --- |
| 安装 | `npm ci` 安装六个本地私有工作区并自动运行 `postinstall`。缺少启动资源、解析到工作区之外或版本不一致时失败 | [package.json](../package.json)、[postinstall](../Scripts/Tools/Postinstall/postinstall.mjs) |
| 启动与开屏 | 默认开启本地图片开屏，自动退出或点按跳过。开屏显隐在设置中保存 | [首页](../src/pages/home/index.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。Swift 的多种开屏素材策略未全部移植 |
| 首页目录 | 默认展开首组。点按展开，长按进入分组排序或置顶菜单。蓝圈随顺序重排。置顶、排序及最近浏览保存在设备。402 CSS px 视口采用 44 px 导航、26 px 卡片侧边距、64 px 单行分组头、56 px Demo 行和 16 px 卡片间距。窄屏组名可换行 | [首页](../src/pages/home/index.vue)、[共享导航](../src/components/LabHeader.vue)、[目录](../JobsByUniPackages/JobsUniCatalog/src/catalog.ts)。排序入口使用上移、下移和完成 |
| 搜索 | 支持标题、组名、Swift 控制器 ID 与关键词。搜索结果按首页目录行显示标题与图标，并高亮匹配文字。空查询显示历史，可逐条图标删除。清空先确认，左为清空、右为取消 | [搜索](../src/pages/search/index.vue)。历史和最近使用由本地存储保留。当前改动通过类型检查、3 项目录用例和 H5 生产构建 |
| 侧滑菜单 | 左上和首页左缘打开，常规手机宽度占 50%，内容默认随侧栏位移，亦可在设置切换为固定。点遮罩、左滑或返回收起。顶部居中显示 52 px 图标和本地首次运行时间，依次进入用户信息、崩溃日志、最近使用、设置、关于 | [首页](../src/pages/home/index.vue)、[侧栏目的页](../src/pages/drawer/index.vue) |
| 用户信息与关于 | 用户与设备分组默认展开，可收起，点设备字段复制。展示当前平台实际提供的本地设备资料，无登录时显示未登录。关于显示应用名、应用版本、构建版本和平台 | [侧栏目的页](../src/pages/drawer/index.vue)。Swift 的设备联网采集站只用于原生参照 |
| 崩溃日志 | 分别展示示例和本机捕获的 JavaScript 错误。点击进入独立详情、支持复制。真实记录最多保存 24 条，清空需确认，示例保留。数据留在当前应用存储 | [日志持久化](../src/diagnostics.ts)、[日志页面](../src/pages/drawer/index.vue)。平台原生崩溃由宿主处理 |
| iPhone Duo 首页 | 触控窗口默认在导航下 8 px 显示浮钟，计时键贴右下安全区，左侧按钮、侧栏和跳过键均避开系统边缘。窗口变化或重新显示时重读尺寸和安全区。显隐沿用 `showClock`，不保存坐标。 | [首页](../src/pages/home/index.vue) · [全局布局](../src/App.vue) · [顶栏](../src/components/LabHeader.vue) · [iPhone 四方向声明](../src/Info.plist)。[组装原生包](https://uniapp.dcloud.net.cn/tutorial/app-nativeresource-ios)时合并方向声明，Android 共用清单保持原状。 |
| 最近使用与世界时钟 | 最近使用支持回到真实 Demo，空态可重新读取。浮钟默认开启，布局在导航下方，打开侧栏时作为背景保留。点按进入标题居中的世界时钟，离开后停止计时。原地长按 450 毫秒后松手直接关闭，在「设置 → 悬浮时间」重开。长按拖动后左右吸边，拖回或中断均不关闭。位置仅在当前页面保留，窗口尺寸变化后复位。设置持久化 `showClock` 及世界时钟 12／24 小时制 | [首页](../src/pages/home/index.vue)、[侧栏目的页](../src/pages/drawer/index.vue)、[导航标题](../src/components/LabHeader.vue)、[设置](../src/pages/settings/index.vue) |
| 主题和语言 | 默认跟随系统。设置主题行直接循环三态。首页右上功能菜单内可快速切换主题、语言及打开搜索，点菜单外收起。支持简繁藏英日法西德俄韩及 Tagalog。偏好立即保存，进程重启恢复 | [设置](../src/pages/settings/index.vue)、[快捷菜单](../src/components/PreferenceMenu.vue)、[偏好](../JobsByUniPackages/JobsUniShell/src/preferences.ts)。部分 Demo 仍使用简体中文文案 |
| 路由与子页 | 登记 19 组、145 个一级项、25 个二级项。已接入 118 个可操作页面和 6 个子目录，2 个部分实现，44 个待移植。数据库采用 uni-app 独立入口 | [页面分发](../src/pages/demo/index.vue)、[演示包](../JobsByUniPackages/JobsUniDemos/DemoScreen.vue) |

## 二、功能与平台差异

2026-12-12 主题配色约定。沿用 onThemeChange、H5 系统外观及 shellStyle 计算属性。JobsUniShell 的 theme-colors.ts 集中提供页面与搜索高亮的 CSS 语义色。 应用沿用原有主题选择与持久化。 修复 5 个本地 Demo 文件的同包导入后，按项目入口完成工作区校验、类型检查、4 项目录测试，H5、微信小程序与 App 均构建成功。Chrome 在同一会话连续切换系统外观，H5 高亮色随之更新。原生 App 和小程序真机视觉待验。

- Demo 共用导航和控件尺寸。叶子页面使用各自的内容边距。微应用、应用多开、mPaaS、沙箱、PWA、数据库、计时和消息参考对应 Swift 页面调整排版。控制器 ID 继续用于路由和搜索，有独立说明的 Demo 继续显示副标题。 [详情入口](../src/pages/demo/index.vue) · [Demo 共享样式](../JobsByUniPackages/JobsUniDemos/src/lab.css)
- 「首页联动」子目录中的「首页联动切换子页面」沿用 Swift UIKit 和 RN 的标题。该路由仍待移植。 [目录项](../JobsByUniPackages/JobsUniCatalog/src/catalog.ts)
- 计时页支持正计时开始、暂停、续接、重置和可配置倒计时，倒计时运行期间禁用重复触发。滚轮、手写、手势、刷新、表格、浮层和富文本使用 uni-app 跨端控件及适配实现。对象类型与绘制、精确动效仍有差异。 [演示注册](../JobsByUniPackages/JobsUniDemos/src/index.ts)
- 任务中枢支持心跳、有限批次和日志，离开页面时清理调度器。多行计时以独立截止时间更新，轮盘显示当前结果，红包雨可点取并停止生成。状态保留在当前页面。 [任务与计时](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue)
- 微应用在 H5 使用相互隔离的 iframe 和限定能力的消息协议。两套账号分别保存计数。mPaaS 使用本地演示账号和包目录，草稿按模块命名空间保存。PWA 在安全上下文中注册限于 Demo 目录的 Service Worker，并可检查、刷新和清理缓存。App 和微信端使用本地适配，浏览器宿主能力限 H5。 [容器演示](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue)
- 富文本标题、方向转场、旋转、浮动点赞、可拖动球形与吸附使用 uni-app 状态、手势和 CSS。区号读取 Swift 同源字典。图形验证码、身份证格式与校验位、异步与二维码均在页内计算。 [控件演示](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) · [校验与异步](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) · [二维码与条形码](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/BarcodeDemo.vue)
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
| 2026-12-22 iPhone Duo | 类型检查、5 项目录测试、H5、微信小程序及 App 离线资源构建通过，`plutil` 已核方向文件。Chrome 触控窗口在 320 至 1024 px 间连续变宽和变窄，模拟顶栏及左右安全区，实测导航避让、计时暂停、拖钟后折展复位及点按进入世界时钟。iOS 27.3 Duo 模拟器临时 WKWebView 通过本机 HTTP 载入 H5 产物，闭合、半折、转向及恢复展开逐图核对通过。未组装 IPA，原生宿主、Safari 与真机待验。 |
| 2026-12-13 首页浮钟 | 类型检查、4 项目录测试及 H5、微信小程序和 App 资源构建通过。Chrome 在 320×700、390×844 视口用鼠标和触控验证点按进入、标题居中、长按松手关闭且不误触下方列表、刷新保持关闭、设置重开，以及拖动吸边、拖回和取消。微信胶囊避让及小程序、App 设备手势待验。 |
| 安装与编译 | 从独立干净源码重跑 workflow 命令。`npm ci` 自动核验三个私有包和启动资源，`vue-tsc` 与三个目录用例通过。H5、微信小程序、App 资源均通过生产编译和输出校验。日志与产物位于本机 `build/CIRegression/` |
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
| GitHub Actions | [父仓 workflow](../../.github/workflows/uni-app-demo-build.yml) 已配置，本机已做语义和语法校验，托管 runner 待验证 |


当前源码按首页 Section 整理。19 个原有分组的路由 ID、排序、初始值、偏好键和页面打开／退出方式沿用现有实现。具体 Demo 与跨组共享源码见[分组源码导航](<../JobsByUniPackages/JobsUniDemos/src/Sections/README.md>)。

隔离目录的 4 项约定测试均通过，覆盖实现路由、旧数据库数据迁移及与 RN 分组对账。已核对移动后的本地导入与 Vue 脚本语法。H5 构建和小程序运行待验。
