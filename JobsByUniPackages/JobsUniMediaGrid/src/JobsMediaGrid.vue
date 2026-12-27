<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, ref, watch } from 'vue';
import { JobsMediaSourceSheet, type JobsMediaSource } from '@jobs-uni/media-source-sheet';
import { eventPoint } from '@jobs-uni/touch';
import type { MediaGridItem } from './index';

const props = withDefaults(defineProps<{
  items: MediaGridItem[];
  editing?: boolean;
  translate?: (text: string) => string;
}>(), { editing: false, translate: (text: string) => text });
const emit = defineEmits<{ change: [items: MediaGridItem[]] }>();
const host = getCurrentInstance()?.proxy;
const limit = 9;
let nextID = 0;
const items = computed(() => props.items.slice(0, limit));
const menu = ref(false);
const page = ref(-1);
const muted = ref(true);
const dragIndex = ref(-1);
const dragPoint = ref({ x: 0, y: 0 });
const ownedURLs = new Set<string>();
let suppressTap = false;
let start = { x: 0, y: 0 };
let previewStart: { x: number; y: number } | null = null;
type Box = { left?: number; right?: number; top?: number; bottom?: number };
let targets: Box[] = [];
let bin: Box | null = null;
type Touch = { clientX: number; clientY: number };
type TouchInput = { touches?: ArrayLike<Touch>; changedTouches?: ArrayLike<Touch> };
function point(event: TouchInput) {
  return eventPoint(event, true) ?? null;
}
function open(index: number) {
  muted.value = true;
  page.value = index;
}
function tapTile(index: number) {
  if (!suppressTap && !props.editing) open(index);
}
function startTile(event: TouchInput) {
  const origin = point(event);
  if (origin) start = origin;
  suppressTap = false;
}
function holdTile(index: number, event: TouchInput) {
  if (!items.value[index]) return;
  suppressTap = true;
  uni.vibrateShort?.({ type: 'heavy', fail: () => {} });
  if (!props.editing) {
    open(index);
    return;
  }
  dragIndex.value = index;
  dragPoint.value = point(event) ?? start;
  targets = [];
  bin = null;
  const query = uni.createSelectorQuery().in(host);
  query.selectAll('.jum-asset').boundingClientRect(value => {
    targets = Array.isArray(value) ? value : [];
  });
  query.select('.jum-bin').boundingClientRect(value => {
    if (!Array.isArray(value)) bin = value;
  });
  query.exec();
}
function moveTile(event: TouchInput) {
  const current = point(event);
  if (dragIndex.value >= 0 && current) dragPoint.value = current;
}
function inside(box: Box, location: { x: number; y: number }) {
  return location.x >= (box.left ?? Infinity) && location.x <= (box.right ?? -Infinity)
    && location.y >= (box.top ?? Infinity) && location.y <= (box.bottom ?? -Infinity);
}
function endTile(event: TouchInput) {
  const source = dragIndex.value;
  if (source < 0) return;
  dragIndex.value = -1;
  const location = point(event) ?? dragPoint.value;
  if (bin && inside(bin, location)) {
    const dropped = items.value[source];
    emit('change', items.value.filter((_, index) => index !== source));
    if (ownedURLs.delete(dropped.uri)) URL.revokeObjectURL(dropped.uri);
    return;
  }
  const target = targets.findIndex(box => inside(box, location));
  if (target >= 0 && target !== source) {
    const reordered = [...items.value];
    [reordered[source], reordered[target]] = [reordered[target], reordered[source]];
    emit('change', reordered);
  } else if (Math.hypot(location.x - start.x, location.y - start.y) < 12) {
    open(source);
  }
}
function beginPreview(event: TouchInput) {
  previewStart = point(event);
}
function endPreview(event: TouchInput) {
  const to = point(event);
  if (!previewStart || !to) return;
  const dy = Math.abs(to.y - previewStart.y);
  if (dy > 65 && dy > Math.abs(to.x - previewStart.x) * 1.25) page.value = -1;
  previewStart = null;
}
function add(paths: { uri: string; kind: MediaGridItem['kind']; poster?: string }[]) {
  if (!props.editing) return;
  const next = paths.slice(0, limit - items.value.length)
    .map(item => ({ ...item, id: 'picked-' + (++nextID) }));
  if (next.length) emit('change', [...items.value, ...next]);
}
function choose(source: JobsMediaSource) {
  menu.value = false;
  const count = limit - items.value.length;
  if (count <= 0) return;
  // #ifdef H5
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*,video/*';
  input.multiple = source === 'gallery';
  if (source === 'camera') input.setAttribute('capture', 'environment');
  input.onchange = () => add(Array.from(input.files ?? []).slice(0, count).map(file => {
    const uri = URL.createObjectURL(file);
    ownedURLs.add(uri);
    return { uri, kind: file.type.startsWith('video/') ? 'video' : file.type === 'image/gif' ? 'animated' : 'image' };
  }));
  input.click();
  // #endif
  // #ifndef H5
  const sourceType: ('album' | 'camera')[] = [source === 'camera' ? 'camera' : 'album'];
  if (uni.canIUse('chooseMedia')) {
    uni.chooseMedia({
      count: source === 'camera' ? 1 : count,
      mediaType: ['image', 'video'],
      sourceType,
      success: result => add(result.tempFiles.map(file => ({
        uri: file.tempFilePath,
        kind: file.fileType === 'video' ? 'video' : /\.gif(?:\?|$)/i.test(file.tempFilePath) ? 'animated' : 'image',
        poster: file.thumbTempFilePath,
      }))),
    });
  } else {
    uni.chooseImage({
      count: source === 'camera' ? 1 : count,
      sourceType,
      success: result => add([result.tempFilePaths].flat().map(uri => ({
        uri, kind: /\.gif(?:\?|$)/i.test(uri) ? 'animated' : 'image',
      }))),
    });
  }
  // #endif
}

watch(() => props.editing, () => { dragIndex.value = -1; menu.value = false; });
onBeforeUnmount(() => {
  // #ifdef H5
  for (const url of ownedURLs) URL.revokeObjectURL(url);
  // #endif
});
</script>

<template>
  <view class="jum-grid" :class="{ 'jum-drag': dragIndex >= 0, 'jum-edit': editing }">
    <view v-for="(item, index) in items" :key="item.id" class="jum-tile jum-asset"
      :aria-label="translate(item.kind === 'video' ? '播放视频' : '查看图片') + ' ' + (index + 1)"
      role="button" @tap="tapTile(index)" @touchstart="startTile" @longpress="holdTile(index, $event)"
      @touchmove="moveTile" @touchend="endTile" @touchcancel="dragIndex = -1">
      <image v-if="item.kind !== 'video' || item.poster" :src="item.poster || item.uri" mode="aspectFill" />
      <text v-if="item.kind === 'video'" class="jum-badge">▶</text>
    </view>
    <button v-if="editing && items.length < limit" class="jum-tile jum-add" :aria-label="translate('添加资源')" @tap="menu = true">+</button>
  </view>
  <view v-if="dragIndex >= 0 && items[dragIndex]" class="jum-ghost" :style="{ left: dragPoint.x + 'px', top: dragPoint.y + 'px' }">
    <image v-if="items[dragIndex].kind !== 'video' || items[dragIndex].poster" :src="items[dragIndex].poster || items[dragIndex].uri" mode="aspectFill" />
    <text v-else>▶</text>
  </view>
  <view v-if="dragIndex >= 0" class="jum-bin">🗑︎ {{ translate('拖动到此处进行删除') }}</view>
  <JobsMediaSourceSheet :open="menu" :camera="translate('相机')" :gallery="translate('相册')" :cancel="translate('取消')"
    @choose="choose" @dismiss="menu = false" />
  <view v-if="page >= 0" class="jum-preview">
    <swiper class="jum-pages" :current="page" @change="page = $event.detail.current" @touchstart="beginPreview" @touchend="endPreview">
      <swiper-item v-for="(item, index) in items" :key="item.id">
        <video v-if="item.kind === 'video' && page === index" class="jum-player" :src="item.uri" :poster="item.poster" :muted="muted" autoplay controls />
        <movable-area v-else-if="item.kind !== 'video'" class="jum-zoom">
          <movable-view class="jum-zoom" direction="all" scale :scale-max="3">
            <image class="jum-player" :src="item.uri" mode="aspectFit" />
          </movable-view>
        </movable-area>
      </swiper-item>
    </swiper>
    <button class="jum-icon jum-close" :aria-label="translate('关闭')" @tap="page = -1">×</button>
    <button v-if="items[page]?.kind === 'video'" class="jum-icon jum-sound" :aria-label="translate(muted ? '开启声音' : '关闭声音')" @tap="muted = !muted">{{ muted ? '♪' : '♫' }}</button>
    <view class="jum-dots">
      <text v-for="(item, index) in items" :key="item.id" :class="{ 'jum-dot-on': index === page }" @tap="page = index" />
    </view>
  </view>
</template>

<style scoped>
.jum-grid {display:flex;flex-wrap:wrap;gap:6px;width:100%;max-width:480px;}
.jum-tile {position:relative;display:flex;align-items:center;justify-content:center;width:calc((100% - 12px) / 3);aspect-ratio:1;
  border-radius:8px;overflow:hidden;color:var(--text,#242833);background:var(--surface,#e5e9f2);margin:0;padding:0;}
.jum-tile image,.jum-ghost image {width:100%;height:100%;}
.jum-edit .jum-asset {touch-action:none;}
.jum-badge {position:absolute;right:6px;bottom:6px;color:#fff;border-radius:12px;background:#192532c9;padding:1px 5px;}
.jum-add {border:1px solid currentColor;background:transparent;font-size:30px;}
.jum-ghost {position:fixed;z-index:601;pointer-events:none;transform:translate(-50%,-50%);width:84px;height:84px;
  border-radius:8px;overflow:hidden;background:var(--raised,#273955);color:var(--text,white);text-align:center;}
.jum-bin {position:fixed;z-index:600;left:0;bottom:0;right:0;background:var(--danger,#a9192c);color:var(--danger-text,white);padding:18px 10px;text-align:center;}
.jum-drag .jum-asset {animation:jum-shake 170ms ease-in-out infinite alternate;}
.jum-drag .jum-asset:nth-child(2n) {animation-delay:-95ms;}
@media (prefers-reduced-motion:reduce) {.jum-drag .jum-asset {animation:none;}}
@keyframes jum-shake {from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
.jum-preview {position:fixed;z-index:700;left:0;right:0;top:0;bottom:0;background:#000;color:#fff;}
.jum-pages,.jum-player,.jum-zoom {width:100%;height:100%;}
.jum-icon {position:absolute;top:calc(14px + env(safe-area-inset-top));width:44px;height:44px;padding:0;border:0;
  background:#181818dc;color:#fff;border-radius:50%;line-height:44px;font-size:20px;}
.jum-close {left:14px;}.jum-sound {right:14px;}
.jum-dots {position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:0;right:0;display:flex;justify-content:center;gap:8px;}
.jum-dots text {height:7px;width:7px;border:1px solid #fff;border-radius:50%;}
.jum-dots .jum-dot-on {background:#fff;}
</style>
