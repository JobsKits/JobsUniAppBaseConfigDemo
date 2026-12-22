# 安装后钩子

## 🔥 <span id="前言">前言</span>

> 当前总行数：2（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

根 `package.json` 的 `scripts.postinstall` 在 npm 安装后执行 [postinstall.mjs](./postinstall.mjs)。脚本检查入口、页面清单、应用清单和图标，然后核对 3 个私有 workspace 的版本及真实模块路径。可用 `npm run postinstall` 单独复检。
