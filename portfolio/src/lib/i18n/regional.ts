/**
 * Regional variants and region-aware formatting.
 *
 * 1. Derived locales: `de-CH` is built from `de` by mechanical, rule-based
 *    transforms. Swiss Standard German differs from German Standard German
 *    in orthography and typography, not in what a professional text says, so
 *    deriving keeps one transcreated source of truth:
 *      - ß → ss (Swiss orthography has no Eszett since the 1930s);
 *      - „…“ → «…» and ‚…‘ → ‹…› (Swiss guillemets, no inner spaces);
 *      - thousands separator 4.867 → 4’867 (Swiss convention).
 *    Decimal commas stay. Text inside `[…]{lang=xx}` spans belongs to another
 *    language and is left untouched; so are URLs.
 *
 * 2. Formatting locale: dates/numbers shown on screen use the reader's full
 *    regional locale when it is a variant of the page language (an Austrian
 *    browser on /de sees "Jänner"), else the page locale. This is display
 *    chrome, not indexed text, so it may differ per visitor without its own URL.
 *
 * Shared by client, server, and build; no DOM/Node globals.
 */
import { DERIVED_LOCALES, LOCALE_META, isDerivedLocale, type DerivedLocale, type Locale } from './locales';
import { LANG_SPAN } from './inline-lang';

/** Words kept verbatim in de-CH (proper names spelled with ß). Extend as content needs. */
export const SWISS_SS_EXCEPTIONS: readonly string[] = [];

function swissGermanSegment(text: string): string {
  const keep = new Map<string, string>();
  let guarded = text;
  SWISS_SS_EXCEPTIONS.forEach((word, i) => {
    const token = `\u0000${i}\u0000`;
    keep.set(token, word);
    guarded = guarded.split(word).join(token);
  });
  const out = guarded
    .replace(/ß/g, 'ss')
    .replace(/ẞ/g, 'SS')
    .replace(/„/g, '«')
    .replace(/“/g, '»')
    .replace(/‚/g, '‹')
    .replace(/‘/g, '›')
    // German thousands grouping (1.234 / 1.234.567) → Swiss apostrophe. Guarded
    // so versions (v1.3.0), dates (4.12.2026) and decimals are not touched.
    .replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d.,])/g, (m) => m.replace(/\./g, '’'));
  return [...keep].reduce((acc, [token, word]) => acc.split(token).join(word), out);
}

/** de → de-CH for one string, preserving URLs and other-language spans. */
export function toSwissGerman(text: string): string {
  const parts: string[] = [];
  let last = 0;
  const protectedRe = new RegExp(`${LANG_SPAN.source}|https?:\\/\\/\\S+|\\]\\([^)]*\\)`, 'g');
  for (const m of text.matchAll(protectedRe)) {
    parts.push(swissGermanSegment(text.slice(last, m.index)), m[0]);
    last = m.index! + m[0].length;
  }
  parts.push(swissGermanSegment(text.slice(last)));
  return parts.join('');
}

const TRANSFORMS: Record<DerivedLocale, (s: string) => string> = { 'de-CH': toSwissGerman };

/** The string transform for a derived locale (identity for authored ones). */
export function regionalTransform(locale: Locale): (s: string) => string {
  return isDerivedLocale(locale) ? TRANSFORMS[locale] : (s) => s;
}

/**
 * Deep-apply a derived locale's transform to every string (and every string a
 * function returns) in a catalog or content object. Keys are left alone.
 */
export function deriveRegional<T>(value: T, locale: Locale): T {
  if (!isDerivedLocale(locale)) return value;
  const fn = TRANSFORMS[locale];
  const walk = (node: unknown): unknown => {
    if (typeof node === 'string') return fn(node);
    if (typeof node === 'function') return (...args: unknown[]) => walk((node as (...a: unknown[]) => unknown)(...args));
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v)]));
    return node;
  };
  return walk(value) as T;
}

/* ------------------------------------------------------------ formatting */

/**
 * Locale to format dates/numbers in: the first of the reader's preferred tags
 * that shares the page's language (`de-AT` on a `de` page), else the page
 * locale's own tag. A derived page (`de-CH`) keeps its region.
 */
export function resolveFormatLocale(page: Locale, preferred: readonly string[] = []): string {
  if (page in DERIVED_LOCALES) return LOCALE_META[page].htmlLang;
  const lang = page.split('-')[0];
  const match = preferred.find((tag) => tag.toLowerCase().split('-')[0] === lang && tag.includes('-'));
  try {
    return match ? Intl.getCanonicalLocales(match)[0] : LOCALE_META[page].htmlLang;
  } catch {
    return LOCALE_META[page].htmlLang;
  }
}

/**
 * Formats ISO dates of varying precision as they appear in content:
 * `2026-12-04` → long date, `2025-07` → month + year, `2025` → year.
 * Anything else (e.g. "Q2 2026") passes through unchanged.
 */
export function formatIsoDate(value: string, formatLocale: string): string {
  const m = value.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return value;
  const [, y, mo, d] = m;
  if (!mo) return y;
  const date = new Date(Date.UTC(+y, +mo - 1, d ? +d : 1));
  const options: Intl.DateTimeFormatOptions = d
    ? { dateStyle: 'long', timeZone: 'UTC' }
    : { year: 'numeric', month: 'long', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(formatLocale, options).format(date);
}
