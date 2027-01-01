# JobsUniCatalog 维护规约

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

从首页分组查找子目录和叶子，按系统候选或指定语言翻译目录文字，并将五个旧数据库入口归一。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/catalog` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../src/pages/demo/index.vue)和[测试](../../Tests/catalog.test.mjs)。库返回目录项，页面负责跳转。Unity、Flutter 入口保留原 ID。仅在同级 RN 工程存在时比对共用分组。全语言目录真机排版待验。
- 目录和译文来自包内源码。索引驻留内存，历史和置顶由 Shell 保存。 改动先补正常、异常和边界断言。目录唯一性、叶子分发与五条历史路由需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
