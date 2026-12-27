<script setup lang="ts">
import { languages, prefs, rowTextModes, setPreference, shellStyle, themeModes, tr } from '@jobs-uni/shell'
import { ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { switchValue, backToCatalog } from '../../routeUi'
import { useWindowTheme } from '../../windowTheme'

useWindowTheme()

const themeLabel = {
  system: '主题切换：跟随系统',
  light: '主题切换：白天',
  dark: '主题切换：黑夜',
}
const openLanguage = ref(false)
const openRowModes = ref(false)

function cycleTheme() {
  const position = themeModes.findIndex(([mode]) => mode === prefs.theme)
  const next = themeModes[(position + 1) % themeModes.length]
  setPreference('theme', next[0])
}
</script>

<template>
  <view class="lab-page settings-page" :style="shellStyle">
    <LabHeader :title="tr('设置')" @back="backToCatalog" />
    <view class="lab-wrap settings-body">
      <view class="shell-card">
        <button class="shell-row" @click="setPreference('showSplash', !prefs.showSplash)">
          <text class="shell-row-label">{{ tr(prefs.showSplash ? '下次开屏：开' : '下次开屏：关') }}</text>
          <text class="shell-disclosure" aria-hidden="true" />
        </button>
        <button class="shell-row" @click="setPreference('returnToTop', !prefs.returnToTop)">
          <text class="shell-row-label">{{ tr(prefs.returnToTop ? '返回：回顶部并刷新' : '返回：保持原样') }}</text>
          <text class="shell-disclosure" aria-hidden="true" />
        </button>
        <button class="shell-row" @click="setPreference('showClock', !prefs.showClock)">
          <text class="shell-row-label">{{ tr(prefs.showClock ? '悬浮时间：开' : '悬浮时间：关') }}</text>
          <text class="shell-disclosure" aria-hidden="true" />
        </button>
        <button class="shell-row" @click="cycleTheme">
          <text class="shell-row-label">{{ tr(themeLabel[prefs.theme]) }}</text>
        </button>
        <button class="shell-row" @click="setPreference('drawerMode', prefs.drawerMode === 'following' ? 'overlay' : 'following')">
          <text class="shell-row-label">{{ tr(prefs.drawerMode === 'following' ? '侧滑菜单：内容跟随' : '侧滑菜单：内容固定') }}</text>
          <text class="shell-disclosure" aria-hidden="true" />
        </button>
        <view class="shell-row">
          <text class="shell-row-label">{{ tr('返回首页时收缩分组') }}</text>
          <switch :checked="prefs.collapseOnReturn" :aria-label="tr('返回首页时收缩分组')" :color="shellStyle['--switch']"
            @change="setPreference('collapseOnReturn', switchValue($event))" />
        </view>
      </view>
      <view class="shell-card">
        <button class="shell-row" :aria-expanded="openLanguage" @click="openLanguage = !openLanguage">
          <text class="shell-row-label">{{ tr('应用语言：%@').replace('%@', tr(languages.find(([language]) => language === prefs.language)?.[2] ?? '跟随系统')) }}</text>
          <text class="settings-action">{{ tr(openLanguage ? '收起' : '展开') }}</text>
        </button>
        <view v-if="openLanguage" class="language-options">
          <button v-for="[value, flag, label] in languages" :key="value" class="shell-row" :aria-pressed="prefs.language === value" :aria-label="tr(label)" @click="setPreference('language', value)">
            <text>{{ flag }}</text><text class="shell-row-label">{{ tr(label) }}</text>
            <text v-if="value === prefs.language" class="shell-row-icon">✓</text>
          </button>
        </view>
      </view>
      <view class="shell-card">
        <button class="shell-row" :aria-expanded="openRowModes" @click="openRowModes = !openRowModes">
          <text class="shell-row-label">{{ tr('列表主/副标题：%@').replace('%@', tr(prefs.rowTextMode)) }}</text>
          <text class="settings-action">{{ tr(openRowModes ? '收起' : '展开') }}</text>
        </button>
        <view v-if="openRowModes" class="language-options">
          <button v-for="mode in rowTextModes" :key="mode" class="shell-row" @click="setPreference('rowTextMode', mode)">
            <text class="shell-row-label">{{ tr(mode) }}</text>
            <text v-if="prefs.rowTextMode === mode" class="shell-row-icon">✓</text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.settings-page { background: var(--surface); }
.settings-body { padding-top: 18px; }
.settings-body .shell-card {
  margin-bottom: 18px;
  border-radius: 26px;
  background: var(--raised);
}
.settings-body .shell-row {
  position: relative;
  box-sizing: border-box;
  min-height: 52px;
  padding: 10px 20px;
  border: 0;
  font-size: 16px;
}
.settings-body .shell-row-label { overflow-wrap: anywhere; }
.settings-body .shell-row + .shell-row::before,
.language-options::before {
  position: absolute;
  top: 0;
  left: 20px;
  right: 20px;
  border-top: 1px solid var(--border);
  opacity: .38;
  content: '';
  pointer-events: none;
}
.settings-action {
  flex-shrink: 0;
  color: var(--accent);
  font-size: 13px;
}
.language-options { position: relative; padding-bottom: 4px; }
.language-options .shell-row { min-height: 44px; }
</style>
