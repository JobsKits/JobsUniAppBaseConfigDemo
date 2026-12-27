<script setup lang="ts">
import { bt } from './business';
import { onUnmounted, reactive, ref } from 'vue';

type RefreshSection = {
  id: 'horizontal' | 'vertical';
  title: string;
  rows: number[];
  next: number;
  status: string;
};

const styles = [
  { id: 'morph', title: '形变' },
  { id: 'dots', title: '双球' },
  { id: 'spin', title: '转圈' },
];
const expanded = ref(false);
const style = ref(styles[0]);
const makeRows = (start = 1, count = 8) => Array.from({ length: count }, (_, i) => start + i);
const sections = reactive<RefreshSection[]>([
  { id: 'horizontal', title: '横向刷新', rows: makeRows(), next: 9, status: '' },
  { id: 'vertical', title: '竖向刷新', rows: makeRows(), next: 9, status: '' },
]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function refresh(section: RefreshSection, append: boolean) {
  if (timers.has(section.id)) return;
  section.status = append ? '正在加载…' : '正在刷新…';

  timers.set(section.id, setTimeout(() => {
    if (append) {
      section.rows.push(...makeRows(section.next, 4));
      section.next += 4;
    } else {
      section.rows = makeRows();
      section.next = 9;
    }
    section.status = '';
    timers.delete(section.id);
  }, 550));
}

onUnmounted(() => {
  for (const timer of timers.values()) clearTimeout(timer);
});
</script>

<template>
  <view class="refresh-demo">
    <button class="secondary refresh-disclosure" :aria-expanded="expanded" aria-controls="refresh-style-options" @click="expanded = !expanded">
      <text>{{ bt('动画插件') }} · {{ bt(style.title) }}</text>
      <text aria-hidden="true">{{ expanded ? '▾' : '▸' }}</text>
    </button>
    <view v-if="expanded" id="refresh-style-options" class="lab-row" :aria-label="bt('动画插件')">
      <button v-for="option in styles" :key="option.id" :class="{ secondary: style.id !== option.id }"
        :aria-pressed="style.id === option.id" @click="style = option">{{ bt(option.title) }}</button>
    </view>

    <view v-for="section in sections" :key="section.id" class="refresh-section">
      <text class="lab-headline">{{ bt(section.title) }}</text>
      <view class="lab-row">
        <button :id="'refresh-' + section.id" :disabled="!!section.status" @click="refresh(section, false)">{{ bt('重新加载') }}</button>
        <button class="secondary" :disabled="!!section.status" @click="refresh(section, true)">{{ bt('加载更多') }}</button>
      </view>
      <view v-if="section.status" class="refresh-progress" role="status">
        <text class="refresh-indicator" :class="style.id" aria-hidden="true"><text class="refresh-dot" /><text class="refresh-dot" /></text>
        <text>{{ bt(section.status) }}</text>
      </view>
      <view class="refresh-rows" :class="section.id">
        <view v-for="row in section.rows" :key="row" class="lab-card">{{ bt('第 %d 项', row) }}</view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.refresh-demo, .refresh-section { display: grid; gap: 8px; min-width: 0; }
.refresh-demo { gap: 16px; }
.refresh-disclosure { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
.refresh-section .lab-headline { margin: 0; }
.refresh-rows { display: flex; gap: 6px; }
.refresh-rows.horizontal { overflow-x: auto; }
.refresh-rows.horizontal .lab-card { flex: 0 0 112px; }
.refresh-rows.vertical { flex-direction: column; max-height: 164px; overflow-y: auto; }
.refresh-progress { display: flex; gap: 6px; align-items: center; min-height: 24px; font-size: 13px; }
.refresh-indicator { display: inline-flex; justify-content: center; align-items: center; position: relative; height: 20px; width: 20px; color: var(--accent, #0069d9); }
.refresh-indicator.morph { background: currentColor; animation: refresh-morph 680ms ease-in-out infinite alternate; }
.refresh-indicator.dots .refresh-dot { position: absolute; height: 9px; width: 9px; border-radius: 50%; animation: refresh-dot 680ms ease-in-out infinite alternate; }
.refresh-indicator.dots .refresh-dot:first-child { background: var(--danger); }
.refresh-indicator.dots .refresh-dot:last-child { background: var(--success); animation-direction: alternate-reverse; }
.refresh-indicator.spin { border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: refresh-spin 660ms linear infinite; }
@keyframes refresh-morph { from { border-radius: 15%; transform: scale(.7); } to { border-radius: 50%; transform: rotate(45deg) scale(.9); } }
@keyframes refresh-dot { from { transform: translateX(-5px); } to { transform: translateX(5px); } }
@keyframes refresh-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .refresh-indicator, .refresh-indicator .refresh-dot { animation: none !important; } }
</style>
