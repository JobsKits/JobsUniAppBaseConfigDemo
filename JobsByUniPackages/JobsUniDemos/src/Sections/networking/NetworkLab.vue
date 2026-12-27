<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { locale } from '@jobs-uni/shell';
import { label } from './labels';

const props = defineProps<{ id: string }>();
const echo = 'https://httpbin.org';
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS' | 'TRACE' | 'CONNECT' | 'UPLOAD' | 'DOWNLOAD';
type Action = { id: string; name: string; method: Method; path: string; origin?: string; prior?: string; count?: number; fixture?: boolean };
type Pending = { abort(): void };
type Run = { cancel: Set<() => void> };
type Message = string | (() => string);
type FeedLine = { id: number; time: number; value: Message };

function display(message: Message) {
  return typeof message === 'function' ? message() : message;
}

function timestamp(time: number) {
  return new Date(time).toLocaleTimeString(locale.value);
}

const publicActions: Action[] = [
  { id: 'requestAPI', name: '请求接口', method: 'GET', path: '/get', prior: '/uuid' },
  { id: 'uploadFile', name: '上传文件', method: 'UPLOAD', path: '/post' },
  { id: 'concurrentRequests', name: '同步并发请求', method: 'GET', path: '/uuid', count: 3 },
  { id: 'downloadToLocal', name: '下载文件到本地', method: 'DOWNLOAD', path: '/bytes/1048576' },
  { id: 'generalRequest', name: '一般数据请求', method: 'GET', path: '/delay/3' },
];
const methodNames: Method[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS', 'CONNECT', 'TRACE'];
const methodActions: Action[] = methodNames.map(method => ({
  id: method, name: method, method, path: '/anything/jobs-ytk-demo/' + method.toLowerCase(),
}));
const fixtureActions: Action[] = [
  { id: 'GET', name: 'GET', method: 'GET', path: '/api/get/dashboard', fixture: true },
  { id: 'POST', name: 'POST', method: 'POST', path: '/api/post/orders', fixture: true },
  { id: 'PUT', name: 'PUT', method: 'PUT', path: '/api/put/profile', fixture: true },
  { id: 'PATCH', name: 'PATCH', method: 'PATCH', path: '/api/patch/settings', fixture: true },
  { id: 'DELETE', name: 'DELETE', method: 'DELETE', path: '/api/delete/order/ORD-DEMO-001', fixture: true },
  { id: 'UPLOAD', name: '上传模拟', method: 'UPLOAD', path: '/api/upload/file', fixture: true },
  { id: 'DOWNLOAD', name: '下载模拟', method: 'DOWNLOAD', path: '/api/download/file', fixture: true },
];
const transportActions: Action[] = [
  { id: 'zen', name: '获取 /zen', method: 'GET', path: '/zen', origin: 'https://api.github.com' },
  { id: 'users', name: '读取 /users/apple', method: 'GET', path: '/users/apple', origin: 'https://api.github.com' },
  { id: 'post', name: 'JSON 回显', method: 'POST', path: '/post' },
  { id: 'upload', name: '上传图片', method: 'UPLOAD', path: '/post' },
  { id: 'png', name: '下载图片', method: 'DOWNLOAD', path: '/image/png' },
  { id: 'sample', name: '本地 Stub', method: 'GET', path: '/users/apple', fixture: true },
];
const actions = computed(() => {
  if (props.id === 'JobsWebSocketDemoVC') return [];
  const [route, feature] = props.id.split('.');
  const items = route === 'JobsNetworkingDemoVC' ? fixtureActions
    : route === 'YTKNetworkDemoVC' ? methodActions
      : route === 'AFDemoVC' || route === 'MoyaDemoVC' ? transportActions : publicActions;
  return feature ? items.filter(item => item.id === feature) : items;
});
const selected = ref('');
const current = computed(() => actions.value.find(item => item.id === selected.value) ?? actions.value[0]);
const payload = ref('{"name":"Jobs","client":"uni-app"}');
const testFile = ref('');
const downloaded = ref('');
const error = ref<Message>('');
const result = ref<Message>('');
const busy = ref(false);
let activeRun: Run | undefined;
let disposed = false;
let isH5 = false;
let secureTransportRequired = false;
let localAddress = '';
// #ifdef H5
isH5 = true;
secureTransportRequired = globalThis.location?.protocol === 'https:';
if (globalThis.location?.protocol === 'http:') localAddress = `ws://${globalThis.location.hostname}:8765/`;
// #endif
// #ifdef MP
secureTransportRequired = true;
// #endif

function readableError(reason: unknown): string {
  if (reason instanceof Error) return reason.message;
  if (reason && typeof reason === 'object' && 'errMsg' in reason) return String(reason.errMsg);
  return String(reason);
}

function pending<T>(run: Run, start: (done: (value: T) => void, fail: (reason: unknown) => void) => Pending): Promise<T> {
  return new Promise((resolve, reject) => {
    let task: Pending | undefined;
    function clear() { run.cancel.delete(cancel); }
    function cancel() {
      clear();
      reject(new Error(label('请求已取消')));
      task?.abort();
    }
    run.cancel.add(cancel);
    try {
      task = start(value => { clear(); resolve(value); }, reason => { clear(); reject(reason); });
    } catch (reason) {
      clear();
      reject(reason);
    }
  });
}

function stopRun(showMessage = true) {
  const run = activeRun;
  activeRun = undefined;
  if (!run) return;
  for (const cancel of Array.from(run.cancel)) cancel();
  busy.value = false;
  if (showMessage) result.value = () => label('请求已取消');
}

function preview(value: unknown): string {
  const message = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return message?.slice(0, 8000) || label('（无响应正文）');
}

function requiresBody(method: Method) {
  return method === 'POST' || method === 'PUT' || method === 'PATCH';
}

function request(run: Run, url: string, method: Method, data?: string) {
  return pending<UniNamespace.RequestSuccessCallbackResult>(run, (success, fail) => uni.request({
    url, method: method as UniNamespace.RequestOptions['method'], timeout: 10_000,
    data, dataType: 'text',
    header: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    success, fail,
  }));
}

function fixture(action: Action, fail: boolean): Message {
  if (fail) {
    error.value = () => label('本地模拟') + ' · HTTP 400 · ' + label('请求参数不完整');
    return '';
  }
  const text = payload.value;
  let data: unknown;
  if (requiresBody(action.method)) {
    data = { saved: JSON.parse(text), updated: true };
  } else if (action.id === 'sample') {
    data = { login: 'apple', id: 1 };
  } else if (action.method === 'DELETE') {
    data = { orderID: 'ORD-DEMO-001', deleted: true };
  } else if (action.method === 'UPLOAD') {
    data = { name: 'fixture.txt', characters: text.length };
  } else if (action.method === 'DOWNLOAD') {
    data = { name: 'fixture.txt', get content() { return label('这是 uni-app 下载模拟内容。'); } };
  } else {
    data = { tab: 'overview', client: 'uni-app', totalOrders: 18, fulfilledOrders: 16 };
  }
  const status = action.method === 'POST' ? 201 : 200;
  return () => label('本地模拟') + ' · HTTP ' + status + '\n' + preview({ method: action.method, path: action.path, data });
}

function endpoint(action: Action) {
  return (action.origin ?? echo) + action.path;
}

const methodNotice = computed(() => {
  if (!current.value || current.value.fixture) return '';
  const method = current.value.method;
  if (method === 'CONNECT' || method === 'TRACE') return label('{0} 不由本页执行。浏览器限制该方法，App 端也没有可用的对应传输接口。', method);
  if (method === 'PATCH' && !isH5) return label('此端的 uni.request 未声明支持 PATCH。可在 H5 或本地模拟 Demo 验证该交互。');
  return '';
});

async function execute(simulateError = false) {
  const action = current.value;
  if (!action || activeRun || methodNotice.value) return;
  error.value = '';
  downloaded.value = '';
  result.value = '';
  if (action.fixture) {
    try { result.value = fixture(action, simulateError); }
    catch (reason) { error.value = readableError(reason); }
    return;
  }
  if (action.method === 'UPLOAD' && !testFile.value) {
    error.value = () => label('请先选择用于公开回显的测试图片。');
    return;
  }

  const run: Run = { cancel: new Set() };
  const url = endpoint(action);
  activeRun = run;
  busy.value = true;

  try {
    if (action.method === 'UPLOAD') {
      const response = await pending<UniNamespace.UploadFileSuccessCallbackResult>(run, (success, fail) => uni.uploadFile({
        url, filePath: testFile.value, name: 'file', formData: { category: 'demo' },
        timeout: 10_000, success, fail,
      }));
      if (activeRun === run) result.value = 'POST ' + url + '\nHTTP ' + response.statusCode + '\n' + preview(response.data);
    } else if (action.method === 'DOWNLOAD') {
      const response = await pending<UniNamespace.DownloadSuccessData>(run, (success, fail) => uni.downloadFile({
        url, timeout: 10_000, success, fail,
      }));
      if (activeRun !== run) return;
      result.value = 'GET ' + url + '\nHTTP ' + response.statusCode;
      if (response.statusCode >= 200 && response.statusCode < 300 && response.tempFilePath) {
        downloaded.value = response.tempFilePath;
        const responseLine = result.value;
        result.value = () => responseLine + '\n' + label('已取得临时文件。');
      }
    } else if (action.count) {
      const responses = await Promise.allSettled(Array.from({ length: action.count }, (_, index) =>
        request(run, url + '?index=' + (index + 1), action.method)));
      if (activeRun === run) result.value = () => responses.map((item, index) =>
        label('请求') + ' ' + (index + 1) + ' · ' + (item.status === 'fulfilled'
          ? 'HTTP ' + item.value.statusCode + '\n' + preview(item.value.data) : readableError(item.reason))).join('\n\n');
    } else {
      let previous = '';
      if (action.prior) {
        const first = await request(run, echo + action.prior, 'GET');
        if (activeRun !== run) return;
        previous = 'GET ' + action.prior + ' · HTTP ' + first.statusCode + '\n' + preview(first.data) + '\n\n';
      }
      const body = requiresBody(action.method) ? JSON.stringify(JSON.parse(payload.value)) : undefined;
      const response = await request(run, url, action.method, body);
      if (activeRun === run) result.value = previous + action.method + ' ' + url + '\nHTTP ' + response.statusCode
        + '\n' + preview(action.method === 'HEAD' ? response.header : response.data);
    }
  } catch (reason) {
    if (activeRun === run) error.value = readableError(reason);
  } finally {
    if (activeRun === run) {
      activeRun = undefined;
      busy.value = false;
    }
  }
}

function chooseTestImage() {
  uni.chooseImage({
    count: 1, sizeType: ['compressed'], sourceType: ['album'],
    success(response) {
      if (disposed) return;
      testFile.value = Array.isArray(response.tempFilePaths) ? response.tempFilePaths[0] ?? '' : response.tempFilePaths;
      error.value = '';
    },
    fail(reason) { if (!disposed && !/cancel/i.test(readableError(reason))) error.value = readableError(reason); },
  });
}

function saveDownload() {
  const filePath = downloaded.value;
  if (!filePath) return;
  if (isH5) {
    // #ifdef H5
    const link = document.createElement('a');
    link.href = filePath;
    link.download = current.value?.path.endsWith('.png') ? 'demo.png' : 'uni-app-demo.bin';
    document.body.appendChild(link);
    link.click();
    link.remove();
    // #endif
    return;
  }
  uni.saveFile({
    tempFilePath: filePath,
    success(response) {
      if (disposed || downloaded.value !== filePath) return;
      downloaded.value = '';
      const download = result.value;
      result.value = () => display(download) + '\n' + label('已保存') + ' · ' + response.savedFilePath;
    },
    fail(reason) { if (!disposed && downloaded.value === filePath) error.value = readableError(reason); },
  });
}

type SocketState = '空闲' | '连接中' | '已连接' | '已断开' | '连接失败';
const socketState = ref<SocketState>('空闲');
const address = ref(localAddress);
const draft = ref('Hello WebSocket');
const lines = ref<FeedLine[]>([]);
let serial = 0;
let socket: UniNamespace.SocketTask | undefined;
let socketTimer: ReturnType<typeof setTimeout> | undefined;
const effectiveEndpoint = computed(() => address.value.trim() || localAddress);
const socketNotice = computed(() => {
  if (secureTransportRequired && !effectiveEndpoint.value.startsWith('wss://')) {
    return label('当前宿主要求 WSS，请填写受信任的 wss:// 地址。小程序还需在后台加入 socket 合法域名。');
  }
  if (!/^wss?:\/\/[^\s/?#@]+(?:\/[^\s#]*)?$/i.test(effectiveEndpoint.value)) return label('请输入有效的 ws:// 或 wss:// 地址。');
  return '';
});

function log(value: Message) {
  serial += 1;
  lines.value = [...lines.value.slice(-79), { id: serial, time: Date.now(), value }];
}

function closeSocket(next?: SocketState) {
  const active = socket;
  socket = undefined;
  clearTimeout(socketTimer);
  active?.close({ code: 1000, fail: () => {} });
  if (next) socketState.value = next;
}

function connectSocket() {
  if (socket || socketNotice.value) return;
  const url = effectiveEndpoint.value;
  socketState.value = '连接中';
  log(() => label('连接') + ' ' + url);
  try {
    let task: UniNamespace.SocketTask | undefined;
    let initialFailure: unknown;
    task = uni.connectSocket({
      url,
      success() {},
      fail(reason) {
        if (!task) { initialFailure = reason; return; }
        if (socket !== task) return;
        closeSocket('连接失败');
        log(readableError(reason));
      },
    });
    socket = task;
    if (initialFailure) throw initialFailure;
    socketTimer = setTimeout(() => {
      if (socket !== task) return;
      closeSocket('连接失败');
      log(() => label('连接超时'));
    }, 10_000);
    task.onOpen(() => {
      if (socket !== task) return;
      clearTimeout(socketTimer);
      socketState.value = '已连接';
      log(() => label('已连接'));
    });
    task.onMessage(entry => {
      if (socket !== task) return;
      const data = entry.data;
      if (typeof data === 'string') {
        const message = data.slice(0, 1500);
        log(() => label('收到') + ' · ' + message);
      } else {
        const bytes = data.byteLength;
        log(() => label('收到 {0} 字节二进制数据', bytes));
      }
    });
    task.onError(reason => {
      if (socket !== task) return;
      closeSocket('连接失败');
      log(readableError(reason));
    });
    task.onClose(event => {
      if (socket !== task) return;
      socket = undefined;
      clearTimeout(socketTimer);
      socketState.value = '已断开';
      log(() => label('服务端关闭') + (event.code ? ' · ' + event.code : ''));
    });
  } catch (reason) {
    closeSocket('连接失败');
    log(readableError(reason));
  }
}

function sendSocket() {
  const active = socket;
  const message = draft.value.trim();
  if (!active || !message || socketState.value !== '已连接') return;
  active.send({
    data: message,
    success() { if (socket === active) log(() => label('已发送') + ' · ' + message); },
    fail(reason) { if (socket === active) log(() => label('发送失败') + ' · ' + readableError(reason)); },
  });
}

function disconnect() {
  closeSocket('已断开');
  log(() => label('主动断开'));
}

watch(() => props.id, () => {
  stopRun(false);
  closeSocket();
  socketState.value = '空闲';
  lines.value = [];
  selected.value = '';
  testFile.value = '';
  downloaded.value = '';
  error.value = '';
  result.value = '';
});
onUnmounted(() => {
  disposed = true;
  stopRun(false);
  closeSocket();
});
</script>

<template>
  <view class="lab">
    <template v-if="id === 'JobsWebSocketDemoVC'">
      <view class="lab-card field-stack">
        <text class="lab-caption">{{ label('WebSocket 地址') }}</text>
        <view data-testid="chat-address">
          <input v-model="address" :disabled="socketState === '连接中' || socketState === '已连接'" :placeholder="secureTransportRequired ? 'wss://example.com/socket' : 'ws://localhost:8765/'" />
        </view>
        <text class="lab-caption">{{ label('先启动 websocket_chat。如果服务在另一台设备或用了不同端口，填写终端显示的局域网地址。') }}</text>
        <text class="lab-caption">{{ label('发送内容') }}</text>
        <view data-testid="chat-draft">
          <input v-model="draft" :maxlength="2000" confirm-type="send" @confirm="sendSocket" />
        </view>
      </view>
      <text v-if="socketNotice" class="lab-caption lab-error">{{ socketNotice }}</text>
      <view class="lab-row">
        <button data-testid="chat-connect" :disabled="!!socketNotice || socketState === '连接中' || socketState === '已连接'" @tap="connectSocket">{{ label('连接') }}</button>
        <button data-testid="chat-disconnect" class="secondary" :disabled="socketState !== '连接中' && socketState !== '已连接'" @tap="disconnect">{{ label('断开') }}</button>
        <button data-testid="chat-send" :disabled="socketState !== '已连接' || !draft.trim()" @tap="sendSocket">{{ label('发送') }}</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline" data-testid="chat-status">{{ label('状态') }} · {{ label(socketState) }}</text>
        <text v-if="!lines.length" class="lab-caption">{{ label('尚无消息') }}</text>
        <view data-testid="chat-feed">
          <text v-for="line in lines" :key="line.id" class="lab-output log-line" selectable>[{{ timestamp(line.time) }}] {{ display(line.value).slice(0, 1500) }}</text>
        </view>
      </view>
    </template>

    <template v-else-if="current">
      <view v-if="actions.length > 1" class="lab-row">
        <button v-for="action in actions" :key="action.id" :class="{ secondary: current.id !== action.id }" :disabled="busy"
          @tap="selected = action.id; error = ''; result = ''; downloaded = ''">{{ label(action.name) }}</button>
      </view>
      <view class="lab-card field-stack">
        <text class="lab-headline">{{ label(current.name) }}</text>
        <text class="lab-caption">{{ label(current.fixture ? '本地模拟' : '真实请求') }} · {{ current.method }}</text>
        <text class="lab-output" selectable>{{ current.fixture ? current.path : endpoint(current) }}</text>
        <template v-if="requiresBody(current.method) || (current.fixture && current.method === 'UPLOAD')">
          <text class="lab-caption">{{ label('请求内容') }}</text>
          <textarea v-model="payload" :maxlength="16000" :disabled="busy" auto-height />
        </template>
        <template v-if="!current.fixture && current.method === 'UPLOAD'">
          <text class="lab-caption">{{ label('所选图片将发送到公开回显服务，请使用测试素材。') }}</text>
          <button class="secondary" :disabled="busy" @tap="chooseTestImage">{{ label(testFile ? '重新选择测试图片' : '选择测试图片') }}</button>
          <text v-if="testFile" class="lab-caption">{{ label('已选择测试图片') }}</text>
        </template>
      </view>
      <text v-if="methodNotice" class="lab-caption lab-error">{{ methodNotice }}</text>
      <view class="lab-row">
        <button :disabled="busy || !!methodNotice" @tap="execute()">{{ label(busy ? '执行中…' : current.fixture ? '执行本地模拟' : '开始请求') }}</button>
        <button v-if="busy" class="danger" @tap="stopRun()">{{ label('取消请求') }}</button>
        <button v-else-if="current.fixture" class="secondary" @tap="execute(true)">{{ label('模拟失败') }}</button>
        <button v-if="downloaded" class="secondary" @tap="saveDownload">{{ label('保存下载文件') }}</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline">{{ label('结果') }}</text>
        <text v-if="error" class="lab-output lab-error" selectable>{{ display(error) }}</text>
        <text v-else-if="result" class="lab-output" selectable>{{ display(result) }}</text>
        <text v-else class="lab-caption">{{ label(busy ? '等待响应…' : '尚未执行请求') }}</text>
      </view>
      <text v-if="!current.fixture" class="lab-caption">{{ label('H5 请求遵循跨域规则。小程序需配置合法域名。连接失败时会显示实际错误。') }}</text>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.lab button { min-width: 0; white-space: normal; overflow-wrap: anywhere; }
.lab { overflow-wrap: anywhere; }
.field-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.log-line { display: block; margin-top: 7px; }
</style>
