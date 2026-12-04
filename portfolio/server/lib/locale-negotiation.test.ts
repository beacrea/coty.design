import assert from 'node:assert/strict';
import test from 'node:test';
import { negotiateLocale } from '../../src/lib/i18n/locales.js';
import { localeRedirectMiddleware } from '../middleware/locale-negotiation.js';

test('negotiateLocale collapses regions and honors q-weights', () => {
  assert.equal(negotiateLocale('de-CH,de;q=0.9,en;q=0.8'), 'de-CH');
  assert.equal(negotiateLocale('gsw-CH,de;q=0.8'), 'de-CH');
  assert.equal(negotiateLocale('de-AT,de;q=0.9'), 'de');
  assert.equal(negotiateLocale('nl-NL,nl;q=0.9,en;q=0.8'), 'nl');
  assert.equal(negotiateLocale('nl-BE'), 'nl');
  assert.equal(negotiateLocale('es-MX,es;q=0.9,en;q=0.8'), 'es');
  assert.equal(negotiateLocale('es-419'), 'es');
  assert.equal(negotiateLocale('es-ES'), 'es');
  assert.equal(negotiateLocale('es-US,en-US;q=0.8'), 'es');
  assert.equal(negotiateLocale('fr-BE,fr;q=0.9'), 'fr');
  assert.equal(negotiateLocale('en-US,en;q=0.9,de;q=0.8'), 'en');
  assert.equal(negotiateLocale('it-CH,it;q=0.9,fr;q=0.7,en;q=0.5'), 'fr');
  assert.equal(negotiateLocale('de;q=0, fr;q=0.4'), 'fr');
  assert.equal(negotiateLocale('it,pt'), null);
  assert.equal(negotiateLocale(''), null);
  assert.equal(negotiateLocale(undefined), null);
});

function run(path: string, headers: Record<string, string>, locals: Record<string, unknown> = {}) {
  const out: { status?: number; location?: string; headers: Record<string, string>; next: boolean } = { headers: {}, next: false };
  const req = { method: 'GET', path, originalUrl: path, headers: { accept: 'text/html', ...headers } } as any;
  const res = {
    locals,
    append: (k: string, v: string) => { out.headers[k.toLowerCase()] = v; },
    setHeader: (k: string, v: string) => { out.headers[k.toLowerCase()] = v; },
    redirect: (status: number, location: string) => { out.status = status; out.location = location; },
  } as any;
  localeRedirectMiddleware(req, res, () => { out.next = true; });
  return out;
}

const firefox = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:128.0) Gecko/20100101 Firefox/128.0';

test('humans on English pages follow their browser language', () => {
  const r = run('/doctrine/execution-constraint', { 'accept-language': 'de-CH,de;q=0.9', 'user-agent': firefox });
  assert.equal(r.status, 302);
  assert.equal(r.location, '/de-ch/doctrine/execution-constraint');
  assert.equal(r.headers.vary, 'Accept-Language, Cookie');
  assert.equal(run('/', { 'accept-language': 'fr-CH', 'user-agent': firefox }).location, '/fr');
});

test('explicit choices win over the browser cue', () => {
  // Cookie from the language switcher
  assert.equal(run('/', { 'accept-language': 'de', cookie: 'theme=dark; lang=en', 'user-agent': firefox }).next, true);
  assert.equal(run('/', { 'accept-language': 'en', cookie: 'lang=fr', 'user-agent': firefox }).location, '/fr');
  // A prefixed URL is never redirected, even against the header
  assert.equal(run('/fr/doctrine', { 'accept-language': 'de', 'user-agent': firefox }).next, true);
});

test('crawlers, agents and non-page requests are never redirected', () => {
  const de = { 'accept-language': 'de' };
  assert.equal(run('/', { ...de, 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }).next, true);
  assert.equal(run('/', { ...de, 'user-agent': firefox }, { isAIAgent: true }).next, true);
  assert.equal(run('/llms.txt', { ...de, 'user-agent': firefox }).next, true);
  assert.equal(run('/assets/index.js', { ...de, 'user-agent': firefox }).headers.vary, undefined);
});

test('shared preferenceRedirect rule (used by server and client render)', async () => {
  const { preferenceRedirect, readLocaleCookie } = await import('../../src/lib/i18n/locales.js');
  // navigator.languages joined with commas — equal weights, order decides
  assert.equal(preferenceRedirect({ pathname: '/', acceptLanguage: 'fr-CH,de-CH,en' }), '/fr');
  assert.equal(preferenceRedirect({ pathname: '/doctrine/', search: '?x=1#top', acceptLanguage: 'de' }), '/de/doctrine?x=1#top');
  assert.equal(preferenceRedirect({ pathname: '/', chosen: 'en', acceptLanguage: 'de' }), null);
  assert.equal(preferenceRedirect({ pathname: '/', chosen: 'bogus', acceptLanguage: 'de' }), '/de');
  assert.equal(preferenceRedirect({ pathname: '/de', chosen: 'fr' }), null);
  assert.equal(preferenceRedirect({ pathname: '/agent-insights', acceptLanguage: 'de' }), null);
  assert.equal(readLocaleCookie('theme=dark; lang=fr'), 'fr');
  assert.equal(readLocaleCookie('xlang=fr'), null);
});
