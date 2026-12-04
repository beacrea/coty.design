import { writable, derived } from 'svelte/store';
import { parseLocalePath, localizePath, LOCALE_META, type Locale } from '../lib/i18n/locales';
import { getMessages } from '../lib/i18n/messages';
import { resolveFormatLocale } from '../lib/i18n/regional';

const pathname = writable(window.location.pathname);

function navigateTo(path: string) {
  window.history.pushState({}, '', path);
  pathname.set(path);
  window.scrollTo(0, 0);
}

window.addEventListener('popstate', () => {
  pathname.set(window.location.pathname);
  window.scrollTo(0, 0);
});

document.addEventListener('click', (e) => {
  const anchor = (e.target as Element).closest('a[data-route]');
  if (anchor) {
    e.preventDefault();
    const href = anchor.getAttribute('href');
    if (href) navigateTo(href);
  }
});

export const currentPath = { subscribe: pathname.subscribe };

/** Active locale, derived from the URL prefix (`/de/...`, `/fr/...`, else English). */
export const locale = derived(pathname, ($p) => parseLocalePath($p).locale);

/** Locale-free path, e.g. `/de/doctrine` → `/doctrine`. */
export const basePath = derived(pathname, ($p) => parseLocalePath($p).path);

/** Message catalog for the active locale. */
export const t = derived(locale, ($l) => getMessages($l));

/**
 * Locale for dates/numbers on screen: the reader's regional variant of the page
 * language when the browser offers one (de-AT on /de → "Jänner"), else the page
 * locale. Display chrome only; indexed text stays tied to the URL's locale.
 */
export const formatLocale = derived(locale, ($l) => resolveFormatLocale($l, navigator.languages ?? [navigator.language]));

/** Builds an href in the active locale: `$href('/doctrine')` → `/fr/doctrine`. */
export const href = derived(locale, ($l) => (path: string) => localizePath(path, $l));

locale.subscribe(($l: Locale) => {
  document.documentElement.lang = LOCALE_META[$l].htmlLang;
});

export const route = derived(basePath, ($p) => {
  if ($p.startsWith('/doctrine/')) {
    const claimId = $p.replace('/doctrine/', '').replace(/\/$/, '');
    if (claimId) {
      return { page: 'claim-detail' as const, claimId };
    }
    return { page: 'doctrine' as const, claimId: null };
  }
  if ($p === '/doctrine' || $p === '/doctrine/') {
    return { page: 'doctrine' as const, claimId: null };
  }
  return { page: 'home' as const, claimId: null };
});

export { navigateTo };
