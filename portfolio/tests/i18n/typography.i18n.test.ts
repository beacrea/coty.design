/**
 * Typography conformance, driven entirely by src/lib/i18n/typography.ts.
 * Adding a language adds its profile there; this suite picks it up. One
 * assertion per test, pass condition in the title.
 *
 * Checked text per locale: UI catalog, agent labels, and every *translated*
 * content string (overlay-backed or derived). Strings still equal to the
 * English source (untranslated fallbacks) follow English rules and are skipped.
 * URLs, code, markdown link targets, and other-language spans are exempt.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { describe } from 'node:test';
import { TRANSLATED_LOCALES, type Locale } from '../../src/lib/i18n/locales.js';
import { getMessages } from '../../src/lib/i18n/messages.js';
import { TYPOGRAPHY } from '../../src/lib/i18n/typography.js';
import { getAgentLabels } from '../../server/lib/agent-labels.js';
import { SOURCES, collectTranslatable, type ContentKind } from '../../server/lib/i18n.js';
import { loadLocalizedCorpus } from '../../server/lib/corpus.js';
import { loadDoctrine } from '../../server/lib/og-meta.js';

// String objects behave as both numbers and strings, so every parametrized message renders.
// eslint-disable-next-line no-new-wrappers
const SAMPLE = [new String('2'), new String('2'), new String('2')];

function strings(node: unknown, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]];
  if (typeof node === 'function') return [[`${prefix}()`, String((node as (...a: unknown[]) => unknown)(...SAMPLE))]];
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${prefix}[${i}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => strings(v, prefix ? `${prefix}.${k}` : k));
  return [];
}

const prose = (s: string) => s
  .replace(/\[([^[\]]+)\]\{lang=[^}]+\}/g, '')
  .replace(/\]\([^)]*\)/g, ']')
  .replace(/`[^`]*`/g, '')
  .replace(/https?:\/\/\S+/g, '')
  .replace(/\.\/[\w./-]+/g, '');

const loaders: Record<ContentKind, (l: Locale) => unknown> = {
  'agent-corpus': loadLocalizedCorpus,
  doctrine: loadDoctrine,
};

function corpusFor(locale: Locale): [string, string][] {
  const out: [string, string][] = [
    ...strings(getMessages(locale)).map(([k, v]) => [`messages.${k}`, v] as [string, string]),
    ...strings(getAgentLabels(locale)).map(([k, v]) => [`agent-labels.${k}`, v] as [string, string]),
  ];
  for (const kind of Object.keys(SOURCES) as ContentKind[]) {
    const english = collectTranslatable(kind, JSON.parse(fs.readFileSync(SOURCES[kind], 'utf-8')));
    for (const [key, value] of collectTranslatable(kind, loaders[kind](locale))) {
      if (value !== english.get(key)) out.push([`${kind}.${key}`, value]);
    }
  }
  return out.map(([k, v]) => [k, prose(v)]);
}

// ’ doubles as apostrophe everywhere (and Swiss thousands separator), so it is never "foreign".
const ALL_QUOTE_CHARS = new Set(Object.values(TYPOGRAPHY).flatMap((p) => [...p.quotes, ...p.nestedQuotes]));
ALL_QUOTE_CHARS.delete('’');

for (const locale of TRANSLATED_LOCALES) {
  const profile = TYPOGRAPHY[locale];
  const text = corpusFor(locale);
  const offending = (re: RegExp) => text.filter(([, v]) => re.test(v)).map(([k]) => k);
  const esc = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const [open, close] = profile.quotes;
  const own = new Set([...profile.quotes, ...profile.nestedQuotes]);
  const foreign = [...ALL_QUOTE_CHARS].filter((c) => !own.has(c));

  describe(`typography: ${locale} (${text.length} strings)`, () => {
    test(`${locale}: no straight double quotes (use ${open}…${close})`, () => {
      assert.deepEqual(offending(/"/), []);
    });
    test(`${locale}: typographic apostrophe ’ only (no ASCII ')`, () => {
      assert.deepEqual(offending(/'/), []);
    });
    test(`${locale}: ellipsis is one character … (no ...)`, () => {
      assert.deepEqual(offending(/\.\.\./), []);
    });
    test(`${locale}: primary quotes ${open} ${close} are balanced`, () => {
      const count = (v: string, c: string) => v.split(c).length - 1;
      assert.deepEqual(text.filter(([, v]) => count(v, open) !== count(v, close)).map(([k]) => k), []);
    });
    if (foreign.length) {
      test(`${locale}: no quotation marks from other conventions (${foreign.join(' ')})`, () => {
        assert.deepEqual(offending(new RegExp(`[${foreign.map(esc).join('')}]`)), []);
      });
    }
    if (profile.quoteInnerSpace) {
      test(`${locale}: narrow no-break space inside ${open} ${close}`, () => {
        assert.deepEqual(offending(new RegExp(`${esc(open)}(?![\\u202F\\u00A0])|(?<![\\u202F\\u00A0])${esc(close)}`)), []);
      });
    } else {
      test(`${locale}: no space inside ${open}…${close}`, () => {
        assert.deepEqual(offending(new RegExp(`${esc(open)}\\s|\\s${esc(close)}`)), []);
      });
    }
    if (profile.spaceBeforeHighPunctuation) {
      test(`${locale}: no plain space before ; : ! ?`, () => {
        assert.deepEqual(offending(/ [;:!?]/), []);
      });
      test(`${locale}: no-break space before ; ! ? and label colons`, () => {
        assert.deepEqual(offending(/[\p{L}\d)»*][;!?](?=\s|$)|[\p{L})»*]:(?=\s)/u), []);
      });
    } else {
      test(`${locale}: no space before ; : ! ?`, () => {
        assert.deepEqual(offending(/[   ][;:!?](?=\s|$)/), []);
      });
    }
    if (profile.parentheticalDash === 'attached') {
      test(`${locale}: parenthetical dash is an em dash attached to the aside (—inciso—), never a spaced dash`, () => {
        assert.deepEqual(offending(/\s[–—]\s/), []);
      });
    } else {
      const otherDash = profile.parentheticalDash === ' – ' ? ' — ' : ' – ';
      test(`${locale}: parenthetical dash is "${profile.parentheticalDash.trim()}" (never spaced "${otherDash.trim()}")`, () => {
        assert.deepEqual(offending(new RegExp(otherDash)), []);
      });
    }
    if (profile.invertedOpeners) {
      test(`${locale}: every ? and ! has its opening ¿ ¡`, () => {
        const count = (v: string, c: string) => v.split(c).length - 1;
        assert.deepEqual(text.filter(([, v]) => count(v, '?') !== count(v, '¿') || count(v, '!') !== count(v, '¡')).map(([k]) => k), []);
      });
    }
    for (const rule of profile.forbidden) {
      test(`${locale}: ${rule.reason}`, () => {
        assert.deepEqual(offending(rule.pattern), []);
      });
    }
  });
}
