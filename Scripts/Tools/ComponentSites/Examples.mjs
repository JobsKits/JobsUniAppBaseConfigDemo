import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { root } from '../workspaces.mjs';
import { items } from './Content.mjs';

// 让 README 与站点展示的同一段示例参与类型检查，包含 Vue 模板、插槽与事件。
const output = join(root, 'build');
mkdirSync(output, { recursive: true });
const temp = mkdtempSync(join(output, 'Examples-'));
try {
  const files = items.map(item => {
    const path = join(temp, item.folder + '.' + item.lang);
    writeFileSync(path, item.example + '\n');
    return path;
  });
  const config = join(temp, 'tsconfig.json');
  writeFileSync(config, JSON.stringify({
    extends: join(root, 'tsconfig.json'), include: [], exclude: [], files,
  }));
  const tool = createRequire(import.meta.url).resolve('vue-tsc/bin/vue-tsc.js');
  execFileSync(process.execPath, [tool, '--noEmit', '-p', config], { cwd: root, stdio: 'inherit' });
  console.log('文档接入示例类型检查通过', files.length);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
