import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { packagesDir } from '../workspaces.mjs';
import { directory, items, readme, rules } from './Content.mjs';
import { render } from './Render.mjs';
import { checksums, record } from './Integrity.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const browser = await chromium.launch({ channel: process.env.JOBS_BROWSER_CHANNEL || 'chrome' });
try {
  const page = await browser.newPage({ offline: true });
  await page.addScriptTag({ path: join(here, 'node_modules/mermaid/dist/mermaid.min.js') });
  const files = new Map();
  function emit(dir, name, content) {
    files.set(join(dir, '.官网', name), content);
  }
  for (const item of items) {
    const charts = await page.evaluate(async graphs => {
      const svgs = [];
      for (const [index, graph] of graphs.entries()) {
        mermaid.initialize({
          startOnLoad: false, htmlLabels: false, securityLevel: 'strict', theme: 'base',
          deterministicIds: true, deterministicIDSeed: 'uni',
          flowchart: { htmlLabels: false, padding: 14, useMaxWidth: true },
          themeVariables: {
            primaryColor: '#e3f9f6', primaryBorderColor: '#008777',
            primaryTextColor: '#123747', lineColor: '#298e87', fontFamily: 'sans-serif',
          },
        });
        const { svg } = await mermaid.render('jobsDiagram' + index, graph);
        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        if (doc.documentElement.localName !== 'svg' || doc.querySelector('script,foreignObject')) {
          throw Error('图表不可用 ' + graph);
        }
        svgs.push(doc.documentElement.outerHTML);
      }
      return svgs;
    }, item.graphs);
    files.set(join(item.dir, 'README.md'), readme(item));
    files.set(join(item.dir, 'AGENTS.md'), rules(item));
    emit(item.dir, 'index.html', render(item, charts));
  }
  const [bundle] = (await build({
    entryPoints: [join(here, 'Reader.js')], bundle: true, minify: true,
    format: 'iife', write: false, target: 'es2020', legalComments: 'inline',
  })).outputFiles;
  files.set(join(packagesDir, 'README.md'), directory());
  emit(packagesDir, 'index.html', render());
  emit(packagesDir, 'Reader.js', bundle.contents);
  emit(packagesDir, 'Site.css', readFileSync(join(here, 'Site.css')));
  emit(packagesDir, 'Three.LICENSE.txt', readFileSync(join(here, 'node_modules/three/LICENSE')));
  for (const [path, content] of files) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  writeFileSync(record, JSON.stringify(checksums(), null, 2) + '\n');
  console.log('组件文档与离线站点已同步', items.length, '个包，', files.size, '个文件。');
} finally {
  await browser.close();
}
