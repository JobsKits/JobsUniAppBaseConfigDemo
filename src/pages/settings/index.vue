<script setup lang="ts">
import { languages, prefs, rowTextModes, setPreference, shellStyle, themeModes, tr } from '@jobs-uni/shell'
import { ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { switchValue, backToCatalog } from '../../routeUi'

const openLanguage = ref(false)
const openRowModes = ref(false)

function cycleTheme() {
  const position = themeModes.findIndex(([mode]) => mode === prefs.theme)
  const next = themeModes[(position + 1) % themeModes.length]
  setPreference('theme', next[0])
}
</script>

<template>
  <view class="lab-page" :style="shellStyle">
    <LabHeader :title="tr('设置')" @back="backToCatalog" />
    <view class="lab-wrap settings-body">
      <view class="lab-card">
        <button class="lab-row" @click="cycleTheme">
          <text class="lab-row-icon">◐</text>
          <text class="lab-row-label">{{ tr('主题切换：' + themeModes.find(([mode]) => mode === prefs.theme)?.[2]) }}</text>
          <text class="lab-muted">↻</text>
        </button>
        <button class="lab-row" :aria-expanded="openLanguage" @click="openLanguage = !openLanguage">
          <text>🌐</text>
          <text class="lab-row-label">{{ tr('应用语言：%@').replace('%@', tr(languages.find(([language]) => language === prefs.language)?.[2] ?? '跟随系统')) }}</text>
          <text class="lab-muted">{{ openLanguage ? '⌄' : '›' }}</text>
        </button>
        <view v-if="openLanguage" class="language-options">
          <button v-for="[value, flag, label] in languages" :key="value" class="lab-row" @click="setPreference('language', value)">
            <text>{{ flag }}</text><text class="lab-row-label">{{ tr(label) }}</text>
            <text v-if="value === prefs.language" class="lab-row-icon">✓</text>
          </button>
        </view>
      </view>
      <view class="lab-card">
        <view class="lab-row">
          <text class="lab-row-icon">◴</text>
          <text class="lab-row-label">{{ tr(prefs.showClock ? '悬浮时间：开' : '悬浮时间：关') }}</text>
          <switch :checked="prefs.showClock" color="#0069D9" @change="setPreference('showClock', switchValue($event))" />
        </view>
        <view class="lab-row">
          <text class="lab-row-icon">▣</text>
          <text class="lab-row-label">{{ tr(prefs.showSplash ? '下次开屏：开' : '下次开屏：关') }}</text>
          <switch :checked="prefs.showSplash" color="#0069D9" @change="setPreference('showSplash', switchValue($event))" />
        </view>
        <view class="lab-row">
          <text class="lab-row-icon">↥</text>
          <text class="lab-row-label">{{ tr(prefs.returnToTop ? '返回：回顶部并刷新' : '返回：保持原样') }}</text>
          <switch :checked="prefs.returnToTop" color="#0069D9" @change="setPreference('returnToTop', switchValue($event))" />
        </view>
        <view class="lab-row">
          <text class="lab-row-icon">⇅</text>
          <text class="lab-row-label">{{ tr('返回首页时收缩分组') }}</text>
          <switch :checked="prefs.collapseOnReturn" color="#0069D9" @change="setPreference('collapseOnReturn', switchValue($event))" />
        </view>
        <button class="lab-row" @click="setPreference('drawerMode', prefs.drawerMode === 'following' ? 'overlay' : 'following')">
          <text class="lab-row-icon">◩</text>
          <text class="lab-row-label">{{ tr(prefs.drawerMode === 'following' ? '侧滑菜单：内容跟随' : '侧滑菜单：内容固定') }}</text>
          <text class="lab-muted">↻</text>
        </button>
      </view>
      <view class="lab-card">
        <button class="lab-row" :aria-expanded="openRowModes" @click="openRowModes = !openRowModes">
          <text class="lab-row-icon">Aa</text><text class="lab-row-label">{{ tr(prefs.rowTextMode) }}</text>
          <text class="lab-muted">{{ openRowModes ? '⌄' : '›' }}</text>
        </button>
        <view v-if="openRowModes" class="language-options">
          <button v-for="mode in rowTextModes" :key="mode" class="lab-row" @click="setPreference('rowTextMode', mode)">
            <text class="lab-row-label">{{ tr(mode) }}</text>
            <text v-if="prefs.rowTextMode === mode" class="lab-row-icon">✓</text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.settings-body { padding-top: 16px; }
.language-options { padding: 0 12px 6px; border-top: 1px solid var(--border); }
</style>
