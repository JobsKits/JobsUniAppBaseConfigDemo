import { items, groups, repo, title, environment, install, storage, evidence } from './Content.mjs';

// 仅转换清单中的正式版本范围。精确版本、路径和其他来源按原值展示。
function versionRange(value) {
  const intervals = value.split(/\s*\|\|\s*/).map(part => {
    const bounds = part.match(/^(?:(>=?)\s*(\d+(?:\.\d+){0,2}))?\s*(?:(<=?)\s*(\d+(?:\.\d+){0,2}))?$/);
    if (bounds && (bounds[1] || bounds[3])) {
      const [, left, min, right, max] = bounds;
      return `${left === '>=' ? '[' : '('}${min ?? '−∞'}, ${max ?? '+∞'}${right === '<=' ? ']' : ')'}`;
    }
    const npm = part.match(/^([~^])(\d+)\.(\d+)\.(\d+)$/);
    if (!npm) return null;
    const [, op, major, minor, patch] = npm;
    const upper = op === '^' && major !== '0' ? `${Number(major) + 1}.0.0`
      : op === '~' || minor !== '0' ? `${major}.${Number(minor) + 1}.0`
      : `0.0.${Number(patch) + 1}`;
    return `[${part.slice(1)}, ${upper})`;
  });
  return intervals.includes(null) ? value : intervals.join(' ∪ ');
}

const env = environment(versionRange);

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external = 'target="_blank" rel="noopener noreferrer"';
const link = (href, label) => `<a href="${esc(href)}" ${external}>${esc(label)} ↗</a>`;
const text = value => `<span data-i18n>${value}</span>`;
const metric = (value, label) => `<div><strong>${value}</strong>${text(label)}</div>`;
const button = (action, label, icon) => `<button type="button" data-aria="${label}" data-${action}>${icon}</button>`;

function code(value, label, open = true) {
  return `<div class="sample">${button('copy','复制',text('复制'))}
  <details${open ? ' open' : ''}><summary>${label}</summary><pre><code>${esc(value)}</code></pre></details></div>`;
}

function diagram(svg, source) {
  return `<div class="diagram">
    <div class="tools">${button('plus','放大','＋')}${button('minus','缩小','−')}${button('reset','复位','↺')}<output>100%</output></div>
    <div class="viewport" tabindex="0" aria-label="Mermaid · + / − / 0 / ← ↑ ↓ →">${svg}</div>
    ${code(source, 'Mermaid', false)}
  </div>`;
}

function directory() {
  const counts = groups.map(group => items.filter(i => i.group === group).length);
  // 扇区边界和文字锚点共用累计数量，界面筛选不改变总目录分母。
  let start = 0;
  const labels = counts.map((count, i) => {
    if (!count) return '';
    const angle = (start + count / 2) * 2 * Math.PI / items.length;
    start += count;
    const x = (50 + 33 * Math.sin(angle)).toFixed(3);
    const y = (50 - 33 * Math.cos(angle)).toFixed(3);
    const share = Math.round(count * 1000 / items.length) / 10;
    return `<span class="slice" role="listitem" style="left:${x}%;top:${y}%">${text(groups[i])}<b>${count}</b> <span>${share}%</span></span>`;
  }).join('');
  const filters = ['全部', ...groups].map((g, i) => `<button data-group="${g}" aria-pressed="${i === 0}">${text(g)} <b>${i ? counts[i-1] : items.length}</b></button>`).join('');
  const cards = items.map(i => `<a data-card="${i.group}" href="../${i.folder}/.官网/index.html" ${external}>
    <span class="package">${i.pkg.name}</span><strong data-i18n>${i.title}</strong>
    <span data-summary lang="zh-CN">${i.use}</span><span class="api">${i.api} <b>↗</b></span>
  </a>`).join('');
  const first = counts[0] * 100 / items.length;
  const second = first + counts[1] * 100 / items.length;
  return `<div class="filters">
    <div class="ring" style="--one:${first}%;--two:${second}%" role="list" data-aria="组件索引">
      <b class="total" aria-hidden="true">${items.length}</b>${labels}
    </div>
    <div class="categories">${filters}</div>
    <label>⌕ <input type="search" data-aria="筛选组件" data-placeholder="搜索包名或功能"></label>
  </div><div class="cards">${cards}</div><p id="empty" hidden data-i18n>未找到匹配组件</p>`;
}

function details(item, charts) {
  const deps = item.dependencies.map(d => link(d.href, d.name + ' ' + versionRange(d.version))).join('　');
  return [
    ['environment', '运行环境', `<div class="metrics">${metric(item.pkg.version, '版本')}${metric(item.platforms,'适用平台')}${metric(item.dependencies.length, '直接依赖')}</div>
      <p lang="zh-CN">${env}</p>${deps ? '<p class="deps">' + deps + '</p>' : ''}<p lang="zh-CN">${item.limit}</p>`],
    ['usage', '接入示例', `<p lang="zh-CN">${install}</p>${code(item.example, item.lang === 'vue' ? 'Vue' : 'TypeScript')}
      <p lang="zh-CN">${link(repo + '/blob/main/' + item.source, item.source.split('/').at(-1))}　${link(repo + '/tree/main/JobsByUniPackages/' + item.folder, item.folder)}</p>`],
    ['architecture', '架构与流程', charts.map((chart, n) => diagram(chart, item.graphs[n])).join('')],
    ['score','工程评分',`<div class="scores"><strong>${item.score}<small> / 100</small></strong>
      <div>${item.scores.map(([label, score, max, why]) => `<div class="line"><b data-i18n>${label}</b><span>${score} / ${max}</span><span lang="zh-CN">${score === max ? why : '<mark>' + why + '</mark>'}</span></div>`).join('')}</div></div>
      <p lang="zh-CN">${evidence} ${link(repo + '/blob/main/Tests/' + item.test + '.test.mjs', item.test + '.test.mjs')}</p>`],
    ['storage','数据库与版本',`<p lang="zh-CN">${item.data}</p><p lang="zh-CN">${storage}</p>`]
  ];
}

export function render(item, charts) {
  const prefix = item ? '../../.官网/' : './';
  const home = item ? '<a href="../../.官网/index.html" ' + external + '>' + text('组件目录') + ' ↗</a>' : '';
  const name = item?.folder || title;
  const body = item ? details(item, charts) : [
    ['directory', '组件索引', directory()],
    ['environment','运行环境',`<p lang="zh-CN">${env}</p><p lang="zh-CN">${install}</p>${code('npm ci\nnpm run check:all\nnpm run test:h5','Shell')}<p lang="zh-CN">${evidence}</p>`],
    ['storage','数据库与版本',`<p lang="zh-CN">${items.find(i => i.key === 'storage').data}</p><p lang="zh-CN">${items.find(i => i.key === 'demos').data}</p>
       <p lang="zh-CN">${storage}</p>${link('../JobsUniStorage/.官网/index.html#storage', 'JobsUniStorage')}`],
  ];
  const hero = item ? `<p class="package">${item.pkg.name}　v${item.pkg.version}</p><h1>${name}</h1><h3 data-i18n>${item.title}</h3><p data-summary lang="zh-CN">${item.use}</p>
    <a class="go" href="#usage">${text('接入示例')} ↓</a>` :
    `<h1>uni-app<br><span data-i18n>组件目录</span></h1>
      <p data-i18n>按功能查找私有包、接入示例和测试结果。</p>
      <a class="go" href="#directory">${text('组件索引')} ↓</a>`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title>
<script>{
  let mode
  try { mode = localStorage.getItem('jobs.uni.docs.theme') } catch {}
  document.documentElement.dataset.theme = ['light','dark'].includes(mode) ? mode
    : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}</script>
<link rel="stylesheet" href="${prefix}Site.css">
<script defer src="${prefix}Reader.js"></script>
</head>
<body data-key="${item?.key || 'index'}">
<header><div class="top wrap"><a class="brand" href="#top"><i aria-hidden="true"></i><span>${name}</span></a>
<div class="prefs"><select id="theme" aria-label="主题"></select><select id="language" aria-label="语言"></select></div></div>
<div class="wrap rail">${home}<nav>${body.map(([id, label]) => `<a href="#${id}" data-i18n>${label}</a>`).join('')}</nav></div></header>
<main id="top"><div class="hero"><div class="wrap spread"><div class="lead">${hero}</div>
<figure><div id="scene"></div><figcaption>${text('模型为交互示意')}　←　${text('切换模型')}　→</figcaption></figure>
</div></div>
<div class="wrap body">${body.map(([id, label, html]) => `<section id="${id}"><h2 data-i18n>${label}</h2>${html}</section>`).join('\n')}</div></main>
<footer class="wrap">${link(repo, 'JobsUniAppBaseConfigDemo')} · ${link('https://threejs.org/', 'Three.js r180')} · ${link('https://mermaid.js.org/', 'Mermaid 11.17.2')}</footer>
<aside>${button('top','返回页首','↑')}${button('bottom','跳至页尾','↓')}</aside>
</body></html>\n`;
}
