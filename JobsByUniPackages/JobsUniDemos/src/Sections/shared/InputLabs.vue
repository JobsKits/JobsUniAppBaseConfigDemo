<script setup lang="ts">
import { shellStyle } from '@jobs-uni/shell';
import { bt } from './business';
import { computed, getCurrentInstance, onMounted, ref, watch } from 'vue';

const props = defineProps<{ id: string }>();
type Point = { x: number; y: number };
type Stroke = Point[];
type PadTouch = { x?: number; y?: number; clientX?: number; clientY?: number; pageX?: number; pageY?: number };

const instance = getCurrentInstance();
const padWidth = ref(320);
const padHeight = 240;
const strokes = ref<Stroke[]>([]);
const feedback = ref('');
const search = ref('');
const history = ref<string[]>([]);
const topics = ['手势解锁', '倒计时按钮', 'JobsNetworking', '数据库', '白天与黑夜', 'JobsSwiftTimer', '系统剪贴板'];
const results = computed(() => {
  const key = search.value.trim().toLocaleLowerCase();
  return key ? topics.filter(topic => bt(topic).toLocaleLowerCase().includes(key) || topic.toLocaleLowerCase().includes(key)) : [];
});
let current: Stroke | undefined;
let box: { left: number; top: number } | undefined;

function locate() {
  if (!instance?.proxy) return;
  uni.createSelectorQuery().in(instance.proxy).select('#jobs-uni-paper').boundingClientRect(result => {
    if (!result || Array.isArray(result)) return;
    const { left, top, width } = result;
    if (left === undefined || top === undefined) return;
    box = { left, top };
    if (width && width !== padWidth.value) {
      padWidth.value = width;
      setTimeout(paint, 50);
    }
  }).exec();
}

function point(event: unknown): Point | undefined {
  const touch = (event as { touches?: ArrayLike<PadTouch> }).touches?.[0];
  if (!touch) return undefined;
  const x = touch.x ?? ((touch.clientX ?? touch.pageX ?? 0) - (box?.left ?? 0));
  const y = touch.y ?? ((touch.clientY ?? touch.pageY ?? 0) - (box?.top ?? 0));
  return { x: Math.max(0, Math.min(1, x / padWidth.value)), y: Math.max(0, Math.min(1, y / padHeight)) };
}

function paint() {
  if (!instance?.proxy) return;
  const canvas = uni.createCanvasContext('jobs-uni-paper', instance.proxy);
  canvas.setStrokeStyle(shellStyle.value['--accent']);
  canvas.setLineWidth(3);
  canvas.setLineCap('round');
  canvas.setLineJoin('round');
  for (const stroke of strokes.value) {
    const head = stroke[0];
    if (!head) continue;
    canvas.beginPath();
    canvas.moveTo(head.x * padWidth.value, head.y * padHeight);
    if (stroke.length === 1) canvas.lineTo(head.x * padWidth.value + 0.25, head.y * padHeight);
    for (let index = 1; index < stroke.length; index++) {
      const item = stroke[index];
      if (!item) continue;
      canvas.lineTo(item.x * padWidth.value, item.y * padHeight);
    }
    canvas.stroke();
  }
  canvas.draw();
}

watch(shellStyle, () => {
  if (props.id === 'JobsHandwritingDemoVC' && strokes.value.length) paint();
});

function begin(event: unknown) {
  const head = point(event);
  if (!head) return;
  strokes.value.push([head]);
  current = strokes.value[strokes.value.length - 1];
  feedback.value = '';
  paint();
}

function move(event: unknown) {
  const item = point(event);
  if (!current || !item) return;
  current.push(item);
  paint();
}

function end() {
  current = undefined;
}

function save() {
  uni.setStorageSync('jobs.uni.handwriting', strokes.value);
  feedback.value = '笔迹已保存，重新进入后可以复看。';
}

function clear() {
  strokes.value = [];
  current = undefined;
  feedback.value = '';
  paint();
}

function addHistory(value = search.value) {
  const key = value.trim();
  if (!key) return;
  search.value = key;
  history.value = [key, ...history.value.filter(item => item !== key)].slice(0, 20);
  uni.setStorageSync('jobs.uni.search-demo-history', history.value);
}

function removeHistory(key: string) {
  history.value = history.value.filter(item => item !== key);
  uni.setStorageSync('jobs.uni.search-demo-history', history.value);
}

function clearHistory() {
  history.value = [];
  uni.removeStorageSync('jobs.uni.search-demo-history');
}

onMounted(() => {
  if (props.id === 'JobsHandwritingDemoVC') {
    const saved: unknown = uni.getStorageSync('jobs.uni.handwriting');
    if (Array.isArray(saved)) strokes.value = saved;
    locate();
    paint();
    return;
  }
  const saved: unknown = uni.getStorageSync('jobs.uni.search-demo-history');
  if (Array.isArray(saved)) history.value = saved.filter(item => typeof item === 'string');
});
</script>

<template>
  <view class="lab">
    <template v-if="id === 'JobsHandwritingDemoVC'">
      <canvas id="jobs-uni-paper" canvas-id="jobs-uni-paper" class="drawing-paper" :style="{ height: padHeight + 'px' }"
        @touchstart.stop.prevent="begin" @touchmove.stop.prevent="move" @touchend="end" @touchcancel="end" />
      <view class="lab-row">
        <button :disabled="!strokes.length" @tap="save">{{ bt('保存笔迹') }}</button>
        <button class="secondary" :disabled="!strokes.length" @tap="clear">{{ bt('清空画布') }}</button>
      </view>
    </template>
    <template v-else>
      <input v-model="search" :placeholder="bt('输入关键词搜索')" confirm-type="search" @confirm="addHistory()" />
      <view class="lab-row">
        <button @tap="addHistory()">{{ bt('搜索') }}</button>
        <button class="secondary" @tap="search = ''">{{ bt('清空输入') }}</button>
      </view>
      <view v-if="search.trim()" class="lab-card">
        <text v-if="!results.length" class="lab-caption">{{ bt('没有搜索结果') }}</text>
        <view v-for="item in results" :key="item" class="search-row" @tap="addHistory()">{{ bt(item) }}</view>
      </view>
      <view v-else class="lab-card">
        <view class="lab-row"><text>{{ bt('搜索历史') }}</text><button class="secondary" @tap="clearHistory">{{ bt('清空历史') }}</button></view>
        <view v-for="item in history" :key="item" class="search-row">
          <text class="keyword" @tap="addHistory(item)">{{ item }}</text>
          <button class="danger" @tap="removeHistory(item)">{{ bt('删除') }}</button>
        </view>
        <text v-if="!history.length" class="lab-caption">{{ bt('暂无记录') }}</text>
      </view>
    </template>
    <text v-if="feedback" class="lab-caption">{{ bt(feedback) }}</text>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.drawing-paper { width: 100%; background: var(--surface, #e8f1ff); border: 1px solid var(--border, #dadde4); border-radius: 12px; touch-action: none; }
.search-row { padding: 8px 0; display: flex; gap: 10px; align-items: center; border-bottom: 1px solid var(--border, #dadde4); }
.keyword { flex: 1; }
</style>
