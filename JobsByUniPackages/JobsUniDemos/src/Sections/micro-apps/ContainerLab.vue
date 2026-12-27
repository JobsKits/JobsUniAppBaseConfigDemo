<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { locale, scheme, shellStyle } from '@jobs-uni/shell';
import labels from './labels.json';

const dictionary: Record<string, Record<string, string>> = labels;
function label(key: string, account?: string) {
  const text = dictionary[locale.value]?.[key] ?? key;
  return account ? text.replace('{0}', account) : text;
}

const props = defineProps<{ id: string }>();
const appId = 'jobs.learning.microapp';
const packageVersion = '1.0.0';
const namespace = 'jobs-uni.container.';
const originalDraft = computed(() => label('来自微应用的草稿'));
const bridgeProtocol = 'JobsUniMicroApp.v1';
type Message = string | (() => string);
const message = ref<Message>('');
const display = (value: Message) => typeof value === 'function' ? value() : value;
const output = computed(() => display(message.value));
const error = ref(false);

function show(text: Message, failed = false) {
  message.value = text;
  error.value = failed;
}

// Keep app-owned notices reactive without translating platform messages or stored drafts.
class DemoError extends Error {}

function showError(reason: unknown) {
  if (reason instanceof DemoError) show(() => label(reason.message), true);
  else show(reason instanceof Error ? reason.message : String(reason), true);
}

function run(action: () => Message) {
  try {
    show(action());
  } catch (reason) {
    showError(reason);
  }
}

let h5 = false;
// #ifdef H5
h5 = true;
// #endif

function readDraft(bucket: string) {
  const stored: unknown = uni.getStorageSync(namespace + bucket);
  return typeof stored === 'string' && stored !== '' ? stored : undefined;
}

const microDraft = ref(originalDraft.value);
const draftEdited = ref(false);
const frame = ref<HTMLIFrameElement>();
const frameVersion = ref(0);
const frameReady = ref(false);
const bridgeResult = ref<Message>('');
const frameURL = computed(() => {
  // #ifdef H5
  const url = new URL('static/jobs-container/microapp.html', document.baseURI);
  url.searchParams.set('host', location.origin);
  return url.href;
  // #endif
  return '';
});

function bridge(action: unknown, payload: unknown) {
  switch (action) {
    case 'getHostInfo':
      return () => 'getHostInfo · ' + label('成功') + '\nJobs uni-app ' + (h5 ? 'H5' : 'Demo') + '\n' + appId + ' · v' + packageVersion;
    case 'saveDraft':
      if (typeof payload !== 'string' || payload.length > 1024 || !payload.trim()) {
        throw new DemoError('已拒绝草稿：请输入 1–1024 个字符。');
      }
      uni.setStorageSync(namespace + 'microapp.draft', payload);
      return () => 'saveDraft · ' + label('成功') + '\n' + payload;
    default:
      throw new DemoError('已拒绝 Bridge：能力未列入白名单。');
  }
}

function sendBridgeAction(action: string, payload?: unknown) {
  // #ifdef H5
  const target = frame.value?.contentWindow;
  if (target) {
    target.postMessage({ protocol: bridgeProtocol, kind: 'invoke', action, payload }, '*');
    return;
  }
  // #endif
  if (!h5) run(() => bridge(action, payload));
}

// #ifdef H5
function receiveBridgeMessage(event: MessageEvent) {
  const target = frame.value?.contentWindow;
  if (!target || event.source !== target || event.origin !== 'null') return;
  const request: unknown = event.data;
  if (!request || typeof request !== 'object' || !('protocol' in request) || request.protocol !== bridgeProtocol) return;
  if (!('kind' in request) || request.kind !== 'request' || !('action' in request)) return;
  run(() => bridge(request.action, 'payload' in request ? request.payload : undefined));
  bridgeResult.value = message.value;
  target.postMessage({ protocol: bridgeProtocol, kind: 'result', message: output.value }, '*');
}
// #endif

function reloadMicroApp() {
  frameReady.value = false;
  frameVersion.value += 1;
  bridgeResult.value = '';
  microDraft.value = originalDraft.value;
  draftEdited.value = false;
  show(() => label('已重新加载内置业务包。'));
}

type Account = 'A' | 'B';
const accounts = ['A', 'B'] as const;
const account = ref<Account>('A');
const count = ref(0);
const webDrafts = ref<Partial<Record<Account, number>>>({});
const nameForAccount = (value: Account) => namespace + 'account.' + value;
const sessionFrames: Partial<Record<Account, HTMLIFrameElement>> = {};

function sessionURL(value: Account) {
  // #ifdef H5
  const url = new URL('static/jobs-container/session.html', document.baseURI);
  url.searchParams.set('host', location.origin);
  url.searchParams.set('account', value);
  return url.href;
  // #endif
  return '';
}

function registerSessionFrame(value: Account, element: unknown) {
  // #ifdef H5
  if (element instanceof HTMLIFrameElement) sessionFrames[value] = element;
  else delete sessionFrames[value];
  // #endif
}

function updateSessionFrame(value: Account) {
  // #ifdef H5
  sessionFrames[value]?.contentWindow?.postMessage({
    protocol: 'JobsUniSession.v1', scheme: scheme.value, colors: shellStyle.value,
    account: value,
    count: webDrafts.value[value],
    language: locale.value,
    title: label('账户 {0} 的 Web 会话', value),
    text: webDrafts.value[value] === undefined
      ? label('本次会话还没有草稿。')
      : label('会话草稿') + ' · ' + webDrafts.value[value],
  }, '*');
  // #endif
}

function accountCount(value: Account) {
  const stored: unknown = uni.getStorageSync(nameForAccount(value));
  return typeof stored === 'number' && Number.isSafeInteger(stored) ? stored : 0;
}

function selectAccount(next: Account) {
  run(() => {
    count.value = accountCount(next);
    account.value = next;
    return () => label('账户') + ' ' + next + ' · ' + label('本地计数') + ' ' + count.value;
  });
}

function changeAccount(delta: number) {
  run(() => {
    const next = accountCount(account.value) + delta;
    if (!Number.isSafeInteger(next)) throw new DemoError('本地计数超出范围。');
    uni.setStorageSync(nameForAccount(account.value), next);
    count.value = next;
    webDrafts.value[account.value] = next;
    updateSessionFrame(account.value);
    return () => label('已保存') + ' · ' + label('账户') + ' ' + account.value + ' · ' + next;
  });
}

function resetAccount() {
  run(() => {
    uni.removeStorageSync(nameForAccount(account.value));
    delete webDrafts.value[account.value];
    count.value = 0;
    updateSessionFrame(account.value);
    return () => label('已清空当前账户数据。');
  });
}

const signedIn = ref(false);
function toggleLogin() {
  signedIn.value = !signedIn.value;
  show(() => label(signedIn.value ? '教学账号 learning-user 已登录。' : '已退出教学账号。'));
}

function describePackage() {
  show(() => 'appId ' + appId + '\n' + label('版本') + ' ' + packageVersion
    + '\n' + label('入口') + ' microapp.html\n' + label('应用内置包'));
}

function openPackage(requestedId: string) {
  if (!signedIn.value || requestedId !== appId) {
    show(() => label(!signedIn.value ? '已拒绝打开：请先登录教学账号。' : '已拒绝打开：appId 未注册。'), true);
    return;
  }
  uni.navigateTo({
    url: '/pages/demo/index?id=JobsMicroApplicationDemoVC',
    success: () => show(() => label('已打开注册的本地微应用。')),
    fail: ({ errMsg }) => show(errMsg, true),
  });
}

type Module = 'module-a' | 'module-b';
const moduleId = ref<Module>('module-a');
const path = ref('draft.txt');
const sandboxText = ref('');
const sandboxSaved = ref<string>();

function keepFieldValue(event: unknown, field: 'path' | 'text') {
  const value = (event as { detail?: { value?: unknown } }).detail?.value;
  if (typeof value === 'string') {
    const model = field === 'path' ? path : sandboxText;
    model.value = value;
  }
}

function sandboxBucket() {
  const parts = path.value.split('/');
  if (path.value.length > 128 || parts.some(part => !/^[\w.-]{1,48}$/.test(part) || part === '.' || part === '..')) {
    throw new DemoError('路径无效：请填写当前模块内的相对文件名。');
  }
  return 'sandbox.' + moduleId.value + '/' + path.value;
}

function sandboxAction(action: 'read' | 'save' | 'remove') {
  run(() => {
    const bucket = sandboxBucket();
    if (action === 'save') {
      if (!sandboxText.value.trim()) throw new DemoError('请输入草稿内容。');
      uni.setStorageSync(namespace + bucket, sandboxText.value);
    } else if (action === 'remove') {
      uni.removeStorageSync(namespace + bucket);
    }
    sandboxSaved.value = readDraft(bucket);
    sandboxText.value = sandboxSaved.value ?? '';
    const file = moduleId.value + '/' + path.value;
    return () => file + ' · ' + label(sandboxSaved.value === undefined ? '无记录' : '已读取草稿');
  });
}

function switchModule() {
  moduleId.value = moduleId.value === 'module-a' ? 'module-b' : 'module-a';
  sandboxSaved.value = undefined;
  sandboxText.value = '';
  sandboxAction('read');
}

const pwaBusy = ref(false);
const pwaFrame = ref<HTMLIFrameElement>();
const pwaPage = ref('');
const pwaVersion = ref(0);
const pwaReady = ref(false);

async function pwaAction(action: 'register' | 'inspect' | 'refresh' | 'reset') {
  // #ifdef H5
  if (pwaBusy.value) return;
  if (!isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
    show(() => label('需要 HTTPS 或 localhost，且浏览器须支持 Service Worker 与 Cache Storage。'), true);
    return;
  }
  pwaBusy.value = true;
  const worker = new URL('static/jobs-container/offline/worker.js', document.baseURI);
  const scope = new URL('./', worker).href;
  const cacheName = 'jobs-uni-container-offline-v1:' + scope;
  const offline = new URL('index.html', scope).href;
  const note = new URL('note.txt', scope).href;
  const theme = new URL('../theme.js', scope).href;
  try {
    let registration = await navigator.serviceWorker.getRegistration(offline);
    if (registration?.scope !== scope) registration = undefined;
    if (action === 'reset') {
      if (registration && !await registration.unregister()) throw new DemoError('无法注销离线示例工作线程。');
      pwaPage.value = '';
      pwaReady.value = false;
      await caches.delete(cacheName);
      show(() => label('已注销示例工作线程并清空其缓存。'));
      return;
    }
    if (action === 'register') {
      registration = await navigator.serviceWorker.register(worker.href, { scope });
      await waitForWorker(registration);
    }
    const [page, resource, palette] = await Promise.all([
      caches.match(offline, { cacheName }),
      caches.match(note, { cacheName }),
      caches.match(theme, { cacheName }),
    ]);
    pwaReady.value = registration?.active?.state === 'activated' && Boolean(page && resource && palette);
    if (pwaReady.value && (action === 'register' || action === 'refresh')) {
      pwaPage.value = offline;
      pwaVersion.value += 1;
    }
    const state = registration?.active?.state;
    const pageCached = Boolean(page);
    const noteCached = Boolean(resource);
    const themeCached = Boolean(palette);
    show(() => 'Service Worker · ' + (state ?? label('未注册'))
      + '\nindex.html · ' + label(pageCached ? '已缓存' : '未缓存')
      + '\nnote.txt · ' + label(noteCached ? '已缓存' : '未缓存')
      + '\ntheme.js · ' + label(themeCached ? '已缓存' : '未缓存'));
  } catch (reason) {
    showError(reason);
  } finally {
    pwaBusy.value = false;
  }
  // #endif
}

// #ifdef H5
async function waitForWorker(registration: ServiceWorkerRegistration) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    // 已有旧版本工作线程时，等新版完成主题资源预缓存后再打开页面。
    if (!registration.installing && !registration.waiting && registration.active?.state === 'activated') return;
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new DemoError('离线工作线程尚未生效，请重新查看状态。');
}
// #endif

function syncFrames() {
  // #ifdef H5
  frame.value?.contentWindow?.postMessage({
    protocol: bridgeProtocol, kind: 'language', language: locale.value,
    scheme: scheme.value, colors: shellStyle.value,
    title: label('教学微应用'), field: label('微应用草稿'), draft: originalDraft.value,
    save: label('保存草稿'), status: display(bridgeResult.value) || label('等待宿主调用'),
  }, '*');
  for (const name of accounts) updateSessionFrame(name);
  pwaFrame.value?.contentWindow?.postMessage({
    protocol: 'JobsUniOffline.v1', language: locale.value, title: label('PWA 离线页'),
    scheme: scheme.value, colors: shellStyle.value,
    reading: label('正在读取离线资源…'), worker: label('由 Service Worker 控制'),
    network: label('由网络加载'), failure: label('无法读取资源'),
    note: label('Jobs uni-app 容器离线示例'),
  }, location.origin);
  // #endif
}

function microLoaded() {
  frameReady.value = true;
  syncFrames();
}

watch([locale, scheme], syncFrames);
watch(originalDraft, text => {
  if (!draftEdited.value) microDraft.value = text;
});

onMounted(() => {
  if (props.id === 'JobsMultiSessionDemoVC') selectAccount('A');
  if (props.id === 'JobsSandboxDemoVC') sandboxAction('read');
  // #ifdef H5
  if (props.id === 'JobsMicroApplicationDemoVC') window.addEventListener('message', receiveBridgeMessage);
  if (props.id === 'JobsPWADemoVC') void pwaAction('inspect');
  // #endif
});

onUnmounted(() => {
  // #ifdef H5
  if (props.id === 'JobsMicroApplicationDemoVC') window.removeEventListener('message', receiveBridgeMessage);
  // #endif
});
</script>

<template>
  <view class="lab container-lab">
    <template v-if="id === 'JobsMicroApplicationDemoVC'">
      <view v-if="h5" class="container-instructions">
        <text class="container-summary">{{ label('直接联调｜先读取宿主信息，再试未登记的能力和错误参数，观察返回结果。也可以在内置网页输入草稿并保存，再回到宿主读取已保存的内容。') }}</text>
        <text class="container-summary">{{ label('接入自己的网页｜内置 HTML 负责界面及参数，宿主负责校验消息来源、处理调用和持久化草稿。替换网页内容后可重新加载业务包。') }}</text>
        <text class="container-summary">{{ label('消息约定｜网页通过 postMessage 发送请求，带上协议名、动作和参数。宿主校验请求后返回成功状态与结果，网页据此显示回包。') }}</text>
        <text class="container-summary">{{ label('允许的动作只有 getHostInfo 和 saveDraft。仅发送这两项需要的参数，未登记的动作和格式不符的草稿请求会被拒绝。') }}</text>
      </view>
      <text v-else class="container-summary">{{ label('此端通过本地界面运行相同的白名单处理和持久化，不启动内嵌网页。') }}</text>
      <view class="container-actions">
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('getHostInfo')">{{ label('读取宿主信息') }}</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('unregistered')">{{ label('调用未注册能力') }}</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('saveDraft', 42)">{{ label('提交错误草稿参数') }}</button>
        <button class="secondary" @click="reloadMicroApp">{{ label('重新加载业务包') }}</button>
      </view>
      <!-- #ifdef H5 -->
      <iframe :key="frameVersion" ref="frame" :src="frameURL" :style="{ colorScheme: scheme }" class="container-frame"
        :title="label('教学微应用')" sandbox="allow-scripts" @load="microLoaded" />
      <!-- #endif -->
      <view v-if="!h5" class="lab-card container-fields">
        <text class="lab-headline">{{ label('教学微应用') }}</text>
        <input v-model="microDraft" @input="draftEdited = true" maxlength="1024" :aria-label="label('微应用草稿')" />
        <button @click="sendBridgeAction('saveDraft', microDraft)">{{ label('保存草稿') }}</button>
      </view>
      <view class="container-actions">
        <button class="secondary" @click="run(() => readDraft('microapp.draft') ?? (() => label('没有已保存的草稿。')))">{{ label('读取已保存草稿') }}</button>
      </view>
    </template>

    <template v-else-if="id === 'JobsMultiSessionDemoVC'">
      <text class="container-summary">{{ label('本地计数按账户保存。当前页的临时草稿在离开页面时结束。') }}</text>
      <view class="container-actions">
        <button :class="{ current: account === 'A' }" :aria-pressed="account === 'A'" @click="selectAccount('A')">{{ label('切换到账户 A') }}</button>
        <button :class="{ current: account === 'B' }" :aria-pressed="account === 'B'" @click="selectAccount('B')">{{ label('切换到账户 B') }}</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline">{{ label('账户') }} {{ account }}</text>
        <text class="lab-output">{{ label('本地计数') }} {{ count }} · {{ label('会话草稿') }} {{ webDrafts[account] ?? label('未写入') }}</text>
      </view>
      <view class="container-actions">
        <button @click="changeAccount(1)">{{ label('当前账户 +1') }}</button>
        <button @click="changeAccount(-1)">{{ label('当前账户 −1') }}</button>
        <button class="secondary" @click="selectAccount(account)">{{ label('读取当前账户') }}</button>
        <button class="danger" @click="resetAccount">{{ label('清空当前账户') }}</button>
      </view>
      <!-- #ifdef H5 -->
      <iframe v-for="name in accounts" v-show="account === name" :key="name"
        :ref="element => registerSessionFrame(name, element)" :src="sessionURL(name)" :title="label('账户 {0} 的 Web 会话', name)"
        class="container-frame session-frame" :style="{ colorScheme: scheme }" sandbox="allow-scripts" @load="updateSessionFrame(name)" />
      <!-- #endif -->
    </template>

    <template v-else-if="id === 'JobsMPaaSDemoVC'">
      <text class="container-summary">{{ label('本地教学适配器提供账号、应用注册目录及内置包路由。') }}</text>
      <view class="lab-card">
        <text class="lab-headline">{{ signedIn ? 'learning-user' : label('未登录') }}</text>
        <text class="lab-caption">{{ label('教学会话 · 本地应用注册目录') }}</text>
      </view>
      <view class="container-actions">
        <button @click="toggleLogin">{{ label(signedIn ? '退出教学账号' : '登录教学账号') }}</button>
        <button class="secondary" @click="describePackage">{{ label('读取注册目录与本地包') }}</button>
        <button @click="openPackage(appId)">{{ label('打开已注册微应用') }}</button>
        <button class="secondary" @click="openPackage('unregistered.app')">{{ label('打开未注册应用') }}</button>
      </view>
    </template>

    <template v-else-if="id === 'JobsSandboxDemoVC'">
      <text class="container-summary">{{ label('两个模块拥有各自的本地存储命名空间。相对文件名用于定位模块内的草稿。') }}</text>
      <view class="lab-card container-fields">
        <text class="lab-headline">{{ moduleId }}</text>
        <input v-model="path" maxlength="128" :aria-label="label('当前模块内的相对文件名')" placeholder="draft.txt"
          @blur="keepFieldValue($event, 'path')" />
        <textarea :key="moduleId" v-model="sandboxText" maxlength="1024" :aria-label="label('模块草稿')" :placeholder="label('输入模块草稿')"
          @blur="keepFieldValue($event, 'text')" />
        <text class="lab-caption">{{ label('已读取的内容') }}</text>
        <text class="lab-output">{{ sandboxSaved ?? label('无记录') }}</text>
      </view>
      <view class="container-actions">
        <button @click="switchModule">{{ label('切换模块') }}</button>
        <button @click="sandboxAction('save')">{{ label('写入当前模块') }}</button>
        <button class="secondary" @click="sandboxAction('read')">{{ label('读取当前模块') }}</button>
        <button class="danger" @click="sandboxAction('remove')">{{ label('清空当前草稿') }}</button>
      </view>
    </template>

    <template v-else>
      <!-- #ifdef H5 -->
      <text class="container-summary">{{ label('在 HTTPS 或 localhost 上缓存专用目录的离线页和资源，断网后可重载下方离线页。') }}</text>
      <view class="container-actions">
        <button :disabled="pwaBusy" @click="pwaAction('register')">{{ label('注册并打开离线页') }}</button>
        <button class="secondary" :disabled="pwaBusy" @click="pwaAction('inspect')">{{ label('查看工作线程与缓存') }}</button>
        <button class="secondary" :disabled="pwaBusy || !pwaReady" @click="pwaAction('refresh')">{{ label('重载离线页') }}</button>
        <button class="danger" :disabled="pwaBusy" @click="pwaAction('reset')">{{ label('清空此示例缓存') }}</button>
      </view>
      <iframe v-if="pwaPage" :key="pwaVersion" :src="pwaPage" class="container-frame" ref="pwaFrame"
        :style="{ colorScheme: scheme }" :title="label('PWA 离线页')" @load="syncFrames" />
      <!-- #endif -->
      <template v-if="!h5">
        <text class="container-summary">{{ label('Service Worker 和 Cache Storage 由 H5 浏览器提供。此端可直接读取应用内置内容。') }}</text>
        <view class="container-actions">
          <button @click="show(() => label('Jobs uni-app 容器离线示例'))">{{ label('读取内置文本') }}</button>
        </view>
      </template>
    </template>

    <scroll-view v-if="output" class="container-status" scroll-y aria-live="polite">
      <text class="lab-output" :class="{ 'lab-error': error }">{{ output }}</text>
    </scroll-view>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.container-lab { gap: 10px; overflow-wrap: anywhere; }
.container-lab button { white-space: normal; }
.container-lab .lab-card { border: 0; }
.container-summary { display: block; font-size: 15px; line-height: 20px; }
.container-instructions { display: flex; flex-direction: column; gap: 14px; }
.container-actions, .container-fields { display: flex; flex-direction: column; gap: 10px; }
.container-lab .container-actions button {
  width: 100%;
  border-radius: 10px;
  background: var(--surface, #f2f2f7);
  color: var(--text, #151518);
}
.container-lab .container-actions button.current { color: var(--accent, #0069d9); }
.container-lab .container-actions button.danger { color: var(--danger, #b82432); }
.container-fields .lab-headline { margin-bottom: 0; }
.container-frame {
  box-sizing: border-box;
  width: 100%;
  min-height: 220px;
  border: 0;
  border-radius: 12px;
  background: var(--surface, #f2f2f7);
}
.session-frame { min-height: 124px; }
.container-status {
  box-sizing: border-box;
  height: 180px;
  padding: 12px;
  border-radius: 12px;
  background: var(--surface, #f2f2f7);
  font: 13px/1.5 ui-monospace, monospace;
}
</style>
