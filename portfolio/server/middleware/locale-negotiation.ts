import type { Request, Response, NextFunction } from 'express';
import { isbot } from 'isbot';
import { LOCALIZED_PAGE_PATH, parseLocalePath, preferenceRedirect, readLocaleCookie } from '../../src/lib/i18n/locales.js';

/**
 * Server half of the language redirect (client half: src/lib/i18n/client-redirect.ts).
 * The rule itself lives in `preferenceRedirect`; this only adds HTTP concerns:
 *  - never for bots/AI agents — Googlebot crawls without Accept-Language and
 *    must see every variant at its own URL (agents get content negotiation
 *    on the dossier instead, see index.ts);
 *  - 302 + `Vary` so caches never pin one visitor's language on another.
 */
const SAME_ORIGIN = 'http://same-origin.invalid';

export function localeRedirectMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!LOCALIZED_PAGE_PATH.test(parseLocalePath(req.path).path)) return next(); // assets stay cache-friendly: no Vary
  res.append('Vary', 'Accept-Language, Cookie');
  if (!(req.headers.accept ?? '').includes('text/html')) return next();
  if (res.locals.isAIAgent || isbot(req.headers['user-agent'] ?? '')) return next();

  const target = preferenceRedirect({
    pathname: req.path,
    search: req.originalUrl.slice(req.path.length),
    chosen: readLocaleCookie(req.headers.cookie),
    acceptLanguage: req.headers['accept-language'],
  });
  if (!target) return next();
  // preferenceRedirect only yields /<locale>/<known page>; re-check here so the
  // redirect can never leave this origin, whatever a future edit does upstream.
  const url = new URL(target, SAME_ORIGIN);
  if (url.origin !== SAME_ORIGIN || !url.pathname.startsWith('/')) return next();
  res.setHeader('Cache-Control', 'private, no-store');
  res.redirect(302, url.pathname + url.search);
}
