<script setup lang="ts">
import { catalog, type CatalogEntry } from '@jobs-uni/catalog'
import { prefs, rememberSearch, setPreference, shellStyle, tr } from '@jobs-uni/shell'
import { computed, ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { backToCatalog, displayTitle, openDemo, routeGlyph } from '../../routeUi'
import { useWindowTheme } from '../../windowTheme'

useWindowTheme()

type SearchEntry = { entry: CatalogEntry; group: string }

const available: SearchEntry[] = []
function addEntry(group: string, entry: CatalogEntry) {
  available.push({ entry, group })
  for (const child of entry.children ?? []) addEntry(group, child)
}
for (const group of catalog) {
  for (const entry of group.children ?? []) addEntry(group.title, entry)
}

const query = ref('')
const confirmClear = ref(false)
const term = computed(() => query.value.trim().toLocaleLowerCase())
const matches = computed(() => {
  const needle = term.value
  if (!needle) return []
  return available.filter(({ entry, group }) =>
    [
      entry.id,
      entry.title, displayTitle(entry.title),
      entry.subtitle, displayTitle(entry.subtitle ?? ''),
      entry.section, displayTitle(entry.section ?? ''),
      group, displayTitle(group),
      ...(entry.keywords ?? []),
    ].some((value) => value?.toLocaleLowerCase().includes(needle)),
  )
})

function highlight(label: string) {
  const needle = term.value
  const position = needle ? label.toLocaleLowerCase().indexOf(needle) : -1
  if (position < 0) return { prefix: label, hit: '', suffix: '' }
  return {
    prefix: label.slice(0, position),
    hit: label.slice(position, position + needle.length),
    suffix: label.slice(position + needle.length),
  }
}

const results = computed(() => matches.value.map(({ entry }) => ({
  entry,
  text: highlight(displayTitle(entry.title)),
})))

function select(entry: CatalogEntry) {
  rememberSearch(query.value)
  openDemo(entry)
}

function remove(termToRemove: string) {
  setPreference('history', prefs.history.filter((item) => item !== termToRemove))
}

function clearHistory() {
  setPreference('history', [])
  confirmClear.value = false
}
</script>

<template>
  <view class="lab-page" :style="shellStyle">
    <LabHeader :title="tr('搜索 Demo')" @back="backToCatalog" />
    <view class="lab-wrap search-body">
      <view class="input-row">
        <text class="shell-row-icon">⌕</text>
        <input v-model="query" class="search-input" :placeholder="tr('搜索 Demo')" confirm-type="search"
          @confirm="rememberSearch(query)" :aria-label="tr('搜索 Demo')" />
        <button v-if="query" class="lab-icon-button clear" :aria-label="tr('清空输入')" @click="query = ''">×</button>
      </view>
      <template v-if="term">
        <text class="search-head lab-muted">{{ tr('搜索结果：%@').replace('%@', String(results.length)) }}</text>
        <view v-if="results.length" class="shell-card">
          <button v-for="{ entry, text } in results" :key="entry.id" class="shell-row" @click="select(entry)">
            <text class="shell-row-icon">{{ routeGlyph(entry) }}</text>
            <view class="shell-row-label">
              <view><text>{{ text.prefix }}</text><text v-if="text.hit" class="hit">{{ text.hit }}</text><text>{{ text.suffix }}</text></view>
            </view>
            <text class="shell-disclosure" aria-hidden="true" />
          </button>
        </view>
        <view v-else class="lab-empty"><text class="lab-empty-icon">⌕</text>{{ tr('没有搜索结果') }}</view>
      </template>
      <template v-else>
        <view v-if="prefs.history.length" class="history-label">
          <text>{{ tr('搜索历史') }}</text>
          <button class="lab-icon-button clear" @click="confirmClear = true">{{ tr('清空') }}</button>
        </view>
        <view v-if="prefs.history.length" class="shell-card">
          <view v-for="value in prefs.history" :key="value" class="history-row">
            <button class="shell-row shell-row-label" @click="query = value"><text class="shell-row-icon">◴</text>{{ value }}</button>
            <button class="lab-icon-button clear" :aria-label="tr('删除') + ' ' + value" @click="remove(value)">×</button>
          </view>
        </view>
        <view v-else class="lab-empty"><text class="lab-empty-icon">◴</text>{{ tr('暂无记录') }}</view>
      </template>
    </view>
    <view v-if="confirmClear" class="history-mask" @tap="confirmClear = false">
      <view class="history-confirm" role="dialog" :aria-label="tr('清空历史')" @tap.stop>
        <text class="history-confirm-title">{{ tr('清空历史') }}</text>
        <view class="history-confirm-actions">
          <button class="lab-icon-button clear" @tap="clearHistory">{{ tr('清空') }}</button>
          <button class="lab-icon-button clear" @tap="confirmClear = false">{{ tr('取消') }}</button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.history-mask { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; background: var(--overlay, #0008); }
.history-confirm { width: calc(100% - 40px); max-width: 320px; padding: 18px; box-sizing: border-box; border-radius: 14px; background: var(--surface); color: var(--text); }
.history-confirm-title { display: block; text-align: center; font-weight: 600; }
.history-confirm-actions { display: flex; justify-content: space-between; gap: 12px; margin-top: 14px; }
.history-confirm-actions button { margin: 0; }
.search-body { padding-top: 10px; }
.input-row, .history-label, .history-row { display: flex; align-items: center; gap: 12px; }
.input-row { min-height: 44px; padding: 0 12px; border-radius: 12px; background: var(--surface); }
.search-input { flex: 1; min-width: 0; color: var(--text); }
.clear { min-height: 36px; min-width: 36px; padding: 4px 8px; font-size: 13px; }
.search-head { display: block; margin: 17px 0 9px; font-size: 13px; }
.history-label { justify-content: space-between; margin: 17px 0 9px; }
.history-row { padding-right: 10px; }
.history-row + .history-row { border-top: 1px solid var(--border); }
.hit { padding: 0 2px; border-radius: 2px; background: var(--highlight); color: var(--highlight-text); }
</style>
