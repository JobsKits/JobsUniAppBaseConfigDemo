# JobsUniAppBaseConfigDemo [**Fastlane**](https://docs.fastlane.tools/)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、从终端调用](#run)
- [二、任务与产物](#tasks)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

> 当前总行数：29（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

双击 [macOS 菜单](<./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command>)或 [Windows 菜单](<./【WindowsOS】🚀Fastlane.ps1/【WindowsOS】🚀Fastlane.cmd>)，按空回车继续，用方向键选择任务，回车执行。按 Esc 或 Ctrl+C 取消。先选 `version` 查看版本，再选 `check` 检查工程。返回[工程说明](../../README.md)。

## 一、<span id="run">从终端调用</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

在 macOS 上从本目录运行，依次列出任务、读取版本和执行单元测试。

```shell
launcher="./【MacOS】🚀Fastlane.command/【MacOS】🚀Fastlane.command"
"$launcher" --list
"$launcher" --run version
"$launcher" --run test
```

从本目录打开 PowerShell，执行以下命令。

~~~powershell
$menu = ".\【WindowsOS】🚀Fastlane.ps1\【WindowsOS】🚀Fastlane.cmd"
& $menu --list
& $menu --run version
& $menu --run check
~~~

`--version` 显示工具版本，`--lanes` 从 [Fastfile](./Fastfile) 列出实际任务。默认使用本机工具。通过 [macOS 启动器说明](<./【MacOS】🚀Fastlane.command/README.md>)或 [Windows 启动器说明](<./【WindowsOS】🚀Fastlane.ps1/README.md>)核对工具版本、命令和日志。任务名称与菜单说明保存在[任务清单](./tasks.tsv)。

## 二、<span id="tasks">任务与产物</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 任务 | 执行内容 | 输出与影响 |
| --- | --- | --- |
| `check` | 检查 [**Node.js**](https://nodejs.org/)、[**npm**](https://www.npmjs.com/)、本地编译工具和[依赖图谱](../README.md#dependency-graph) | 只读，缺少工具或图谱不一致时停止 |
| `version` | 读取[应用清单](../../src/manifest.json) | 应用版本与构建号 |
| `test` | `npm run test:packages` | 在终端查看单元测试结果 |
| `build` | `npm run build:h5` | 生成 H5 页面到 `dist/build/h5/` |
| `build_weixin` | `npm run build:mp-weixin` | 生成微信小程序到 `dist/build/mp-weixin/` |
| `build_app_assets` | `npm run build:app` | 在 `dist/build/app/` 生成宿主资源和 [iOS 配置](../../src/Info.plist)。安装到 iPhone 或 iPad 前还需打包、签名 |
| `browser_test` | `npm run test:h5` | 先执行 `build`，再[检查首页](../../Tests/h5-smoke.mjs)在 iPad 横竖屏尺寸、窄窗和手机尺寸下的布局 |

准备 Node.js 22.12.0 或更高版本。首次使用请在工程根目录运行 `npm ci`，Windows 使用 `npm.cmd ci`。安装会按锁文件重建依赖并执行安装钩子。构建任务更新对应输出目录，浏览器回归默认使用本机 Chrome。原始命令见[项目脚本](../../package.json)。

Windows 的 `check` 通过 `node.exe` 和 `npm.cmd` 核验工具版本，检查 `node_modules/.bin/uni.cmd`。从其他系统迁移后，请在 Windows 重新安装项目依赖。

启动器显示本次临时日志路径。任务失败时返回非零退出码，不递增版本、不上传、不发布。直接在本目录运行 `fastlane check` 也会保留本说明。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
