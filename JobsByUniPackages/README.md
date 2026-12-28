# uni-app/JobsByUniPackages

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、组件索引](#components)
- [二、接入与验收](#checks)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：27（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

[**uni-app**](https://uniapp.dcloud.net.cn/) 在本仓用 [**npm workspaces**](https://docs.npmjs.com/cli/using-npm/workspaces) 管理 12 个私有源码包。[打开离线官网](./.官网/index.html) · [Pages 预定地址](https://jobskits.github.io/JobsUniAppBaseConfigDemo/官网/) · [宿主](../README.md)

## 一、<span id="components">组件索引</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

目录环图中央显示全部包数，每个扇区标明该分类的包数和占比。分组与搜索仅筛选下方卡片，环图始终按完整清单统计。

| 分类 | 组件与接入示例 | 本地官网 | 公开包 | 评分 |
| --- | --- | --- | --- | ---: |
| 界面 | [进阶列表](./JobsUniAdvancedList/README.md) | [JobsUniAdvancedList](./JobsUniAdvancedList/.官网/index.html) | `@jobs-uni/advanced-list` | 85/100 |
| 基础能力 | [二维码与条形码](./JobsUniBarcode/README.md) | [JobsUniBarcode](./JobsUniBarcode/.官网/index.html) | `@jobs-uni/barcode` | 85/100 |
| 应用 | [目录与路由查找](./JobsUniCatalog/README.md) | [JobsUniCatalog](./JobsUniCatalog/.官网/index.html) | `@jobs-uni/catalog` | 85/100 |
| 应用 | [演示页面分发](./JobsUniDemos/README.md) | [JobsUniDemos](./JobsUniDemos/.官网/index.html) | `@jobs-uni/demos` | 85/100 |
| 基础能力 | [脚本错误记录](./JobsUniDiagnostics/README.md) | [JobsUniDiagnostics](./JobsUniDiagnostics/.官网/index.html) | `@jobs-uni/diagnostics` | 85/100 |
| 界面 | [媒体九宫格](./JobsUniMediaGrid/README.md) | [JobsUniMediaGrid](./JobsUniMediaGrid/.官网/index.html) | `@jobs-uni/media-grid` | 85/100 |
| 界面 | [媒体来源菜单](./JobsUniMediaSourceSheet/README.md) | [JobsUniMediaSourceSheet](./JobsUniMediaSourceSheet/.官网/index.html) | `@jobs-uni/media-source-sheet` | 85/100 |
| 应用 | [主题与偏好](./JobsUniShell/README.md) | [JobsUniShell](./JobsUniShell/.官网/index.html) | `@jobs-uni/shell` | 85/100 |
| 基础能力 | [三端记录存储](./JobsUniStorage/README.md) | [JobsUniStorage](./JobsUniStorage/.官网/index.html) | `@jobs-uni/storage` | 85/100 |
| 基础能力 | [文本压缩与恢复](./JobsUniTextArchive/README.md) | [JobsUniTextArchive](./JobsUniTextArchive/.官网/index.html) | `@jobs-uni/text-archive` | 85/100 |
| 基础能力 | [触点与命中判断](./JobsUniTouch/README.md) | [JobsUniTouch](./JobsUniTouch/.官网/index.html) | `@jobs-uni/touch` | 85/100 |
| 基础能力 | [输入校验与验证码](./JobsUniValidation/README.md) | [JobsUniValidation](./JobsUniValidation/.官网/index.html) | `@jobs-uni/validation` | 85/100 |

## 二、<span id="checks">接入与验收</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

Node.js >=22.12.0，Vue 3.4.21，TypeScript 5.4.5，uni-app 3.0.0-5030420261029002。其余版本组合未验证。 在工程根目录执行 npm ci，再运行 npm run dev:h5。迁移时复制本包及其依赖的私有包，使用相同的 workspace 名称和版本，由目标工程编译源码。 只导入公开入口，依赖 UI 的宿主提供主题和平台能力。应用层的演示包依赖宿主资源。外部本地包 [JobsMobileDB](../Packages/JobsMobileDB/README.md) 由宿主提供，不计入自建工作区。

```ts
import { encodeQRCode, encodeCode128 } from '@jobs-uni/barcode'

const cells = encodeQRCode('你好，uni-app', 'M')
const bars = encodeCode128('JOBS-2025-10-18')
console.log(cells.length, bars.length)
```

2026-12-27 · MacOS arm64，Node.js 26.15.1。完整工作区 33 项通过，无失败或跳过。独立检出缺少同级 RN 时跳过 1 项目录比对。复测使用 npm run check:all，执行 npm run test:h5 复测 Chrome 159 的触控模拟。npm run test:themes 核对三种主题、弹层与系统外观变化。npm run test:locales 核对 11 种语言下 170 个入口的标题、首屏和读屏文案。 三端编译、浏览器验证和真机分别计分。详见每个包的用例和限制。架构、调用、版本及评分从[说明源](../Scripts/Tools/ComponentSites/Catalog.mjs)同步，维护方式见[脚本](../Scripts/Tools/ComponentSites/README.md)。Pages 地址供部署使用，不代表已上线。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
