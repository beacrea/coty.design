<script lang="ts">
  import { locale, basePath, t } from '../stores/router';
  import { LOCALES, LOCALE_META, localizePath } from '../lib/i18n/locales';
</script>

<nav class="language-switcher" aria-label={$t.ui.languageNav}>
  <ul>
    {#each LOCALES as code}
      <li>
        <a
          href={localizePath($basePath, code)}
          hreflang={code}
          lang={code}
          title={LOCALE_META[code].nativeName}
          aria-current={code === $locale ? 'page' : undefined}
          data-route
        >
          <span aria-hidden="true">{code.toUpperCase()}</span>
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
