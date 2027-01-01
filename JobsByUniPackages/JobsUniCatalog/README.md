# JobsUniCatalog

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、环境与接入](#integration)
- [二、架构与流程](#architecture)
- [三、数据库与版本](#storage)
- [四、工程评分](#score)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：32（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-uni/catalog` 提供分组、叶子和 Swift 路径来源，按 ID 查找入口并翻译目录。RN 与 uni-app 同时存在时，`npm run check:catalog` 比较两套目录的共用分组。uni-app 数据库按平台独立登记，五种旧数据库路由统一兼容到 uni Storage。

<!-- jobs-uni:begin -->
## 一、<span id="integration">环境与接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

从首页分组查找子目录和叶子，按系统候选或指定语言翻译目录文字，并将五个旧数据库入口归一。

[本地官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/JobsUniCatalog/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) `@jobs-uni/catalog` `1.0.0`，H5 / 微信小程序 / App 离线资源。无直接运行依赖。
- [**Node.js**](https://nodejs.org/) >=22.12.0，[**Vue**](https://vuejs.org/) 3.4.21，[**TypeScript**](https://www.typescriptlang.org/) 5.4.5，[**uni-app**](https://uniapp.dcloud.net.cn/) 3.0.0-5030420261029002。其余版本组合未验证。
- 在工程根目录执行 `npm ci`，再运行 `npm run dev:h5`。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 [实际调用](../../src/pages/demo/index.vue) · [公开入口](./src/index.ts)

```ts
import { findCatalogEntry, translateCatalogText } from '@jobs-uni/catalog'

const item = findCatalogEntry('FMDBDemoVC')
if (item) console.log(item.id, translateCatalogText(item.title, 'en'))
```

库返回目录项，页面负责跳转。Unity、Flutter 入口保留原 ID。仅在同级 RN 工程存在时比对共用分组。全语言目录真机排版待验。

## 二、<span id="architecture">架构与流程</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```mermaid
flowchart LR
  A["index.vue"] --> B["@jobs-uni/catalog"]
  B --> C["findCatalogEntry"]
```

```mermaid
flowchart LR
  N0["路由 ID"] --> N1["canonicalCatalogId"] --> N2["按 ID 查找"] --> N3["目录项或 undefined"]
```

## 三、<span id="storage">数据库与版本</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

目录和译文来自包内源码。索引驻留内存，历史和置顶由 Shell 保存。 文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。

## 四、<span id="score">工程评分</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

**85/100**　[测试源码](../../Tests/catalog.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
| 包边界 | 20 / 20 | 私有声明、版本、导出和依赖方向检查通过 |
| 组件测试 | 30 / 30 | 目录唯一性、叶子分发与五条历史路由 |
| 构建接入 | 25 / 25 | 隔离宿主打包及 H5、微信小程序、App 资源编译通过 |
| H5 实屏 | 10 / 10 | 11 种语言的目录查找与标题 |
| 设备验证 | 0 / 15 | <strong style="color:#a40000;background:#fff0a3">全语言目录真机排版待验</strong> |

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。
<!-- jobs-uni:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
