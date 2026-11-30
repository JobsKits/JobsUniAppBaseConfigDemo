<script setup lang="ts">
defineProps<{ open: boolean; gallery: string; camera: string; cancel: string }>();
const emit = defineEmits<{ choose: [source: 'gallery' | 'camera']; dismiss: [] }>();
</script>

<template>
  <view v-if="open" class="source-mask" @tap="emit('dismiss')">
    <view class="source-sheet" role="dialog" :aria-label="gallery + ' / ' + camera" @tap.stop>
      <view class="source-group">
        <button class="source-action" @tap="emit('choose', 'gallery')"><text aria-hidden="true">▧</text>{{ gallery }}</button>
        <button class="source-action" @tap="emit('choose', 'camera')"><text aria-hidden="true">📷</text>{{ camera }}</button>
      </view>
      <button class="source-action source-cancel" @tap="emit('dismiss')">{{ cancel }}</button>
    </view>
  </view>
</template>

<style scoped>
.source-mask { position: fixed; inset: 0; z-index: 200; display: flex; align-items: flex-end; justify-content: center; background: var(--overlay, #0008); }
.source-sheet { width: calc(100% - 32px); max-width: 420px; margin-bottom: max(12px, env(safe-area-inset-bottom)); animation: source-enter 220ms ease-out; }
.source-group { overflow: hidden; border-radius: 14px; background: var(--surface, #fff); }
.source-sheet .source-action { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 50px; margin: 0; padding: 10px 14px; line-height: 1.3; border-radius: 0; background: var(--surface, #fff); color: var(--text, #141414); font-size: 16px; }
.source-action::after { border: 0; }
.source-group .source-action + .source-action { border-top: 1px solid var(--border, #aaa); }
.source-sheet .source-cancel { margin-top: 8px; border-radius: 14px; background: #b3261e; color: #fff; }
@keyframes source-enter { from { transform: translateY(100%); } }
@media (prefers-reduced-motion: reduce) { .source-sheet { animation: none; } }
</style>
