import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {catalog} from '../../JobsByUniPackages/JobsUniCatalog/src/catalog.ts'
import {readdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'

const check = process.argv[2] === '--check'
assert.ok(process.argv.length === 2 || (check && process.argv.length === 3), 'node .官网/Tools/phone.mjs [--check]')
const root = resolve(import.meta.dirname, '../..')
mkdirSync(join(root, 'build'), {recursive:true})
const stage = mkdtempSync(join(root,'build/phone-'))
process.on('exit', () => rmSync(stage,{recursive:true,force:true}))
const output = join(stage,'export')
execFileSync(process.execPath, [join(root,'node_modules/@dcloudio/vite-plugin-uni/bin/uni.js'),
  'build', '-p', 'h5', '--outDir', output, '--config', join(import.meta.dirname, 'phone-vite.ts')
], {cwd:root,stdio:'inherit'})

const labels = JSON.parse(readFileSync(join(root,'JobsByUniPackages/JobsUniCatalog/src/catalog-localizations.json')))
const localized = (title,lang)=>labels[lang]?.[title]
const source = 'JobsByUniPackages/JobsUniDemos/DemoScreen.vue'

// 目录决定入口。路由对照表只用于查找仓内实现路径，报告正文不随站发布。
const references = new Map()
const table = readFileSync(join(root,'.项目相关报告/uni-app 路由对照表.md'),'utf8')
for (const line of table.split('\n')) {
  const id = line.split('|')[2]?.trim().match(/^\x60([A-Za-z0-9._-]+)\x60$/)?.[1]
  const file = line.match(/\]\(<?\.\.\/((?:src|App|JobsBy\w+Packages)\/[\w./-]+\.(?:vue|js|tsx?))>?\)/)?.[1]
  if (id && file && !file.includes('..') && !references.has(id) && existsSync(join(root,file))) references.set(id,file)
}

const languages = ['zh-TW','bo','en','ja','fr','es','de','ru','ko']
const translations = text => Object.fromEntries(languages.map(lang => {
  const value = localized(text,lang === 'zh-TW' ? 'zh-Hant' : lang)
  return [lang,value]
}).filter(([,value]) => value && value !== text))

const rows = []
function visit(entry,group) {
  const {id,title} = entry
  rows.push({id,title,group,titles:translations(title),source:references.get(id) || source})
  entry.children?.forEach(item=>visit(item,group))
}
for (const group of catalog) for (const entry of group.children) visit(entry,group.title)
assert.equal(rows.length,new Set(rows.map(row=>row.id)).size,'目录 ID 必须唯一')
const groups = Object.fromEntries(catalog.map(({title})=>[title,translations(title)]))
const payload = new Map()
payload.set('routes.js','// 由 Tools/phone.mjs 从工程目录生成。\nwindow.jobsDemoRoutes = (() => {\n  const groups = ' +
  JSON.stringify(groups) + '\n  const routes = ' + JSON.stringify(rows) + '\n  return routes.map(route => ({...route,groups:groups[route.group]}))\n})()\n')

// 子文档只向本地取资源。不向外站提交表单，不请求真实设备权限。
const policy = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; worker-src 'self' data: blob:; form-action 'none'; base-uri 'none'"
const head = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">\n  <script src="../phone.js" data-phone></script>'
const files = readdirSync(output,{recursive:true,withFileTypes:true}).filter(item=>item.isFile()).map(item=>
  join(item.parentPath,item.name).slice(output.length+1).replaceAll('\\','/')
).filter(file=>!file.startsWith('.') && !file.includes('/.') && file !== 'metadata.json')

// 把编译出的单个 IIFE 当作普通脚本加载，避免离线页面的模块跨源限制。
for (const name of files) {
  const bytes = readFileSync(join(output,name))
  if (name === 'static/jobs-bridge.html') {
    // 官网只演练本地回执。正式宿主仍可连接用户部署的引擎。
    const guard = `<meta http-equiv="Content-Security-Policy" content="frame-src 'none'"><style>#connect,#hint{display:none!important}</style>`
    payload.set(name, bytes.toString().replace('<head>', '<head>' + guard))
  } else if (name === 'index.html') {
    payload.set('app.html',bytes.toString().replace('<head>','<head>\n  '+head+'<style>body::after{animation:none!important}</style>')
      .replace('type="module"','defer').replaceAll(' crossorigin',''))
  } else if (name === 'static/jobs-container/microapp.html' || name === 'static/jobs-container/session.html') {
    // file:// 子帧没有可用的 targetOrigin，接收时仍按 WindowProxy 和协议校验。
    let html = bytes.toString().replaceAll('}, host);', "}, host === 'null' ? '*' : host);")
    const theme = readFileSync(join(output,'static/jobs-container/theme.js'),'utf8')
    html = html.replace('<script src="theme.js"></script>', () => '<script>' + theme + '</script>')
    payload.set(name,html)
  } else if (name === 'runtime.js' || name.endsWith('/offline/worker.js')) {
    payload.set(name,bytes.toString().replaceAll('index.html','practice.html'))
  } else {
    payload.set(name.replace('/index.html','/practice.html'),bytes)
  }
}

assert.ok(payload.has('app.html') && payload.get('runtime.js').includes('connectPhone'), '检查官网嵌入入口')
const target = join(root,'.官网/Phone')
const paths = [...payload.keys()].sort()
payload.set('assets.json',JSON.stringify(paths,null,2)+'\n')
for (const [name,data] of payload) {
  assert.ok(!name.includes('..') && !name.includes('\\') && !name.startsWith('/'), name)
  if (typeof data === 'string') assert.ok(!data.includes(root) && !data.includes('sourceMappingURL=file:'))
  const file = join(target,name)
  if (existsSync(file) && readFileSync(file).equals(Buffer.from(data))) continue
  assert.ok(!check,'官网应用需要刷新：' + name)
  mkdirSync(resolve(file,'..'),{recursive:true})
  writeFileSync(file,data)
}
console.log(catalog.length+' 组，'+rows.length+' 条路由，'+paths.length+' 个文件')
