<script setup lang="ts">
import { locale, scheme, shellStyle } from '@jobs-uni/shell';
import { label } from './labels';
// #ifdef H5
import { ref, watch } from 'vue';

const frame = ref<HTMLIFrameElement>();
const page = import.meta.env.BASE_URL + 'static/JobsRemoteKits/index.html?host='
  + encodeURIComponent(location.origin) + '&lang=' + encodeURIComponent(locale.value);

function syncAppearance() {
  // 沙箱使用不透明源，只发送显示偏好，授权会话仍留在内页。
  frame.value?.contentWindow?.postMessage({
    protocol: 'JobsUniPracticeLocale.v1', language: locale.value,
    scheme: scheme.value, colors: shellStyle.value,
  }, '*');
}
watch([locale, scheme], syncAppearance);
// #endif
</script>

<template>
  <!-- #ifdef H5 -->
  <iframe ref="frame" :src="page" :title="label('JobsRemoteKits · 离线共享与控制授权')" sandbox="allow-scripts"
    class="remote-kits" :style="{ colorScheme: scheme }" @load="syncAppearance"></iframe>
  <!-- #endif -->
  <!-- #ifndef H5 -->
  <view>{{ label('请在 H5 端打开 JobsRemoteKits 离线授权练习。') }}</view>
  <!-- #endif -->
</template>

<style scoped>
.remote-kits {
  background: var(--surface);
  display: block;
  width: 100%;
  height: 76vh;
  min-height: 480px;
  border: none;
  border-radius: 12px;
}
</style>
