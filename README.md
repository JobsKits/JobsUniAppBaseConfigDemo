# JobsUniAppBaseConfigDemo

[**Vue 3**](https://vuejs.org/) + [**uni-app**](https://uniapp.dcloud.net.cn/) 功能实验室。首页、目录、搜索、侧栏、设置和主题以 Swift UIKit Demo 为基准。工程可本地编译 H5、微信小程序和原生 App 所需的 uni-app 资源。

## 一、本地运行

| 项目 | 工具链 |
| --- | --- |
| 运行时 | Node.js ≥22.12，CI 使用 26.13.1 |
| 前端 | Vue 3.4.21、TypeScript 5.4.5、Vite 5.2.8 |
| 跨端编译 | DCloud Vue 3 编译器 `3.0.0-5030420261029002` |
| 依赖 | 安装时使用 [package-lock.json](./package-lock.json) |

```bash
npm ci
npm run dev:h5
```

`npm ci` 会自动执行 [postinstall](./Tools/Postinstall/postinstall.mjs)，检查私有包托管位置、应用入口、平台清单和图标。微信小程序开发使用 `npm run dev:mp-weixin`，开发者工具导入 `dist/dev/mp-weixin`。发布到微信时使用自己的小程序 AppID、工具权限与网络域名配置。

## 二、工程与目录

| 目录 | 职责 |
| --- | --- |
| [src](./src/pages.json) | 首页目录、检索、侧栏、设置及演示路由 |
| [JobsUniCatalog](./JobsByUniPackages/JobsUniCatalog/README.md) | Swift UIKit 分组、控制器 ID、源文件位置与目录翻译 |
| [JobsUniShell](./JobsByUniPackages/JobsUniShell/README.md) | 主题、语言、分组顺序、置顶和最近使用 |
| [JobsUniDemos](./JobsByUniPackages/JobsUniDemos/README.md) | 微应用容器、计时、交互控件、本地 CRUD、网络、工具、表单与社交演示 |
| [JobsUniMediaSourceSheet](./JobsByUniPackages/JobsUniMediaSourceSheet/README.md) | 头像轮播复用的相册与照相底部菜单 |
| [JobsUniAdvancedList](./JobsByUniPackages/JobsUniAdvancedList/README.md) | 进阶消息复用的列表、网格和编辑交互 |
| [项目相关报告](./项目相关报告/README.md) | App 资产盘点及逐个 Demo 的移植状态 |

五个 workspace 使用 `private: true`，以 `@jobs-uni/*` 名称从工程内安装和引用。共用 Demo 沿用 Swift 控制器 ID，uni-app 数据库使用独立路由 ID。平台约束及尚缺功能见 [路由对照](./项目相关报告/uni-app%20路由对照表.md)。

首页「数据库」提供 H5 IndexedDB、App SQLite 和 uni Storage 键值持久化 Demo。App 实测 SQLite 需使用带 SQLite 模块的 iOS 或 Android 应用容器。 [数据库路由](./项目相关报告/uni-app%20路由对照表.md#uniapp-database)

## 三、编译回归

```bash
npm run typecheck
npm run check:catalog
npm run build:h5
npm run build:mp-weixin
npm run build:app
```

| 平台 | 编译输出与使用方式 |
| --- | --- |
| H5 | `dist/build/h5`，可用普通静态服务器预览 |
| 微信小程序 | `dist/build/mp-weixin`，导入微信开发者工具 |
| App | `dist/build/app`，供 HBuilderX／离线 SDK 组装 iOS 和 Android 安装包 |

父仓 [Vue 3 uni-app Demo build](../.github/workflows/uni-app-demo-build.yml) 在相关变更推送到 `main`、提交面向 `main` 的 PR 时运行，也可手动触发。它执行干净安装、类型与目录检查、三个目标编译及输出文件验证，运行保留编译日志和编译产物。App 编译阶段的输出是离线资源，由原生打包工具进一步组装。 [DCloud CLI 平台说明](https://uniapp.dcloud.net.cn/worktile/CLI.html)
