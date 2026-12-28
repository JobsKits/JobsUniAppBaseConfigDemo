# JobsUniShell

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

> 当前总行数：34（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-uni/shell` 提供跨页面偏好状态和 UI 文案。主题、语言、目录排序、置顶、搜索历史、最近使用和开屏设置由 uni 本地存储保存。跟随系统刷新实际主题和语言。

旧数据库入口的置顶和最近使用恢复时转换到 uni Storage，同一路由仅保留一条记录。

<!-- jobs-uni:begin -->
## 一、<span id="integration">环境与接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

共享语言、主题、首页顺序、浮钟与搜索记录。按路由去重最近使用。通过 scheme 读取生效外观，shellStyle 提供控件配色。

[本地官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/JobsUniShell/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) `@jobs-uni/shell` `1.0.0`，H5 / 微信小程序 / App 离线资源。直接依赖 [`@jobs-uni/catalog`](../JobsUniCatalog/README.md) `1.0.0`、[`vue`](https://www.npmjs.com/package/vue) `^3.4.21`。
- [**Node.js**](https://nodejs.org/) >=22.12.0，[**Vue**](https://vuejs.org/) 3.4.21，[**TypeScript**](https://www.typescriptlang.org/) 5.4.5，[**uni-app**](https://uniapp.dcloud.net.cn/) 3.0.0-5030420261029002。其余版本组合未验证。
- 在工程根目录执行 `npm ci`，再运行 `npm run dev:h5`。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 [实际调用](../../src/pages/settings/index.vue) · [公开入口](./src/index.ts)

```ts
import { initializePreferences, setPreference, scheme } from '@jobs-uni/shell'

initializePreferences()
setPreference('theme', 'system')
console.log(scheme.value)
```

支持 11 种语言。默认跟随系统，手动白天或黑夜优先。启动时初始化一次，回到前台调用 refreshSystemAppearance。嵌入页使用宿主生效外观。仅局部预览需要显式选择 lightColors 或 darkColors。原生系统弹层与状态栏待真机验证。

## 二、<span id="architecture">架构与流程</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```mermaid
flowchart LR
  A["index.vue"] --> B["@jobs-uni/shell"]
  B --> C["setPreference"]
```

```mermaid
flowchart LR
  N0["启动或返回前台"] --> N1["恢复偏好"] --> N2["解析系统外观"] --> N3["响应式更新"]
```

## 三、<span id="storage">数据库与版本</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

uni Storage 键 jobs.uni.shell.prefs.v1，最近访问最多 25 条，搜索最多 16 条。进程重启时恢复。 文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。

## 四、<span id="score">工程评分</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

**85/100**　[测试源码](../../Tests/core.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
| 包边界 | 20 / 20 | 私有声明、版本、导出和依赖方向检查通过 |
| 组件测试 | 30 / 30 | 旧 ID 合并、主题跟随与锁定、搜索去重和限长。Tests/theme.test.mjs 另核对颜色对比度和宿主主题恢复 |
| 构建接入 | 25 / 25 | 隔离宿主打包及 H5、微信小程序、App 资源编译通过 |
| H5 实屏 | 10 / 10 | 三态主题、系统明暗往返、设置与弹层切换、11 种语言及刷新恢复 |
| 设备验证 | 0 / 15 | <strong style="color:#a40000;background:#fff0a3">原生系统弹层与状态栏待真机验证</strong> |

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。
<!-- jobs-uni:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
