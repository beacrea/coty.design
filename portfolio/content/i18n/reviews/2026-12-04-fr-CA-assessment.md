# fr-CA assessment and French neutralization (BL-004), 2026-12-04

**Decision:** option 1. `/fr` is neutralized so that it reads naturally in Québec as well as in France, Romandie, and Belgium. **No `fr-CA` variant** is added.

## What changed
- **Anglicisms the OQLF advises against were replaced** (about 80 occurrences) with terms accepted on both sides of the Atlantic: *flux de travail*, *système de design* (as in France's own *Système de design de l’État*), *jetons de design*, *requête*, *jeune entreprise*, *code source ouvert*, *banc d’essai*, *cadre logiciel*, *publication / version*, *validations de code*.
- **Kept:** *fintech*, *agent*, metric phrases ("1 412 commits"), spec and product names (Conventional Commits, Design System Capability Map), and cited English titles.
- **Mechanical rules:** `workflow` and `design system` are now glossary rules for fr (and es). They immediately caught two homepage strings that had been missed (*parcours*, *design systems*).
- **The brief** (`TRANSCREATION.md`) records the French vocabulary. The general keep-in-English list no longer applies to French.

## Québec reader review (blind to the English)
41 representative strings were judged by a Québec professional reader: **19 OK, 18 minor, 4 issues**. Fixed:

| Key | Issue | Fix |
|---|---|---|
| careerTimeline[6].achievements[0] | "150 millions de dollars" reads as Canadian dollars in Québec | *dollars américains* |
| claims[#claim-2].evidence[3].summary | "SDD" never spelled out; "agents de codage LLM" is an English noun stack | *développement piloté par les spécifications (SDD)*; *fondés sur de grands modèles de langage (LLM)* |
| claims[#claim-4].statement | *harnais* is opaque | glossed: *les cadres d’exécution qui encadrent les agents d’IA* |
| claims[#claim-1].observations[0].notes[1] | "22k" is English notation | *22 000*. "(5X)" was left as it is: the English is equally unspecific, and guessing "×5 of what" would add a claim. |

**Minor (not changed; candidates for the quarterly sample):**
- Residual anglicisms: *build*, *changelogs*, *métriques*, *implémenteur*, *vs*, "304k commits", *CI* without expansion, *tokens* without a gloss.
- France-isms: *collectivités* (Québec says *municipalités*), *éditeurs* for software vendors, *essai contrôlé randomisé* (Québec says *comparatif*), *sport fantasy*.
- Notation: ranges written "28-40 %", and "p<.001" with a decimal point.

The reader judged that these hurt French readers in France just as much, so they belong in the shared overlay, not in a variant.

## Why no fr-CA variant
- Neutral French now uses OQLF-friendly vocabulary and no France slang. None of *mail*, *start-up*, *boulot*, *souci*, or *bosser* appears, and nothing too Québec-specific (*cadriciel*, *jeune pousse*) either.
- **The one systematic difference is punctuation spacing:** Québec puts no space before ; ! ?. Québec readers accept the France style.
- **If Québec becomes a target audience:** add `fr-CA` as a derived variant like `de-CH`. It would need automatic typography (no space before ; ! ?), a short list of word swaps (*municipalités*), and `lang="fr-CA"` for Canadian screen-reader voices. Not a separate transcreation.
- **Accessibility:** WCAG 2.x AA (referenced by the Accessible Canada Act and AODA) is language-neutral. Bill 96 governs businesses' commercial communications in Québec, not a personal portfolio.
