import { locale } from '@jobs-uni/shell';
import labels from './labels.json';

const dictionary: Record<string, Record<string, string>> = labels;

export function label(key: string, ...values: (string | number)[]) {
  const text = dictionary[locale.value]?.[key] ?? key;
  return text.replace(/\{(\d+)\}/g, (token, index) => String(values[Number(index)] ?? token));
}
