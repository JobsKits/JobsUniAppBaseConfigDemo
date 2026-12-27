import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { loadPackage } from './load-package.mjs';

const { catalog, resolveLanguage, translateCatalogText } = await loadPackage('@jobs-uni/catalog');
const shell = await loadPackage('@jobs-uni/shell');
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const messages = JSON.parse(read('JobsByUniPackages/JobsUniShell/src/translations.json'));
const catalogMessages = JSON.parse(read('JobsByUniPackages/JobsUniCatalog/src/catalog-localizations.json'));
const locales = shell.languages.map(([tag]) => tag).filter(tag => tag !== 'system');
const han = /\p{Script=Han}/u;

test('目录逐层核对各语种的标题、副标题和分区，保留产品名和 ID', () => {
  const labels = new Set();
  function visit(entries) {
    for (const entry of entries) {
      for (const text of [entry.title, entry.subtitle, entry.section]) {
        if (text && han.test(text)) labels.add(text);
      }
      if (entry.children) visit(entry.children);
    }
  }
  visit(catalog);
  assert.equal(locales.length, 11);
  for (const locale of locales) {
    for (const key of labels) {
      const actual = translateCatalogText(key, locale);
      if (locale !== 'zh-Hans') {
        assert.ok(catalogMessages[locale][key]?.trim(), locale + ' ' + key);
        assert.equal(actual, catalogMessages[locale][key]);
      }
      if (!['zh-Hans', 'zh-Hant', 'ja'].includes(locale)) assert.doesNotMatch(actual, han);
    }
    assert.equal(translateCatalogText('JobsMobileDB', locale), 'JobsMobileDB');
  }
  assert.equal(translateCatalogText('九宫格', 'en-US'), 'Media grid');
  assert.equal(translateCatalogText('朋友圈', 'fil_PH'), 'Mga post ng kaibigan');
  assert.equal(translateCatalogText('基础功能与导航容器', 'zh_Hans_HK'), '基础功能与导航容器');
  assert.equal(translateCatalogText('基础功能与导航容器', 'zh-HK'), '基礎功能與導航容器');
});

test('宿主和待移植提示的文案、动态标签及占位符覆盖所有语言', () => {
  const files = readdirSync(new URL('../src/', import.meta.url), { recursive: true })
    .filter(path => !/^static[\\/]/.test(path) && /\.(vue|ts)$/.test(path))
    .map(path => 'src/' + path);
  files.push('JobsByUniPackages/JobsUniDemos/DemoScreen.vue', 'JobsByUniPackages/JobsUniShell/src/preferences.ts');
  const keys = new Set(Object.keys(messages.en));
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /\s(?:aria-label|placeholder)="[^"]*\p{Script=Han}/u, file);
    assert.doesNotMatch(source, />\s*\p{Script=Han}/u, file);
    for (const [, key] of source.matchAll(/'([^'\n]+)'/g)) {
      if (han.test(key) && !['简体中文', '繁體中文', '日本語'].includes(key)) keys.add(key);
    }
  }
  for (const locale of locales.filter(tag => tag !== 'zh-Hans')) {
    for (const key of keys) {
      const value = messages[locale][key];
      assert.ok(value?.trim(), locale + ' ' + key);
      assert.deepEqual(value.match(/%@/g), key.match(/%@/g), locale + ' ' + key);
      if (locale !== 'zh-Hant' && locale !== 'ja') assert.doesNotMatch(value, han);
    }
  }
});

test('系统语言按顺序匹配，显式选择在语言事件与恢复时保持', t => {
  assert.equal(resolveLanguage('it-IT', 'zh-Hant-SG', 'en'), 'zh-Hant');
  assert.equal(resolveLanguage('it', 'fil-PH'), 'tl');
  assert.equal(resolveLanguage('it-IT'), 'en');
  assert.equal(resolveLanguage(), 'zh-Hans');
  const key = 'jobs.uni.shell.prefs.v1';
  const data = new Map([[key, { language: 'ja', installDate: 1 }]]);
  let notify;
  globalThis.uni = {
    getStorageSync: name => data.get(name),
    setStorageSync: (name, value) => data.set(name, value),
    getAppBaseInfo: () => ({ language: 'de-DE' }),
    onLocaleChange(callback) { notify = callback; },
  };
  t.after(() => { delete globalThis.uni; });
  shell.initializePreferences();
  assert.equal(shell.locale.value, 'ja');
  notify({ locale: 'es-MX' });
  assert.equal(shell.locale.value, 'ja');
  shell.setPreference('language', 'system');
  assert.equal(shell.locale.value, 'es');
  notify({ locale: 'ko-KR' });
  assert.equal(shell.locale.value, 'ko');
  shell.setPreference('language', 'en');
  assert.equal(shell.tr('功能实验室'), 'Feature Lab');
  assert.equal(shell.tr('constructor'), 'constructor');
  assert.equal(data.get(key).language, 'en');
});

test('翻译区分文本清除、数据保存和品牌名，避免字面误译', () => {
  assert.equal(messages.tl['清空输入'], 'Burahin ang input');
  assert.equal(messages.tl['清空'], 'Burahin lahat');
  assert.equal(messages.tl['保存'], 'I-save');
  assert.equal(messages.tl['不保存'], 'Huwag i-save');
  assert.equal(messages.fr['暂无数据'], 'Aucune donnée');
  assert.equal(messages.de['暂无数据'], 'Keine Daten');
  assert.match(translateCatalogText('Realm示例', 'fil'), /Realm/);
});
