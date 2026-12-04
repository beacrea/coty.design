<script lang="ts">
  // Renders content text with language-of-parts spans (`[text]{lang=en}`) as
  // <span lang>, so screen readers switch pronunciation (WCAG 3.1.2), and
  // Markdown emphasis (`*em*`, `**strong**`) as <em>/<strong>.
  import { inlineSegments } from '../lib/i18n/inline-lang';

  export let text: string;
</script>

{#each inlineSegments(text) as seg}{#if seg.lang}<span lang={seg.lang}>{#if seg.strong}<strong>{seg.text}</strong>{:else if seg.em}<em>{seg.text}</em>{:else}{seg.text}{/if}</span>{:else if seg.strong}<strong>{seg.text}</strong>{:else if seg.em}<em>{seg.text}</em>{:else}{seg.text}{/if}{/each}
