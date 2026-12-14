# JobsUniDemos

`@jobs-uni/demos` 以控制器 ID 分发局部实验页。应用通过 `@jobs-uni/demos/DemoScreen.vue` 使用组件。各演示页采用 uni 跨端控件和 API，网络与外设能力取决于实际运行平台。当前支持范围和差异见 [路由对照](../../项目相关报告/uni-app%20路由对照表.md)。

数据库分为 [H5 IndexedDB](src/Sections/database/IndexedDatabase.ts)、[App SQLite](src/Sections/database/AppSQLiteDatabase.ts) 和 [uni Storage](./src/UniStorageDatabase.ts)。对象仓、SQL 表及键值记录分别持久化。uni Storage 首次读取时合并旧目录 Demo 的本地记录，保留原键。
