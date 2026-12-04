/**
 * Locale primitives shared by the Svelte client and the Express server.
 * Must stay free of DOM, Vite, and Node globals so both runtimes can import it.
 *
 * URL scheme: English lives at the root (`/`, `/doctrine`), other locales are
 * path-prefixed (`/de`, `/fr/doctrine/execution-constraint`). Prefixes beat
 * cookies or Accept-Language negotiation because every variant gets its own
 * crawlable, cacheable, linkable URL — which is what hreflang expects.
 */

export const LOCALES = ['en', 'de', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const TRANSLATED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, 'en'>[];

export const LOCALE_META: Record<Locale, { nativeName: string; ogLocale: string; htmlLang: string }> = {
  en: { nativeName: 'English', ogLocale: 'en_US', htmlLang: 'en' },
  de: { nativeName: 'Deutsch', ogLocale: 'de_DE', htmlLang: 'de' },
  fr: { nativeName: 'Français', ogLocale: 'fr_FR', htmlLang: 'fr' },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Split `/de/doctrine/x` into `{ locale: 'de', path: '/doctrine/x' }`. */
export function parseLocalePath(pathname: string): { locale: Locale; path: string } {
  const match = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  if (match && isLocale(match[1]) && match[1] !== DEFAULT_LOCALE) {
    return { locale: match[1], path: match[2] || '/' };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

/** Inverse of parseLocalePath: `('/doctrine', 'fr')` → `/fr/doctrine`. */
export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/** Path of the llms.txt-family document for a locale (`/llms.txt`, `/de/llms-full.txt`). */
export function localizedAsset(file: string, locale: Locale): string {
  return locale === DEFAULT_LOCALE ? `/${file}` : `/${locale}/${file}`;
}

/** Cookie set when a visitor explicitly picks a language; outranks Accept-Language. */
export const LOCALE_COOKIE = 'lang';

/**
 * Pick the best supported locale from an Accept-Language header (RFC 9110).
 * Regional variants collapse to their language (`de-CH` → `de`, `fr-BE` → `fr`);
 * q-weights are honored, ties keep header order, `q=0` excludes. Returns null
 * when nothing supported is acceptable, so callers can fall back to English.
 */
export function negotiateLocale(header: string | undefined | null): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split('-')[0], weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((e) => e.lang && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  const hit = ranked.find((e) => isLocale(e.lang));
  return hit ? (hit.lang as Locale) : null;
}
