import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { smudgeMarkdown } from '../../../.jobs-markdown-toc/MarkdownToc.mjs';
import { packagesDir, root } from '../workspaces.mjs';
import { directory, items, readme, rules } from './Content.mjs';
import { render } from './Render.mjs';
import { checksums, record } from './Integrity.mjs';

const output = process.argv[2] ? resolve(process.argv[2]) : null;
const files = new Map();
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
function verify(path, expected) {
  const text = read(path);
  const actual = path.endsWith('.md') ? smudgeMarkdown(text) : text;
  if (actual !== expected) throw Error('请先核对资料并重新生成官网 ' + path);
}
function asset(path) {
  const source = join(packagesDir, path);
  const bytes = readFileSync(source);
  assert.ok(bytes.length, '空文件 ' + path);
  files.set(path, bytes);
  return bytes.toString('utf8').replaceAll('\r\n', '\n');
}

assert.deepEqual(checksums(), JSON.parse(read(record)), '站点源或产物有变化，请复核并重新生成。');
verify(join(packagesDir, 'README.md'), directory());
verify(join(packagesDir, '.官网/index.html'), render());
asset('.官网/index.html');
asset('.官网/Reader.js');
asset('.官网/Three.LICENSE.txt');
assert.equal(asset('.官网/Site.css'), read(new URL('Site.css', import.meta.url)));
for (const item of items) {
  verify(join(item.dir, 'README.md'), readme(item));
  verify(join(item.dir, 'AGENTS.md'), rules(item));
  const path = item.folder + '/.官网/index.html';
  const html = asset(path);
  const charts = html.match(/<svg\b[^>]*>[\s\S]*?<\/svg>/g) ?? [];
  assert.equal(charts.length, 2, item.folder + ' 图表数量');
  verify(join(packagesDir, path), render(item, charts));
}

for (const [path, bytes] of files) {
  if (!path.endsWith('.html')) continue;
  for (const [, value] of bytes.toString().matchAll(/(?:href|src)="([^"#]+)[^"]*"/g)) {
    if (value.startsWith('https://')) continue;
    assert(files.has(posix.join(posix.dirname(path), value)), '站点引用不存在 ' + path + ' → ' + value);
  }
}
files.set('index.html', '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./.官网/index.html"><a href="./.官网/index.html">uni-app/JobsByUniPackages</a>\n');

// 只写新目录，防止把历史站点、报告或临时文件一并带入发布制品。
if (!output) mkdirSync(join(root, 'build'), { recursive: true });
const destination = output ?? mkdtempSync(join(root, 'build', 'ComponentSites-'));
if (output && existsSync(destination)) throw Error('导出目录已存在，请指定新目录 ' + destination);
for (const [name, bytes] of files) {
  // 保留已发布的组件地址，隐藏目录只用于本地。
  const path = join(destination, name.replace(/(^|\/)\.官网\//g, '$1官网/'));
  mkdirSync(dirname(path), { recursive: true });
  const content = name.endsWith('.html') ? bytes.toString().replaceAll('/.官网/', '/官网/') : bytes;
  writeFileSync(path, content, { flag: 'wx' });
}
console.log('已核对文档、静态文件和链接，导出', files.size, '个文件至', destination);
