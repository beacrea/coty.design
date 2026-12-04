/**
 * Semantic QA, the mechanical tier: checks that catch meaning errors without
 * a human. Each compares the English source with each authored translation.
 * The judgment tier (claim strength, idioms, connotation, symbols) is the
 * review procedure in content/i18n/QA-REVIEW.md.
 *
 * Reviewed exceptions live in content/i18n/qa-exceptions.json; every entry
 * needs a reason, and stale entries fail.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AUTHORED_TRANSLATED_LOCALES, type Locale } from '../../src/lib/i18n/locales.js';
import { getMessages } from '../../src/lib/i18n/messages.js';
import { getAgentLabels } from '../../server/lib/agent-labels.js';
import { SOURCES, collectTranslatable, readOverlay, type ContentKind } from '../../server/lib/i18n.js';
import { ENGLISH_ONLY, FALSE_FRIENDS, PROTECTED_NAMES, WRONG_ADDRESS, significantNumbers, stripMarkup } from '../../scripts/i18n-qa-rules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/* ------------------------------------------------------------- fixtures */

interface GlossaryTerm { en: string; de?: string; fr?: string; nl?: string; es?: string }
const GLOSSARY: GlossaryTerm[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/i18n/glossary.json'), 'utf-8')).terms;

interface Exception { check: string; locale: string; key: string; value?: string; reason: string }
const EXCEPTIONS: Exception[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/i18n/qa-exceptions.json'), 'utf-8')).exceptions;
const used = new Set<Exception>();
function excepted(check: string, locale: string, key: string, value?: string): boolean {
  const hit = EXCEPTIONS.find((e) => e.check === check && e.locale === locale && e.key === key && (e.value === undefined || e.value === value));
  if (hit) used.add(hit);
  return !!hit;
}

/* ---------------------------------------------------------------- data */

function pairs(locale: Lang): { key: string; en: string; t: string }[] {
  return (Object.keys(SOURCES) as ContentKind[]).flatMap((kind) => {
    const en = collectTranslatable(kind, JSON.parse(fs.readFileSync(SOURCES[kind], 'utf-8')));
    const entries = readOverlay(kind, locale)?.entries ?? {};
    return [...en].filter(([k]) => entries[k]).map(([k, s]) => ({ key: `${kind}.${k}`, en: s, t: entries[k].t }));
  });
}

const SAMPLE = [new String('2'), new String('Ab'), new String('Cd')]; // eslint-disable-line no-new-wrappers
function catalogStrings(node: unknown, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]];
  if (typeof node === 'function') return [[`${prefix}()`, String((node as (...a: unknown[]) => unknown)(...SAMPLE))]];
  if (Array.isArray(node)) return node.flatMap((v, i) => catalogStrings(v, `${prefix}[${i}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => catalogStrings(v, prefix ? `${prefix}.${k}` : k));
  return [];
}

/* ---------------------------------------------------------------- tests */

describe('number extraction (fixture sanity)', () => {
  test('separator conventions normalize to the same number', () => {
    assert.deepEqual(['4,867', '4.867', '4 867', '4’867'].map(significantNumbers), [['4867'], ['4867'], ['4867'], ['4867']]);
  });
  test('k / $…B suffixes expand; tier codes like 2B do not', () => {
    assert.deepEqual(significantNumbers('22k devs, $4.3B, 1A+2B'), ['22', '43']);
    assert.deepEqual(significantNumbers('22.000 Entwickler, 4,3 Mrd. USD'), ['22', '43']);
  });
});

for (const locale of AUTHORED_TRANSLATED_LOCALES) {
  const content = pairs(locale);
  const ui = [...catalogStrings(getMessages(locale)), ...catalogStrings(getAgentLabels(locale))];
  const uiEn = new Map([...catalogStrings(getMessages('en')), ...catalogStrings(getAgentLabels('en'))]);

  describe(`semantics: ${locale} (${content.length} content strings)`, () => {
    for (const ff of FALSE_FRIENDS.filter((f) => f.severity === 'error' && f.target[locale])) {
      test(`${locale}: no false friend — ${ff.note}`, () => {
        const bad = [...content, ...ui.map(([k, t]) => ({ key: k, en: uiEn.get(k) ?? '', t }))]
          .filter((p) => ff.en.test(p.en) && ff.target[locale]!.test(p.t) && !excepted('false-friend', locale, p.key))
          .map((p) => p.key);
        assert.deepEqual(bad, []);
      });
    }

    for (const term of GLOSSARY) {
      test(`${locale}: glossary — /${term.en}/ is rendered as /${term[locale]}/`, () => {
        const en = new RegExp(term.en, 'u');
        const target = new RegExp(term[locale], 'iu');
        // UI catalogs too: the homepage rendered civic tech as public sector while the overlays were clean (2026-12).
        const bad = [...content, ...ui.map(([k, t]) => ({ key: k, en: uiEn.get(k) ?? '', t }))]
          .filter((p) => en.test(p.en) && !target.test(p.t) && !excepted('glossary', locale, p.key, term.en)).map((p) => p.key);
        assert.deepEqual(bad, []);
      });
    }

    test(`${locale}: every significant number in the English survives (separators normalized)`, () => {
      const bad = content.flatMap((p) => {
        const have = new Set(significantNumbers(p.t));
        return significantNumbers(p.en).filter((n) => !have.has(n) && !excepted('numbers', locale, p.key, n)).map((n) => `${p.key}: ${n}`);
      });
      assert.deepEqual(bad, []);
    });

    test(`${locale}: protected names appear verbatim when the English has them`, () => {
      const bad = content.flatMap((p) => PROTECTED_NAMES.filter((n) => p.en.includes(n) && !p.t.includes(n) && !excepted('names', locale, p.key, n)).map((n) => `${p.key}: ${n}`));
      assert.deepEqual(bad, []);
    });

    test(`${locale}: reader is addressed consistently (${{ de: 'Sie', fr: 'vous', nl: 'je', es: 'usted' }[locale]})`, () => {
      const bad = [...content.map((p) => [p.key, p.t] as const), ...ui]
        .filter(([k, t]) => WRONG_ADDRESS[locale].test(stripMarkup(t)) && !excepted('address', locale, k))
        .map(([k]) => k);
      assert.deepEqual(bad, []);
    });

    test(`${locale}: no untranslated English prose (unmarked English outside [..]{lang=en})`, () => {
      const bad = content.filter((p) => {
        const words = stripMarkup(p.t).split(/\s+/).filter(Boolean).length;
        const english = (stripMarkup(p.t).match(ENGLISH_ONLY) ?? []).length;
        return words >= 10 && english / words > 0.15 && !excepted('english', locale, p.key);
      }).map((p) => p.key);
      assert.deepEqual(bad, []);
    });

    test(`${locale}: no long string left identical to the English`, () => {
      const bad = content.filter((p) => p.t === p.en && p.en.length > 40 && !excepted('identical', locale, p.key)).map((p) => p.key);
      assert.deepEqual(bad, []);
    });

    if (locale === 'fr' || locale === 'nl' || locale === 'es') {
      test(`${locale}: headings use sentence case (English Title Case is not a ${locale} convention)`, () => {
        const headings = ui.filter(([k]) => /(heading|label|^doctrine\.(coreThesis|distribution|claims|workingDefinitions|statement|rationale|confidenceLevel|supportingSignals|challenges|evidence|evaluationCriteria|observations))$/.test(k));
        const titleCased = headings.filter(([k, v]) => {
          const words = v.replace(/[& ]/g, ' ').split(/\s+/).filter(Boolean).slice(1);
          const caps = words.filter((w) => /^\p{Lu}\p{Ll}/u.test(w) && !PROTECTED_NAMES.some((n) => n.includes(w)) && !['VP', 'Product', 'Head', 'Watson', 'Sports', 'Edge', 'Up', 'Company', 'News', 'Tech', 'Fast', 'NBC', 'IBM'].includes(w));
          return caps.length > 0 && !excepted('sentence-case', locale, k);
        }).map(([k, v]) => `${k}: ${v}`);
        assert.deepEqual(titleCased, []);
      });
    }
  });
}

describe('qa-exceptions.json', () => {
  test('every exception has a reason', () => {
    assert.deepEqual(EXCEPTIONS.filter((e) => !e.reason?.trim()).map((e) => e.key), []);
  });
  test('no stale exceptions (each still matches a finding)', { concurrency: false }, () => {
    // Runs last in file order: all checks above have recorded their usage by now.
    assert.deepEqual(EXCEPTIONS.filter((e) => !used.has(e)).map((e) => `${e.check}/${e.locale}/${e.key}`), []);
  });
});
