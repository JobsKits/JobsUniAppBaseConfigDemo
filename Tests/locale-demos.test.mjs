import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { loadPackage } from './load-package.mjs';

const { languages } = await loadPackage('@jobs-uni/shell');
const translated = languages.map(([tag]) => tag).filter(tag => !['system', 'zh-Hans'].includes(tag));
const base = new URL('../JobsByUniPackages/JobsUniDemos/src/Sections/', import.meta.url);
const read = name => readFileSync(new URL(name, base), 'utf8');
const slots = text => (text.match(/%@|%d|\{\d+\}/g) ?? []).sort();
const dictionaries = [
  'shared/business-localizations.json', 'micro-apps/labels.json',
  'networking/labels.json', 'lab-messages.json',
].map(file => [file, JSON.parse(read(file))]);

test('Demo 译文逐项检查缺失、空值、模板参数和意外中文回退', () => {
  for (const [file, dictionary] of dictionaries) {
    const keys = Object.keys(dictionary.en).sort();
    assert.ok(keys.length, file);
    for (const tag of translated) {
      const messages = dictionary[tag];
      assert.deepEqual(Object.keys(messages).sort(), keys, file + ' ' + tag);
      for (const key of keys) {
        const value = messages[key];
        const label = [file, tag, key].join(' · ');
        assert.ok(value.trim(), label);
        assert.deepEqual(slots(value), slots(key), label);
        if (!['zh-Hant', 'ja'].includes(tag)) assert.doesNotMatch(value, /\p{Script=Han}/u, label);
      }
    }
  }
});

test('演示页从词典取文案，校验静态标签、输入提示和读屏名称', () => {
  const keys = new Set(dictionaries.flatMap(([, dictionary]) => Object.keys(dictionary.en)));
  const files = readdirSync(base, { recursive: true }).filter(path => path.endsWith('.vue'));
  for (const name of files) {
    const source = read(name);
    const template = source.slice(source.indexOf('<template>'), source.lastIndexOf('</template>'));
    assert.doesNotMatch(template, /\s(?:placeholder|aria-label|title)="[^"]*\p{Script=Han}/u, name);
    assert.doesNotMatch(template, />\s*\p{Script=Han}[^<>\n{]*</u, name);
    for (const [, key] of source.matchAll(/\b(?:bt|label|t)\('([^'\n]*\p{Script=Han}[^'\n]*)'/gu)) {
      assert.ok(keys.has(key), name + ' · ' + key);
    }
  }
});
