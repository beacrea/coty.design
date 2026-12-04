# Transcreation guide: German and French

coty.design ships in English (source), German (`/de`), and French (`/fr`).
Non-English copy is **transcreated**: it is rewritten for European readers, not translated literally.
This file is the brief for every human or agent who touches site copy.

## Rule: every English change ships with its DE and FR rewrites

Any change to English, user- or agent-facing, must update German and French in the same change:

| English source | DE / FR counterpart | How |
|---|---|---|
| `src/lib/i18n/messages.ts` → `en` | same file → `de`, `fr` | TypeScript types (`Messages = typeof en`) fail the build on a missing key. Wording drift is not caught, so review by hand. |
| `content/agent-corpus.json` (llms.txt, llms-full.txt, dossier) | `content/i18n/agent-corpus.{de,fr}.json` | overlay workflow below |
| `public/doctrine.jsonld` | `content/i18n/doctrine.{de,fr}.json` | overlay workflow below |
| `server/lib/agent-labels.ts` → `en` | same file → `de`, `fr` | typed like messages.ts |

Overlay workflow (run in `portfolio/`):

```bash
npm run i18n:check                                       # what is missing or stale
npm run i18n -- extract doctrine de /tmp/doctrine.de.json # English strings that need DE
# transcreate the values in that file and keep the keys, then:
npm run i18n -- apply doctrine de /tmp/doctrine.de.json
npm run validate-corpus                                   # fails if any overlay is stale
```

Each overlay entry stores a hash of the English text it was written from.
When the English changes, the old translation is **ignored** and the page falls back to English.
A stale overlay never shows outdated claims, but it does show English to German and French readers until someone refreshes it.
`validate-corpus` and `i18n:check` fail in that state. Do not merge with them failing.

Which fields are translatable is defined in `server/lib/i18n.ts`:
the doctrine uses an allowlist, and the corpus uses a denylist of names, URLs, citations, and dates.
Doctrine enum fields (`status`, `tier`, `role`) are never translated in data, because colors and ordering depend on the English values; the UI translates their labels through `messages.ts`.

## Audience and register

The audiences are Switzerland first, then Germany, Austria, and Central Europe broadly. For French, that also means Romandie, Belgium, and France.

- **Rewrite. Do not mirror.**
  Write each string the way a native senior professional would have written it from scratch.
  Restructure sentences, split or merge clauses, and drop the English rhythm.
  Facts, numbers, dates, names, and the *strength* of every claim stay identical; "suggests" ≠ "proves".
- **Write in an understated register.**
  Central European business readers distrust American superlatives.
  Tone down hype ("revolutionary", "visionary", "prophetic", "rare", "world-class") into sober, evidence-first wording.
  Prefer concrete verbs to buzzword nouns.
- **Gloss US-specific concepts on first mention, in 2–4 words.**
  Examples: municipal bonds → *US-Kommunalanleihen* / *obligations municipales (collectivités américaines)*; fantasy football; SEC; NBER; the Fed.
  Write "Manhattan (Kansas, USA)" so nobody reads it as New York.
  Never add a claim in a gloss.
- **Use pan-regional language.**
  Avoid idioms that work only in Germany or only in France.
  The copy must read naturally in Zürich, Vienna, Munich, Geneva, Brussels, and Paris.
- **Keep the English term where practitioners use it**: Workflow, Engineering, Design System, Context Engineering, Prompt, Agent, Greenfield, Review, Head of Product, VP Product.
  Translate when a natural native term exists.
- **Keep headings and list items short, idiomatic, and parallel**, and do not follow English word order.

## Language of parts: mark foreign-language passages

When a German or French string keeps a verbatim passage in another language, mostly English quotes and English titles, mark it with a Pandoc-style span:

```
Seine Antwort: „[developing infrastructure for cheap, available Internet access worldwide]{lang=en}“ – also …
```

- **HTML** outputs (the site, static pages, dossier) render it as `<span lang="en">…</span>`, so screen readers switch pronunciation (WCAG 3.1.2).
- **Markdown** (`llms*.txt`), meta tags, and JSON-LD get the bare text.
- **Proper names** are exempt: people, companies, publications, and products need no span.
- **Cited titles** that stay English by design (press headlines, article and evidence titles) are marked automatically by the renderers. Don't add spans for them.
- `tests/i18n/language-of-parts.i18n.test.ts` checks that every span is well-formed, never tags the page's own language, and is rendered or stripped correctly in each output.
  When you add an English quote, add it to that test's "known English passages" list.

## Typography

| | German | French |
|---|---|---|
| Quotes | „…“ (Germany/Austria standard; see the note below on Swiss «…») | « … » with narrow no-break spaces inside (U+202F) |
| Nested quotes | ‚…‘ | “…” inside « … » |
| Ellipsis | … (one character) | … (one character) |
| Ranges | unspaced en dash: 2019–heute | unspaced en dash: 2019–aujourd’hui |
| Before `: ; ? ! %` | no space | narrow no-break space U+202F |
| Apostrophe | ’ | ’ |
| Parenthetical dash | spaced en dash ` – `, never an em dash | spaced em dash ` — ` |
| Decimals / thousands | 26,08 % · 4.867 | 26,08 % · 4 867 |
| Numbers | digits | digits only (avoids soixante-dix / septante) |
| Sharp s | standard ß (the norm in DE and AT; readily read in CH) | n/a |
| Serial comma | none (an English-only rule) | none |

Straight `"` and `'` are never used in German or French prose.
`tests/i18n/catalog.i18n.test.ts` enforces this table for the UI catalogs and for every overlay entry.
URLs, code, and `[…]{lang=en}` spans are exempt, because English punctuation is correct inside an English quote.

**Swiss note:** Swiss Standard German traditionally uses «…» without inner spaces.
The site uses „…“ for one German variant across DACH, matching the ß decision.
A future `de-CH` variant would switch both: ß → ss and „…“ → «…».

In `messages.ts`, glue widows with ` ` before the last word and use `‑` for non-breaking hyphens, as the English does.
In `agent-labels.ts`, put a colon after a label with `${L.colon}`, never a literal `:`, so French gets its narrow no-break space.

## Glossary

| English | Deutsch | Français |
|---|---|---|
| Doctrine | Doktrin | doctrine |
| claim (doctrine) | These | affirmation |
| statement / rationale | Aussage / Begründung | énoncé / justification |
| supporting signals | stützende Signale | signaux favorables |
| challenges | Einwände | objections |
| evidence | Evidenz, Belege | preuves |
| Tier A–D | Stufe A–D | niveau A–D |
| evaluation criteria | Bewertungskriterien | critères d’évaluation |
| Proposed / Active / Emerging / Supported / Strongly supported / Contentious / Refuted (for now) / Retired | Vorgeschlagen / Aktiv / Aufkommend / Gestützt / Stark gestützt / Umstritten / Vorerst widerlegt / Zurückgezogen | Proposée / Active / Émergente / Étayée / Fortement étayée / Controversée / Réfutée (pour l’instant) / Retirée |
| Early validation | Frühe Validierung | Validation précoce |
| harness (agent harness) | Harness (kept in English) | harnais |
| Ontological Orchestration | Ontologische Orchestrierung | orchestration ontologique |
| AI, AI-assisted development | KI, KI-gestützte (Software-)Entwicklung | IA, développement (logiciel) assisté par l’IA |
| design system / design tokens | Designsystem / Design-Tokens | design system / design tokens |
| product architect | Produktarchitekt | architecte produit |
| co-founder | Mitgründer | cofondateur |
| open-access fiber network | Open-Access-Glasfasernetz | réseau de fibre optique en accès ouvert |
| civic fintech | Fintech für Kommunalfinanzierung / öffentlichen Sektor | fintech pour le financement des collectivités |
| execution / throughput | Umsetzung / Durchsatz | exécution / débit |
| operating model | Operating Model | modèle opérationnel |
| quarterly | vierteljährlich | trimestrielle |
| present (in "2019–present") | heute | aujourd’hui |
| engineer (software) | Entwickler | ingénieur, développeur |
