import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './workspaces.mjs';

// CLI 生成的 App 资源需要带上原生配置，才能在单独导入 HBuilderX 时保留设备方向。
copyFileSync(join(root, 'src', 'Info.plist'), join(root, 'dist', 'build', 'app', 'Info.plist'));
