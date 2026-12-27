<script setup lang="ts">
import { bt } from './business';
import { computed, onUnmounted, ref } from 'vue';
import { locale } from '@jobs-uni/shell';
import codes from '../../callingCodes.json';
import regionCodes from './region-codes.json';
import {
  captchaOptions, createCaptcha, identityChecksum, normalizeIdentity,
  type CaptchaOption,
} from '@jobs-uni/validation';

defineProps<{ id: string }>();

const identity = ref('');
const identityResult = ref('');
const identityInvalid = ref(false);

function fillExample() {
  const body = '11010120000101001';
  identity.value = body + identityChecksum(body);
  identityResult.value = '';
}

function checkIdentity() {
  try {
    identityResult.value = normalizeIdentity(identity.value);
    identityInvalid.value = false;
  } catch (error) {
    identityResult.value = error instanceof Error ? error.message : String(error);
    identityInvalid.value = true;
  }
}

const countrySearch = ref('');
const countryOpen = ref(false);
const selectedCountry = ref('');
const regionIds: Record<string, string> = regionCodes;
const regionNames = computed(() => {
  const language = locale.value;
  if (language === 'zh-Hans' || language === 'en') return;
  // 部分宿主只提供英语和简体中文区号表，缺少 Intl 时保留原始区号与名称。
  try {
    const runtime = Intl as typeof Intl & {
      DisplayNames: new (language: string, options: { type: 'region'; fallback: 'none' }) => {
        of(code: string): string | undefined;
      };
    };
    return new runtime.DisplayNames(language, { type: 'region', fallback: 'none' });
  } catch {
    return undefined;
  }
});

function countryLabel(entry: string) {
  const divider = entry.indexOf(' +');
  const name = entry.slice(0, divider);
  const code = regionIds[name];
  if (!code || !regionNames.value) return entry;
  return (regionNames.value.of(code) ?? name) + entry.slice(divider);
}

const countryGroups = computed(() => {
  const normalized = (text: string) => text.toLowerCase().replace(/[\s+\-]/g, '');
  const keyword = normalized(countrySearch.value);
  const groups = Object.entries(locale.value === 'zh-Hans' ? codes.zh : codes.en);
  return groups.map(([initial, entries]) => ({
    initial,
    entries: entries.filter(entry => !keyword || normalized(countryLabel(entry)).includes(keyword)
      || normalized(entry).includes(keyword)),
  })).filter(group => group.entries.length);
});

function chooseCountry(entry: string) {
  selectedCountry.value = entry;
  countryOpen.value = false;
  countrySearch.value = '';
}

function optionTitle(option: CaptchaOption) {
  return option.groups.map(group => bt(group.name)).join(' + ');
}

const optionSections = [
  '单个演示', '两两混合', '三三混合', '四四混合', '全部混合',
].map((title, index) => ({
  title,
  options: captchaOptions.filter(option => option.groups.length === index + 1),
}));
const selectedOption = ref(captchaOptions[captchaOptions.length - 1]);
const minimumLength = computed(() => Math.max(4, selectedOption.value.groups.length));
const captchaLength = ref(minimumLength.value);
const captcha = ref(createCaptcha(selectedOption.value, captchaLength.value));
const captchaInput = ref('');
const captchaResult = ref('等待输入校验');

function redrawCaptcha(status = '已刷新') {
  captcha.value = createCaptcha(selectedOption.value, captchaLength.value);
  captchaInput.value = '';
  captchaResult.value = status;
}

function chooseOption(option: CaptchaOption) {
  selectedOption.value = option;
  captchaLength.value = Math.max(captchaLength.value, minimumLength.value);
  redrawCaptcha('等待输入校验');
}

function changeLength(offset: number) {
  captchaLength.value = Math.max(minimumLength.value, Math.min(8, captchaLength.value + offset));
  redrawCaptcha('等待输入校验');
}

const actions = [
  { id: 'serial', title: '串行依赖' },
  { id: 'parallel', title: '并发聚合' },
  { id: 'fallback', title: '失败回退' },
  { id: 'partial', title: '部分成功' },
  { id: 'race', title: '竞争与超时' },
] as const;
type PromiseAction = typeof actions[number];
const running = ref('');
const logs = ref<string[]>([]);
const timeoutHandles = new Set<ReturnType<typeof setTimeout>>();
let generation = 0;

onUnmounted(() => {
  for (const handle of timeoutHandles) clearTimeout(handle);
  timeoutHandles.clear();
});

function log(message: string) {
  logs.value = [...logs.value, message];
}

function fixture(name: string, delay: number, fails = false) {
  const operation = generation;
  name = bt(name);
  log(`${bt('开始')} ${name}`);
  return new Promise<string>((resolve, reject) => {
    const handle = setTimeout(() => {
      timeoutHandles.delete(handle);
      if (operation === generation) log(`${bt(fails ? '失败' : '完成')} ${name}`);
      if (fails) {
        reject(new Error(name));
      } else {
        resolve(name);
      }
    }, delay);
    timeoutHandles.add(handle);
  });
}

async function run(action: PromiseAction) {
  if (running.value) return;
  generation += 1;
  logs.value = [];
  running.value = action.title;
  try {
    switch (action.id) {
      case 'serial': {
        const profile = await fixture('用户资料 #42', 270);
        const list = await fixture(`${profile} → ${bt('订单列表')}`, 330);
        log(`${bt('串行结果')} ${list}`);
        break;
      }
      case 'parallel': {
        const result = await Promise.all([fixture('推荐', 440), fixture('活动', 240), fixture('收件箱', 330)]);
        log(`${bt('聚合')} ${result.join(' · ')}`);
        break;
      }
      case 'fallback': {
        const result = await fixture('主服务', 330, true).catch(() => fixture('本地缓存', 180));
        log(`${bt('显示')} ${result}`);
        break;
      }
      case 'partial': {
        const results = await Promise.allSettled([
          fixture('推荐', 300), fixture('通知', 360, true), fixture('活动', 240),
        ]);
        const passed = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
        log(`${bt('保留')} ${passed.join(' · ')}`);
        break;
      }
      case 'race': {
        const result = await Promise.race([fixture('慢服务', 900), fixture('超时兜底', 300)]);
        log(`${bt('先完成')} ${result}`);
        break;
      }
    }
  } finally {
    running.value = '';
  }
}

function clearPromiseLogs() {
  generation += 1;
  logs.value = [];
}
</script>

<template>
  <view class="lab utility-lab">
    <template v-if="id === 'CNIDDemoVC'">
      <view class="lab-card stack">
        <text class="lab-headline">{{ bt('中国大陆公民身份证号码校验') }}</text>
        <input v-model="identity" :placeholder="bt('请输入 15 位或 18 位身份证号码')" maxlength="22" />
        <view class="lab-row">
          <button class="secondary" @tap="fillExample">{{ bt('自动填入示例') }}</button>
          <button @tap="checkIdentity">{{ bt('开始校验') }}</button>
        </view>
        <text class="lab-caption">{{ bt('号码仅在当前页面校验，检查格式、出生日期及校验位。') }}</text>
        <text v-if="identityResult" class="lab-output" :class="{ 'lab-error': identityInvalid }">{{ identityInvalid ? bt(identityResult) : bt('格式校验通过') + '\n' + bt('标准号码') + ' ' + identityResult }}</text>
      </view>
    </template>
    <template v-else-if="id === 'JobsSwiftCountryCodeCtrlDemoVC'">
      <view class="lab-card stack">
        <button class="secondary" @tap="countryOpen = !countryOpen">
          {{ selectedCountry ? countryLabel(selectedCountry) : bt('选择国家／地区区号') }}
        </button>
        <input v-if="countryOpen" v-model="countrySearch" :placeholder="bt('搜索国家／地区或区号')" />
      </view>
      <scroll-view v-if="countryOpen" class="country-list" scroll-y>
        <text v-if="!countryGroups.length" class="lab-caption">{{ bt('无匹配区号') }}</text>
        <view v-for="group in countryGroups" :key="group.initial" class="country-section">
          <text class="lab-caption">{{ group.initial || (bt('常用')) }}</text>
          <button v-for="entry in group.entries" :key="entry" class="secondary" @tap="chooseCountry(entry)">{{ countryLabel(entry) }}</button>
        </view>
      </scroll-view>
    </template>
    <template v-else-if="id === 'JobsSwiftGraphicCaptchaDemoVC'">
      <view class="lab-card stack">
        <view class="captcha" :aria-label="bt('图形验证码')">
          <text v-for="(glyph, index) in captcha" :key="index" class="glyph">{{ glyph }}</text>
          <view v-for="index in 7" :key="index" class="captcha-line" :style="{ top: `${index * 8}px` }" />
        </view>
        <view class="lab-row">
          <text>{{ bt('长度') }} {{ captchaLength }}</text>
          <button class="secondary" :disabled="captchaLength <= minimumLength" @tap="changeLength(-1)">−</button>
          <button class="secondary" :disabled="captchaLength >= 8" @tap="changeLength(1)">+</button>
        </view>
        <input v-model="captchaInput" maxlength="8" :placeholder="bt('输入图形验证码')" />
        <view class="lab-row">
          <button class="secondary" @tap="redrawCaptcha()">{{ bt('刷新') }}</button>
          <button @tap="captchaResult = captcha === captchaInput ? '校验通过' : '校验失败'">{{ bt('校验') }}</button>
        </view>
        <text class="lab-caption" role="status">{{ bt(captchaResult) }}</text>
      </view>
      <view v-for="section in optionSections" :key="section.title" class="lab-card stack">
        <text class="lab-headline">{{ bt(section.title) }}</text>
        <button v-for="option in section.options" :key="option.mask" :class="{ secondary: selectedOption.mask !== option.mask }" @tap="chooseOption(option)">
          {{ optionTitle(option) }}
        </button>
      </view>
    </template>
    <template v-else>
      <view class="lab-card stack">
        <text class="lab-headline">{{ bt(running || '空闲') }}</text>
        <button v-for="action in actions" :key="action.id" :disabled="Boolean(running)" @tap="run(action)">{{ bt(action.title) }}</button>
        <button class="secondary" :disabled="Boolean(running) || !logs.length" @tap="clearPromiseLogs">{{ bt('清空日志') }}</button>
      </view>
      <view class="lab-card stack" aria-live="polite">
        <text class="lab-headline">{{ bt('运行日志') }}</text>
        <text v-for="(line, index) in logs" :key="index" class="lab-output">{{ line }}</text>
        <text v-if="!logs.length" class="lab-caption">{{ bt('选择一条异步执行路径。') }}</text>
      </view>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.stack { display: flex; flex-direction: column; gap: 9px; }
.country-list { height: min(52vh, 560px); }
.country-section { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
.country-section button { text-align: left; }
.captcha {
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  min-height: 65px;
  border-radius: 9px;
  background: var(--bg, #fff);
}
.glyph { color: var(--accent); font-size: 24px; font-weight: 700; transform: rotate(-14deg); }
.glyph:nth-child(even) { color: var(--text); transform: rotate(11deg); }
.captcha-line { position: absolute; left: 10%; width: 80%; height: 1px; background: var(--muted); opacity: .22; transform: rotate(-8deg); pointer-events: none; }
.captcha-line:nth-child(even) { transform: rotate(6deg); }
</style>
