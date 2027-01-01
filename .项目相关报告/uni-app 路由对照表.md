# <span id="前言">uni-app 路由对照表</span>

## 🔥 前言

> 当前总行数：216（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

共用目录以 Swift UIKit Demo 和 RN 同源数据为基准。2026-12-26 重新核对并登记 19 组、145 个一级项及 25 个二级项。数据库分组按 uni-app 平台能力独立登记。App 主导航见 [骨架资产盘点](./uni-app%20App%20骨架资产盘点.md)。

## 一、接入状态

已接入 120 个可操作页面、6 个子目录，另有 2 个部分实现和 42 个待移植。平台专属 Demo 需在表中声明的平台运行。

2026-12-26 使用[多语言回归脚本](../Tests/h5-locales.mjs)在 H5 对每种语言逐项核对本表 170 个 ID、标题、进入与返回。11 种语言全部通过。子目录核对子项，待移植项核对本地化提示，部分实现仍按原平台限制验收。此轮未改变接入状态。

2026-12-27 使用[主题回归脚本](../Tests/h5-themes.mjs)在 H5 为每个 ID 检查白天、黑夜和跟随系统。每种模式核对 170 个入口，跟随系统在当前页执行浅色、深色、再回浅色。待移植提示与部分实现仍按本表分类。详见[骨架资产盘点](<./uni-app App 骨架资产盘点.md>)。

「已接入」表示可以从目录打开并执行相应的跨端演示。各类控件与系统能力的行为差异见骨架盘点。部分实现包括 HTTP CONNECT 与 TRACE 的限制说明和本地演示路径。

## 二、逐路由对照

### 2.1、微应用与容器技术学习

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 微应用 / 微程序：JS 与 Native 白名单桥接 | `JobsMicroApplicationDemoVC` | 已接入 | [ContainerLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMicroApplicationDemoVC/JobsMicroApplicationDemoVC.swift>) |
| 应用多开：宿主内独立账号会话 | `JobsMultiSessionDemoVC` | 已接入 | [ContainerLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMultiSessionDemoVC/JobsMultiSessionDemoVC.swift>) |
| mPaaS：平台能力协议与本地适配器 | `JobsMPaaSDemoVC` | 已接入 | [ContainerLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMPaaSDemoVC/JobsMPaaSDemoVC.swift>) |
| 沙箱环境：命名空间文件与越界拒绝 | `JobsSandboxDemoVC` | 已接入 | [ContainerLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsSandboxDemoVC/JobsSandboxDemoVC.swift>) |
| PWA：原生离线包与 Service Worker | `JobsPWADemoVC` | 已接入 | [ContainerLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsPWADemoVC/JobsPWADemoVC.swift>) |
| JobsRemoteKits | `JobsRemoteKitsDemo` | H5 授权练习 | [入口](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/RemoteKits.vue) · [离线组件](../src/static/JobsRemoteKits/index.html) | — |

### 2.2、<span id="uniapp-database">数据库</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

| uni-app 入口 | 路由 ID | 平台与行为 | 源码 |
| --- | --- | --- | --- |
| IndexedDB · H5 数据库 | `UniIndexedDBDemo` | H5 对象仓、年龄索引、读写事务及增删改查 | [IndexedDatabase.ts](../JobsByUniPackages/JobsUniStorage/src/IndexedDatabase.ts) |
| SQLite · App 本地数据库 | `UniAppSQLiteDemo` | 启用 SQLite 模块的 iOS 或 Android App，操作本地 SQL 表 | [AppSQLiteDatabase.ts](../JobsByUniPackages/JobsUniStorage/src/AppSQLiteDatabase.ts) |
| uni Storage · 键值存储 | `UniStorageDemo` | H5、App、微信小程序，使用 uni API 演示本地键值持久化、筛选和增删改查 | [UniStorageDatabase.ts](../JobsByUniPackages/JobsUniStorage/src/UniStorageDatabase.ts) |
| JobsMobileDB · [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) | `JobsMobileDBDemo` | [**WebAssembly**](https://webassembly.org/) 共享核心与 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) 持久化，其他宿主显示适用范围 | [页面](../JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.vue) · [加载器](../JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.ts) |

原 Core Data、FMDB、Realm、WCDB、ObjectBox 链接仍指向 uni Storage。首次读取会合并旧 Demo 记录，原存储键保留。H5 和小程序进入 SQLite 时展示 App 运行条件。

### 2.3、系统能力与硬件通信

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 应用间跳转 | `JobsAppJumpDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@应用间跳转/JobsAppJumpDemoVC/JobsAppJumpDemoVC.swift>) |
| Rust OCR 离线识别 | `JobsRustOCRDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@RustOCR/JobsRustOCRDemoVC.swift>) |
| ARKit · 空间实验室 | `JobsARKitDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@ARKit/JobsARKitDemoVC.swift>) |
| Core Text 排版实验 | `CoreTextLearningDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@CoreText/CoreTextLearningDemoVC.swift>) |
| 设备越狱风险检测与业务门禁 | `JobsDeviceGuardDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsDeviceGuard/JobsDeviceGuardDemoVC/JobsDeviceGuardDemoVC.swift>) |
| 本地录音与音频管理 | `JobsAudioRecorderDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsAudioRecorder/JobsAudioRecorderDemoVC.swift>) |
| 语音消息与倍速播放 | `JobsVoicePlaybackDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@语音消息播放/JobsVoicePlaybackDemoVC/JobsVoicePlaybackDemoVC.swift>) |
| 📶 JobsBluetooth 全能力 Demo | `JobsBluetoothDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsBluetooth/JobsBluetoothDemoVC.swift>) |
| 🧭 CoreMotion DSL Demo | `JobsCoreMotionDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@CoreMotion/JobsCoreMotionDemoVC.swift>) |
| 🪟 SceneDelegate 多场景与窗口会话 | `JobsSceneDelegateDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@SceneDelegate/JobsSceneDelegateDemoVC/JobsSceneDelegateDemoVC.swift>) |
| 📳 动作切换 App 图标 | `JobsMotionAppIconDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@动作切换App图标/JobsMotionAppIconDemoVC.swift>) |
| 📸 截屏后 Tips 提示 | `JobsScreenshotTipsDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotTipsDemoVC.swift>) |
| 🙈 禁止截屏：敏感内容保护 | `JobsScreenshotProtectionDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotProtectionDemoVC.swift>) |
| 📱 全局横竖屏切换 | `JobsLandscapeSwitchDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLandscapeDemoVC/JobsOCParityLandscapeDemoVC.swift>) |
| 📋 系统剪贴板及粘贴提示 | `JobsClipboardCueDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityClipboardDemoVC/JobsOCParityClipboardDemoVC.swift>) |
| 📱 iOS Widget | `JobsWidgetDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@Widget/JobsWidgetDemoVC.swift>) |

### 2.4、JobsSwiftTimer系列衍生产品

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🐯 节流防抖 | `JobsWorkerDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@节流防抖/JobsWorkerDemoVC.swift>) |
| 🧠 任务中枢@TaskCenter | `TaskCenterComponentDemoVC` | 已接入 | [TimingGames.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任务中枢/TaskCenterComponentDemoVC.swift>) |
| ⏰ JobsSwiftTimer | `TimerDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@时间.swift>) |
| 🛠️ Jobs时间管理大师 | `JobsTimerMgrDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsTimerMgr/Demo@JobsTimerMgr.swift>) |
| 🎲 时时彩@单页面管理多个Timer | `JobsMultiTimerTableDemoVC` | 已接入 | [TimingGames.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@时时彩/Demo@时时彩.swift>) |
| 动态时钟图标｜顺/逆时针 | `JobsImageRotationDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsImageRotation/JobsImageRotationDemoVC.swift>) |
| 🏷️ 动效数字按钮 | `AnimatedButtonNumberDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@动效数字按钮/Demo@动效数字（按钮标题）.swift>) |
| 🐎 跑马灯 / 🛞 轮播图 | `JobsMarqueeDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@跑马灯轮播图.swift>) |
| 下拉头像为轮播图 | `JobsAvatarHistoryDemoVC` | 已接入 | [AvatarCarousel.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/AvatarCarousel.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@下拉头像历史/JobsAvatarHistoryDemoVC/JobsAvatarHistoryDemoVC.swift>) |
| 💥 倒计时按钮 | `JobsCountdownDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@倒计时.swift>) |
| 时钟 | `ClockDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@钟.swift>) |
| 🎲 抽奖轮盘@仿系统减速曲线 | `LuckyWheelDemoVC` | 已接入 | [TimingGames.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@抽奖轮盘/Demo@抽奖轮盘.swift>) |
| 🧧 红包雨 | `RedPacketRainDemoVC` | 已接入 | [TimingGames.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@红包雨/Demo@红包雨.swift>) |
| 💣 任意UIView.layer@导火索倒计时效果 | `JobsCountdownLayerDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任意UIView.layer倒计时/Demo@任意UIView（此例是UIButton）.swift>) |
| 系统进度条 | `JobsSysProgressDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@系统进度条+倒计时JobsTimer+进度（方向）模式/JobsSysProgressDemoVC.swift>) |
| 自定义进度条（进度值+前进方向） | `JobsProgressDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@自定义进度条（进度值+前进方向）/JobsProgressDemoVC.swift>) |

### 2.5、Label

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🏷️ 动效数字标签 | `AnimationEffectLabelDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@动效数字标签/Demo@动效数字（普通标签）.swift>) |
| 🏷️ UILabel+Scrolling｜四种定尺寸文字策略 | `UILabelScrollingDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@UILabel文字滚动/UILabelScrollingDemoVC.swift>) |
| 🏷️ UILabel / UIButton.titleLabel 表现列表 | `JobsLabelBehaviorDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelBehaviorDemoVC/JobsOCParityLabelBehaviorDemoVC.swift>) |
| 🏷️ 可交互自定义 Label | `JobsInteractiveLabelDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityInteractiveLabelDemoVC/JobsOCParityInteractiveLabelDemoVC.swift>) |
| • 带小圆点文本及对齐 | `JobsBulletTextDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityBulletTextDemoVC/JobsOCParityBulletTextDemoVC.swift>) |
| 🔄 UILabel 文字旋转 | `JobsLabelRotationDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelRotationDemoVC/JobsOCParityLabelRotationDemoVC.swift>) |

### 2.6、阿里巴巴矢量图标库

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| JobsIconfont｜图片、图标字体与文字字体 | `JobsIconfontDemoListVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontDemoListVC.swift>) |
| ↳ 远程图片与错误兜底 | `JobsIconfontDemoListVC.remoteImage` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontRemoteImageDemoVC.swift>) |
| ↳ 列表复用与防串图 | `JobsIconfontDemoListVC.reuse` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontReuseListDemoVC.swift>) |
| ↳ 缓存命中、清理与重载 | `JobsIconfontDemoListVC.cache` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontCacheDemoVC.swift>) |
| ↳ Icon Font / Unicode / UIImage | `JobsIconfontDemoListVC.iconFont` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontGlyphDemoVC.swift>) |
| ↳ 阿里妈妈文字字体 | `JobsIconfontDemoListVC.textFont` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontTextFontDemoVC.swift>) |

### 2.7、Pods集成@其他外源框架使用示例

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🔽 下拉三角小菜单 | `FSPopoverDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@FSPopoverView.swift>) |
| 🏞️ 利用第三方进行图片加载 | `PicLoadDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@图片加载/Demo@图片加载.swift>) |
| 🍚 选择器 | `BRPickerDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@BRPickerViewSwift.swift>) |
| 🌛 朋友圈@GKPhotoBrowserByUIKit | `GKPhotoBrowserByUIKitDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@UIKIit朋友圈ByGKPhotoBrowser/Demo@UIKIit朋友圈ByGKPhotoBrowser.swift>) |
| 🌛 朋友圈@GKPhotoBrowserByTexture | `GKPhotoBrowserByTextureSwiftSupportDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser.swift>) |
| 📖 Texture | `ComponentKitLikeKitchenSinkVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@Texture/Demo@Texture.swift>) |
| 📅 日历 | `LunarDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lunar.swift>) |
| 📊 Excel | `XLSXDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@XLSX/Demo@XLSX.swift>) |
| 🪵 PDF | `PDFDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@PDF.swift>) |
| 😝 PromiseKit | `PromiseKitDemoVC` | 已接入 | [UtilityExamples.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@PromiseKit/PromiseKitDemoVC.swift>) |
| 🧒 Lottie动画 | `LottieDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lottie.swift>) |
| ☠️ 骨架屏 | `SkeletonViewDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@骨架屏视图/Demo@骨架屏视图.swift>) |
| 🌹 弹出方式 | `SwiftEntryKitDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@SwiftEntryKit/Demo@SwiftEntryKit.swift>) |
| 💬 LiveChat | `LiveChatDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@LiveChat.swift>) |

### 2.8、Pods集成@网络请求适用示例

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🌍 JobsNetworking 公共网络接口 | `JobsNetworkingListDemoVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingListDemoVC.swift>) |
| ↳ Demo@ 请求接口.swift | `JobsNetworkingListDemoVC.requestAPI` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@请求接口(配置请求头).swift>) |
| ↳ Demo@ 上传文件.swift | `JobsNetworkingListDemoVC.uploadFile` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@上传文件(配置请求头).swift>) |
| ↳ Demo@ 同步并发请求.swift | `JobsNetworkingListDemoVC.concurrentRequests` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@同步并发请求(配置请求头).swift>) |
| ↳ Demo@ 下载文件到本地.swift | `JobsNetworkingListDemoVC.downloadToLocal` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@下载文件(配置请求头).swift>) |
| ↳ Demo@ 一般数据请求.swift | `JobsNetworkingListDemoVC.generalRequest` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@一般数据请求(配置请求头).swift>) |
| 🌍 JobsNetworking 本地模拟数据 | `JobsNetworkingDemoVC` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking本地模拟数据/VCs/JobsNetworkingDemoVC.swift>) |
| 🐒 猿题库网络请求框架@Objc | `YTKNetworkDemoVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ GET | `YTKNetworkDemoVC.GET` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ POST | `YTKNetworkDemoVC.POST` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ PUT | `YTKNetworkDemoVC.PUT` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ DELETE | `YTKNetworkDemoVC.DELETE` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ PATCH | `YTKNetworkDemoVC.PATCH` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ HEAD | `YTKNetworkDemoVC.HEAD` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ OPTIONS | `YTKNetworkDemoVC.OPTIONS` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ CONNECT | `YTKNetworkDemoVC.CONNECT` | 部分实现 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ TRACE | `YTKNetworkDemoVC.TRACE` | 部分实现 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↔️ WebSocket 双向通信 | `JobsWebSocketDemoVC` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@WebSocket/JobsWebSocketDemoVC/JobsWebSocketDemoVC.swift>) |
| 🛜 Moya网络请求框架 | `MoyaDemoVC` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Moya/Demo@Moya.swift>) |
| 🛜 Alamofire网络请求框架 | `AFDemoVC` | 已接入 | [NetworkLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Alamofire/Demo@Alamofire.swift>) |

### 2.9、Unity · Flutter

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🚀 Unity | `UnityDemoVC` | 已接入 · H5／App，微信端仅演练 | [宿主](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/EngineBridge.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Unity/Demo@Unity.swift>) |
| 🐦 Swift ➤ Flutter | `FlutterDemoVC` | 已接入 · H5／App，微信端仅演练 | [宿主](../JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/EngineBridge.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Flutter/Demo@Flutter.swift>) |

### 2.10、直播项目相关

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| ⏺️ 本地录制到系统相册 | `HKLocalRecordVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@本地录制到系统相册.swift>) |
| 🌘 直播间@滚动留言 | `LiveCommentDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@直播间滚动留言模块/Demo@直播间滚动留言模块.swift>) |
| 📺 直播推流 | `HKLiveVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@直播推流.swift>) |
| 📹 播放器@BMPlayer(🛜 网络流量监控) | `BMPlayerDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@BMPlayer/VC/Demo@BMPlayer.swift>) |
| 📹 播放器@PNPlayer | `PNPlayerDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@PNPlayer/Demo@PNPlayer.swift>) |

### 2.11、炫技特效

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🗜️ UITableViewCell的折叠效果 | `FoldTableDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@UITableViewCell的折叠效果/Demo@UITableViewCell的折叠效果.swift>) |
| 👛 钱包卡片效果 | `JobsWalletDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@钱包卡片效果/Demo@钱包卡片效果.swift>) |
| ☁️ 镂空特效 | `TransparentRegionVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@镂空特效/Demo@镂空特效.swift>) |
| 🧩 打马赛克 | `MosaicDemoListVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicDemoListVC.swift>) |
| ↳ 整图粗细马赛克 | `MosaicDemoListVC.wholeImage` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicWholeImageDemoVC.swift>) |
| ↳ 手势涂抹马赛克 | `MosaicDemoListVC.brush` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicBrushDemoVC.swift>) |
| 👍 长按点赞冒泡 | `JobsLongPressLikeDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@长按点赞冒泡/JobsLongPressLikeDemoVC.swift>) |
| 🔴 抖音双球刷新动画 | `JobsDouyinRefreshDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@抖音双球刷新动画/JobsDouyinRefreshDemoVC.swift>) |
| 🌍 球形特效（可拖动点选） | `SphereDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@球形特效（可拖动点选）/Demo@球形特效（可拖动点选）.swift>) |
| 🔘 不规则形状按钮 | `IrregularButtonDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@不规则形状按钮/Demo@不规则形状按钮.swift>) |
| 🃏 GXCard 式滑动卡片堆 | `JobsCardStackDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityCardStackDemoVC/JobsOCParityCardStackDemoVC.swift>) |
| ↕️ 指定 Y 区间拖动并吸附 | `JobsDockingScrollDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityDockingScrollDemoVC/JobsOCParityDockingScrollDemoVC.swift>) |
| 🧭 苹果滑动开锁@带骨架屏的呼吸效果 | `SlideToUnlockDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@苹果滑动开锁/Demo@苹果滑动开锁.swift>) |
| 🔒 手势解锁 | `GestureUnlockDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@九宫格手势解锁/Demo@九宫格手势解锁.swift>) |
| ⏱️ 仪表盘 | `FTDashboadDemoVC` | 已接入 | [Timers.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@仪表盘/Demo@仪表盘.swift>) |

### 2.12、实用UI@Sys

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🔘 按钮的替代解决方案 | `JobsButtonDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsButton/JobsButtonDemoVC.swift>) |
| 🔘 按钮 | `UIButtonDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@按钮.swift>) |
| 🔘 依据状态为按钮设置不同背景颜色 | `UIButtonBackgroundColorDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UIButton上背景色 ➤ state/Demo@UIButton上背景色 ➤ state.swift>) |
| 🌞 BaseWebView | `BaseWebViewDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@网页加载互动.swift>) |
| ✍️ UITextField | `UITextFieldDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入框.swift>) |
| ✍️ UITextView | `UITextViewDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入文本.swift>) |
| ✍️ 手写板｜本地保存与离开确认 | `JobsHandwritingDemoVC` | 已接入 | [InputLabs.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/InputLabs.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@手写板/JobsHandwritingDemoVC.swift>) |
| 🗄️ UITableView | `EmptyTableViewDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UITableView.swift>) |
| 🗄️ UITableView设置圆角和边距 | `UITableViewCellCornerDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UITableViewCell切圆角方案/UITableViewCellCornerDemoVC.swift>) |
| 🗄️ UICollectionView | `EmptyCollectionViewDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UICollectionView.swift>) |
| 💬 JobsSwiftComment | `JobsSwiftCommentDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftComment/JobsSwiftCommentDemoVC.swift>) |
| 🔍 JobsSwiftSearcher | `JobsSwiftSearcherDemoVC` | 已接入 | [InputLabs.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/InputLabs.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftSearcher/JobsSwiftSearcherDemoVC.swift>) |
| 👆 3D Touch / Context Menu | `JobsContextMenuDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityContextMenuDemoVC/JobsOCParityContextMenuDemoVC.swift>) |
| 😂 按钮完全覆盖在 Cell 上 | `JobsButtonCoverCellDemoListVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/JobsButtonCoverCellDemoListVC.swift>) |
| ↳ UITableViewCell 形式 | `JobsButtonCoverCellDemoListVC.tableView` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UITableViewCell上.swift>) |
| ↳ UICollectionViewCell 形式 | `JobsButtonCoverCellDemoListVC.collectionView` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UICollectionViewCell上.swift>) |
| 🧭 系统导航栏@富文本标题 | `JobsNavigationDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统导航栏.swift>) |

### 2.13、实用工具集

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🪲 JobsDebugPanel 调试面板与环境切换 | `JobsDebugPanelDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsDebugPanel/JobsDebugPanelDemoVC/JobsDebugPanelDemoVC.swift>) |
| 📢 本地通知 | `LocalNotificationDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@本地通知/LocalNotificationDemoVC.swift>) |
| 🧹 JobsSwiftRefresher | `JobsSwiftRefresherDemoVC` | 已接入 | [RefreshDirections.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/RefreshDirections.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftRefresher/Demo@JobsSwiftRefresher.swift>) |
| ⌨️ 键盘 | `KeyboardDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@键盘.swift>) |
| 📷 相机/相册/录像与照片滤镜 | `PhotoAlbumDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@相册选择/Demo@相册选择.swift>) |
| 🔐 图片加盐后转字符串存取 | `JobsSaltedImageStoreDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParitySaltedImageDemoVC/JobsOCParitySaltedImageDemoVC.swift>) |
| 🎲 随机数测试模块 | `JobsRandomNumberDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityRandomNumberDemoVC/JobsOCParityRandomNumberDemoVC.swift>) |
| 🌍 JobsSwiftCountryCodeCtrl | `JobsSwiftCountryCodeCtrlDemoVC` | 已接入 | [UtilityExamples.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCountryCodeCtrl/JobsSwiftCountryCodeCtrlDemoVC.swift>) |
| 📅 JobsSwiftCalendar | `JobsSwiftCalendarDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCalendar/JobsSwiftCalendarDemoVC.swift>) |
| 📊 JobsSwiftExcel｜任意冻结列与四种文字策略 | `JobsSwiftExcelDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftExcel/JobsSwiftExcelDemoVC.swift>) |
| 🔥 JobsSwiftPatch | `JobsSwiftPatchDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftPatch/JobsSwiftPatchDemoVC.swift>) |
| 🕹️ ControlEvents | `JobsControlEventsDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@控制层回调.swift>) |
| ➕ 数字步进输入 | `JobsSwiftNumberStepperDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftNumberStepper/JobsSwiftNumberStepperDemoVC.swift>) |
| 图形验证码 | `JobsSwiftGraphicCaptchaDemoVC` | 已接入 | [UtilityExamples.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) · [Validation](../JobsByUniPackages/JobsUniValidation/README.md) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftGraphicCaptcha/JobsSwiftGraphicCaptchaDemoVC.swift>) |
| 🌍 JobsTabBarCtrl | `TabBarDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@自定义TabBar/Demo@自定义TabBar.swift>) |
| 🏷️ Toast | `ToastDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@弹出提示.swift>) |
| ⚠️ 系统的弹出框 | `UIAlertDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统弹出框.swift>) |
| 🐎 二维码/条形码 | `QRCodeDemoVC` | 已接入 | [BarcodeDemo.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/BarcodeDemo.vue) · [Barcode](../JobsByUniPackages/JobsUniBarcode/README.md) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@生成二维码和条形码.swift>) |
| 👮 中国大陆公民身份证号码校验 | `CNIDDemoVC` | 已接入 | [UtilityExamples.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue) · [Validation](../JobsByUniPackages/JobsUniValidation/README.md) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@中国大陆居民身份证验证/Demo@中国大陆居民身份证验证.swift>) |
| 🧧 TraitChange | `TraitChangeDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@测试UITraitChange.swift>) |
| 🚀 JobsOpen | `JobsOpenDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@打开模块.swift>) |
| SnapKit 约束动画 | `SnapKitAnimationDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/SnapKitAnimationDemoVC.swift>) |

### 2.14、一些常见功能模块页面

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 消息 | `MessageListDemoVC` | 已接入 | [SocialLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/SocialLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/经典的消息页面/MessageListDemoVC.swift>) |
| 📝 图文发帖编辑与草稿存取 | `JobsPostDraftDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityPostDraftDemoVC/JobsOCParityPostDraftDemoVC.swift>) |
| 🔥 编辑个人资料 | `LGOEditProfileDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/编辑个人资料/VC/LGOEditProfileDemoVC.swift>) |
| 🏠 首页联动 | `HomeLinkageDemoListVC` | 子目录 | [路由页](../src/pages/demo/index.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/HomeLinkageDemoListVC.swift>) |
| ↳ 🏠 首页联动 | `HomeLinkageDemoListVC.cashback` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |
| ↳ 🧭 首页联动切换子页面@Pod | `HomeLinkageDemoListVC.linkageMenu` | 待移植，子目录仅显示标题 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@补充资料与示例/Demo@首页联动切换子页面/JobsSwiftLinkageMenuViewDemoVC.swift>) |
| 🔑 JobsAppDoor｜双风格认证 | `JobsAppDoorDemoVC` | 已接入 | [BusinessLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@注册登陆（JobsAppDoor）/Demo@注册登陆（JobsAppDoor）.swift>) |

### 2.15、JXSegmentedView

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 首页联动 | `CashbackRootVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |

### 2.16、富文本/普通文本处理

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 📚 Markdown 文档浏览器 | `JobsMarkdownDocumentsDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@JobsSwiftMarkdown/JobsMarkdownDocumentsDemoVC.swift>) |
| 🌋 富文本 | `RichTextDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@富文本/Demo@富文本.swift>) |
| 🌋 普通文本和富文本的融合数据类型 | `JobsTextDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@JobsText.swift>) |
| 🗜️ 字符串压缩、解压 | `JobsStringCompressionDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) · [TextArchive](../JobsByUniPackages/JobsUniTextArchive/README.md) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityStringCompressionDemoVC/JobsOCParityStringCompressionDemoVC.swift>) |

### 2.17、安全推页面（高度自定义）

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🧩 UIView支持上下左右Push和原路返回 | `JobsViewPushDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) · [Touch](../JobsByUniPackages/JobsUniTouch/README.md) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsViewPush/JobsViewPushDemoVC.swift>) |
| 🗂️ 侧滑抽屉：方向、比例与跟随模式 | `JobsSideDrawerDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsSideDrawer/JobsSideDrawerDemoVC.swift>) |
| ⛑️ 支持上下左右安全Push和原路返回 | `SafetyPushDemoVC` | 已接入 | [MoreControls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Push/Demo@支持上下左右安全Push和原路返回.swift>) |
| ⛑️ 安全Present | `SafetyPresentDemoVC` | 已接入 | [Controls.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Present/Demo@安全Present.swift>) |

### 2.18、其他

| UIKit 目录 | 控制器 ID | 状态 | uni-app 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 📦 本地 SPM 综合能力 | `SwiftPackageManagerDemoVC` | 待移植 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@其他/Demo@SwiftPackageManager/SwiftPackageManagerDemoVC.swift>) |
| 🛢️ 解码 | `SafeCodableDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@解码.swift>) |
| ❄️ 雪花算法 | `SnowflakeDemoVC` | 已接入 | [ToolsLab.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Snowflake.swift>) |

### 2.19、<span id="media-grid">基础功能与导航容器</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 入口 | 路由 ID | 状态 | uni-app 源码 |
| --- | --- | --- | --- |
| 九宫格 | `JobsMediaGridDemoVC` | 已接入，编辑和只读共用跨端组件 | [MediaGridDemo.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue) · [MediaGrid](../JobsByUniPackages/JobsUniMediaGrid/README.md) |
| 朋友圈 | `JobsMediaGridMomentsDemoVC` | 已接入，样例动态复用只读九宫格 | [MediaGridDemo.vue](../JobsByUniPackages/JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue) |

<a id="🔚" href="#前言">返回首页</a>
