<script setup lang="ts">
import { bt } from './business';
import { computed, getCurrentInstance, onMounted, onUnmounted, ref } from 'vue';
// #ifndef MP-WEIXIN
import likeTone from '../../more-assets/like.wav';
// #endif
import { clamp, containsPoint, eventPoint, type Point } from '@jobs-uni/touch';

const props = defineProps<{ id: string }>();
const instance = getCurrentInstance();
let pressTimer: ReturnType<typeof setTimeout> | undefined;
let bubbleTick: ReturnType<typeof setInterval> | undefined;
const flights = new Set<ReturnType<typeof setTimeout>>();
const bubbles = ref<{ id: number; drift: number }[]>([]);
const liked = ref(false);
const holding = ref(false);
let sound: UniApp.InnerAudioContext | undefined;
let soundPlayed = false;
let nextBubble = 0;
let lastLongRelease = 0;

function sendBubble() {
  const id = ++nextBubble;
  bubbles.value.push({ id, drift: Math.round((Math.random() - .5) * 134) });
  const timeout = setTimeout(() => {
    flights.delete(timeout);
    bubbles.value = bubbles.value.filter(item => item.id !== id);
  }, 950);
  flights.add(timeout);
}

function startLike() {
  if (pressTimer || holding.value) return;
  pressTimer = setTimeout(() => {
    pressTimer = undefined;
    holding.value = true;
    liked.value = true;
    soundPlayed = false;
    sendBubble();
    uni.vibrateShort?.({ type: 'medium', fail: () => {} });
    sound?.play();
    bubbleTick = setInterval(sendBubble, 160);
  }, 390);
}

function finishLike(allowSound = true) {
  clearTimeout(pressTimer);
  clearInterval(bubbleTick);
  pressTimer = undefined;
  bubbleTick = undefined;
  if (holding.value) {
    lastLongRelease = Date.now();
    if (allowSound && !soundPlayed) sound?.play();
  }
  holding.value = false;
}

function toggleLike() {
  if (!holding.value && Date.now() - lastLongRelease > 220) liked.value = !liked.value;
}

const sphereRadius = .39;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const sphereTags = Array.from({ length: 20 }, (_, index) => {
  const y = 1 - (index + .5) * 2 / 20;
  const radius = Math.sqrt(1 - y * y);
  return { id: index + 1, x: Math.cos(index * goldenAngle) * radius, y, z: Math.sin(index * goldenAngle) * radius };
});
const yaw = ref(.3);
const pitch = ref(-.15);
const autoRotate = ref(true);
const selectedTag = ref(0);
let spin: ReturnType<typeof setInterval> | undefined;
let sphereOrigin: Point | undefined;
let lastSpherePoint: Point | undefined;
let sphereMoved = false;
let lastSphereDrag = 0;

const sphereItems = computed(() => {
  const cy = Math.cos(yaw.value);
  const sy = Math.sin(yaw.value);
  const cp = Math.cos(pitch.value);
  const sp = Math.sin(pitch.value);
  return sphereTags.map(tag => {
    const x = tag.x * cy - tag.z * sy;
    const rotatedZ = tag.x * sy + tag.z * cy;
    const y = tag.y * cp - rotatedZ * sp;
    const z = tag.y * sp + rotatedZ * cp;
    return {
      id: tag.id,
      style: {
        left: ((.5 + x * sphereRadius) * 100).toFixed(2) + '%',
        top: ((.5 + y * sphereRadius) * 100).toFixed(2) + '%',
        opacity: (.48 + (z + 1) * .26).toFixed(2),
        zIndex: Math.round((z + 1) * 20),
        transform: 'translate(-50%, -50%) scale(' + (.73 + (z + 1) * .22).toFixed(2) + ')',
      },
    };
  });
});

function startSphere(event: unknown) {
  const point = eventPoint(event);
  if (!point) return;
  sphereOrigin = point;
  lastSpherePoint = point;
  sphereMoved = false;
}

function moveSphere(event: unknown) {
  const point = eventPoint(event);
  if (!point || !sphereOrigin || !lastSpherePoint) return;
  if (!sphereMoved && Math.hypot(point.x - sphereOrigin.x, point.y - sphereOrigin.y) < 5) return;
  sphereMoved = true;
  yaw.value += (point.x - lastSpherePoint.x) / 125;
  pitch.value += (point.y - lastSpherePoint.y) / 125;
  lastSpherePoint = point;
}

function finishSphere() {
  if (sphereMoved) lastSphereDrag = Date.now();
  sphereOrigin = undefined;
  lastSpherePoint = undefined;
  sphereMoved = false;
}

function chooseTag(id: number) {
  if (Date.now() - lastSphereDrag < 220) return;
  selectedTag.value = id;
  autoRotate.value = false;
}

const irregularPaths = [
  [{x: 30, y: 0}, {x: 100, y: 0}, {x: 76, y: 100}, {x: 0, y: 100}],
  [{x: 50, y: 0}, {x: 100, y: 50}, {x: 50, y: 100}, {x: 0, y: 50}],
  [{x: 50, y: 0}, {x: 64, y: 34}, {x: 99, y: 36}, {x: 72, y: 60}, {x: 82, y: 100}, {x: 50, y: 78}, {x: 18, y: 100}, {x: 28, y: 60}, {x: 1, y: 36}, {x: 36, y: 34}],
] as const;
const shapeNames = ['斜四边形', '菱形', '五角星'];
const shapeStyles = irregularPaths.map(path => 'polygon(' + path.map(({ x, y }) => x + '% ' + y + '%').join(',') + ')');
const shapeIndex = ref(0);
const hits = ref(0);
const shapeResult = ref('');
let touchTarget: Point | undefined;

function selectShape(index: number) {
  shapeIndex.value = index;
  hits.value = 0;
  shapeResult.value = '';
}

function recordShapeHit() {
  hits.value += 1;
  shapeResult.value = '命中 · %d 次';
}

function testShape(event: unknown) {
  const point = touchTarget ?? eventPoint(event);
  touchTarget = undefined;
  const path = irregularPaths[shapeIndex.value];
  if (!point || !path || !instance?.proxy) return;
  uni.createSelectorQuery().in(instance.proxy).select('.hit-stage').boundingClientRect(result => {
    if (!result || Array.isArray(result) || !result.width || !result.height || result.left === undefined || result.top === undefined) return;
    const local = { x: 100 * (point.x - result.left) / result.width, y: 100 * (point.y - result.top) / result.height };
    if (containsPoint(path, local)) recordShapeHit();
    else shapeResult.value = '未命中';
  }).exec();
}

const dockingRange = 158;
const dockOffset = ref(dockingRange);
const docking = ref(false);
const dockFeedback = ref('已吸附到底部');
let dockAnchor = 0;
let dockStartY: number | undefined;
let dockMovement = 0;

function snapDock(top: boolean) {
  docking.value = false;
  dockOffset.value = top ? 0 : dockingRange;
  dockFeedback.value = top ? '已吸附到顶部' : '已吸附到底部';
  dockStartY = undefined;
}

function startDock(event: unknown) {
  const y = eventPoint(event)?.y;
  if (y === undefined) return;
  dockStartY = y;
  dockAnchor = dockOffset.value;
  dockMovement = 0;
  docking.value = true;
}

function moveDock(event: unknown) {
  const y = eventPoint(event)?.y;
  if (y === undefined || dockStartY === undefined) return;
  dockMovement = y - dockStartY;
  dockOffset.value = clamp(dockAnchor + dockMovement, 0, dockingRange);
}

function finishDock(cancelled = false) {
  if (dockStartY === undefined) return;
  snapDock(!cancelled && Math.abs(dockMovement) > 12 ? dockMovement < 0 : dockOffset.value < dockingRange / 2);
}

onMounted(() => {
  if (props.id === 'SphereDemoVC') {
    // #ifdef H5
    autoRotate.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // #endif
    spin = setInterval(() => {
      if (autoRotate.value && !sphereOrigin) yaw.value += .012;
    }, 40);
  }
  // #ifndef MP-WEIXIN
  if (props.id === 'JobsLongPressLikeDemoVC' && typeof uni.createInnerAudioContext === 'function') {
    sound = uni.createInnerAudioContext();
    sound.src = likeTone;
    sound.onPlay(() => { soundPlayed = true; });
  }
  // #endif
});

onUnmounted(() => {
  finishLike(false);
  clearInterval(spin);
  for (const timeout of flights) clearTimeout(timeout);
  sound?.destroy();
});
</script>

<template>
  <view class="lab">
    <template v-if="id === 'JobsLongPressLikeDemoVC'">
      <text class="lab-caption">{{ bt('轻点切换点赞状态，长按持续冒泡。') }}</text>
      <view class="lab-card like-stage">
        <text v-for="bubble in bubbles" :key="bubble.id" class="like-bubble" :style="{ '--drift': bubble.drift + 'px' }" aria-hidden="true">♥</text>
        <button class="like-button" :class="{ liked, holding }" :aria-pressed="liked" :aria-label="bt(liked ? '取消点赞' : '点赞')"
          @tap="toggleLike" @touchstart="startLike" @touchend="finishLike()" @touchcancel="finishLike(false)"
          @mousedown="startLike" @mouseup="finishLike()" @mouseleave="finishLike(false)">{{ liked ? '♥' : '♡' }}</button>
      </view>
      <text class="lab-caption" aria-live="polite">{{ bt(liked ? '已点赞' : '未点赞') }}</text>
    </template>

    <template v-else-if="id === 'SphereDemoVC'">
      <text class="lab-caption">{{ bt('拖动球面旋转，点选标签查看编号。') }}</text>
      <view class="sphere-stage" @touchstart="startSphere" @touchmove.stop.prevent="moveSphere" @touchend="finishSphere"
        @touchcancel="finishSphere" @mousedown="startSphere" @mousemove="moveSphere" @mouseup="finishSphere" @mouseleave="finishSphere">
        <button v-for="tag in sphereItems" :key="tag.id" class="sphere-tag" :class="{ selected: selectedTag === tag.id }"
          :style="tag.style" :aria-label="bt('标签 %d', tag.id)" @tap="chooseTag(tag.id)">{{ tag.id }}</button>
      </view>
      <view class="lab-row">
        <button class="secondary" @tap="autoRotate = !autoRotate">{{ bt(autoRotate ? '暂停旋转' : '继续旋转') }}</button>
      </view>
      <text v-if="selectedTag" class="lab-caption" aria-live="polite">{{ bt('已选标签 %d', selectedTag) }}</text>
    </template>

    <template v-else-if="id === 'IrregularButtonDemoVC'">
      <view class="lab-row">
        <button v-for="(name, index) in shapeNames" :key="name" :class="{ secondary: shapeIndex !== index }"
          :aria-pressed="shapeIndex === index" @tap="selectShape(index)">{{ bt(name) }}</button>
      </view>
      <text class="lab-caption">{{ bt('点按色块检测命中，空白角不触发按钮。') }}</text>
      <view class="hit-stage" role="button" tabindex="0" :aria-label="bt(shapeNames[shapeIndex])"
        @keydown.enter.prevent="recordShapeHit" @keydown.space.prevent="recordShapeHit"
        @tap="testShape" @touchend="touchTarget = eventPoint($event)" @touchstart="touchTarget = undefined">
        <view class="hit-shape" :style="{ clipPath: shapeStyles[shapeIndex] }" />
      </view>
      <text v-if="shapeResult" class="lab-caption" aria-live="polite">{{ bt(shapeResult, hits) }}</text>
    </template>

    <template v-else>
      <text class="lab-caption">{{ bt('向上或向下拖动绿色面板，松手后吸附到对应的边界。') }}</text>
      <view class="lab-card">
        <text class="lab-caption">{{ bt('最高点') }}</text>
        <view class="dock-stage">
          <view class="dock-panel" :class="{ dragging: docking }" :style="{ transform: 'translateY(' + dockOffset + 'px)' }"
            @touchstart="startDock" @touchmove.stop.prevent="moveDock" @touchend="finishDock()" @touchcancel="finishDock(true)"
            @mousedown="startDock" @mousemove="moveDock" @mouseup="finishDock()" @mouseleave="finishDock(true)">{{ bt('按住并上下拖动') }}</view>
        </view>
        <text class="lab-caption">{{ bt('最低点') }}</text>
      </view>
      <view class="lab-row">
        <button class="secondary" @tap="snapDock(true)">{{ bt('吸附顶部') }}</button>
        <button class="secondary" @tap="snapDock(false)">{{ bt('吸附底部') }}</button>
      </view>
      <text class="lab-caption" aria-live="polite">{{ bt(dockFeedback) }}</text>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.like-stage { position: relative; display: flex; min-height: 238px; align-items: flex-end; justify-content: center; overflow: hidden; box-sizing: border-box; }
.lab .like-button { z-index: 1; width: 64px; height: 64px; border-radius: 32px; font-size: 36px; background: var(--bg); color: var(--text); border: 1px solid var(--border); transition: transform .14s; }
.lab .like-button.liked { color: var(--danger); }
.lab .like-button.holding { transform: scale(1.09); }
.like-bubble { position: absolute; left: 50%; bottom: 40px; color: var(--danger); font-size: 25px; pointer-events: none; animation: rise .92s forwards ease-out; }
@keyframes rise {
  from { transform: translate(-50%, 0) scale(.75); opacity: 1; }
  to { transform: translate(calc(-50% + var(--drift)), -163px) scale(1.13); opacity: 0; }
}
.sphere-stage { position: relative; width: 100%; max-width: 297px; height: 285px; align-self: center; border: 1px solid var(--border); border-radius: 50%; background: radial-gradient(circle at 40% 30%, var(--raised), var(--surface)); touch-action: none; }
.lab .sphere-tag { position: absolute; width: 39px; height: 35px; min-height: 35px; padding: 4px; border-radius: 15px; background: var(--accent); color: var(--accent-text); touch-action: none; }
.lab .sphere-tag.selected { background: var(--danger); color: var(--danger-text); }
.hit-stage { position: relative; width: 190px; height: 154px; align-self: center; cursor: pointer; background: var(--surface); }
.hit-shape { position: absolute; inset: 0; background: var(--accent); pointer-events: none; }
.dock-stage { height: 222px; overflow: hidden; }
.dock-panel { display: flex; height: 64px; justify-content: center; align-items: center; border-radius: 12px; background: var(--success, #126834); color: var(--success-text); font-weight: 650; transition: transform .28s cubic-bezier(.2,.75,.3,1); touch-action: none; cursor: ns-resize; }
.dock-panel.dragging { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .like-bubble { animation-name: fade; }
  .like-button, .dock-panel { transition: none; }
}
@keyframes fade { from { opacity: 1; } to { opacity: 0; } }
</style>
