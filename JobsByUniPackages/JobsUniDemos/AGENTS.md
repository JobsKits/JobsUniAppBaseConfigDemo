# JobsUniDemos 维护规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、接口与验收](#contract)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：9（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

在同一个详情页内按目录 ID 分发各类实验。页面文案跟随宿主语言，未接入的条目显示来源和待移植提示。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/demos` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../src/pages/demo/index.vue)和[测试](../../Tests/core.test.mjs)。这是应用装配包。需宿主提供 src/static、主题样式、@jobs/mobile-db 与 H5 构建插件。JobsRemoteKits、微应用及离线示例从宿主接收外观。Unity 和 Flutter 在 H5 与 App 使用 static/jobs-bridge.html，小程序仅演练消息。TraitChange 仅在预览卡片模拟其他外观。CONNECT、TRACE 为部分实现。全路由真机交互待验。
- 分发不写库。子页分别使用 uni Storage、IndexedDB 或 App SQLite。JobsMobileDB 0.1.0-dev 单独使用 H5 OPFS 和 SQLite 3.53.0，插件仅在 H5 加载。 改动先补正常、异常和边界断言。计时页分发、部分实现与未知路由拒绝需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
