import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));
export const packagesDir = join(root, 'JobsByUniPackages');
export const manifest = dir => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
export const app = manifest(root);

export function workspaces() {
  const expected = new Set(Object.keys(app.dependencies).filter(key => key.startsWith('@jobs-uni/')));
  const resolve = createRequire(join(root, 'package.json')).resolve;
  const packages = new Map();
  if (!app.private || !expected.size) throw Error('应用必须私有且声明本地包。');
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (entry.name === '.官网' || entry.name.startsWith('.') || !entry.isDirectory()) continue;
    const dir = join(packagesDir, entry.name);
    const pkg = manifest(dir);
    const { name, version } = pkg;
    if (!entry.name.startsWith('JobsUni') || !expected.delete(name)
      || pkg.private !== true || app.dependencies[name] !== version) {
      throw Error(entry.name + ' 必须是应用直接引用且版本一致的私有 workspace。');
    }
    const main = realpathSync(join(dir, pkg.main));
    if (!main.startsWith(realpathSync(dir) + sep) || realpathSync(resolve(name)) !== main) {
      throw Error(name + ' 未解析到本包入口。');
    }
    const exports = typeof pkg.exports === 'string' ? { '.': pkg.exports } : pkg.exports;
    for (const [id, path] of Object.entries(exports)) {
      const target = realpathSync(join(dir, path));
      if (!target.startsWith(realpathSync(dir) + sep) || realpathSync(resolve(name + id.slice(1))) !== target) {
        throw Error(name + ' 的公开入口无效 ' + id);
      }
    }
    packages.set(name, { dir, folder: entry.name, pkg, exports });
  }
  if (expected.size) throw Error('找不到本地 workspace ' + [...expected].join(', '));

  const checked = new Set();
  function check(name, stack) {
    if (checked.has(name)) return;
    if (stack.includes(name)) throw Error('循环依赖 ' + [...stack, name].join(' → '));
    const { pkg } = packages.get(name);
    for (const [dep, version] of Object.entries(pkg.dependencies ?? {})) {
      if (!dep.startsWith('@jobs-uni/')) continue;
      if (packages.get(dep)?.pkg.version !== version) throw Error(name + ' 依赖版本错误 ' + dep);
      check(dep, [...stack, name]);
    }
    checked.add(name);
  }
  for (const name of packages.keys()) check(name, []);
  return packages;
}
