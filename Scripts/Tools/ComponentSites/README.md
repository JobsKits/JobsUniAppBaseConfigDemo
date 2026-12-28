# 组件官网与验收

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、从工程根目录执行](#jobs-toc-heading-2)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：22（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

打开[组件目录](../../../JobsByUniPackages/.官网/index.html)即可离线查阅。移动站点时保留整个导出目录。汇总页与子站共用一份本地脚本、样式和许可文件。文档界面提供十种语言和跟随系统选项，同源组件站在浏览器允许时同步主题与语言偏好，技术资料与示例保留中文原文。

## <span id="jobs-toc-heading-2" data-jobs-toc="v2">一、从工程根目录执行 <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

使用宿主的 [**Node.js**](https://nodejs.org/) 和 [**Chrome**](https://www.google.com/chrome/)。制作站点才需要安装工具目录中的开发依赖。脚本以自身路径定位仓库，显式传入的导出目录按调用位置解析。

```bash
npm ci
npm run check:all
npm run test:h5
npm run test:themes
npm run test:locales
npm ci --prefix Scripts/Tools/ComponentSites
npm run sites:build
npm run sites:check
npm run sites:export
```

- [资料](./Catalog.mjs)逐包维护调用方、适用范围、限制、示例和测试依据。[内容生成](./Content.mjs)读取清单，按包边界 20、组件测试 30、构建 25、H5 10、设备 15 复算分数。日期、覆盖项与分数是人工复核的验收记录，重建前按实测更新。新增包同步场景、受控文档和根依赖。
- [生成器](./Build.mjs)同步组件 README 的 `jobs-uni:begin` 到 `jobs-uni:end` 标记内正文，保留原有独立说明，生成包级规约、总目录和各自的唯一站点入口。改动规约模板请修改 [Content.mjs](./Content.mjs)。[示例检查](./Examples.mjs)随 `check:packages` 校验所有公开示例的类型。
- [模型](./Scene.js)用 [**Three.js**](https://threejs.org/) 0.180.0 的内置几何体模拟交互。点按、左右键或横向拖动切换状态，失去 WebGL 时用二维投影。模型不读真实设备或业务数据库。[**Mermaid**](https://mermaid.js.org/) 11.17.2 由浏览器预渲染成 SVG，图内支持滚轮、中键垂直拖动、双指缩放，方向键平移，加减键调整，数字零复位。
- [站点联验](./Check.mjs)使用离线浏览器，从总目录逐页打开子站。三种主题覆盖界面、示例与图表，切换时保留缩放及模型状态。复制写入隔离测试内存，失败时检查实际选择器、链接或浏览器通道。可用 `JOBS_BROWSER_CHANNEL` 指定已安装的兼容通道。
- [导出](./Export.mjs)核对文档、入口、链接及[构建摘要](./SiteAssets.json)后仅拷贝站点文件，默认在 `build/` 创建独立目录。指定新目录可执行 `npm run sites:export -- build/Review`，再执行 `npm run sites:check -- build/Review`。已有目录不覆盖。源脚本、构建依赖或图表更新后，运行生成器刷新摘要，避免发布旧模型。
- [持续集成](../../../.github/workflows/ci.yml)从受跟踪入口导出目录。推送 `main` 或在该分支手工选择 `publish_sites` 时合并主站并请求部署，需事先在仓库启用 [**GitHub Pages**](https://docs.github.com/pages) 并使用 Actions 来源。站点路径按 [README](../../../JobsByUniPackages/README.md)登记，远端状态另验。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
