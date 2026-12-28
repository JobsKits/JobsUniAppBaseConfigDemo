# JobsUniAdvancedList 维护规约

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

为消息列表提供多选、置顶、侧滑操作和删除确认。可切换网格并替换单元格与页脚。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/advanced-list` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../JobsByUniPackages/JobsUniDemos/src/Sections/shared/SocialLab.vue)和[测试](../../Tests/ui-packages.test.mjs)。列表默认启用勾选和长按，网格默认关闭。页面提供翻译与关闭回调。实机侧滑手感待验。
- 响应式数组由页面持有。关闭列表不会写入数据库，销毁页面后释放示例。 改动先补正常、异常和边界断言。置顶排序、禁用编辑、切换网格与删除空态需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
