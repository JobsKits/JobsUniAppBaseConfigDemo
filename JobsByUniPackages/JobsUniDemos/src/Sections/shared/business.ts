import { locale, tr } from '@jobs-uni/shell';
import localizations from './business-localizations.json';

const dictionary: Record<string, Record<string, string>> = localizations;

export function bt(key: string, ...values: (string | number)[]) {
  const language = locale.value;
  const message = dictionary[language]?.[key] ?? tr(key);
  let index = 0;
  return message.replace(/%@|%d/g, token => String(values[index++] ?? token));
}

// 日期控件与持久化使用原始年月日，展示时按当前语言格式化。
export function displayDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return date.toLocaleDateString(locale.value, { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch {
    return value;
  }
}

export function getStored<T>(key: string, fallback: T): T {
  try {
    const value: unknown = uni.getStorageSync(key);
    return value && typeof value === 'object' ? value as T : fallback;
  } catch {
    return fallback;
  }
}

export function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
