<script lang="ts">
  import LangText from '../LangText.svelte';
  import { theme } from '../../stores/theme';
  import { t, href, formatLocale } from '../../stores/router';
  import { formatDate } from '../../lib/i18n/messages';
  import LanguageSwitcher from '../LanguageSwitcher.svelte';
  import type { DoctrineData } from '../../lib/doctrine';
  import StatusBadge from './StatusBadge.svelte';
  import DistributionBar from './DistributionBar.svelte';

  export let data: DoctrineData;

  $: isDark = $theme === 'dark';

</script>

<div class="doctrine-dashboard" class:dark={isDark}>
  <nav class="back-nav">
    <a href={$href('/')} data-route aria-label={$t.doctrine.backToPortfolioAria}>{$t.doctrine.back}</a>
  </nav>

  <header class="doctrine-header">
    <h1 class="doctrine-title">{$t.doctrine.title}</h1>
    <p class="doctrine-subtitle">{data.name.replace($t.doctrine.namePrefix, '').replace('Doctrine: ', '')}</p>
    <p class="doctrine-attribution">{$t.doctrine.attribution}</p>
    <div class="doctrine-meta">
      <span>v{data.version.replace('v', '')}</span>
      <span>·</span>
      <span>{$t.doctrine.updated(formatDate(data.dateModified, $formatLocale))}</span>
      <span>·</span>
      <span>{$t.doctrine.reviewShort(data.reviewCadence)}</span>
    </div>
  </header>

  <section class="thesis-banner">
    <h2 class="section-label">{$t.doctrine.coreThesis}</h2>
    <blockquote class="thesis-text"><LangText text={data.thesis} /></blockquote>
  </section>

  <section class="distribution-section">
    <h2 class="section-label">{$t.doctrine.distribution}</h2>
    <DistributionBar claims={data.claims} statusDefinitions={data.statusDefinitions} />
  </section>

  <section class="claims-section">
    <h2 class="section-label">{$t.doctrine.claimsCount(data.claims.length)}</h2>
    <div class="claims-grid">
      {#each data.claims as claim}
        <a
          class="claim-card"
          href={$href(`/doctrine/${claim.shortName}`)}
          data-route
          aria-label={$t.doctrine.viewClaimAria(claim.claimNumber, claim.title)}
        >
          <div class="card-header">
            <span class="claim-number">#{claim.claimNumber}</span>
            <StatusBadge status={claim.status} />
          </div>
          <h3 class="claim-title">{claim.title}</h3>
          <p class="claim-preview"><LangText text={claim.statement} /></p>
          <div class="card-footer">
            <div class="evidence-summary">
              {#if claim.evidence.length > 0}
                <span class="evidence-label">{$t.doctrine.sources(claim.evidence.length)}</span>
                <span class="evidence-sep">·</span>
              {/if}
              <span class="evidence-label">{$t.doctrine.signals(claim.supportingSignals.length)}</span>
              {#if claim.challenges.length > 0}
                <span class="evidence-sep">·</span>
                <span class="evidence-label">{$t.doctrine.challengesCount(claim.challenges.length)}</span>
              {/if}
            </div>
            <span class="view-details">{$t.doctrine.viewDetails}</span>
          </div>
        </a>
      {/each}
    </div>
  </section>

  <section class="definitions-section">
    <h2 class="section-label">{$t.doctrine.workingDefinitions}</h2>
    <dl class="definitions-list">
      {#each data.definitions as def}
        <div class="definition-item">
          <dt class="def-term">{def.term}</dt>
          <dd class="def-desc"><LangText text={def.description} /></dd>
        </div>
      {/each}
    </dl>
  </section>

  <footer class="doctrine-footer">
    <div class="footer-content">
      <p class="footer-author">
        {data.author.name}
      </p>
      <p class="footer-cadence">
        {$t.doctrine.reviewFooter(data.reviewCadence, data.status)}
      </p>
      <LanguageSwitcher />
    </div>
  </footer>
</div>

<style>
  .doctrine-dashboard {
    max-width: var(--content-max-width);
    margin: 0 auto;
  }

  .back-nav {
    margin-bottom: 24px;
  }

  .back-nav a {
    font-size: var(--text-size-caption);
    color: var(--semantic-link);
    text-decoration: none;
  }

  .back-nav a:hover {
    text-decoration: underline;
  }

  .doctrine-header {
    margin-bottom: var(--section-spacing);
  }

  .doctrine-title {
    font-size: var(--text-size-title);
    font-weight: 700;
    color: var(--semantic-title);
    line-height: 1.1;
    margin-bottom: 8px;
  }

  .doctrine-subtitle {
    font-size: var(--text-size-body);
    color: var(--semantic-body);
    line-height: 1.5;
    margin-bottom: 8px;
  }

  .doctrine-attribution {
    font-size: var(--text-size-caption);
    color: var(--semantic-caption);
    line-height: 1.5;
    margin-bottom: 12px;
    font-style: italic;
  }

  .doctrine-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: var(--text-size-caption);
    color: var(--semantic-caption);
  }

  .section-label {
    font-size: var(--text-size-caption);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--semantic-caption);
    margin-bottom: 12px;
  }

  .thesis-banner {
    margin-bottom: var(--section-spacing);
    padding: 20px 24px;
    border-left: 3px solid var(--semantic-link);
    background: var(--surface-card-bg);
    border-radius: 0 8px 8px 0;
  }

  .thesis-text {
    font-size: var(--text-size-body);
    color: var(--semantic-body);
    line-height: 1.6;
    font-style: italic;
    margin: 0;
  }

  .distribution-section {
    margin-bottom: var(--section-spacing);
  }

  .claims-section {
    margin-bottom: var(--section-spacing);
  }

  .claims-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .claim-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 24px;
    background: var(--surface-card-bg);
    border: 1px solid var(--surface-card-border);
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    /* The whole card is a link: stop the global link underline from
       propagating to every line of text inside it. */
    color: inherit;
    text-decoration: none;
    transition: transform 200ms, border-color 200ms;
    width: 100%;
  }

  .claim-card:hover {
    transform: translateY(-1px);
    border-color: var(--semantic-link);
  }

  .claim-card:hover .view-details,
  .claim-card:focus-visible .view-details {
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 1px;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .claim-number {
    font-size: var(--text-size-caption);
    font-weight: 700;
    color: var(--semantic-caption);
  }

  .claim-title {
    font-size: var(--text-size-subtitle);
    font-weight: 700;
    color: var(--semantic-body);
    line-height: 1.25;
    text-wrap: pretty;
  }

  .claim-preview {
    font-size: var(--text-size-caption);
    color: var(--semantic-caption);
    line-height: 1.6;
    flex: 1;
    text-wrap: pretty;
    margin-bottom: 1rem;
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 4px;
    padding-top: 14px;
    border-top: 1px solid var(--surface-card-border);
  }

  .evidence-summary {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: var(--semantic-caption);
  }

  .evidence-sep {
    color: var(--semantic-caption);
  }

  .view-details {
    font-size: 14px;
    font-weight: 600;
    color: var(--semantic-link);
  }

  @media (max-width: 639px) {
    .evidence-summary {
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
    }

    .evidence-sep {
      display: none;
    }

    .view-details {
      align-self: center;
    }
  }

  .definitions-section {
    margin-bottom: var(--section-spacing);
  }

  .definitions-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .definition-item {
    padding: 14px 16px;
    background: var(--surface-card-bg);
    border-radius: 8px;
    border: 1px solid var(--surface-card-border);
  }

  .def-term {
    font-size: var(--text-size-body);
    font-weight: 600;
    color: var(--semantic-header);
    margin-bottom: 4px;
  }

  .def-desc {
    font-size: var(--text-size-caption);
    color: var(--semantic-body);
    line-height: 1.5;
  }

  .doctrine-footer {
    padding-top: 24px;
    border-top: 1px solid var(--surface-card-border);
  }

  .footer-content {
    text-align: center;
  }

  .footer-author {
    font-size: var(--text-size-caption);
    color: var(--semantic-body);
    margin-bottom: 4px;
  }

  .footer-cadence {
    font-size: var(--text-size-caption);
    color: var(--semantic-caption);
  }

  .footer-content :global(.language-switcher ul) {
    justify-content: center;
    margin-top: 12px;
  }
</style>
