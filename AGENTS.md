# JobsUniAppBaseConfigDemo 项目规约

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、单向依赖与兼容](#jobs-toc-heading-2)
- [二、交付检查](#jobs-toc-heading-3)
- [三、项目官网按变更同步](#site-sync)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：18（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

本仓是 [**uni-app**](https://uniapp.dcloud.net.cn/) 跨端实验应用。先看[骨架盘点](<./.项目相关报告/uni-app App 骨架资产盘点.md>)、[路由表](<./.项目相关报告/uni-app 路由对照表.md>)和[组件目录](./JobsByUniPackages/README.md)。已有 `.codegraph/` 时优先查询索引，再与磁盘核对。保留已有工作区改动。

## <span id="jobs-toc-heading-2" data-jobs-toc="v2">一、单向依赖与兼容 <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

- 宿主 `src/` 管理页面、平台生命周期与资源。目录包保存分组与 ID，Shell 管理跨页偏好，Demos 负责演示分发。基础包、界面包不引用宿主和演示包。复用能力在本工程内封装，使用 [**TypeScript**](https://www.typescriptlang.org/) 和 [**Vue**](https://vuejs.org/) 公开入口，避免从兄弟工程引入实现。
- 组件统一放在 `JobsByUniPackages/JobsUni*/`，使用 `@jobs-uni/*` 私有 [**npm workspaces**](https://docs.npmjs.com/cli/using-npm/workspaces)。根清单按确切版本登记，直接调用者声明自己的依赖，宿主提供的库列入 `peerDependencies`。只从 `exports` 调用，不跨包引用 `src`。每次新增、改名或拆分同步清单、锁文件、实际用例与测试，删除已被接管的重复实现。禁止发布私有包。
- 保留目录 ID、旧链接、键名、默认值和数据迁移。平台能力按编译条件接入，将平台对象从宿主传入，退出页面时释放计时器、监听、文件与连接。主题和语言复用 Shell。外部 [JobsMobileDB](./Packages/JobsMobileDB/README.md) 及供应商实现按独立来源维护，不在这里改写。
- 只处理 Jobs 自维护代码。编译产物、依赖目录和自动生成的站点不得手改。用户未要求时不提交、不推送、不发布，不更新父仓子模块指针。

## <span id="jobs-toc-heading-3" data-jobs-toc="v2">二、交付检查 <a href="#前言">🔼</a> <a href="#🔚">🔽</a></span><!-- jobs-toc:heading-end -->

- 从根目录运行 `npm ci`，再运行 `npm run check:all` 和 `npm run test:h5`。逐包核对正常、异常与边界输入，确认公开入口能单独编译、页面确实调用，三端产物不包含报告和官网。
- 代码或依赖变化时同步包 README、独立官网、包级规约和汇总目录。按[站点工具说明](./Scripts/Tools/ComponentSites/README.md)维护示例、依赖、三维模型、架构图、评分及失分依据。核对导出目录可离线打开。
- 同轮更新 `.项目相关报告/` 的入口、行为、默认值、持久化、生命周期、源码位置、差异和证据。分开记录编译、浏览器实测、原生宿主、真机与托管运行。报告不进入构建或项目导航。

## 三、<span id="site-sync">项目官网按变更同步</span> <a href="#前言">🔼</a> <a href="#🔚">🔽</a>

- 每次改代码都在本仓核对 `git status --short`、`git diff --name-status` 和 `git diff --cached --name-status`，含新增、删除、重命名与未跟踪项。跨提交用 `git diff --name-status 基线 目标`，需要追溯行为时再读 `git log -p -- 路径`。区分已有工作，同轮只同步和复验受影响内容。内部修改未改变对外行为时，说明核对范围与依据。
- [项目官网](./.官网/index.html)使用单行全名 `JobsUniAppBaseConfigDemo`。路由、菜单、手势或默认值改动时核对受影响的交互、截图及限制。首页模型中的示例在设备内进入、操作与返回，验证鼠标、触摸和窄屏，保留网页滚动位置。实际设备能力、网页模拟和待验项分别标注。
- 组件或接口变动时同步[组件目录](./JobsByUniPackages/.官网/index.html)、对应独立站、示例、接入说明、影响到的上下游和评分依据。安装、架构、脚本、测试或发布流程变动时只核对涉及的工程说明、图表和验证证据。
- [依赖数据中心](./.官网/Dependencies/graph.json)是唯一底稿。人通过官网查上下游，工具按 `schemaVersion` 分开读取清单声明和 `resolved` 锁定关系。依赖或锁文件变化按[安装与核验说明](./Scripts/README.md#dependency-graph)重建并检查。禁止在工程根另存长报告或手改生成数据。
- 工程脚本留在 [Scripts](./Scripts/README.md)，盘点与证据留在 `.项目相关报告/`，只维护一份项目首页。交付前核对改动、网站同步结果和测试范围。经授权推送后，按同一提交核对站点发布、实际页面及对应工程构建。提交、推送和父仓指针分别遵守授权范围。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
