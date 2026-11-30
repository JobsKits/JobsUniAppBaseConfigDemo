<script setup lang="ts">
import { onMounted, ref } from 'vue';
const props = defineProps<{ id: string }>();
type Row = { id: string; name: string; age: number };

const rows = ref<Row[]>([]);
const name = ref('');
const age = ref('');
const selected = ref('');
const message = ref('');

function read() {
  try {
    const value: unknown = uni.getStorageSync('jobs.uni.db.' + props.id);
    rows.value = Array.isArray(value) ? value : [];
    message.value = `已读取 ${rows.value.length} 条记录`;
    if (!rows.value.some(item => item.id === selected.value)) selected.value = '';
  } catch {
    message.value = '读取失败';
  }
}

function write(next: Row[], feedback: string) {
  try {
    uni.setStorageSync('jobs.uni.db.' + props.id, next);
    rows.value = next;
    message.value = feedback;
  } catch {
    message.value = '写入本地存储失败';
  }
}

function query() {
  read();
}

function change(update: boolean) {
  const newName = name.value.trim();
  const newAge = Number(age.value);
  if (!newName || !String(age.value).trim() || !Number.isInteger(newAge) || newAge < 0 || newAge > 150) {
    message.value = '请输入姓名和 0 到 150 的年龄。';
    return;
  }
  const entry: Row = { id: update ? selected.value : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: newName, age: newAge };
  write(update ? rows.value.map(item => item.id === entry.id ? entry : item) : [...rows.value, entry], update ? `已修改 ${entry.name}` : `已写入 ${entry.name}`);
}

function clearForm() {
  selected.value = '';
  name.value = '';
  age.value = '';
}

function remove(all: boolean) {
  uni.showModal({
    title: all ? '清空记录？' : '删除选中记录？',
    content: '确认后将写回本机存储。',
    success(result) {
      if (!result.confirm) return;
      write(all ? [] : rows.value.filter(item => item.id !== selected.value), all ? '已清空' : '已删除');
      clearForm();
    },
  });
}

function select(item: Row) {
  selected.value = item.id;
  name.value = item.name;
  age.value = String(item.age);
}
onMounted(read);
</script>

<template>
  <view class="lab">
    <input v-model="name" placeholder="输入姓名" />
    <input v-model="age" type="number" placeholder="输入年龄" />
    <view class="lab-row">
      <button @tap="change(false)">新增</button>
      <button class="secondary" :disabled="!selected" @tap="change(true)">修改选中项</button>
    </view>
    <view class="lab-row">
      <button class="danger" :disabled="!selected" @tap="remove(false)">删除选中项</button>
      <button class="secondary" @tap="query">查询全部</button>
      <button class="secondary" @tap="clearForm">清空输入</button>
    </view>
    <button v-if="id === 'WCDBDemoVC'" class="danger" :disabled="!rows.length" @tap="remove(true)">清空记录</button>
    <text class="lab-caption">使用此 Demo 独立的 uni-app 本地存储。</text>
    <view class="lab-card">
      <text class="lab-headline">{{ rows.length ? rows.length + ' 条记录' : '暂无数据' }}</text>
      <view v-for="item in rows" :key="item.id" class="record" :class="{ selected: selected === item.id }" @tap="select(item)">
        <text>{{ item.name }} · {{ item.age }}</text>
      </view>
      <text class="lab-caption">{{ message }}</text>
    </view>
  </view>
</template>

<style src="./lab.css"></style>
<style scoped>
.record { padding: 11px; border-bottom: 1px solid var(--border, #dadde4); }
.selected { color: var(--accent, #0069d9); font-weight: 600; }
</style>
