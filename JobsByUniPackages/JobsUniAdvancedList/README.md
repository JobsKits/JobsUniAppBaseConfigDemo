# JobsAdvancedList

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

> 当前总行数：35（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`JobsAdvancedListModel` 用 `byEntries`、`byDeleting` 和 `byPinning` 管理宿主提供的数据。`JobsAdvancedListConfig` 用 `byCheckboxes`、`byGrid`、`bySwipeActions` 和 `byLongPress` 配置行为。组件支持自定义 `cell` 和 `footer` 插槽，点击、关闭分别发出 `open` 和 `dismiss`。消息内容和跨页面持久化由宿主处理。

<!-- jobs-uni:begin -->
## 一、<span id="integration">环境与接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

为消息列表提供多选、置顶、侧滑操作和删除确认。可切换网格并替换单元格与页脚。

[本地官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/JobsUniAdvancedList/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) `@jobs-uni/advanced-list` `1.0.0`，H5 / 微信小程序 / App 离线资源。直接依赖 [`vue`](https://www.npmjs.com/package/vue) `^3.4.21`。
- [**Node.js**](https://nodejs.org/) >=22.12.0，[**Vue**](https://vuejs.org/) 3.4.21，[**TypeScript**](https://www.typescriptlang.org/) 5.4.5，[**uni-app**](https://uniapp.dcloud.net.cn/) 3.0.0-5030420261029002。其余版本组合未验证。
- 在工程根目录执行 `npm ci`，再运行 `npm run dev:h5`。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 [实际调用](../../JobsByUniPackages/JobsUniDemos/src/Sections/shared/SocialLab.vue) · [公开入口](./src/index.ts)

```ts
import { JobsAdvancedListModel, JobsAdvancedListConfig } from '@jobs-uni/advanced-list'

const model = new JobsAdvancedListModel()
  .byEntries([{ id: 1, title: '消息' }])
  .byPinning(1, true)
const config = new JobsAdvancedListConfig().byGrid(true)
console.log(model.entries, config.grid)
```

列表默认启用勾选和长按，网格默认关闭。页面提供翻译与关闭回调。实机侧滑手感待验。

## 二、<span id="architecture">架构与流程</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```mermaid
flowchart LR
  A["SocialLab.vue"] --> B["@jobs-uni/advanced-list"]
  B --> C["JobsAdvancedListModel"]
```

```mermaid
flowchart LR
  N0["消息条目"] --> N1["byEntries"] --> N2["byPinning"] --> N3["置顶与选中状态"]
```

## 三、<span id="storage">数据库与版本</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

响应式数组由页面持有。关闭列表不会写入数据库，销毁页面后释放示例。 文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。

## 四、<span id="score">工程评分</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

**85/100**　[测试源码](../../Tests/ui-packages.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
| 包边界 | 20 / 20 | 私有声明、版本、导出和依赖方向检查通过 |
| 组件测试 | 30 / 30 | 置顶排序、禁用编辑、切换网格与删除空态 |
| 构建接入 | 25 / 25 | 隔离宿主打包及 H5、微信小程序、App 资源编译通过 |
| H5 实屏 | 10 / 10 | 进阶消息网格切换 |
| 设备验证 | 0 / 15 | <strong style="color:#a40000;background:#fff0a3">实机侧滑手感待验</strong> |

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。
<!-- jobs-uni:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
