<script setup lang="ts">
// #ifdef H5
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { locale } from '@jobs-uni/shell';
import { loadMobileDB } from './MobileDB';

let host: HTMLElement | undefined;
let mount: Awaited<ReturnType<typeof loadMobileDB>> | undefined;
let dispose: (() => void) | undefined;

function render() {
  if (!host || !mount) return;
  dispose?.();
  dispose = mount(host, 'UniApp', locale.value);
}
onMounted(async () => {
  const container = document.getElementById('jobs-mobile-db');
  if (!container) return;
  host = document.createElement('div');
  container.append(host);
  try {
    mount = await loadMobileDB();
    render();
  } catch (error) {
    if (host) host.textContent = 'JobsMobileDB · ' + String(error);
  }
});
watch(locale, render);
onBeforeUnmount(() => {
  dispose?.();
  host = undefined;
});
// #endif
</script>

<template>
  <view id="jobs-mobile-db">
    <!-- #ifndef H5 -->
    <text>JobsMobileDB · H5 only · WebAssembly JSPI + Web Locks + OPFS</text>
    <!-- #endif -->
  </view>
</template>
