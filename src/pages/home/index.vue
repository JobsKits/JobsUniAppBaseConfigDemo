<script setup lang="ts">
import { onBackPress, onHide, onLoad, onPageScroll, onPullDownRefresh, onResize, onShow, onUnload } from '@dcloudio/uni-app'
import { catalog, findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import { initializePreferences, locale, prefs, setPreference, shellStyle, tr } from '@jobs-uni/shell'
import { computed, ref, watch } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import PreferenceMenu from '../../components/PreferenceMenu.vue'
import { displayTitle, openDemo, routeGlyph } from '../../routeUi'
import { useWindowTheme } from '../../windowTheme'

useWindowTheme()

const expanded = ref<string[]>(catalog[0] ? [catalog[0].id] : [])
const menu = ref(false)
const drawer = ref(false)
const splash = ref(false)
const countdown = ref(5)
const clockInstant = ref(new Date())
const timeText = computed(() => clockInstant.value.toLocaleTimeString(locale.value, { hour12: false }))
const spin = ref(0)
const spinning = ref(true)
const reorder = ref(false)
const pageScrollTop = ref(0)
let departure = false
let timeTimer: ReturnType<typeof setInterval> | undefined
let splashTimer: ReturnType<typeof setInterval> | undefined
let dragY: number | undefined
let swipeStart: { x: number; y: number } | undefined
const windowInfo = ref(uni.getWindowInfo())
const drawerSafeTop = computed(() => windowInfo.value.safeAreaInsets?.top ?? windowInfo.value.statusBarHeight ?? 0)
const homeStyle = computed(() => {
  const area = windowInfo.value.safeAreaInsets
  return {
    ...shellStyle.value,
    '--lab-left': `max(${area?.left ?? 0}px, env(safe-area-inset-left, 0px))`,
    '--lab-right': `max(${area?.right ?? 0}px, env(safe-area-inset-right, 0px))`,
    '--lab-bottom': `max(${area?.bottom ?? 0}px, env(safe-area-inset-bottom, 0px))`,
  }
})

const drawerItems = [
  ['用户信息', 'user', '/pages/drawer/index?view=device'],
  ['崩溃日志', 'warning', '/pages/drawer/index?view=crashes'],
  ['最近浏览', 'history', '/pages/drawer/index?view=recent'],
  ['设置', 'settings', '/pages/settings/index'],
  ['关于', 'about', '/pages/drawer/index?view=about'],
] as const

const installationDate = computed(() => {
  if (!prefs.installDate) return ''
  const date = new Date(prefs.installDate)
  return date.toLocaleString(locale.value)
})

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
  if (prefs.showClock) clockInstant.value = new Date()
  if (spinning.value) spin.value = (spin.value + 1) % 100
}

function stopClock() {
  cancelClockPress()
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

const clockStyle = ref<{ position: 'fixed'; left: string; top: string }>()
const clockButton = ref<{ $el: HTMLElement }>()
let clockPress: {
  x: number; y: number; start: number; dragging: boolean
  style: typeof clockStyle.value
  viewport: ReturnType<typeof uni.getWindowInfo>
  origin?: { left: number; top: number; width: number; height: number }
} | undefined
let ignoreClockClick = false

function beginClockPress(event: Gesture | PointerEvent) {
  if ('pointerId' in event) {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return
    const button = event.currentTarget as HTMLElement
    button.setPointerCapture(event.pointerId)
  } else if (event.touches.length !== 1) {
    return cancelClockPress()
  }
  const point = 'touches' in event ? event.touches[0] : event
  if (!point) return
  ignoreClockClick = false
  const press = {
    x: point.clientX, y: point.clientY, start: Date.now(), dragging: false,
    style: clockStyle.value, viewport: uni.getWindowInfo(),
  }
  clockPress = press
  uni.createSelectorQuery().select('.clock').boundingClientRect((result) => {
    const box = Array.isArray(result) ? result[0] : result
    if (!box || clockPress !== press) return
    const { left, top, width, height } = box
    if (left != null && top != null && width && height) clockPress.origin = { left, top, width, height }
  }).exec()
}

function trackClockPress(event: Gesture | PointerEvent, released = false) {
  const press = clockPress
  if (!press || ('pointerType' in event && event.pointerType === 'touch')) return
  const point = 'touches' in event ? (released ? event.changedTouches : event.touches)[0] : event
  if (!point) return cancelClockPress()
  const dx = point.clientX - press.x
  const dy = point.clientY - press.y
  const held = Date.now() - press.start >= 450
  if (!press.dragging && Math.hypot(dx, dy) > 12) {
    if (!held) return cancelClockPress()
    press.dragging = true
    ignoreClockClick = true
  }
  if (press.dragging && press.origin) {
    const { windowWidth, windowHeight, safeAreaInsets } = press.viewport
    const { left, top, width, height } = press.origin
    const minX = (safeAreaInsets?.left ?? 0) + 8
    const right = Math.max(minX, windowWidth - (safeAreaInsets?.right ?? 0) - width - 8)
    const bottom = windowHeight - (safeAreaInsets?.bottom || 0) - height - 8
    const x = Math.max(minX, Math.min(left + dx, right))
    const y = Math.max(drawerSafeTop.value + 8, Math.min(top + dy, bottom))
    const edge = x < (minX + right) / 2 ? minX : right
    clockStyle.value = { position: 'fixed', left: (released ? edge : x) + 'px', top: y + 'px' }
  }
  if (!released) return
  clockPress = undefined
  ignoreClockClick = true
  if (press.dragging) return
  if (held) setPreference('showClock', false)
  else go('/pages/drawer/index?view=clock')
}

function cancelClockPress() {
  if (!clockPress) return
  clockStyle.value = clockPress.style
  ignoreClockClick = true
  clockPress = undefined
}

function openClock() {
  if (!ignoreClockClick) go('/pages/drawer/index?view=clock')
  ignoreClockClick = false
}

watch([drawer, menu, reorder, splash], cancelClockPress)
// #ifdef H5
// H5 的组件事件会丢失鼠标坐标，直接在按钮上捕获指针。触摸仍走各端共用的 touch 事件。
watch(clockButton, (button, _, onCleanup) => {
  const element = button?.$el
  if (!element) return
  const controller = new AbortController()
  const options = { signal: controller.signal }
  element.addEventListener('pointerdown', beginClockPress, options)
  element.addEventListener('pointermove', trackClockPress, options)
  element.addEventListener('pointerup', (event) => trackClockPress(event, true), options)
  element.addEventListener('lostpointercapture', (event) => {
    if (event.pointerType !== 'touch') cancelClockPress()
  }, options)
  element.addEventListener('pointercancel', cancelClockPress, options)
  window.addEventListener('blur', cancelClockPress, options)
  onCleanup(() => controller.abort())
})
// #endif
function refreshWindow() {
  const previous = windowInfo.value
  const next = uni.getWindowInfo()
  windowInfo.value = next
  if (previous.windowWidth !== next.windowWidth || previous.windowHeight !== next.windowHeight) {
    cancelClockPress()
    clockStyle.value = undefined
  }
}
onResize(refreshWindow)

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
  refreshWindow()
  ignoreClockClick = false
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
  <view class="lab-page home-page" :style="homeStyle" @touchstart="beginSwipe" @touchend="finishSwipe">
    <view class="home-main" :class="{ shifted: drawer && prefs.drawerMode === 'following' }">
      <LabHeader :title="tr('功能实验室')" subtitle="JobsUniAppBaseConfigDemo" home menu
        @drawer="drawer = true; menu = false" @menu="menu = !menu">
        <button v-if="prefs.showClock && !menu && !reorder && !splash"
          ref="clockButton" class="clock" :style="clockStyle" @click="openClock" @contextmenu.prevent
          @touchstart.stop="beginClockPress" @touchmove.stop.prevent="trackClockPress"
          @touchend.stop.prevent="trackClockPress($event, true)" @touchcancel.stop="cancelClockPress">
          <text class="clock-label">{{ tr('当前时间') }}</text>
          <text class="clock-time">{{ timeText }}</text>
        </button>
        <view v-if="menu" class="menu-mask" @click="menu = false" />
        <view v-if="menu" class="function-menu">
          <PreferenceMenu class="preference-actions" />
          <button class="shell-row" @click="go('/pages/search/index')"><text>⌕</text><text>{{ tr('搜索 Demo') }}</text></button>
          <button class="shell-row" @click="toggleAll"><text>≡</text><text>{{ tr(expanded.length ? '全部收缩' : '全部展开') }}</text></button>
          <button class="shell-row" @click="reorder = !reorder; menu = false"><text>↕</text><text>{{ tr('调整排序') }}</text></button>
          <button class="shell-row" @click="go('/pages/settings/index')"><text>⚙</text><text>{{ tr('设置') }}</text></button>
        </view>
      </LabHeader>

      <view class="lab-wrap catalog-list" :class="{ 'with-clock': prefs.showClock && !clockStyle }">
        <button v-if="reorder" class="lab-icon-button order-done" @click="reorder = false">{{ tr('完成') }}</button>
        <view v-if="pinned.length" class="shell-card">
          <view class="group-head">
            <text class="group-badge">1</text>
            <view class="group-titles">
              <view class="group-heading">
                <text class="group-title">{{ tr('置顶') }}</text>
                <text class="group-count">({{ pinned.length }})</text>
              </view>
              <text class="group-note">{{ pinned.length }} Demo · {{ tr('已置顶') }}</text>
            </view>
          </view>
          <view class="group-details">
            <button v-for="entry in pinned" :key="entry.id" class="shell-row demo-row" @click="enter(entry)" @longpress="showPin(entry)">
              <text class="shell-row-icon">{{ routeGlyph(entry) }}</text>
              <text class="shell-row-label">{{ displayTitle(entry.title) }}</text>
              <text class="shell-disclosure" aria-hidden="true" />
            </button>
          </view>
        </view>
        <view v-for="(group, index) in ordered" :key="group.id" class="shell-card">
          <button class="group-head shell-group-button" :aria-expanded="expanded.includes(group.id)" @click="toggleGroup(group.id)"
            @longpress="reorder = true">
            <text class="group-badge">{{ index + (pinned.length ? 2 : 1) }}</text>
            <view class="group-titles">
              <view class="group-heading">
                <text class="group-title">{{ displayTitle(group.title) }}</text>
                <text class="group-count">({{ shown(group).length }})</text>
              </view>
              <text class="group-note">{{ shown(group).length }} Demo · {{ tr(expanded.includes(group.id) ? '已展开' : '点击展开') }}</text>
            </view>
            <text class="shell-disclosure group-disclosure" :class="{ 'is-expanded': expanded.includes(group.id) }" aria-hidden="true" />
          </button>
          <view v-if="reorder && group.id !== 'other'" class="order-row">
            <button class="lab-icon-button" :aria-label="tr('上移')" @click="moveGroup(group.id, -1)">↑</button>
            <view class="handle" @touchstart.stop="dragY = $event.touches[0]?.clientY" @touchend.stop="endDrag(group.id, $event)">≡</view>
            <button class="lab-icon-button" :aria-label="tr('下移')" @click="moveGroup(group.id, 1)">↓</button>
          </view>
          <view v-if="expanded.includes(group.id) && !reorder" class="group-details">
            <view v-for="(entry, rowIndex) in shown(group)" :key="entry.id">
              <text v-if="entry.section && entry.section !== shown(group)[rowIndex - 1]?.section" class="group-section">{{ displayTitle(entry.section) }}</text>
              <button class="shell-row demo-row" :class="'row-mode-' + ['一般模式', '省略号模式', '缩小字体模式', '连续跑马灯', '左右来回滚动'].indexOf(prefs.rowTextMode)"
                @click="enter(entry)" @longpress="showPin(entry)">
                <text class="shell-row-icon">{{ routeGlyph(entry) }}</text>
                <view class="shell-row-label demo-title">
                  <text class="demo-title-text">{{ displayTitle(entry.title) }}</text>
                </view>
                <text class="shell-disclosure" aria-hidden="true" />
              </button>
            </view>
          </view>
        </view>
        <view id="catalog-bottom" class="catalog-bottom" />
      </view>
    </view>

    <button v-if="drawer" class="drawer-mask" :aria-label="tr('关闭侧滑菜单')" @click="drawer = false" />
    <view v-if="drawer" class="drawer-panel" role="navigation" :aria-label="tr('侧滑菜单')"
      :style="drawerSafeTop ? { paddingTop: drawerSafeTop + 52 + 'px' } : undefined">
      <view class="drawer-header">
        <image class="drawer-logo" src="/static/jobs.png" mode="aspectFit" />
        <text class="drawer-install lab-muted">{{ installationDate }}</text>
      </view>
      <button v-for="[label, icon, path] in drawerItems" :key="path" class="shell-row drawer-row" @click="go(path)">
        <view class="drawer-icon" :class="'drawer-icon-' + icon" aria-hidden="true">
          <text>{{ { user: '', warning: '⚠︎', history: '◴', settings: '⚙︎', about: 'ⓘ' }[icon] }}</text>
        </view>
        <text class="shell-row-label">{{ tr(label) }}</text>
        <text class="shell-disclosure" aria-hidden="true" />
      </button>
    </view>
    <view v-if="!menu && !reorder && !splash" class="float-actions" :class="{ shifted: drawer && prefs.drawerMode === 'following' }">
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
.home-page { --drawer-width: min(50vw, 340px); overflow-x: clip; }
.home-main, .float-actions { transition: transform 200ms ease; }
.shifted { transform: translateX(var(--drawer-width)); }
.clock {
  position: absolute;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
  top: calc(100% + 8px);
  left: max(15px, calc((100% - var(--lab-content-width)) / 2 + 15px));
  min-width: 114px;
  max-width: calc(100% - 30px);
  margin: 0;
  padding: 10px 16px;
  border-radius: 10px;
  color: var(--accent-text);
  background: var(--accent);
  text-align: center;
  font-size: 18px;
  line-height: 1.22;
  overflow-wrap: anywhere;
}
.clock::after, .float-button::after { border: 0; }
.clock-label, .clock-time { display: block; }
.clock-time { font-weight: 650; font-variant-numeric: tabular-nums; }
.catalog-list {
  padding-top: 16px;
  padding-inline: clamp(20px, 6.47vw, 28px);
}
.catalog-list.with-clock { padding-top: 80px; }
.group-head {
  display: flex; align-items: center; gap: 8px; width: 100%; min-height: 64px; margin: 0; padding: 11px 16px 10px;
  color: var(--text); background: transparent; text-align: left; line-height: 1.25;
}
.group-badge {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 22px; height: 22px;
  box-sizing: border-box; border: 1px solid var(--accent); border-radius: 50%; color: var(--accent);
  font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums;
}
.group-titles { flex: 1; min-width: 0; }
.group-heading { display: flex; align-items: baseline; gap: 8px; font-size: 17px; font-weight: 500; }
.group-title { min-width: 0; overflow-wrap: anywhere; }
.group-count { flex-shrink: 0; white-space: nowrap; }
.group-note { display: block; margin-top: 5px; color: var(--muted); font-size: 13px; }
.group-disclosure { margin-inline: 8px 5px; }
.group-disclosure.is-expanded { transform: rotate(45deg); }
.group-details { padding: 10px 0; }
.group-section { display: block; padding: 6px 16px; color: var(--muted); font-size: 13px; }
.group-details .demo-row {
  position: relative;
  gap: 16px;
  padding: 8px 16px 8px 20px;
  border: 0;
}
.demo-row::before {
  position: absolute;
  right: 8px;
  bottom: 0;
  left: 58px;
  border-bottom: 1px solid var(--border);
  content: '';
}
.demo-row .shell-row-icon {
  width: 22px;
  text-align: center;
  font-size: 21px;
  line-height: 1;
}
.demo-title { overflow: hidden; }
.demo-title-text { display: block; }
.row-mode-1 .demo-title-text, .row-mode-3 .demo-title-text, .row-mode-4 .demo-title-text {
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
.row-mode-2 .demo-title { font-size: 14px; }
.row-mode-3:active .demo-title-text { display: inline-block; animation: marquee 4s linear infinite; }
.row-mode-4:active .demo-title-text { display: inline-block; animation: marquee 2.8s ease-in-out infinite alternate; }
@keyframes marquee { 0%, 12% { transform: translateX(0); } 100% { transform: translateX(-44%); } }
.order-row { display: flex; align-items: center; gap: 10px; padding: 0 15px 12px; }
.order-done { margin-bottom: 12px; }
.handle { flex: 1; padding: 8px; color: var(--muted); text-align: center; touch-action: none; }
.catalog-bottom { min-height: 76px; }
.float-actions {
  position: fixed;
  right: max(calc(var(--lab-right) + 10px), calc((100% - var(--lab-content-width)) / 2 + 10px));
  bottom: max(50px, calc(16px + var(--lab-bottom)));
  left: max(calc(var(--lab-left) + 15px), calc((100% - var(--lab-content-width)) / 2 + 15px));
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}
.float-button {
  width: 50px; height: 50px; margin: 0; padding: 0; border-radius: 50%; color: var(--accent-text);
  font-size: 17px; line-height: 50px; text-align: center; pointer-events: auto;
}
.fly { width: auto; min-width: 50px; padding-inline: 10px; border-radius: 25px; background: var(--jump); }
.spin { background: var(--counter); color: var(--counter-text); font-size: 22px; font-variant-numeric: tabular-nums; }
.rolling { animation: spin 14s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.menu-mask, .drawer-mask { position: fixed; inset: 0; z-index: 12; }
.drawer-mask {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--overlay);
}
.drawer-mask::after { border: 0; }
.function-menu {
  position: absolute;
  top: 100%;
  right: max(15px, calc((100% - var(--lab-content-width)) / 2 + 15px));
  z-index: 13;
  width: min(210px, calc(100% - 30px));
  box-sizing: border-box; border: 1px solid var(--border); border-radius: 8px;
  background: var(--raised); box-shadow: 0 7px 25px #00000030;
}
.preference-actions { justify-content: flex-end; padding: 5px 8px; border-bottom: 1px solid var(--border); }
.function-menu > .shell-row { min-height: 48px; font-size: 16px; overflow-wrap: anywhere; }
.drawer-panel {
  position: fixed;
  z-index: 13;
  inset: 0 auto 0 0;
  width: var(--drawer-width);
  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: calc(52px + env(safe-area-inset-top, 0px)) 0 max(18px, env(safe-area-inset-bottom, 0px));
  padding-left: var(--lab-left);
  background: var(--bg);
}
.drawer-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  height: 110px;
  padding: 16px 12px 0;
}
.drawer-logo { width: 52px; height: 52px; border-radius: 12px; }
.drawer-install { margin-top: 8px; font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.drawer-panel .drawer-row {
  min-height: 64px;
  gap: 14px;
  padding-inline: 16px;
  border: 0;
  font-size: 15px;
  font-weight: 400;
}
.drawer-row .shell-disclosure { color: var(--muted); opacity: .6; }
.drawer-icon {
  flex: 0 0 26px;
  width: 26px;
  color: var(--accent);
  font-size: 25px;
  line-height: 1;
  text-align: center;
}
.drawer-icon-user {
  position: relative;
  height: 19px;
  box-sizing: border-box;
  border: 1.5px solid currentColor;
  border-radius: 3px;
  background:
    linear-gradient(currentColor, currentColor) 15px 4px / 7px 1px no-repeat,
    linear-gradient(currentColor, currentColor) 15px 8px / 7px 1px no-repeat,
    linear-gradient(currentColor, currentColor) 15px 12px / 7px 1px no-repeat;
}
.drawer-icon-user::before, .drawer-icon-user::after {
  position: absolute;
  left: 4px;
  background: currentColor;
  content: '';
}
.drawer-icon-user::before { top: 3px; left: 6px; width: 5px; height: 5px; border-radius: 50%; }
.drawer-icon-user::after { bottom: 3px; width: 9px; height: 5px; border-radius: 5px 5px 1px 1px; }
@media (max-height: 600px) {
  .drawer-panel { padding-block-start: calc(24px + env(safe-area-inset-top, 0px)); }
}
@media (prefers-reduced-motion: reduce) {
  .home-main, .float-actions { transition: none; }
}
.splash { position: fixed; inset: 0; z-index: 20; background: var(--bg); }
.splash-media { position: absolute; width: 100%; height: 100%; }
.skip { position: absolute; top: calc(20px + env(safe-area-inset-top)); right: calc(17px + var(--lab-right)); }
@media (any-pointer: coarse) {
  .home-page { --lab-content-width: 100%; }
}
</style>
