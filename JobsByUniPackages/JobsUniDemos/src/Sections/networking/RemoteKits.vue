<script setup lang="ts">
// #ifdef H5
const page = import.meta.env.BASE_URL + 'static/JobsRemoteKits/index.html';
// #endif
</script>

<template>
  <!-- #ifdef H5 -->
  <iframe :src="page" title="JobsRemoteKits · 离线共享与控制授权" sandbox="allow-scripts" class="remote-kits"></iframe>
  <!-- #endif -->
  <!-- #ifndef H5 -->
  <view>请在 H5 端打开 JobsRemoteKits 离线授权练习。</view>
  <!-- #endif -->
</template>

<style scoped>
.remote-kits {
  display: block;
  width: 100%;
  height: 76vh;
  min-height: 480px;
  border: none;
  border-radius: 12px;
}
</style>
