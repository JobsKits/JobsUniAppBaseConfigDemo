import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// 从宿主按包名解析，连同依赖编译，避免测试依赖 Node 的 TS 剥离行为。
export async function loadPackage(name) {
  const { outputFiles } = await build({
    absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
    entryPoints: [name],
    platform: 'node',
    bundle: true,
    format: 'esm',
    write: false,
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
}
