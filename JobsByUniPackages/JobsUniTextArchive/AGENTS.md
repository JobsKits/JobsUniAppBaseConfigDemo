# JobsUniTextArchive 维护规约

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

压缩多语言文本并还原已有归档，兼容旧版二进制属性列表。遇到损坏或超限数据时给出错误。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/text-archive` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../JobsByUniPackages/JobsUniDemos/src/Sections/utilities/ToolsLab.vue)和[测试](../../Tests/utilities.test.mjs)。输入、编码与解压均有限长检查。读取外部数据需捕获异常。真机峰值内存待验。
- 结果只返回给调用方。JobsZlib1 是归档格式标记，无本地数据库。 改动先补正常、异常和边界断言。多语言往返、旧 bplist00、坏头、截断与展开上限需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
