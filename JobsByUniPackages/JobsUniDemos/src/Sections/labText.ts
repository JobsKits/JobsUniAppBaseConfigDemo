import { locale } from '@jobs-uni/shell';
import messages from './lab-messages.json';

const byLanguage: Record<string, Record<string, string>> = messages;

export function labText(key: string, ...args: (number | string)[]) {
  const table = byLanguage[locale.value];
  const template = table && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : key;
  return template.replace(/\{(\d+)\}/g, (token, index) => String(args[Number(index)] ?? token));
}

// 归档内部字段可以变化，界面按错误类型翻译。其他平台的原始诊断保留。
export function archiveError(detail: string) {
  if (locale.value === 'zh-Hans' || detail === 'Base64 格式无效') return labText(detail);
  return labText(detail.includes('大小上限') ? '超出示例大小上限' : '归档数据无效或不完整');
}
