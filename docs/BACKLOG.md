# Project Backlog

A lightweight tracking file for future enhancements and ideas across the coty.design monorepo.

## Format

Each item includes:
- **Priority:** P1 (high) / P2 (medium) / P3 (low/exploratory)
- **Scope:** Which project(s) affected
- **Status:** Proposed / Accepted / In Progress / Done / Wont Do

---

## Backlog Items

### BL-001: Era Timeline Visualization

**Priority:** P2  
**Scope:** `/portfolio`  
**Status:** Proposed  
**Added:** 2024-12-28

**Description:**  
Create an interactive visualization showing the evolution of coty.design across major versions (eras). Should allow users to explore design philosophy changes, key decisions, and visual language evolution over time.

**Requirements:**
- Opt-in experience (hidden by default, revealed for interested peers)
- Uses data from `/docs/eras/*.md` files
- Visual representation of timeline with era cards
- Accessible and keyboard-navigable
- Could include screenshots/artifacts from each era

**Notes:**
- Target audience: technical peers and design practitioners, not general visitors
- Consider as a sub-page or modal experience rather than homepage content
- May require parsing DER markdown files or a structured data format

---

### BL-002: Design Token Documentation Generator

**Priority:** P3  
**Scope:** `/portfolio`  
**Status:** Proposed  
**Added:** 2024-12-28

**Description:**  
Auto-generate visual documentation from DTCG token files showing color swatches, typography scales, and spacing values with live theme switching.

**Notes:**
- Could be a dev tool or public-facing design system page
- Inspiration: Tailwind docs, Radix colors, Open Props

---

### BL-003: Spanish (`es`), Latin American base compatible with Spain

**Priority:** P2
**Scope:** `/portfolio`
**Status:** Done 2026-12-04 (PR #86). Quotes “…”, attached em-dash asides, RAE/ASALE numbers with a no-break space, *usted*, Latin American form where neutral Spanish splits (*costo*). Review: `portfolio/content/i18n/reviews/2026-12-04-es.md`.
**Added:** 2026-12-04

**Description:**
Add one *authored* Spanish locale, `/es`. It is written in neutral international Spanish for Latin America and US Hispanic readers, and reads naturally in Spain.
Every `es-*` browser (es-MX, es-419, es-US, es-ES, es-AR, …) negotiates to it.
Follow `portfolio/content/i18n/ADDING-A-LANGUAGE.md`.

**Decisions to make in the language brief (TRANSCREATION.md):**
- **Address:** *usted*, or impersonal constructions. No *vosotros* (Spain-only) and no *voseo* (Rioplatense).
- **Neutral vocabulary:** avoid region-marked words: *ordenador/computadora* → *equipo*; *móvil/celular*; *coche/carro/auto*. Prefer *correo electrónico* and *aplicación*. Record the choices in the glossary column.
- **Numbers:** decimal separators split the Spanish-speaking world. Mexico, Central America, and US Hispanics write 4,867.5; Spain, Argentina, Colombia, and Chile write 4.867,5.
  Follow the RAE/ASALE *Ortografía* (2010) recommendation, which works in both: decimal **point** (26.08), thousands grouped with a **narrow space** (4 867), and a space before % (26 %).
  On-screen dates and numbers already follow the reader's region via `resolveFormatLocale`.
- **Typography profile** (`typography.ts`):
  - Quotes “…” with nested ‘…’. The RAE prefers «…», but “…” is dominant in Latin America and accepted in Spain; decide and record it.
  - Opening ¿ ¡ are mandatory, and there is no space before punctuation.
  - **Parenthetical dashes are an unspaced em dash attached to the aside (*—así—*).** The profile type only knows spaced dashes today, so extend `TypographyProfile` with a dash style.
- **Glosses:** US concepts (municipal bonds, SEC, fantasy football) still need short glosses for Latin American and Spanish readers.

**Semantic QA additions** (`scripts/i18n-qa-rules.ts`):
- False friends: *billón* = 10¹² (error); *actualmente* = currently; *eventualmente* = possibly; *realizar* = to carry out; *librería* = bookshop; *asistir* = to attend; *sensible* = sensitive.
- `WRONG_ADDRESS.es`: forbid *vosotros/os/vuestro* and *vos*.

**Fonts:** ñ, á–ú, ü, ¿, ¡ are in the current latin subset; `tests/i18n/fonts.i18n.test.ts` will confirm.

**Effort:** UI catalog and labels (by hand), about 550 content strings (parallel transcreation as for nl), the typography dash-style extension, and fixtures. A derived `es-ES` variant is **not** planned. Revisit it only if review by Spanish readers flags vocabulary that neutral choices can't solve.

---

### BL-004: Assess French-Canadian (fr-CA) readability and accessibility

**Priority:** P3
**Scope:** `/portfolio`
**Status:** Done 2026-12-04: option 1 (neutralize `fr`); no fr-CA variant. See `portfolio/content/i18n/reviews/2026-12-04-fr-CA-assessment.md`.
**Added:** 2026-12-04

**Context:**
`/fr` is neutral international French (France, Romandie, Belgium). Québec browsers (`fr-CA`) negotiate to it today, and `hreflang="fr"` covers them.
The text is fully understandable in Québec, but it reads as written from France.

**Measured baseline (2026-12-04, about 106k characters of French):**

| Measure | Count | Notes |
|---|---|---|
| Anglicisms the OQLF advises against | about 100 | **workflow(s)** ×18 (*flux de travail*), **design system(s)** ×18 (*système de design*), **startup** ×10 (*jeune pousse*), **fintech** ×9, **commit(s)** ×7, **benchmark(s)** ×6, **prompt(s)** ×5, **greenfield** ×4, **open source** ×4, **framework** ×2 (*cadriciel*), **e-mail** ×1 (*courriel*), and others |
| Narrow no-break spaces before `; ! ?` | 80 | France convention; the OQLF recommends **no** space before `; ! ?` (but keeps the space before `:` and inside « »). |

`agent(s)` (44) is fine in both.

**Questions to settle:**
1. **Neutralize `fr` (preferred first step).** Switch to terms acceptable on both sides of the Atlantic: *courriel* (officially recommended in France too), *flux de travail*, *jeune pousse/entreprise en démarrage*, *code source ouvert*. Keep anglicisms only where French practitioners on both sides really use them. This is cheap: overlay edits plus glossary entries, with no new locale.
2. **Derived `fr-CA` variant (only if Québec becomes a target audience).** Like `de-CH`:
   - a rule-based transform in `regional.ts` that removes the space before `; ! ?`;
   - a small lexical substitution map (OQLF terms);
   - `/fr-ca` URLs, with the `fr-CA` hreflang and `og:locale`.
3. **Accessibility:**
   - **Screen readers:** `lang="fr-CA"` lets them pick a Canadian French voice; `lang="fr"` gets a France voice. Pronunciation differs but stays intelligible. This argues for option 2 only if Québec is a real audience.
   - **WCAG:** Canada's accessibility laws (Accessible Canada Act, Ontario's AODA) reference WCAG 2.x AA, which the site already targets. Nothing about them is specific to fr-CA.
   - **Québec's Charter of the French Language (Bill 96)** governs businesses' commercial communications in Québec, not a personal portfolio. Note it, no action needed.
4. **Typography profile:** an `fr-CA` entry in `typography.ts` would encode the OQLF spacing rules. The generic test suite then enforces them, with no new test code.

**Assessment deliverable:**
- a recommendation (1 only, or 1 then 2) with a Québécois reader's review of about 30 representative strings (`npm run i18n -- review fr`, filtered);
- an anglicism glossary decision recorded in `content/i18n/glossary.json`.

### BL-005: Native-speaker review of the Spanish (`es`) locale

**Priority:** P2
**Scope:** `/portfolio`
**Status:** Accepted (todo)
**Added:** 2026-12-04

**Description:**
So far `/es` has been checked mechanically and by blind back-translation (`portfolio/content/i18n/reviews/2026-12-04-es.md`). Neither can confirm that the neutral register reads naturally to people on both sides of the Atlantic.
Have two native speakers read it before `/es` is promoted widely:
- one Latin American reader (Mexico or Colombia preferred, the largest neutral-Spanish markets);
- one reader from Spain.

**What they read** (about 60 strings, about 30 minutes each):
- the homepage (`src/lib/i18n/catalogs/es.ts`): opener, bio, and what-I-do;
- the doctrine overview, plus two claims in full: one statement-heavy (claim 4, *authority shift*) and one evidence-heavy (claim 5c, *broken bottom rung*);
- the llms.txt summary and `canonicalBio`.
The packet is ready: `portfolio/content/i18n/reviews/packets/es-native-review.md` (53 passages). Regenerate it with `npm run i18n:native -- es <out.md>` (needs a build for the llms.txt intro); the same command builds one for `de`, `fr`, or `nl`.
Send the same packet to both readers. They read the Spanish first, and the English is in an appendix.

**Questions for them:**
1. Does anything sound translated, regional, or foreign to them? For the Spain reader: do the Latin American forms (*costo*, *portafolio*, *videos*) grate, or just read as Latin American?
2. Is the tone right for a senior professional profile: not boastful, not stiff?
3. Do the English terms kept by the brief (*harness*, *prompt*, *skunkworks*, *context engineering*, the job titles) read as practitioner usage or as untranslated text?
4. Are the numbers (26.08, 4 867, 26 %) and quotes (“…”) natural, or do they look wrong in their region?

**Outcome:**
- Fix any findings in the overlays and catalog. Promote recurring classes to `scripts/i18n-qa-rules.ts` or `glossary.json`.
- Add an addendum to the es review record.
- Revisit the "no derived `es-ES`" decision (ADR-005 §13) only if the Spain reader flags vocabulary that neutral choices can't solve.

**Optional extension:** the same read for `de`, `fr` (including one Québécois reader, per BL-004), and `nl`, which have also only been reviewed by machine.

---

## Completed

_(Items move here when done)_

---

_Last updated: 2026-12-04_
