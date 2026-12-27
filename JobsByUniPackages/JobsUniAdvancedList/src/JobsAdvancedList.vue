<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { JobsAdvancedListConfig, JobsAdvancedListModel, JobsListAction, JobsListItem, JobsListLabels } from './index';

const props = defineProps<{ open: boolean; model: JobsAdvancedListModel; config: JobsAdvancedListConfig; labels: JobsListLabels }>();
const emit = defineEmits<{ dismiss: []; open: [item: JobsListItem] }>();
type Item = JobsListItem;
type ID = Item['id'];
type Gesture = { touches?: ArrayLike<{ clientX?: number; pageX?: number }>; changedTouches?: ArrayLike<{ clientX?: number; pageX?: number }> };
const selected = ref<ID[]>([]);
const pending = ref<ID[]>([]);
const revealed = ref<ID>();
const menu = ref<Item>();
let startX = 0;
let suppressTap = false;

function start(event: Gesture) {
  const touch = event.touches?.[0];
  startX = touch?.clientX ?? touch?.pageX ?? 0;
  suppressTap = false;
}
function end(item: Item, event: Gesture) {
  const touch = event.changedTouches?.[0];
  const distance = (touch?.clientX ?? touch?.pageX ?? startX) - startX;
  if (editing.value || Math.abs(distance) < 28) return;
  suppressTap = true;
  revealed.value = distance < 0 ? item.id : undefined;
}
function hold(item: Item) {
  if (!props.config.longPress || editing.value) return;
  suppressTap = true;
  revealed.value = undefined;
  menu.value = item;
}


const editing = ref(false);
const rows = computed(() => [
  ...props.model.entries.filter(item => item.pinned),
  ...props.model.entries.filter(item => !item.pinned),
]);
const visibleSelection = computed(() => selected.value.filter(id => rows.value.some(item => item.id === id)));
watch([() => props.open, () => props.config.checkboxes], () => {
  editing.value = false;
  selected.value = [];
  pending.value = [];
  revealed.value = undefined;
  menu.value = undefined;
});

function toggleEdit() {
  editing.value = !editing.value;
  selected.value = [];
  revealed.value = undefined;
}
function openItem(item: Item) {
  if (suppressTap) {
    suppressTap = false;
    return;
  }
  if (revealed.value !== undefined) {
    revealed.value = undefined;
    return;
  }
  if (editing.value) {
    selected.value = selected.value.includes(item.id)
      ? selected.value.filter(id => id !== item.id)
      : [...selected.value, item.id];
  } else {
    emit('open', item);
  }
}
function requestDelete(ids: ID[]) {
  menu.value = undefined;
  revealed.value = undefined;
  pending.value = [...ids];
}
function deleteConfirmed() {
  const ids = pending.value;
  pending.value = [];
  props.model.byDeleting(ids);
  selected.value = selected.value.filter(id => !ids.includes(id));
}
function togglePin(item: Item) {
  props.model.byPinning(item.id, !item.pinned);
  menu.value = undefined;
}
function actionsFor(item: Item) {
  const erase: JobsListAction = {
    label: props.labels.delete, icon: '🗑︎', destructive: true,
    run: () => requestDelete([item.id]),
  };
  return props.config.swipeActions?.(item, erase) ?? [erase];
}
function runAction(action: JobsListAction) {
  revealed.value = undefined;
  action.run();
}
</script>

<template>
  <view v-if="open" class="advanced-list-mask" @tap="emit('dismiss')">
    <view class="advanced-list-dialog" role="dialog" aria-modal="true" :aria-label="labels.title" @tap.stop>
    <view class="advanced-list-body">
      <view class="advanced-list-toolbar" :class="{ editing }">
        <button v-if="config.checkboxes" class="advanced-icon" :aria-label="editing ? labels.done : labels.edit" @tap="toggleEdit">{{ editing ? '✓' : '✎' }}</button>
        <text v-else />
        <text class="advanced-list-toolbar-title">{{ labels.title }}</text>
        <view class="advanced-list-toolbar-actions">
          <button class="advanced-icon" :aria-label="labels.cancel" @tap="emit('dismiss')">×</button>
          <button v-if="editing" class="advanced-icon advanced-delete" :aria-label="labels.delete"
            :disabled="!visibleSelection.length" @tap="requestDelete(visibleSelection)">🗑︎</button>
        </view>
      </view>
      <scroll-view class="advanced-list-scroll" scroll-y>
        <text v-if="!rows.length" class="advanced-list-empty">{{ labels.empty }}</text>
        <view v-else class="advanced-list-cells" :class="{ grid: config.grid }">
          <view v-for="item in rows" :key="item.id" class="advanced-list-cell">
            <scroll-view v-if="revealed === item.id && actionsFor(item).length" class="advanced-list-swipe" scroll-x :style="{ width: Math.min(actionsFor(item).length * 60, 260) + 'px', maxWidth: '72%' }">
              <view class="advanced-list-actions">
                <button v-for="action in actionsFor(item)" :key="action.label" class="advanced-icon"
                  :class="{ 'advanced-delete': action.destructive }" :aria-label="action.label"
                  @tap="runAction(action)">{{ action.icon }}</button>
              </view>
            </scroll-view>
            <button class="advanced-list-content" :class="{ open: revealed === item.id && actionsFor(item).length }"
              :style="revealed === item.id ? { transform: 'translateX(max(-72%, -' + Math.min(actionsFor(item).length * 60, 260) + 'px))' } : undefined"
              :aria-pressed="editing ? selected.includes(item.id) : undefined" @touchstart="start" @touchend="end(item, $event)" @longpress="hold(item)" @tap="openItem(item)">
              <text v-if="editing" class="advanced-check" :class="{ checked: selected.includes(item.id) }"
                aria-hidden="true">{{ selected.includes(item.id) ? '✓' : '' }}</text>
              <text v-if="item.pinned" aria-hidden="true">📌</text>
              <slot name="cell" :item="item">{{ item.title }}</slot>
            </button>
          </view>
        </view>
      </scroll-view>
      <view class="advanced-list-footer"><slot name="footer" /></view>
      <view v-if="pending.length" class="advanced-list-prompt-mask" @tap="pending = []">
        <view class="advanced-list-prompt" role="alertdialog" :aria-label="labels.confirm" @tap.stop>
          <text>{{ labels.confirm }}</text>
          <view class="advanced-list-prompt-actions">
            <button class="advanced-delete" @tap="deleteConfirmed">{{ labels.delete }}</button>
            <button @tap="pending = []">{{ labels.cancel }}</button>
          </view>
        </view>
      </view>
      <view v-if="menu" class="advanced-list-prompt-mask" @touchstart.self="menu = undefined">
        <view class="advanced-list-prompt advanced-list-menu" role="menu" @tap.stop>
          <button @tap="requestDelete([menu.id])">{{ labels.delete }}</button>
          <button @tap="togglePin(menu)">{{ menu.pinned ? labels.unpin : labels.pin }}</button>
        </view>
      </view>
    </view>
  </view>
  </view>
</template>

<style scoped>
.advanced-list-mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: var(--overlay, #0008);
}
.advanced-list-dialog {
  width: 100%;
  max-width: 600px;
  height: calc(100% - 24px);
  height: calc(100% - max(24px, env(safe-area-inset-top)));
  overflow: hidden;
  border-radius: 22px 22px 0 0;
  background: var(--surface, #f2f2f7);
  color: var(--text, #202020);
}
.advanced-list-body {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.advanced-list-body::before {
  position: absolute;
  top: 5px;
  left: 50%;
  width: 36px;
  height: 4px;
  transform: translateX(-50%);
  border-radius: 2px;
  background: var(--border, #c7c7cc);
  content: '';
  pointer-events: none;
}
.advanced-list-toolbar {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 44px;
  align-items: center;
  gap: 6px;
  min-height: 52px;
  box-sizing: border-box;
  margin: 8px 16px 4px;
  text-align: center;
}
.advanced-list-toolbar.editing { grid-template-columns: 44px minmax(0, 1fr) 94px; }
.advanced-list-toolbar-actions { display: flex; gap: 6px; justify-content: flex-end; }
.advanced-list-toolbar-title { min-width: 0; font-size: 17px; font-weight: 600; line-height: 1.25; }
.advanced-list-body button { box-sizing: border-box; margin: 0; border: 0; color: var(--text, #222); background: var(--raised, #fff); font: inherit; cursor: pointer; }
.advanced-list-body .advanced-icon {
  display: flex;
  flex: 0 0 44px;
  align-items: center;
  justify-content: center;
  width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 10px;
  color: var(--accent, #0069d9);
  font-size: 20px;
  line-height: 1;
}
.advanced-list-body button::after { border: 0; }
.advanced-list-body button.advanced-delete { color: var(--danger-text, #fff); background: var(--danger, #b3261e); }
.advanced-list-body button.advanced-delete:disabled { opacity: .55; }
.advanced-list-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
.advanced-list-cells {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin: 8px 20px 16px;
  overflow: hidden;
  border-radius: 12px;
  background: var(--raised, #fff);
}
.advanced-list-cells.grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 8px 16px 16px;
  border-radius: 0;
  background: transparent;
}
.advanced-list-cell { position: relative; min-width: 0; overflow: hidden; }
.advanced-list-cells:not(.grid) .advanced-list-cell + .advanced-list-cell::before {
  position: absolute;
  top: 0;
  left: 12px;
  right: 0;
  z-index: 2;
  border-top: 1px solid var(--border, #d1d1d6);
  content: '';
  pointer-events: none;
}
.advanced-list-cells.grid .advanced-list-cell { border-radius: 14px; }
.advanced-list-swipe { position: absolute; top: 0; bottom: 0; right: 0; width: min(72%, 260px); white-space: nowrap; }
.advanced-list-actions { display: flex; height: 100%; min-height: 44px; }
.advanced-list-body .advanced-list-actions > button { flex: 0 0 60px; border-radius: 0; height: 100%; }
.advanced-list-actions > button:first-child { margin-left: auto; }
.advanced-list-body .advanced-list-content {
  position: relative;
  z-index: 1;
  touch-action: pan-y;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 68px;
  padding: 10px 12px;
  text-align: left;
  border-radius: 0;
  font-size: 17px;
  line-height: 1.3;
  transition: transform 150ms ease-out;
}
.advanced-list-cells.grid .advanced-list-content { min-height: 96px; }
.advanced-list-content.open { transform: translateX(calc(-100% * var(--advanced-swipe-ratio, .72))); }
.advanced-list-content .advanced-check {
  box-sizing: border-box;
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  margin: 0 12px;
  border: 1px solid currentColor;
  border-radius: 4px;
  text-align: center;
  line-height: 18px;
}
.advanced-list-content .advanced-check.checked { color: var(--success, #16763a); }
.advanced-list-footer {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--border, #bbb);
}
.advanced-list-footer button { min-height: 44px; padding: 8px 14px; border-radius: 8px; }
.advanced-list-prompt-mask { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--overlay, #0008); }
.advanced-list-prompt { width: min(100%, 320px); padding: 16px; border-radius: 12px; background: var(--raised, #fff); }
.advanced-list-prompt-actions { display: flex; justify-content: space-between; gap: 12px; margin-top: 12px; }
.advanced-list-prompt-actions button { min-width: 76px; min-height: 44px; padding: 8px 12px; border-radius: 8px; }
.advanced-list-menu button { width: 100%; min-height: 44px; padding: 8px 12px; text-align: left; }
.advanced-list-empty { display: block; padding: 24px; text-align: center; }
@media (min-width: 632px) and (min-height: 560px) {
  .advanced-list-mask { align-items: center; }
  .advanced-list-dialog { height: min(calc(100% - 48px), 720px); border-radius: 22px; }
}
@media (max-width: 319px) {
  .advanced-list-cells.grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .advanced-list-content { transition: none; } }
</style>
