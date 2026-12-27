<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import SocialLab from './SocialLab.vue';
import { bt, displayDate, getStored } from './business';
import { closeMediaPreview, removeSavedMedia, restoreMedia, savePickedMedia } from './business-media';
import type { MediaKind, MediaPreview, SavedMedia } from './business-media';

const props = defineProps<{ id: string }>();

const draftKey = 'jobs.uni.demo.post-draft';
const profileKey = 'jobs.uni.demo.profile';
type Draft = { text: string; media: SavedMedia[] };
type Profile = { nickname: string; gender: string; birthday: string; avatar?: SavedMedia };
type AuthMode = 'login' | 'register' | 'reset';

function validMedia(value: unknown): value is SavedMedia {
  return Boolean(value && typeof value === 'object' && 'key' in value && typeof value.key === 'string' &&
    'kind' in value && (value.kind === 'image' || value.kind === 'video'));
}
const storedDraft = getStored<Partial<Draft>>(draftKey, {});
const draft = ref<Draft>({
  text: typeof storedDraft.text === 'string' ? storedDraft.text.slice(0, 500) : '',
  media: Array.isArray(storedDraft.media) ? storedDraft.media.filter(validMedia).slice(0, 9) : [],
});
const storedProfile = getStored<Partial<Profile>>(profileKey, {});
const profile = ref<Profile>({
  nickname: typeof storedProfile.nickname === 'string' ? storedProfile.nickname : 'Jobs',
  gender: ['男', '女'].includes(storedProfile.gender ?? '') ? storedProfile.gender ?? '未设置' : '未设置',
  birthday: typeof storedProfile.birthday === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(storedProfile.birthday) ? storedProfile.birthday : '',
  avatar: validMedia(storedProfile.avatar) ? storedProfile.avatar : undefined,
});
const media = ref<MediaPreview[]>([]);
const avatar = ref<MediaPreview>();
const preview = ref<MediaPreview>();
const notice = ref('');
const error = ref(false);
const busy = ref(false);
const ready = ref(false);
let mounted = true;
const today = new Date();
const lastBirthday = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
  .map(value => String(value).padStart(2, '0')).join('-');

function feedback(text: string, failed = false) {
  if (!mounted) return;
  notice.value = text;
  error.value = failed;
}

onMounted(async () => {
  try {
    if (props.id === 'JobsPostDraftDemoVC') {
      for (const item of draft.value.media ?? []) {
        const attachment = await restoreMedia(item);
        if (!attachment) continue;
        if (mounted) media.value.push(attachment);
        else closeMediaPreview(attachment);
      }
    }
    if (props.id === 'LGOEditProfileDemoVC' && profile.value.avatar) {
      const attachment = await restoreMedia(profile.value.avatar);
      if (mounted) avatar.value = attachment;
      else closeMediaPreview(attachment);
    }
  } catch {
    feedback('读取本地媒体失败', true);
  } finally {
    if (mounted) ready.value = true;
  }
});

onUnmounted(() => {
  mounted = false;
  media.value.forEach(closeMediaPreview);
  closeMediaPreview(avatar.value);
});

function storeDraft(text = draft.value.text, attachments = media.value) {
  const data: Draft = { text, media: attachments.map(({ key, kind }) => ({ key, kind })) };
  uni.setStorageSync(draftKey, data);
  draft.value = data;
}

function saveDraft() {
  try {
    storeDraft();
    feedback('草稿已保存');
  } catch {
    feedback('保存草稿失败', true);
  }
}

function discardDraft(publish: boolean) {
  const current = media.value.slice();
  try {
    uni.removeStorageSync(draftKey);
    draft.value = { text: '', media: [] };
    media.value = [];
    preview.value = undefined;
    void Promise.allSettled(current.map(removeSavedMedia));
    feedback(publish ? '已完成本地发布演示' : '草稿已清除');
  } catch {
    feedback('无法清除草稿', true);
  }
}

function confirmDiscard() {
  uni.showModal({
    confirmText: bt('确定'), cancelText: bt('取消'),
    title: bt('清除草稿'),
    content: bt('清除文字和本次选择的附件？'),
    success: result => { if (result.confirm) discardDraft(false); },
  });
}

function chooseImages(count: number): Promise<string[]> {
  return new Promise((resolve, reject) => {
    // #ifdef MP-WEIXIN
    uni.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['album'],
      sizeType: ['compressed'],
      success: result => resolve(result.tempFiles.map(file => file.tempFilePath)),
      fail: reject,
    });
    // #endif
    // #ifndef MP-WEIXIN
    uni.chooseImage({
      count,
      sourceType: ['album'],
      sizeType: ['compressed'],
      success: result => resolve(Array.isArray(result.tempFilePaths) ? result.tempFilePaths : [result.tempFilePaths]),
      fail: reject,
    });
    // #endif
  });
}

function chooseVideo(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    uni.chooseVideo({
      sourceType: ['album'],
      success: result => resolve([result.tempFilePath]),
      fail: reject,
    });
  });
}

function isPickerCanceled(cause: unknown) {
  return typeof cause === 'object' && cause !== null && 'errMsg' in cause && /cancel/i.test(String(cause.errMsg));
}

async function chooseDraftMedia(kind: MediaKind) {
  if (busy.value || media.value.length >= 9) return;
  busy.value = true;
  const added: MediaPreview[] = [];
  try {
    const paths = await (kind === 'image' ? chooseImages(9 - media.value.length) : chooseVideo());
    for (const path of paths) added.push(await savePickedMedia(path, kind));
    if (!mounted) {
      await Promise.allSettled(added.map(removeSavedMedia));
      return;
    }
    const attachments = [...media.value, ...added].slice(0, 9);
    storeDraft(draft.value.text, attachments);
    media.value = attachments;
    feedback('草稿已保存');
  } catch (cause: unknown) {
    await Promise.allSettled(added.map(removeSavedMedia));
    if (!isPickerCanceled(cause)) feedback('无法保存所选媒体', true);
  } finally {
    busy.value = false;
  }
}

function removeAttachment(attachment: MediaPreview) {
  const attachments = media.value.filter(item => item.key !== attachment.key);
  try {
    storeDraft(draft.value.text, attachments);
    media.value = attachments;
    void removeSavedMedia(attachment).catch(() => {});
  } catch {
    feedback('保存草稿失败', true);
  }
}

function openAttachment(item: MediaPreview) {
  if (item.kind === 'video') {
    preview.value = item;
    return;
  }
  uni.previewImage({ current: item.src, urls: media.value.filter(file => file.kind === 'image').map(file => file.src) });
}

function updateProfile(next: Profile) {
  uni.setStorageSync(profileKey, next);
  profile.value = next;
  feedback('资料已保存');
}

async function chooseAvatar() {
  if (busy.value) return;
  busy.value = true;
  let saved: MediaPreview | undefined;
  try {
    const [path] = await chooseImages(1);
    if (!path) return;
    saved = await savePickedMedia(path, 'image');
    if (!mounted) {
      await removeSavedMedia(saved);
      return;
    }
    const previous = avatar.value;
    updateProfile({ ...profile.value, avatar: { key: saved.key, kind: saved.kind } });
    avatar.value = saved;
    if (previous) void removeSavedMedia(previous).catch(() => {});
  } catch (cause: unknown) {
    if (saved) await removeSavedMedia(saved).catch(() => {});
    if (!isPickerCanceled(cause)) feedback('无法保存所选媒体', true);
  } finally {
    busy.value = false;
  }
}

function changeGender() {
  const genders = ['男', '女', '未设置'];
  uni.showActionSheet({
    itemList: genders.map(item => bt(item)),
    success: result => {
      const gender = genders[result.tapIndex];
      if (!gender) return;
      try { updateProfile({ ...profile.value, gender }); }
      catch { feedback('保存资料失败', true); }
    },
  });
}

function dateChanged(event: { detail: { value: string | number } }) {
  try { updateProfile({ ...profile.value, birthday: String(event.detail.value) }); }
  catch { feedback('保存资料失败', true); }
}

const authVariant = ref<'rail' | 'cards'>('rail');
const authMode = ref<AuthMode>('login');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const session = ref('');
const users = new Map<string, string>();
const titles: Record<AuthMode, string> = { login: '登录', register: '注册', reset: '重置密码' };
const submitTitle = computed(() => bt(titles[authMode.value]));

function changeAuthMode(mode: AuthMode) {
  uni.hideKeyboard();
  authMode.value = mode;
  notice.value = '';
  password.value = '';
  confirmPassword.value = '';
  showPassword.value = false;
}

function submitAuth() {
  const account = username.value.trim();
  const secret = password.value;
  if (!account || secret.length < 6) {
    feedback('请输入账号和至少 6 位密码', true);
    return;
  }
  if (authMode.value !== 'login' && secret !== confirmPassword.value) {
    feedback('两次密码输入不一致', true);
    return;
  }
  if (authMode.value === 'register') {
    if (users.has(account)) {
      feedback('账号已存在', true);
      return;
    }
    users.set(account, secret);
    changeAuthMode('login');
    feedback('注册成功');
    return;
  }
  if (authMode.value === 'reset') {
    if (!users.has(account)) {
      feedback('请先注册该演示账号', true);
      return;
    }
    users.set(account, secret);
    changeAuthMode('login');
    feedback('密码已更新');
    return;
  }
  if (users.get(account) !== secret) {
    feedback('账号或密码不正确', true);
    return;
  }
  session.value = account;
  password.value = '';
  uni.hideKeyboard();
  feedback('登录成功');
}
</script>

<template>
  <view v-if="id === 'JobsPostDraftDemoVC'" class="lab">
    <textarea v-model="draft.text" class="business-textarea" :maxlength="500" :placeholder="bt('分享此刻的想法')" :disabled="!ready" />
    <text class="lab-caption count">{{ draft.text.length }}/500</text>
    <view v-if="media.length" class="attachment-grid">
      <view v-for="item in media" :key="item.key" class="attachment">
        <image v-if="item.kind === 'image'" :src="item.src" mode="aspectFill" @tap="openAttachment(item)" />
        <button v-else class="secondary clip-button" @tap="openAttachment(item)">▶ {{ bt('视频') }}</button>
        <button class="attachment-remove secondary" :aria-label="bt('删除')" @tap="removeAttachment(item)">×</button>
      </view>
    </view>
    <view class="lab-row">
      <button class="secondary" :disabled="!ready || busy || media.length >= 9" @tap="chooseDraftMedia('image')">{{ bt('选择图片') }}</button>
      <button class="secondary" :disabled="!ready || busy || media.length >= 9" @tap="chooseDraftMedia('video')">{{ bt('选择视频') }}</button>
    </view>
    <view class="lab-row">
      <button class="secondary" :disabled="!ready || busy" @tap="saveDraft">{{ bt('保存草稿') }}</button>
      <button class="secondary" :disabled="!ready || busy" @tap="confirmDiscard">{{ bt('清除草稿') }}</button>
      <button :disabled="!ready || busy || (!draft.text.trim() && !media.length)" @tap="discardDraft(true)">{{ bt('发布') }}</button>
    </view>
    <view v-if="preview" class="business-overlay" @tap.self="preview = undefined">
      <view class="lab-card media-viewer">
        <video :src="preview.src" controls autoplay />
        <button class="secondary" @tap="preview = undefined">{{ bt('关闭') }}</button>
      </view>
    </view>
    <text v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ bt(notice) }}</text>
  </view>

  <view v-else-if="id === 'LGOEditProfileDemoVC'" class="lab">
    <view class="lab-card profile">
      <button class="secondary profile-row" :disabled="!ready || busy" @tap="chooseAvatar">
        <text>{{ bt('头像') }}</text>
        <image v-if="avatar" class="profile-avatar" :src="avatar.src" mode="aspectFill" />
        <text v-else class="lab-caption">{{ bt('选择图片') }} ›</text>
      </button>
      <button class="secondary profile-row" @tap="feedback('等级达到2级才能修改昵称')">
        <text>{{ bt('昵称') }}</text><text class="lab-caption">{{ profile.nickname }} ›</text>
      </button>
      <button class="secondary profile-row" @tap="changeGender">
        <text>{{ bt('性别') }}</text><text class="lab-caption">{{ bt(profile.gender) }} ›</text>
      </button>
      <picker mode="date" :value="profile.birthday || lastBirthday" :end="lastBirthday" @change="dateChanged">
        <view class="profile-row profile-picker">
          <text>{{ bt('生日') }}</text><text class="lab-caption">{{ profile.birthday ? displayDate(profile.birthday) : bt('选择年月日') }} ›</text>
        </view>
      </picker>
    </view>
    <text v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ bt(notice) }}</text>
  </view>

  <view v-else-if="id === 'JobsAppDoorDemoVC'" class="lab">
    <view class="lab-row">
      <button :class="{ secondary: authVariant !== 'rail' }" @tap="authVariant = 'rail'">JobsAppDoor 1</button>
      <button :class="{ secondary: authVariant !== 'cards' }" @tap="authVariant = 'cards'">JobsAppDoor 2</button>
    </view>
    <view v-if="session" class="lab-card business-stack">
      <text class="lab-headline">{{ session }}</text>
      <button class="secondary" @tap="session = ''; changeAuthMode('login')">{{ bt('退出登录') }}</button>
    </view>
    <view v-else class="lab-card auth-card" :class="{ 'auth-rail': authVariant === 'rail', 'auth-rail-left': authMode === 'register' }">
      <button v-if="authVariant === 'rail'" class="auth-switch" @tap="changeAuthMode(authMode === 'login' ? 'register' : 'login')">
        {{ bt(authMode === 'login' ? '注册' : '登录') }}
      </button>
      <view :key="authVariant === 'cards' ? authMode : 'rail'" class="business-stack auth-content" :class="{ 'auth-slide': authVariant === 'cards' }">
        <text class="lab-headline">{{ submitTitle }}</text>
        <input v-model="username" :placeholder="bt('账号')" :maxlength="40" />
        <view class="password-row">
          <input v-model="password" :password="!showPassword" :placeholder="bt('密码')" :maxlength="64" />
          <button class="secondary" @tap="showPassword = !showPassword">{{ bt(showPassword ? '隐藏密码' : '显示密码') }}</button>
        </view>
        <input v-if="authMode !== 'login'" v-model="confirmPassword" :password="!showPassword" :placeholder="bt('确认密码')" :maxlength="64" />
        <button @tap="submitAuth">{{ submitTitle }}</button>
        <view v-if="authVariant === 'cards' || authMode === 'login'" class="lab-row">
          <button v-if="authVariant === 'cards'" class="secondary" @tap="changeAuthMode(authMode === 'login' ? 'register' : 'login')">{{ bt(authMode === 'login' ? '注册' : '登录') }}</button>
          <button v-if="authMode === 'login'" class="secondary" @tap="changeAuthMode('reset')">{{ bt('忘记密码') }}</button>
        </view>
      </view>
    </view>
    <text v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ bt(notice) }}</text>
  </view>

  <SocialLab v-else :id="id" />
</template>

<style src="../../lab.css"></style>
<style scoped>
.count { text-align: right; }
.business-textarea { height: 148px; }
.business-stack, .profile { display: flex; flex-direction: column; gap: 10px; }
.attachment-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.attachment { position: relative; height: 88px; }
.attachment image, .clip-button { width: 100%; height: 100%; border-radius: 8px; }
.lab .attachment-remove { position: absolute; top: 4px; right: 4px; min-height: 30px; width: 30px; padding: 0; line-height: 30px; }
.business-overlay { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--overlay, #0008); }
.media-viewer { width: min(100%, 480px); }
.media-viewer video { width: 100%; height: 220px; margin-bottom: 8px; }
.lab .profile-row { display: flex; align-items: center; justify-content: space-between; width: 100%; text-align: left; color: var(--text, #17181b); border-bottom: 1px solid var(--border, #dadde4); }
.profile-picker { box-sizing: border-box; min-height: 44px; padding: 9px 12px; }
.profile-avatar { width: 44px; height: 44px; border-radius: 50%; }
.auth-card { position: relative; overflow: hidden; }
.auth-rail { padding-right: 68px; transition: padding .35s ease-in-out; }
.auth-rail-left { padding-left: 68px; padding-right: 14px; }
.lab .auth-switch { position: absolute; top: 10px; bottom: 10px; right: 10px; width: 46px; padding: 5px; transition: right .35s ease-in-out; }
.lab .auth-rail-left .auth-switch { right: calc(100% - 56px); }
.auth-content { min-width: 0; }
.auth-slide { animation: business-slide .28s ease-out; }
.password-row { display: flex; align-items: stretch; gap: 6px; }
.password-row input { flex: 1; min-width: 0; }
.password-row button { flex-shrink: 0; font-size: 13px; padding-left: 6px; padding-right: 6px; }
@keyframes business-slide { from { transform: translateX(36px); opacity: .3; } to { transform: translateX(0); opacity: 1; } }
</style>
