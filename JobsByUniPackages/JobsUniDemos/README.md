# JobsUniDemos

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、各端数据库接入](#usage)
- [二、环境与接入](#integration)
- [三、架构与流程](#architecture)
- [四、数据库与版本](#storage)
- [五、工程评分](#score)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：39（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-uni/demos` 以控制器 ID 分发局部实验页。应用通过 `@jobs-uni/demos/DemoScreen.vue` 使用组件。各演示页采用 uni 跨端控件和 API，网络与外设能力取决于实际运行平台。当前支持范围和差异见 [路由对照](../../.项目相关报告/uni-app%20路由对照表.md)。

## 一、<span id="usage">各端数据库接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

数据库分为 [H5 IndexedDB](../JobsUniStorage/src/IndexedDatabase.ts)、[App SQLite](../JobsUniStorage/src/AppSQLiteDatabase.ts) 和 [uni Storage](../JobsUniStorage/src/UniStorageDatabase.ts)。对象仓、SQL 表及键值记录分别持久化。uni Storage 首次读取时合并旧目录 Demo 的本地记录，保留原键。

<!-- jobs-uni:begin -->
## 二、<span id="integration">环境与接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在同一个详情页内按目录 ID 分发各类实验。页面文案跟随宿主语言，未接入的条目显示来源和待移植提示。

[本地官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/JobsUniDemos/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) `@jobs-uni/demos` `1.0.0`，H5 / 微信小程序 / App 离线资源。直接依赖 [`@jobs-uni/advanced-list`](../JobsUniAdvancedList/README.md) `1.0.0`、[`@jobs-uni/barcode`](../JobsUniBarcode/README.md) `1.0.0`、[`@jobs-uni/catalog`](../JobsUniCatalog/README.md) `1.0.0`、[`@jobs-uni/media-grid`](../JobsUniMediaGrid/README.md) `1.0.0`、[`@jobs-uni/media-source-sheet`](../JobsUniMediaSourceSheet/README.md) `1.0.0`、[`@jobs-uni/shell`](../JobsUniShell/README.md) `1.0.0`、[`@jobs-uni/storage`](../JobsUniStorage/README.md) `1.0.0`、[`@jobs-uni/text-archive`](../JobsUniTextArchive/README.md) `1.0.0`、[`@jobs-uni/touch`](../JobsUniTouch/README.md) `1.0.0`、[`@jobs-uni/validation`](../JobsUniValidation/README.md) `1.0.0`、[`vue`](https://www.npmjs.com/package/vue) `^3.4.21`、[`@jobs/mobile-db`](https://github.com/JobsKits/JobsUniAppBaseConfigDemo/tree/main/Packages/JobsMobileDB) `0.1.0-dev`。
- [**Node.js**](https://nodejs.org/) >=22.12.0，[**Vue**](https://vuejs.org/) 3.4.21，[**TypeScript**](https://www.typescriptlang.org/) 5.4.5，[**uni-app**](https://uniapp.dcloud.net.cn/) 3.0.0-5030420261029002。其余版本组合未验证。
- 在工程根目录执行 `npm ci`，再运行 `npm run dev:h5`。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 [实际调用](../../src/pages/demo/index.vue) · [公开入口](./src/index.ts)

```vue
<script setup lang="ts">
import DemoScreen from '@jobs-uni/demos/DemoScreen.vue'
import { findCatalogEntry } from '@jobs-uni/catalog'
import { supportsDemo } from '@jobs-uni/demos'

const item = findCatalogEntry('TimerDemoVC')
</script>
<template>
  <DemoScreen v-if="item && supportsDemo(item.id)" :entry="item" />
</template>
```

这是应用装配包。需宿主提供 src/static、主题样式、@jobs/mobile-db 与 H5 构建插件。JobsRemoteKits、微应用及离线示例从宿主接收外观。Unity 和 Flutter 在 H5 与 App 使用 static/jobs-bridge.html，小程序仅演练消息。TraitChange 仅在预览卡片模拟其他外观。CONNECT、TRACE 为部分实现。全路由真机交互待验。

## 三、<span id="architecture">架构与流程</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```mermaid
flowchart LR
  A["index.vue"] --> B["@jobs-uni/demos"]
  B --> C["DemoScreen"]
```

```mermaid
flowchart LR
  N0["目录项"] --> N1["supportsDemo"] --> N2["demoRoutes"] --> N3["页面或待移植提示"]
```

## 四、<span id="storage">数据库与版本</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

分发不写库。子页分别使用 uni Storage、IndexedDB 或 App SQLite。JobsMobileDB 0.1.0-dev 单独使用 H5 OPFS 和 SQLite 3.53.0，插件仅在 H5 加载。 文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。

## 五、<span id="score">工程评分</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

**85/100**　[测试源码](../../Tests/core.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
| 包边界 | 20 / 20 | 私有声明、版本、导出和依赖方向检查通过 |
| 组件测试 | 30 / 30 | 计时页分发、部分实现与未知路由拒绝 |
| 构建接入 | 25 / 25 | 隔离宿主打包及 H5、微信小程序、App 资源编译通过 |
| H5 实屏 | 10 / 10 | 逐项进入 170 条路由并返回 |
| 设备验证 | 0 / 15 | <strong style="color:#a40000;background:#fff0a3">全路由真机交互待验</strong> |

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。
<!-- jobs-uni:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
