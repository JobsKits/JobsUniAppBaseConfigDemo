# JobsUniTouch 维护规约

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

归一触摸、鼠标和组件事件坐标，限制拖动范围，并用多边形判断命中。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/touch` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../JobsByUniPackages/JobsUniDemos/src/Sections/shared/DirectionalPush.vue)和[测试](../../Tests/core.test.mjs)。默认先读活动手指，第二个参数传 true 优先取 changedTouches。不负责坐标系变换。设备多指手势待验。
- 纯函数不保存触点。页面或组件管理开始、移动、结束与取消。 改动先补正常、异常和边界断言。零坐标、多指优先级、无效值、限幅与区域内外需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
