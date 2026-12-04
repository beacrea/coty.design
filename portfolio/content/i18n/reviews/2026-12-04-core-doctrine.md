# Semantic review: core doctrine (de, fr, nl), 2026-12-04

**Scope:** 50 core doctrine entries per language (name, description, thesis, definitions, claim titles/statements/rationales, status rules, evidence rubric).
**Method:** `content/i18n/QA-REVIEW.md`. Each language was back-translated blind by an agent that saw only the translations; the result was then compared with the English source.
**Gate before:** 978/978 tests. **Gate after:** 981/981 tests.

## Findings

| # | Locale | Key | Code | Severity | Back-translation (blind) | Issue | Fix applied |
|---|---|---|---|---|---|---|---|
| 1 | de | claims[#claim-3].title | C1 | major | "faster than humans [do / than it punishes humans]" | The comparison is ambiguous | „…schneller, als Menschen es tun“ |
| 2 | de | claims[#claim-4].title | M2 | major | "Authority **follows** harness authorship" | A trend ("shifts toward") is stated as a settled fact | „Autorität verlagert sich zu …“ |
| 3 | de | claims[#claim-6].rationale | M1 | major | "plans lose their **bindingness**" | "Plans decay" became "plans become less binding" | „veralten Pläne zunehmend“ |
| 4 | de | statusRules.splitRule | C1 | minor | "mediating both into a mush" | The image reads oddly in a rules text | „zu einem verwaschenen Mittelwert zu verrechnen“ |
| 5 | fr | thesis | C1 | major | "one-off [ad hoc / point] execution" | *Exécution ponctuelle* misreads "discrete execution" | « l’exécution de tâches distinctes » |
| 6 | fr | claims[#claim-4].title | M2 | major | "Authority **goes to** whoever designs…" | A trend is stated as a settled fact | « L’autorité se déplace vers ceux qui … » |
| 7 | fr | statusDefinitions.Active | M1 | major | "evidence [mixed / **shared**]" | *Preuves partagées* is ambiguous | « preuves contrastées » |
| 8 | fr | statusDefinitions.Emerging | M2 | major | "evidence **confirms** the trend" | "Supports directionality" was strengthened to "confirms" | « vont dans le sens de la tendance » |
| 9 | fr | claims[#claim-5b].statement | S1 | minor | "harnesses (harnesses)" | The English gloss wasn't marked as English | `([harnesses]{lang=en})` |
| 10 | nl | thesis | M1 | minor | "**bounded** execution" | "Discrete" (separate tasks) became "bounded" | "uitvoering van losse taken" |
| 11 | nl | claims[#claim-4].title/statement | T1 | major | "**Say**/authority" | *Zeggenschap* reads weaker than "authority" | "Gezag" |
| 12 | nl | claims[#claim-5a].title | M1 | minor | "roles **move** upward" | "Converge" was lost | "smelten rollen naar boven samen" |
| 13 | nl | claims[#claim-6].title | C1 | major | "[UNCLEAR] lived-through intent" | *Doorleefde intentie* is an unusual collocation | "uitgerijpte intentie" |
| 14 | nl | 13 entries in claims 1 and 4 | T1 | major | n/a | **Cross-agent drift:** claim 4 used *zeggenschap* while claims 5a–5c used *gezag*, including in the *same* MIT EPOCH evidence summary | Normalized to *gezag* |

## Verdicts

- **de:** faithful and natural. Two claim-strength or meaning slips were fixed. The register meets the brief.
- **fr:** faithful and natural. Three meaning or strength slips (two overstated trends) and one ambiguity were fixed.
- **nl:** faithful and natural. Terminology was inconsistent across the two transcreation batches; it is fixed, and the glossary now enforces it.

## Promoted to the mechanical tier

- `glossary.json`: organizational **authority** → *Autorität / autorité / gezag*. The technical "repository authority" sense is excluded.
- `QA-REVIEW.md` M2: "a trend stated as a settled fact" is now a named failure class.
- `QA-REVIEW.md` T1: cross-batch terminology drift. When content is split across translators or agents, add the shared key terms to `glossary.json` **before** transcreating.

## Not reviewed in this pass

- Evidence summaries and observations (about 240 entries per language).
- The agent corpus.
- The UI catalogs.

Recommended next: the agent corpus (llms.txt) for nl, the newest language.
