<script setup lang="ts">
// #ifdef H5
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { locale } from '@jobs-uni/shell';
import { loadMobileDB, mountLocalizedDatabase } from './MobileDB';

let view: ReturnType<typeof mountLocalizedDatabase> | undefined;
let disposed = false;

onMounted(async () => {
  const container = document.getElementById('jobs-mobile-db');
  if (!container) return;
  try {
    const mount = await loadMobileDB();
    if (!disposed) view = mountLocalizedDatabase(container, mount, locale.value);
  } catch (error) {
    if (!disposed) container.textContent = 'JobsMobileDB · ' + String(error);
  }
});
watch(locale, tag => view?.setLanguage(tag));
onBeforeUnmount(() => {
  disposed = true;
  view?.close();
});
// #endif
// #ifndef H5
import { labText as t } from '../labText';
// #endif
</script>

<template>
  <view id="jobs-mobile-db">
    <!-- #ifndef H5 -->
    <text>{{ t('当前平台不可运行') }} · JobsMobileDB · H5 · WebAssembly JSPI + Web Locks + OPFS</text>
    <!-- #endif -->
  </view>
</template>
