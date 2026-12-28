import { basename, join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { withLineCount, smudgeMarkdown } from '../../../.jobs-markdown-toc/MarkdownToc.mjs';
import { app, root } from '../workspaces.mjs';
import { components } from './Catalog.mjs';

export const repo = 'https://github.com/JobsKits/JobsUniAppBaseConfigDemo';
export const pages = 'https://jobskits.github.io/JobsUniAppBaseConfigDemo/';
export const title = 'uni-app/JobsByUniPackages';
export function environment(format) {
  return `Node.js ${format(app.engines.node)}，Vue ${format(app.dependencies.vue)}，TypeScript ${format(app.devDependencies.typescript)}，uni-app ${format(app.dependencies['@dcloudio/uni-app'])}。其余版本组合未验证。`;
}
const env = environment(version => version);
export const install = '在工程根目录执行 npm ci，再运行 npm run dev:h5。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。';
export const evidence = '2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。';
export const storage = '文档站仅用 localStorage 记录主题和语言。同一来源的组件目录与子站同步主题，项目依赖图谱和应用各自保存偏好。未选择时跟随系统，存储不可用时只在本页生效。站点不访问应用业务库。';
export const items = components();
const byName = new Map(items.map(item => [item.pkg.name, item]));
const read = path => existsSync(path) ? smudgeMarkdown(readFileSync(path, 'utf8').replaceAll('\r\n', '\n')) : '';
const nav = '<a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>';
const end = '<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>';
const cover = '![Jobs出品，必属精品](https://picsum.photos/1500/400)';
const intro = heading => `# ${heading}\n\n${cover}\n\n[toc]\n\n---\n\n## 🔥 <span id="前言">前言</span>\n\n`;
const heading = (n, id, text) => `## ${'一二三四五六七八九十'[n - 1]}、<span id="${id}">${text}</span> ${nav}`;
const block = (lang, code) => ['```' + lang, code, '```'].join('\n');
const mono = value => '`' + value + '`';
const platforms = 'H5 / 微信小程序 / App 离线资源';
const docs = 'Scripts/Tools/ComponentSites/Catalog.mjs';
export const groups = ['界面', '基础能力', '应用'];

const exercised = {
  'advanced-list': '进阶消息网格切换', 'media-source-sheet': '打开来源菜单并取消', 'media-grid': '切换编辑并保留原有条目', shell: '三态主题、系统明暗往返、设置与弹层切换、11 种语言及刷新恢复',
  barcode: '逐码元比对，ZXing 3.5.4 从三张实屏截图解码回原文', 'text-archive': '压缩、解压与损坏提示', validation: '证件校验与验证码',
  storage: 'IndexedDB、uni Storage 增改查删和 SQLite 平台提示', diagnostics: '侧栏日志入口与空态',
  touch: '触控推页', catalog: '11 种语言的目录查找与标题', demos: '逐项进入 170 条路由并返回',
};

for (const item of items) {
  const { folder, source, key, pkg, deps, test, flow } = item;
  if (!readFileSync(join(root, source), 'utf8').includes(pkg.name) || !existsSync(join(root, 'Tests', test + '.test.mjs'))) {
    throw Error('请核实调用方与测试 ' + folder);
  }
  item.lang = item.example.includes('<template>') ? 'vue' : 'ts';
  item.platforms = platforms;
  item.dependencies = Object.entries(deps).map(([name, version]) => ({
    name, version, folder: byName.get(name)?.folder,
    href: byName.has(name) ? '../../' + byName.get(name).folder + '/.官网/index.html'
      : name === '@jobs/mobile-db' ? repo + '/tree/main/Packages/JobsMobileDB'
      : 'https://www.npmjs.com/package/' + name,
  }));
  item.graphs = [
    'flowchart LR\n  A["' + basename(source) + '"] --> B["' + pkg.name + '"]\n  B --> C["' + item.api + '"]',
    'flowchart LR\n  ' + flow.map((label, i) => `N${i}["${label}"]`).join(' --> '),
  ];
  item.scores = [
    ['包边界', 20, 20, '私有声明、版本、导出和依赖方向检查通过'],
    ['组件测试', 30, 30, item.proof],
    ['构建接入', 25, 25, '隔离宿主打包及 H5、微信小程序、App 资源编译通过'],
    ['H5 实屏', exercised[key] ? 10 : 0, 10, exercised[key] || '本次未单独实点该组件的完整交互'],
    ['设备验证', 0, 15, item.limit.split('。').filter(Boolean).at(-1)],
  ];
  item.score = item.scores.reduce((sum, row) => sum + row[1], 0);
}

export function readme(item) {
  const { dir, folder, source, lang, example, graphs, score, scores, pkg } = item;
  const start = '<!-- jobs-uni:begin -->';
  const finish = '<!-- jobs-uni:end -->';
  const original = read(join(dir, 'README.md')) || intro(folder);
  const parts = original.split(start);
  if (parts.length > 2 || parts.length !== original.split(finish).length || parts[0].includes(finish)) {
    throw Error('无效的文档边界 ' + folder);
  }
  let head = parts[0].trimEnd();
  if (head.endsWith(end)) head = head.slice(0, -end.length).trimEnd();
  if (!head.includes('[toc]') || head.includes(end)) throw Error('请先核对文档目录及页尾 ' + folder);
  let n = (head.match(/^## [一二三四五六七八九十]、/gm) || []).length;
  const tail = parts[1]?.split(finish)[1]?.trim() || end;
  const deps = item.dependencies.map(d => `[${mono(d.name)}](${d.folder ? '../' + d.folder + '/README.md' : d.href}) ${mono(d.version)}`).join('、');
  return withLineCount(`${head}

${start}
${heading(++n, 'integration', '环境与接入')}

${item.use}

[本地官网](./.官网/index.html) · [Pages 预定地址](${pages}${folder}/官网/) · [组件目录](../README.md) · [维护规约](./AGENTS.md)

- [私有包](./package.json) ${mono(pkg.name)} ${mono(pkg.version)}，${platforms}。${deps ? '直接依赖 ' + deps : '无直接运行依赖'}。
- ${env.replace('Node.js', '[**Node.js**](https://nodejs.org/)').replace('Vue ', '[**Vue**](https://vuejs.org/) ').replace('TypeScript', '[**TypeScript**](https://www.typescriptlang.org/)').replace('uni-app', '[**uni-app**](https://uniapp.dcloud.net.cn/)')}
- ${install.replace('npm ci', mono('npm ci')).replace('npm run dev:h5', mono('npm run dev:h5'))} [实际调用](../../${source}) · [公开入口](./src/index.ts)

${block(lang, example)}

${item.limit}

${heading(++n, 'architecture', '架构与流程')}

${graphs.map(graph => block('mermaid', graph)).join('\n\n')}

${heading(++n, 'storage', '数据库与版本')}

${item.data} ${storage}

${heading(++n, 'score', '工程评分')}

**${score}/100**　[测试源码](../../Tests/${item.test}.test.mjs) · [验收口径](../README.md#checks)

| 分项 | 实得 / 满分 | 依据与失分项 |
| --- | ---: | --- |
${scores.map(([label, points, max, detail]) => `| ${label} | ${points} / ${max} | ${points < max ? '<strong style="color:#a40000;background:#fff0a3">' + detail + '</strong>' : detail} |`).join('\n')}

${evidence}
${finish}

${tail}
`, true);
}

export function rules(item) {
  return withLineCount(`${intro(item.folder + ' 维护规约')}${item.use}

${heading(1, 'contract', '接口与验收')}

- 从 ${mono(item.pkg.name)} 的[公开入口](./src/index.ts)接入，核对[真实使用方](../../${item.source})和[测试](../../Tests/${item.test}.test.mjs)。${item.limit}
- ${item.data} 改动先补正常、异常和边界断言。${item.proof}需保留。
- 同步[说明源](../../${docs})、[README](./README.md)、[官网](./.官网/index.html)及[总目录](../README.md)。在宿主根执行 ${mono('npm run check:all')}，重建官网并逐站离线检查，更新评分的日期、实测项和失分原因。遵循[项目规约](../../AGENTS.md)。

${end}
`, true);
}

export function directory() {
  return withLineCount(`${intro(title)}[**uni-app**](https://uniapp.dcloud.net.cn/) 在本仓用 [**npm workspaces**](https://docs.npmjs.com/cli/using-npm/workspaces) 管理 ${items.length} 个私有源码包。[打开离线官网](./.官网/index.html) · [Pages 预定地址](${pages}官网/) · [宿主](../README.md)

${heading(1, 'components', '组件索引')}

目录环图中央显示全部包数，每个扇区标明该分类的包数和占比。分组与搜索仅筛选下方卡片，环图始终按完整清单统计。

| 分类 | 组件与接入示例 | 本地官网 | 公开包 | 评分 |
| --- | --- | --- | --- | ---: |
${items.map(i => `| ${i.group} | [${i.title}](./${i.folder}/README.md) | [${i.folder}](./${i.folder}/.官网/index.html) | ${mono(i.pkg.name)} | ${i.score}/100 |`).join('\n')}

${heading(2, 'checks', '接入与验收')}

${env} ${install} 只导入公开入口，依赖 UI 的宿主提供主题和平台能力。应用层的演示包依赖宿主资源。外部本地包 [JobsMobileDB](../Packages/JobsMobileDB/README.md) 由宿主提供，不计入自建工作区。

${block('ts', catalogExample())}

${evidence} 三端编译、浏览器验证和真机分别计分。详见每个包的用例和限制。架构、调用、版本及评分从[说明源](../${docs})同步，维护方式见[脚本](../Scripts/Tools/ComponentSites/README.md)。Pages 地址供部署使用，不代表已上线。

${end}
`, true);
}
function catalogExample() { return items.find(item => item.key === 'barcode').example; }
