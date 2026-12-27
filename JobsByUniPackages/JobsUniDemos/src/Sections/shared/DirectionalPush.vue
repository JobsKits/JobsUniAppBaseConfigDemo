<script setup lang="ts">
import { shellStyle } from '@jobs-uni/shell';
import { bt } from './business';
import { computed, onUnmounted, ref } from 'vue';
import { clamp, eventPoint, type Point } from '@jobs-uni/touch';

const props = defineProps<{ safe: boolean }>();
const directions = [
  { key: 'up', title: '上', axis: 'y', sign: -1 },
  { key: 'down', title: '下', axis: 'y', sign: 1 },
  { key: 'left', title: '左', axis: 'x', sign: -1 },
  { key: 'right', title: '右', axis: 'x', sign: 1 },
] as const;
type Direction = typeof directions[number];
type Phase = 'closed' | 'opening' | 'open' | 'closing';

const selection = ref<Direction>(directions[3]);
const activeDirection = ref<Direction>();
const coverage = ref(65);
const activeCoverage = ref(100);
const phase = ref<Phase>('closed');
const entered = ref(false);
const offset = ref(0);
const dragging = ref(false);
const result = ref('');
const compact = computed(() => activeCoverage.value <= 40);
let origin: Point | undefined;
let queued: ReturnType<typeof setTimeout> | undefined;

const optionLabels = ['大树', '小草', '太阳'];
const panelStyle = computed(() => {
  const direction = activeDirection.value;
  if (!direction) return {};
  const horizontal = direction.axis === 'x';
  const [edgeX, edgeY] = horizontal ? [direction.sign, 0] : [0, direction.sign];
  const displacement = entered.value ? Math.round(offset.value) + 'px' : '102%';
  return {
    width: horizontal ? activeCoverage.value + '%' : '100%',
    height: horizontal ? '100%' : activeCoverage.value + '%',
    left: edgeX <= 0 ? '0' : 'auto',
    right: edgeX >= 0 ? '0' : 'auto',
    top: edgeY <= 0 ? '0' : 'auto',
    bottom: edgeY >= 0 ? '0' : 'auto',
    transform: 'translate(' + (edgeX ? (edgeX < 0 ? '-' : '') + displacement : '0') + ',' +
      (edgeY ? (edgeY < 0 ? '-' : '') + displacement : '0') + ')',
  };
});

function setCoverage(event: unknown) {
  const next = (event as { detail?: { value?: number } }).detail?.value;
  if (typeof next === 'number') coverage.value = clamp(next, 25, 100);
}

function open(direction: Direction) {
  if (phase.value !== 'closed') return;
  phase.value = 'opening';
  activeDirection.value = direction;
  activeCoverage.value = props.safe ? 100 : coverage.value;
  entered.value = false;
  offset.value = 0;
  queued = setTimeout(() => {
    entered.value = true;
    queued = setTimeout(() => { phase.value = 'open'; }, 260);
  }, 45);
}

function close(item?: string) {
  if (phase.value !== 'open') return;
  if (item) result.value = item;
  phase.value = 'closing';
  origin = undefined;
  dragging.value = false;
  entered.value = false;
  queued = setTimeout(() => {
    offset.value = 0;
    activeDirection.value = undefined;
    phase.value = 'closed';
  }, 260);
}

function startDrag(event: unknown) {
  if (phase.value !== 'open') return;
  origin = eventPoint(event);
}

function moveDrag(event: unknown) {
  const current = eventPoint(event);
  const direction = activeDirection.value;
  if (!current || !origin || !direction || phase.value !== 'open') return;
  const primary = (current[direction.axis] - origin[direction.axis]) * direction.sign;
  const crossAxis = direction.axis === 'x' ? 'y' : 'x';
  const secondary = Math.abs(current[crossAxis] - origin[crossAxis]);
  if (!dragging.value && (primary < 8 || secondary > primary)) return;
  dragging.value = true;
  offset.value = Math.max(0, primary);
}

function endDrag(cancelled = false) {
  origin = undefined;
  if (!dragging.value) return;
  dragging.value = false;
  if (!cancelled && offset.value > 62) close();
  else offset.value = 0;
}

onUnmounted(() => clearTimeout(queued));
</script>

<template>
  <view class="lab">
    <template v-if="safe">
      <text class="lab-caption">{{ bt('选择进入方向，返回时沿原路退出。连续触发只打开一次。') }}</text>
      <view class="lab-row">
        <button v-for="direction in directions" :key="direction.key" class="secondary" :disabled="phase !== 'closed'"
          @tap="open(direction)">{{ bt('从%@方打开', bt(direction.title)) }}</button>
      </view>
    </template>
    <template v-else>
      <view class="lab-row">
        <button v-for="direction in directions" :key="direction.key" :aria-pressed="selection.key === direction.key"
          :class="{ secondary: selection.key !== direction.key }" @tap="selection = direction">{{ bt(direction.title) }}</button>
      </view>
      <text class="lab-caption">{{ bt('覆盖比例') }} {{ coverage }}%</text>
      <slider :value="coverage" :min="25" :max="100" :step="1"
        :active-color="shellStyle['--accent']" :background-color="shellStyle['--control-track']" :block-color="shellStyle['--accent']"
        @change="setCoverage" @changing="setCoverage" />
      <button :disabled="phase !== 'closed'" @tap="open(selection)">Push BView</button>
      <text class="lab-caption">{{ bt('沿进入方向拖动面板，或轻点露出的底层区域返回。') }}</text>
    </template>

    <view class="push-stage">
      <view class="push-base">
        <text class="lab-headline">{{ safe ? bt('原页面') : 'AView' }}</text>
        <text v-if="result" class="lab-caption" aria-live="polite">{{ bt('回来了 · %@', bt(result)) }}</text>
      </view>
      <view v-if="activeDirection" class="push-scrim" :class="{ visible: entered }" @tap="close()" />
      <view v-if="activeDirection" class="push-panel" :class="{ dragging, compact }" :style="panelStyle"
        @touchstart="startDrag" @touchmove.stop.prevent="moveDrag" @touchend="endDrag()" @touchcancel="endDrag(true)"
        @mousedown="startDrag" @mousemove="moveDrag" @mouseup="endDrag()" @mouseleave="endDrag(true)">
        <text v-if="!compact" class="lab-headline">{{ safe ? bt('从%@方进入', bt(activeDirection.title)) : 'BView' }}</text>
        <view v-if="safe" class="lab-row options">
          <button v-for="item in optionLabels" :key="item" class="secondary" @tap="close(item)">{{ bt(item) }}</button>
        </view>
        <button @tap="close()">{{ bt(compact ? '返回' : '原路返回') }}</button>
      </view>
    </view>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.push-stage { position: relative; isolation: isolate; overflow: hidden; min-height: 270px; border: 1px solid var(--border); border-radius: 15px; background: var(--surface); }
.push-base { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.push-scrim { position: absolute; inset: 0; background: var(--overlay, #0007); opacity: 0; transition: opacity .25s; }
.push-scrim.visible { opacity: 1; }
.push-panel { position: absolute; z-index: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; box-sizing: border-box; padding: 12px; border-radius: 14px; border: 1px solid var(--border); background: var(--raised, var(--bg)); overflow: hidden; touch-action: none; transition: transform .24s cubic-bezier(.2,.73,.25,1); }
.push-panel.dragging { transition: none; }
.push-panel.compact { padding: 5px; }
.push-panel .lab-headline { margin: 0; text-align: center; }
.push-panel .options button { flex-basis: 64px; }
.push-panel button { max-width: 100%; }
@media (prefers-reduced-motion: reduce) { .push-scrim, .push-panel { transition-duration: .01s; } }
</style>
