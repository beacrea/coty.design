/**
 * Language of parts (WCAG 3.1.2): passages in another language than the page
 * are marked. One assertion per test; see site.i18n.test.ts for conventions.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath } from 'node:url';
import { LANG_SPAN, langSegments, langSpansToHtml, stripLangSpans } from '../../src/lib/i18n/inline-lang.js';
import { AUTHORED_TRANSLATED_LOCALES, TRANSLATED_LOCALES, isLocale, localizedAsset, localizePath } from '../../src/lib/i18n/locales.js';
import { OVERLAY_DIR, SOURCES, type ContentKind } from '../../server/lib/i18n.js';
import { renderDossierHtml } from '../../server/routes/dossier.js';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');

describe('inline-lang helpers', () => {
  const sample = 'Antwort: „[cheap Internet access]{lang=en}“ – also günstig.';
  test('langSegments splits plain and tagged text', () => {
    assert.deepEqual(langSegments(sample), [
      { text: 'Antwort: „' }, { text: 'cheap Internet access', lang: 'en' }, { text: '“ – also günstig.' },
    ]);
  });
  test('stripLangSpans leaves only the text', () => {
    assert.equal(stripLangSpans(sample), 'Antwort: „cheap Internet access“ – also günstig.');
  });
  test('langSpansToHtml emits <span lang>', () => {
    assert.equal(langSpansToHtml('a [b]{lang=en} c'), 'a <span lang="en">b</span> c');
  });
  test('markdown links are not mistaken for lang spans', () => {
    assert.equal(stripLangSpans('[label](https://x.test)'), '[label](https://x.test)');
  });
});

describe('content markup is well-formed', () => {
  for (const kind of Object.keys(SOURCES) as ContentKind[]) {
    for (const locale of AUTHORED_TRANSLATED_LOCALES) {
      const file = path.join(OVERLAY_DIR, `${kind}.${locale}.json`);
      const entries = (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')).entries : {}) as Record<string, { t: string }>;
      test(`${kind}.${locale}: every "{lang=" belongs to a complete [text]{lang=xx} span`, () => {
        const bad = Object.entries(entries).filter(([, e]) => (e.t.match(/\{lang=/g) ?? []).length !== (e.t.match(LANG_SPAN) ?? []).length);
        assert.deepEqual(bad.map(([k]) => k), []);
      });
      test(`${kind}.${locale}: spans never tag text with the page's own language`, () => {
        const bad = Object.entries(entries).filter(([, e]) => langSegments(e.t).some((s) => s.lang === locale));
        assert.deepEqual(bad.map(([k]) => k), []);
      });
      test(`${kind}.${locale}: span languages are supported locales`, () => {
        const bad = Object.entries(entries).filter(([, e]) => langSegments(e.t).some((s) => s.lang && !isLocale(s.lang.split('-')[0])));
        assert.deepEqual(bad.map(([k]) => k), []);
      });
    }
  }
});

describe('known English passages are marked', () => {
  const cases = [
    ['de', 'developing infrastructure for cheap, available Internet access worldwide'],
    ['fr', 'developing infrastructure for cheap, available Internet access worldwide'],
    ['de', 'Startups: Made in Kansas City'],
    ['fr', 'Startups: Made in Kansas City'],
    ['fr', 'AI-powered Rotten Tomatoes for fantasy football'],
    ['de-CH', 'developing infrastructure for cheap, available Internet access worldwide'],
    ['nl', 'developing infrastructure for cheap, available Internet access worldwide'],
  ] as const;
  for (const [locale, quote] of cases) {
    test(`${locale} dossier: "${quote.slice(0, 40)}…" is inside <span lang="en">`, () => {
      assert.ok(renderDossierHtml(locale).includes(`<span lang="en">${quote}</span>`));
    });
  }
});

describe('outputs', () => {
  for (const locale of TRANSLATED_LOCALES) {
    test(`${locale} dossier: <head> (meta, JSON-LD) contains no raw span markup`, () => {
      const html = renderDossierHtml(locale);
      assert.doesNotMatch(html.slice(0, html.indexOf('<body>')), /\{lang=|<span lang/);
    });
    test(`${locale} dossier: press headlines carry lang="en"`, () => {
      assert.match(renderDossierHtml(locale), /<a href="https?:[^"]+" lang="en">/);
    });
    for (const file of ['llms.txt', 'llms-full.txt']) {
      test(`${locale}/${file}: no raw span markup (Markdown gets bare text)`, () => {
        assert.doesNotMatch(fs.readFileSync(path.join(DIST, localizedAsset(file, locale)), 'utf-8'), /\{lang=/);
      });
    }
    test(`${locale} prerendered claim page: cited source titles carry lang="en"`, () => {
      const html = fs.readFileSync(path.join(DIST, localizePath('/doctrine/execution-constraint', locale), 'index.html'), 'utf-8');
      assert.match(html, /<(a href="[^"]*"|cite) lang="en">/);
    });
  }
  test('English pages do not tag their own text as English', () => {
    const html = fs.readFileSync(path.join(DIST, 'doctrine/execution-constraint/index.html'), 'utf-8');
    assert.doesNotMatch(html, /<(a href="[^"]*"|cite) lang="en">/);
  });
  test('no built HTML file contains raw span markup', () => {
    const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
    assert.deepEqual(walk(DIST).filter((f) => fs.readFileSync(f, 'utf-8').includes('{lang=')).map((f) => path.relative(DIST, f)), []);
  });
});
