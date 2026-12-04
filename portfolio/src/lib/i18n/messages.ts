/**
 * UI message registry: one catalog file per authored language in ./catalogs/,
 * regional variants derived here (de-CH from de, see regional.ts).
 *
 * English (catalogs/en.ts) is the source of truth: `Messages` is inferred from
 * it, so a missing or misshapen key in any catalog is a type error.
 * Adding a language: content/i18n/ADDING-A-LANGUAGE.md.
 *
 * Shared by client, server, and build; keep free of DOM/Vite/Node globals.
 */
import { LOCALE_META, type Locale } from './locales';
import { deriveRegional, formatIsoDate } from './regional';
import { en, type Messages, type DoctrineStatus } from './catalogs/en';
import { de } from './catalogs/de';
import { es } from './catalogs/es';
import { fr } from './catalogs/fr';
import { nl } from './catalogs/nl';

export type { Messages, DoctrineStatus };

const MESSAGES: Record<Locale, Messages> = { en, de, 'de-CH': deriveRegional(de, 'de-CH'), es, fr, nl };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale] ?? en;
}

/** Locale-aware date for ISO `YYYY[-MM[-DD]]`; accepts a site locale or any BCP 47 tag (e.g. a regional format locale). */
export function formatDate(value: string, localeOrTag: Locale | string): string {
  const tag = (LOCALE_META as Record<string, { htmlLang: string }>)[localeOrTag]?.htmlLang ?? localeOrTag;
  return formatIsoDate(value, tag);
}
