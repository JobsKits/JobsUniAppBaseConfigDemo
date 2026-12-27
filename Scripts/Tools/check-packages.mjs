import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { build } from 'vite';
import vue from '@vitejs/plugin-vue';
import { parse } from 'vue/compiler-sfc';
import ts from 'typescript';
import { app, root, workspaces } from './workspaces.mjs';

const packages = workspaces();
const used = new Set();

function checkSource(dir, pkg) {
  const allowed = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})]);
  const imported = new Set();
  for (const file of readdirSync(join(dir, 'src'), { recursive: true }).map(f => join(dir, 'src', f))
    .concat(readdirSync(dir).filter(f => f.endsWith('.vue')).map(f => join(dir, f)))) {
    if (!/\.(ts|vue)$/.test(file)) continue;
    let source = readFileSync(file, 'utf8');
    if (file.endsWith('.vue')) {
      const { descriptor } = parse(source, { filename: file });
      source = [descriptor.script?.content, descriptor.scriptSetup?.content].join('\n');
    }
    for (const { fileName: id } of ts.preProcessFile(source, true, true).importedFiles) {
      const label = relative(root, file) + ' → ' + id;
      if (id.startsWith('.')) {
        assert(!relative(dir, resolve(dirname(file), id)).startsWith('..'), '跨包相对引用 ' + label);
        continue;
      }
      const name = id.split('/').slice(0, id.startsWith('@') ? 2 : 1).join('/');
      assert(allowed.has(name) || (file.endsWith('.d.ts') && pkg.devDependencies?.[name]), '未声明依赖 ' + label);
      imported.add(name);
      if (packages.has(name)) {
        assert(Object.hasOwn(packages.get(name).exports, '.' + id.slice(name.length)), '非公开入口 ' + label);
        used.add(name);
      }
    }
  }
  if (dir !== root) {
    for (const name of allowed) {
      if (name !== 'vue') assert(imported.has(name), pkg.name + ' 存在多余依赖 ' + name);
    }
  }
}

// 临时宿主只含该包源码和声明的依赖，不挂载工程根目录。
function install(name, host, installed) {
  if (installed.has(name)) return;
  installed.add(name);
  const { dir, pkg, exports } = packages.get(name);
  const dest = join(host, 'node_modules', name);
  mkdirSync(dest, { recursive: true });
  for (const file of new Set(['package.json', 'src', ...Object.values(exports).filter(f => !f.startsWith('./src/'))])) {
    cpSync(join(dir, file), join(dest, file), { recursive: true });
  }
  for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies })) {
    if (packages.has(dep)) {
      install(dep, host, installed);
    } else {
      const local = join(dir, 'node_modules', dep);
      const target = join(dest, 'node_modules', dep);
      mkdirSync(dirname(target), { recursive: true });
      symlinkSync(existsSync(local) ? local : join(root, 'node_modules', dep), target, 'junction');
    }
  }
}

async function compile(name, info) {
  const host = mkdtempSync(join(tmpdir(), 'jobs-uni-'));
  try {
    install(name, host, new Set());
    const entry = join(host, 'main.ts');
    const lines = Object.keys(info.exports).map((id, i) =>
      "export * as api" + i + " from '" + name + id.slice(1) + "';");
    writeFileSync(entry, lines.join('\n'));
    const [bundle] = await build({
      root: host, configFile: false, publicDir: false, logLevel: 'error',
      plugins: [vue({ template: { transformAssetUrls: false } })],
      build: {
        write: false, minify: false,
        lib: { entry, formats: ['es'], fileName: 'index' },
        rollupOptions: { external: ['vue'], onwarn(warning, warn) {
          if (warning.code === 'UNRESOLVED_IMPORT') throw Error(warning.message);
          warn(warning);
        } },
      },
    });
    const output = bundle.output.find(item => item.isEntry);
    assert.equal(output.exports.length, lines.length, name);
    console.log(name, '→', output.exports.length, '个入口，', Buffer.byteLength(output.code), 'bytes');
  } finally {
    rmSync(host, { recursive: true, force: true });
  }
}

checkSource(root, app);
for (const info of packages.values()) checkSource(info.dir, info.pkg);
for (const [name, info] of packages) {
  assert(used.has(name), '未接入实际源码 ' + name);
  await compile(name, info);
}
