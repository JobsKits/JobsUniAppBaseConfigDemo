import { reactive } from 'vue';
export { default as JobsAdvancedList } from './JobsAdvancedList.vue';

export type JobsListItem = { id: number | string; title: string; detail?: string; pinned?: boolean };
export type JobsListAction = { label: string; icon: string; destructive?: boolean; run: () => void };
export type JobsListLabels = { title: string; edit: string; done: string; delete: string; confirm: string; cancel: string; pin: string; unpin: string; empty: string };

export class JobsAdvancedListModel {
  readonly entries = reactive<JobsListItem[]>([]);
  byEntries(entries: JobsListItem[]) {
    this.entries.splice(0, this.entries.length, ...entries);
    return this;
  }
  byPinning(id: JobsListItem['id'], pinned: boolean) {
    const entry = this.entries.find(item => item.id === id);
    if (entry) entry.pinned = pinned;
    return this;
  }
  byDeleting(ids: JobsListItem['id'][]) {
    return this.byEntries(this.entries.filter(item => !ids.includes(item.id)));
  }
}
export class JobsAdvancedListConfig {
  checkboxes = true;
  longPress = true;
  grid = false;
  swipeActions?: (item: JobsListItem, erase: JobsListAction) => JobsListAction[];
  byCheckboxes(checkboxes: boolean) { this.checkboxes = checkboxes; return this; }
  byLongPress(longPress: boolean) { this.longPress = longPress; return this; }
  byGrid(grid: boolean) { this.grid = grid; return this; }
  bySwipeActions(swipeActions: JobsAdvancedListConfig['swipeActions']) {
    this.swipeActions = swipeActions;
    return this;
  }
}
