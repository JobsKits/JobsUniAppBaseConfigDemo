<script setup lang="ts">
import { legacyStorageDemoIds } from '@jobs-uni/catalog';
import { tr } from '@jobs-uni/shell';
import { onMounted, ref } from 'vue';
import { createAppSQLiteDatabase } from './AppSQLiteDatabase';
import type { DatabaseBackend, DatabaseRecord } from './DatabaseTypes';
import { createIndexedDatabase } from './IndexedDatabase';
import { createUniStorageDatabase } from '../../UniStorageDatabase';

const props = defineProps<{ id: string }>();

const storageMode = props.id === 'UniStorageDemo';
const indexedMode = props.id === 'UniIndexedDBDemo';
const description = storageMode
  ? '使用 uni Storage 的键值接口保存记录。H5、App 和小程序各自保存本机数据。'
  : indexedMode
    ? '使用浏览器的 IndexedDB 对象仓和读写事务，年龄筛选走索引。'
    : '使用 uni-app 的 plus.sqlite 操作本地表，年龄筛选执行 SQL 查询。';
const unavailable = indexedMode
  ? '请在支持 IndexedDB 的 H5 浏览器中运行此 Demo。'
  : '请在启用了 SQLite 模块的 uni-app iOS 或 Android App 中运行此 Demo。';

function resolveDatabase(): DatabaseBackend | undefined {
  if (storageMode) {
    return createUniStorageDatabase({
      getStorageSync: key => uni.getStorageSync(key),
      setStorageSync: (key, value) => uni.setStorageSync(key, value),
    }, legacyStorageDemoIds);
  }
  // #ifdef H5
  if (indexedMode && typeof indexedDB !== 'undefined' && typeof IDBKeyRange !== 'undefined') {
    return createIndexedDatabase(indexedDB, IDBKeyRange);
  }
  // #endif
  // #ifdef APP-PLUS
  if (!indexedMode && typeof plus !== 'undefined' && plus.sqlite) {
    return createAppSQLiteDatabase(plus.sqlite);
  }
  // #endif
  return undefined;
}

const database = resolveDatabase();
const rows = ref<DatabaseRecord[]>([]);
const name = ref('');
const age = ref('');
const minimum = ref('');
const activeMinimum = ref<number>();
const selected = ref('');
const message = ref('');
const busy = ref(false);

function parseAge(value: string) {
  const input = String(value).trim();
  const number = Number(input);
  return /^\d{1,3}$/.test(input) && number <= 150 ? number : undefined;
}

async function run(operation: string, work: (backend: DatabaseBackend) => Promise<void>) {
  if (!database || busy.value) return;
  busy.value = true;
  try {
    await work(database);
  } catch (error) {
    const detail = error instanceof Error ? error.message : '';
    message.value = operation + '失败。' + detail;
  } finally {
    busy.value = false;
  }
}

async function showResults(backend: DatabaseBackend, threshold?: number) {
  rows.value = await backend.list(threshold);
  activeMinimum.value = threshold;
  if (!rows.value.some(row => row.id === selected.value)) selected.value = '';
}

function query(filtered = false) {
  const threshold = filtered ? parseAge(minimum.value) : undefined;
  if (filtered && threshold === undefined) {
    message.value = '请输入 0 到 150 之间的年龄下限。';
    return;
  }
  return run('查询', async backend => {
    await showResults(backend, threshold);
    message.value = '查到 ' + rows.value.length + ' 条记录';
  });
}

async function refreshAfterWrite(backend: DatabaseBackend, feedback: string) {
  try {
    await showResults(backend, activeMinimum.value);
    message.value = feedback;
  } catch {
    message.value = feedback + '，结果暂未刷新。请重新查询。';
  }
}

function change(update: boolean) {
  const person = name.value.trim();
  const years = parseAge(age.value);
  if (!person || person.includes('\0') || years === undefined) {
    message.value = '请输入姓名和 0 到 150 之间的整数年龄。';
    return;
  }
  if (update && !selected.value) return;
  return run(update ? '修改' : '新增', async backend => {
    const record = {
      id: update ? selected.value : Date.now() + '-' + Math.random().toString(36).slice(2),
      name: person,
      age: years,
    };
    if (update) await backend.update(record);
    else await backend.insert(record);
    await refreshAfterWrite(backend, update ? '已修改 ' + person : '已写入 ' + person);
  });
}

function clearForm() {
  selected.value = '';
  name.value = '';
  age.value = '';
}

function confirmRemoval(all: boolean, visibleName: string) {
  return new Promise<boolean>((resolve, reject) => {
    uni.showModal({
      title: all ? '清空所有记录？' : '删除选中记录？',
      content: all ? '只会清空此 Demo 的记录，包括当前筛选未显示的条目。' : visibleName,
      success: result => resolve(result.confirm),
      fail: reject,
    });
  });
}

function remove(all: boolean) {
  if (!all && !selected.value) return;
  return run(all ? '清空' : '删除', async backend => {
    const id = selected.value;
    const visibleName = rows.value.find(row => row.id === id)?.name ?? '';
    if (!(await confirmRemoval(all, visibleName))) return;
    if (all) await backend.clear();
    else await backend.remove(id);
    clearForm();
    await refreshAfterWrite(backend, all ? '已清空' : '已删除');
  });
}

function select(item: DatabaseRecord) {
  selected.value = item.id;
  name.value = item.name;
  age.value = String(item.age);
}

onMounted(() => query());
</script>

<template>
  <view class="lab storage-lab">
    <text class="lab-caption database-description">{{ description }}</text>
    <view v-if="!database" class="lab-card database-unavailable">
      <text class="lab-headline">当前平台不可运行</text>
      <text class="lab-caption">{{ unavailable }}</text>
    </view>
    <template v-else>
      <view class="database-fields">
        <input v-model="name" :disabled="busy" aria-label="姓名" placeholder="输入姓名" />
        <input v-model="age" :disabled="busy" type="number" aria-label="年龄" placeholder="输入年龄" />
      </view>
      <view class="storage-actions">
        <button :disabled="busy" @tap="change(false)">新增</button>
        <button class="secondary" :disabled="busy || !selected" @tap="change(true)">修改选中项</button>
        <button class="danger" :disabled="busy || !selected" @tap="remove(false)">删除选中项</button>
        <button class="secondary" :disabled="busy" @tap="clearForm">{{ tr('清空输入') }}</button>
      </view>
      <view class="database-query">
        <input v-model="minimum" :disabled="busy" type="number" aria-label="年龄下限" placeholder="年龄下限（含）" />
        <button class="secondary" :disabled="busy" @tap="query(true)">按年龄筛选</button>
      </view>
      <view class="storage-actions">
        <button class="secondary" :disabled="busy" @tap="query()">查询全部</button>
        <button class="danger" :disabled="busy || (!rows.length && activeMinimum === undefined)" @tap="remove(true)">清空全部</button>
      </view>
      <view class="lab-card storage-results">
        <text class="lab-headline">{{ rows.length ? rows.length + ' 条记录' : tr('暂无数据') }}</text>
        <button v-for="item in rows" :key="item.id" class="record" :class="{ selected: selected === item.id }"
          :disabled="busy" :aria-pressed="selected === item.id" @tap="select(item)">
          <text>{{ item.name }} · {{ item.age }}</text>
        </button>
        <text v-if="busy || message" class="lab-caption" aria-live="polite">{{ busy ? '处理中…' : message }}</text>
      </view>
    </template>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.storage-lab { padding-top: 12px; }
.database-description { margin-bottom: 2px; }
.database-fields { display: flex; flex-direction: column; gap: 8px; }
.database-query, .storage-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.storage-lab .storage-actions button, .storage-lab .database-query button {
  width: 100%;
  padding: 10px 8px;
  border-radius: 8px;
  background: var(--surface, #f2f2f7);
  color: var(--text, #151518);
  font-size: 15px;
  font-weight: 500;
}
.storage-lab .storage-actions button.danger { color: var(--danger, #b82432); }
.storage-results, .database-unavailable { padding: 12px; border: 0; border-radius: 8px; }
.storage-lab button.record {
  display: block;
  width: 100%;
  padding: 8px 0;
  border-bottom: 1px solid var(--border, #dadde4);
  border-radius: 0;
  background: transparent;
  color: var(--text, #151518);
  text-align: left;
  font-size: 17px;
  font-weight: 400;
  overflow-wrap: anywhere;
  white-space: normal;
}
.storage-lab button.record.selected { color: var(--accent, #0069d9); font-weight: 600; }
.storage-results .lab-caption { margin-top: 8px; }
</style>
