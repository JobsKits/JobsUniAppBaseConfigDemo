<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import DemoScreen from '@jobs-uni/demos/DemoScreen.vue'
import { rememberVisit, shellStyle, tr } from '@jobs-uni/shell'
import { ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { backToCatalog, displayTitle, openDemo, routeGlyph } from '../../routeUi'
import { useWindowTheme } from '../../windowTheme'

useWindowTheme()

const entry = ref<CatalogEntry>()
onLoad((query) => {
  const id = typeof query?.id === 'string' ? query.id : ''
  entry.value = findCatalogEntry(id)
  if (!entry.value && id.includes('%')) {
    try {
      entry.value = findCatalogEntry(decodeURIComponent(id))
    } catch {
      // A malformed direct URL falls through to the empty state.
    }
  }
  if (entry.value) rememberVisit(entry.value.id)
})
</script>

<template>
  <view class="lab-page" :class="{ 'message-page': entry?.id === 'MessageListDemoVC' }" :style="shellStyle">
    <LabHeader :title="entry ? displayTitle(entry.title) : 'Demo'"
      :subtitle="entry?.subtitle && entry.subtitle !== entry.id && entry.subtitle !== entry.swiftType
        ? displayTitle(entry.subtitle) : undefined" @back="backToCatalog" />
    <view class="lab-wrap detail-body" :class="{ 'demo-content': entry && !entry.children?.length }">
      <view v-if="entry?.children?.length" class="shell-card">
        <button v-for="child in entry.children" :key="child.id" class="shell-row" @click="openDemo(child)">
          <text class="shell-row-icon">{{ routeGlyph(child) }}</text>
          <text class="shell-row-label">{{ displayTitle(child.title) }}</text>
          <text class="shell-disclosure" aria-hidden="true" />
        </button>
      </view>
      <DemoScreen v-else-if="entry" :entry="entry" />
      <view v-else class="lab-empty"><text class="lab-empty-icon">□</text>{{ tr('暂无数据') }}</view>
    </view>
  </view>
</template>

<style scoped>
.detail-body { padding-top: 12px; }
.demo-content { padding: 0; }
.message-page { background: var(--surface); }
</style>
