<script lang="ts">
  // Renders content text with language-of-parts spans (`[text]{lang=en}`) as
  // <span lang>, so screen readers switch pronunciation (WCAG 3.1.2).
  import { langSegments } from '../lib/i18n/inline-lang';

  export let text: string;
</script>

{#each langSegments(text) as seg}{#if seg.lang}<span lang={seg.lang}>{seg.text}</span>{:else}{seg.text}{/if}{/each}
