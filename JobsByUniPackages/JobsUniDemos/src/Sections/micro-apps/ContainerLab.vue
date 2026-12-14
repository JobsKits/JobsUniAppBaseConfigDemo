<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{ id: string }>();
const appId = 'jobs.learning.microapp';
const packageVersion = '1.0.0';
const namespace = 'jobs-uni.container.';
const originalDraft = '来自微应用的草稿';
const bridgeProtocol = 'JobsUniMicroApp.v1';
const output = ref('');
const error = ref(false);

function show(message: string, failed = false) {
  output.value = message;
  error.value = failed;
}

function run(action: () => string) {
  try {
    show(action());
  } catch (reason) {
    show(reason instanceof Error ? reason.message : String(reason), true);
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

const microDraft = ref(originalDraft);
const frame = ref<HTMLIFrameElement>();
const frameVersion = ref(0);
const frameReady = ref(false);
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
      return 'getHostInfo 成功\nJobs uni-app ' + (h5 ? 'H5' : '本地 Demo') + '\n' + appId + ' · v' + packageVersion;
    case 'saveDraft':
      if (typeof payload !== 'string' || payload.length > 1024 || !payload.trim()) {
        throw new Error('已拒绝草稿：请输入 1–1024 个字符。');
      }
      uni.setStorageSync(namespace + 'microapp.draft', payload);
      return 'saveDraft 成功\n' + payload;
    default:
      throw new Error('已拒绝 Bridge：能力未列入白名单。');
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
  target.postMessage({ protocol: bridgeProtocol, kind: 'result', message: output.value }, '*');
}
// #endif

function reloadMicroApp() {
  frameReady.value = false;
  frameVersion.value += 1;
  microDraft.value = originalDraft;
  show('已重新加载内置业务包。');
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
    protocol: 'JobsUniSession.v1',
    account: value,
    count: webDrafts.value[value],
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
    return '当前账户 ' + next + ' · 本地计数 ' + count.value;
  });
}

function changeAccount(delta: number) {
  run(() => {
    const next = accountCount(account.value) + delta;
    if (!Number.isSafeInteger(next)) throw new Error('本地计数超出范围。');
    uni.setStorageSync(nameForAccount(account.value), next);
    count.value = next;
    webDrafts.value[account.value] = next;
    updateSessionFrame(account.value);
    return '已保存账户 ' + account.value + ' 的计数 ' + next;
  });
}

function resetAccount() {
  run(() => {
    uni.removeStorageSync(nameForAccount(account.value));
    delete webDrafts.value[account.value];
    count.value = 0;
    updateSessionFrame(account.value);
    return '已清空账户 ' + account.value + ' 的本地数据。';
  });
}

const signedIn = ref(false);
function toggleLogin() {
  signedIn.value = !signedIn.value;
  show(signedIn.value ? '教学账号 learning-user 已登录。' : '已退出教学账号。');
}

function describePackage() {
  show('appId ' + appId + '\n版本 ' + packageVersion + '\n入口 microapp.html\n应用内置包');
}

function openPackage(requestedId: string) {
  if (!signedIn.value || requestedId !== appId) {
    show(!signedIn.value ? '已拒绝打开：请先登录教学账号。' : '已拒绝打开：appId 未注册。', true);
    return;
  }
  uni.navigateTo({
    url: '/pages/demo/index?id=JobsMicroApplicationDemoVC',
    success: () => show('已打开注册的本地微应用。'),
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
    throw new Error('路径无效：请填写当前模块内的相对文件名。');
  }
  return 'sandbox.' + moduleId.value + '/' + path.value;
}

function sandboxAction(action: 'read' | 'save' | 'remove') {
  run(() => {
    const bucket = sandboxBucket();
    if (action === 'save') {
      if (!sandboxText.value.trim()) throw new Error('请输入草稿内容。');
      uni.setStorageSync(namespace + bucket, sandboxText.value);
    } else if (action === 'remove') {
      uni.removeStorageSync(namespace + bucket);
    }
    sandboxSaved.value = readDraft(bucket);
    sandboxText.value = sandboxSaved.value ?? '';
    return moduleId.value + '/' + path.value + ' · ' + (sandboxSaved.value === undefined ? '无记录' : '已读取草稿');
  });
}

function switchModule() {
  moduleId.value = moduleId.value === 'module-a' ? 'module-b' : 'module-a';
  sandboxSaved.value = undefined;
  sandboxText.value = '';
  sandboxAction('read');
}

const pwaBusy = ref(false);
const pwaPage = ref('');
const pwaVersion = ref(0);
const pwaReady = ref(false);

async function pwaAction(action: 'register' | 'inspect' | 'refresh' | 'reset') {
  // #ifdef H5
  if (pwaBusy.value) return;
  if (!isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
    show('需要 HTTPS 或 localhost，且浏览器须支持 Service Worker 与 Cache Storage。', true);
    return;
  }
  pwaBusy.value = true;
  const worker = new URL('static/jobs-container/offline/worker.js', document.baseURI);
  const scope = new URL('./', worker).href;
  const cacheName = 'jobs-uni-container-offline-v1:' + scope;
  const offline = new URL('index.html', scope).href;
  const note = new URL('note.txt', scope).href;
  try {
    let registration = await navigator.serviceWorker.getRegistration(offline);
    if (registration?.scope !== scope) registration = undefined;
    if (action === 'reset') {
      if (registration && !await registration.unregister()) throw new Error('无法注销离线示例工作线程。');
      pwaPage.value = '';
      pwaReady.value = false;
      await caches.delete(cacheName);
      show('已注销示例工作线程并清空其缓存。');
      return;
    }
    if (action === 'register') {
      registration = await navigator.serviceWorker.register(worker.href, { scope });
      await waitForWorker(registration);
    }
    const [page, resource] = await Promise.all([
      caches.match(offline, { cacheName }),
      caches.match(note, { cacheName }),
    ]);
    pwaReady.value = registration?.active?.state === 'activated' && Boolean(page && resource);
    if (pwaReady.value && (action === 'register' || action === 'refresh')) {
      pwaPage.value = offline;
      pwaVersion.value += 1;
    }
    show('工作线程 ' + (registration?.active?.state ?? '未注册')
      + '\n离线页 ' + (page ? '已缓存' : '未缓存')
      + '\n离线资源 ' + (resource ? '已缓存' : '未缓存'));
  } catch (reason) {
    show(reason instanceof Error ? reason.message : String(reason), true);
  } finally {
    pwaBusy.value = false;
  }
  // #endif
}

// #ifdef H5
async function waitForWorker(registration: ServiceWorkerRegistration) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (registration.active?.state === 'activated') return;
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('离线工作线程尚未生效，请重新查看状态。');
}
// #endif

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
        <text class="container-summary">直接联调｜先读取宿主信息，再试未登记的能力和错误参数，观察返回结果。也可以在内置网页输入草稿并保存，再回到宿主读取已保存的内容。</text>
        <text class="container-summary">接入自己的网页｜内置 HTML 负责界面及参数，宿主负责校验消息来源、处理调用和持久化草稿。替换网页内容后可重新加载业务包。</text>
        <text class="container-summary">消息约定｜网页通过 postMessage 发送请求，带上协议名、动作和参数。宿主校验请求后返回成功状态与结果，网页据此显示回包。</text>
        <text class="container-summary">允许的动作只有 getHostInfo 和 saveDraft。仅发送这两项需要的参数，未登记的动作和格式不符的草稿请求会被拒绝。</text>
      </view>
      <text v-else class="container-summary">此端通过本地界面运行相同的白名单处理和持久化，不启动内嵌网页。</text>
      <view class="container-actions">
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('getHostInfo')">读取宿主信息</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('unregistered')">调用未注册能力</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('saveDraft', 42)">提交错误草稿参数</button>
        <button class="secondary" @click="reloadMicroApp">重新加载业务包</button>
      </view>
      <!-- #ifdef H5 -->
      <iframe :key="frameVersion" ref="frame" :src="frameURL" class="container-frame"
        title="教学微应用" sandbox="allow-scripts" @load="frameReady = true" />
      <!-- #endif -->
      <view v-if="!h5" class="lab-card container-fields">
        <text class="lab-headline">教学微应用</text>
        <input v-model="microDraft" maxlength="1024" aria-label="微应用草稿" />
        <button @click="sendBridgeAction('saveDraft', microDraft)">保存草稿</button>
      </view>
      <view class="container-actions">
        <button class="secondary" @click="run(() => readDraft('microapp.draft') ?? '没有已保存的草稿。')">读取已保存草稿</button>
      </view>
    </template>

    <template v-else-if="id === 'JobsMultiSessionDemoVC'">
      <text class="container-summary">本地计数按账户保存。当前页的临时草稿在离开页面时结束。</text>
      <view class="container-actions">
        <button :class="{ current: account === 'A' }" :aria-pressed="account === 'A'" @click="selectAccount('A')">切换到账户 A</button>
        <button :class="{ current: account === 'B' }" :aria-pressed="account === 'B'" @click="selectAccount('B')">切换到账户 B</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline">账户 {{ account }}</text>
        <text class="lab-output">本地计数 {{ count }} · 会话草稿 {{ webDrafts[account] ?? '未写入' }}</text>
      </view>
      <view class="container-actions">
        <button @click="changeAccount(1)">当前账户 +1</button>
        <button @click="changeAccount(-1)">当前账户 −1</button>
        <button class="secondary" @click="selectAccount(account)">读取当前账户</button>
        <button class="danger" @click="resetAccount">清空当前账户</button>
      </view>
      <!-- #ifdef H5 -->
      <iframe v-for="name in accounts" v-show="account === name" :key="name"
        :ref="element => registerSessionFrame(name, element)" :src="sessionURL(name)" :title="'账户 ' + name + ' 的 Web 会话'"
        class="container-frame session-frame" sandbox="allow-scripts" @load="updateSessionFrame(name)" />
      <!-- #endif -->
    </template>

    <template v-else-if="id === 'JobsMPaaSDemoVC'">
      <text class="container-summary">本地教学适配器提供账号、应用注册目录及内置包路由。</text>
      <view class="lab-card">
        <text class="lab-headline">{{ signedIn ? 'learning-user' : '未登录' }}</text>
        <text class="lab-caption">教学会话 · 本地应用注册目录</text>
      </view>
      <view class="container-actions">
        <button @click="toggleLogin">{{ signedIn ? '退出教学账号' : '登录教学账号' }}</button>
        <button class="secondary" @click="describePackage">读取注册目录与本地包</button>
        <button @click="openPackage(appId)">打开已注册微应用</button>
        <button class="secondary" @click="openPackage('unregistered.app')">打开未注册应用</button>
      </view>
    </template>

    <template v-else-if="id === 'JobsSandboxDemoVC'">
      <text class="container-summary">两个模块拥有各自的本地存储命名空间。相对文件名用于定位模块内的草稿。</text>
      <view class="lab-card container-fields">
        <text class="lab-headline">{{ moduleId }}</text>
        <input v-model="path" maxlength="128" aria-label="当前模块内的相对文件名" placeholder="draft.txt"
          @blur="keepFieldValue($event, 'path')" />
        <textarea :key="moduleId" v-model="sandboxText" maxlength="1024" aria-label="模块草稿" placeholder="输入模块草稿"
          @blur="keepFieldValue($event, 'text')" />
        <text class="lab-caption">已读取的内容</text>
        <text class="lab-output">{{ sandboxSaved ?? '无记录' }}</text>
      </view>
      <view class="container-actions">
        <button @click="switchModule">切换模块</button>
        <button @click="sandboxAction('save')">写入当前模块</button>
        <button class="secondary" @click="sandboxAction('read')">读取当前模块</button>
        <button class="danger" @click="sandboxAction('remove')">清空当前草稿</button>
      </view>
    </template>

    <template v-else>
      <!-- #ifdef H5 -->
      <text class="container-summary">在 HTTPS 或 localhost 上缓存专用目录的离线页和资源，断网后可重载下方离线页。</text>
      <view class="container-actions">
        <button :disabled="pwaBusy" @click="pwaAction('register')">注册并打开离线页</button>
        <button class="secondary" :disabled="pwaBusy" @click="pwaAction('inspect')">查看工作线程与缓存</button>
        <button class="secondary" :disabled="pwaBusy || !pwaReady" @click="pwaAction('refresh')">重载离线页</button>
        <button class="danger" :disabled="pwaBusy" @click="pwaAction('reset')">清空此示例缓存</button>
      </view>
      <iframe v-if="pwaPage" :key="pwaVersion" :src="pwaPage" class="container-frame" title="PWA 离线页" />
      <!-- #endif -->
      <template v-if="!h5">
        <text class="container-summary">Service Worker 和 Cache Storage 由 H5 浏览器提供。此端可直接读取应用内置内容。</text>
        <view class="container-actions">
          <button @click="show('已读取内置文本\nJobs uni-app 容器离线示例')">读取内置文本</button>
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
.container-lab { gap: 10px; }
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
