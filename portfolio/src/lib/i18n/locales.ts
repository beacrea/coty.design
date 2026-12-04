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

/**
 * Static, locale-free page paths (doctrine claim pages are added from data).
 * Single list for the sitemap, the prerender, and tests — the sitemap must not
 * depend on Express's route registry, which is empty during a static build.
 */
export const PAGE_BASE_PATHS = ['/', '/doctrine'] as const;

/** Agent documents published per locale (`/llms.txt`, `/de/llms.txt`, …). */
export const AGENT_DOCUMENTS = ['llms.txt', 'llms-full.txt'] as const;

/** Locale-free page paths that have localized variants (assets, llms.txt, APIs excluded). */
export const LOCALIZED_PAGE_PATH = /^\/(doctrine(\/[^/.]+)?\/?)?$/;

/**
 * The one redirect rule, shared by the Express middleware and the client
 * render so they can't drift. Only unprefixed (English) page URLs move; a
 * prefixed URL is an explicit request and always wins. Explicit choice
 * (cookie) outranks the language cue (Accept-Language / navigator.languages).
 * Callers are responsible for excluding bots before asking.
 */
export function preferenceRedirect(input: {
  pathname: string;
  search?: string;
  chosen?: string | null;
  acceptLanguage?: string | null;
}): string | null {
  const { locale, path } = parseLocalePath(input.pathname);
  if (locale !== DEFAULT_LOCALE || !LOCALIZED_PAGE_PATH.test(path)) return null;
  const target = isLocale(input.chosen) ? input.chosen : negotiateLocale(input.acceptLanguage) ?? DEFAULT_LOCALE;
  if (target === DEFAULT_LOCALE) return null;
  return `${localizePath(path.replace(/\/$/, '') || '/', target)}${input.search ?? ''}`;
}

/** Reads the explicit-choice cookie from a Cookie header or `document.cookie`. */
export function readLocaleCookie(cookieHeader: string | undefined | null): string | null {
  const match = (cookieHeader ?? '').match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}
