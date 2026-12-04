/**
 * Static prerender (runs after `vite build`): writes every localized page and
 * agent document into dist/ so the site works on any static host or CDN
 * (Cloudflare Pages, Netlify, Vercel, S3…) without the Express server.
 *
 * It calls the same functions the Express routes use, so static and runtime
 * output cannot drift. Express keeps working unchanged: it renders pages
 * dynamically (agent detection, Accept-Language redirect) and ignores these
 * files for page routes (see `index: false` in server/index.ts).
 *
 * Without Express you lose only the request-time extras:
 *  - server-side Accept-Language redirect → covered by the client-side
 *    redirect (src/lib/i18n/client-redirect.ts);
 *  - User-Agent based dossier for AI crawlers at `/` → agents still get
 *    llms.txt via <link rel="describedby">, hreflang, and the sitemap;
 *  - Link/Content-Language/Vary headers → configure on the host if wanted.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AGENT_DOCUMENTS, LOCALES, LOCALE_META, PAGE_BASE_PATHS, TRANSLATED_LOCALES, localizePath, localizedAsset } from '../src/lib/i18n/locales.js';
import { loadLocalizedCorpus } from '../server/lib/corpus.js';
import { generateLlmsTxt, generateLlmsFullTxt } from '../server/routes/llms-txt.js';
import { buildSitemapXml } from '../server/routes/sitemap.js';
import {
  NOT_FOUND_META,
  getDoctrineClaimSlugs,
  injectDoctrinePage,
  injectMetaTags,
  loadDoctrine,
  resolvePageMeta,
} from '../server/lib/og-meta.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const shellPath = path.join(DIST, 'index.html');

if (!fs.existsSync(shellPath)) {
  console.error('prerender: dist/index.html missing — run `vite build` first.');
  process.exit(1);
}

// Read the Vite shell once, before index.html is overwritten with the English home page.
const shell = fs.readFileSync(shellPath, 'utf-8');
const written: string[] = [];

function write(rel: string, content: string) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  written.push(rel);
}

/** `/de/doctrine` → `de/doctrine/index.html` (the layout every static host resolves). */
function htmlFile(urlPath: string): string {
  return urlPath === '/' ? 'index.html' : `${urlPath.replace(/^\//, '')}/index.html`;
}

const pagePaths = [...PAGE_BASE_PATHS, ...getDoctrineClaimSlugs().map((slug) => `/doctrine/${encodeURIComponent(slug)}`)];

for (const locale of LOCALES) {
  for (const basePath of pagePaths) {
    const urlPath = localizePath(basePath, locale);
    const meta = resolvePageMeta(urlPath);
    if (!meta) throw new Error(`prerender: no meta for ${urlPath}`);
    write(htmlFile(urlPath), injectDoctrinePage(injectMetaTags(shell, meta), urlPath));
  }

  const corpus = loadLocalizedCorpus(locale);
  const generators = { 'llms.txt': generateLlmsTxt, 'llms-full.txt': generateLlmsFullTxt } satisfies Record<typeof AGENT_DOCUMENTS[number], unknown>;
  for (const file of AGENT_DOCUMENTS) write(localizedAsset(file, locale).slice(1), generators[file](corpus, locale));
}

// English doctrine.jsonld is already copied from public/ by Vite.
for (const locale of TRANSLATED_LOCALES) {
  write(localizedAsset('doctrine.jsonld', locale).slice(1), JSON.stringify({ ...loadDoctrine(locale), inLanguage: LOCALE_META[locale].htmlLang }));
}

write('sitemap.xml', buildSitemapXml());

// Conventional static-host 404 page (Cloudflare Pages, Netlify, GitHub Pages, S3 error document).
write('404.html', injectMetaTags(shell, NOT_FOUND_META).replace(
  /<meta name="robots" content="[^"]*"/,
  '<meta name="robots" content="noindex, nofollow"',
));

console.log(`prerender: wrote ${written.length} files to dist/ (${LOCALES.length} locales × ${pagePaths.length} pages + agent docs)`);
