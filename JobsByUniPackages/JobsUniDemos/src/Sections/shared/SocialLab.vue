<script setup lang="ts">
import { JobsAdvancedList, JobsAdvancedListConfig, JobsAdvancedListModel, type JobsListItem } from "@jobs-uni/advanced-list";
import { computed, reactive, ref } from 'vue';
import avatarOne from '../../business-assets/avatar-01.png';
import avatarTwo from '../../business-assets/avatar-02.png';
import avatarThree from '../../business-assets/avatar-03.png';
import avatarFour from '../../business-assets/avatar-04.png';
import sampleClip from '../../business-assets/avatar-history-sample.mp4';
import { bt, newId } from './business';
import AvatarCarousel from './AvatarCarousel.vue';

const props = defineProps<{ id: string }>();
const images = [avatarOne, avatarTwo, avatarThree, avatarFour];
const isMoments = computed(() => props.id === 'GKPhotoBrowserByUIKitDemoVC' || props.id === 'GKPhotoBrowserByTextureSwiftSupportDemoVC');
const isTexture = computed(() => props.id === 'GKPhotoBrowserByTextureSwiftSupportDemoVC');

function useFixtureList<T>(create: (id: number) => T, pageSize: number) {
  const rows = ref<T[]>([]) as import('vue').Ref<T[]>;
  let highestId = 0;
  function load() {
    const more = Array.from({ length: pageSize }, (_, index) => create(highestId + index + 1));
    highestId += pageSize;
    rows.value = [...rows.value, ...more];
  }
  function refresh() {
    highestId = 0;
    rows.value = [];
    load();
  }
  refresh();
  return { rows, load, refresh };
}

const ordinaryMessages = ref(false);
const advancedMessages = ref(false);
const advancedGrid = ref(false);
const advancedCheckboxes = ref(true);
const advancedModel = new JobsAdvancedListModel().byEntries(Array.from({ length: 12 }, (_, index) => ({
  id: index + 1, title: '消息 %d', detail: '这是第 %d 条消息的正文示例。',
})));
const advancedConfig = computed(() => new JobsAdvancedListConfig()
  .byCheckboxes(advancedCheckboxes.value)
  .byGrid(advancedGrid.value)
  .bySwipeActions((item, erase) => [
    { label: bt(item.pinned ? '取消置顶' : '置顶'), icon: '📌', run: () => advancedModel.byPinning(item.id, !item.pinned) },
    erase,
  ]));
const advancedLabels = computed(() => ({
  title: bt('进阶系统消息页面'), edit: bt('编辑'), done: bt('完成'), delete: bt('删除'),
  confirm: bt('删除选中的消息？'), cancel: bt('取消'),
  pin: bt('置顶'), unpin: bt('取消置顶'), empty: bt('暂无消息'),
}));
function openAdvancedMessage(item: JobsListItem) {
  uni.showModal({
    confirmText: bt('确定'), cancelText: bt('取消'),
    title: bt(item.title, Number(item.id)), content: bt(item.detail ?? '', Number(item.id)),
    showCancel: false,
  });
}
const messages = useFixtureList(id => ({ id, title: '消息 %d', body: '这是第 %d 条消息的正文示例。' }), 20);
const { rows: messageRows } = messages;
type Message = NonNullable<typeof messageRows.value[number]>;
const messageDetail = ref<Message>();
const editingMessages = ref(false);
const selectedMessages = ref<number[]>([]);
const readMessages = ref<number[]>([]);

function toggleEditing() {
  editingMessages.value = !editingMessages.value;
  selectedMessages.value = [];
}

function openMessage(message: Message) {
  if (editingMessages.value) {
    selectedMessages.value = selectedMessages.value.includes(message.id)
      ? selectedMessages.value.filter(id => id !== message.id)
      : [...selectedMessages.value, message.id];
    return;
  }
  messageDetail.value = message;
  if (!readMessages.value.includes(message.id)) readMessages.value.push(message.id);
}

function moveMessage(index: number, difference: number) {
  const target = index + difference;
  if (target < 0 || target >= messageRows.value.length) return;
  const next = messageRows.value.slice();
  const [message] = next.splice(index, 1);
  if (!message) return;
  next.splice(target, 0, message);
  messageRows.value = next;
}

function selectAllMessages() {
  selectedMessages.value = selectedMessages.value.length === messageRows.value.length
    ? [] : messageRows.value.map(message => message.id);
}

function removeMessages() {
  uni.showModal({
    confirmText: bt('确定'), cancelText: bt('取消'),
    title: bt('删除'),
    content: bt('删除选中的消息？'),
    success: result => {
      if (!result.confirm) return;
      messageRows.value = messageRows.value.filter(message => !selectedMessages.value.includes(message.id));
      selectedMessages.value = [];
    },
  });
}

function refreshMessages() {
  messages.refresh();
  selectedMessages.value = [];
  readMessages.value = [];
}

type Reply = { id: string; name: string; body: string; userText?: boolean; replies: Reply[] };
type CommentMode = 'netEase' | 'weibo' | 'douyin';
const commentModes: { key: CommentMode; title: string; subtitle: string }[] = [
  { key: 'netEase', title: '网易云音乐模式', subtitle: '独立楼层与回复页' },
  { key: 'weibo', title: '微博模式', subtitle: '楼层内展开回复' },
  { key: 'douyin', title: '抖音模式', subtitle: '递进显示回复' },
];
const commentMode = ref<CommentMode>();
const thread = ref<Reply>();
const expandedReplies = ref<string[]>([]);
const replyDrafts = reactive<Record<string, string>>({});
const replyLimits = reactive<Record<string, number>>({});
const commentDraft = ref('');
const comments = ref<Reply[]>(makeComments());

function makeComments(): Reply[] {
  return [
    { id: newId(), name: '青柠', body: '界面清晰，翻页也很顺畅。', replies: [
      { id: newId(), name: '小松', body: '我也试了回复列表。', replies: [] },
      { id: newId(), name: '阿月', body: '展开以后可以看到更多。', replies: [] },
    ] },
    { id: newId(), name: '星辰', body: '这一条没有回复，欢迎补充。', replies: [] },
  ];
}

function toggleReply(id: string) {
  expandedReplies.value = expandedReplies.value.includes(id)
    ? expandedReplies.value.filter(item => item !== id) : [...expandedReplies.value, id];
}

function openReply(item: Reply) {
  if (commentMode.value === 'netEase') {
    thread.value = item;
    commentDraft.value = '';
  } else {
    toggleReply(item.id);
  }
}

function addComment(to: Reply[], value: string) {
  const text = value.trim();
  if (!text) return false;
  to.push({ id: newId(), name: '我', body: text, userText: true, replies: [] });
  uni.hideKeyboard();
  return true;
}

function sendComment(to: Reply[]) {
  if (addComment(to, commentDraft.value)) commentDraft.value = '';
}

function sendReply(to: Reply) {
  if (addComment(to.replies, replyDrafts[to.id] ?? '')) {
    replyDrafts[to.id] = '';
    replyLimits[to.id] = to.replies.length;
  }
}

function visibleReplies(item: Reply) {
  return commentMode.value === 'douyin'
    ? item.replies.slice(0, replyLimits[item.id] ?? 1)
    : item.replies;
}

type Post = {
  id: number;
  name: string;
  avatar: string;
  text: string;
  photos: string[];
  video: boolean;
  liked: boolean;
  comments: Reply[];
};
const authors = ['青柠', '小松', '阿月', '星辰'];
const moments = useFixtureList<Post>(id => ({
  id,
  name: authors[(id - 1) % authors.length] ?? 'Jobs',
  avatar: images[(id - 1) % images.length] ?? avatarOne,
  text: id % 3 === 0
    ? '整理了最近的图片和留言。可以浏览图片和视频，查看点赞状态，或者写下自己的评论。多行文字可展开继续阅读。'
    : '分享几张最近的照片。点按图片可打开预览。',
  photos: id % 3 === 0 ? [...images] : images.slice(0, id % 2 + 2),
  video: id % 3 === 0,
  liked: false,
  comments: makeComments(),
}), 10);
const { rows: posts } = moments;
const expandedPosts = ref<number[]>([]);
const discussion = ref<Post>();
const showClip = ref(false);

function togglePost(id: number) {
  expandedPosts.value = expandedPosts.value.includes(id)
    ? expandedPosts.value.filter(item => item !== id) : [...expandedPosts.value, id];
}

function showPictures(photos: string[], picture: string) {
  uni.previewImage({ current: picture, urls: photos });
}

function openDiscussion(post: Post) {
  discussion.value = post;
  commentDraft.value = '';
}

</script>

<template>
  <view v-if="id === 'MessageListDemoVC'" class="lab message-lab">
    <view class="message-entry">
      <button :aria-expanded="ordinaryMessages" @tap="ordinaryMessages = !ordinaryMessages">
        <text class="message-entry-icon" aria-hidden="true">✉︎</text>
        <text class="message-entry-label">{{ bt('一般站内信消息') }}</text>
        <text class="message-entry-disclosure" aria-hidden="true" />
      </button>
      <button @tap="advancedMessages = true">
        <text class="message-entry-icon" aria-hidden="true">✉︎</text>
        <text class="message-entry-label">{{ bt('进阶系统消息页面') }}</text>
        <text class="message-entry-disclosure" aria-hidden="true" />
      </button>
    </view>
    <view v-if="ordinaryMessages" class="ordinary-message-panel">
    <view v-if="messageDetail" class="lab-card social-stack">
      <button class="secondary" @tap="messageDetail = undefined">{{ bt('返回') }}</button>
      <text class="lab-headline">{{ bt(messageDetail.title, messageDetail.id) }}</text>
      <text>{{ bt(messageDetail.body, messageDetail.id) }}</text>
    </view>
    <template v-else>
      <view class="lab-row">
        <button :class="{ secondary: !editingMessages }" @tap="toggleEditing">{{ bt(editingMessages ? '完成' : '编辑') }}</button>
        <button class="secondary" @tap="refreshMessages">{{ bt('刷新') }}</button>
      </view>
      <view v-if="!messageRows.length" class="lab-card social-stack">
        <text class="lab-headline">{{ bt('暂无消息') }}</text>
        <button class="secondary" @tap="refreshMessages">{{ bt('重新加载') }}</button>
      </view>
      <view v-else class="lab-card list-group">
        <view v-for="(message, index) in messageRows" :key="message.id" class="message-row">
          <button class="secondary message-item" :class="{ 'message-selected': selectedMessages.includes(message.id) }" @tap="openMessage(message)">
            <text v-if="editingMessages" class="message-state">{{ selectedMessages.includes(message.id) ? '✓' : '○' }}</text>
            <text v-else-if="!readMessages.includes(message.id)" class="unread-dot"></text>
            <view class="message-body"><text>{{ bt(message.title, message.id) }}</text><text class="lab-caption">{{ bt(message.body, message.id) }}</text></view>
            <text v-if="!editingMessages">›</text>
          </button>
          <button v-if="editingMessages" class="secondary sort-button" :disabled="index === 0" :aria-label="bt('上移')" @tap="moveMessage(index, -1)">↑</button>
          <button v-if="editingMessages" class="secondary sort-button" :disabled="index === messageRows.length - 1" :aria-label="bt('下移')" @tap="moveMessage(index, 1)">↓</button>
        </view>
      </view>
      <view v-if="editingMessages" class="lab-row">
        <button class="secondary" @tap="selectAllMessages">{{ bt(selectedMessages.length === messageRows.length && messageRows.length ? '取消' : '全选') }}</button>
        <button class="danger" :disabled="!selectedMessages.length" @tap="removeMessages">{{ bt('删除') }} {{ selectedMessages.length }}</button>
      </view>
      <button v-else-if="messageRows.length" class="secondary" @tap="messages.load">{{ bt('加载更多') }}</button>
    </template>
    </view>
    <JobsAdvancedList :open="advancedMessages" :model="advancedModel" :config="advancedConfig" :labels="advancedLabels"
      @dismiss="advancedMessages = false" @open="openAdvancedMessage">
      <template #cell="{ item }">
        <view class="message-body">
          <text>{{ bt(item.title, Number(item.id)) }}</text>
          <text class="lab-caption">{{ bt(item.detail ?? '', Number(item.id)) }}</text>
        </view>
      </template>
      <template #footer>
        <button :aria-pressed="advancedGrid" @tap="advancedGrid = !advancedGrid">{{ bt(advancedGrid ? '列表' : '网格') }}</button>
        <button :aria-pressed="advancedCheckboxes" @tap="advancedCheckboxes = !advancedCheckboxes">{{ bt('多选') }}</button>
      </template>
    </JobsAdvancedList>
  </view>

  <view v-else-if="id === 'JobsSwiftCommentDemoVC'" class="lab">
    <template v-if="!commentMode">
      <button v-for="mode in commentModes" :key="mode.key" class="secondary comment-mode" @tap="commentMode = mode.key">
        <text>{{ bt(mode.title) }}</text><text class="lab-caption">{{ bt(mode.subtitle) }}</text>
      </button>
    </template>
    <template v-else>
      <view class="lab-row">
        <button class="secondary" @tap="thread ? thread = undefined : commentMode = undefined">{{ bt('返回') }}</button>
      </view>
      <view v-if="thread" class="lab-card social-stack">
        <text class="lab-headline">{{ bt('%@ 的回复', bt(thread.name)) }}</text>
        <text>{{ thread.userText ? thread.body : bt(thread.body) }}</text>
        <view v-for="reply in thread.replies" :key="reply.id" class="reply-row"><text class="accent">{{ bt(reply.name) }}</text><text>{{ reply.userText ? reply.body : bt(reply.body) }}</text></view>
      </view>
      <view v-else class="lab-card social-stack">
        <view v-for="comment in comments" :key="comment.id" class="comment-row">
          <text class="accent">{{ bt(comment.name) }}</text>
          <text>{{ comment.userText ? comment.body : bt(comment.body) }}</text>
          <button class="secondary compact" @tap="openReply(comment)">{{ bt(expandedReplies.includes(comment.id) ? '收起' : '回复') }} {{ comment.replies.length }}</button>
          <view v-if="expandedReplies.includes(comment.id)" class="nested-replies" :class="{ spoken: commentMode === 'douyin' }">
            <view v-for="reply in visibleReplies(comment)" :key="reply.id" class="reply-row"><text class="accent">{{ bt(reply.name) }}</text><text>{{ reply.userText ? reply.body : bt(reply.body) }}</text></view>
            <button v-if="visibleReplies(comment).length < comment.replies.length" class="secondary compact" @tap="replyLimits[comment.id] = (replyLimits[comment.id] ?? 1) + 2">{{ bt('显示更多') }}</button>
            <view class="compose-row">
              <input :placeholder="bt('写下回复')" :maxlength="300" v-model="replyDrafts[comment.id]" @confirm="sendReply(comment)" />
              <button class="secondary compact" :disabled="!replyDrafts[comment.id]?.trim()" @tap="sendReply(comment)">{{ bt('发送') }}</button>
            </view>
          </view>
        </view>
      </view>
      <view class="compose-row">
        <input v-model="commentDraft" :placeholder="bt('写下回复')" :maxlength="300" confirm-type="send" @confirm="sendComment(thread ? thread.replies : comments)" />
        <button :disabled="!commentDraft.trim()" @tap="sendComment(thread ? thread.replies : comments)">{{ bt('发送') }}</button>
      </view>
    </template>
  </view>

  <view v-else-if="isMoments" class="lab">
    <view class="lab-row"><button class="secondary" @tap="moments.refresh">{{ bt('刷新') }}</button></view>
    <view v-for="post in posts" :key="post.id" class="lab-card social-stack post" :class="{ 'post-compact': isTexture }">
      <view class="post-header">
        <image :src="post.avatar" class="social-avatar" mode="aspectFill" />
        <view class="post-heading"><text class="accent">{{ bt(post.name) }}</text><text class="lab-caption">{{ bt('动态 %d', post.id) }}</text></view>
      </view>
      <text :class="{ 'post-excerpt': bt(post.text).length > 40 && !expandedPosts.includes(post.id) }">{{ bt(post.text) }}</text>
      <button v-if="bt(post.text).length > 40" class="secondary compact" @tap="togglePost(post.id)">{{ bt(expandedPosts.includes(post.id) ? '收起' : '全文') }}</button>
      <view class="photo-grid">
        <image v-for="photo in post.photos" :key="photo" :src="photo" mode="aspectFill" @tap="showPictures(post.photos, photo)" />
        <button v-if="post.video" class="secondary" @tap="showClip = true">▶ {{ bt('视频') }}</button>
      </view>
      <view class="lab-row">
        <button class="secondary" :class="{ liked: post.liked }" @tap="post.liked = !post.liked">{{ post.liked ? '♥' : '♡' }} {{ bt(post.liked ? '取消点赞' : '点赞') }}</button>
        <button class="secondary" @tap="openDiscussion(post)">{{ bt('评论') }} {{ post.comments.length }}</button>
      </view>
    </view>
    <button class="secondary" @tap="moments.load">{{ bt('加载更多') }}</button>
    <view v-if="discussion || showClip" class="social-overlay" @tap.self="discussion = undefined; showClip = false">
      <view class="lab-card social-dialog social-stack">
        <video v-if="showClip" :src="sampleClip" controls autoplay />
        <template v-if="discussion">
          <text class="lab-headline">{{ bt('评论') }}</text>
          <scroll-view scroll-y class="discussion-list">
            <view v-for="comment in discussion.comments" :key="comment.id" class="reply-row"><text class="accent">{{ bt(comment.name) }}</text><text>{{ comment.userText ? comment.body : bt(comment.body) }}</text></view>
          </scroll-view>
          <view class="compose-row">
            <input v-model="commentDraft" :placeholder="bt('写下回复')" :maxlength="300" confirm-type="send" @confirm="sendComment(discussion.comments)" />
            <button :disabled="!commentDraft.trim()" @tap="sendComment(discussion.comments)">{{ bt('发送') }}</button>
          </view>
        </template>
        <button class="secondary" @tap="discussion = undefined; showClip = false">{{ bt('关闭') }}</button>
      </view>
    </view>
  </view>

  <AvatarCarousel v-else-if="id === 'JobsAvatarHistoryDemoVC'" />
</template>

<style src="../../lab.css"></style>
<style scoped>
.message-lab { gap: 12px; padding-top: 34px; background: var(--surface, #f2f2f7); }
.message-entry { overflow: hidden; border-radius: 24px; background: var(--bg, #fff); }
.message-entry button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 52px;
  padding: 10px 18px;
  border-radius: 0;
  background: var(--bg, #fff);
  color: var(--text, #151518);
  font-size: 17px;
  font-weight: 400;
  text-align: left;
}
.message-entry button:active { background: var(--surface, #f2f2f7); }
.message-entry button + button { border-top: 1px solid var(--border, #dfe0e5); }
.message-entry-icon { width: 28px; color: var(--accent, #0069d9); font-size: 24px; }
.message-entry-label { flex: 1; min-width: 0; white-space: normal; overflow-wrap: anywhere; }
.message-entry-disclosure {
  width: 7px;
  height: 7px;
  border: solid var(--muted, #585b65);
  border-width: 1px 1px 0 0;
  transform: rotate(45deg);
}
.ordinary-message-panel { max-height: 56vh; overflow-y: auto; }
.social-stack, .comment-row, .message-body, .nested-replies { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.social-stack { overflow-wrap: anywhere; }
.lab .list-group { padding: 0 8px; }
.message-row, .compose-row, .post-header, .reply-row { display: flex; align-items: center; gap: 8px; }
.message-row + .message-row, .comment-row + .comment-row { border-top: 1px solid var(--border, #dadde4); }
.lab .message-item { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; color: var(--text, #17181b); text-align: left; }
.message-body { flex: 1; gap: 2px; font-size: 17px; line-height: 22px; }
.message-body .lab-caption { font-size: 15px; line-height: 20px; }
.lab .message-selected { color: var(--accent, #0069d9); }
.unread-dot { height: 8px; width: 8px; flex-shrink: 0; background: var(--accent, #0069d9); border-radius: 50%; }
.message-state { width: 18px; text-align: center; }
.lab .sort-button { width: 28px; min-height: 34px; padding: 4px; }
.lab .sort-button[disabled] { color: var(--muted, #585b65); }
.lab .comment-mode { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.comment-row { padding: 10px 0; }
.reply-row { align-items: flex-start; padding: 7px 0; }
.reply-row .accent { flex-shrink: 0; }
.accent { color: var(--accent, #0069d9); font-weight: 600; }
.compose-row input { flex: 1; min-width: 0; }
.compose-row button { flex-shrink: 0; }
.nested-replies { margin-left: 10px; padding-left: 10px; border-left: 2px solid var(--border, #dadde4); }
.nested-replies.spoken { margin-left: 26px; }
.lab .compact { min-height: 32px; padding: 3px 8px; align-self: flex-start; }
.social-avatar { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; }
.post-heading { min-width: 0; }
.post-excerpt { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.lab .post-compact { padding: 10px; border-radius: 8px; }
.lab .post-compact .social-avatar { width: 34px; height: 34px; }
.photo-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.photo-grid image, .photo-grid button { box-sizing: border-box; width: 100%; height: 74px; border-radius: 6px; }
.lab .liked { color: var(--danger, #b82432); }
.social-overlay { position: fixed; inset: 0; z-index: 100; display: flex; justify-content: center; align-items: flex-end; padding: 16px; background: var(--overlay, #0008); }
.social-dialog { width: min(100%, 480px); }
.social-dialog video { width: 100%; height: 220px; }
.discussion-list { max-height: 220px; }
</style>
