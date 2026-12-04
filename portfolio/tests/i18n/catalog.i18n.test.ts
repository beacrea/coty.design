/**
 * i18n catalog suite: message catalogs and translation overlays, independent
 * of the build. One assertion per test, pass condition in the title (see
 * site.i18n.test.ts for the W3C-derived conventions).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { describe } from 'node:test';
import { LOCALES, TRANSLATED_LOCALES, type Locale } from '../../src/lib/i18n/locales.js';
import { formatDate, getMessages } from '../../src/lib/i18n/messages.js';
import { getAgentLabels } from '../../server/lib/agent-labels.js';
import { SOURCES, collectTranslatable, readOverlay, type ContentKind } from '../../server/lib/i18n.js';

// A String object works as both a number (`n > 1`, `n === 1` is false) and a string (`.toLowerCase()`),
// so one sample exercises every parametrized message regardless of its parameter types.
// eslint-disable-next-line no-new-wrappers
const SAMPLE_ARGS = [new String('2'), new String('2'), new String('2')];

/** All string leaves of a catalog (functions sampled with representative args). */
function strings(node: unknown, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]];
  if (typeof node === 'function') return [[`${prefix}()`, String((node as (...a: unknown[]) => unknown)(...SAMPLE_ARGS))]];
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${prefix}[${i}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => strings(v, prefix ? `${prefix}.${k}` : k));
  return [];
}
const shape = (node: unknown) => strings(node).map(([k]) => k);

describe('catalog shape parity', () => {
  for (const locale of TRANSLATED_LOCALES) {
    test(`messages.${locale} has exactly the keys of messages.en`, () => {
      assert.deepEqual(shape(getMessages(locale)), shape(getMessages('en')));
    });
    test(`agent-labels.${locale} has exactly the keys of agent-labels.en`, () => {
      assert.deepEqual(shape(getAgentLabels(locale)), shape(getAgentLabels('en')));
    });
    test(`messages.${locale} has no empty strings`, () => {
      assert.deepEqual(strings(getMessages(locale)).filter(([, v]) => !v.trim()).map(([k]) => k), []);
    });
  }
});

describe('plural rules follow CLDR (Intl.PluralRules)', () => {
  // French treats 0 and 1 as singular; German and English only 1.
  const cases: [keyof ReturnType<typeof getMessages>['doctrine'], Record<Locale, [string, string]>][] = [
    ['sources', { en: ['source', 'sources'], de: ['Quelle', 'Quellen'], fr: ['source', 'sources'] }],
    ['challengesCount', { en: ['challenge', 'challenges'], de: ['Einwand', 'Einwände'], fr: ['objection', 'objections'] }],
  ];
  for (const locale of LOCALES) {
    const rules = new Intl.PluralRules(locale);
    for (const [key, forms] of cases) {
      for (const n of [0, 1, 2, 5]) {
        const expected = forms[locale][rules.select(n) === 'one' ? 0 : 1];
        test(`${locale} doctrine.${String(key)}(${n}) uses the "${rules.select(n)}" form "${expected}"`, () => {
          const fn = getMessages(locale).doctrine[key] as (n: number) => string;
          assert.equal(fn(n), `${n} ${expected}`);
        });
      }
    }
  }
});

describe('date formatting', () => {
  const expected: Record<Locale, string> = { en: 'December 4, 2026', de: '4. Dezember 2026', fr: '4 décembre 2026' };
  for (const locale of LOCALES) {
    test(`${locale} formatDate("2026-12-04") is "${expected[locale]}"`, () => {
      assert.equal(formatDate('2026-12-04', locale), expected[locale]);
    });
  }
});

describe('typography', () => {
  const catalogs = (locale: Locale) => [...strings(getMessages(locale)), ...strings(getAgentLabels(locale))];

  test('fr: no plain space before : ; ? ! (must be U+202F or U+00A0)', () => {
    assert.deepEqual(catalogs('fr').filter(([, v]) => / [:;?!]/.test(v)).map(([k]) => k), []);
  });
  test('fr: label colons are preceded by a no-break space', () => {
    // Exclude URL schemes and times, which legitimately have no space.
    assert.deepEqual(catalogs('fr').filter(([, v]) => /[^\s  /\d]:(\s|$)/.test(v)).map(([k]) => k), []);
  });
  for (const locale of TRANSLATED_LOCALES) {
    test(`${locale}: uses typographic apostrophe ’ (no ASCII ')`, () => {
      assert.deepEqual(catalogs(locale).filter(([, v]) => /\p{L}'\p{L}/u.test(v)).map(([k]) => k), []);
    });
    test(`${locale}: no straight double quotes in copy`, () => {
      assert.deepEqual(catalogs(locale).filter(([, v]) => /"/.test(v)).map(([k]) => k), []);
    });
  }
});

describe('overlay integrity: transcreation may rewrite prose, never drop facts', () => {
  const urls = (s: string) => (s.match(/https?:\/\/[^\s)\]"]+/g) ?? []).sort();
  const links = (s: string) => (s.match(/\]\(([^)]+)\)/g) ?? []).sort();
  const years = (s: string) => [...new Set(s.match(/\b(19|20)\d{2}\b/g) ?? [])].sort();
  const markdown = (s: string) => (s.match(/\*\*|`/g) ?? []).length;

  for (const kind of Object.keys(SOURCES) as ContentKind[]) {
    const english = collectTranslatable(kind, JSON.parse(fs.readFileSync(SOURCES[kind], 'utf-8')));
    for (const locale of TRANSLATED_LOCALES) {
      const entries = readOverlay(kind, locale)?.entries ?? {};
      const pairs = [...english].filter(([k]) => entries[k]).map(([k, en]) => [k, en, entries[k].t] as const);

      test(`${kind}.${locale}: every URL in the English survives in the translation`, () => {
        assert.deepEqual(pairs.filter(([, en, t]) => urls(en).some((u) => !t.includes(u))).map(([k]) => k), []);
      });
      test(`${kind}.${locale}: every markdown link target survives`, () => {
        assert.deepEqual(pairs.filter(([, en, t]) => links(en).some((l) => !t.includes(l))).map(([k]) => k), []);
      });
      test(`${kind}.${locale}: every year mentioned in the English is still mentioned`, () => {
        assert.deepEqual(pairs.filter(([, en, t]) => years(en).some((y) => !t.includes(y))).map(([k]) => k), []);
      });
      test(`${kind}.${locale}: bold/code markdown markers are balanced as in the English`, () => {
        assert.deepEqual(pairs.filter(([, en, t]) => markdown(en) !== markdown(t)).map(([k]) => k), []);
      });
    }
  }
});

describe('typography in transcreated content (overlays)', () => {
  /** Remove what other conventions govern: URLs, code, link targets, and other-language spans. */
  const prose = (s: string) => s
    .replace(/\[([^[\]]+)\]\{lang=[^}]+\}/g, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/`[^`]*`/g, '')
    .replace(/https?:\/\/\S+/g, '');

  for (const kind of Object.keys(SOURCES) as ContentKind[]) {
    for (const locale of TRANSLATED_LOCALES) {
      const entries = Object.entries(readOverlay(kind, locale)?.entries ?? {}).map(([k, e]) => [k, prose(e.t)] as const);
      const offending = (re: RegExp) => entries.filter(([, t]) => re.test(t)).map(([k]) => k);

      test(`${kind}.${locale}: no straight double quotes (use ${locale === 'de' ? '„…“' : '« … »'})`, () => {
        assert.deepEqual(offending(/"/), []);
      });
      test(`${kind}.${locale}: typographic apostrophe ’ only`, () => {
        assert.deepEqual(offending(/'/), []);
      });
      test(`${kind}.${locale}: no ASCII ... (use …)`, () => {
        assert.deepEqual(offending(/\.\.\./), []);
      });
      test(`${kind}.${locale}: no spaced hyphen used as a dash`, () => {
        assert.deepEqual(offending(/ - /), []);
      });

      if (locale === 'de') {
        test(`${kind}.de: quotes are „…“, never «…» or “…”`, () => {
          assert.deepEqual(offending(/[«»]|“[^“„]*”/), []);
        });
        test(`${kind}.de: every „ is closed by “`, () => {
          assert.deepEqual(entries.filter(([, t]) => (t.match(/„/g) ?? []).length !== (t.match(/“/g) ?? []).length).map(([k]) => k), []);
        });
        test(`${kind}.de: parenthetical dashes are en dashes (no em dash)`, () => {
          assert.deepEqual(offending(/—/), []);
        });
      } else {
        test(`${kind}.fr: guillemets « » are balanced`, () => {
          assert.deepEqual(entries.filter(([, t]) => (t.match(/«/g) ?? []).length !== (t.match(/»/g) ?? []).length).map(([k]) => k), []);
        });
        test(`${kind}.fr: narrow no-break space inside « »`, () => {
          assert.deepEqual(offending(/«(?![  ])|(?<![  ])»/), []);
        });
        test(`${kind}.fr: no plain space before ; : ! ?`, () => {
          assert.deepEqual(offending(/ [;:!?]/), []);
        });
        test(`${kind}.fr: no-break space before ; ! ? and label colons`, () => {
          assert.deepEqual(offending(/[\p{L}\d)»*][;!?](?=\s|$)|[\p{L})»*]:(?=\s)/u), []);
        });
        test(`${kind}.fr: no “…” English-style quotes (use « … »)`, () => {
          assert.deepEqual(offending(/“[^”]*”/), []);
        });
      }
    }
  }
});
