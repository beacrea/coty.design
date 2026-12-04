/**
 * Locale primitives shared by the Svelte client and the Express server.
 * Must stay free of DOM, Vite, and Node globals so both runtimes can import it.
 *
 * URL scheme: English lives at the root (`/`, `/doctrine`), other locales are
 * path-prefixed (`/de`, `/fr/doctrine/execution-constraint`). Prefixes beat
 * cookies or Accept-Language negotiation because every variant gets its own
 * crawlable, cacheable, linkable URL — which is what hreflang expects.
 */

export const LOCALES = ['en', 'de', 'de-CH', 'es', 'fr', 'nl'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const TRANSLATED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, 'en'>[];

/**
 * Regional variants derived mechanically from an authored locale (no overlay
 * files of their own): `de-CH` = `de` + Swiss orthography and typography, see
 * src/lib/i18n/regional.ts. Only authored locales are transcreated.
 */
export const DERIVED_LOCALES = { 'de-CH': 'de' } as const satisfies Partial<Record<Locale, Locale>>;
export type DerivedLocale = keyof typeof DERIVED_LOCALES;
export type AuthoredLocale = Exclude<Locale, DerivedLocale>;
export const AUTHORED_TRANSLATED_LOCALES = TRANSLATED_LOCALES.filter((l) => !(l in DERIVED_LOCALES)) as Exclude<AuthoredLocale, 'en'>[];

export function isDerivedLocale(locale: Locale): locale is DerivedLocale {
  return locale in DERIVED_LOCALES;
}

/** The authored locale whose content a locale is built from (`de-CH` → `de`). */
export function authoredLocale(locale: Locale): AuthoredLocale {
  return isDerivedLocale(locale) ? DERIVED_LOCALES[locale] : (locale as AuthoredLocale);
}

export interface LocaleMeta {
  nativeName: string;
  /** Short code for the switcher. */
  switcherLabel: string;
  ogLocale: string;
  /** BCP 47 tag for <html lang>, hreflang, Content-Language. */
  htmlLang: string;
  /** URL prefix segment ('' for the default locale). Lowercase by convention. */
  segment: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { nativeName: 'English', switcherLabel: 'EN', ogLocale: 'en_US', htmlLang: 'en', segment: '' },
  de: { nativeName: 'Deutsch', switcherLabel: 'DE', ogLocale: 'de_DE', htmlLang: 'de', segment: 'de' },
  'de-CH': { nativeName: 'Deutsch (Schweiz)', switcherLabel: 'DE\u2011CH', ogLocale: 'de_CH', htmlLang: 'de-CH', segment: 'de-ch' },
  es: { nativeName: 'Español', switcherLabel: 'ES', ogLocale: 'es_LA', htmlLang: 'es', segment: 'es' },
  fr: { nativeName: 'Français', switcherLabel: 'FR', ogLocale: 'fr_FR', htmlLang: 'fr', segment: 'fr' },
  nl: { nativeName: 'Nederlands', switcherLabel: 'NL', ogLocale: 'nl_NL', htmlLang: 'nl', segment: 'nl' },
};

const BY_SEGMENT = new Map(LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => [LOCALE_META[l].segment, l]));

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Split `/de-ch/doctrine/x` into `{ locale: 'de-CH', path: '/doctrine/x' }`. */
export function parseLocalePath(pathname: string): { locale: Locale; path: string } {
  const match = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)(?=\/|$)(.*)$/);
  const locale = match ? BY_SEGMENT.get(match[1]) : undefined;
  if (match && locale) return { locale, path: match[2] || '/' };
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

/** URL prefix for a locale: '' for English, `/de-ch` for Swiss German. */
export function localePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '' : `/${LOCALE_META[locale].segment}`;
}

/** Inverse of parseLocalePath: `('/doctrine', 'fr')` → `/fr/doctrine`. */
export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? localePrefix(locale) : `${localePrefix(locale)}${clean}`;
}

/** Path of the llms.txt-family document for a locale (`/llms.txt`, `/de/llms-full.txt`). */
export function localizedAsset(file: string, locale: Locale): string {
  return `${localePrefix(locale)}/${file}`;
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
      return { tag: tag.trim().toLowerCase(), weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((e) => e.tag && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const { tag } of ranked) {
    const hit = matchTag(tag);
    if (hit) return hit;
  }
  return null;
}

/**
 * Best locale for one language tag: an exact regional match (`de-ch` → de-CH),
 * else the base language (`de-at` → de, `fr-ch` → fr). Swiss German dialect
 * tags (`gsw`, `gsw-CH`) map to de-CH: readers of Schweizerdeutsch write
 * Swiss Standard German.
 */
function matchTag(tag: string): Locale | null {
  const exact = LOCALES.find((l) => l.toLowerCase() === tag);
  if (exact) return exact;
  const [lang] = tag.split('-');
  if (lang === 'gsw') return 'de-CH';
  return isLocale(lang) ? lang : null;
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
