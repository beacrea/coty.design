<script lang="ts">
  import { theme } from '../../stores/theme';
  import { t } from '../../stores/router';
  import type { DoctrineStatus } from '../../lib/i18n/messages';
  import { confidenceLevel } from '../../lib/doctrine';

  export let status: string;
  export let statusDefinitions: Record<string, string> = {};

  // `key` is the canonical (English) status used by statusDefinitions; `label` is display-only.
  const segmentKeys: { key: DoctrineStatus; level: number }[] = [
    { key: 'Proposed', level: 1 },
    { key: 'Active', level: 2 },
    { key: 'Emerging', level: 3 },
    { key: 'Supported', level: 4 },
    { key: 'Strongly supported', level: 5 },
  ];
  $: segments = segmentKeys.map((s) => ({ ...s, label: $t.doctrine.statuses[s.key] }));

  $: currentLevel = confidenceLevel(status);
  $: isDark = $theme === 'dark';

  let activeTooltip: string | null = null;

  function toggleTooltip(label: string) {
    activeTooltip = activeTooltip === label ? null : label;
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      activeTooltip = null;
    }
  }

  function getDefinition(key: string): string {
    return statusDefinitions[key] ?? '';
  }

  function handleOutsideClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest('.segment')) {
      activeTooltip = null;
    }
  }
</script>

<svelte:window on:click={handleOutsideClick} />

<div class="bar-container">
  <div class="segments">
    {#each segments as seg}
      <div
        class="segment"
        class:active={seg.level <= currentLevel}
        class:dark={isDark}
      >
        <div class="segment-fill"></div>
        {#if getDefinition(seg.key)}
          <button
            class="segment-label has-tooltip"
            class:tooltip-open={activeTooltip === seg.key}
            on:click|stopPropagation={() => toggleTooltip(seg.key)}
            on:keydown={handleKeydown}
            aria-expanded={activeTooltip === seg.key}
            aria-describedby="tooltip-{seg.level}"
          >
            {seg.label}
            <span
              class="tooltip"
              class:visible={activeTooltip === seg.key}
              id="tooltip-{seg.level}"
              role="tooltip"
            >
              {getDefinition(seg.key)}
            </span>
          </button>
        {:else}
          <span class="segment-label">{seg.label}</span>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .bar-container {
    width: 100%;
  }

  .segments {
    display: flex;
    gap: 3px;
    width: 100%;
  }

  .segment {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
    position: relative;
  }

  .segment-fill {
    width: 100%;
    height: 6px;
    border-radius: 3px;
    background-color: oklch(0.90 0 0);
    transition: background-color 300ms;
  }

  .segment.dark .segment-fill {
    background-color: oklch(0.25 0 0);
  }

  .segment.active .segment-fill {
    background-color: var(--semantic-link);
  }

  .segment-label {
    font-size: max(12px, calc(var(--text-size-caption) * 0.72));
    color: var(--semantic-caption);
    text-align: center;
    line-height: 1.2;
    /* Five labels share ~56px each at 375px; long status names (nl "Ondersteund",
       de "Stark gestützt") must hyphenate inside their segment, not overflow into the next. */
    max-width: 100%;
    hyphens: auto;
    overflow-wrap: break-word;
  }

  button.segment-label {
    background: none;
    border: none;
    padding: 2px 1px;
    margin: -2px -1px;
    border-radius: 4px;
    cursor: pointer;
    font-family: inherit;
    text-decoration-line: underline;
    text-decoration-style: dotted;
    text-decoration-color: var(--semantic-caption);
    text-underline-offset: 2px;
    text-decoration-thickness: 1px;
    transition: background-color 150ms;
  }

  @media (hover: hover) {
    button.segment-label:hover {
      background-color: oklch(0 0 0 / 0.05);
    }

    button.segment-label:hover .tooltip {
      opacity: 1;
      visibility: visible;
      transform: translateX(-50%) translateY(0);
    }

    :global(.dark) button.segment-label:hover {
      background-color: oklch(1 0 0 / 0.08);
    }
  }

  button.segment-label:focus-visible {
    outline: 2px solid var(--semantic-link);
    outline-offset: 1px;
  }

  .tooltip {
    position: absolute;
    top: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%) translateY(4px);
    width: max-content;
    max-width: 220px;
    padding: 8px 12px;
    background: var(--foreground);
    color: var(--background);
    font-size: max(12px, calc(var(--text-size-caption) * 0.86));
    font-weight: 400;
    line-height: 1.5;
    border-radius: 6px;
    text-align: left;
    text-transform: none;
    letter-spacing: 0;
    text-decoration: none;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity 150ms, visibility 150ms, transform 150ms;
    z-index: 10;
    white-space: normal;
  }

  .tooltip::before {
    content: '';
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-bottom-color: var(--foreground);
  }

  .tooltip.visible {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(0);
    pointer-events: auto;
  }

  @media (max-width: 639px) {
    .segment-label {
      font-size: max(12px, calc(var(--text-size-caption) * 0.72));
    }

    .tooltip {
      position: fixed;
      top: auto;
      bottom: 24px;
      left: 16px;
      right: 16px;
      transform: none;
      max-width: none;
      width: auto;
      font-size: var(--text-size-caption);
      padding: 12px 16px;
      box-shadow: 0 -2px 12px oklch(0 0 0 / 0.15);
    }

    .tooltip::before {
      display: none;
    }

    .tooltip.visible {
      transform: none;
    }
  }
</style>
