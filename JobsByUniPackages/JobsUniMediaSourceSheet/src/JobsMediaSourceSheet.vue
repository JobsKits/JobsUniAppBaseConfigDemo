<script setup lang="ts">
defineProps<{ open: boolean; gallery: string; camera: string; cancel: string }>();
const emit = defineEmits<{ choose: [source: 'gallery' | 'camera']; dismiss: [] }>();
</script>

<template>
  <view v-if="open" class="source-mask" @tap="emit('dismiss')">
    <view class="source-sheet" role="dialog" aria-modal="true" :aria-label="gallery + ' / ' + camera" @tap.stop>
      <view class="source-group">
        <button class="source-action" @tap="emit('choose', 'gallery')">
          <view class="source-icon source-icon-gallery" aria-hidden="true" />
          <text>{{ gallery }}</text>
        </button>
        <button class="source-action" @tap="emit('choose', 'camera')">
          <view class="source-icon source-icon-camera" aria-hidden="true" />
          <text>{{ camera }}</text>
        </button>
      </view>
      <button class="source-action source-cancel" @tap="emit('dismiss')">{{ cancel }}</button>
    </view>
  </view>
</template>

<style scoped>
.source-mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: var(--overlay, #0000007a);
}
.source-sheet {
  width: calc(100% - 24px);
  max-width: 520px;
  margin-bottom: 10px;
  margin-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  animation: source-enter 240ms ease-out;
}
.source-group { overflow: hidden; border-radius: 16px; background: var(--raised, #fff); }
.source-sheet .source-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-sizing: border-box;
  width: 100%;
  min-height: 52px;
  margin: 0;
  padding: 14px 16px;
  border: 0;
  border-radius: 0;
  background: var(--raised, #fff);
  color: var(--text, #141414);
  font-size: 17px;
  line-height: 1.25;
}
.source-action::after { border: 0; }
.source-group .source-action + .source-action { border-top: .5px solid var(--border, #aaa); }
.source-sheet .source-cancel { margin-top: 10px; border-radius: 16px; background: var(--danger, #b51f2e); color: var(--danger-text, #fff); }
.source-icon {
  position: relative;
  flex: 0 0 20px;
  height: 20px;
}
.source-icon::before,
.source-icon::after {
  position: absolute;
  box-sizing: border-box;
  border: 1.5px solid currentColor;
  content: '';
}
.source-icon-gallery::before { top: 3px; left: 5px; width: 14px; height: 11px; border-radius: 2px; }
.source-icon-gallery::after { top: 7px; left: 1px; width: 14px; height: 11px; border-radius: 2px; background: var(--raised, #fff); }
.source-icon-camera::before { top: 5px; left: 1px; width: 18px; height: 13px; border-radius: 3px; }
.source-icon-camera::after { top: 8px; left: 6px; width: 8px; height: 7px; border-radius: 50%; }
@keyframes source-enter { from { opacity: 0; transform: translateY(100%); } }
@media (prefers-reduced-motion: reduce) { .source-sheet { animation: none; } }
</style>
