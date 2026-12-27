<script setup lang="ts">
import { shellStyle } from '@jobs-uni/shell';
import { computed, nextTick, ref } from 'vue';
import { JobsMediaGrid, type MediaGridItem } from '@jobs-uni/media-grid';
import picture from '../../business-assets/avatar-02.png';
import photoTwo from '../../business-assets/avatar-03.png';
import { bt } from '../shared/business';

const props = defineProps<{ id: string }>();
const fixture: MediaGridItem[] = [
  { id: 'photo', kind: 'image', uri: picture },
  { id: 'splash', kind: 'video', uri: '/static/media-grid-welcome.mp4' },
  { id: 'gif', kind: 'animated', uri: '/static/media-grid-splash.gif' },
  { id: 'photo-2', kind: 'image', uri: photoTwo },
];
const selection = ref(fixture.slice());
const editing = ref(true);
const gridDemo = computed(() => props.id === 'JobsMediaGridDemoVC');
const feed = ref([
  { id: 1, author: '林遥', time: '10:09', body: '周末跟朋友见面，留了一组照片和短片。我们沿着河看落日，在街角的店里喝了一杯咖啡。等到天黑，各自走向车站时，又约好了下一次见面的时间。', liked: false, count: 2, comments: [] as string[], items: fixture },
  { id: 2, author: 'Alex', time: '10:07', body: '', liked: false, count: 0, comments: [] as string[], items: [fixture[0], fixture[3]] },
  { id: 3, author: '周远', time: '10:05', body: '今天读完朋友借给我的书。', liked: false, count: 0, comments: [] as string[], items: [] },
]);
const expanded = ref<number[]>([]);
const openMenu = ref(0);
const activeComment = ref(0);
const focus = ref(false);
const draft = ref('');

function changeEditing(event: Event) {
  editing.value = (event as CustomEvent<{ value: boolean }>).detail.value;
}

function toggleMenu(id: number) {
  openMenu.value = openMenu.value === id ? 0 : id;
}
function toggleBody(id: number) {
  expanded.value = expanded.value.includes(id) ? expanded.value.filter(value => value !== id) : [...expanded.value, id];
}
function toggleLike(post: typeof feed.value[number]) {
  post.liked = !post.liked;
  openMenu.value = 0;
}
async function comment(id: number) {
  openMenu.value = 0;
  focus.value = false;
  activeComment.value = id;
  await nextTick();
  focus.value = true;
}
function send(post: typeof feed.value[number]) {
  const message = draft.value.trim();
  if (!message) return;
  post.comments.push(message);
  draft.value = '';
  activeComment.value = 0;
  focus.value = false;
}
</script>

<template>
  <view v-if="gridDemo" class="media-lab">
    <view class="media-mode"><text>{{ bt('编辑模式') }}</text><switch :color="shellStyle['--switch']" :checked="editing" @change="changeEditing" /></view>
    <JobsMediaGrid :items="selection" :editing="editing" :translate="bt" @change="selection = $event" />
  </view>
  <view v-else class="media-lab" @tap="openMenu = 0" @touchmove="openMenu = 0">
    <view v-for="post in feed" :key="post.id" class="media-post">
      <text class="media-initial">{{ Array.from(bt(post.author))[0] }}</text>
      <view class="media-content">
        <text class="media-name">{{ bt(post.author) }}</text>
        <view v-if="post.body" class="media-body">
          <text>{{ post.id === 1 && !expanded.includes(post.id) ? bt(post.body).slice(0, 62) + '…' : bt(post.body) }}</text>
          <text v-if="post.id === 1" class="media-expand" @tap.stop="toggleBody(post.id)">{{ expanded.includes(post.id) ? bt('收起') : bt('显示') }}</text>
        </view>
        <JobsMediaGrid v-if="post.items.length" :items="post.items" :translate="bt" />
        <view class="media-footer">
          <text>{{ post.time }}</text>
          <view v-if="openMenu === post.id" class="media-actions">
            <button @tap.stop="toggleLike(post)"><text class="media-heart">{{ post.liked ? '♥' : '♡' }}</text> {{ bt(post.liked ? '取消' : '点赞') }}{{ post.count + Number(post.liked) || '' }}</button>
            <button @tap.stop="comment(post.id)">▱ {{ bt('评论') }}</button>
          </view>
          <button class="media-more" :aria-label="bt('更多操作')" @tap.stop="toggleMenu(post.id)">⋯</button>
        </view>
        <view v-for="(message, index) in post.comments" :key="index" class="media-comment">{{ bt('我') }}：{{ message }}</view>
        <view v-if="activeComment === post.id" class="media-input">
          <input v-model="draft" :focus="focus" :placeholder="bt('写一条评论')" confirm-type="send" @confirm="send(post)" />
          <button @tap.stop="send(post)">{{ bt('发送') }}</button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.media-lab {padding:12px 16px;color:var(--text,#181b22);}
.media-mode {display:flex;align-items:center;gap:10px;margin-bottom:12px;}
.media-post {display:flex;align-items:flex-start;gap:10px;padding:14px 0;border-bottom:1px solid var(--border,#7775);}
.media-initial {display:grid;place-items:center;flex:0 0 38px;height:38px;color:var(--accent-text,#fff);border-radius:8px;background:var(--accent,#25566a);}
.media-content {width:0;flex:1;}.media-name {font-weight:700;}.media-body {margin:7px 0;line-height:1.5;}
.media-expand {color:var(--accent,#23639d);padding:2px;}
.media-footer {display:flex;align-items:center;justify-content:space-between;position:relative;min-height:44px;font-size:13px;color:var(--muted,inherit);}
.media-more {margin:0;width:44px;min-height:44px;color:var(--text,#181b22);background:transparent;border:0;line-height:44px;padding:0;font-size:23px;}
.media-actions {display:flex;align-items:center;position:absolute;right:48px;top:4px;width:208px;max-width:calc(100% - 85px);height:36px;background:var(--surface,#e9ecf0);border-radius:8px;}
.media-actions button {width:50%;min-height:44px;margin:0;padding:0;border:0;background:transparent;color:var(--text,#181b22);font-size:13px;}
.media-actions button + button {border-left:1px solid var(--border,#8884);}.media-heart {color:var(--danger,#e04050);}
.media-comment {margin-bottom:6px;}.media-input {display:flex;gap:6px;align-items:center;}.media-input input {min-width:0;flex:1;color:var(--text);background:var(--surface);padding:8px;border-radius:8px;}
.media-input button {color:var(--accent-text);background:var(--accent);}
</style>
