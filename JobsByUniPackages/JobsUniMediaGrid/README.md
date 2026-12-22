# @jobs-uni/media-grid

![Jobs出品，必属精品](https://picsum.photos/1500/400)

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：16（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

项目内随源码分发的私有包。打开「基础功能与导航容器」可分别测试「九宫格」和「朋友圈」。两个 Demo 使用项目内的开屏视频样例。 [Demo](../JobsUniDemos/src/Sections/basic-navigation/MediaGridDemo.vue)

## 一、<span id="setup">接入方式</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

~~~vue
<script setup lang="ts">
import { ref } from 'vue';
import { JobsMediaGrid, type MediaGridItem } from '@jobs-uni/media-grid';

const items = ref<MediaGridItem[]>([]);
</script>

<template>
  <JobsMediaGrid :items="items" editing @change="items = $event" />
</template>
~~~

`MediaGridItem` 由 `id`、`kind`、`uri` 和可选的 `poster` 组成。`kind` 取 `image`、`animated` 或 `video`。`editing` 默认为关闭。宿主通过 `change` 同步资源，可传 `translate` 提供文案。

## 二、<span id="behavior">交互和平台限制</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 三列最多 9 项。编辑模式下尾部添加格打开相机与相册菜单，长按后可拖动换位或删除。只读模式点按或长按进黑底预览，用 `swiper` 切换资源，视频默认静音。
- H5 使用浏览器文件选择器。原生宿主有 `uni.chooseMedia` 时可添加图片和视频，否则回退到图片选择。缩放、相机、视频解码和触感依赖宿主，H5 创建的对象 URL 在组件卸载时释放。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
