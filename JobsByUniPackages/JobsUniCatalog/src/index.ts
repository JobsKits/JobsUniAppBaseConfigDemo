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

export function translateCatalogText(text: string, languageTag: string): string {
  const parts = languageTag.toLowerCase().split(/[-_]/);
  const base = parts[0] ?? '';
  const traditional = parts.some(part => part === 'hant' || part === 'tw' || part === 'hk' || part === 'mo');
  const language = base === 'zh' ? (traditional ? 'zh-Hant' : 'zh-Hans') : base;
  const translations = textByLanguage[language] ?? {};
  return Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] ?? text : text;
}
