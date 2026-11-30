<script setup lang="ts">
import { tr } from '@jobs-uni/shell'

defineProps<{
  title: string
  subtitle?: string
  home?: boolean
  menu?: boolean
}>()

const emit = defineEmits<{
  back: []
  drawer: []
  menu: []
}>()

let safeTop = 0
let safeEnd = 14
// #ifndef H5
safeTop = uni.getWindowInfo().statusBarHeight ?? 0
// #endif
// #ifdef MP-WEIXIN
const capsule = uni.getMenuButtonBoundingClientRect()
if (capsule?.width > 0) safeEnd = uni.getWindowInfo().windowWidth - capsule.left + 6
// #endif
</script>

<template>
  <view class="lab-chrome" :style="{ paddingTop: safeTop + 'px' }">
    <view class="lab-wrap chrome-row" :style="{ paddingRight: safeEnd + 'px' }">
      <button v-if="home" class="lab-icon-button chrome-side" :aria-label="tr('侧滑菜单')" @click="emit('drawer')">☰</button>
      <button v-else class="lab-icon-button chrome-side" :aria-label="tr('返回')" @click="emit('back')">‹</button>
      <view class="chrome-heading">
        <view class="chrome-title">
          <image v-if="home" class="chrome-icon" src="/static/jobs.png" mode="aspectFit" />
          <text>{{ title }}</text>
        </view>
        <text v-if="subtitle" class="chrome-subtitle">{{ subtitle }}</text>
      </view>
      <view class="chrome-side">
        <button v-if="menu" class="lab-icon-button" :aria-label="tr('功能菜单')" @click="emit('menu')">•••</button>
      </view>
    </view>
    <slot />
  </view>
</template>

<style scoped>
.lab-chrome {
  position: relative;
  z-index: 4;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}

.chrome-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 66px;
}

.chrome-side {
  width: 44px;
  flex: 0 0 44px;
}

.chrome-heading {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  text-align: center;
}

.chrome-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 18px;
  font-weight: 650;
  line-height: 1.3;
}

.chrome-icon {
  width: 23px;
  height: 23px;
  flex-shrink: 0;
  border-radius: 6px;
}

.chrome-subtitle {
  display: block;
  margin-top: 3px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.3;
}
</style>
