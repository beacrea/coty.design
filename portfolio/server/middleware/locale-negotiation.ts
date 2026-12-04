import type { Request, Response, NextFunction } from 'express';
import { isbot } from 'isbot';
import {
  DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, localizePath, negotiateLocale, parseLocalePath, type Locale,
} from '../../src/lib/i18n/locales.js';

const PAGE_PATH = /^\/(doctrine(\/[^/.]+)?\/?)?$/;

function readCookie(req: Request, name: string): string | undefined {
  const match = (req.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** Explicit choice (cookie) first, then the browser/agent language cue. */
export function preferredLocale(req: Request): Locale {
  const chosen = readCookie(req, LOCALE_COOKIE);
  if (isLocale(chosen)) return chosen;
  return negotiateLocale(req.headers['accept-language']) ?? DEFAULT_LOCALE;
}

/**
 * Redirects humans from an unprefixed (English) page to their preferred
 * locale. Deliberately conservative:
 *  - only English page URLs (`/`, `/doctrine`, `/doctrine/:id`); a prefixed
 *    URL is an explicit request (shared link, hreflang hit) and is honored;
 *  - never for bots/AI agents — Googlebot crawls without Accept-Language and
 *    must see every variant at its own URL (agents get content negotiation
 *    on the dossier instead, see index.ts);
 *  - 302 + `Vary` so caches never pin one visitor's language on another.
 */
export function localeRedirectMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const { locale, path } = parseLocalePath(req.path);
  if (!PAGE_PATH.test(path)) return next(); // assets stay cache-friendly: no Vary
  res.append('Vary', 'Accept-Language, Cookie');
  if (locale !== DEFAULT_LOCALE) return next();
  if (!(req.headers.accept ?? '').includes('text/html')) return next();
  if (res.locals.isAIAgent || isbot(req.headers['user-agent'] ?? '')) return next();

  const target = preferredLocale(req);
  if (target === DEFAULT_LOCALE) return next();

  const query = req.originalUrl.slice(req.path.length);
  res.setHeader('Cache-Control', 'private, no-store');
  res.redirect(302, `${localizePath(path.replace(/\/$/, '') || '/', target)}${query}`);
}
