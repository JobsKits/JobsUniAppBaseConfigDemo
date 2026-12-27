import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { createServer } from 'vite';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';

// Compile the public package entry and its Vue templates without opening a port.
const tags = new Set(['view', 'text', 'image', 'scroll-view', 'swiper', 'swiper-item', 'movable-area', 'movable-view']);
const vite = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  configFile: false,
  plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tags.has(tag) } } })],
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  ssr: { noExternal: [/^@jobs-uni\//] },
});
after(() => vite.close());

function render(component, props) {
  return renderToString(createSSRApp(component, props));
}

test('advanced list renders pinned items first, hides disabled controls and restores the empty state', async () => {
  const { JobsAdvancedList, JobsAdvancedListModel, JobsAdvancedListConfig } =
    await vite.ssrLoadModule('@jobs-uni/advanced-list');
  const model = new JobsAdvancedListModel().byEntries([{ id: 1, title: '普通' }, { id: 2, title: '重点' }]);
  const config = new JobsAdvancedListConfig().byGrid(true).byCheckboxes(false);
  const labels = {
    title: '通知', edit: '编辑', done: '完成', delete: '删除', confirm: '确认',
    cancel: '取消', pin: '置顶', unpin: '取消置顶', empty: '没有通知',
  };
  const props = { model, config, labels, open: true };
  model.byPinning(2, true);
  const html = await render(JobsAdvancedList, props);
  assert.match(html, /重点.*普通/s);
  assert.match(html, /class="[^"]*\bgrid\b/);
  assert.doesNotMatch(html, /aria-label="编辑"/);
  model.byDeleting([1, 2]);
  assert.match(await render(JobsAdvancedList, props), /没有通知/);
});

test('media source sheet only displays its dialog and translated actions while open', async () => {
  const { JobsMediaSourceSheet } = await vite.ssrLoadModule('@jobs-uni/media-source-sheet');
  const labels = { gallery: 'Photos', camera: 'Camera', cancel: 'Cancel' };
  const closed = await render(JobsMediaSourceSheet, { ...labels, open: false });
  assert.doesNotMatch(closed, /role="dialog"|Photos|Camera|Cancel/);
  const open = await render(JobsMediaSourceSheet, { ...labels, open: true });
  assert.match(open, /role="dialog".*aria-label="Photos \/ Camera"/s);
  assert.match(open, />Photos<.*>Camera<.*>Cancel</s);
  assert.equal(open.match(/<button\b/g)?.length, 3);
});

test('media grid limits input to nine tiles and offers add only when editing with free slots', async () => {
  const { JobsMediaGrid } = await vite.ssrLoadModule('@jobs-uni/media-grid');
  const items = Array.from({ length: 10 }, (_, i) => ({ id: String(i), kind: 'image', uri: `sample-${i}.png` }));
  const full = await render(JobsMediaGrid, { items, editing: true });
  assert.equal(full.match(/role="button"/g)?.length, 9);
  assert.match(full, /sample-8\.png/);
  assert.doesNotMatch(full, /sample-9\.png|添加资源/);
  assert.equal(items.length, 10);
  assert.match(await render(JobsMediaGrid, { items: [], editing: true }), /aria-label="添加资源"/);
  assert.doesNotMatch(await render(JobsMediaGrid, { items: [] }), /添加资源/);
});
