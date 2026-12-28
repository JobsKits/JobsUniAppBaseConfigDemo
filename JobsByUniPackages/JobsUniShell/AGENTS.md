# JobsUniShell 维护规约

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

共享语言、主题、首页顺序、浮钟与搜索记录。按路由去重最近使用。通过 scheme 读取生效外观，shellStyle 提供控件配色。

## 一、<span id="contract">接口与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 从 `@jobs-uni/shell` 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../src/pages/settings/index.vue)和[测试](../../Tests/core.test.mjs)。支持 11 种语言。默认跟随系统，手动白天或黑夜优先。启动时初始化一次，回到前台调用 refreshSystemAppearance。嵌入页使用宿主生效外观。仅局部预览需要显式选择 lightColors 或 darkColors。原生系统弹层与状态栏待真机验证。
- uni Storage 键 jobs.uni.shell.prefs.v1，最近访问最多 25 条，搜索最多 16 条。进程重启时恢复。 改动先补正常、异常和边界断言。旧 ID 合并、主题跟随与锁定、搜索去重和限长。Tests/theme.test.mjs 另核对颜色对比度和宿主主题恢复需保留。
- 同步[说明源](../../Scripts/Tools/ComponentSites/Catalog.mjs)、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 `npm run check:all`，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
