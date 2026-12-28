# JobsUniValidation 维护规约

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

检查证件号码格式、出生日期和校验位，或按字符组生成本地演示验证码。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/validation` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../JobsByUniPackages/JobsUniDemos/src/Sections/shared/UtilityExamples.vue)和[测试](../../Tests/utilities.test.mjs)。格式校验无法确认身份。验证码仅供演示，不能用于鉴权。真机不同字体字形待验。
- 只在内存中计算，无网络请求，不记录输入的证件号码。 改动先补正常、异常和边界断言。15 位转换、闰日、校验位、31 组字符与长度限制需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
