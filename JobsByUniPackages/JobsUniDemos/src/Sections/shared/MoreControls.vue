<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import DirectionalPush from './DirectionalPush.vue';
import MoreGestureControls from './MoreGestureControls.vue';

const props = defineProps<{ id: string }>();
const gestures = ['JobsLongPressLikeDemoVC', 'SphereDemoVC', 'IrregularButtonDemoVC', 'JobsDockingScrollDemoVC'];

const rotationText = ref('');
const rotation = ref(0);
const orientations = [
  { title: '朝左', angle: -90 },
  { title: '朝上', angle: 0 },
  { title: '朝右', angle: 90 },
  { title: '朝下', angle: 180 },
];
const orientation = computed(() => orientations[rotation.value] ?? orientations[0]);

const windowWidth = ref(0);
const pixelRatio = ref(1);
const systemDirection = ref<'rtl' | 'ltr'>('ltr');
const systemAppearance = ref<'dark' | 'light'>('light');
const gamut = ref('');
const demoAppearance = ref<'system' | 'dark' | 'light'>('system');
const demoSize = ref<'system' | 'compact' | 'regular'>('system');
const demoRTL = ref<boolean>();
const fontSizes = [15, 18, 22, 28];
const fontSizeIndex = ref(1);
const wide = computed(() => demoSize.value === 'system' ? windowWidth.value >= 600 : demoSize.value === 'regular');
const dark = computed(() => (demoAppearance.value === 'system' ? systemAppearance.value : demoAppearance.value) === 'dark');
const rtl = computed(() => demoRTL.value ?? systemDirection.value === 'rtl');
let mediaTheme: MediaQueryList | undefined;
let mediaGamut: MediaQueryList | undefined;

function updateSystemTraits() {
  const view = uni.getWindowInfo();
  windowWidth.value = view.windowWidth;
  pixelRatio.value = view.pixelRatio;
  const appearance = uni.getAppBaseInfo?.()?.theme;
  systemAppearance.value = appearance === 'dark' ? 'dark' : 'light';
  let language = uni.getLocale?.() || '';
  // #ifdef H5
  systemAppearance.value = mediaTheme?.matches ? 'dark' : 'light';
  gamut.value = mediaGamut?.matches ? 'P3' : 'sRGB';
  language = window.navigator.language;
  // #endif
  systemDirection.value = /^(ar|fa|he|ur)(-|_|$)/i.test(language) ? 'rtl' : 'ltr';
}

function themeChange(event: { theme: string }) {
  systemAppearance.value = event.theme === 'dark' ? 'dark' : 'light';
}

function cycleAppearance() {
  if (demoAppearance.value === 'system') demoAppearance.value = 'light';
  else if (demoAppearance.value === 'light') demoAppearance.value = 'dark';
  else demoAppearance.value = 'system';
}

function cycleSize() {
  if (demoSize.value === 'system') demoSize.value = 'compact';
  else if (demoSize.value === 'compact') demoSize.value = 'regular';
  else demoSize.value = 'system';
}

function resetTraits() {
  demoAppearance.value = 'system';
  demoSize.value = 'system';
  demoRTL.value = undefined;
  fontSizeIndex.value = 1;
}

onMounted(() => {
  if (props.id !== 'TraitChangeDemoVC') return;
  // #ifdef H5
  mediaTheme = window.matchMedia('(prefers-color-scheme: dark)');
  mediaGamut = window.matchMedia('(color-gamut: p3)');
  mediaTheme.addEventListener('change', updateSystemTraits);
  mediaGamut.addEventListener('change', updateSystemTraits);
  window.addEventListener('languagechange', updateSystemTraits);
  // #endif
  updateSystemTraits();
  uni.onWindowResize?.(updateSystemTraits);
  uni.onThemeChange?.(themeChange);
});

onUnmounted(() => {
  if (props.id !== 'TraitChangeDemoVC') return;
  // #ifdef H5
  mediaTheme?.removeEventListener('change', updateSystemTraits);
  mediaGamut?.removeEventListener('change', updateSystemTraits);
  window.removeEventListener('languagechange', updateSystemTraits);
  // #endif
  uni.offWindowResize?.(updateSystemTraits);
  uni.offThemeChange?.(themeChange);
});

const layouts = [
  { key: 'position', name: '位置移动' },
  { key: 'size', name: '尺寸变化' },
  { key: 'alignment', name: '对齐切换' },
] as const;
const layoutFlags = ref({ position: false, size: false, alignment: false });

const titleModes = ['单行标题', '单行富文本', '双行标题', '双行富文本'];
const titleMode = ref(1);
const menuVisible = ref(false);
const navFeedback = ref('');
const richTitle = computed(() => titleMode.value % 2 === 1);
const twoLineTitle = computed(() => titleMode.value >= 2);

function navAction(action: string) {
  navFeedback.value = action;
  menuVisible.value = false;
}
</script>

<template>
  <MoreGestureControls v-if="gestures.includes(id)" :id="id" />
  <DirectionalPush v-else-if="id === 'JobsViewPushDemoVC' || id === 'SafetyPushDemoVC'" :safe="id === 'SafetyPushDemoVC'" />

  <view v-else class="lab">
    <template v-if="id === 'JobsLabelRotationDemoVC'">
      <input v-model="rotationText" maxlength="36" placeholder="输入的内容" aria-label="旋转文字" />
      <view class="lab-row">
        <button v-for="(option, index) in orientations" :key="option.title" :class="{ secondary: index !== rotation }"
          :aria-pressed="index === rotation" @tap="rotation = index">{{ option.title }}</button>
      </view>
      <view class="lab-card rotation-stage">
        <text class="rotate-label" :style="{ transform: 'rotate(' + orientation?.angle + 'deg)' }">
          {{ rotationText || '输入的内容' }}
        </text>
      </view>
      <text class="lab-caption" aria-live="polite">文字方向 · {{ orientation?.title }}</text>
    </template>

    <template v-else-if="id === 'TraitChangeDemoVC'">
      <view class="lab-card trait-card" :class="{ dark, wide, rtl }" :style="{ '--demo-font': fontSizes[fontSizeIndex] + 'px' }">
        <view class="trait-swatch">{{ dark ? '深色外观' : '浅色外观' }}</view>
        <view class="trait-layout">
          <view class="trait-box">布局 · {{ wide ? '常规' : '紧凑' }}<text>{{ windowWidth }} px · {{ rtl ? 'RTL' : 'LTR' }}</text></view>
          <view class="trait-box">动态文字 <text>{{ fontSizes[fontSizeIndex] }} px · {{ pixelRatio }}×{{ gamut ? ' · ' + gamut : '' }}</text></view>
        </view>
      </view>
      <view class="lab-row">
        <button class="secondary" @tap="cycleAppearance">外观 · {{ demoAppearance === 'system' ? '跟随系统' : dark ? '深色' : '浅色' }}</button>
        <button class="secondary" @tap="cycleSize">宽度 · {{ demoSize === 'system' ? '跟随窗口' : wide ? '常规' : '紧凑' }}</button>
      </view>
      <view class="lab-row">
        <button class="secondary" @tap="fontSizeIndex = (fontSizeIndex + 1) % fontSizes.length">切换字号</button>
        <button class="secondary" @tap="demoRTL = !rtl">切换方向</button>
        <button class="secondary" @tap="resetTraits">恢复默认</button>
      </view>
    </template>

    <template v-else-if="id === 'SnapKitAnimationDemoVC'">
      <view v-for="layout in layouts" :key="layout.key" class="lab-card layout-card">
        <view class="layout-stage" :class="[layout.key, { active: layoutFlags[layout.key] }]">
          <view class="layout-marker" />
        </view>
        <button class="secondary" :aria-pressed="layoutFlags[layout.key]" @tap="layoutFlags[layout.key] = !layoutFlags[layout.key]">{{ layout.name }}</button>
      </view>
    </template>

    <template v-else>
      <view class="lab-card nav-example">
        <view class="nav-strip">
          <button class="secondary" aria-label="返回" @tap="navAction('已点返回按钮')">‹</button>
          <view class="nav-title">
            <view v-if="richTitle">
              <text class="nav-accent">合理</text><text>布局 · </text><text class="nav-highlight">富文本</text>
            </view>
            <text v-else>系统导航栏 Demo</text>
            <view v-if="twoLineTitle" class="nav-subtitle">
              <text v-if="richTitle" class="nav-accent">Jobs · </text><text>双行标题</text>
            </view>
          </view>
          <button class="secondary" aria-label="导航操作" :aria-expanded="menuVisible" @tap="menuVisible = !menuVisible">⋯</button>
        </view>
        <view v-if="menuVisible" class="lab-row nav-menu">
          <button class="secondary" @tap="navAction('已点通知')">通知</button>
          <button class="secondary" @tap="navAction('已点 hi')">hi</button>
        </view>
      </view>
      <view class="lab-row">
        <button v-for="(option, index) in titleModes" :key="option" :class="{ secondary: index !== titleMode }"
          :aria-pressed="index === titleMode" @tap="titleMode = index">{{ option }}</button>
      </view>
      <text v-if="navFeedback" class="lab-caption" aria-live="polite">{{ navFeedback }}</text>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.rotation-stage { display: flex; min-height: 226px; align-items: center; justify-content: center; overflow: hidden; }
.rotate-label { display: block; max-width: 204px; max-height: 142px; overflow: hidden; overflow-wrap: anywhere; color: var(--accent); text-align: center; font-size: 19px; font-weight: 650; transition: transform .24s ease-out; }
.trait-card { --trait-bg: #e9edf8; --trait-text: #152438; --trait-surface: #fafbff; display: flex; flex-direction: column; gap: 12px; background: var(--trait-bg); color: var(--trait-text); font-size: var(--demo-font); }
.trait-card.dark { --trait-bg: #1d2436; --trait-text: #f4f7ff; --trait-surface: #293650; }
.trait-card.rtl { direction: rtl; }
.trait-swatch { padding: 22px 14px; border-radius: 11px; color: #fff; font-weight: 650; background: linear-gradient(95deg,#2258ac,#6544a6); }
.trait-card.dark .trait-swatch { background: linear-gradient(95deg,#0d3972,#4a2675); }
.trait-layout { display: flex; flex-direction: column; gap: 8px; }
.trait-card.wide .trait-layout { flex-direction: row; }
.trait-box { flex: 1; min-width: 0; padding: 12px; border-radius: 9px; background: var(--trait-surface); overflow-wrap: anywhere; }
.trait-box text { display: block; margin-top: 5px; font-size: .75em; }
.layout-card { display: flex; flex-direction: column; gap: 8px; }
.layout-stage { position: relative; height: 68px; overflow: hidden; border-radius: 9px; background: var(--bg); }
.layout-marker { position: absolute; width: 44px; height: 32px; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 9px; background: var(--accent); transition: width .36s, height .36s, left .36s, transform .36s; }
.layout-stage.position.active .layout-marker { left: 77%; }
.layout-stage.size .layout-marker { width: 58px; height: 28px; background: #00857e; }
.layout-stage.size.active .layout-marker { width: 126px; height: 48px; }
.layout-stage.alignment .layout-marker { width: 104px; left: 9px; transform: translate(0, -50%); background: #6254c7; }
.layout-stage.alignment.active .layout-marker { left: calc(100% - 113px); }
.nav-example { padding: 9px; }
.nav-strip { display: flex; align-items: center; gap: 6px; min-height: 60px; border-radius: 10px; background: var(--bg); }
.nav-title { flex: 1; min-width: 0; font-weight: 700; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nav-accent { color: var(--accent); }
.nav-highlight { color: var(--text); background: var(--surface); border-radius: 5px; padding: 2px 3px; }
.nav-subtitle { margin-top: 3px; font-size: 12px; color: var(--muted); }
.nav-strip button { margin: 5px; min-width: 42px; font-size: 21px; }
.nav-menu { margin-top: 7px; }
@media (prefers-reduced-motion: reduce) { .rotate-label, .layout-marker { transition: none; } }
</style>
