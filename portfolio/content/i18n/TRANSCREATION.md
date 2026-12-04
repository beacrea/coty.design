# Transcreation guide

coty.design ships in English (source), German (`/de`), Swiss German (`/de-ch`, derived), French (`/fr`), and Dutch (`/nl`).
To add a language or regional variant, follow [`ADDING-A-LANGUAGE.md`](ADDING-A-LANGUAGE.md). For semantic review, see [`QA-REVIEW.md`](QA-REVIEW.md).
Non-English copy is **transcreated**: it is rewritten for European readers, not translated literally.
This file is the brief for every human or agent who touches site copy.

## Rule: every English change ships with its rewrites in every authored language

Any change to English, user- or agent-facing, must update German and French in the same change:

| English source | Counterparts (`de`, `fr`, `nl`; `de-CH` is derived automatically) | How |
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
- **Keep the English term where practitioners use it** (German and Dutch): Workflow, Engineering, Design System, Context Engineering, Prompt, Agent, Greenfield, Review, Head of Product, VP Product. French follows the OQLF-compatible list in its note below.
  Translate when a natural native term exists.
- **Keep headings and list items short, idiomatic, and parallel**, and do not follow English word order.

### Per-language audience notes

- **German (`de`)** for Germany, Austria, and Switzerland as one text: sober and precise, the reader addressed as *Sie*.
- **Swiss German (`de-CH`)** is *derived*, never edited: ß → ss, „…“ → «…», ‚…‘ → ‹…›, 4.867 → 4’867 (`src/lib/i18n/regional.ts`). Write `de` normally.
  If a proper name must keep its ß, add it to `SWISS_SS_EXCEPTIONS`.
- **French (`fr`)** for France, Romandie, Belgium, and Québec: neutral international French, the reader addressed as *vous*, numbers in digits (avoids *septante*/*soixante-dix*).
  Since BL-004 (2026-12), French also reads naturally in Québec. It avoids the anglicisms the OQLF advises against and uses terms accepted on both sides of the Atlantic:
  - *flux de travail* (not *workflow*);
  - *système de design*, as in France's own *Système de design de l’État* (not *design system*);
  - *jetons de design*;
  - *requête* (not *prompt*);
  - *jeune entreprise* (not *startup*);
  - *code source ouvert*;
  - *banc d’essai* (not *benchmark*);
  - *cadre logiciel* (not *framework*; avoid Québec-only *cadriciel*);
  - *publication* or *version* (not *release*);
  - *courriel*.

  The general keep-in-English list above does not apply to French. *Fintech*, *agent*, *harnais*, and metric phrases such as "1 412 commits" stay.
- **Spanish (`es`)** is one authored locale for Latin America and US Hispanic readers that also reads naturally in Spain. Every `es-*` browser (es-MX, es-419, es-US, es-ES, es-AR, …) negotiates to it.
  Use neutral international Spanish:
  - Address the reader with *usted* or impersonal constructions. Never *tú*, *vosotros*, or *vos*. The homepage speaks in the first person.
  - Avoid words marked for one region. Prefer *equipo* and *dispositivo* (not *ordenador* or *computadora*), *teléfono móvil* (not *móvil* or *celular* alone), and *correo electrónico* and *aplicación*.
  - Keep English tech terms only where Spanish-speaking practitioners really use them: *workflow* → *flujo de trabajo*, *design system* → *sistema de diseño*, *prompt* stays *prompt*, *harness* stays *harness*.
  - Where neutral Spanish has no single form, take the Latin American one and use it everywhere: *costo* (not *coste*), *portafolio*. Pick one term per concept: *nivel inicial* for entry-level (not also *nivel de entrada*).
  - Logical OR in rules is *o bien*, in lower case: Spanish doesn't capitalize it mid-sentence or open a sentence with a bare *O*.
  - Gloss US concepts as for the other languages: municipal bonds → *bonos municipales (deuda de gobiernos locales de EE. UU.)*; fantasy football → *fantasy football (ligas de fútbol americano de fantasía)*; Manhattan (Kansas, EE. UU.).
- **Dutch (`nl`)** for Amsterdam and the Netherlands, also readable in Flanders. Direct and understated (*doe maar normaal*): plain statements, short sentences, no bragging. The reader is addressed as *je*.
  Readers are fluent in English, so English tech terms practitioners use stay English. Write *designsystem* as one word.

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

The enforceable source of truth is `src/lib/i18n/typography.ts`. `tests/i18n/typography.i18n.test.ts` applies each profile to every UI string, label, and translated content string. This table summarizes it; Swiss German is the German column after the `de-CH` transform.

| | German | French | Dutch | Spanish |
|---|---|---|---|---|
| Quotes | „…“ (`de-CH`: «…») | « … » with narrow no-break spaces inside (U+202F) | “…” | “…” (dominant in Latin America, accepted in Spain) |
| Nested quotes | ‚…‘ | “…” inside « … » | ‘…’ | ‘…’ |
| Ellipsis | … (one character) | … (one character) | … | … |
| Ranges | unspaced en dash: 2019–heute | unspaced en dash: 2019–aujourd’hui | unspaced en dash: 2019–heden | unspaced en dash: 2019–actualidad |
| Before `: ; ? ! %` | no space | narrow no-break space U+202F | no space (also none before %) | none before `: ; ? !`; a no-break space before % (26 %), per the RAE/ASALE |
| Opening ¿ ¡ | n/a | n/a | n/a | mandatory; every ? and ! has its opener |
| Apostrophe | ’ | ’ | ’ | ’ |
| Parenthetical dash | spaced en dash ` – `, never an em dash | spaced em dash ` — ` | spaced en dash ` – ` | em dash **attached to the aside**: *texto —inciso— texto*, never a spaced dash |
| Decimals / thousands | 26,08 % · 4.867 | 26,08 % · 4 867 | 26,08% · 4.867 | RAE/ASALE, readable in both regions: decimal point 26.08 · thousands with a no-break space (4 867); four-digit numbers ungrouped (4867) |
| Numbers | digits | digits only (avoids soixante-dix / septante) | digits for ≥ 10 | digits |
| Sharp s | standard ß (the norm in DE and AT; readily read in CH) | n/a | n/a | n/a |
| Serial comma | none (an English-only rule) | none | none | none |

Straight `"` and `'` are never used in German, French, Dutch, or Spanish prose.
URLs, code, and `[…]{lang=en}` spans are exempt, because English punctuation is correct inside an English quote.

**Swiss German:** `/de-ch` applies the Swiss conventions automatically («…», ss, 4’867).
`/de` keeps the Germany/Austria standard („…“, ß).

In `messages.ts`, glue widows with ` ` before the last word and use `‑` for non-breaking hyphens, as the English does.
In `agent-labels.ts`, put a colon after a label with `${L.colon}`, never a literal `:`, so French gets its narrow no-break space.

## Glossary

| English | Deutsch | Français | Nederlands | Español |
|---|---|---|---|---|
| Doctrine | Doktrin | doctrine | doctrine | doctrina |
| claim (doctrine) | These | affirmation | stelling | tesis |
| statement / rationale | Aussage / Begründung | énoncé / justification | kernbewering / onderbouwing | enunciado / fundamentación |
| supporting signals | stützende Signale | signaux favorables | ondersteunende signalen | señales a favor |
| challenges | Einwände | objections | tegenargumenten | objeciones |
| evidence | Evidenz, Belege | preuves | bewijs | evidencia |
| Tier A–D | Stufe A–D | niveau A–D | niveau A–D | nivel A–D |
| evaluation criteria | Bewertungskriterien | critères d’évaluation | evaluatiecriteria | criterios de evaluación |
| Proposed / Active / Emerging / Supported / Strongly supported / Contentious / Refuted (for now) / Retired | Vorgeschlagen / Aktiv / Aufkommend / Gestützt / Stark gestützt / Umstritten / Vorerst widerlegt / Zurückgezogen | Proposée / Active / Émergente / Étayée / Fortement étayée / Controversée / Réfutée (pour l’instant) / Retirée | Voorgesteld / Actief / Opkomend / Ondersteund / Sterk ondersteund / Omstreden / Voorlopig weerlegd / Ingetrokken | Propuesta / Activa / Emergente / Respaldada / Sólidamente respaldada / Controvertida / Refutada (por ahora) / Retirada |
| Early validation | Frühe Validierung | Validation précoce | Vroege validatie | Validación temprana |
| harness (agent harness) | Harness (kept in English) | harnais | harness | harness (kept in English) |
| Ontological Orchestration | Ontologische Orchestrierung | orchestration ontologique | ontologische orkestratie | orquestación ontológica |
| AI, AI-assisted development | KI, KI-gestützte (Software-)Entwicklung | IA, développement (logiciel) assisté par l’IA | AI, AI-ondersteunde (software)ontwikkeling | IA, desarrollo (de software) asistido por IA |
| design system / design tokens | Designsystem / Design-Tokens | système de design / jetons de design | designsystem / design tokens | sistema de diseño / tokens de diseño |
| product architect | Produktarchitekt | architecte produit | productarchitect | arquitecto de producto |
| co-founder | Mitgründer | cofondateur | medeoprichter | cofundador |
| open-access fiber network | Open-Access-Glasfasernetz | réseau de fibre optique en accès ouvert | open-access glasvezelnetwerk | red de fibra óptica de acceso abierto |
| civic fintech / civic tech (never "public sector") | Civic Fintech / Civic Tech | fintech civique / civic tech | civic fintech / civic tech | fintech cívica |
| execution / throughput | Umsetzung / Durchsatz | exécution / débit | uitvoering / doorvoer | ejecución / rendimiento |
| operating model | Operating Model | modèle opérationnel | operating model | modelo operativo |
| quarterly | vierteljährlich | trimestrielle | per kwartaal | trimestral |
| present (in "2019–present") | heute | aujourd’hui | heden | actualidad |
| engineer (software) | Entwickler | ingénieur, développeur | engineer, ontwikkelaar | ingeniero, desarrollador |
