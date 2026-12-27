import assert from 'node:assert/strict';
import { loadPackage } from './load-package.mjs';

const { catalog, translateCatalogText } = await loadPackage('@jobs-uni/catalog');
const { supportsDemo, partialDemoRoutes } = await loadPackage('@jobs-uni/demos');

// 从首页实际点开三级目录。每次返回后重新定位，以免沿用收起前的节点。
export async function walkCatalog(page, lang, inspect) {
  const home = page.locator('.home-page');
  const cards = home.locator('.shell-card').filter({ has: page.locator('.shell-group-button') });
  const title = key => translateCatalogText(key, lang).replace(/^[\p{Extended_Pictographic}\p{Emoji_Component}\s]+(?=\s)/u, '').trim();
  const waitFor = id => page.waitForURL(url => new URLSearchParams(url.hash.split('?')[1]).get('id') === id);

  async function visit(entry, button, parent) {
    await button.tap();
    await waitFor(entry.id);
    const body = page.locator('.detail-body:visible').last();
    await body.locator(':scope > *').first().waitFor();
    const kind = entry.children?.length ? 'category' : partialDemoRoutes.includes(entry.id) ? 'partial'
      : supportsDemo(entry.id) ? 'ready' : 'pending';
    const actual = await page.locator('.chrome-title-text:visible').last().textContent();
    assert.equal(actual.trim(), title(entry.title), lang + ' ' + entry.id);
    assert.equal(await body.locator('.missing-demo').count(), kind === 'pending' ? 1 : 0, entry.id);
    await inspect(entry, kind);
    if (kind === 'category') {
      const children = body.locator('.shell-row');
      assert.equal(await children.count(), entry.children.length);
      for (const [index, child] of entry.children.entries()) await visit(child, children.nth(index), entry);
    }
    await page.locator('.chrome-back:visible').last().tap();
    if (parent) await waitFor(parent.id);
    else await home.waitFor();
  }

  assert.equal(await cards.count(), catalog.length);
  for (const [index, group] of catalog.entries()) {
    const card = cards.nth(index);
    assert.equal((await card.locator('.group-title').textContent()).trim(), title(group.title));
    for (const [j, entry] of group.children.entries()) {
      if (!await card.locator('.group-details').count()) await card.locator('.shell-group-button').tap();
      await visit(entry, card.locator('.demo-row').nth(j));
      await card.locator('.group-details').waitFor({ state: 'detached' });
    }
  }
}
