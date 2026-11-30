<script setup lang="ts">
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import { prefs, setPreference, shellStyle, tr } from '@jobs-uni/shell'
import { computed, ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { switchValue, backToCatalog, displayTitle, openDemo, routeGlyph } from '../../routeUi'

const type = ref<'recent' | 'device' | 'clock'>('recent')
const title = computed(() => tr(type.value === 'device' ? '用户与设备信息' : type.value === 'clock' ? '世界时钟' : '最近浏览'))
const recent = computed(() => prefs.recent.map(findCatalogEntry).filter((entry): entry is CatalogEntry => Boolean(entry)))
const device = ref({ model: '', system: '', brand: '', platform: '', version: '' })
const clock = ref(new Date())
let ticker: ReturnType<typeof setInterval> | undefined

const zones = [
  ['当地时间', undefined], ['北京', 'Asia/Shanghai'], ['东京', 'Asia/Tokyo'],
  ['伦敦', 'Europe/London'], ['巴黎', 'Europe/Paris'], ['纽约', 'America/New_York'],
  ['旧金山', 'America/Los_Angeles'], ['悉尼', 'Australia/Sydney'],
] as const

function zoneTime(zone?: string) {
  try {
    return clock.value.toLocaleTimeString('zh-CN', { timeZone: zone, hour12: !prefs.worldClock24Hour })
  } catch {
    return '—'
  }
}

function stopClock() {
  if (ticker) clearInterval(ticker)
  ticker = undefined
}

function copy(value: string) {
  uni.setClipboardData({ data: value, success: () => uni.showToast({ title: tr('复制成功'), icon: 'success' }) })
}

onLoad((query) => {
  type.value = query?.view === 'device' || query?.view === 'clock' ? query.view : 'recent'
  if (type.value === 'device') {
    const info = uni.getDeviceInfo()
    device.value = {
      model: info.model ?? '',
      system: info.system ?? '',
      brand: info.brand ?? '',
      platform: info.platform ?? '',
      version: uni.getAppBaseInfo().version ?? '',
    }
  }
})
onShow(() => {
  if (type.value !== 'clock') return
  stopClock()
  clock.value = new Date()
  ticker = setInterval(() => { clock.value = new Date() }, 1000)
})
onHide(stopClock)
onUnload(stopClock)
</script>

<template>
  <view class="lab-page" :style="shellStyle">
    <LabHeader :title="title" @back="backToCatalog" />
    <view class="lab-wrap drawer-body">
      <template v-if="type === 'recent'">
        <view v-if="recent.length" class="lab-card">
          <button v-for="entry in recent" :key="entry.id" class="lab-row" @click="openDemo(entry)">
            <text class="lab-row-icon">{{ routeGlyph(entry) }}</text>
            <text class="lab-row-label">{{ displayTitle(entry.title) }}</text><text class="lab-muted">›</text>
          </button>
        </view>
        <view v-else class="lab-empty"><text class="lab-empty-icon">◴</text>{{ tr('暂无记录') }}</view>
      </template>
      <view v-else-if="type === 'device'" class="lab-card">
        <button v-for="(value, label) in device" :key="label" class="lab-row" @click="copy(label + ' ' + value)">
          <text class="lab-row-label">{{ label }}</text><text class="lab-muted">{{ value || '—' }}</text><text class="lab-row-icon">▢</text>
        </button>
      </view>
      <template v-else>
        <view class="lab-card">
          <view class="lab-row">
            <text class="lab-row-label">24 h</text>
            <switch :checked="prefs.worldClock24Hour" color="#0069D9" @change="setPreference('worldClock24Hour', switchValue($event))" />
          </view>
        </view>
        <view class="lab-card">
          <view v-for="[city, zone] in zones" :key="city" class="lab-row">
            <view class="lab-row-label"><text>{{ tr(city) }}</text><text v-if="zone" class="zone lab-muted">{{ zone }}</text></view>
            <text class="zone-time">{{ zoneTime(zone) }}</text>
          </view>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped>
.drawer-body { padding-top: 16px; }
.zone { display: block; margin-top: 4px; font-size: 12px; }
.zone-time { font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
