/**
 * Semantic QA rules shared by the test suite (tests/i18n/semantics.i18n.test.ts)
 * and the review-packet generator (`npm run i18n -- review`). Data, not logic:
 * extend these tables when a reviewer finds a new class of error.
 */
import type { AUTHORED_TRANSLATED_LOCALES } from '../src/lib/i18n/locales.js';

export type Lang = (typeof AUTHORED_TRANSLATED_LOCALES)[number];

/**
 * False friends: an English trigger plus a target-language look-alike that
 * means something else. `error` = always wrong in our content (fails CI);
 * `review` = sometimes right (listed in the review packet instead).
 */
export const FALSE_FRIENDS: { en: RegExp; target: Partial<Record<Lang, RegExp>>; severity: 'error' | 'review'; note: string }[] = [
  { en: /\bbillions?\b|[$€£]\s?[\d.,]+\s?B\b/i, target: { de: /\bBillion/u, fr: /(?<!\p{L})billions?(?!\p{L})/iu, nl: /\bbiljoen/iu, es: /(?<!\p{L})billón|billones(?!\p{L})/iu }, severity: 'error', note: 'billion = Milliarde / milliard / miljard (10⁹); Billion / billion / biljoen = 10¹²' },
  { en: /\btrillions?\b/i, target: { de: /\bTrillion/u, fr: /(?<!\p{L})trillions?(?!\p{L})/iu, nl: /\btriljoen/iu }, severity: 'error', note: 'trillion = Billion / billion / biljoen (10¹²)' },
  { en: /\beventual(ly)?\b/i, target: { de: /\beventuell/iu, fr: /(?<!\p{L})éventuel/iu, nl: /\beventue(el|le)/iu, es: /(?<!\p{L})eventual/iu }, severity: 'error', note: 'eventually = schließlich / finalement / uiteindelijk; eventuell / éventuellement / eventueel = possibly' },
  { en: /\bactual(ly)?\b/i, target: { de: /\baktuell/iu, fr: /(?<!\p{L})actuel/iu, nl: /\bactue(el|le)/iu, es: /(?<!\p{L})actual(mente)?(?!\p{L})/iu }, severity: 'error', note: 'actually = tatsächlich / en réalité / daadwerkelijk; aktuell / actuel / actueel = current' },
  { en: /\bevidence\b/i, target: { fr: /(?<!\p{L})(?<!en )évidences?(?!\p{L})/iu }, severity: 'error', note: 'evidence = preuves; évidence = obviousness (the idiom « mettre en évidence », to highlight, is fine)' },
  { en: /\bsensible\b/i, target: { de: /\bsensibel/iu, fr: /(?<!\p{L})sensible/iu, es: /(?<!\p{L})sensible/iu }, severity: 'error', note: 'sensible = vernünftig / raisonnable; sensibel / sensible = sensitive' },
  { en: /\bsympathetic\b/i, target: { de: /\bsympathisch/iu, fr: /(?<!\p{L})sympathique/iu, nl: /\bsympathiek/iu, es: /(?<!\p{L})simpátic/iu }, severity: 'error', note: 'sympathetic = mitfühlend / compatissant / meelevend; sympathisch = likeable' },
  { en: /\bconsequently\b/i, target: { de: /\bkonsequent/iu }, severity: 'error', note: 'consequently = folglich; konsequent = consistent' },
  { en: /\bbecomes?\b/i, target: { de: /\bbekomm/iu }, severity: 'error', note: 'become = werden; bekommen = to receive' },
  { en: /\blibrary\b/i, target: { fr: /(?<!\p{L})librairie/iu, es: /(?<!\p{L})librería/iu }, severity: 'error', note: 'library = bibliothèque; librairie = bookshop' },
  { en: /\bpipelines?\b/i, target: { nl: /pijpline/iu }, severity: 'error', note: 'pipeline = pijplijn; *pijpline* is an English–Dutch hybrid misspelling (nl agent-corpus review, 2026-12)' },
  { en: /\bschemes?\b|\bscheme-/i, target: { fr: /schéma/iu }, severity: 'error', note: 'colour scheme (light/dark) = mode de couleurs; schéma reads as diagram or data schema (fr agent-corpus review, 2026-12)' },
  { en: /\b(machine )?interpretability\b/i, target: { de: /Interpretierbarkeit/iu, fr: /interprétabilité/iu, nl: /interpreteerbaarheid/iu, es: /interpretabilidad/iu }, severity: 'error', note: 'On this site, machine interpretability = how well machines understand content (maschinelle Verständlichkeit / compréhension par les machines / begrijpelijkheid voor machines). Interpretierbarkeit / interprétabilité / interpreteerbaarheid read as explainable AI (XAI), the opposite direction (2026-12 reconciliation)' },
  { en: /\bcosts?\b/i, target: { es: /(?<!\p{L})costes?(?!\p{L})/iu }, severity: 'error', note: 'Neutral Spanish takes the Latin American form where the two split: costo, not coste (es doctrine review, 2026-12: both appeared)' },
  { en: /\bentry-level\b/i, target: { es: /nivel de entrada/iu }, severity: 'error', note: 'entry-level = nivel inicial, one term throughout (es doctrine review, 2026-12: two batches drifted)' },
  { en: /\brealiz/i, target: { de: /\brealisier/iu, fr: /(?<!\p{L})réalis/iu, nl: /\brealiseer/iu, es: /(?<!\p{L})realiz/iu }, severity: 'review', note: 'realize = understand (erkennen / se rendre compte / beseffen) or implement (realisieren / réaliser / realiseren) — check which' },
  { en: /\bcontrol/i, target: { de: /\bkontroll/iu, fr: /(?<!\p{L})contrôl/iu, nl: /\bcontrole/iu, es: /(?<!\p{L})control(ar|ad)/iu }, severity: 'review', note: 'control = steer (steuern / maîtriser / sturen) vs. check (kontrollieren / contrôler / controleren)' },
];

/** Forms of address the brief excludes: de uses Sie, fr vous, nl je, es usted or impersonal. */
export const WRONG_ADDRESS: Record<Lang, RegExp> = {
  de: /(?<!\p{L})(du|dich|dir|dein\p{L}*)(?!\p{L})/u,
  fr: /(?<!\p{L})(tu|toi|ton|ta|tes)(?!\p{L})/iu,
  nl: /(?<!\p{L})(u|uw)(?!\p{L})/u,
  es: /(?<!\p{L})(tú|vosotr[oa]s|vuestr[oa]s?|os|vos|contigo)(?!\p{L})/u,
};

/** Must appear verbatim in a translation whenever the English has them. */
export const PROTECTED_NAMES = ['Coty Beasley', 'Underline', 'Neighborly', 'IBM Watson', 'Edge Up Sports', 'Kansas City', 'Silicon Prairie News', 'CandyCam', 'GitHub', 'LinkedIn'];

/** English words that are not also common words in de/fr/nl/es (unlike was, is, die, these). */
export const ENGLISH_ONLY = /(?<!\p{L})(the|and|with|that|this|which|their|have|been|would|should|into|than|from|whether)(?!\p{L})/giu;

export const stripMarkup = (s: string) => s.replace(/\[([^[\]]+)\]\{lang=[^}]+\}/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/`[^`]*`/g, ' ');

const MULT: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };
/** Significant numbers, normalized across separator conventions (4,867 / 4.867 / 4 867 / 4’867 / 4.9k). */
export function significantNumbers(s: string): string[] {
  const text = stripMarkup(s).replace(/(\d)[   ](?=\d{3}(?!\d))/g, '$1');
  return [...text.matchAll(/([$€£]?)(\d[\d.,’']*\d|\d)([kKMB])?(?!\p{L})/gu)].flatMap(([, cur, n, rawSuffix]) => {
    const suffix = rawSuffix && (rawSuffix.toLowerCase() === 'k' || cur) ? rawSuffix.toLowerCase() : undefined;
    if (!suffix) {
      const digits = n.replace(/[.,’']/g, '');
      return digits.length >= 2 ? [digits.replace(/0+$/, '') || '0'] : [];
    }
    const value = parseFloat(n.replace(/,(?=\d{3}(?!\d))/g, '').replace(',', '.')) * MULT[suffix];
    return [String(Math.round(value)).replace(/0+$/, '')];
  });
}

