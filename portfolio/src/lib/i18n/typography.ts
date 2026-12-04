/**
 * Typographic conventions per locale, as data. The i18n test suite enforces
 * every profile against UI catalogs, agent labels, and transcreated content
 * (tests/i18n/typography.i18n.test.ts), and the transcreation brief documents
 * them. Adding a language = adding a profile here; no new test code.
 *
 * Sources: Duden (de), Swiss «Schweizer Orthografische Konferenz» (de-CH),
 * Lexique des règles typographiques de l'Imprimerie nationale (fr),
 * Taalunie / Onze Taal (nl), RAE/ASALE *Ortografía de la lengua española* 2010 (es).
 */
import type { Locale } from './locales';

export interface TypographyProfile {
  /** Primary quotation marks [open, close]. */
  quotes: readonly [string, string];
  /** Quotation marks inside quotations [open, close]. */
  nestedQuotes: readonly [string, string];
  /** Space required inside primary quotes ('' = none), e.g. « text » in French. */
  quoteInnerSpace: '' | ' ';
  /** Space required before ; ! ? and before a colon that ends a label ('' = none). */
  spaceBeforeHighPunctuation: '' | ' ';
  /**
   * Dash for parenthetical asides. Spaced forms (' – ', ' — ') sit between spaces;
   * 'attached' is Spanish style, an em dash glued to the aside (texto —inciso— texto),
   * so any spaced dash is wrong. Ranges always use an unspaced en dash.
   */
  parentheticalDash: ' – ' | ' — ' | 'attached';
  /** Spanish: every ? and ! needs its opening ¿ ¡. */
  invertedOpeners?: boolean;
  /** Locale-specific characters or patterns that must never appear, with the reason. */
  forbidden: readonly { pattern: RegExp; reason: string }[];
}

export const TYPOGRAPHY: Record<Locale, TypographyProfile> = {
  en: {
    quotes: ['“', '”'],
    nestedQuotes: ['‘', '’'],
    quoteInnerSpace: '',
    spaceBeforeHighPunctuation: '',
    parentheticalDash: ' — ',
    forbidden: [],
  },
  de: {
    quotes: ['„', '“'],
    nestedQuotes: ['‚', '‘'],
    quoteInnerSpace: '',
    spaceBeforeHighPunctuation: '',
    parentheticalDash: ' – ',
    forbidden: [{ pattern: /—/, reason: 'German uses the en dash, never the em dash' }],
  },
  'de-CH': {
    quotes: ['«', '»'],
    nestedQuotes: ['‹', '›'],
    quoteInnerSpace: '',
    spaceBeforeHighPunctuation: '',
    parentheticalDash: ' – ',
    forbidden: [
      { pattern: /[ßẞ]/, reason: 'Swiss Standard German writes ss, never ß' },
      { pattern: /—/, reason: 'German uses the en dash, never the em dash' },
      { pattern: /\d\.\d{3}(?!\d)/, reason: 'Swiss thousands separator is ’ (4’867), not a dot' },
    ],
  },
  es: {
    quotes: ['“', '”'],
    nestedQuotes: ['‘', '’'],
    quoteInnerSpace: '',
    spaceBeforeHighPunctuation: '',
    parentheticalDash: 'attached',
    invertedOpeners: true,
    forbidden: [
      { pattern: /\d%/, reason: 'Spanish writes 26 % with a (no-break) space before %, per the RAE/ASALE' },
      { pattern: /(?<![\d.])[1-9]\d{0,2}[.,]\d{3}(?![\d.])/, reason: 'Spanish groups thousands with a no-break space (4 867), never 4,867 or 4.867 (RAE/ASALE)' },
      { pattern: /\d,\d/, reason: 'neutral Spanish uses the decimal point (26.08), readable in both Latin America and Spain (RAE/ASALE)' },
    ],
  },
  fr: {
    quotes: ['«', '»'],
    nestedQuotes: ['“', '”'],
    quoteInnerSpace: ' ',
    spaceBeforeHighPunctuation: ' ',
    parentheticalDash: ' — ',
    forbidden: [],
  },
  nl: {
    quotes: ['“', '”'],
    nestedQuotes: ['‘', '’'],
    quoteInnerSpace: '',
    spaceBeforeHighPunctuation: '',
    parentheticalDash: ' – ',
    forbidden: [
      { pattern: /—/, reason: 'Dutch uses the spaced en dash for asides' },
      { pattern: /\d %|\d %/, reason: 'Dutch writes 26,08% without a space' },
    ],
  },
};
