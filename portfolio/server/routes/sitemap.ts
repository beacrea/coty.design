import type { Request, Response } from 'express';
import { loadCorpus } from '../lib/corpus.js';
import { getDoctrineClaimSlugs } from '../lib/og-meta.js';
import { AGENT_DOCUMENTS, LOCALES, LOCALE_META, DEFAULT_LOCALE, PAGE_BASE_PATHS, localizePath, localizedAsset } from '../../src/lib/i18n/locales.js';

interface Entry { path: string; changefreq: string; priority: number; alternates?: boolean }

/**
 * HTML pages are emitted once per locale with a full xhtml:link hreflang
 * cluster (Google requires every variant to list all variants, itself
 * included). Text resources like llms.txt are listed as-is.
 */
export function serveSitemap(_req: Request, res: Response) {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildSitemapXml());
}

/** Pure builder, shared by the Express route and the static prerender. */
export function buildSitemapXml(): string {
  const corpus = loadCorpus();
  const baseUrl = corpus.canonicalUrl || 'https://coty.design';
  const lastmod = corpus.lastUpdated || new Date().toISOString().split('T')[0];

  const pages: Entry[] = [
    { path: '/', changefreq: 'monthly', priority: 1.0 },
    ...PAGE_BASE_PATHS.filter((p) => p !== '/').map((path) => ({ path, changefreq: 'monthly', priority: 0.8 })),
    ...getDoctrineClaimSlugs().map((slug) => ({ path: `/doctrine/${encodeURIComponent(slug)}`, changefreq: 'monthly', priority: 0.7 })),
  ];
  const resources: Entry[] = LOCALES.flatMap((l) => AGENT_DOCUMENTS.map((file, i) => ({
    path: localizedAsset(file, l),
    changefreq: 'monthly',
    priority: (l === DEFAULT_LOCALE ? 0.8 : 0.7) - i * 0.1,
  })));

  const cluster = (path: string) => [
    ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${LOCALE_META[l].htmlLang}" href="${escapeXml(`${baseUrl}${localizePath(path, l)}`)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${baseUrl}${path}`)}"/>`,
  ].join('\n');

  const urls = [
    ...pages.flatMap((e) => LOCALES.map((l) => `  <url>
    <loc>${escapeXml(`${baseUrl}${localizePath(e.path, l)}`)}</loc>
${cluster(e.path)}
    <lastmod>${lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${(l === DEFAULT_LOCALE ? e.priority : Math.max(0.1, e.priority - 0.1)).toFixed(1)}</priority>
  </url>`)),
    ...resources.map((e) => `  <url>
    <loc>${escapeXml(`${baseUrl}${e.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority.toFixed(1)}</priority>
  </url>`),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
