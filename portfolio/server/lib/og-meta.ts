import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadLocalized, invalidateLocalizedCache } from './i18n.js';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localizePath, localizedAsset, parseLocalePath, type Locale } from '../../src/lib/i18n/locales.js';
import { getMessages, type DoctrineStatus } from '../../src/lib/i18n/messages.js';
import { langSpansToHtml, stripLangSpans, emphasisToHtml } from '../../src/lib/i18n/inline-lang.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://coty.design';

export interface PageMeta {
  title: string;
  description: string;
  twitterDescription?: string;
  url: string;
  /** Defaults to English when omitted (keeps older call sites/tests valid). */
  locale?: Locale;
  /** Locale-free path, used to build hreflang alternates. */
  basePath?: string;
}

interface RawClaim {
  '@id'?: string;
  shortName?: string;
  title?: string;
  statement?: string;
  rationale?: string;
  status?: string;
  claimNumber?: string;
  supportingSignals?: string[];
  challenges?: string[];
  evaluationCriteria?: string[];
  evidence?: Array<{
    sourceTitle?: string;
    sourceUrl?: string;
    summary?: string;
  }>;
}

interface RawDoctrine {
  '@id'?: string;
  name?: string;
  description?: string;
  thesis?: string;
  dateModified?: string;
  author?: { name?: string };
  definitions?: Array<{ term?: string; description?: string }>;
  claims?: RawClaim[];
}

function homeMeta(locale: Locale): PageMeta {
  const m = getMessages(locale).meta;
  return {
    title: m.title,
    description: m.description,
    twitterDescription: m.twitterDescription,
    url: `${BASE_URL}${localizePath('/', locale)}`,
    locale,
    basePath: '/',
  };
}

export const HOME_META: PageMeta = homeMeta(DEFAULT_LOCALE);

/** For 404s: home copy, but no basePath, so no hreflang cluster is advertised. */
export const NOT_FOUND_META: PageMeta = { ...HOME_META, basePath: undefined };

let doctrineCache: RawDoctrine | null = null;

export function invalidateDoctrineCache(): void {
  doctrineCache = null;
  invalidateLocalizedCache('doctrine');
}

/** Doctrine with the locale overlay applied; enum fields (status/tier/role) stay English by design. */
export function loadDoctrine(locale: Locale = DEFAULT_LOCALE): RawDoctrine {
  return loadLocalized('doctrine', locale, loadSourceDoctrine);
}

function loadSourceDoctrine(): RawDoctrine {
  if (doctrineCache) return doctrineCache;
  const docPath = path.resolve(__dirname, '../../public/doctrine.jsonld');
  const raw = fs.readFileSync(docPath, 'utf-8');
  doctrineCache = JSON.parse(raw) as RawDoctrine;
  return doctrineCache;
}

function plainTextSummary(value: string | undefined, maxLength = 155): string {
  const text = stripLangSpans(value ?? '')
    .replace(/[*_~`#]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace > 100 ? lastSpace : maxLength - 1).trimEnd()}…`;
}

function claimSlug(claim: RawClaim): string {
  return claim.shortName || (claim['@id'] ?? '').replace(/^#/, '');
}

function findClaim(claimId: string, locale: Locale = DEFAULT_LOCALE): RawClaim | undefined {
  const decoded = decodeURIComponent(claimId);
  return (loadDoctrine(locale).claims ?? []).find((claim) => {
    const id = (claim['@id'] ?? '').replace(/^#/, '');
    return id === decoded || claim.shortName === decoded;
  });
}

export function getDoctrineClaimSlugs(): string[] {
  return (loadDoctrine().claims ?? []).map(claimSlug).filter(Boolean);
}

function getDoctrineMeta(locale: Locale): PageMeta {
  const doctrine = loadDoctrine(locale);
  const title = doctrine.name
    ? `${doctrine.name} — Coty Beasley`
    : `${getMessages(locale).doctrine.title} — Coty Beasley`;
  const description = plainTextSummary(doctrine.thesis ?? doctrine.description);
  return { title, description, url: `${BASE_URL}${localizePath('/doctrine', locale)}`, locale, basePath: '/doctrine' };
}

function getClaimMeta(claimId: string, locale: Locale): PageMeta | null {
  const claim = findClaim(claimId, locale);
  if (!claim) return null;
  const claimTitle = claim.title ?? claimId;
  const resolvedId = claimSlug(claim) || claimId;
  const basePath = `/doctrine/${resolvedId}`;
  return {
    title: `${claimTitle} — Coty Beasley`,
    description: plainTextSummary(claim.statement),
    url: `${BASE_URL}${localizePath(basePath, locale)}`,
    locale,
    basePath,
  };
}

export function resolvePageMeta(urlPath: string): PageMeta | null {
  const { locale, path: localPath } = parseLocalePath(urlPath);
  const normalized = localPath.replace(/\/$/, '') || '/';

  if (normalized === '/') return homeMeta(locale);

  if (normalized === '/doctrine') return getDoctrineMeta(locale);

  const claimMatch = normalized.match(/^\/doctrine\/(.+)$/);
  if (claimMatch) {
    const claimId = claimMatch[1];
    return getClaimMeta(claimId, locale);
  }

  return null;
}

export function injectMetaTags(html: string, rawMeta: PageMeta): string {
  // Attributes and <title> are text-only: drop language-of-parts markers.
  const meta = { ...rawMeta, title: stripLangSpans(rawMeta.title), description: stripLangSpans(rawMeta.description) };
  let result = html;

  result = result.replace(
    /(<title>)[^<]*(<\/title>)/,
    `$1${escapeHtml(meta.title)}$2`,
  );

  result = result.replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.description)}$2`,
  );

  result = result.replace(
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.url)}$2`,
  );

  result = result.replace(
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.title)}$2`,
  );

  result = result.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.description)}$2`,
  );

  result = result.replace(
    /(<meta\s+name="twitter:url"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.url)}$2`,
  );

  result = result.replace(
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    `$1${escapeHtml(meta.title)}$2`,
  );

  const twitterDesc = meta.twitterDescription ?? meta.description;
  result = result.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(twitterDesc)}$2`,
  );

  result = result.replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    `$1${escapeHtml(meta.url)}$2`,
  );

  const locale = meta.locale ?? DEFAULT_LOCALE;
  result = result.replace(/<html lang="[^"]*"/, `<html lang="${LOCALE_META[locale].htmlLang}"`);
  result = result.replace(
    /(<link\s+rel="describedby"\s+type="text\/markdown"\s+href=")[^"]*(")/,
    `$1${localizedAsset('llms.txt', locale)}$2`,
  );

  // Idempotent: the prerendered English index.html doubles as the Express
  // template, so strip any cluster from a previous pass before re-inserting.
  result = result
    .replace(/\n\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '')
    .replace(/\n\s*<meta property="og:locale(?::alternate)?" content="[^"]*" \/>/g, '');

  // hreflang cluster + og:locale. Only for resolvable pages: a 404 must not advertise alternates.
  if (meta.basePath) {
    const alternates = [
      ...LOCALES.map((l) => `<link rel="alternate" hreflang="${LOCALE_META[l].htmlLang}" href="${escapeHtml(`${BASE_URL}${localizePath(meta.basePath!, l)}`)}" />`),
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(`${BASE_URL}${meta.basePath}`)}" />`,
      `<meta property="og:locale" content="${LOCALE_META[locale].ogLocale}" />`,
      ...LOCALES.filter((l) => l !== locale).map((l) => `<meta property="og:locale:alternate" content="${LOCALE_META[l].ogLocale}" />`),
    ].join('\n    ');
    result = result.replace(/(<link\s+rel="canonical"[^>]*>)/, `$1\n    ${alternates}`);
  }

  return result;
}

/**
 * Swap the pre-hydration placeholder (static English copy in index.html) for
 * the locale's opener so non-English pages don't flash English before mount
 * and crawlers that skip JS still see localized text.
 */
export function injectHomePlaceholder(html: string, urlPath: string): string {
  const { locale, path: localPath } = parseLocalePath(urlPath);
  if (locale === DEFAULT_LOCALE || (localPath.replace(/\/$/, '') || '/') !== '/') return html;
  const { opener } = getMessages(locale).site;
  return html.replace(
    /<div id="app-placeholder">[\s\S]*?<\/div>\s*<div id="app"><\/div>/,
    `<div id="app-placeholder">
      <div class="placeholder-content">
        <h1>${escapeHtml(opener.name)}</h1>
        <p class="placeholder-role">${escapeHtml(opener.role)}</p>
        <p class="placeholder-summary">${escapeHtml(opener.summary)}</p>
      </div>
    </div>\n    <div id="app"></div>`,
  );
}

export function injectDoctrinePage(html: string, urlPath: string): string {
  const { locale, path: localPath } = parseLocalePath(urlPath);
  const normalized = localPath.replace(/\/$/, '');
  if (normalized !== '/doctrine' && !normalized.startsWith('/doctrine/')) return injectHomePlaceholder(html, urlPath);

  const doctrine = loadDoctrine(locale);
  const claimId = normalized.startsWith('/doctrine/') ? normalized.slice('/doctrine/'.length) : null;
  const claim = claimId ? findClaim(claimId, locale) : undefined;
  const body = claim ? renderClaimBody(doctrine, claim, locale) : renderDoctrineBody(doctrine, locale);
  const jsonLd = claim ? claimStructuredData(doctrine, claim, locale) : doctrineStructuredData(doctrine, locale);

  return html
    .replace(
      /<script id="page-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="page-structured-data" type="application/ld+json">${stripLangSpans(safeJson(jsonLd))}</script>`,
    )
    .replace(
      /<div id="app-placeholder">[\s\S]*?<\/div>\s*<div id="app"><\/div>/,
      `<div id="app-placeholder">${body}</div>\n    <div id="app"></div>`,
    );
}

function renderDoctrineBody(doctrine: RawDoctrine, locale: Locale = DEFAULT_LOCALE): string {
  const t = getMessages(locale).doctrine;
  const claims = doctrine.claims ?? [];
  return `<main class="placeholder-content doctrine-static">
    <nav><a href="${localizePath('/', locale)}">${escapeHtml(t.backToPortfolio)}</a></nav>
    <header>
      <h1>${escapeHtml(t.title)}</h1>
      <p>${escapeHtml((doctrine.name ?? t.title).replace(t.namePrefix, '').replace('Doctrine: ', ''))}</p>
      <p>${escapeHtml(t.attribution)}</p>
    </header>
    <section aria-labelledby="core-thesis"><h2 id="core-thesis">${escapeHtml(t.coreThesis)}</h2><blockquote>${bodyText(doctrine.thesis ?? '')}</blockquote></section>
    <section aria-labelledby="doctrine-claims"><h2 id="doctrine-claims">${escapeHtml(t.claims)}</h2>
      <ol>${claims.map((claim) => `<li><article>
        <h3><a href="${localizePath(`/doctrine/${encodeURIComponent(claimSlug(claim))}`, locale)}">${escapeHtml(claim.title ?? claimSlug(claim))}</a></h3>
        <p>${bodyText((claim.statement ?? ''))}</p>
      </article></li>`).join('')}</ol>
    </section>
    ${doctrine.definitions?.length ? `<section aria-labelledby="working-definitions"><h2 id="working-definitions">${escapeHtml(t.workingDefinitions)}</h2><dl>${doctrine.definitions.map((definition) => `<dt>${escapeHtml(definition.term ?? '')}</dt><dd>${bodyText(definition.description ?? '')}</dd>`).join('')}</dl></section>` : ''}
  </main>`;
}

function renderClaimBody(doctrine: RawDoctrine, claim: RawClaim, locale: Locale = DEFAULT_LOCALE): string {
  const t = getMessages(locale).doctrine;
  const status = claim.status ? (t.statuses[claim.status as DoctrineStatus] ?? claim.status) : '';
  const list = (heading: string, items: string[] | undefined) => items?.length
    ? `<section><h2>${heading}</h2><ul>${items.map((item) => `<li>${bodyText((item))}</li>`).join('')}</ul></section>`
    : '';
  const en = locale === 'en' ? '' : ' lang="en"'; // cited source titles stay in their original language
  return `<main class="placeholder-content doctrine-static">
    <nav><a href="${localizePath('/doctrine', locale)}">${escapeHtml(t.backToDoctrine)}</a></nav>
    <article>
      <header><p>${escapeHtml(t.claimLabel)} ${escapeHtml(claim.claimNumber ?? '')}${status ? ` · ${escapeHtml(status)}` : ''}</p><h1>${escapeHtml(claim.title ?? claimSlug(claim))}</h1></header>
      <section><h2>${escapeHtml(t.statement)}</h2><p>${bodyText((claim.statement ?? ''))}</p></section>
      ${claim.rationale ? `<section><h2>${escapeHtml(t.rationale)}</h2><p>${bodyText((claim.rationale))}</p></section>` : ''}
      ${list(t.supportingSignals, claim.supportingSignals)}
      ${list(t.challenges, claim.challenges)}
      ${claim.evidence?.length ? `<section><h2>${escapeHtml(t.evidence)}</h2><ul>${claim.evidence.map((item) => `<li>${item.sourceUrl ? `<a href="${escapeHtml(item.sourceUrl)}"${en}>${escapeHtml(item.sourceTitle ?? item.sourceUrl)}</a>` : `<cite${en}>${escapeHtml(item.sourceTitle ?? '')}</cite>`}${item.summary ? ` — ${bodyText((item.summary))}` : ''}</li>`).join('')}</ul></section>` : ''}
      ${list(t.evaluationCriteria, claim.evaluationCriteria)}
    </article>
  </main>`;
}

function doctrineStructuredData(doctrine: RawDoctrine, locale: Locale = DEFAULT_LOCALE): object {
  const pageUrl = `${BASE_URL}${localizePath('/doctrine', locale)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    inLanguage: LOCALE_META[locale].htmlLang,
    name: doctrine.name,
    description: plainTextSummary(doctrine.thesis ?? doctrine.description),
    dateModified: doctrine.dateModified,
    author: { '@type': 'Person', name: doctrine.author?.name ?? 'Coty Beasley' },
    mainEntity: {
      '@type': 'CreativeWorkSeries',
      '@id': doctrine['@id'] ?? `${BASE_URL}/doctrine#doctrine`,
      name: doctrine.name,
      abstract: doctrine.thesis,
      hasPart: (doctrine.claims ?? []).map((claim) => ({
        '@type': 'CreativeWork',
        name: claim.title,
        url: `${BASE_URL}${localizePath(`/doctrine/${claimSlug(claim)}`, locale)}`,
      })),
    },
  };
}

function claimStructuredData(doctrine: RawDoctrine, claim: RawClaim, locale: Locale = DEFAULT_LOCALE): object {
  const url = `${BASE_URL}${localizePath(`/doctrine/${claimSlug(claim)}`, locale)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    inLanguage: LOCALE_META[locale].htmlLang,
    name: claim.title,
    description: plainTextSummary(claim.statement),
    dateModified: doctrine.dateModified,
    isPartOf: { '@id': `${BASE_URL}${localizePath('/doctrine', locale)}#webpage`, name: doctrine.name },
    mainEntity: {
      '@type': 'CreativeWork',
      '@id': `${url}#claim`,
      name: claim.title,
      text: stripLangSpans(stripMarkdown(claim.statement ?? '')),
      abstract: stripLangSpans(stripMarkdown(claim.rationale ?? '')),
      author: { '@type': 'Person', name: doctrine.author?.name ?? 'Coty Beasley' },
    },
  };
}

/** Removes markdown emphasis and links; keeps `[text]{lang=xx}` spans (rendered or stripped by the caller). */
function stripMarkdown(value: string): string {
  return value.replace(/[*_~`#]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

/** Body text: escape, then render emphasis and language-of-parts spans as HTML. */
function bodyText(value: string): string {
  const plain = value.replace(/[_~`#]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return langSpansToHtml(emphasisToHtml(escapeHtml(plain))).replace(/\*/g, '');
}

function safeJson(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

let cachedIndexHtml: string | null = null;

export function getIndexHtml(distPath: string): string {
  if (cachedIndexHtml) return cachedIndexHtml;
  cachedIndexHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
  return cachedIndexHtml;
}
