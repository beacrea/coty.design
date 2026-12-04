import express from 'express';
import compression from 'compression';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { agentDetectionMiddleware } from './middleware/agent-detection.js';
import { localeRedirectMiddleware } from './middleware/locale-negotiation.js';
import { serveDossier } from './routes/dossier.js';
import { agentPreview } from './routes/agent-preview.js';
import { agentInsights, agentInsightsData } from './routes/agent-insights.js';
import { serveLlmsTxt, serveLlmsFullTxt, llmsTxtHandler, llmsFullTxtHandler } from './routes/llms-txt.js';
import { serveSitemap } from './routes/sitemap.js';
import { syncDoctrine } from './routes/sync-doctrine.js';
import { logAgentVisit, initAnalyticsDb } from './middleware/analytics.js';
import { registerRoute, mountRegisteredRoutes } from './lib/routes.js';
import { resolvePageMeta, injectMetaTags, injectDoctrinePage, getIndexHtml, HOME_META, NOT_FOUND_META, loadDoctrine } from './lib/og-meta.js';
import { TRANSLATED_LOCALES, LOCALE_META, isLocale, localePrefix, localizedAsset, parseLocalePath, negotiateLocale } from '../src/lib/i18n/locales.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const PORT = parseInt(process.env.PORT || '5000', 10);

if (process.env.NODE_ENV === 'production') {
  app.use(compression());
}

await initAnalyticsDb();

app.use((req, res, next) => {
  const acceptsHtml = (req.headers.accept ?? '').includes('text/html');
  const isPageRequest = req.method === 'GET'
    && !req.path.startsWith('/api/')
    && !/\.\w+$/.test(req.path);
  if (acceptsHtml || isPageRequest) {
    const { locale } = parseLocalePath(req.path);
    res.setHeader('Link', `<${localizedAsset('llms.txt', locale)}>; rel="describedby"; type="text/markdown"; title="LLM-readable site description"`);
    res.setHeader('Content-Language', LOCALE_META[locale].htmlLang);
  }
  next();
});

app.post('/api/sync-doctrine', express.json({
  verify: (req, _res, buf) => {
    (req as typeof req & { rawBody?: string }).rawBody = buf.toString('utf-8');
  },
}), syncDoctrine);

registerRoute({ path: '/', method: 'get', handlers: [], noindex: false, changefreq: 'monthly', priority: 1.0, mountManually: true });
registerRoute({ path: '/agent-preview', method: 'use', handlers: [agentPreview], noindex: true, changefreq: 'monthly', priority: 0.0 });
registerRoute({ path: '/agent-insights', method: 'get', handlers: [agentInsights], noindex: true, changefreq: 'weekly', priority: 0.0 });
registerRoute({ path: '/api/agent-insights', method: 'get', handlers: [agentInsightsData], noindex: true, changefreq: 'weekly', priority: 0.0 });
registerRoute({ path: '/doctrine', method: 'get', handlers: [], noindex: false, changefreq: 'monthly', priority: 0.8, mountManually: true });
registerRoute({ path: '/llms.txt', method: 'get', handlers: [serveLlmsTxt], noindex: false, changefreq: 'monthly', priority: 0.8 });
registerRoute({ path: '/llms-full.txt', method: 'get', handlers: [serveLlmsFullTxt], noindex: false, changefreq: 'monthly', priority: 0.7 });
for (const locale of TRANSLATED_LOCALES) {
  const prefix = localePrefix(locale);
  registerRoute({ path: prefix, method: 'get', handlers: [], noindex: false, changefreq: 'monthly', priority: 0.9, mountManually: true });
  registerRoute({ path: `${prefix}/doctrine`, method: 'get', handlers: [], noindex: false, changefreq: 'monthly', priority: 0.7, mountManually: true });
  registerRoute({ path: `${prefix}/llms.txt`, method: 'get', handlers: [llmsTxtHandler(locale)], noindex: false, changefreq: 'monthly', priority: 0.7 });
  registerRoute({ path: `${prefix}/llms-full.txt`, method: 'get', handlers: [llmsFullTxtHandler(locale)], noindex: false, changefreq: 'monthly', priority: 0.6 });
}

// Localized doctrine JSON-LD for the client (English stays a static file in public/).
for (const locale of TRANSLATED_LOCALES) {
  app.get(localizedAsset('doctrine.jsonld', locale), (_req, res) => {
    res.setHeader('Content-Type', 'application/ld+json; charset=utf-8');
    res.setHeader('Content-Language', LOCALE_META[locale].htmlLang);
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(JSON.stringify({ ...loadDoctrine(locale), inLanguage: LOCALE_META[locale].htmlLang }));
  });
}

mountRegisteredRoutes(app);

app.get('/sitemap.xml', serveSitemap);

app.get('/api/dossier-preview', (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const lang = String(req.query.lang ?? 'en');
  serveDossier(req, res, isLocale(lang) ? lang : 'en');
});

app.use('/.well-known', express.static(path.resolve(__dirname, '../public/.well-known'), {
  dotfiles: 'allow',
}));

app.use(logAgentVisit);
app.use(agentDetectionMiddleware);
app.use(localeRedirectMiddleware);

if (process.env.NODE_ENV === 'production') {
  const distPath = path.resolve(__dirname, '../dist');

  app.get(['/', ...TRANSLATED_LOCALES.map(localePrefix)], (req, res, next) => {
    if (res.locals.isAIAgent) {
      // Agents aren't redirected; on `/` they get the dossier in their Accept-Language instead.
      const { locale } = parseLocalePath(req.path);
      return serveDossier(req, res, req.path === '/' ? negotiateLocale(req.headers['accept-language']) ?? locale : locale);
    }
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    const meta = resolvePageMeta(req.path) ?? HOME_META;
    const html = getIndexHtml(distPath);
    const injected = injectDoctrinePage(injectMetaTags(html, meta), req.path);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(injected);
  });

  app.use('/assets', express.static(path.join(distPath, 'assets'), {
    maxAge: '1y',
    immutable: true,
  }));

  // index/redirect off: page routes (incl. prerendered dist/de/index.html etc.)
  // are rendered dynamically below; this only serves real files.
  app.use(express.static(distPath, {
    index: false,
    redirect: false,
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      }
    },
  }));

  app.get('/{*splat}', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    const meta = resolvePageMeta(req.path);
    const html = getIndexHtml(distPath);
    if (!meta) {
      res.status(404).setHeader('X-Robots-Tag', 'noindex, nofollow');
      const injected = injectMetaTags(html, NOT_FOUND_META);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(injected);
    }
    const injected = injectDoctrinePage(injectMetaTags(html, meta), req.path);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(injected);
  });
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: {
      middlewareMode: true,
      hmr: { server },
    },
    appType: 'spa',
    root: path.resolve(__dirname, '..'),
  });

  app.get(['/', ...TRANSLATED_LOCALES.map(localePrefix)], (req, res, next) => {
    if (res.locals.isAIAgent) {
      // Agents aren't redirected; on `/` they get the dossier in their Accept-Language instead.
      const { locale } = parseLocalePath(req.path);
      return serveDossier(req, res, req.path === '/' ? negotiateLocale(req.headers['accept-language']) ?? locale : locale);
    }
    next();
  });

  const rootPath = path.resolve(__dirname, '..');

  app.use((req, res, next) => {
    const accept = req.headers['accept'] ?? '';
    const isHtmlRequest = accept.includes('text/html');
    const hasExtension = /\.\w+$/.test(req.path);
    const isApiRoute = req.path.startsWith('/api/');

    if (!isHtmlRequest || hasExtension || isApiRoute) {
      return next();
    }

    const meta = resolvePageMeta(req.path);
    const sourceHtml = fs.readFileSync(path.join(rootPath, 'index.html'), 'utf-8');
    vite.transformIndexHtml(req.url, sourceHtml)
      .then((html) => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (!meta) {
          res.status(404).setHeader('X-Robots-Tag', 'noindex, nofollow');
          return res.send(injectMetaTags(html, NOT_FOUND_META));
        }
        res.send(injectDoctrinePage(injectMetaTags(html, meta), req.path));
      })
      .catch(next);
  });

  app.use(vite.middlewares);
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Portfolio server running on port ${PORT}`);
  console.log(`Agent preview: http://localhost:${PORT}/agent-preview`);
  console.log(`Agent insights: http://localhost:${PORT}/agent-insights`);
});
