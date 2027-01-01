import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './workspaces.mjs';

const required = {
  h5: ['index.html', 'static/jobs-container/microapp.html', 'static/jobs-container/offline/worker.js', 'static/jobs-container/theme.js'],
  'mp-weixin': ['app.json', 'app.js', 'theme.json'],
  app: ['manifest.json', 'app-service.js', 'Info.plist'],
};
for (const [platform, entries] of Object.entries(required)) {
  const dir = join(root, 'dist', 'build', platform);
  const files = readdirSync(dir, { recursive: true });
  for (const entry of entries) assert(statSync(join(dir, entry)).size, entry);
  if (platform !== 'app') assert(!files.includes('Info.plist'), platform);
  assert(!files.some(file => /(^|[\\/])(官网|\.项目相关报告)([\\/]|$)/.test(file)), platform);
  const scripts = files.filter(file => file.endsWith('.js')).map(file => readFileSync(join(dir, file), 'utf8'));
  for (const [key, included] of [['jobs.uni.db.', true], ['jobs-uni-indexeddb', platform === 'h5'],
    ['_doc/jobs-uni-database.db', platform === 'app']]) {
    assert.equal(scripts.some(source => source.includes(key)), included, platform + ' → ' + key);
  }
  if (platform === 'mp-weixin') {
    const config = JSON.parse(readFileSync(join(dir, 'app.json')));
    assert.equal(config.darkmode, true);
    assert.equal(config.window.backgroundColor, '@backgroundColor');
    assert.equal(config.window.navigationBarTextStyle, '@navigationBarTextStyle');
  } else if (platform === 'app') {
    const config = JSON.parse(readFileSync(join(dir, 'manifest.json'))).plus;
    assert.deepEqual(readFileSync(join(dir, 'Info.plist')), readFileSync(join(root, 'src', 'Info.plist')));
    assert.equal(config.darkmode, true);
    assert.equal(config.distribute.google.defaultNightMode, 'auto');
    assert.equal(config.distribute.apple.devices, 'universal');
    assert.equal(config.distribute.apple.UIUserInterfaceStyle, 'Automatic');
  }
  console.log(platform, '启动文件、存储实现和资源边界通过');
}
