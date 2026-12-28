# JobsUniDiagnostics 维护规约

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

把异常和未处理的异步拒绝记录在本机，供侧栏查看、复制和清空。相同首行在一秒内去重。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/diagnostics` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../src/App.vue)和[测试](../../Tests/core.test.mjs)。每条保留首行最多 600 个字符。不要传入凭据。原生崩溃由宿主单独处理。设备异常回调待验。
- uni Storage 键 jobs.uni.shell.diagnostics.v1，最多 24 条，默认空。重启可读，clearDiagnostics 删除本机键。 改动先补正常、异常和边界断言。去重、截断、容量、损坏记录与存储不可用需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
