<script setup lang="ts">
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
const prefix = ref('倒计时');
const suffix = ref('秒后再次发送验证码');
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
  return state.value === 'completed' ? '重新发送验证码' : '开始倒计时';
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
  <view class="lab timer">
    <template v-if="mode === 'countdown'">
      <view class="lab-card">
        <text class="lab-headline">倒计时配置</text>
        <text class="lab-caption">倒计时进行中，设置和发送操作暂停。</text>
      </view>
      <view class="form-label">
        <text>前缀</text>
        <input v-model="prefix" :disabled="state === 'running'" placeholder="倒计时" />
      </view>
      <view class="form-label">
        <text>后缀</text>
        <input v-model="suffix" :disabled="state === 'running'" placeholder="秒后再次发送验证码" />
      </view>
      <view class="lab-row">
        <view class="form-label">
          <text>起始秒数</text>
          <input v-model="from" type="number" :disabled="state === 'running'" />
        </view>
        <view class="form-label">
          <text>结束秒数</text>
          <input v-model="until" type="number" :disabled="state === 'running'" />
        </view>
      </view>
      <text v-if="error" class="lab-caption lab-error">{{ error }}</text>
      <button id="jobs-uni-countdown" :disabled="state === 'running'" @tap="startCountdown">{{ status }}</button>
      <progress v-if="id === 'JobsCountdownLayerDemoVC'" :percent="Math.max(0, 100 - Math.abs(current - finishCount) * 100 / Math.max(1, Math.abs(startCount - finishCount)))" stroke-width="6" />
    </template>
    <template v-else-if="mode === 'clock'">
      <view class="lab-card dial">
        <text>{{ format(new Date(now).getHours() * 3600 + new Date(now).getMinutes() * 60 + new Date(now).getSeconds()) }}</text>
        <text class="lab-caption">当前本地时间</text>
      </view>
      <view v-if="id === 'JobsImageRotationDemoVC'" class="lab-row">
        <view class="clock-hand" :style="{ transform: 'rotate(' + now / 6000 * 360 % 360 + 'deg)' }">↑</view>
        <view class="clock-hand" :style="{ transform: 'rotate(-' + now / 3000 * 360 % 360 + 'deg)' }">↑</view>
      </view>
    </template>
    <template v-else-if="mode === 'progress'">
      <view class="lab-card dial">
        <text>{{ step }}%</text>
        <progress :percent="direction ? 100 - step : step" stroke-width="9" activeColor="#0069d9" />
      </view>
      <slider :value="step" :show-value="true" @change="setProgress" />
      <button class="secondary" @tap="direction = !direction">方向 {{ direction ? '反向' : '正向' }}</button>
    </template>
    <template v-else-if="mode === 'worker'">
      <input :value="input" placeholder="输入后观察节流、防抖" @input="workerEvent" />
      <view class="lab-card">
        <text class="lab-headline">输入 {{ immediate }} 次 · 节流触发 {{ throttled }} 次</text>
        <text class="lab-output">最后一次防抖输出 {{ debounced }}</text>
      </view>
    </template>
    <template v-else>
      <view class="lab-card dial">
        <text>{{ format(duration / 1000) }}</text>
        <text class="lab-caption">{{ state === 'running' ? '计时中' : '正计时' }}</text>
      </view>
      <view class="lab-row">
        <button @tap="toggleStopwatch">{{ state === 'running' ? '暂停' : state === 'paused' ? '继续' : '开始' }}</button>
        <button class="secondary" @tap="state = 'ready'; duration = 0">重置</button>
      </view>
    </template>
  </view>
</template>

<style src="./lab.css"></style>
<style scoped>
.form-label { flex: 1; min-width: 120px; display: flex; flex-direction: column; gap: 4px; }
.dial { text-align: center; font-size: 42px; font-variant-numeric: tabular-nums; }
.clock-hand { flex: 1; text-align: center; font-size: 52px; color: var(--accent, #0069d9); }
</style>
