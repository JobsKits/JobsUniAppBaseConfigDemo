# JobsUniStorage 维护规约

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

通过同一套增删改查和年龄筛选接口，访问键值数据、浏览器对象仓或原生 SQL 表。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/storage` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../JobsByUniPackages/JobsUniDemos/src/Sections/database/StorageLab.vue)和[测试](../../Tests/storage.test.mjs)。年龄为 0 至 150 的整数。只在 H5 注入 indexedDB 与 IDBKeyRange，只在启用 SQLite 模块的 App 注入 plus.sqlite。原生文件与设备读写待验。
- uni Storage 使用 jobs.uni.db.UniStorageDemo，缺键时按传入的旧 ID 合并且保留源键。H5 使用 jobs-uni-indexeddb v1 的 people 仓。App 使用 _doc/jobs-uni-database.db 的 people 表，操作串行并在结束后关闭连接。引擎版本随宿主变化。 改动先补正常、异常和边界断言。历史数据合并、重复 ID、年龄边界、SQLite 内存引擎与桥接桩、Chrome IndexedDB 读写需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
