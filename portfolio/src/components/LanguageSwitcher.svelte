<script lang="ts">
  import { locale, basePath, t } from '../stores/router';
  import { LOCALES, LOCALE_COOKIE, LOCALE_META, localizePath, type Locale } from '../lib/i18n/locales';

  // An explicit pick outranks the browser's Accept-Language on later visits,
  // otherwise choosing English would bounce straight back to /de or /fr.
  function remember(code: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${code}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }
</script>

<nav class="language-switcher" aria-label={$t.ui.languageNav}>
  <ul>
    {#each LOCALES as code}
      <li>
        <a
          href={localizePath($basePath, code)}
          hreflang={LOCALE_META[code].htmlLang}
          lang={LOCALE_META[code].htmlLang}
          title={LOCALE_META[code].nativeName}
          aria-current={code === $locale ? 'page' : undefined}
          data-route
          on:click={() => remember(code)}
        >
          <span aria-hidden="true">{LOCALE_META[code].switcherLabel}</span>
          <span class="sr-only">{LOCALE_META[code].nativeName}</span>
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  ul {
    display: flex;
    gap: 0.75em;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  a {
    font-size: var(--text-size-caption);
    font-weight: 400;
    letter-spacing: 0.04em;
    color: var(--semantic-caption);
    text-decoration: none;
    transition: color var(--transition-theme);
  }

  a:hover,
  a:focus-visible {
    color: var(--semantic-link);
  }

  a[aria-current='page'] {
    color: var(--semantic-body);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
</style>
