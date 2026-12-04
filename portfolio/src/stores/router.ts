import { writable, derived } from 'svelte/store';
import { parseLocalePath, localizePath, LOCALE_META, type Locale } from '../lib/i18n/locales';
import { getMessages } from '../lib/i18n/messages';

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
