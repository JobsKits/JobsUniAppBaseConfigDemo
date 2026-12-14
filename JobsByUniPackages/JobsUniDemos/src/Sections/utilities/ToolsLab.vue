<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { compressString, decompressString } from './textArchive';

const props = defineProps<{ id: string }>();
const output = ref('');
const error = ref('');
let disposed = false;
let revision = 0;

const active = (request: number) => !disposed && request === revision;
function describe(reason: unknown) {
  if (reason instanceof Error) return reason.message;
  if (reason && typeof reason === 'object' && 'errMsg' in reason) return String(reason.errMsg);
  return String(reason);
}
function show(value: string) {
  output.value = value;
  error.value = '';
}

const unpack = ref(false);
const plain = ref('这是一个需要压缩的字符串');
const packed = ref('');
const decodeInput = ref('');
const decoded = ref('');
let previousPacked = '';
function archive() {
  error.value = '';
  try {
    if (unpack.value) {
      decoded.value = decompressString(decodeInput.value);
    } else {
      packed.value = compressString(plain.value);
      if (!decodeInput.value || decodeInput.value === previousPacked) {
        decodeInput.value = packed.value;
        decoded.value = '';
      }
      previousPacked = packed.value;
    }
  } catch (reason) {
    if (unpack.value) decoded.value = '';
    else packed.value = '';
    error.value = describe(reason);
  }
}

const sampleText = '财神到，四季发财！！！！';
const clipboard = ref('');
function copy(value: string) {
  const request = ++revision;
  if (typeof uni.setClipboardData !== 'function') {
    error.value = '当前宿主未提供剪贴板 API，可长按文本手动复制。';
    return;
  }
  uni.setClipboardData({
    data: value,
    success() { if (active(request)) show('已复制到剪贴板'); },
    fail(reason) { if (active(request)) error.value = describe(reason); },
  });
}
function paste() {
  const request = ++revision;
  if (typeof uni.getClipboardData !== 'function') {
    error.value = '当前宿主未提供读取剪贴板 API，可在下方手动粘贴。';
    return;
  }
  uni.getClipboardData({
    success(result) {
      if (!active(request)) return;
      clipboard.value = result.data;
      show(result.data ? '已读取剪贴板' : '剪贴板为空');
    },
    fail(reason) { if (active(request)) error.value = describe(reason); },
  });
}

const ranges = [
  ['JobsBaseRandomNoContainBorderValue(20)', 0, 20, false],
  ['JobsBaseRandomContainBorderValue(30)', 0, 30, true],
  ['JobsBaseRandomOffsetValueWithNoContainBorderValue(4, 9)', 4, 9, false],
  ['JobsBaseRandomOffsetValueWithContainBorderValue(4, 9)', 4, 9, true],
  ['JobsRandomNumber(2, 9)', 2, 9, true],
  ['JobsRandomXY(3, 7)', 3, 7, true],
  ['JobsRandom0_100()', 0, 100, false],
  ['JobsRandom0__100()', 0, 100, true],
  ['JobsRandom100_200()', 100, 200, false],
  ['JobsRandom100__200()', 100, 200, true],
] as const;
const roll = ([, low, high, inclusive]: typeof ranges[number]) =>
  low + Math.floor(Math.random() * (high - low + Number(inclusive)));
const numbers = ref(ranges.map(roll));

const dirty = { id: '42', name: 777, vip: 'true', score: '3.14', createdAt: '2024-08-20 10:00:00', homepage: '', avatarURL: 'https://example.com/avatar.png' };
const clean = { id: 42, name: 'Jobs', vip: true, score: 3.14, createdAt: 1724148000, homepage: 'https://example.com', avatarURL: null };
const jsonInput = ref(JSON.stringify(dirty, null, 2));
function decodeJSON(sample?: typeof dirty | typeof clean) {
  if (sample) jsonInput.value = JSON.stringify(sample, null, 2);
  try {
    const raw: unknown = JSON.parse(jsonInput.value);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('根节点须为 JSON 对象');
    const fields = raw as Record<string, unknown>;
    const notices: string[] = [];
    const numberValue = (key: string, integer = false) => {
      const input = fields[key];
      const numeric = typeof input === 'number' ? input : typeof input === 'string' && input.trim() ? Number(input) : Number.NaN;
      if (!Number.isFinite(numeric) || (integer && !Number.isSafeInteger(numeric))) {
        notices.push(key + '：使用默认值 0');
        return 0;
      }
      if (typeof input === 'string') notices.push(key + '：字符串转数字');
      return numeric;
    };
    function textValue() {
      const value = fields.name;
      if (typeof value === 'string') return value;
      if (typeof value === 'number' || typeof value === 'boolean') {
        notices.push('name：转换为字符串');
        return String(value);
      }
      notices.push('name：使用默认空字符串');
      return '';
    }
    const value = fields.vip;
    const flag = typeof value === 'boolean' ? value : ['true', '1'].includes(String(value).trim().toLowerCase());
    if (typeof value !== 'boolean') notices.push('vip：转换为布尔值，未知值使用 false');
    const timestamp = fields.createdAt;
    const date = typeof timestamp === 'number' ? new Date(timestamp * 1000)
      : typeof timestamp === 'string' ? new Date(timestamp.replace(' ', 'T')) : new Date(Number.NaN);
    if (Number.isNaN(+date)) notices.push('createdAt：使用 Unix 纪元');
    else if (typeof timestamp === 'string') notices.push('createdAt：字符串转日期');
    const urlValue = (key: string, fallback: string | null) => {
      const item = fields[key];
      if (typeof item === 'string' && /^https?:\/\/[^\s/?#@]+(?:[/?#][^\s]*)?$/.test(item)) return item;
      if (item != null || fallback) notices.push(key + '：无效地址，使用默认值');
      return fallback;
    };
    const normalized = {
      id: numberValue('id', true), name: textValue(), vip: flag, score: numberValue('score'),
      createdAt: (Number.isNaN(+date) ? new Date(0) : date).toISOString(),
      homepage: urlValue('homepage', 'about:blank'), avatarURL: urlValue('avatarURL', null),
    };
    show(JSON.stringify(normalized, null, 2) + (notices.length ? '\n\n转换记录\n' + notices.join('\n') : ''));
  } catch (reason) {
    error.value = describe(reason);
    output.value = '';
  }
}

const snowflakeEpoch = 1_662_278_876_498;
const snowflakeCount = 1_000_000;
const snowflakeRunning = ref(false);
const progress = ref(0);
let previousTime = 0;
let sequence = 0;
let tick: ReturnType<typeof setTimeout> | undefined;
function stopSnowflake() {
  clearTimeout(tick);
  snowflakeRunning.value = false;
}
function startSnowflake() {
  if (snowflakeRunning.value) return;
  if (typeof BigInt !== 'function') {
    error.value = '当前宿主不支持精确的 64 位整数运算。';
    return;
  }
  let last = '';
  const started = Date.now();
  const worker = BigInt(4 * 2 ** 17 + 30 * 2 ** 12);
  const factor = BigInt(2 ** 22);
  progress.value = 0;
  snowflakeRunning.value = true;
  show('生成中…');

  function next() {
    if (!snowflakeRunning.value || disposed) return;
    const end = Math.min(snowflakeCount, progress.value + 4000);
    let count = progress.value;
    for (; count < end; ++count) {
      const now = Date.now();
      if (now < previousTime) {
        stopSnowflake();
        error.value = '系统时钟回退，已停止生成以免出现重复 ID。';
        return;
      }
      if (now === previousTime && sequence >= 4095) break;
      sequence = now === previousTime ? sequence + 1 : 0;
      previousTime = now;
      last = String(BigInt(now - snowflakeEpoch) * factor + worker + BigInt(sequence));
    }
    progress.value = count;
    if (count < snowflakeCount) {
      tick = setTimeout(next, 0);
      return;
    }
    stopSnowflake();
    show('生成 ' + snowflakeCount + ' 个 ID\n耗时：' + ((Date.now() - started) / 1000).toFixed(3) + ' s\n最后一个 ID：' + last);
  }
  tick = setTimeout(next, 0);
}

const photos = ref<string[]>([]);
function choosePhoto(source: 'camera' | 'album') {
  const request = ++revision;
  error.value = '';
  uni.chooseImage({
    count: source === 'camera' ? 1 : 6,
    sizeType: ['original', 'compressed'],
    sourceType: [source],
    success(result) {
      if (!active(request)) return;
      const selected = Array.isArray(result.tempFilePaths) ? result.tempFilePaths : [result.tempFilePaths];
      photos.value = Array.from(new Set([...selected, ...photos.value])).slice(0, 12);
    },
    fail(reason) {
      if (active(request) && !/cancel/i.test(describe(reason))) error.value = describe(reason);
    },
  });
}
function viewPhoto(current: string) {
  uni.previewImage({ urls: photos.value, current });
}

const address = ref('https://www.apple.com/');
const urlSupported = computed(() => /^https?:\/\/[^\s/?#@]+(?:[/?#][^\s]*)?$/.test(address.value.trim()));
function openAddress() {
  if (!urlSupported.value) {
    error.value = '请输入完整的 HTTP 或 HTTPS 地址。';
    return;
  }
  // #ifdef H5
  const link = document.createElement('a');
  link.href = address.value.trim();
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
  show('已交给浏览器打开');
  // #endif
  // #ifdef APP-PLUS
  plus.runtime.openURL(address.value.trim(), reason => {
    if (!disposed) error.value = describe(reason);
  });
  // #endif
  // #ifdef MP
  error.value = '小程序访问外部网站需要配置业务域名，可复制链接后打开。';
  // #endif
}

watch(() => props.id, () => {
  ++revision;
  stopSnowflake();
  show('');
});
onUnmounted(() => {
  disposed = true;
  stopSnowflake();
});
</script>

<template>
  <view class="lab">
    <template v-if="id === 'JobsStringCompressionDemoVC'">
      <view class="lab-row">
        <button :class="{ secondary: unpack }" @tap="unpack = false; error = ''">字符串压缩</button>
        <button :class="{ secondary: !unpack }" @tap="unpack = true; error = ''">字符串解压</button>
      </view>
      <view class="lab-card tool-fields">
        <text class="lab-caption">{{ unpack ? '压缩后字符串' : '原始字符串' }}</text>
        <textarea v-if="unpack" v-model="decodeInput" :maxlength="2000000" auto-height />
        <textarea v-else v-model="plain" :maxlength="2000000" auto-height />
        <button @tap="archive">{{ unpack ? '开始解压' : '开始压缩' }}</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline">{{ unpack ? '原始字符串' : '压缩后字符串' }}</text>
        <text class="lab-output" selectable>{{ (unpack ? decoded : packed) || '（空）' }}</text>
      </view>
    </template>

    <template v-else-if="id === 'JobsClipboardCueDemoVC'">
      <view class="lab-card tool-fields">
        <text class="lab-caption">复制示例</text>
        <text selectable>{{ sampleText }}</text>
        <button @tap="copy(sampleText)" @longpress="copy(sampleText)">复制示例</button>
      </view>
      <view class="lab-card tool-fields">
        <text class="lab-caption">粘贴内容</text>
        <textarea v-model="clipboard" placeholder="长按粘贴，或点击下方读取剪贴板" auto-height />
        <button class="secondary" @tap="paste">读取剪贴板</button>
      </view>
    </template>

    <template v-else-if="id === 'JobsRandomNumberDemoVC'">
      <button @tap="numbers = ranges.map(roll)">重新生成随机数</button>
      <button v-for="(range, index) in ranges" :key="range[0]" class="secondary random-row"
        :aria-label="range[0] + '，重新生成该随机数'" @tap="numbers[index] = roll(range)">
        <view class="random-label">
          <text>{{ range[0] }}</text>
          <text class="lab-caption">{{ range[1] }} ≤ n {{ range[3] ? '≤' : '<' }} {{ range[2] }}</text>
        </view>
        <text>{{ numbers[index] }}</text>
      </button>
    </template>

    <template v-else-if="id === 'SafeCodableDemoVC'">
      <view class="lab-card tool-fields">
        <text class="lab-caption">输入 JSON</text>
        <textarea v-model="jsonInput" :maxlength="16000" auto-height />
      </view>
      <view class="lab-row">
        <button @tap="decodeJSON(dirty)">脏数据</button>
        <button class="secondary" @tap="decodeJSON(clean)">规范数据</button>
        <button class="secondary" @tap="decodeJSON()">解码当前输入</button>
      </view>
    </template>

    <template v-else-if="id === 'SnowflakeDemoVC'">
      <view class="lab-card">
        <text class="lab-headline">雪花算法</text>
        <text class="lab-caption">当前进程内生成 {{ snowflakeCount }} 个精确 ID。</text>
        <progress v-if="snowflakeRunning" :percent="progress * 100 / snowflakeCount" />
        <text v-if="snowflakeRunning" class="lab-output">{{ progress }} / {{ snowflakeCount }}</text>
      </view>
      <view class="lab-row">
        <button :disabled="snowflakeRunning" @tap="startSnowflake">开始生成</button>
        <button v-if="snowflakeRunning" class="danger" @tap="stopSnowflake(); show('已取消 · 已生成 ' + progress + ' 个')">取消</button>
      </view>
    </template>

    <template v-else-if="id === 'PhotoAlbumDemoVC'">
      <view class="lab-row">
        <button @tap="choosePhoto('camera')">拍照</button>
        <button class="secondary" @tap="choosePhoto('album')">从相册选择</button>
        <button class="secondary" :disabled="!photos.length" @tap="photos = []">清空列表</button>
      </view>
      <view class="lab-card">
        <text class="lab-headline">照片预览</text>
        <text v-if="!photos.length" class="lab-caption">暂无照片，请拍照或从相册选择。</text>
        <view v-else class="photo-grid">
          <image v-for="photo in photos" :key="photo" :src="photo" mode="aspectFill" @tap="viewPhoto(photo)" />
        </view>
      </view>
    </template>

    <template v-else-if="id === 'JobsOpenDemoVC'">
      <view class="lab-card tool-fields">
        <text class="lab-caption">网页链接</text>
        <input v-model="address" placeholder="https://www.apple.com/" @confirm="openAddress" />
      </view>
      <view class="lab-row">
        <button @tap="openAddress">打开链接</button>
        <button class="secondary" :disabled="!urlSupported" @tap="copy(address.trim())">复制链接</button>
      </view>
    </template>

    <view v-if="error || output" class="lab-card">
      <text class="lab-headline">结果</text>
      <text class="lab-output" :class="{ 'lab-error': !!error }" selectable>{{ error || output }}</text>
    </view>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.tool-fields { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.random-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid var(--border, #dadde4); text-align: left; overflow-wrap: anywhere; }
.random-label { flex: 1; min-width: 0; }
.photo-grid { display: flex; flex-wrap: wrap; gap: 7px; }
.photo-grid image { width: 92px; height: 92px; border-radius: 8px; }
</style>
