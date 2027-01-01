import { workspaces } from '../workspaces.mjs';

const sections = 'JobsByUniPackages/JobsUniDemos/src/Sections/';
const catalog = {
  'advanced-list': {
    title: '进阶列表', group: '界面', api: 'JobsAdvancedListModel',
    use: '为消息列表提供多选、置顶、侧滑操作和删除确认。可切换网格并替换单元格与页脚。',
    example: `import { JobsAdvancedListModel, JobsAdvancedListConfig } from '@jobs-uni/advanced-list'

const model = new JobsAdvancedListModel()
  .byEntries([{ id: 1, title: '消息' }])
  .byPinning(1, true)
const config = new JobsAdvancedListConfig().byGrid(true)
console.log(model.entries, config.grid)`,
    flow: ['消息条目', 'byEntries', 'byPinning', '置顶与选中状态'],
    source: sections + 'shared/SocialLab.vue', test: 'ui-packages', proof: '置顶排序、禁用编辑、切换网格与删除空态',
    limit: '列表默认启用勾选和长按，网格默认关闭。页面提供翻译与关闭回调。实机侧滑手感待验。',
    data: '响应式数组由页面持有。关闭列表不会写入数据库，销毁页面后释放示例。'
  },
  barcode: {
    title: '二维码与条形码', group: '基础能力', api: 'encodeQRCode',
    use: '将文本转为二维码布尔矩阵或 Code 128 码元串。画布尺寸、留白和标志由调用方决定。',
    example: `import { encodeQRCode, encodeCode128 } from '@jobs-uni/barcode'

const cells = encodeQRCode('你好，uni-app', 'M')
const bars = encodeCode128('JOBS-2025-10-18')
console.log(cells.length, bars.length)`,
    flow: ['文本', 'UTF-8 或 ASCII', '编码器', '矩阵或 01 串'],
    source: sections + 'utilities/BarcodeDemo.vue', test: 'utilities', proof: 'UTF-8 字节、纠错等级、码元和非法输入',
    limit: '二维码默认 M，带标志示例用 H。Code 128 限非空 ASCII。绘制时保持每个码元等宽，留足两侧空白。设备扫码识读率待验。',
    data: '编码在内存中完成，无文件、存储写入或远程请求。'
  },
  catalog: {
    title: '目录与路由查找', group: '应用', api: 'findCatalogEntry',
    use: '从首页分组查找子目录和叶子，按系统候选或指定语言翻译目录文字，并将五个旧数据库入口归一。',
    example: `import { findCatalogEntry, translateCatalogText } from '@jobs-uni/catalog'

const item = findCatalogEntry('FMDBDemoVC')
if (item) console.log(item.id, translateCatalogText(item.title, 'en'))`,
    flow: ['路由 ID', 'canonicalCatalogId', '按 ID 查找', '目录项或 undefined'],
    source: 'src/pages/demo/index.vue', test: 'catalog', proof: '目录唯一性、叶子分发与五条历史路由',
    limit: '库返回目录项，页面负责跳转。Unity、Flutter 入口保留原 ID。仅在同级 RN 工程存在时比对共用分组。全语言目录真机排版待验。',
    data: '目录和译文来自包内源码。索引驻留内存，历史和置顶由 Shell 保存。'
  },
  demos: {
    title: '演示页面分发', group: '应用', api: 'DemoScreen',
    use: '在同一个详情页内按目录 ID 分发各类实验。页面文案跟随宿主语言，未接入的条目显示来源和待移植提示。',
    example: `<script setup lang="ts">
import DemoScreen from '@jobs-uni/demos/DemoScreen.vue'
import { findCatalogEntry } from '@jobs-uni/catalog'
import { supportsDemo } from '@jobs-uni/demos'

const item = findCatalogEntry('TimerDemoVC')
</script>
<template>
  <DemoScreen v-if="item && supportsDemo(item.id)" :entry="item" />
</template>`,
    flow: ['目录项', 'supportsDemo', 'demoRoutes', '页面或待移植提示'],
    source: 'src/pages/demo/index.vue', test: 'core', proof: '计时页分发、部分实现与未知路由拒绝',
    limit: '这是应用装配包。需宿主提供 src/static、主题样式、@jobs/mobile-db 与 H5 构建插件。JobsRemoteKits、微应用及离线示例从宿主接收外观。Unity 和 Flutter 在 H5 与 App 使用 static/jobs-bridge.html，小程序仅演练消息。TraitChange 仅在预览卡片模拟其他外观。CONNECT、TRACE 为部分实现。全路由真机交互待验。',
    data: '分发不写库。子页分别使用 uni Storage、IndexedDB 或 App SQLite。JobsMobileDB 0.1.0-dev 单独使用 H5 OPFS 和 SQLite 3.53.0，插件仅在 H5 加载。'
  },
  diagnostics: {
    title: '脚本错误记录', group: '基础能力', api: 'saveDiagnostic',
    use: '把异常和未处理的异步拒绝记录在本机，供侧栏查看、复制和清空。相同首行在一秒内去重。',
    example: `import { saveDiagnostic, readDiagnostics } from '@jobs-uni/diagnostics'

saveDiagnostic('error', new Error('示例请求失败'))
console.log(readDiagnostics()[0]?.message)`,
    flow: ['脚本错误', '提取首行', '去重与限长', '本机记录'],
    source: 'src/App.vue', test: 'core', proof: '去重、截断、容量、损坏记录与存储不可用',
    limit: '每条保留首行最多 600 个字符。不要传入凭据。原生崩溃由宿主单独处理。设备异常回调待验。',
    data: 'uni Storage 键 jobs.uni.shell.diagnostics.v1，最多 24 条，默认空。重启可读，clearDiagnostics 删除本机键。'
  },
  'media-grid': {
    title: '媒体九宫格', group: '界面', api: 'JobsMediaGrid',
    use: '以三列展示图片、动图和视频。编辑时可添加、换位与删除，只读时点按预览。',
    example: `<script setup lang="ts">
import { ref } from 'vue'
import { JobsMediaGrid, type MediaGridItem } from '@jobs-uni/media-grid'

const items = ref<MediaGridItem[]>([])
</script>
<template>
  <JobsMediaGrid :items="items" editing @change="items = $event" />
</template>`,
    flow: ['媒体数组', '最多 9 项', '点按或拖动', '预览或 change'],
    source: sections + 'basic-navigation/MediaGridDemo.vue', test: 'ui-packages', proof: '九项上限、原数组保护、添加入口的显示条件',
    limit: '默认只读，预览默认静音。缺少 chooseMedia 时回退到图片。相机、视频播放与触感待真机验证。',
    data: '资源由宿主持有。H5 临时对象 URL 随组件卸载释放，组件本身不写库。'
  },
  'media-source-sheet': {
    title: '媒体来源菜单', group: '界面', api: 'JobsMediaSourceSheet',
    use: '将相册、拍照和取消组合为底部菜单，向宿主返回选择或关闭事件。',
    example: `<script setup lang="ts">
import { ref } from 'vue'
import { JobsMediaSourceSheet, type JobsMediaSource } from '@jobs-uni/media-source-sheet'

const open = ref(true)
function choose(source: JobsMediaSource) {
  open.value = false
  console.log(source)
}
</script>
<template>
  <JobsMediaSourceSheet :open="open" gallery="相册" camera="拍照" cancel="取消"
    @choose="choose" @dismiss="open = false" />
</template>`,
    flow: ['open', '底部菜单', '点按来源或取消', 'choose 或 dismiss'],
    source: sections + 'shared/AvatarCarousel.vue', test: 'ui-packages', proof: '开关状态、三项按钮和自定义翻译',
    limit: '相册与相机分别返回 gallery 和 camera。宿主控制开关、申请权限并取回文件。真机安全区与授权待验。',
    data: '没有持久化状态，关闭由宿主更新 open，组件不接触实际文件。'
  },
  shell: {
    title: '主题与偏好', group: '应用', api: 'setPreference',
    use: '共享语言、主题、首页顺序、浮钟与搜索记录。按路由去重最近使用。通过 scheme 读取生效外观，shellStyle 提供控件配色。',
    example: `import { initializePreferences, setPreference, scheme } from '@jobs-uni/shell'

initializePreferences()
setPreference('theme', 'system')
console.log(scheme.value)`,
    flow: ['启动或返回前台', '恢复偏好', '解析系统外观', '响应式更新'],
    source: 'src/pages/settings/index.vue', test: 'core', proof: '旧 ID 合并、主题跟随与锁定、搜索去重和限长。Tests/theme.test.mjs 另核对颜色对比度和宿主主题恢复',
    limit: '支持 11 种语言。默认跟随系统，手动白天或黑夜优先。启动时初始化一次，回到前台调用 refreshSystemAppearance。嵌入页使用宿主生效外观。仅局部预览需要显式选择 lightColors 或 darkColors。原生系统弹层与状态栏待真机验证。',
    data: 'uni Storage 键 jobs.uni.shell.prefs.v1，最近访问最多 25 条，搜索最多 16 条。进程重启时恢复。'
  },
  storage: {
    title: '三端记录存储', group: '基础能力', api: 'createUniStorageDatabase',
    use: '通过同一套增删改查和年龄筛选接口，访问键值数据、浏览器对象仓或原生 SQL 表。',
    example: `import { createUniStorageDatabase } from '@jobs-uni/storage'
import { legacyStorageDemoIds } from '@jobs-uni/catalog'

const db = createUniStorageDatabase(uni, legacyStorageDemoIds)
db.list(18).then(rows => console.log(rows.length))`,
    flow: ['平台 API', '创建适配器', '校验记录与年龄', '持久化或抛错'],
    source: sections + 'database/StorageLab.vue', test: 'storage', proof: '历史数据合并、重复 ID、年龄边界、SQLite 内存引擎与桥接桩、Chrome IndexedDB 读写',
    limit: '年龄为 0 至 150 的整数。只在 H5 注入 indexedDB 与 IDBKeyRange，只在启用 SQLite 模块的 App 注入 plus.sqlite。原生文件与设备读写待验。',
    data: 'uni Storage 使用 jobs.uni.db.UniStorageDemo，缺键时按传入的旧 ID 合并且保留源键。H5 使用 jobs-uni-indexeddb v1 的 people 仓。App 使用 _doc/jobs-uni-database.db 的 people 表，操作串行并在结束后关闭连接。引擎版本随宿主变化。'
  },
  'text-archive': {
    title: '文本压缩与恢复', group: '基础能力', api: 'compressString',
    use: '压缩多语言文本并还原已有归档，兼容旧版二进制属性列表。遇到损坏或超限数据时给出错误。',
    example: `import { compressString, decompressString } from '@jobs-uni/text-archive'

const packed = compressString('中文与 emoji 👋')
console.log(decompressString(packed))`,
    flow: ['字符串', 'raw DEFLATE', 'JobsZlib1 与 Base64', '校验并还原'],
    source: sections + 'utilities/ToolsLab.vue', test: 'utilities', proof: '多语言往返、旧 bplist00、坏头、截断与展开上限',
    limit: '输入、编码与解压均有限长检查。读取外部数据需捕获异常。真机峰值内存待验。',
    data: '结果只返回给调用方。JobsZlib1 是归档格式标记，无本地数据库。'
  },
  touch: {
    title: '触点与命中判断', group: '基础能力', api: 'eventPoint',
    use: '归一触摸、鼠标和组件事件坐标，限制拖动范围，并用多边形判断命中。',
    example: `import { eventPoint, clamp, containsPoint } from '@jobs-uni/touch'

const p = eventPoint({ detail: { x: 12, y: 8 } })
const shape = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 0, y: 50 }]
if (p && containsPoint(shape, p)) console.log(clamp(p.x, 0, 50))`,
    flow: ['事件', '选取触点', '校验有限坐标', '限幅或命中判断'],
    source: sections + 'shared/DirectionalPush.vue', test: 'core', proof: '零坐标、多指优先级、无效值、限幅与区域内外',
    limit: '默认先读活动手指，第二个参数传 true 优先取 changedTouches。不负责坐标系变换。设备多指手势待验。',
    data: '纯函数不保存触点。页面或组件管理开始、移动、结束与取消。'
  },
  validation: {
    title: '输入校验与验证码', group: '基础能力', api: 'createCaptcha',
    use: '检查证件号码格式、出生日期和校验位，或按字符组生成本地演示验证码。',
    example: `import { captchaOptions, createCaptcha } from '@jobs-uni/validation'

const sample = createCaptcha(captchaOptions[30], 5)
console.log(sample)`,
    flow: ['输入或字符组', '校验参数', '规范化或抽样', '返回结果或抛错'],
    source: sections + 'shared/UtilityExamples.vue', test: 'utilities', proof: '15 位转换、闰日、校验位、31 组字符与长度限制',
    limit: '格式校验无法确认身份。验证码仅供演示，不能用于鉴权。真机不同字体字形待验。',
    data: '只在内存中计算，无网络请求，不记录输入的证件号码。'
  }
};

export function components() {
  const packages = workspaces();
  if (packages.size !== Object.keys(catalog).length) throw Error('请同步组件目录与工作区。');
  return [...packages.values()].map(info => {
    const key = info.pkg.name.split('/')[1];
    if (!catalog[key]) throw Error('组件缺少说明 ' + key);
    return { ...info, key, ...catalog[key], deps: { ...info.pkg.dependencies, ...info.pkg.peerDependencies } };
  });
}
