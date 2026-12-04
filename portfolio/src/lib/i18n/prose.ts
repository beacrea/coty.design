/** Proper names that stay verbatim in every language (QA: scripts/i18n-qa-rules.ts) and are never lowercased. */
export const PROTECTED_NAMES = ['Coty Beasley', 'Underline', 'Neighborly', 'IBM Watson', 'Edge Up Sports', 'Kansas City', 'Silicon Prairie News', 'CandyCam', 'GitHub', 'LinkedIn'];

/**
 * Labels (job titles, expertise domains) are stored capitalized because they
 * render as headings or list items. Spanish, French, and Dutch don't capitalize them inside a
 * sentence, so templates that run them into prose lowercase the first letter —
 * unless the first word carries other capitals (SIG, IoT, AI) or it
 * starts with a proper name (Underline, Neighborly, …).
 */
export function labelInProse(label: string): string {
  if (PROTECTED_NAMES.some((n) => label.startsWith(n))) return label;
  const first = label.split(/[\s/,&–—-]/u)[0];
  if (!/^\p{Lu}\p{Ll}*$/u.test(first)) return label;
  return label.charAt(0).toLocaleLowerCase() + label.slice(1);
}
