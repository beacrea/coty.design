/**
 * i18n conformance suite for the built site (portfolio/dist).
 *
 * Written after the W3C i18n test-writing guidance
 * (https://github.com/w3c/i18n-tests/wiki/Creating-tests-for-the-i18n-test-suite),
 * adapted from browser conformance to site conformance:
 *  - one test = one specific assertion; the test title states the pass
 *    condition ("<locale> <page>: <what must hold>");
 *  - basic functionality first (declaration, encoding, alternates), edge
 *    cases second;
 *  - real target-language text, not lorem ipsum (we test the shipped copy);
 *  - control tests guard preconditions so a missing build reads as "invalid",
 *    not as a pass/fail of the feature.
 * Coverage follows the W3C Internationalization Checker categories that apply
 * to an LTR-only site: character encoding, language declarations, language
 * of parts, alternates (hreflang), plus localization integrity.
 * Direction (dir/bidi) is out of scope while every locale is LTR — add tests
 * here before adding an RTL locale.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AGENT_DOCUMENTS, LOCALES, LOCALE_META, PAGE_BASE_PATHS, localizePath, localizedAsset, parseLocalePath, type Locale } from '../../src/lib/i18n/locales.js';
import { getMessages } from '../../src/lib/i18n/messages.js';
import { getDoctrineClaimSlugs } from '../../server/lib/og-meta.js';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');
const BASE = 'https://coty.design';
const BCP47 = /^[a-z]{2,3}(-[A-Z]{2}|-[0-9]{3})?$/;

const basePaths = [...PAGE_BASE_PATHS, ...getDoctrineClaimSlugs().map((s) => `/doctrine/${encodeURIComponent(s)}`)];
const fileFor = (urlPath: string) => path.join(DIST, urlPath === '/' ? 'index.html' : `${urlPath.slice(1)}/index.html`);
const read = (urlPath: string) => fs.readFileSync(fileFor(urlPath), 'utf-8');

function attr(tag: string, name: string): string | undefined {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}
function alternates(html: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const tag of html.match(/<link rel="alternate" hreflang="[^"]*"[^>]*>/g) ?? []) out.set(attr(tag, 'hreflang')!, attr(tag, 'href')!);
  return out;
}
/** Escapes every regex metacharacter, backslash included. */
function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

function visibleText(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script[^>]*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style[^>]*>/gi, ' ')
    .replace(/<head\b[\s\S]*?<\/head[^>]*>/i, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ');
}

describe('control: build artifacts exist (otherwise results below are invalid)', () => {
  test('dist/ has been built with the static prerender', () => {
    assert.ok(LOCALES.every((l) => fs.existsSync(fileFor(localizePath('/', l)))), 'run `npm run build` first');
  });
});

for (const locale of LOCALES) {
  for (const basePath of basePaths) {
    const urlPath = localizePath(basePath, locale);
    const label = `${locale} ${basePath}`;

    describe(label, () => {
      const html = fs.existsSync(fileFor(urlPath)) ? read(urlPath) : '';

      // --- character encoding -------------------------------------------
      test(`${label}: declares UTF-8 with <meta charset> within the first 1024 bytes`, () => {
        const head = Buffer.from(html).subarray(0, 1024).toString('utf-8');
        assert.match(head, /<meta charset="utf-8"\s*\/?>/i);
      });

      test(`${label}: file decodes as valid UTF-8 (no U+FFFD replacement characters)`, () => {
        assert.ok(!html.includes('�'));
      });

      // --- language declarations ----------------------------------------
      test(`${label}: <html lang> is "${LOCALE_META[locale].htmlLang}"`, () => {
        assert.equal(html.match(/<html lang="([^"]*)"/)?.[1], LOCALE_META[locale].htmlLang);
      });

      test(`${label}: <html lang> is a well-formed BCP 47 tag`, () => {
        assert.match(html.match(/<html lang="([^"]*)"/)?.[1] ?? '', BCP47);
      });

      test(`${label}: og:locale is ${LOCALE_META[locale].ogLocale}`, () => {
        assert.match(html, new RegExp(`<meta property="og:locale" content="${LOCALE_META[locale].ogLocale}"`));
      });

      // --- alternates (hreflang) ----------------------------------------
      test(`${label}: canonical points to its own locale URL`, () => {
        assert.match(html, new RegExp(`<link rel="canonical" href="${BASE}${escapeRegExp(urlPath)}"`));
      });

      test(`${label}: hreflang cluster lists every locale plus x-default`, () => {
        assert.deepEqual([...alternates(html).keys()].sort(), [...LOCALES.map((l) => LOCALE_META[l].htmlLang), 'x-default'].sort());
      });

      test(`${label}: hreflang cluster is self-referencing`, () => {
        assert.equal(alternates(html).get(LOCALE_META[locale].htmlLang), `${BASE}${urlPath}`);
      });

      test(`${label}: every hreflang target is reciprocal (links back to this page)`, () => {
        for (const [, href] of alternates(html)) {
          const target = href.slice(BASE.length) || '/';
          assert.equal(alternates(read(target)).get(LOCALE_META[locale].htmlLang), `${BASE}${urlPath}`, `missing return link on ${target}`);
        }
      });

      test(`${label}: x-default points to the unprefixed English URL`, () => {
        assert.equal(alternates(html).get('x-default'), `${BASE}${basePath}`);
      });

      test(`${label}: llms.txt link points to this locale's document`, () => {
        const expected = localizedAsset('llms.txt', locale);
        assert.match(html, new RegExp(`rel="describedby" type="text/markdown" href="${escapeRegExp(expected)}"`));
      });

      // --- localization integrity (real text) ---------------------------
      if (locale !== 'en') {
        test(`${label}: no untranslated English UI strings in static content`, () => {
          const text = visibleText(html);
          const en = getMessages('en');
          const local = getMessages(locale);
          const leaks = [en.doctrine.backToDoctrine, en.doctrine.backToPortfolio, en.doctrine.coreThesis, en.doctrine.workingDefinitions,
            en.doctrine.rationale, en.doctrine.supportingSignals, en.doctrine.evaluationCriteria, en.site.capabilities.heading]
            .filter((s, i) => s !== [local.doctrine.backToDoctrine, local.doctrine.backToPortfolio, local.doctrine.coreThesis,
              local.doctrine.workingDefinitions, local.doctrine.rationale, local.doctrine.supportingSignals,
              local.doctrine.evaluationCriteria, local.site.capabilities.heading][i])
            .filter((s) => text.includes(s.replace(/ /g, ' ')));
          assert.deepEqual(leaks, []);
        });

        test(`${label}: internal links stay inside the ${localizePath('/', locale)} locale`, () => {
          const body = html.slice(html.indexOf('<body'));
          const hrefs = [...body.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]).filter((h) => !/\.\w+$/.test(h));
          assert.deepEqual(hrefs.filter((h) => parseLocalePath(h).locale !== locale), []);
        });
      }
    });
  }
}

describe('language of parts (WCAG 3.1.2)', () => {
  test('language switcher entries carry their own lang/hreflang (checked in component source)', () => {
    const src = fs.readFileSync(path.resolve(DIST, '../src/components/LanguageSwitcher.svelte'), 'utf-8');
    assert.match(src, /hreflang=\{LOCALE_META\[code\]\.htmlLang\}/);
    assert.match(src, /lang=\{LOCALE_META\[code\]\.htmlLang\}/);
  });
});

describe('sitemap', () => {
  const xml = fs.existsSync(path.join(DIST, 'sitemap.xml')) ? fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf-8') : '';
  for (const locale of LOCALES) {
    for (const basePath of basePaths) {
      const loc = `${BASE}${localizePath(basePath, locale)}`;
      test(`sitemap: ${loc} is listed with a ${LOCALES.length + 1}-entry hreflang cluster`, () => {
        const block = xml.split('<url>').find((b) => b.includes(`<loc>${loc}</loc>`)) ?? '';
        assert.equal((block.match(/<xhtml:link rel="alternate"/g) ?? []).length, LOCALES.length + 1);
      });
    }
  }
});

describe('sitemap resources', () => {
  for (const locale of LOCALES) {
    for (const file of AGENT_DOCUMENTS) {
      const loc = `${BASE}${localizedAsset(file, locale)}`;
      test(`sitemap: lists ${loc}`, () => {
        assert.ok(fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf-8').includes(`<loc>${loc}</loc>`));
      });
    }
  }
});

describe('404', () => {
  test('404.html is noindex', () => {
    assert.match(fs.readFileSync(path.join(DIST, '404.html'), 'utf-8'), /<meta name="robots" content="noindex/);
  });
  test('404.html advertises no hreflang alternates', () => {
    assert.doesNotMatch(fs.readFileSync(path.join(DIST, '404.html'), 'utf-8'), /hreflang=/);
  });
});

describe('agent documents', () => {
  for (const locale of LOCALES) {
    for (const file of AGENT_DOCUMENTS) {
      const rel = localizedAsset(file, locale).slice(1);
      test(`${rel}: links to its counterparts in the other locales`, () => {
        const md = fs.readFileSync(path.join(DIST, rel), 'utf-8');
        for (const other of LOCALES.filter((l) => l !== locale)) {
          assert.ok(md.includes(`${BASE}${localizedAsset(file, other)}`), `missing ${other}`);
        }
      });
    }
  }
});

export type { Locale };
