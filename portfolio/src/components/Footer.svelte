<script lang="ts">
  import { t } from '../stores/router';
  import { onMount } from 'svelte';
  import { fetchLatestVersion } from '../lib/github-version';
  import LanguageSwitcher from './LanguageSwitcher.svelte';

  export let legal: string;
  export let version: string;
  export let versionUrl: string;

  onMount(async () => {
    const latest = await fetchLatestVersion();
    version = latest.version;
    versionUrl = latest.versionUrl;
  });
</script>

<footer class="footer animate-entrance">
  <span class="legal">{legal}</span>
  <LanguageSwitcher />
  <a href={versionUrl} target="_blank" rel="noopener noreferrer" class="version">{version}<span class="sr-only">{$t.ui.opensInNewTab}</span></a>
</footer>

<style>
  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75em 1.5em;
    padding-top: var(--section-spacing);
  }

  .legal {
    font-size: var(--text-size-caption);
    font-weight: 400;
    color: var(--semantic-caption);
    transition: color var(--transition-theme);
  }

  .version {
    font-size: var(--text-size-caption);
    font-weight: 400;
    color: var(--semantic-caption);
    text-decoration: none;
    transition: color var(--transition-theme);
  }

  .version:hover {
    color: var(--semantic-link);
  }
</style>
