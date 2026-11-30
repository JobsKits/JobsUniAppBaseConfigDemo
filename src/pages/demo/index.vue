<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { findCatalogEntry, type CatalogEntry } from '@jobs-uni/catalog'
import DemoScreen from '@jobs-uni/demos/DemoScreen.vue'
import { rememberVisit, shellStyle, tr } from '@jobs-uni/shell'
import { ref } from 'vue'
import LabHeader from '../../components/LabHeader.vue'
import { backToCatalog, displayTitle, openDemo, routeGlyph } from '../../routeUi'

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
  <view class="lab-page" :style="shellStyle">
    <LabHeader :title="entry ? displayTitle(entry.title) : 'Demo'"
      :subtitle="entry?.subtitle && entry.id !== 'MessageListDemoVC' ? displayTitle(entry.subtitle) : undefined" @back="backToCatalog" />
    <view class="lab-wrap detail-body">
      <view v-if="entry?.children?.length" class="lab-card">
        <button v-for="child in entry.children" :key="child.id" class="lab-row" @click="openDemo(child)">
          <text class="lab-row-icon">{{ routeGlyph(child) }}</text>
          <text class="lab-row-label">{{ displayTitle(child.title) }}</text>
          <text class="lab-muted">›</text>
        </button>
      </view>
      <DemoScreen v-else-if="entry" :entry="entry" />
      <view v-else class="lab-empty"><text class="lab-empty-icon">□</text>{{ tr('暂无数据') }}</view>
    </view>
  </view>
</template>

<style scoped>
.detail-body { padding-top: 16px; }
</style>
