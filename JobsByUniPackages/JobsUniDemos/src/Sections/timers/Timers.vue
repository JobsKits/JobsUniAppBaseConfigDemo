<script setup lang="ts">
import { shellStyle } from '@jobs-uni/shell';
import { bt } from '../shared/business';
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{ id: string }>();
const mode = computed(() => {
  if (props.id === 'JobsCountdownDemoVC' || props.id === 'JobsCountdownLayerDemoVC') return 'countdown';
  if (props.id === 'ClockDemoVC' || props.id === 'JobsImageRotationDemoVC') return 'clock';
  if (props.id === 'JobsSysProgressDemoVC' || props.id === 'JobsProgressDemoVC' || props.id === 'FTDashboadDemoVC') return 'progress';
  if (props.id === 'JobsWorkerDemoVC') return 'worker';
  return 'stopwatch';
});

const from = ref('7');
const until = ref('0');
function editableLabel(key: string) {
  const custom = ref<string>();
  return computed({
    get: () => custom.value ?? bt(key),
    set: (value: string) => { custom.value = value; },
  });
}

const prefix = editableLabel('倒计时');
const suffix = editableLabel('秒后再次发送验证码');
const state = ref<'ready' | 'running' | 'completed' | 'paused'>('ready');
const now = ref(Date.now());
const duration = ref(0);
const current = ref(-1);
const step = ref(0);
const direction = ref(false);
const input = ref('');
const immediate = ref(0);
const throttled = ref(0);
const debounced = ref('');
const error = ref('');
let start = 0;
let deadline = 0;
let startCount = 7;
let finishCount = 0;
let lastCall = 0;
let repeat: ReturnType<typeof setInterval> | undefined;
let delayed: ReturnType<typeof setTimeout> | undefined;

const format = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60].map(x => String(x).padStart(2, '0')).join(':');
};
const status = computed(() => {
  if (state.value === 'running') return `${prefix.value} ${current.value} ${suffix.value}`;
  return bt(state.value === 'completed' ? '重新发送验证码' : '开始倒计时');
});

function tick() {
  now.value = Date.now();
  if (state.value !== 'running') return;
  if (mode.value === 'countdown') {
    const left = Math.max(0, Math.ceil((deadline - now.value) / 1000));
    const distance = Math.abs(startCount - finishCount) - left;
    current.value = startCount <= finishCount ? startCount + distance : startCount - distance;
    if (!left) state.value = 'completed';
    return;
  }
  if (mode.value === 'stopwatch') duration.value = Math.max(0, now.value - start);
}

function startCountdown() {
  if (state.value === 'running') return;
  const first = Number(from.value);
  const last = Number(until.value);
  if (!String(from.value).trim() || !String(until.value).trim() || !Number.isInteger(first) || !Number.isInteger(last) || first < 0 || last < 0 || first === last || Math.abs(first - last) > 600) {
    error.value = '请输入不同的非负整数，范围相差不超过 600 秒。';
    return;
  }
  error.value = '';
  startCount = first;
  finishCount = last;
  current.value = first;
  deadline = Date.now() + Math.abs(first - last) * 1000;
  state.value = 'running';
}

function toggleStopwatch() {
  if (state.value === 'running') {
    tick();
    state.value = 'paused';
    return;
  }
  start = Date.now() - duration.value;
  state.value = 'running';
}

function handleWorker(value: string) {
  input.value = value;
  immediate.value += 1;
  if (Date.now() - lastCall >= 600) {
    throttled.value += 1;
    lastCall = Date.now();
  }
  clearTimeout(delayed);
  delayed = setTimeout(() => { debounced.value = value; }, 600);
}

function workerEvent(event: unknown) {
  const inputEvent = event as { detail?: { value?: string }; target?: { value?: string } };
  handleWorker(inputEvent.detail?.value ?? inputEvent.target?.value ?? '');
}

function setProgress(event: unknown) {
  const detail = (event as { detail?: { value?: number } }).detail;
  step.value = detail?.value ?? step.value;
}

onMounted(() => { repeat = setInterval(tick, 200); });
onUnmounted(() => { clearInterval(repeat); clearTimeout(delayed); });
</script>

<template>
  <view class="lab timer" :class="{ 'countdown-lab': mode === 'countdown', 'native-timer-layout': id === 'TimerDemoVC' }">
    <template v-if="mode === 'countdown'">
      <text class="countdown-intro">{{ bt('设置只在当前页面有效。倒计时期间无法重复点击。') }}</text>
      <view class="countdown-settings">
        <view class="form-label">
          <text>{{ bt('前缀') }}</text>
          <input v-model="prefix" :aria-label="bt('前缀')" :disabled="state === 'running'" :placeholder="bt('倒计时')" />
        </view>
        <view class="form-label">
          <text>{{ bt('后缀') }}</text>
          <input v-model="suffix" :aria-label="bt('后缀')" :disabled="state === 'running'" :placeholder="bt('秒后再次发送验证码')" />
        </view>
        <view class="countdown-seconds">
          <text>{{ bt('起始秒数') }}</text>
          <input v-model="from" type="number" :aria-label="bt('起始秒数')" :disabled="state === 'running'" />
        </view>
        <view class="countdown-seconds">
          <text>{{ bt('结束秒数') }}</text>
          <input v-model="until" type="number" :aria-label="bt('结束秒数')" :disabled="state === 'running'" />
        </view>
      </view>
      <text v-if="error" class="lab-caption lab-error">{{ bt(error) }}</text>
      <button id="jobs-uni-countdown" :disabled="state === 'running'" @tap="startCountdown">{{ status }}</button>
      <progress v-if="id === 'JobsCountdownLayerDemoVC'" :percent="Math.max(0, 100 - Math.abs(current - finishCount) * 100 / Math.max(1, Math.abs(startCount - finishCount)))" stroke-width="6"
        :active-color="shellStyle['--accent']" :background-color="shellStyle['--control-track']" />
    </template>
    <template v-else-if="mode === 'clock'">
      <view class="lab-card dial">
        <text>{{ format(new Date(now).getHours() * 3600 + new Date(now).getMinutes() * 60 + new Date(now).getSeconds()) }}</text>
        <text class="lab-caption">{{ bt('当前本地时间') }}</text>
      </view>
      <view v-if="id === 'JobsImageRotationDemoVC'" class="lab-row">
        <view class="clock-hand" :style="{ transform: 'rotate(' + now / 6000 * 360 % 360 + 'deg)' }">↑</view>
        <view class="clock-hand" :style="{ transform: 'rotate(-' + now / 3000 * 360 % 360 + 'deg)' }">↑</view>
      </view>
    </template>
    <template v-else-if="mode === 'progress'">
      <view class="lab-card dial">
        <text>{{ step }}%</text>
        <progress :percent="direction ? 100 - step : step" stroke-width="9"
          :active-color="shellStyle['--accent']" :background-color="shellStyle['--control-track']" />
      </view>
      <slider :value="step" :show-value="true" :active-color="shellStyle['--accent']" :background-color="shellStyle['--control-track']" :block-color="shellStyle['--accent']"
        @change="setProgress" />
      <button class="secondary" @tap="direction = !direction">{{ bt('方向') }} {{ bt(direction ? '反向' : '正向') }}</button>
    </template>
    <template v-else-if="mode === 'worker'">
      <input :value="input" :placeholder="bt('输入后观察节流、防抖')" @input="workerEvent" />
      <view class="lab-card">
        <text class="lab-headline">{{ bt('输入 %d 次 · 节流触发 %d 次', immediate, throttled) }}</text>
        <text class="lab-output">{{ bt('最后一次防抖输出') }} {{ debounced }}</text>
      </view>
    </template>
    <template v-else>
      <view class="lab-card dial stopwatch">
        <text class="lab-caption stopwatch-label">{{ bt(state === 'running' ? '计时中' : '正计时') }}</text>
        <text>{{ format(duration / 1000) }}</text>
      </view>
      <view class="lab-row stopwatch-actions">
        <button @tap="toggleStopwatch">{{ bt(state === 'running' ? '暂停' : state === 'paused' ? '继续' : '开始') }}</button>
        <button class="secondary" @tap="state = 'ready'; duration = 0">{{ bt('重置') }}</button>
      </view>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
/* #ifdef H5 */
.timer :deep(.uni-slider-value) { color: var(--text); }
/* #endif */
.countdown-lab { padding: 22px 24px calc(24px + env(safe-area-inset-bottom)); }
.countdown-intro { font-size: 17px; margin-bottom: 2px; }
.countdown-settings, .form-label { display: flex; flex-direction: column; gap: 10px; }
.countdown-seconds { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.countdown-seconds input { flex: 0 1 124px; min-width: 0; }
#jobs-uni-countdown { min-height: 54px; font-size: 16px; }
.dial { text-align: center; font-size: 42px; font-variant-numeric: tabular-nums; }
.stopwatch { display: flex; flex-direction: column; gap: 4px; font-size: 20px; font-weight: 600; }
.stopwatch .stopwatch-label { font-size: 17px; }
.native-timer-layout { padding-inline: 40px; }
.native-timer-layout .stopwatch { padding: 0; border: 0; background: transparent; }
.native-timer-layout .stopwatch-actions { flex-direction: column; align-items: stretch; }
.native-timer-layout .stopwatch-actions button { flex: auto; min-height: 56px; font-size: 22px; }
.clock-hand { flex: 1; text-align: center; font-size: 52px; color: var(--accent, #0069d9); }
</style>
