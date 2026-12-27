<script setup lang="ts">
import { scheme, shellStyle } from '@jobs-uni/shell';
import { bt, displayDate } from './business';
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, ref } from 'vue';
import RefreshDirections from './RefreshDirections.vue';

const props = defineProps<{ id: string }>();
const instance = getCurrentInstance();
const value = ref(0);
const menu = ref(false);
const selected = ref('');
const feedback = ref('');
const feedbackValues = ref<number[]>([]);
function report(key: string, ...values: number[]) {
  feedback.value = key;
  feedbackValues.value = values;
}
const feedbackText = computed(() => feedback.value === '已选：%@'
  ? bt(feedback.value, bt(selected.value))
  : bt(feedback.value, ...feedbackValues.value));
const typed = ref('');
const second = ref('');
const reveal = ref(false);
const refreshing = ref(false);
const rows = ref<number[]>([]);
const options = ['选项一', '选项二', '选项三'];
const images = ['https://picsum.photos/id/1039/600/380', 'https://picsum.photos/id/1063/600/380', 'https://picsum.photos/id/1043/600/380'];
const forms = ['UITextFieldDemoVC', 'UITextViewDemoVC', 'KeyboardDemoVC'];
const overlays = ['FSPopoverDemoVC', 'UIAlertDemoVC', 'SwiftEntryKitDemoVC', 'ToastDemoVC', 'JobsContextMenuDemoVC', 'SafetyPresentDemoVC', 'JobsSideDrawerDemoVC'];
const listIDs = ['FoldTableDemoVC', 'EmptyTableViewDemoVC', 'EmptyCollectionViewDemoVC', 'UITableViewCellCornerDemoVC', 'JobsDouyinRefreshDemoVC', 'SkeletonViewDemoVC', 'JobsButtonCoverCellDemoListVC.tableView', 'JobsButtonCoverCellDemoListVC.collectionView'];
const richIDs = ['CoreTextLearningDemoVC', 'RichTextDemoVC', 'JobsTextDemoVC', 'JobsBulletTextDemoVC', 'UILabelScrollingDemoVC', 'JobsLabelBehaviorDemoVC', 'JobsInteractiveLabelDemoVC'];
const carouselIDs = ['JobsMarqueeDemoVC', 'JobsCardStackDemoVC', 'JobsWalletDemoVC', 'PicLoadDemoVC'];
const dateIDs = ['BRPickerDemoVC', 'LunarDemoVC', 'JobsSwiftCalendarDemoVC'];
const mode = computed(() => {
  if (forms.includes(props.id)) return 'field';
  if (overlays.includes(props.id)) return 'overlay';
  if (listIDs.includes(props.id)) return 'list';
  if (richIDs.includes(props.id)) return 'text';
  if (carouselIDs.includes(props.id)) return 'carousel';
  if (dateIDs.includes(props.id)) return 'date';
  if (props.id === 'GestureUnlockDemoVC' || props.id === 'SlideToUnlockDemoVC') return 'gesture';
  if (props.id === 'JobsSwiftExcelDemoVC') return 'table';
  if (props.id === 'TabBarDemoVC') return 'tabs';
  return 'button';
});
const retainedRows = computed(() => props.id === 'FoldTableDemoVC' && !menu.value ? rows.value.slice(0, 1) : rows.value);
const gridRows = computed(() => props.id.includes('Collection') || props.id.endsWith('.collectionView'));
const imageError = ref(false);
const today = new Date();
const pickedDate = ref([today.getFullYear(), today.getMonth() + 1, today.getDate()]
  .map(value => String(value).padStart(2, '0')).join('-'));
const pattern = ref<number[]>([]);
const patternStorage = 'jobs.uni.gesture-demo';
let dragging = false;
let cycle: ReturnType<typeof setTimeout> | undefined;
let rect: { left: number; top: number; width: number; height: number } | undefined;

function choose(option: string) {
  selected.value = option;
  feedback.value = '已选：%@';
  menu.value = false;
}

function alert() {
  uni.showModal({
    confirmText: bt('确定'), cancelText: bt('取消'),
    title: bt(props.id === 'UIAlertDemoVC' ? '系统弹出框' : '确认操作'),
    content: bt('请选择确定或取消。'),
    success: result => { feedback.value = result.confirm ? '已确定' : '已取消'; },
  });
}

function showToast() {
  uni.showToast({ title: bt('操作完成'), icon: 'success', duration: 1400 });
}

function loadRows(extend = false) {
  if (refreshing.value) return;
  refreshing.value = true;
  clearTimeout(cycle);
  cycle = setTimeout(() => {
    const start = extend ? (rows.value[rows.value.length - 1] ?? 0) : 0;
    rows.value = [...(extend ? rows.value : []), ...Array.from({ length: 8 }, (_, index) => start + index + 1)];
    refreshing.value = false;
  }, 350);
}

function longRow(row: number) {
  uni.showActionSheet({ itemList: [bt('选择该行'), bt('删除该行')], success: result => {
    if (result.tapIndex === 0) {
      report('已选第 %d 行', row);
      return;
    }
    rows.value = rows.value.filter(item => item !== row);
  } });
}

function selectDate(event: unknown) {
  pickedDate.value = (event as { detail: { value: string } }).detail.value;
}

function carouselChange(event: unknown) {
  value.value = (event as { detail: { current: number } }).detail.current;
  imageError.value = false;
}

function acquireGrid() {
  if (!instance?.proxy) return;
  uni.createSelectorQuery().in(instance.proxy).select('.gesture-grid').boundingClientRect(result => {
    if (!result || Array.isArray(result)) return;
    const { left, top, width, height } = result;
    if (left === undefined || top === undefined || !width || !height) return;
    rect = { left, top, width, height };
  }).exec();
}

function visitDot(index: number) {
  if (!pattern.value.includes(index)) pattern.value = [...pattern.value, index];
}

function motion(event: unknown) {
  const point = (event as { touches?: ArrayLike<{ clientX?: number; clientY?: number; pageX: number; pageY: number }> }).touches?.[0];
  if (!point || !rect) return;
  dragging = true;
  const x = (point.clientX ?? point.pageX) - rect.left;
  const y = (point.clientY ?? point.pageY) - rect.top;
  const col = Math.floor(x / rect.width * 3);
  const row = Math.floor(y / rect.height * 3);
  if (col >= 0 && col < 3 && row >= 0 && row < 3) visitDot(row * 3 + col + 1);
}

function finishGesture() {
  if (!dragging) return;
  dragging = false;
  verifyPattern();
}

function verifyPattern() {
  if (pattern.value.length < 4) {
    feedback.value = '至少选择四个点。';
    return;
  }
  const current = pattern.value.join('-');
  const saved = uni.getStorageSync(patternStorage);
  if (!saved) {
    uni.setStorageSync(patternStorage, current);
    feedback.value = '已保存演示手势。';
  } else {
    feedback.value = saved === current ? '手势已解锁。' : '手势不匹配。';
  }
  pattern.value = [];
}

function slide(event: unknown) {
  value.value = (event as { detail: { value: number } }).detail.value;
  if (value.value >= 90) feedback.value = '已解锁';
  else value.value = 0;
}

function dismissKeyboard() {
  uni.hideKeyboard();
}

function resetPattern() {
  uni.removeStorageSync(patternStorage);
  pattern.value = [];
  feedback.value = '已清除演示图案';
}

onMounted(() => {
  if (props.id === 'FoldTableDemoVC' || props.id === 'UITableViewCellCornerDemoVC' || props.id.startsWith('JobsButtonCoverCellDemoListVC.')) loadRows();
  if (mode.value === 'gesture') void nextTick(acquireGrid);
});
onUnmounted(() => clearTimeout(cycle));
</script>

<template>
  <view class="lab">
    <template v-if="mode === 'field'">
      <text class="lab-headline">{{ bt(id === 'UITextViewDemoVC' ? '多行文本输入' : '普通输入与密码') }}</text>
      <textarea v-if="id === 'UITextViewDemoVC'" v-model="typed" maxlength="160" :placeholder="bt('输入多行文本')" auto-height />
      <input v-else v-model="typed" :placeholder="bt('输入文本')" confirm-type="next" />
      <template v-if="id !== 'UITextViewDemoVC'">
        <input v-model="second" :password="!reveal" :placeholder="bt('输入密码')" confirm-type="done" />
        <button class="secondary" @tap="reveal = !reveal">{{ bt(reveal ? '隐藏密码' : '显示密码') }}</button>
      </template>
      <text class="lab-caption">{{ bt('输入 %d 个字符', typed.length) }}</text>
      <view class="lab-row">
        <button @tap="dismissKeyboard">{{ bt('收起键盘') }}</button>
        <button class="secondary" @tap="typed = ''; second = ''">{{ bt('清空') }}</button>
      </view>
    </template>
    <template v-else-if="mode === 'overlay'">
      <view v-if="id === 'FSPopoverDemoVC' || id === 'JobsContextMenuDemoVC'" class="dropdown">
        <button @tap="menu = !menu" @longpress="menu = true">{{ bt(selected || '展开选择') }} ▾</button>
        <view v-if="menu" class="lab-card dropdown-panel">
          <button v-for="option in options" :key="option" class="secondary" @tap="choose(option)">{{ bt(option) }}</button>
        </view>
      </view>
      <template v-else-if="id === 'JobsSideDrawerDemoVC'">
        <button @tap="menu = !menu">{{ bt(menu ? '关闭抽屉' : '打开抽屉') }}</button>
        <view class="drawer-preview">
          <view class="drawer-host" :class="{ shifted: menu }">{{ bt('内容区') }}</view>
          <view class="drawer-side" :class="{ shown: menu }" @tap="menu = false">{{ bt('侧栏 · 点击收起') }}</view>
        </view>
      </template>
      <button v-else-if="id === 'ToastDemoVC'" @tap="showToast">{{ bt('显示提示') }}</button>
      <button v-else @tap="alert">{{ bt(id === 'UIAlertDemoVC' ? '弹出确定／取消' : '显示演示弹层') }}</button>
    </template>
    <RefreshDirections v-else-if="id === 'JobsSwiftRefresherDemoVC'" />
    <template v-else-if="mode === 'list'">
      <view class="lab-row">
        <button id="jobs-uni-reload" :disabled="refreshing" @tap="loadRows(false)">{{ bt(refreshing ? '加载中' : '重新加载') }}</button>
        <button class="secondary" :disabled="refreshing || !rows.length" @tap="loadRows(true)">{{ bt('加载更多') }}</button>
        <button v-if="id === 'FoldTableDemoVC'" class="secondary" @tap="menu = !menu">{{ bt(menu ? '收起' : '展开') }}</button>
        <button v-else class="secondary" :disabled="refreshing || !rows.length" @tap="rows = []">{{ bt('清空') }}</button>
      </view>
      <scroll-view scroll-y refresher-enabled :refresher-background="shellStyle['--bg']"
        :refresher-default-style="scheme === 'dark' ? 'white' : 'black'" :refresher-triggered="refreshing" class="list" @refresherrefresh="loadRows(false)">
        <view v-if="!rows.length" class="lab-card empty">{{ bt(refreshing ? '正在刷新…' : '暂无数据') }}</view>
        <view v-else class="rows" :class="{ grid: gridRows }">
          <view v-for="row in retainedRows" :key="row" class="lab-card" @tap="report('已进入第 %d 行', row)" @longpress="longRow(row)">{{ bt('第 %d 行', row) }}</view>
        </view>
      </scroll-view>
    </template>
    <template v-else-if="mode === 'date'">
      <text class="lab-headline">{{ bt('选择日期') }}</text>
      <picker mode="date" :value="pickedDate" @change="selectDate">
        <view class="lab-card">{{ displayDate(pickedDate) }} ▾</view>
      </picker>
      <text class="lab-caption">{{ bt('当前选中') }} {{ displayDate(pickedDate) }}</text>
    </template>
    <template v-else-if="mode === 'text'">
      <view class="lab-row"><button class="secondary" @tap="menu = !menu">{{ bt(menu ? '关闭强调' : '强调文字') }}</button></view>
      <textarea v-model="typed" :placeholder="bt('编辑后实时预览')" auto-height />
      <view class="lab-card lab-output" :class="{ emphasis: menu }" @tap="feedback = '文字预览已点按'">
        <text>{{ typed || bt('文字预览 · UniApp Demo') }}</text>
      </view>
    </template>
    <template v-else-if="mode === 'carousel'">
      <swiper :current="value" circular indicator-dots :indicator-color="shellStyle['--control-track']" :indicator-active-color="shellStyle['--accent']"
        :autoplay="id === 'JobsMarqueeDemoVC'" class="cards" @change="carouselChange">
        <swiper-item v-for="(image, index) in images" :key="image">
          <view class="lab-card slide">
            <image v-if="id === 'PicLoadDemoVC' && !imageError" :src="image" mode="aspectFill" class="slide-image" @error="imageError = true" />
            <text v-else>{{ imageError ? bt('图片加载失败') : bt('卡片 %d', index + 1) }}</text>
          </view>
        </swiper-item>
      </swiper>
      <text class="lab-caption">{{ bt('滑动选择 · 当前 %d', value + 1) }}</text>
      <view class="lab-row">
        <button class="secondary" @tap="value = (value + 2) % 3">{{ bt('上一项') }}</button>
        <button @tap="value = (value + 1) % 3">{{ bt('下一项') }}</button>
      </view>
    </template>
    <template v-else-if="mode === 'gesture'">
      <template v-if="id === 'SlideToUnlockDemoVC'">
        <view class="lab-card">
          <slider :value="value" :disabled="feedback === '已解锁'"
            :active-color="shellStyle['--accent']" :background-color="shellStyle['--control-track']" :block-color="shellStyle['--accent']" @change="slide" />
        </view>
        <button class="secondary" @tap="value = 0; feedback = ''">{{ bt('重置') }}</button>
      </template>
      <template v-else>
        <view class="lab-card gesture-grid" @touchstart="acquireGrid" @touchmove.stop.prevent="motion" @touchend="finishGesture">
          <view v-for="index in 9" :key="index" class="dot-cell" @tap="visitDot(index)">
            <text class="dot" :class="{ active: pattern.includes(index) }">{{ index }}</text>
          </view>
        </view>
        <text class="lab-caption">{{ bt('滑动连点或逐点点击，首次输入保存本地演示图案。') }}</text>
        <view class="lab-row">
          <button @tap="verifyPattern">{{ bt('确认图案') }}</button>
          <button class="secondary" @tap="pattern = []; feedback = ''">{{ bt('清空输入') }}</button>
          <button class="danger" @tap="resetPattern">{{ bt('重置图案') }}</button>
        </view>
      </template>
    </template>
    <template v-else-if="mode === 'table'">
      <text class="lab-caption">{{ bt('横向滚动查看列，首列固定。点按单元格查看坐标。') }}</text>
      <scroll-view scroll-x class="table-viewport">
        <view v-for="row in 8" :key="row" class="table-row" :class="{ 'table-header': row === 1 }">
          <text class="table-cell sticky">{{ row === 1 ? bt('项目') : bt('记录 %d', row - 1) }}</text>
          <text v-for="col in 8" :key="col" class="table-cell" @tap="report('第 %d 行 / 第 %d 列', row, col + 1)">
            {{ row === 1 ? bt('字段 %d', col) : row * 100 + col }}
          </text>
        </view>
      </scroll-view>
    </template>
    <template v-else-if="mode === 'tabs'">
      <view class="lab-card tab-preview">{{ bt(['Demo', '消息', '我的'][value]) }}</view>
      <view class="lab-row"><button v-for="(tab, index) in ['Demo', '消息', '我的']" :key="tab" :class="{ secondary: value !== index }" @tap="value = index">{{ bt(tab) }}</button></view>
    </template>
    <template v-else>
      <view class="lab-card dial">{{ value }}</view>
      <view class="lab-row">
        <button class="secondary" :disabled="value <= 0" @tap="value--">−</button>
        <button @tap="value++; report('已点按 %d 次', value)" @longpress="feedback = '已长按'">＋</button>
        <button class="secondary" @tap="value = 0; feedback = '已重置'">{{ bt('重置') }}</button>
      </view>
    </template>
    <text v-if="feedback" class="lab-caption" role="status">{{ feedbackText }}</text>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.dropdown { position: relative; align-self: flex-start; }
.dropdown-panel { position: absolute; top: 100%; left: 0; z-index: 10; min-width: 140px; display: flex; flex-direction: column; gap: 3px; }
.drawer-preview { height: 205px; position: relative; overflow: hidden; border: 1px solid var(--border, #dadde4); border-radius: 10px; }
.drawer-host, .drawer-side { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: var(--surface, #f1f2f7); transition: transform .2s ease; }
.drawer-host.shifted { transform: translateX(50%); }
.drawer-side { width: 50%; transform: translateX(-100%); background: var(--accent, #0069d9); color: var(--accent-text, #fff); }
.drawer-side.shown { transform: translateX(0); }
.list { height: 420px; min-height: 200px; }
.rows { display: flex; flex-direction: column; gap: 8px; }
.rows.grid { flex-direction: row; flex-wrap: wrap; }
.rows.grid .lab-card { width: calc(50% - 5px); box-sizing: border-box; }
.empty, .tab-preview { text-align: center; padding: 35px 12px; }
.emphasis { color: var(--accent, #0069d9); font-size: 20px; font-weight: 700; }
.cards { height: 215px; }
.slide { height: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-size: 19px; overflow: hidden; }
.slide-image { width: 100%; height: 100%; }
.dial { text-align: center; font-size: 44px; font-variant-numeric: tabular-nums; }
.gesture-grid { box-sizing: border-box; display: grid; grid-template-columns: repeat(3, 1fr); width: 260px; height: 260px; max-width: 100%; align-self: center; padding: 0; touch-action: none; }
.dot-cell { display: flex; align-items: center; justify-content: center; }
.dot { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 25px; border: 2px solid var(--control-track, #dadde4); }
.dot.active { border-color: var(--accent, #0069d9); background: var(--accent, #0069d9); color: var(--accent-text, #fff); }
.table-viewport { width: 100%; border: 1px solid var(--border, #dadde4); }
.table-row { display: flex; width: 760px; }
.table-cell { display: inline-block; padding: 8px; width: 84px; box-sizing: border-box; background: var(--bg, #fff); border-right: 1px solid var(--border, #dadde4); border-bottom: 1px solid var(--border, #dadde4); }
.table-header .table-cell, .sticky { background: var(--surface, #f1f2f7); font-weight: 650; }
.sticky { position: sticky; left: 0; z-index: 2; }
</style>
