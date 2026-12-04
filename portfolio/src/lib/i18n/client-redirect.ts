import { preferenceRedirect, readLocaleCookie } from './locales';

// Cheap client-side screen; the server uses the full isbot list. Googlebot
// renders JS, so it must be excluded here too, as must headless automation.
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly/i;

/**
 * Client half of the language redirect: applies the same rule as the server
 * at render time, for cases the server never sees — HTML served from a CDN or
 * static host, back/forward cache restores, or a deploy without Express.
 * Uses `location.replace` so the English URL doesn't linger in history.
 * Returns true when navigation is underway and the app should not mount.
 */
export function applyClientLanguageRedirect(): boolean {
  if (navigator.webdriver || BOT_UA.test(navigator.userAgent)) return false;
  const target = preferenceRedirect({
    pathname: location.pathname,
    search: location.search + location.hash,
    chosen: readLocaleCookie(document.cookie),
    acceptLanguage: (navigator.languages?.length ? navigator.languages : [navigator.language]).join(','),
  });
  if (!target) return false;
  location.replace(target);
  return true;
}
