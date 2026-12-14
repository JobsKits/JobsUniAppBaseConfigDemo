import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const resolveFromApp = createRequire(join(root, 'package.json')).resolve;
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));

function verify() {
  const app = readJson(join(root, 'package.json'));
  for (const entry of ['src/main.ts', 'src/pages.json', 'src/manifest.json', 'src/static/jobs.png', 'src/static/splash.jpg']) {
    if (!existsSync(join(root, entry))) throw new Error(`缺少 uni-app 启动入口或资源 ${entry}`);
  }

  const parent = join(root, 'JobsByUniPackages');
  const packages = readdirSync(parent, { withFileTypes: true }).filter(entry => entry.isDirectory());
  const expected = new Set(Object.keys(app.dependencies).filter(name => name.startsWith('@jobs-uni/')));
  if (!expected.size) throw new Error('应用未声明本地私有包。');
  for (const { name } of packages) {
    const folder = join(parent, name);
    const workspace = readJson(join(folder, 'package.json'));
    if (!expected.has(workspace.name) || workspace.private !== true || app.dependencies[workspace.name] !== workspace.version) {
      throw new Error(`${workspace.name} 必须是应用直接引用的私有 workspace。`);
    }
    const entry = realpathSync(join(folder, workspace.main));
    if (realpathSync(resolveFromApp(workspace.name)) !== entry) {
      throw new Error(`${workspace.name} 解析到了工程外的入口。`);
    }
    expected.delete(workspace.name);
  }
  if (expected.size) throw new Error(`找不到本地 workspace ${[...expected].join(', ')}`);
  console.log(`[Jobs uni-app postinstall] 已核验 ${packages.length} 个本地私有包和启动资源。`);
}

try {
  verify();
} catch (error) {
  console.error('[Jobs uni-app postinstall]', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
