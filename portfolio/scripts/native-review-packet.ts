/**
 * Native-speaker review packet (docs/BACKLOG.md BL-005).
 *
 *   npm run i18n:native -- es [out.md]
 *
 * Unlike `npm run i18n -- review` (English/translation pairs for QA agents),
 * this one is for a human native reader judging naturalness:
 *  - the translation comes first, in page order, as a reader meets it;
 *  - the English sits in an appendix, keyed by the same IDs, for checking meaning afterwards;
 *  - the reader gets the questions up front and a feedback table at the end.
 * The key selection (about 60 strings, about 30 minutes) is fixed here, so the
 * packet is the same for every reader and every authored locale.
 */
import fs from 'fs';
import { SOURCES, collectTranslatable, readOverlay, type ContentKind } from '../server/lib/i18n.js';
import { getMessages } from '../src/lib/i18n/messages.js';
import { stripLangSpans } from '../src/lib/i18n/inline-lang.js';
import { AUTHORED_TRANSLATED_LOCALES, LOCALE_META, isDerivedLocale, isLocale, localizedAsset, type Locale } from '../src/lib/i18n/locales.js';

type Item = { id: string; where: string; t: string; en: string };

const SECTIONS: { title: string; note: string; keys: (string | [ContentKind, string])[] }[] = [
  {
    title: 'Homepage',
    note: 'The first screen a visitor sees, and the profile.',
    keys: ['site.opener.role', 'site.opener.summary', 'site.capabilities.heading', ...range('site.capabilities.items', 6),
      'site.bio.heading', ...range('site.bio.items', 4), 'site.advisory.framing', 'site.doctrinePromo.description'],
  },
  {
    title: 'Profile for AI agents (llms.txt)',
    note: 'Read by AI assistants and search tools, and sometimes quoted to people.',
    keys: [['agent-corpus', 'canonicalBio'], 'llms.intro'],
  },
  {
    title: 'Doctrine overview',
    note: 'A set of positions on how AI-assisted software development changes work, each with evidence and a confidence level.',
    keys: [['doctrine', 'name'], ['doctrine', 'description'], ['doctrine', 'thesis'], 'doctrine.claimTitles'],
  },
  {
    title: 'Claim 4 in full (statement-heavy)',
    note: '',
    keys: ['title', 'statement', 'rationale', 'supportingSignals[0]', 'supportingSignals[1]', 'challenges[0]', 'challenges[1]',
      'evaluationCriteria[0]', 'evaluationCriteria[1]', 'evidence[0].summary', 'evidence[1].summary', 'evidence[2].summary']
      .map((k) => ['doctrine', `claims[#claim-4].${k}`] as [ContentKind, string]),
  },
  {
    title: 'Claim 5c in full (evidence-heavy)',
    note: '',
    keys: ['title', 'statement', 'rationale', 'supportingSignals[0]', 'supportingSignals[1]', 'challenges[0]', 'challenges[1]',
      'evaluationCriteria[0]', 'evaluationCriteria[1]', 'evidence[0].summary', 'evidence[1].summary', 'evidence[2].summary']
      .map((k) => ['doctrine', `claims[#claim-5c].${k}`] as [ContentKind, string]),
  },
];

function range(prefix: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => `${prefix}[${i}]`);
}

function pick(obj: unknown, dotted: string): string {
  let o: any = obj;
  for (const part of dotted.match(/[^.[\]]+|\[\d+\]/g) ?? []) o = part.startsWith('[') ? o?.[Number(part.slice(1, -1))] : o?.[part];
  if (typeof o !== 'string') throw new Error(`no string at ${dotted}`);
  return o;
}

function llmsIntro(locale: Locale): string {
  const file = (l: Locale) => `dist${localizedAsset('llms.txt', l)}`;
  if (!fs.existsSync(file(locale))) throw new Error('llms.txt intro needs a build: run `npm run build` first');
  return fs.readFileSync(file(locale), 'utf-8').split('\n')[4];
}

function collect(locale: Locale): { title: string; note: string; items: Item[] }[] {
  const english = Object.fromEntries((Object.keys(SOURCES) as ContentKind[]).map((k) =>
    [k, collectTranslatable(k, JSON.parse(fs.readFileSync(SOURCES[k], 'utf-8')))]));
  const overlay = Object.fromEntries((Object.keys(SOURCES) as ContentKind[]).map((k) => [k, readOverlay(k, locale)?.entries ?? {}]));
  const [target, source] = [getMessages(locale), getMessages('en')];
  let n = 0;
  const id = () => `${locale.toUpperCase()}-${String(++n).padStart(2, '0')}`;
  return SECTIONS.map((s) => ({
    title: s.title, note: s.note,
    items: s.keys.flatMap((key): Item[] => {
      if (key === 'llms.intro') return [{ id: id(), where: 'llms.txt, second paragraph (generated)', t: llmsIntro(locale), en: llmsIntro('en') }];
      if (key === 'doctrine.claimTitles') {
        return [...english.doctrine.keys()].filter((k) => /^claims\[#[^\]]+\]\.title$/.test(k)).map((k) =>
          ({ id: id(), where: `doctrine · ${k}`, t: overlay.doctrine[k]?.t ?? '(not translated)', en: english.doctrine.get(k)! }));
      }
      if (Array.isArray(key)) {
        const [kind, k] = key;
        const t = overlay[kind][k]?.t;
        if (!t) throw new Error(`${locale}: ${kind} ${k} is not translated`);
        return [{ id: id(), where: `${kind} · ${k}`, t, en: english[kind].get(k)! }];
      }
      return [{ id: id(), where: `homepage · ${key}`, t: pick(target, key), en: pick(source, key) }];
    }),
  }));
}

function render(locale: Locale): string {
  const sections = collect(locale);
  const count = sections.reduce((a, s) => a + s.items.length, 0);
  const plain = (s: string) => stripLangSpans(s);
  const lines = [
    `# Native-speaker review: ${LOCALE_META[locale].nativeName} (\`${locale}\`)`, '',
    `Generated ${new Date().toISOString().slice(0, 10)} by \`npm run i18n:native -- ${locale}\` · ${count} passages · about 30 minutes · tracked as BL-005 in \`docs/BACKLOG.md\`.`, '',
    '## For the reader', '',
    'Thank you for reading. This is text from coty.design, the portfolio of Coty Beasley, a US product designer and technologist. It was written in English and then rewritten (not translated word for word) for readers in your language.',
    'Please read it as you would read any professional profile. We want your ear, not a proofread.', '',
    'Read the passages in order, without the English. Then answer:', '',
    '1. Does anything sound translated, foreign, or tied to one region? Quote the words and say how you would write them.',
    '2. Is the tone right for a senior professional profile? Flag anything that sounds boastful, stiff, or vague.',
    '3. Some English terms are kept on purpose (job titles such as *Director of Innovation*, and *harness*, *prompt*, *skunkworks*, *context engineering*). Do they read as normal professional usage, or as text that was left untranslated?',
    '4. Do the numbers (26.08, 4 867, 26 %) and quotation marks (“…”) look natural to you, or wrong for where you live?',
    '5. Is anything unclear: a sentence you had to read twice, or one you are not sure you understood?', '',
    'Afterwards you may check meaning against the English in the appendix. Note mistakes in meaning separately.',
    'Please say where you live: country, and city if you like. It tells us which region a remark comes from.', '',
    '---', '',
  ];
  for (const s of sections) {
    lines.push(`## ${s.title}`, '');
    if (s.note) lines.push(`*${s.note}*`, '');
    for (const it of s.items) lines.push(`**${it.id}** · ${plain(it.t)}`, '');
  }
  lines.push('---', '', '## Your feedback', '', 'Where you live:', '',
    '| ID | Words in question | What you would write | Why (regional, stiff, unclear, wrong meaning, …) |', '|---|---|---|---|',
    ...Array.from({ length: 6 }, () => '| | | | |'), '',
    'General impression (tone, register, would you trust this profile?):', '', '', '---', '',
    '## Appendix: English source (read after the passages)', '');
  for (const s of sections) for (const it of s.items) lines.push(`**${it.id}** · *${it.where}*  `, plain(it.en), '');
  return lines.join('\n');
}

const [locale, out] = process.argv.slice(2);
if (!isLocale(locale) || locale === 'en' || isDerivedLocale(locale)) throw new Error(`usage: npm run i18n:native -- <${AUTHORED_TRANSLATED_LOCALES.join('|')}> [out.md]`);
const md = render(locale);
if (out) fs.writeFileSync(out, md); else process.stdout.write(md);
console.error(`${(md.match(/^\*\*[A-Z-]+\d+\*\* · (?!\*)/gm) ?? []).length} passages in the ${locale} native-review packet`);
