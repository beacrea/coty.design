/**
 * Language-of-parts markup for content strings (WCAG 3.1.2, W3C "language of
 * parts"): a passage in another language than its surroundings — typically a
 * verbatim English quote inside German or French copy — is written as a
 * Pandoc-style bracketed span:
 *
 *   Seine Antwort: „[developing infrastructure for cheap…]{lang=en}“
 *
 * Content stays plain text in JSON; each output decides how to render it:
 * HTML → <span lang="en">…</span>, Markdown (llms*.txt) / meta / JSON-LD →
 * the bare text. Proper names don't need marking (WCAG exempts them).
 *
 * Shared by client, server, and build; no DOM/Node globals.
 */

/** `[text]{lang=en}` / `{lang=de-CH}`; text may not contain brackets. */
export const LANG_SPAN = /\[([^[\]]+)\]\{lang=([a-z]{2,3}(?:-[A-Z]{2})?)\}/g;

export interface LangSegment {
  text: string;
  lang?: string;
}

/** Split into plain and language-tagged segments (for component rendering). */
export function langSegments(value: string): LangSegment[] {
  const out: LangSegment[] = [];
  let last = 0;
  for (const m of value.matchAll(LANG_SPAN)) {
    if (m.index! > last) out.push({ text: value.slice(last, m.index) });
    out.push({ text: m[1], lang: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < value.length) out.push({ text: value.slice(last) });
  return out;
}

/** For text-only outputs: Markdown, meta descriptions, JSON-LD, plain text. */
export function stripLangSpans(value: string): string {
  return value.replace(LANG_SPAN, '$1');
}

/**
 * For HTML outputs. Safe to run on already-escaped HTML: escaping leaves
 * `[ ] { } =` untouched and the lang tag is constrained by the pattern.
 */
export function langSpansToHtml(value: string): string {
  return value.replace(LANG_SPAN, '<span lang="$2">$1</span>');
}

/* ------------------------------------------------------------ inline emphasis */

/**
 * Markdown inline emphasis used in doctrine content: `**strong**` and `*em*`.
 * Delimiters must hug non-space text, so "a * b" or "5 * 3" stay literal.
 * Markdown outputs (llms*.txt) keep the asterisks; HTML renders <strong>/<em>;
 * text-only outputs strip them.
 */
export const EMPHASIS = /(\*\*|\*)(?=\S)([^*]+?)(?<=\S)\1/g;

export interface InlineSegment extends LangSegment {
  em?: boolean;
  strong?: boolean;
}

/** Language-of-parts segments, each split further by emphasis (for components). */
export function inlineSegments(value: string): InlineSegment[] {
  return langSegments(value).flatMap((seg) => {
    const out: InlineSegment[] = [];
    let last = 0;
    for (const m of seg.text.matchAll(EMPHASIS)) {
      if (m.index! > last) out.push({ ...seg, text: seg.text.slice(last, m.index) });
      out.push({ ...seg, text: m[2], ...(m[1] === '**' ? { strong: true } : { em: true }) });
      last = m.index! + m[0].length;
    }
    if (last < seg.text.length) out.push({ ...seg, text: seg.text.slice(last) });
    return out;
  });
}

/** For HTML outputs; run on already-escaped HTML (escaping leaves `*` untouched). */
export function emphasisToHtml(value: string): string {
  return value.replace(EMPHASIS, (_, d: string, t: string) => (d === '**' ? `<strong>${t}</strong>` : `<em>${t}</em>`));
}
