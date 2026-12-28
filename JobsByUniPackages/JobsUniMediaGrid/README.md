# @jobs-uni/media-grid

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、接入方式](#setup)
- [二、交互和平台限制](#behavior)
- [三、环境与接入](#integration)
- [四、架构与流程](#architecture)
- [五、数据库与版本](#storage)
- [六、工程评分](#score)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：41（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

项目内随源码分发的私有包。打开「基础功能与导航容器」可分别测试「九宫格」和「朋友圈」。两个 Demo 使用项目内的开屏视频样例。 [Demo](../JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue)

## 一、<span id="setup">接入方式</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[使用示例](#integration)演示如何传入数组并处理变更。

`MediaGridItem` 由 `id`、`kind`、`uri` 和可选的 `poster` 组成。`kind` 取 `image`、`animated` 或 `video`。`editing` 默认为关闭。宿主通过 `change` 同步资源，可传 `translate` 提供文案。

## 二、<span id="behavior">交互和平台限制</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 三列最多 9 项。编辑模式下尾部添加格打开相机与相册菜单，长按后可拖动换位或删除。只读模式点按或长按进黑底预览，用 `swiper` 切换资源，视频默认静音。
- H5 使用浏览器文件选择器。原生宿主有 `uni.chooseMedia` 时可添加图片和视频，否则回退到图片选择。缩放、相机、视频解码和触感依赖宿主，H5 创建的对象 URL 在组件卸载时释放。

<!-- jobs-uni:begin -->
## 三、<span id="integration">环境与接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

以三列展示图片、动图和视频。编辑时可添加、换位与删除，只读时点按预览。

[本地官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/JobsUniMediaGrid/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) `@jobs-uni/media-grid` `1.0.0`，H5 / 微信小程序 / App 离线资源。直接依赖 [`@jobs-uni/media-source-sheet`](../JobsUniMediaSourceSheet/README.md) `1.0.0`、[`@jobs-uni/touch`](../JobsUniTouch/README.md) `1.0.0`、[`vue`](https://www.npmjs.com/package/vue) `^3.4.21`。
- [**Node.js**](https://nodejs.org/) >=22.12.0，[**Vue**](https://vuejs.org/) 3.4.21，[**TypeScript**](https://www.typescriptlang.org/) 5.4.5，[**uni-app**](https://uniapp.dcloud.net.cn/) 3.0.0-5030420261029002。其余版本组合未验证。
- 在工程根目录执行 `npm ci`，再运行 `npm run dev:h5`。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 [实际调用](../../JobsByUniPackages/JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue) · [公开入口](./src/index.ts)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { JobsMediaGrid, type MediaGridItem } from '@jobs-uni/media-grid'

const items = ref<MediaGridItem[]>([])
</script>
<template>
  <JobsMediaGrid :items="items" editing @change="items = $event" />
</template>
```

默认只读，预览默认静音。缺少 chooseMedia 时回退到图片。相机、视频播放与触感待真机验证。

## 四、<span id="architecture">架构与流程</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

```mermaid
flowchart LR
  A["MediaGridDemo.vue"] --> B["@jobs-uni/media-grid"]
  B --> C["JobsMediaGrid"]
```

```mermaid
flowchart LR
  N0["媒体数组"] --> N1["最多 9 项"] --> N2["点按或拖动"] --> N3["预览或 change"]
```

## 五、<span id="storage">数据库与版本</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

资源由宿主持有。H5 临时对象 URL 随组件卸载释放，组件本身不写库。 文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。

## 六、<span id="score">工程评分</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

**85/100**　[测试源码](../../Tests/ui-packages.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
| 包边界 | 20 / 20 | 私有声明、版本、导出和依赖方向检查通过 |
| 组件测试 | 30 / 30 | 九项上限、原数组保护、添加入口的显示条件 |
| 构建接入 | 25 / 25 | 隔离宿主打包及 H5、微信小程序、App 资源编译通过 |
| H5 实屏 | 10 / 10 | 切换编辑并保留原有条目 |
| 设备验证 | 0 / 15 | <strong style="color:#a40000;background:#fff0a3">相机、视频播放与触感待真机验证</strong> |

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。
<!-- jobs-uni:end -->

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
