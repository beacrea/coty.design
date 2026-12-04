<script lang="ts">
  import { theme } from '../../stores/theme';
  import { route, locale, t, href } from '../../stores/router';
  import { fetchDoctrine, type DoctrineData } from '../../lib/doctrine';
  import DoctrineDashboard from './DoctrineDashboard.svelte';
  import ClaimDetail from './ClaimDetail.svelte';

  let data: DoctrineData | null = null;
  let error: string | null = null;
  let loading = true;

  $: isDark = $theme === 'dark';

  let requestId = 0;
  async function load(l: typeof $locale) {
    const id = ++requestId;
    loading = data === null;
    try {
      const next = await fetchDoctrine(l);
      if (id === requestId) { data = next; error = null; }
    } catch (e) {
      if (id === requestId) error = $t.doctrine.loadError;
    } finally {
      if (id === requestId) loading = false;
    }
  }

  $: load($locale);

  $: currentClaim = (() => {
    if (!data || $route.page !== 'claim-detail' || !$route.claimId) return null;
    return data.claims.find(c => c.id === $route.claimId || c.shortName === $route.claimId) ?? null;
  })();
</script>

<div class="doctrine-page" class:dark={isDark}>
  {#if loading}
    <div class="loading">
      <p>{$t.doctrine.loading}</p>
    </div>
  {:else if error}
    <div class="error">
      <p>{error}</p>
    </div>
  {:else if data}
    {#if $route.page === 'claim-detail' && $route.claimId}
      {#if currentClaim}
        <ClaimDetail claim={currentClaim} statusDefinitions={data.statusDefinitions} />
      {:else}
        <div class="not-found">
          <nav class="back-nav">
            <a href={$href('/doctrine')} data-route>{$t.doctrine.backToDoctrine}</a>
          </nav>
          <p>{$t.doctrine.claimNotFound}</p>
        </div>
      {/if}
    {:else}
      <DoctrineDashboard {data} />
    {/if}
  {/if}
</div>

<style>
  .doctrine-page {
    position: relative;
    z-index: 1;
    min-height: 100vh;
    padding: var(--page-padding-top) var(--page-padding-right) var(--page-padding-bottom) var(--page-padding-x);
  }

  .loading,
  .error {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 40vh;
    font-size: var(--text-size-body);
    color: var(--semantic-caption);
  }

  .error {
    color: oklch(0.55 0.18 25);
  }

  .not-found {
    max-width: var(--content-max-width);
    margin: 0 auto;
  }

  .not-found .back-nav {
    margin-bottom: 24px;
  }

  .not-found .back-nav a {
    font-size: var(--text-size-caption);
    color: var(--semantic-link);
    text-decoration: none;
  }

  .not-found p {
    font-size: var(--text-size-body);
    color: var(--semantic-caption);
  }
</style>
