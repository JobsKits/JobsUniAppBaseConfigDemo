<script setup lang="ts">
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import { locale, prefs, setPreference, shellStyle, tr } from '@jobs-uni/shell'
import { computed, ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { clearDiagnostics, readDiagnostics, type Diagnostic } from '@jobs-uni/diagnostics'
import { switchValue, backToCatalog, displayTitle, openDemo, routeGlyph } from '../../routeUi'
import { useWindowTheme } from '../../windowTheme'

useWindowTheme()

const drawerTitles = {
  recent: '最近浏览',
  device: '用户与设备信息',
  clock: '世界时钟',
  crashes: '崩溃日志',
  crash: '运行日志详情',
  about: '关于',
}
const runtimeNames: Record<string, string> = { web: 'H5', h5: 'H5', 'app-plus': 'App', app: 'App', 'mp-weixin': '微信小程序' }
const type = ref<keyof typeof drawerTitles>('recent')
const title = computed(() => tr(drawerTitles[type.value]))
const recent = ref<CatalogEntry[]>([])
const deviceOpen = ref(true)
const userOpen = ref(true)
const device = ref<[string, string][]>([])
const about = ref<[string, string][]>([])
const appName = ref('')
const reports = ref<Diagnostic[]>([])
const reportId = ref('')
const sampleReports: Diagnostic[] = [
  { id: 'sample-type', kind: 'error', time: 0, message: 'TypeError: Cannot read properties of undefined' },
  { id: 'sample-range', kind: 'error', time: 0, message: 'RangeError: Invalid array length' },
  { id: 'sample-promise', kind: 'rejection', time: 0, message: 'Error: Request timed out' },
]
const report = computed(() => [...sampleReports, ...reports.value].find(({ id }) => id === reportId.value))
const clock = ref(new Date())
let ticker: ReturnType<typeof setInterval> | undefined

const zones = [
  ['当地时间', undefined], ['北京', 'Asia/Shanghai'], ['东京', 'Asia/Tokyo'],
  ['伦敦', 'Europe/London'], ['巴黎', 'Europe/Paris'], ['纽约', 'America/New_York'],
  ['旧金山', 'America/Los_Angeles'], ['悉尼', 'Australia/Sydney'],
] as const

function fieldValue(label: string, value: string) {
  return label === '运行平台' ? tr(value) : value
}

function zoneTime(zone?: string) {
  try {
    return clock.value.toLocaleTimeString(locale.value, { timeZone: zone, hour12: !prefs.worldClock24Hour })
  } catch {
    return '—'
  }
}

function stopClock() {
  if (ticker) clearInterval(ticker)
  ticker = undefined
}

function copy(value: string) {
  uni.setClipboardData({
    data: value,
    success: () => uni.showToast({ title: tr('复制成功'), icon: 'success' }),
    fail: () => uni.showToast({ title: tr('复制失败'), icon: 'none' }),
  })
}

function reloadRecent() {
  recent.value = prefs.recent.map(findCatalogEntry).filter((entry): entry is CatalogEntry => Boolean(entry))
}

function openReport(id: string) {
  uni.navigateTo({ url: '/pages/drawer/index?view=crash&id=' + encodeURIComponent(id) })
}

function reportLabel(record: Diagnostic) {
  if (!record.time) return tr('示例日志')
  return new Date(record.time).toLocaleString(locale.value)
}

function requestClearReports() {
  uni.showModal({
    title: tr('清空本机运行错误？'),
    confirmText: tr('清空'),
    cancelText: tr('取消'),
    success: ({ confirm }) => {
      if (!confirm) return
      if (clearDiagnostics()) reports.value = []
      else uni.showToast({ title: tr('清空失败'), icon: 'none' })
    },
  })
}

onLoad((query) => {
  const view = query?.view
  if (view && Object.prototype.hasOwnProperty.call(drawerTitles, view)) {
    type.value = view as keyof typeof drawerTitles
  }
  reportId.value = typeof query?.id === 'string' ? query.id : ''
  if (type.value !== 'device' && type.value !== 'about') return
  const app = uni.getAppBaseInfo()
  const { uniPlatform } = app as typeof app & { uniPlatform?: string }
  const runtime = runtimeNames[uniPlatform ?? ''] || uniPlatform || '—'
  appName.value = app.appName || 'Jobs Uni-app Demo'
  const appFields: [string, string][] = [
    ['应用版本', app.appVersion || '—'],
    ['构建版本', app.appVersionCode?.toString() || '—'],
    ['运行平台', runtime],
  ]
  if (type.value === 'device') {
    const info = uni.getDeviceInfo()
    const { osName, osVersion } = uni.getSystemInfoSync()
    device.value = [
      ['设备型号', info.deviceModel || info.model || '—'],
      ['设备品牌', info.deviceBrand || info.brand || '—'],
      ['操作系统', [osName, osVersion].filter(Boolean).join(' ') || info.system || '—'],
      ...appFields,
    ]
  } else {
    about.value = appFields
  }
})
onShow(() => {
  if (type.value === 'recent') reloadRecent()
  if (type.value === 'crashes' || type.value === 'crash') reports.value = readDiagnostics()
  if (type.value !== 'clock') return
  stopClock()
  clock.value = new Date()
  ticker = setInterval(() => { clock.value = new Date() }, 1000)
})
onHide(stopClock)
onUnload(stopClock)
</script>

<template>
  <view class="lab-page" :class="{ 'grouped-page': type === 'device' || type === 'crashes' || type === 'about' }" :style="shellStyle">
    <LabHeader :title="title" :center-title="type === 'clock'" @back="backToCatalog" />
    <view class="lab-wrap drawer-body">
      <template v-if="type === 'recent'">
        <view v-if="recent.length" class="shell-card">
          <button v-for="entry in recent" :key="entry.id" class="shell-row" @click="openDemo(entry)">
            <text class="shell-row-icon">{{ routeGlyph(entry) }}</text>
            <text class="shell-row-label">{{ displayTitle(entry.title) }}</text>
            <text class="shell-disclosure" aria-hidden="true" />
          </button>
        </view>
        <button v-else class="recent-empty" @click="reloadRecent">
          <text class="recent-icon" aria-hidden="true">◴</text>
          <text class="empty-title">{{ tr('尚无最近使用') }}</text>
          <text class="lab-muted">{{ tr('打开一个 Demo 后会显示在这里，点击重新加载') }}</text>
        </button>
      </template>
      <template v-else-if="type === 'device'">
        <view class="shell-card device-card">
          <button class="shell-row section-toggle" :aria-expanded="userOpen" @click="userOpen = !userOpen">
            <text>{{ tr('用户信息') }}</text><text class="section-count lab-muted">1</text>
            <text class="shell-disclosure section-chevron" :class="{ 'section-open': userOpen }" aria-hidden="true" />
          </button>
          <view v-if="userOpen" class="shell-row field-row">
            <text class="field-title">{{ tr('登录状态') }}</text><text class="field-value lab-muted">{{ tr('未登录') }}</text>
          </view>
        </view>
        <view class="shell-card device-card">
          <button class="shell-row section-toggle" :aria-expanded="deviceOpen" @click="deviceOpen = !deviceOpen">
            <text>{{ tr('本机设备') }}</text><text class="section-count lab-muted">{{ device.length }}</text>
            <text class="shell-disclosure section-chevron" :class="{ 'section-open': deviceOpen }" aria-hidden="true" />
          </button>
          <template v-if="deviceOpen">
            <button v-for="[label, value] in device" :key="label" class="shell-row field-row" @click="copy(tr(label) + ' ' + fieldValue(label, value))">
              <text class="field-title">{{ tr(label) }}</text><text class="field-value lab-muted">{{ fieldValue(label, value) }}</text>
            </button>
          </template>
        </view>
      </template>
      <template v-else-if="type === 'crashes'">
        <view class="log-actions">
          <button class="lab-icon-button" @click="reports = readDiagnostics()">{{ tr('刷新') }}</button>
          <button class="lab-icon-button log-clear" :disabled="!reports.length" @click="requestClearReports">{{ tr('清空') }}</button>
        </view>
        <text class="diagnostic-caption lab-muted">{{ tr('示例日志') }}</text>
        <view class="shell-card device-card">
          <button v-for="item in sampleReports" :key="item.id" class="shell-row log-row" @click="openReport(item.id)">
            <view class="shell-row-label">
              <text class="log-message">{{ item.message }}</text>
              <text class="lab-muted log-note">{{ tr('示例日志') }}</text>
            </view>
            <text class="shell-disclosure" aria-hidden="true" />
          </button>
        </view>
        <text class="diagnostic-caption lab-muted">{{ tr('本机运行错误') }}</text>
        <view v-if="reports.length" class="shell-card device-card">
          <button v-for="item in reports" :key="item.id" class="shell-row log-row" @click="openReport(item.id)">
            <view class="shell-row-label">
              <text class="log-message">{{ item.message }}</text>
              <text class="lab-muted log-note">{{ reportLabel(item) }}</text>
            </view>
            <text class="shell-disclosure" aria-hidden="true" />
          </button>
        </view>
        <text v-else class="log-empty lab-muted">{{ tr('暂无本机运行错误') }}</text>
      </template>
      <template v-else-if="type === 'crash'">
        <view v-if="report" class="report-detail">
          <text class="log-note lab-muted">{{ reportLabel(report) }}</text>
          <text class="report-message" selectable>{{ report.message }}</text>
          <button class="lab-icon-button copy-report" @click="copy(report.message)">{{ tr('复制日志') }}</button>
        </view>
        <view v-else class="lab-empty">{{ tr('暂无数据') }}</view>
      </template>
      <template v-else-if="type === 'about'">
        <view class="about-header">
          <image class="about-icon" src="/static/jobs.png" mode="aspectFit" />
          <text class="about-name">{{ appName }}</text>
        </view>
        <view class="shell-card device-card">
          <view v-for="[label, value] in about" :key="label" class="shell-row field-row">
            <text class="field-title">{{ tr(label) }}</text><text class="field-value lab-muted">{{ fieldValue(label, value) }}</text>
          </view>
        </view>
      </template>
      <template v-else>
        <view class="shell-card">
          <view class="shell-row">
            <text class="shell-row-label">{{ tr('24 小时制') }}</text>
            <switch :aria-label="tr('24 小时制')" :checked="prefs.worldClock24Hour" :color="shellStyle['--switch']" @change="setPreference('worldClock24Hour', switchValue($event))" />
          </view>
        </view>
        <view class="shell-card">
          <view v-for="[city, zone] in zones" :key="city" class="shell-row">
            <view class="shell-row-label"><text>{{ tr(city) }}</text><text v-if="zone" class="zone lab-muted">{{ zone }}</text></view>
            <text class="zone-time">{{ zoneTime(zone) }}</text>
          </view>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped>
.drawer-body { padding-top: 12px; }
.grouped-page { background: var(--surface); }
.device-card { border-radius: 12px; background: var(--raised); }
.section-toggle { font-weight: 600; }
.section-count { flex: 1; font-size: 13px; font-weight: 400; }
.section-chevron { transform: rotate(45deg); }
.section-chevron.section-open { transform: rotate(225deg); }
.field-row { min-height: 52px; font-size: 15px; }
.field-title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.field-value { max-width: 60%; text-align: right; overflow-wrap: anywhere; }
.recent-empty {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  width: 100%; margin: 0; padding: 32px 12px; min-height: calc(100vh - 84px);
  justify-content: center; border: 0; background: transparent; color: var(--text); font-size: 14px; line-height: 1.4;
}
.recent-empty::after { border: 0; }
.recent-icon { font-size: 25px; }
.empty-title, .about-name { font-size: 18px; font-weight: 600; }
.log-actions { display: flex; justify-content: space-between; margin-bottom: 12px; }
.log-actions button, .copy-report { min-height: 44px; font-size: 14px; color: var(--accent); }
.log-actions .log-clear { color: var(--danger); }
.log-actions .log-clear[disabled] { opacity: .5; }
.diagnostic-caption, .log-empty { display: block; margin: 0 4px 6px; font-size: 13px; }
.log-message, .log-note { display: block; overflow-wrap: anywhere; }
.log-message { font-size: 16px; font-weight: 600; }
.log-note { margin-top: 4px; font-size: 13px; }
.report-detail { padding-top: 4px; }
.report-message {
  display: block; margin: 10px 0 16px; padding: 14px; border-radius: 12px;
  background: var(--surface); font: 14px/1.55 monospace; overflow-wrap: anywhere;
}
.about-header {
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  padding: 24px 0 20px; text-align: center;
}
.about-icon { width: 60px; height: 60px; border-radius: 14px; }
.zone { display: block; margin-top: 4px; font-size: 12px; }
.zone-time { flex-shrink: 0; max-width: 60%; overflow-wrap: anywhere; font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
