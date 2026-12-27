<script setup lang="ts">
import { shellStyle } from '@jobs-uni/shell';
import { JobsMediaSourceSheet, type JobsMediaSource } from '@jobs-uni/media-source-sheet';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import avatarOne from '../../business-assets/avatar-01.png';
import avatarTwo from '../../business-assets/avatar-02.png';
import avatarThree from '../../business-assets/avatar-03.png';
import avatarFour from '../../business-assets/avatar-04.png';
import sampleClip from '../../business-assets/avatar-history-sample.mp4';
import { bt } from './business';

type Avatar = { id: number; src: string; video: boolean; local?: boolean; poster?: string };
type TouchPoint = { clientY?: number; pageY?: number };

const media = ref<Avatar[]>([avatarOne, avatarTwo, avatarThree, avatarFour, sampleClip].map(
  (src, id) => ({ id, src, video: id === 4 }),
));
const current = ref(media.value[0]!);
const expanded = ref(false);
const page = ref(0);
const menuOpen = ref(false);
const visible = ref(true);
const muted = ref(true);
const waiting = ref(true);
const activeVideo = computed(() => {
  const active = media.value[page.value];
  return expanded.value && !menuOpen.value && visible.value && active?.video ? active : null;
});
const autoPage = computed(() => visible.value && !menuOpen.value && !media.value.some(item => item.video));
let nextId = media.value.length;
let touchStart = 0;
let dragged = false;
let active = true;

watch(activeVideo, () => {
  muted.value = true;
  waiting.value = true;
});
const reveal = () => { visible.value = true; };
const hide = () => { visible.value = false; };
// #ifdef H5
const syncVisibility = () => { visible.value = !document.hidden; };
// #endif
onMounted(() => {
  // #ifdef H5
  document.addEventListener('visibilitychange', syncVisibility);
  // #endif
  // #ifndef H5
  uni.onAppHide?.(hide);
  uni.onAppShow?.(reveal);
  // #endif
});
onBeforeUnmount(() => {
  active = false;
  // #ifdef H5
  document.removeEventListener('visibilitychange', syncVisibility);
  for (const item of media.value) {
    if (item.local) URL.revokeObjectURL(item.src);
  }
  // #endif
  // #ifndef H5
  uni.offAppHide?.(hide);
  uni.offAppShow?.(reveal);
  // #endif
});

function start(event: { touches?: ArrayLike<TouchPoint> }) {
  const touch = event.touches?.[0];
  touchStart = touch?.clientY ?? touch?.pageY ?? 0;
  dragged = false;
}
function end(event: { changedTouches?: ArrayLike<TouchPoint> }) {
  const touch = event.changedTouches?.[0];
  const distance = (touch?.clientY ?? touch?.pageY ?? touchStart) - touchStart;
  if (Math.abs(distance) < 50) return;
  dragged = true;
  expanded.value = distance > 0;
  if (expanded.value) page.value = 0;
}
function openMenu() {
  if (!dragged) menuOpen.value = true;
  dragged = false;
}
function addAvatar(src: string, video: boolean, poster?: string, local?: boolean) {
  if (!active || !src) return;
  const item = { id: nextId++, src, video, poster, local };
  current.value = item;
  media.value = [item, ...media.value];
  page.value = 0;
}
function choose(source: JobsMediaSource) {
  menuOpen.value = false;
  if (source === 'camera') {
    uni.chooseImage({
      count: 1,
      sourceType: ['camera'],
      success: result => addAvatar(
        Array.isArray(result.tempFilePaths) ? result.tempFilePaths[0]! : result.tempFilePaths,
        false,
      ),
      fail: showPickError,
    });
    return;
  }
  // #ifdef H5
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*,video/*';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!active || !file) return;
    const video = file.type.startsWith('video/') || /\.(mp4|m4v|mov|webm|avi|mkv)$/i.test(file.name);
    addAvatar(URL.createObjectURL(file), video, undefined, true);
  }, { once: true });
  input.click();
  // #endif
  // #ifndef H5
  if (typeof uni.chooseMedia === 'function') {
    uni.chooseMedia({
      count: 1,
      sourceType: ['album'],
      mediaType: ['image', 'video'],
      success: result => {
        const file = result.tempFiles[0];
        if (file) addAvatar(file.tempFilePath, file.fileType === 'video', file.thumbTempFilePath);
      },
      fail: showPickError,
    });
  } else {
    uni.chooseImage({
      count: 1,
      sourceType: ['album'],
      success: result => addAvatar(
        Array.isArray(result.tempFilePaths) ? result.tempFilePaths[0]! : result.tempFilePaths,
        false,
      ),
      fail: showPickError,
    });
  }
  // #endif
}
function showPickError(error: { errMsg?: string }) {
  if (active && !error.errMsg?.toLowerCase().includes('cancel')) {
    uni.showToast({ title: bt('无法读取头像媒体'), icon: 'none' });
  }
}
function removeCurrentPage() {
  const item = media.value[page.value];
  if (!item || item.id === current.value.id) return;
  uni.showModal({
    confirmText: bt('确定'), cancelText: bt('取消'),
    title: bt('删除头像'),
    content: bt('从头像历史移除这张图片或视频？'),
    success: result => {
      if (!active || !result.confirm) return;
      // #ifdef H5
      if (item.local) URL.revokeObjectURL(item.src);
      // #endif
      media.value = media.value.filter(entry => entry.id !== item.id);
      page.value = Math.min(page.value, media.value.length - 1);
    },
  });
}
</script>

<template>
  <view class="lab avatar-carousel" @touchstart="start" @touchend="end">
    <button v-if="!expanded" class="avatar-trigger" :aria-label="bt('编辑头像')" @tap="openMenu">
      <image class="large-avatar" :src="current.video ? current.poster || avatarOne : current.src" mode="aspectFill" />
    </button>
    <swiper v-else class="history-pages" indicator-dots :indicator-color="shellStyle['--control-track']" :indicator-active-color="shellStyle['--accent']"
      :current="page" :autoplay="autoPage" :interval="5000" @change="page = $event.detail.current">
      <swiper-item v-for="item in media" :key="item.id">
        <video v-if="activeVideo?.id === item.id" class="avatar-video" :src="item.src" :muted="muted"
          :controls="false" :show-center-play-btn="false" autoplay loop object-fit="cover"
          @waiting="waiting = true" @timeupdate="waiting = false" @error="waiting = false" @tap="openMenu">
          <cover-view class="mute" :aria-label="bt(muted ? '开启声音' : '关闭声音')" @tap.stop="muted = !muted">
            {{ muted ? '🔇' : '🔊' }}
          </cover-view>
          <cover-view v-if="waiting" class="video-loading" role="status" :aria-label="bt('正在加载')">
            <cover-view class="spinner" />
          </cover-view>
        </video>
        <image v-else :src="item.video ? item.poster || avatarOne : item.src" mode="aspectFill" @tap="openMenu" />
      </swiper-item>
    </swiper>
    <button v-if="expanded && media[page]?.id !== current.id" class="danger" @tap="removeCurrentPage">{{ bt('删除头像') }}</button>
    <JobsMediaSourceSheet :open="menuOpen" :gallery="bt('相册')" :camera="bt('照相')" :cancel="bt('取消')"
      @dismiss="menuOpen = false" @choose="choose" />
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.avatar-carousel { touch-action: pan-x; }
.avatar-carousel .avatar-trigger { display: block; width: 88px; height: 88px; padding: 0; margin: 0 auto; border: 0; border-radius: 50%; overflow: hidden; background: var(--surface); }
.avatar-trigger::after { border: 0; }
.large-avatar { display: block; width: 100%; height: 100%; }
.history-pages { width: 100%; height: 245px; overflow: hidden; border: 1px solid var(--border, #dadde4); border-radius: 8px; background: var(--surface, #f1f2f7); }
.history-pages image, .avatar-video { position: relative; display: block; width: 100%; height: 100%; }
.mute { position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; line-height: 44px; text-align: center; border-radius: 50%; background: #181818; color: #fff; }
.video-loading { position: absolute; top: 50%; left: 50%; width: 32px; height: 32px; margin: -16px 0 0 -16px; pointer-events: none; }
.spinner { width: 24px; height: 24px; border: 3px solid #fff6; border-top-color: #fff; border-radius: 50%; animation: video-spin 800ms linear infinite; }
@keyframes video-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
</style>
