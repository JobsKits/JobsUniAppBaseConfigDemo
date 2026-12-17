# <span id="前言">JobsUniAppBaseConfigDemo</span>

[![uni-app · H5 · WeChat · App](https://img.shields.io/badge/uni--app-H5%20%C2%B7%20WeChat%20%C2%B7%20App-0369a1)](./package.json)
[![Vue](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.dependencies.vue&label=Vue&color=0f766e&logo=vuedotjs&logoColor=white)](./package.json)
[![Vite](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.devDependencies.vite&label=Vite&color=6554b9&logo=vite&logoColor=white)](./package.json)
[![Node.js](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsUniAppBaseConfigDemo/main/package.json&query=%24.engines.node&label=Node.js&color=32733c&logo=nodedotjs&logoColor=white)](./package.json)
[![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsUniAppBaseConfigDemo/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/actions/workflows/ci.yml?query=branch%3Amain)<br>
[![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsUniAppBaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo)
[![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsUniAppBaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/forks)
[![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsUniAppBaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/issues)
[![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsUniAppBaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/pulls)
[![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsUniAppBaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/commits/main/)
[![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsUniAppBaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo)
[![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsUniAppBaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/tree/main)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

[toc]

[**Vue 3**](https://vuejs.org/) + [**uni-app**](https://uniapp.dcloud.net.cn/) 功能实验室。首页、目录、搜索、侧栏、设置和主题以 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) Demo 为基准。工程可本地编译 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)、[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)和原生 App 所需的 [**uni-app**](https://uniapp.dcloud.net.cn/) 资源。

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<JobsByUniPackages/JobsUniDemos/src/Sections/README.md>)。

## 一、本地运行 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 项目 | 工具链 |
| --- | --- |
| 运行时 | [**Node.js**](https://nodejs.org) ≥22.12，CI 使用 26.13.1 |
| 前端 | [**Vue**](https://vuejs.org/) 3.4.21、[**TypeScript**](https://www.typescriptlang.org/) 5.4.5、[**Vite**](https://vite.dev/) 5.2.8 |
| 跨端编译 | [**DCloud**](https://www.dcloud.io/) [**Vue 3**](https://vuejs.org/) 编译器 `3.0.0-5030420261029002` |
| 依赖 | 安装时使用 [package-lock.json](./package-lock.json) |

```bash
npm ci
npm run dev:h5
```

`npm ci` 会自动执行 [postinstall](./Scripts/Tools/Postinstall/postinstall.mjs)，检查私有包托管位置、应用入口、平台清单和图标。[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)开发使用 `npm run dev:mp-weixin`，开发者工具导入 `dist/dev/mp-weixin`。发布到[**微信**](https://weixin.qq.com/)时使用自己的小程序 AppID、工具权限与网络域名配置。

### <span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[**npm**](https://www.npmjs.com/) 根据[依赖声明](./package.json)安装[本地包](./Packages/JobsMobileDB/package.json)。[**Vite**](https://vite.dev/) 在[构建配置](./vite.config.ts)加载插件，页面用 `loadDemo()` 打开同版演示模块。

首页「数据库 → JobsMobileDB · [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)」直达[演示页](./JobsByUniPackages/JobsUniDemos/src/Sections/database/MobileDB.vue)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

通过 [**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 或 `localhost` 打开。浏览器须支持 [**WebAssembly**](https://webassembly.org/) [**JSPI**](https://v8.dev/blog/jspi)、[**Web Locks**](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 和 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)。[演示逻辑](./Packages/JobsMobileDB/Assets/Demo.mjs)按需启动同源 [**Worker**](https://developer.mozilla.org/en-US/docs/Web/API/Worker)，参见[通信实现](./Packages/JobsMobileDB/Assets/Worker.mjs)，操作完成后关闭库。静态服务须按 `text/javascript` 与 `application/wasm` 提供 `.mjs`、`.wasm`。清除站点存储会删除样例。[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)和原生 App 只显示运行条件，不加载浏览器核心。

安装 [**Google Chrome**](https://www.google.com/chrome/)，运行 `npm run build:h5` 后执行 `node Scripts/Tools/jobs-mobile-db.mjs`。脚本从首页开始，使用临时浏览器配置核对重载、翻页、账号隔离与重置。查看[操作记录](./项目相关报告/JobsMobileDB/Chrome.json)、[实屏截图](./项目相关报告/JobsMobileDB/Chrome.png)、[核心源码包](./项目相关报告/JobsMobileDB/Source.tar.gz)和[许可](./项目相关报告/JobsMobileDB/LICENSE)。

### <span id="websocket-chat">[**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) 局域网互聊与巡检</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

先运行 [websocket_chat](<../JobsBaseConfig@JobsSwiftBaseConfigDemo/Scripts/tools/【MacOS】websocket_chat.command/README.md>)，再打开网页。在首页搜索 `JobsWebSocketDemoVC` 打开「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。[**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) 的 [**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 页面会用当前网页主机名和端口 `8765` 填好聊天地址。App 请填写终端打印的地址，小程序需使用已配置合法域名的 WSS 服务。聊天服务在另一台电脑或使用其他端口时，填写终端打印的地址。点「连接」后在页面和终端双向发送文本。离开页面会关闭当前连接，会话记录保留在当前页面内存。[**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 页面须使用 `wss://` 服务。

其他设备访问网页时，从工程目录运行 `npm run dev:h5 -- --host 0.0.0.0`，再用同一局域网内的设备打开开发终端显示的 Network 地址。网页开发服务与聊天服务各自运行。

已安装 [**Google Chrome**](https://www.google.com/chrome/) 和 [**Dart**](https://dart.dev) 时，执行 `npm run automation` 启动 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)、打开正常路由，并通过真实 `websocket_chat` 双向收发、主动断开和采集截图。步骤记录、浏览器异常、截图及子进程日志写到 `build/Automation/` 下本次运行目录。单独检出时用 `JOBS_WEBSOCKET_CHAT_TOOL` 指定 [**Dart**](https://dart.dev) 脚本路径。 [**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)与原生 App 需要各自的运行容器和实机验证。 [巡检脚本](./Scripts/Tools/browser-inspection.mjs)

## 二、工程与目录 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 目录 | 职责 |
| --- | --- |
| [src](./src/pages.json) | 首页目录、检索、侧栏、设置及演示路由 |
| [JobsUniCatalog](./JobsByUniPackages/JobsUniCatalog/README.md) | <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) 分组、控制器 ID、源文件位置与目录翻译 |
| [JobsUniShell](./JobsByUniPackages/JobsUniShell/README.md) | 主题、语言、分组顺序、置顶和最近使用 |
| [JobsUniDemos](./JobsByUniPackages/JobsUniDemos/README.md) | 微应用容器、计时、交互控件、本地 CRUD、网络、工具、表单与社交演示 |
| [JobsUniMediaSourceSheet](./JobsByUniPackages/JobsUniMediaSourceSheet/README.md) | 头像轮播复用的相册与照相底部菜单 |
| [JobsUniAdvancedList](./JobsByUniPackages/JobsUniAdvancedList/README.md) | 进阶消息复用的列表、网格和编辑交互 |
| [JobsUniMediaGrid](./JobsByUniPackages/JobsUniMediaGrid/README.md) | 「基础功能与导航容器」的九宫格和朋友圈共用，提供编辑和只读预览 |
| [项目相关报告](./项目相关报告/README.md) | App 资产盘点及逐个 Demo 的移植状态 |

六个 workspace 使用 `private: true`，以 `@jobs-uni/*` 名称从工程内安装和引用。共用 Demo 沿用 <u>[**Swift**](https://www.swift.org/)</u> 控制器 ID，[**uni-app**](https://uniapp.dcloud.net.cn/) 数据库使用独立路由 ID。平台约束及尚缺功能见 [路由对照](./项目相关报告/uni-app%20路由对照表.md)。

首页「数据库」提供 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) [**IndexedDB**](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API)、App [**SQLite**](https://www.sqlite.org/)、[**uni Storage**](https://uniapp.dcloud.net.cn/api/storage/storage.html) 键值持久化和 JobsMobileDB 消息演示。App 实测 [**SQLite**](https://www.sqlite.org/) 需使用带 [**SQLite**](https://www.sqlite.org/) 模块的 [**iOS**](https://developer.apple.com/ios/) 或 [**Android**](https://developer.android.com/) 应用容器。 [数据库路由](./项目相关报告/uni-app%20路由对照表.md#uniapp-database)

## 三、编译回归 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```bash
npm run typecheck
npm run check:catalog
npm run build:h5
npm run build:mp-weixin
npm run build:app
```

| 平台 | 编译输出与使用方式 |
| --- | --- |
| [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html) | `dist/build/h5`，可用普通静态服务器预览 |
| [**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/) | `dist/build/mp-weixin`，导入[**微信**](https://weixin.qq.com/)开发者工具 |
| App | `dist/build/app`，供 [**HBuilderX**](https://www.dcloud.io/hbuilderx.html)／离线 SDK 组装 [**iOS**](https://developer.apple.com/ios/) 和 [**Android**](https://developer.android.com/) 安装包 |

父仓 [Vue 3 uni-app Demo build](../.github/workflows/uni-app-demo-build.yml) 在相关变更推送到 `main`、提交面向 `main` 的 PR 时运行，也可手动触发。它执行干净安装、类型与目录检查、三个目标编译及输出文件验证，运行保留编译日志和编译产物。App 编译阶段的输出是离线资源，由原生打包工具进一步组装。 [DCloud CLI 平台说明](https://uniapp.dcloud.net.cn/worktile/CLI.html)

子仓独立 [**GitHub Actions**](https://docs.github.com/en/actions) 同样在推送至 `main`、向 `main` 提交 PR 或手动运行时，安装依赖并执行类型与目录检查，编译及归档 [**H5**](https://uniapp.dcloud.net.cn/tutorial/platform.html)、[**微信小程序**](https://developers.weixin.qq.com/miniprogram/dev/framework/)和 App 资源。 [子仓工作流](./.github/workflows/ci.yml)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
