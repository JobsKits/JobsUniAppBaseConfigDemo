# [**Vue 3**](https://vuejs.org/)@[**uni-app**](https://uniapp.dcloud.net.cn/)<font color=red>靶场项目</font>蓝皮书📘

[![uni-app · H5 · WeChat · App](https://img.shields.io/badge/uni--app-H5%20%C2%B7%20WeChat%20%C2%B7%20App-0369a1)](./package.json) [![Vue](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.dependencies.vue&label=Vue&color=0f766e&logo=vuedotjs&logoColor=white)](./package.json) [![Vite](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.devDependencies.vite&label=Vite&color=6554b9&logo=vite&logoColor=white)](./package.json) [![Node.js](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.engines.node&label=Node.js&color=32733c&logo=nodedotjs&logoColor=white)](./package.json) [![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsUniAppBaseConfigDemo/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/actions/workflows/ci.yml?query=branch%3Amain) [![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsUniAppBaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo) [![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsUniAppBaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/forks) [![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsUniAppBaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/issues) [![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsUniAppBaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/pulls) [![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsUniAppBaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/commits/main/) [![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsUniAppBaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo) [![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsUniAppBaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/tree/main)

![Jobs出品，必属精品](./.github/assets/JobsUniAppBaseConfigDemo.gif)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、功能实验室导览](#demo-guide)
  - [1.1、模块与路由](#architecture)
  - [1.2、数据库入口怎么选](#example-flow)
- [二、本地运行](#getting-started)
  - [2.1、JobsMobileDB 消息演示](#jobs-mobile-db)
  - [2.2、H5 局域网互聊与巡检](#websocket-chat)
- [三、编译回归](#jobs-toc-heading-8)
- [四、持续集成 GitHub Actions](#github-actions)
- [五、项目规模与依赖](#inventory)
  - [5.1、源码构成](#code-size)
  - [5.2、直接依赖](#dependencies)
- [六、父仓定位与开发工具](#repository)
  - [6.1、ScriptsByAI.command](#jobs-toc-heading-14)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：128（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[项目官网](./.官网/index.html) · [交互体验](./.官网/index.html#lab) · [依赖数据](./.官网/Dependencies/graph.json) · [更新及校验](./.官网/README.md) · [项目规约](./AGENTS.md) · [Fastlane 任务菜单](./Scripts/fastlane/README.md) · [Windows 任务菜单](./Scripts/fastlane/【WindowsOS】🚀Fastlane.ps1/README.md) · [Pages 目标地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/)

[**Vue 3**](https://vuejs.org/) + [**uni-app**](https://uniapp.dcloud.net.cn/) 功能实验室。首页、目录、搜索、侧栏、设置和主题以 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) Demo 为基准。工程可本地编译 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)、[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)和原生 App 所需的 [**uni-app**](https://uniapp.dcloud.net.cn/) 资源。

## 一、<span id="demo-guide">功能实验室导览</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

从「Unity · Flutter」打开 [Unity WebGL](./.官网/index.html#lab/UnityDemoVC) 或 [Flutter Web](./.官网/index.html#lab/FlutterDemoVC)。先点「演练 +1」，再切到 Web 点「发送 +1」，宿主回执应从 1 变为 2。独立网页双向消息仍从 `JobsMicroApplicationDemoVC` 进入。

[宿主回调](./JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/EngineBridge.vue)与[内嵌页](./src/static/jobs-bridge.html)在本次会话内计数。官网只提供离线演练。实际联调请在工程中打开 Demo，填入支持 `jobs.v1` 的 HTTPS 构建地址，连接后再发送。开发机默认回环端口为 Unity 8766、Flutter 8767，真机请使用设备可访问的 HTTPS 地址。微信小程序端仅演练协议。

在 `JobsUniAppBaseConfigDemo` 里，最快的入门方式是先跑网页端，搜索「九宫格」体验媒体编辑，再打开「数据库」比较不同平台的存储。切到小程序后可以继续试键值读写，要验证原生 SQL 表则换到启用了对应模块的 App。相同的目录 ID 将首页、检索结果和示例源码串在一起。

点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。

[组件官网](./JobsByUniPackages/.官网/index.html) · [12 个包与接入示例](./JobsByUniPackages/README.md) · [项目规约](./AGENTS.md) · [官网维护](./Scripts/Tools/ComponentSites/README.md)

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<./JobsByUniPackages/JobsUniDemos/src/Sections/README.md>)。

本项目由 Jobs 维护，面向需要对照各端实现、复用组件和测试交互的开发者。[本地运行](#getting-started) · [持续集成与制品](#github-actions) · [项目规模](#inventory) · [父仓与脚本](#repository)

默认开屏使用本地图片，结束后首页展开第一组。长按组头进入排序，长按功能行可置顶。右上角打开搜索或切换主题和语言，左侧抽屉可查看设备信息、崩溃日志、最近使用和设置。[日志模块](./JobsByUniPackages/JobsUniDiagnostics/src/index.ts)把本机脚本错误和示例分开展示，保留最近 24 条真实记录，清空要确认。宿主原生崩溃由宿主诊断。

| 想练习的功能 | 首页搜索词与操作 | 实现位置与平台要求 |
| --- | --- | --- |
| 本地数据库 | 搜索 `UniStorageDemo`，新增记录后重新打开。对比 `UniIndexedDBDemo` 的年龄索引和 `UniAppSQLiteDemo` 的 SQL 表 | [StorageLab](./JobsByUniPackages/JobsUniDemos/src/Sections/database/StorageLab.vue)分发各端实现，另有 [H5 离线消息](#jobs-mobile-db) |
| 跨页面媒体交互 | 「九宫格」编辑和预览本地资源，「朋友圈」复用只读网格。「下拉头像为轮播图」可打开[媒体来源菜单](./JobsByUniPackages/JobsUniMediaSourceSheet/README.md) | [九宫格演示](./JobsByUniPackages/JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue) · [媒体组件](./JobsByUniPackages/JobsUniMediaGrid/README.md)。相机与相册按目标端授权 |
| 常见业务页面 | 搜索「消息」，用[进阶列表](./JobsByUniPackages/JobsUniAdvancedList/README.md)切换列表和网格，试编辑多选。在「图文发帖编辑与草稿存取」保存草稿后重开 | [BusinessLab](./JobsByUniPackages/JobsUniDemos/src/Sections/shared/BusinessLab.vue)本地演示发帖、资料和认证交互 |
| 计时、输入和交互 | 对照节流防抖、倒计时、进度条和列表计时，体验手写板、空列表与滑动解锁 | [计时](./JobsByUniPackages/JobsUniDemos/src/Sections/timers/Timers.vue) · [输入](./JobsByUniPackages/JobsUniDemos/src/Sections/shared/InputLabs.vue) · [控件](./JobsByUniPackages/JobsUniDemos/src/Sections/shared/Controls.vue) |
| 网络与微应用 | 比较公共接口和本地响应，再做[双向互聊](#websocket-chat)。微应用可试消息桥接、账号切换和沙箱路径 | [NetworkLab](./JobsByUniPackages/JobsUniDemos/src/Sections/networking/NetworkLab.vue) · [ContainerLab](./JobsByUniPackages/JobsUniDemos/src/Sections/micro-apps/ContainerLab.vue)。小程序域名、App 模块与浏览器能力分端核对 |

[设置](./src/pages/settings/index.vue)默认语言和主题跟随系统。返回时默认收缩分组并回顶。[JobsUniShell](./JobsByUniPackages/JobsUniShell/README.md) 的[偏好模块](./JobsByUniPackages/JobsUniShell/src/preferences.ts)用 `uni.setStorageSync` 将分组顺序、置顶、主题、语言和时钟选项写入 `jobs.uni.shell.prefs.v1`。最近使用按 ID 去重保存 25 条，搜索历史保存 16 条，均保存在当前运行环境。

点首页右上角功能菜单的主题按钮，可选跟随系统、白天或黑夜。也可在设置页逐次点击主题行循环切换。手动选择不随系统变色，切回跟随系统后立即采用当前外观。浏览器禁止站点存储时，主题仅在当前页面生效。TraitChange 的外观按钮只改变示例卡片，媒体全屏预览、二维码和内容图案保留固有颜色。

在首页右上角或设置中选择简体中文、繁體中文、藏语、英语、日语、法语、西班牙语、德语、俄语、韩语或 Tagalog。跟随系统时按语言偏好顺序取首个支持的语种，手动选择后优先使用已保存的语言。可用当前语言搜索九宫格、朋友圈等条目，也可以直接搜索控制器 ID。

### 1.1、<span id="architecture">模块与路由</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[pages.json](./src/pages.json)只登记首页、搜索、设置、Demo、侧栏目的页这 5 个页面路径。首页和搜索调用 [openDemo](./src/routeUi.ts)，把编码后的 ID 带给[通用详情页](./src/pages/demo/index.vue)。详情页查到子目录就展示下级列表，查到叶子则由 [DemoScreen.vue](./JobsByUniPackages/JobsUniDemos/DemoScreen.vue)选择组件。新增同类实验时先核对[目录 ID](./JobsByUniPackages/JobsUniCatalog/src/catalog.ts)和[分发映射](./JobsByUniPackages/JobsUniDemos/src/index.ts)。

[12 个私有包](./JobsByUniPackages/README.md)使用 `private: true`，以 `@jobs-uni/*` 名称从工程内安装和引用。[共用 Demo](./JobsByUniPackages/JobsUniDemos/README.md) 沿用 <u>[**Swift**](https://www.swift.org/)</u> [控制器 ID](./JobsByUniPackages/JobsUniCatalog/README.md)，[**uni-app**](https://uniapp.dcloud.net.cn/) 数据库使用独立路由 ID。

```mermaid
flowchart TD
    A["src/main.ts 与 App.vue"] --> B["pages.json · 页面入口"]
    B --> C["home 与 search"]
    C --> D["JobsUniCatalog · catalog.ts"]
    C --> E["JobsUniShell · 偏好与主题"]
    C --> F["routeUi.ts · openDemo"]
    F --> G["pages/demo/index.vue"]
    G --> H["JobsUniDemos · DemoScreen.vue"]
    H --> I["媒体网格、来源菜单与进阶列表"]
    H --> J["条码、文本压缩、输入校验、存储与触点"]
    A --> K["诊断日志"]
    I --> L["触点与命中判断"]
```

### 1.2、<span id="example-flow">数据库入口怎么选</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

首页「数据库」提供 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) [**IndexedDB**](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API)、App [**SQLite**](https://www.sqlite.org/)、[**uni Storage**](https://uniapp.dcloud.net.cn/api/storage/storage.html) 键值持久化和 JobsMobileDB 消息演示。App 实测 [**SQLite**](https://www.sqlite.org/) 需使用带 [**SQLite**](https://www.sqlite.org/) 模块的 [**iOS**](https://developer.apple.com/ios/) 或 [**Android**](https://developer.android.com/) 应用容器。测试时使用同一平台、账号和应用数据目录，切换端或清理存储后需要重新准备样例。

```mermaid
flowchart TD
    A["数据库分组"] --> B{"DemoScreen.vue 根据 ID 分发"}
    B -->|键值| C["uni Storage · 当前端本地存储"]
    B -->|对象仓库| D["IndexedDatabase.ts · H5"]
    B -->|原生 SQL| E["AppSQLiteDatabase.ts · App 模块"]
    B -->|离线消息| F{"MobileDB.vue 在 H5 运行？"}
    F -->|是| G["检查浏览器支持并加载数据库"]
    F -->|否| H["显示运行条件"]
```

## 二、<span id="getting-started">本地运行</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- **运行时**　[**Node.js**](https://nodejs.org) ≥22.12，CI 使用 26.13.1。
- **前端**　[**Vue**](https://vuejs.org/) 3.4.21、[**TypeScript**](https://www.typescriptlang.org/) 5.4.5、[**Vite**](https://vite.dev/) 5.2.8。
- **跨端编译**　[**DCloud**](https://www.dcloud.io/) [**Vue 3**](https://vuejs.org/) 编译器 `3.0.0-5030420261029002`。
- **依赖**　安装时使用 [package-lock.json](./package-lock.json)。

```bash
npm ci
npm run dev:h5
```

`npm ci` 会自动执行 [postinstall](./Scripts/Tools/Postinstall/postinstall.mjs)，检查私有包托管位置、应用入口、平台清单和图标。[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)开发使用 `npm run dev:mp-weixin`，开发者工具导入 `dist/dev/mp-weixin`。发布到[**微信**](https://weixin.qq.com/)时使用自己的小程序 AppID、工具权限与网络域名配置。

### 2.1、<span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[**npm**](https://www.npmjs.com/) 根据[依赖声明](./package.json)安装[本地包](./Packages/JobsMobileDB/package.json)。[**Vite**](https://vite.dev/) 在[构建配置](./vite.config.ts)加载插件，页面用 `loadDemo()` 打开同版演示模块。

首页「数据库 → JobsMobileDB · [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)」直达[演示页](./JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.vue)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

通过 [**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 或 `localhost` 打开。浏览器须支持 [**WebAssembly**](https://webassembly.org/) [**JSPI**](https://v8.dev/blog/jspi)、[**Web Locks**](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 和 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)。[演示逻辑](./Packages/JobsMobileDB/Assets/Demo.mjs)按需启动同源 [**Worker**](https://developer.mozilla.org/en-US/docs/Web/API/Worker)，参见[通信实现](./Packages/JobsMobileDB/Assets/Worker.mjs)，操作完成后关闭库。静态服务须按 `text/javascript` 与 `application/wasm` 提供 `.mjs`、`.wasm`。清除站点存储会删除样例。[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)和原生 App 只显示运行条件，不加载浏览器核心。

安装 [**Google Chrome**](https://www.google.com/chrome/)，运行 `npm run build:h5` 后执行 `node Scripts/Tools/jobs-mobile-db.mjs`。脚本从首页开始，使用临时浏览器配置核对重载、翻页、账号隔离与重置。查看[操作记录](./.项目相关报告/JobsMobileDB/Chrome.json)、[实屏截图](./.项目相关报告/JobsMobileDB/Chrome.png)、[核心源码包](./.项目相关报告/JobsMobileDB/Source.tar.gz)和[许可](./.项目相关报告/JobsMobileDB/LICENSE)。

### 2.2、<span id="websocket-chat">[**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) 局域网互聊与巡检</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

先运行 [websocket_chat](https://github.com/JobsKits/JobsSwiftBaseConfigDemo/blob/main/Scripts/tools/【MacOS】websocket_chat.command/README.md)，再打开网页。在首页搜索 `JobsWebSocketDemoVC` 打开「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。[**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) 的 [**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 页面会用当前网页主机名和端口 `8765` 填好聊天地址。App 请填写终端打印的地址，小程序需使用已配置合法域名的 WSS 服务。聊天服务在另一台电脑或使用其他端口时，填写终端打印的地址。点「连接」后在页面和终端双向发送文本。离开页面会关闭当前连接，会话记录保留在当前页面内存。[**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 页面须使用 `wss://` 服务。

其他设备访问网页时，从工程目录运行 `npm run dev:h5 -- --host 0.0.0.0`，再用同一局域网内的设备打开开发终端显示的 Network 地址。网页开发服务与聊天服务各自运行。

已安装 [**Google Chrome**](https://www.google.com/chrome/) 和 [**Dart**](https://dart.dev) 时，执行 `npm run automation` 启动 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)、打开正常路由，并通过真实 `websocket_chat` 双向收发、主动断开和采集截图。步骤记录、浏览器异常、截图及子进程日志写到 `build/Automation/` 下本次运行目录。单独检出时用 `JOBS_WEBSOCKET_CHAT_TOOL` 指定 [**Dart**](https://dart.dev) 脚本路径。 [**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)与原生 App 需要各自的运行容器和实机验证。 [巡检脚本](./Scripts/Tools/browser-inspection.mjs)

## <span id="jobs-toc-heading-8" data-jobs-toc="v2">三、编译回归 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

```bash
npm run check:all
npm run test:h5
npm run test:themes
npm run test:locales
npm run sites:check
```

`check:all` 依次检查安装路径、类型、逐包隔离打包、文档示例、测试和三端产物。需要单独复核时用 `npm run check:packages`、`npm run test:packages` 或 `npm run check:catalog`。三端单独编译分别执行 `npm run build:h5`、`npm run build:mp-weixin`、`npm run build:app`。浏览器检查使用本机 [**Chrome**](https://www.google.com/chrome/)。

[浏览器回归](./Tests/h5-smoke.mjs)读取已构建的 H5 产物。切换 iPad 横竖屏尺寸、320 像素窄窗和手机尺寸，检查页面无横向溢出且悬浮时间不遮挡首组标题。修改应用后先运行 `npm run build:h5` 或 `npm run check:all`。

[主题回归](./Tests/h5-themes.mjs)从首页选择三种模式并刷新。固定模式配相反的系统外观，跟随系统在每个已打开的页面执行浅色 → 深色 → 浅色。另查[设置、抽屉、搜索与弹层](./Tests/h5-theme-panels.mjs)。逐项记录和抽样截图写入 `build/themes/`，可用 `JOBS_THEME_LOGS` 指定其他目录。

[多语言回归](./Tests/h5-locales.mjs)默认从首页切换 11 种语言，刷新后逐一进入并返回 170 个入口。只查英语和藏语可运行 `npm run test:locales -- en bo`。逐页文本与部分截图默认写入 `build/locales/`，可用 `JOBS_LOCALE_LOGS` 指定其他目录。

| 平台 | 编译输出与使用方式 |
| --- | --- |
| [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) | 将 `dist/build/h5` 部署到静态服务器，在 iPad 上用 Safari 打开网页，旋转屏幕或调整分屏宽度即可查看布局变化 |
| [**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/) | `dist/build/mp-weixin`，导入[**微信**](https://weixin.qq.com/)开发者工具 |
| App | `npm run build:app` 在 `dist/build/app` 生成 [**iOS**](https://developer.apple.com/ios/) 与 [**Android**](https://developer.android.com/) 宿主资源，并附上 [Info.plist](./src/Info.plist)。[打包清单](./src/manifest.json)按 [DCloud 设备类型](https://uniapp.dcloud.net.cn/collocation/manifest-app)设为 `universal`，同时支持 iPhone 和 iPad。[HBuilderX 云端打包](https://uniapp.dcloud.net.cn/tutorial/app-nativeresource-ios)时合并方向与窗口配置。离线组包时将这些配置合进原生宿主，并在 Xcode 选择 iPhone 和 iPad 两种设备 |

## 四、<span id="github-actions">持续集成 [**GitHub Actions**](https://docs.github.com/actions)</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[uni-app Demo CI](./.github/workflows/ci.yml) · [查看运行记录与下载制品](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/actions/workflows/ci.yml)

推送到 `main`、向 `main` 发起拉取请求或手动运行时，子仓在 `ubuntu-24.04` 上使用 [**Node.js**](https://nodejs.org) 26.13.1。没有路径过滤，只改文档也会触发。同一工作流、同一引用的新运行会取消进行中的旧运行。

| 阶段 | 检查与输出 |
| --- | --- |
| 安装 | `npm ci --no-audit --no-fund` 读取锁文件，自动运行 `postinstall` 校验工程内的包与入口 |
| 类型与组件 | `npm run typecheck`、`npm run check:packages`、`npm run test:packages` 验证实际调用、跨包边界、公开示例、[目录](./Tests/catalog.test.mjs)、存储迁移与组件交互 |
| H5 | `npm run build:h5` 后检查 `index.html`、`static/jobs-container/microapp.html` 和 `static/jobs-container/offline/worker.js` 均非空 |
| 微信小程序 | `npm run build:mp-weixin` 后检查 `app.json` 和 `app.js` |
| App 资源 | `npm run build:app` 后检查 `manifest.json` 和 `app-service.js` |
| 产物与站点 | 检查平台分包，导出组件站，验证 [H5](./Tests/h5-smoke.mjs) 和 [离线目录](./Scripts/Tools/ComponentSites/Check.mjs)。推送 `main` 或在该分支手动勾选 `publish_sites` 时合并主站并请求 Pages 部署 |
| 归档 | 三端通过后合并上传到 `jobs-uni-app-builds`。无论成败都尝试保存已有日志到 `jobs-uni-app-build-logs`，制品和日志保留 7 天 |

[父仓 uni-app 工作流](https://github.com/JobsKits/JobsBaseConfig/blob/main/.github/workflows/uni-app-demo-build.yml)在相关路径变更或手动触发时按父仓记录的提交检出本仓及 RN，额外对照两端的共用分组。独立检出本仓时缺少同级 RN 源码，[这项测试会跳过](./Tests/catalog.test.mjs)。App 资源需继续交给原生打包工具组装。[DCloud CLI 平台说明](https://uniapp.dcloud.net.cn/worktile/CLI.html)

小程序预览、App 签名安装、相机授权和设备交互仍需在对应容器验证。

## 五、<span id="inventory">项目规模与依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

截至 2026-12-31，[目录](./JobsByUniPackages/JobsUniCatalog/src/catalog.ts)共 19 组、145 个一级项和 25 个二级项。按路由 ID 算，170 条中有 6 个子目录、120 个已接入实验、2 个部分实现（`CONNECT`、`TRACE`）和 42 个待移植项。以 [demoRoutes 和 partialDemoRoutes](./JobsByUniPackages/JobsUniDemos/src/index.ts)核对接入状态。

搜索 [JobsRemoteKits](./JobsByUniPackages/JobsUniDemos/src/Sections/networking/RemoteKits.vue) 进入离线授权练习。先开始共享，再申请、允许、收回控制。点击画布核对操作结果。当前在 H5 端验证。

### 5.1、<span id="code-size">源码构成</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

> 本工程提供客户端实验，无独立后端服务。按源码物理行统计。业务含宿主与本地包的 TS、Vue 和 CSS。脚本含站点源码、构建与工作流。排除静态资源、文档、生成的官网、依赖与外部包。

| 类别 | 文件数 | 行数 | 行数占比 |
| --- | ---: | ---: | ---: |
| 业务与页面 | 61 | 10096 | 75.53% |
| 测试 | 7 | 726 | 5.43% |
| 配置与脚本 | 21 | 2545 | 19.04% |

```mermaid
pie showData
    title 源码行数分布
    "业务与页面" : 10096
    "测试" : 726
    "配置与脚本" : 2545
```

### 5.2、<span id="dependencies">直接依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

按根 [package.json](./package.json) 的运行与开发依赖去重，列出 17 个外部直接包，版本、许可按已入库的 [package-lock.json](./package-lock.json) 记录。均来自公开 npm 源。项目内的[私有工作区](./JobsByUniPackages/) 随仓提供，版本为 `1.0.0`，未单列许可。[JobsMobileDB](./Packages/JobsMobileDB/package.json) 使用随仓的 `0.1.0-dev` 本地包（Apache-2.0）。

| 用途 | 锁定版本 | 许可 |
| --- | --- | --- |
| 浏览器自动巡检 | `playwright` 1.65.1 | Apache-2.0 |
| 组件、翻译与构建 | `vue` 3.4.21、`vue-i18n` 9.14.5、`vite` 5.2.8、`vue-tsc` 2.0.29 | MIT |
| 跨端运行 | `@dcloudio/uni-app`、`@dcloudio/uni-app-plus`、`@dcloudio/uni-components`、`@dcloudio/uni-h5`、`@dcloudio/uni-mp-weixin` 均为 `3.0.0-5030420261029002` | Apache-2.0 |
| 跨端编译 | `@dcloudio/uni-cli-shared`、`@dcloudio/uni-stacktracey`、`@dcloudio/vite-plugin-uni` 均为 `3.0.0-5030420261029002` | Apache-2.0 |
| 跨端类型 | `@dcloudio/types` 3.4.31 | Apache-2.0 |
| 类型检查 | `typescript` 5.4.5 | Apache-2.0 |
| 组件隔离打包与测试 | `@vitejs/plugin-vue` 5.2.4、`esbuild` 0.20.2 | MIT |

[条码包](./JobsByUniPackages/JobsUniBarcode/package.json)使用 `jsbarcode` 3.12.3 和 `qrcode-generator` 2.0.4（MIT）。[文本压缩包](./JobsByUniPackages/JobsUniTextArchive/package.json)使用 `pako` 2.2.0（MIT AND Zlib）和开发类型 `@types/pako`。文档站使用[独立开发依赖](./Scripts/Tools/ComponentSites/package.json)，不随应用打包。

## 六、<span id="repository">父仓定位与开发工具</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

可单独检出本仓，也可以在 [JobsBaseConfig](https://github.com/JobsKits/JobsBaseConfig) 中按[子模块登记](https://github.com/JobsKits/JobsBaseConfig/blob/main/.gitmodules)定位。`path` 是本地目录，`url` 是固定克隆地址，`branch` 指定跟踪分支。复现父仓的版本需要子仓可取得父仓记录的那次提交。

```ini
[submodule "JobsBaseConfig@JobsUniAppBaseConfigDemo"]
    path = JobsBaseConfig@JobsUniAppBaseConfigDemo
    url = https://github.com/JobsKits/JobsUniAppBaseConfigDemo
    branch = main
```

| 父仓来源 | 默认子模块地址 |
| --- | --- |
| [GitHub · JobsKits](https://github.com/JobsKits/JobsBaseConfig) | [JobsUniAppBaseConfigDemo](https://github.com/JobsKits/JobsUniAppBaseConfigDemo) |
| [Gitee · JobsGo](https://gitee.com/JobsGo/JobsBaseConfig) | 仍指向 [GitHub 上的子仓](https://github.com/JobsKits/JobsUniAppBaseConfigDemo)，本地另配的 [Gitee 远端](https://gitee.com/JobsGo/jobs-uni-app-base-config-demo)需单独选择 |

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

### <span id="jobs-toc-heading-14" data-jobs-toc="v2">6.1、[ScriptsByAI.command](./Scripts/ScriptsByAI.command/ScriptsByAI.command) <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

> **用途**　根据[本仓清单](./Scripts/ScriptsByAI.command/Skills.list)安装或更新项目级 Agent Skills，启动 Demo 时可以跳过。

- 在仓库根目录运行脚本，查看同步范围。回车继续，`Ctrl+C` 取消。
- 检查 Node.js 22.20 及以上、`npx`、`skills` CLI 和 [**Git**](https://git-scm.com/) 后，联网获取 [JobsSkills](https://github.com/JobsKits/JobsSkills) 默认分支的内容。
- 同步到 `.agents/skills/`，将实际提交写入 `skills-lock.json`。失败时按终端提示查看临时日志。[参数与安装范围](./Scripts/ScriptsByAI.command/README.md)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
