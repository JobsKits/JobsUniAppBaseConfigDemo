<script setup lang="ts">
import { onBackPress, onHide, onLoad, onPageScroll, onPullDownRefresh, onShow, onUnload } from '@dcloudio/uni-app'
import { catalog, findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import { initializePreferences, prefs, setPreference, shellStyle, tr } from '@jobs-uni/shell'
import { computed, ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import PreferenceMenu from '../../components/PreferenceMenu.vue'
import { displayTitle, openDemo, routeGlyph } from '../../routeUi'

const expanded = ref<string[]>(catalog[0] ? [catalog[0].id] : [])
const menu = ref(false)
const drawer = ref(false)
const splash = ref(false)
const countdown = ref(5)
const timeText = ref('')
const spin = ref(0)
const spinning = ref(true)
const reorder = ref(false)
const pageScrollTop = ref(0)
let departure = false
let timeTimer: ReturnType<typeof setInterval> | undefined
let splashTimer: ReturnType<typeof setInterval> | undefined
let dragY: number | undefined
let swipeStart: { x: number; y: number } | undefined

const ordered = computed(() => {
  const byId = new Map(catalog.map((group) => [group.id, group]))
  const sequence: CatalogEntry[] = []
  const other = catalog.find((group) => group.id === 'other')
  for (const id of prefs.order) {
    const group = byId.get(id)
    if (!group || group.id === 'other') continue
    sequence.push(group)
    byId.delete(id)
  }
  for (const group of byId.values()) if (group.id !== 'other') sequence.push(group)
  if (other) sequence.push(other)
  return sequence
})

const pinned = computed(() => prefs.pinned.map(findCatalogEntry).filter((entry): entry is CatalogEntry => entry !== undefined))
const shown = (group: CatalogEntry) => group.children?.filter((entry) => !prefs.pinned.includes(entry.id)) ?? []

function toggleGroup(id: string) {
  if (reorder.value) return
  expanded.value = expanded.value.includes(id) ? expanded.value.filter((item) => item !== id) : [...expanded.value, id]
}

function toggleAll() {
  expanded.value = expanded.value.length ? [] : ordered.value.map((group) => group.id)
  menu.value = false
}

function moveGroup(id: string, delta: number) {
  const sequence = ordered.value.map((group) => group.id)
  const index = sequence.indexOf(id)
  if (index < 0 || id === 'other') return
  const last = sequence[sequence.length - 1] === 'other' ? sequence.length - 2 : sequence.length - 1
  const next = Math.max(0, Math.min(last, index + delta))
  if (next === index) return
  sequence.splice(index, 1)
  sequence.splice(next, 0, id)
  setPreference('order', sequence)
}

function showPin(entry: CatalogEntry) {
  const alreadyPinned = prefs.pinned.includes(entry.id)
  uni.showActionSheet({
    itemList: [tr(alreadyPinned ? '取消置顶' : '置顶')],
    success: () => {
      setPreference('pinned', alreadyPinned ? prefs.pinned.filter((id) => id !== entry.id) : [...prefs.pinned, entry.id])
      if (!alreadyPinned) uni.pageScrollTo({ scrollTop: 0, duration: 240 })
    },
  })
}

function go(path: string) {
  drawer.value = false
  menu.value = false
  uni.navigateTo({ url: path })
}

function enter(entry: CatalogEntry) {
  departure = true
  openDemo(entry)
}

function finishSplash() {
  splash.value = false
  if (splashTimer) clearInterval(splashTimer)
  splashTimer = undefined
}

function updateClock() {
  timeText.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  if (spinning.value) spin.value = (spin.value + 1) % 100
}

function stopClock() {
  if (timeTimer) clearInterval(timeTimer)
  timeTimer = undefined
}

function jumpList() {
  if (pageScrollTop.value > 24) {
    uni.pageScrollTo({ scrollTop: 0, duration: 250 })
  } else {
    uni.pageScrollTo({ selector: '#catalog-bottom', duration: 250 })
  }
}

type TouchPoint = { clientX: number; clientY: number }
type Gesture = { touches: ArrayLike<TouchPoint>; changedTouches: ArrayLike<TouchPoint> }

function beginSwipe(event: Gesture) {
  const first = event.touches[0]
  if (!first) return
  swipeStart = { x: first.clientX, y: first.clientY }
}

function finishSwipe(event: Gesture) {
  const first = swipeStart
  const last = event.changedTouches[0]
  swipeStart = undefined
  if (!first || !last) return
  const horizontal = last.clientX - first.x
  if (Math.abs(horizontal) < Math.abs(last.clientY - first.y) * 1.5) return
  if (drawer.value && horizontal < -40) drawer.value = false
  else if (first.x <= 24 && horizontal > 40 && !splash.value && !reorder.value) {
    drawer.value = true
    menu.value = false
  }
}

function endDrag(id: string, event: Gesture) {
  const start = dragY
  const point = event.changedTouches[0]
  dragY = undefined
  if (start === undefined || !point) return
  const offset = point.clientY - start
  if (Math.abs(offset) >= 35) moveGroup(id, Math.sign(offset) * Math.max(1, Math.round(Math.abs(offset) / 70)))
}

onLoad(() => {
  initializePreferences()
  if (prefs.showSplash) {
    splash.value = true
    splashTimer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value === 0) finishSplash()
    }, 1000)
  }
})

onShow(() => {
  stopClock()
  updateClock()
  timeTimer = setInterval(updateClock, 1000)
  if (!departure) return
  departure = false
  if (prefs.collapseOnReturn) expanded.value = []
  if (prefs.returnToTop) uni.pageScrollTo({ scrollTop: 0, duration: 0 })
})

onPageScroll(({ scrollTop }) => { pageScrollTop.value = scrollTop })
onPullDownRefresh(() => { updateClock(); uni.stopPullDownRefresh() })
onHide(stopClock)
onUnload(() => { stopClock(); finishSplash() })
onBackPress(() => {
  if (splash.value) { finishSplash(); return true }
  if (drawer.value) { drawer.value = false; return true }
  if (menu.value) { menu.value = false; return true }
  if (reorder.value) { reorder.value = false; return true }
  return false
})
</script>

<template>
  <view class="lab-page" :style="shellStyle" @touchstart="beginSwipe" @touchend="finishSwipe">
    <view class="home-main" :class="{ shifted: drawer && prefs.drawerMode === 'following' }">
      <LabHeader :title="tr('功能实验室')" subtitle="JobsUniAppBaseConfigDemo" home menu
        @drawer="drawer = true; menu = false" @menu="menu = !menu">
        <view class="lab-wrap home-tools">
          <button class="lab-icon-button" :aria-label="tr('搜索 Demo')" @click="go('/pages/search/index')">⌕</button>
          <button v-if="prefs.showClock" class="clock" @click="go('/pages/drawer/index?view=clock')">
            <text class="clock-label">{{ tr('当前时间') }}</text>
            <text class="clock-time">{{ timeText }}</text>
          </button>
          <PreferenceMenu class="preference-actions" />
        </view>
      </LabHeader>

      <view class="lab-wrap catalog-list">
        <button v-if="reorder" class="lab-icon-button order-done" @click="reorder = false">{{ tr('完成') }}</button>
        <view v-if="pinned.length" class="lab-card">
          <view class="group-head pinned-head">
            <text class="group-badge">1</text>
            <view class="group-titles">
              <text class="group-title">{{ tr('置顶') }} ({{ pinned.length }})</text>
              <text class="group-note">{{ pinned.length }} Demo · {{ tr('已置顶') }}</text>
            </view>
          </view>
          <button v-for="entry in pinned" :key="entry.id" class="lab-row" @click="enter(entry)" @longpress="showPin(entry)">
            <text class="lab-row-icon">{{ routeGlyph(entry) }}</text>
            <text class="lab-row-label">{{ displayTitle(entry.title) }}</text>
            <text class="lab-muted">›</text>
          </button>
        </view>
        <view v-for="(group, index) in ordered" :key="group.id" class="lab-card">
          <button class="group-head lab-group-button" :aria-expanded="expanded.includes(group.id)" @click="toggleGroup(group.id)"
            @longpress="reorder = true">
            <text class="group-badge">{{ index + (pinned.length ? 2 : 1) }}</text>
            <view class="group-titles">
              <text class="group-title">{{ displayTitle(group.title) }} ({{ shown(group).length }})</text>
              <text class="group-note">{{ shown(group).length }} Demo · {{ tr(expanded.includes(group.id) ? '已展开' : '点击展开') }}</text>
            </view>
            <text class="lab-muted">{{ expanded.includes(group.id) ? '⌄' : '›' }}</text>
          </button>
          <view v-if="reorder && group.id !== 'other'" class="order-row">
            <button class="lab-icon-button" :aria-label="tr('上移')" @click="moveGroup(group.id, -1)">↑</button>
            <view class="handle" @touchstart.stop="dragY = $event.touches[0]?.clientY" @touchend.stop="endDrag(group.id, $event)">≡</view>
            <button class="lab-icon-button" :aria-label="tr('下移')" @click="moveGroup(group.id, 1)">↓</button>
          </view>
          <view v-if="expanded.includes(group.id) && !reorder">
            <view v-for="(entry, rowIndex) in shown(group)" :key="entry.id">
              <text v-if="entry.section && entry.section !== shown(group)[rowIndex - 1]?.section" class="group-section">{{ displayTitle(entry.section) }}</text>
              <button class="lab-row demo-row" :class="'row-mode-' + ['一般模式', '省略号模式', '缩小字体模式', '连续跑马灯', '左右来回滚动'].indexOf(prefs.rowTextMode)"
                @click="enter(entry)" @longpress="showPin(entry)">
                <text class="lab-row-icon">{{ routeGlyph(entry) }}</text>
                <view class="lab-row-label demo-title">
                  <text class="demo-title-text">{{ displayTitle(entry.title) }}</text>
                </view>
                <text class="lab-muted">›</text>
              </button>
            </view>
          </view>
        </view>
        <view id="catalog-bottom" class="catalog-bottom" />
      </view>
    </view>

    <view v-if="menu" class="menu-mask" @click="menu = false" />
    <view v-if="menu" class="function-menu">
      <button class="lab-row" @click="go('/pages/search/index')"><text>⌕</text><text>{{ tr('搜索 Demo') }}</text></button>
      <button class="lab-row" @click="toggleAll"><text>≡</text><text>{{ tr(expanded.length ? '全部收缩' : '全部展开') }}</text></button>
      <button class="lab-row" @click="reorder = !reorder; menu = false"><text>↕</text><text>{{ tr('调整排序') }}</text></button>
      <button class="lab-row" @click="go('/pages/settings/index')"><text>⚙</text><text>{{ tr('设置') }}</text></button>
    </view>

    <view v-if="drawer" class="drawer-mask" @click="drawer = false" />
    <view v-if="drawer" class="drawer-panel">
      <button class="lab-icon-button close-drawer" :aria-label="tr('关闭侧滑菜单')" @click="drawer = false">×</button>
      <image class="drawer-logo" src="/static/jobs.png" mode="aspectFit" />
      <text class="drawer-name">Jobs Uni-app Demo</text>
      <text class="drawer-install lab-muted">{{ new Date(prefs.installDate).toLocaleString() }}</text>
      <button class="lab-row" @click="go('/pages/drawer/index?view=recent')"><text class="lab-row-icon">◴</text><text>{{ tr('最近浏览') }}</text></button>
      <button class="lab-row" @click="go('/pages/drawer/index?view=device')"><text class="lab-row-icon">ⓘ</text><text>{{ tr('用户与设备信息') }}</text></button>
      <button class="lab-row" @click="go('/pages/settings/index')"><text class="lab-row-icon">⚙</text><text>{{ tr('设置') }}</text></button>
    </view>
    <view v-if="!drawer && !menu && !reorder && !splash" class="float-actions">
      <button class="float-button fly" :aria-label="tr('按')" @click="jumpList">{{ tr('按') }}</button>
      <button class="float-button spin" :class="{ rolling: spinning }" :aria-label="tr(spinning ? '暂停计时' : '继续计时')"
        @click="spinning = !spinning">{{ spin }}</button>
    </view>

    <view v-if="splash" class="splash">
      <image class="splash-media" src="/static/splash.jpg" mode="aspectFill" />
      <button class="lab-icon-button skip" @click="finishSplash">{{ tr('跳过') }} · {{ countdown }}</button>
    </view>
  </view>
</template>

<style scoped>
.home-main { transition: transform 200ms ease; }
.shifted { transform: translateX(min(80vw, 340px)); }
.home-tools { display: flex; align-items: center; align-content: center; gap: 9px; min-height: 57px; padding-bottom: 10px; }
.preference-actions { margin-left: auto; }
.clock {
  display: flex; align-items: center; gap: 7px; min-height: 43px; margin: 0; padding: 4px 10px;
  color: #fff; background: #1565c0; text-align: left; font-size: 13px; line-height: 1.25;
}
.clock::after, .float-button::after { border: 0; }
.clock-time { font-weight: 650; font-variant-numeric: tabular-nums; }
.catalog-list { padding-top: 14px; }
.group-head {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; margin: 0; padding: 12px 16px;
  color: var(--text); background: transparent; text-align: left; line-height: 1.25;
}
.group-badge {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 26px; height: 26px;
  box-sizing: border-box; border: 1px solid var(--accent); border-radius: 50%; color: var(--accent); font-size: 13px;
}
.group-titles { flex: 1; min-width: 0; }
.group-title, .group-note { display: block; }
.group-title { font-size: 17px; font-weight: 650; overflow-wrap: anywhere; }
.group-note { margin-top: 4px; color: var(--muted); font-size: 13px; }
.group-section { display: block; padding: 6px 15px; border-top: 1px solid var(--border); color: var(--muted); font-size: 12px; }
.pinned-head, .demo-row { border-top: 1px solid var(--border); }
.demo-title { overflow: hidden; }
.demo-title-text { display: block; }
.row-mode-1 .demo-title, .row-mode-3 .demo-title, .row-mode-4 .demo-title { white-space: nowrap; text-overflow: ellipsis; }
.row-mode-2 .demo-title { font-size: 14px; }
.row-mode-3:active .demo-title-text { display: inline-block; animation: marquee 4s linear infinite; }
.row-mode-4:active .demo-title-text { display: inline-block; animation: marquee 2.8s ease-in-out infinite alternate; }
@keyframes marquee { 0%, 12% { transform: translateX(0); } 100% { transform: translateX(-44%); } }
.order-row { display: flex; align-items: center; gap: 10px; padding: 0 15px 12px; }
.order-done { margin-bottom: 12px; }
.handle { flex: 1; padding: 8px; color: var(--muted); text-align: center; touch-action: none; }
.catalog-bottom { min-height: 76px; }
.float-actions { position: fixed; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom)); left: 16px; display: flex; justify-content: space-between; pointer-events: none; }
.float-button {
  width: 48px; height: 48px; margin: 0; padding: 0; border-radius: 50%; color: #fff;
  font-size: 17px; font-weight: 650; line-height: 48px; text-align: center; pointer-events: auto;
}
.fly { background: #9c27b0; }
.spin { background: #a64500; }
.rolling { animation: spin 14s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.menu-mask, .drawer-mask { position: fixed; inset: 0; z-index: 12; }
.drawer-mask { background: var(--overlay); }
.function-menu {
  position: absolute; top: calc(62px + env(safe-area-inset-top)); right: 15px; z-index: 13; width: min(250px, calc(100% - 30px));
  box-sizing: border-box; overflow: hidden; border: 1px solid var(--border); border-radius: 12px;
  background: var(--raised); box-shadow: 0 7px 25px #00000030;
}
.drawer-panel {
  position: fixed; z-index: 13; top: 0; bottom: 0; left: 0; width: min(80vw, 340px); box-sizing: border-box; overflow-y: auto;
  padding: calc(24px + env(safe-area-inset-top)) 16px 24px; background: var(--raised);
}
.close-drawer { position: absolute; top: calc(16px + env(safe-area-inset-top)); right: 10px; }
.drawer-logo { width: 68px; height: 68px; margin: 10px 0; border-radius: 16px; }
.drawer-name, .drawer-install { display: block; }
.drawer-name { font-size: 18px; font-weight: 650; }
.drawer-install { margin: 8px 0 20px; font-size: 13px; }
.splash { position: fixed; inset: 0; z-index: 20; background: var(--bg); }
.splash-media { position: absolute; width: 100%; height: 100%; }
.skip { position: absolute; top: calc(20px + env(safe-area-inset-top)); right: 17px; }
@media (max-width: 380px) {
  .clock { flex-direction: column; align-items: flex-start; gap: 0; }
}
</style>
