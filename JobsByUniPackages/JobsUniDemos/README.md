# JobsUniDemos

## 🔥 <span id="前言">前言</span>

> 当前总行数：4（有效行，不计空行、以 # 开头的行和代码围栏行，代码正文计入）

`@jobs-uni/demos` 以控制器 ID 分发局部实验页。应用通过 `@jobs-uni/demos/DemoScreen.vue` 使用组件。各演示页采用 uni 跨端控件和 API，网络与外设能力取决于实际运行平台。当前支持范围和差异见 [路由对照](../../.项目相关报告/uni-app%20路由对照表.md)。

## 一、<span id="usage">各端数据库接入</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

数据库分为 [H5 IndexedDB](src/Sections/database/IndexedDatabase.ts)、[App SQLite](src/Sections/database/AppSQLiteDatabase.ts) 和 [uni Storage](./src/UniStorageDatabase.ts)。对象仓、SQL 表及键值记录分别持久化。uni Storage 首次读取时合并旧目录 Demo 的本地记录，保留原键。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
