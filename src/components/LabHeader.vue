<script setup lang="ts">
import { tr } from '@jobs-uni/shell'
import { onUnmounted, ref } from 'vue'

defineProps<{
  title: string
  subtitle?: string
  home?: boolean
  menu?: boolean
  centerTitle?: boolean
}>()

const emit = defineEmits<{
  back: []
  drawer: []
  menu: []
}>()

const safeTop = ref(0)
let capsuleClearance = 0
// #ifndef H5
function refreshSafeTop() {
  const { statusBarHeight, safeAreaInsets } = uni.getWindowInfo()
  safeTop.value = safeAreaInsets?.top ?? statusBarHeight ?? 0
}
refreshSafeTop()
// #endif
// #ifdef APP-PLUS
uni.onWindowResize(refreshSafeTop)
onUnmounted(() => uni.offWindowResize(refreshSafeTop))
// #endif
// #ifdef MP-WEIXIN
const capsule = uni.getMenuButtonBoundingClientRect()
if (capsule?.width > 0) capsuleClearance = uni.getWindowInfo().windowWidth - capsule.left + 6
// #endif
</script>

<template>
  <view class="lab-chrome" :style="safeTop ? { paddingTop: safeTop + 'px' } : undefined">
    <view class="lab-wrap chrome-row" :style="capsuleClearance && !centerTitle ? { paddingRight: capsuleClearance + 'px' } : undefined">
      <view class="chrome-side">
        <button v-if="home" class="lab-icon-button chrome-button" role="button" :aria-label="tr('侧滑菜单')" @click="emit('drawer')">
          <view class="nav-list" aria-hidden="true"><text /><text /><text /></view>
        </button>
        <button v-else class="lab-icon-button chrome-button chrome-back" role="button" :aria-label="tr('返回')" @click="emit('back')">
          <text class="nav-back" aria-hidden="true" />
          <text class="nav-back-label">{{ tr('返回') }}</text>
        </button>
      </view>
      <view class="chrome-heading" :style="centerTitle && capsuleClearance ? { maxWidth: 'calc(100% - ' + 2 * capsuleClearance + 'px)', margin: 'auto' } : undefined">
        <view class="chrome-title">
          <image v-if="home" class="chrome-icon" src="/static/jobs.png" mode="aspectFit" />
          <text class="chrome-title-text">{{ title }}</text>
        </view>
        <text v-if="subtitle" class="chrome-subtitle">{{ subtitle }}</text>
      </view>
      <view class="chrome-side">
        <button v-if="menu" class="lab-icon-button chrome-button" role="button" :aria-label="tr('功能菜单')" @click="emit('menu')">
          <view class="nav-more" aria-hidden="true" />
        </button>
      </view>
    </view>
    <slot />
  </view>
</template>

<style scoped>
.lab-chrome {
  position: sticky;
  top: 0;
  z-index: 4;
  padding-top: env(safe-area-inset-top, 0px);
  background: var(--bg);
}

.chrome-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: var(--lab-nav-height);
  padding-inline: clamp(15px, 3.73vw, 26px);
}

.chrome-side {
  flex: 0 0 clamp(46px, 15vw, 60px);
}

.chrome-button {
  width: 100%;
  height: 44px;
  padding: 0;
  background: var(--surface);
  border-color: transparent;
}

.chrome-back {
  justify-content: flex-start;
  gap: 5px;
  color: var(--text);
  background: transparent;
}

.nav-back-label {
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 21px;
}

.nav-list text {
  position: relative;
  height: 1.5px;
  margin-left: 6px;
  border-radius: 2px;
  background: currentColor;
}

.nav-list text::before {
  position: absolute;
  top: 0;
  left: -5px;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: currentColor;
  content: '';
}

.nav-back {
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border: solid currentColor;
  border-width: 0 0 2px 2px;
  transform: translateX(2px) rotate(45deg);
}

.nav-more {
  display: grid;
  width: 21px;
  height: 21px;
  box-sizing: border-box;
  place-items: center;
  border: 1.5px solid currentColor;
  border-radius: 50%;
}

.nav-more::after {
  width: 2.5px;
  height: 2.5px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 4px 0, -4px 0;
  content: '';
}

.chrome-heading {
  flex: 1;
  min-width: 0;
  padding: 4px 0;
  text-align: center;
}

.chrome-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.2;
}

.chrome-title-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.chrome-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border-radius: 5px;
}

.chrome-subtitle {
  display: block;
  margin-top: 1px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
