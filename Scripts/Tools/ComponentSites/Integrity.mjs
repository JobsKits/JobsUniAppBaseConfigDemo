import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { packagesDir } from '../workspaces.mjs';
import { items } from './Content.mjs';

export const record = new URL('./SiteAssets.json', import.meta.url);

// 统一换行，保留有意义的空格。校验脚本源和打包结果，也覆盖浏览器生成的 SVG。
export function checksums() {
  const hash = path => createHash('sha256')
    .update(readFileSync(path, 'utf8').replaceAll('\r\n', '\n')).digest('hex');
  const result = {};
  for (const name of ['Reader.js', 'Scene.js', 'Locale.js', 'package-lock.json', 'Build.mjs']) {
    result[name] = hash(new URL(name, import.meta.url));
  }
  for (const asset of ['.官网/Reader.js', '.官网/Three.LICENSE.txt', ...items.map(i => i.folder + '/.官网/index.html')]) {
    result[asset] = hash(join(packagesDir, asset));
  }
  return result;
}
