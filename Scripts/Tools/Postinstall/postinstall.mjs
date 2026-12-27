import { syncAfterInstall } from '../Dependencies/graph.mjs';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { root, workspaces } from '../workspaces.mjs';

try {
  for (const entry of ['src/main.ts', 'src/pages.json', 'src/manifest.json', 'src/static/jobs.png', 'src/static/splash.jpg']) {
    const file = statSync(join(root, entry));
    if (!file.isFile() || !file.size) throw Error('启动入口或资源无效 ' + entry);
  }
  console.log('[Jobs uni-app postinstall] 已核验 ' + workspaces().size + ' 个私有包、公开入口、依赖关系和启动资源。');
} catch (error) {
  console.error('[Jobs uni-app postinstall]', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

if (!process.exitCode) syncAfterInstall();
