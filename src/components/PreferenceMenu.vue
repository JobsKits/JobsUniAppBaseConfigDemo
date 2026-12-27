<script setup lang="ts">
import { languages, prefs, setPreference, themeModes, tr } from '@jobs-uni/shell'
import { ref } from 'vue'

const modes = ref<'theme' | 'language' | null>(null)
const toggle = (mode: 'theme' | 'language') => {
  modes.value = modes.value === mode ? null : mode
}
</script>

<template>
  <view class="quick-prefs">
    <view class="pref-anchor">
      <button class="lab-icon-button quick-button" :aria-label="tr('主题切换')" :aria-expanded="modes === 'theme'" @click="toggle('theme')">◐</button>
      <scroll-view v-if="modes === 'theme'" class="quick-options" scroll-y>
        <button v-for="[value, icon, label] in themeModes" :key="value" class="shell-row option"
          :class="{ 'option-selected': prefs.theme === value }" @click="setPreference('theme', value); modes = null">
          <text>{{ icon }}</text><text class="shell-row-label">{{ tr(label) }}</text>
          <text v-if="prefs.theme === value">✓</text>
        </button>
      </scroll-view>
    </view>
    <view class="pref-anchor">
      <button class="lab-icon-button quick-button" :aria-label="tr('语言切换')" :aria-expanded="modes === 'language'" @click="toggle('language')">🌐</button>
      <scroll-view v-if="modes === 'language'" class="quick-options" scroll-y>
        <button v-for="[value, flag, label] in languages" :key="value" class="shell-row option"
          :aria-pressed="prefs.language === value" :aria-label="tr(label)"
          :class="{ 'option-selected': prefs.language === value }" @click="setPreference('language', value); modes = null">
          <text>{{ flag }}</text><text class="shell-row-label">{{ tr(label) }}</text>
          <text v-if="prefs.language === value">✓</text>
        </button>
      </scroll-view>
    </view>
  </view>
</template>

<style scoped>
.quick-prefs {
  display: flex;
  gap: 8px;
}

.pref-anchor {
  position: relative;
}

.quick-button {
  font-size: 17px;
}

.quick-options {
  position: absolute;
  top: calc(100% + 2px);
  right: 0;
  z-index: 10;
  width: 210px;
  max-width: calc(100vw - 48px);
  max-height: min(46vh, 315px);
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--raised);
  box-shadow: 0 8px 24px #00000026;
}

.option .shell-row-label { overflow-wrap: anywhere; }

.option {
  min-height: 44px;
  font-size: 15px;
}

.option-selected {
  color: var(--accent-text);
  background: var(--accent);
}
</style>
