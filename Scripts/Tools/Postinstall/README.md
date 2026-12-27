# 安装后钩子

## 🔥 <span id="前言">前言</span>

> 当前总行数：3（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

根 `package.json` 的 `scripts.postinstall` 在 npm 安装后执行 [postinstall.mjs](./postinstall.mjs)。脚本检查入口、页面清单、应用清单和图标，然后按[包清单](../workspaces.mjs)核对 12 个私有 workspace 的名称、版本、公开入口、真实路径与循环依赖。只将 `JobsUni*` 作为包，汇总官网不参与安装。可用 `npm run postinstall` 单独复检。

原校验全部通过后，调用[依赖图谱生成器](../Dependencies/graph.mjs)更新项目官网。校验失败不写图谱。附加同步失败只告警，手动重建、只读检查与回归命令见[脚本说明](../../README.md#dependency-graph)。
