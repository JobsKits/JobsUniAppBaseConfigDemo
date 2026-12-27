import localizations from './catalog-localizations.json';
import { canonicalCatalogId, catalog } from './catalog';
import type { CatalogEntry } from './types';

export { catalog };
export { canonicalCatalogId, legacyStorageDemoIds } from './catalog';
export type { CatalogEntry };

const byID = new Map<string, CatalogEntry>();

function index(items: readonly CatalogEntry[]) {
  for (const item of items) {
    byID.set(item.id, item);
    if (item.children) index(item.children);
  }
}

index(catalog);

export function findCatalogEntry(id: string) {
  return byID.get(canonicalCatalogId(id));
}

const textByLanguage: Readonly<Record<string, Readonly<Record<string, string>>>> = localizations;

export function resolveLanguage(...candidates: (string | undefined)[]): keyof typeof localizations {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const [base, ...parts] = candidate.trim().toLowerCase().split(/[-_]/);
    if (base === 'zh') {
      // 显式文字优先于地区，例如 zh-Hans-HK 仍为简体。
      if (parts[0] === 'hans') return 'zh-Hans';
      return parts[0] === 'hant' || ['tw', 'hk', 'mo'].includes(parts[0]) ? 'zh-Hant' : 'zh-Hans';
    }
    if (base === 'fil') return 'tl';
    if (Object.prototype.hasOwnProperty.call(localizations, base)) return base as keyof typeof localizations;
  }
  return candidates.some(Boolean) ? 'en' : 'zh-Hans';
}

export function translateCatalogText(text: string, languageTag: string): string {
  const language = resolveLanguage(languageTag);
  const translations = textByLanguage[language] ?? {};
  return Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] ?? text : text;
}
