# Open questions for PR #86 reconciliation

Questions that only the author can answer, collected from the semantic reviews in this folder. Each one blocks or qualifies a translated claim.

**Resolving an item:**
1. Write the decision in the *Resolution* column.
2. If the English changes, edit `content/agent-corpus.json` (or `public/doctrine.jsonld`), then re-transcreate the affected keys in de, fr, and nl (`npm run i18n:check` lists them as stale). Re-run the review on those keys: `npm run i18n -- review <locale> --since <base>`.
3. If the English stays, record why, and confirm the translations carry the intended reading.
4. Move the row to *Resolved* below.

Until an item is resolved, the translations keep the current English meaning. Where the English is ambiguous, they keep their current reading.

## A. English source issues

Found by the reviews and not edited, because changing the English re-triggers transcreation in every language.

| ID | Key | Severity | Issue | Suggested direction | Resolution |
|---|---|---|---|---|---|
| A1 | `careerTimeline[6].outcome` | blocker | "Leadership through" the Cambridge bond (February 2017), but the Neighborly role starts in March 2017. "First retail municipal bond transaction" overstates the milestone's "first transaction of its kind". | Reframe as joining right after the milestone and scaling the retail product. Match "first … of its kind". | |
| A2 | `expertiseDomains[0].depth` | major | "Two decades" of leadership; the dated leadership roles support about 11–13 years. | "More than a decade of product and design leadership", or count from career start and say "career", not "leadership". | |
| A3 | `canonicalBio` | minor | "Leading the first … open-access fiber network"; elsewhere he leads *product* for it. | "Leading product for the first …" | |
| A4 | `careerTimeline[7].description` | minor | "The nation's intelligent community infrastructure platform" reads as a claim to be the only one. "Was common in Europe" (past tense) implies it no longer is. | "An intelligent …"; "is common in Europe". | |
| A5 | `designSystemsExperience.*` (3 keys) | minor | "Four years" of ownership; the dates (Nov 2022 – Jul 2026) give about 3 years 8 months. | "Nearly four years". | |
| A6 | `expertiseDomains[9].depth` | minor | "Founded design community organizations" (plural); one founding is documented. | Singular, or document the second. | |
| A7 | `differentiators.bridgesVerticals[2]` | minor | "Smart home + medical devices" has no supporting role, project, or evidence in the corpus. | Add the evidence or drop the pair. | |
| A8 | `publishedWork.articles[5].bylineContext` | minor | "Head of Design" isn't in Underline's title history. | Confirm the actual byline, or mark it as the byline title. | |
| A9 | `identity.education[1].note`, `publishedWork.topics` | minor (tone) | "Lucrative" and "The Singularity" read oddly to sober European readers. | Optional. | |

## B. Meaning questions

The English is ambiguous, and each language had to pick a reading. Answer with the intended meaning; the translations then get aligned.

| ID | Key | Question | Current reading (nl) | Resolution |
|---|---|---|---|---|
| B1 | `careerTimeline[7].currentScope[0]` | "Fiber network **operating systems**": software, or the operational systems of running a network? | *besturingssystemen* (software) | |
| B2 | `speakingTopics[4]` | "**Machine interpretability**": how readable content is for machines, or the interpretability of ML models? | machine-readability | |
| B3 | `designSystemsExperience.positioning`, `expertiseDomains[4].depth` | "**Accessibility computation**" / "computed accessibility": contrast and conformance calculated from tokens? | *berekende toegankelijkheid* | |

## C. Added by the de and fr agent-corpus reviews

(See `2026-12-04-de-fr-agent-corpus.md`.) The blind readers raised section A items on their own, without seeing the English: A1 (de, nl; fr flagged the same line as boastful), A2 (de, fr, nl), A3 (fr), A4 (fr, nl), A6 (de, fr), A7 (de, fr), A8 (de, fr).

| ID | Key | Question | Current state | Resolution |
|---|---|---|---|---|
| C1 | `speakingTopics[4]` (extends B2) | French readers don't know "context engineering". The proposed gloss, « (la manière dont l’IA comprend l’information) », assumes one reading of B2. | Unglossed until B2 is answered; then gloss it in fr (and in de/nl if needed) | |
| C2 | `identity.simultaneousModes[4]`, `differentiators.rareCombination[4]`, `differentiators.bridgesVerticals[2]` | He calls himself a "pioneer" three times. German and Dutch readers flagged it as self-praise (the K1 class). Keep it, or describe what was first? | Translated faithfully (*Pionier*, *pionier*, *pionnier*) | |
| C3 | `designSystemsExperience.capabilities[2].summary` | "Written constitutions" reads as grandiose in de and nl (*Verfassungen*, *grondwetten*). If "constitution" is the artifact's actual name (the eight-article governance constitution), should translations keep the word and mark it as a name, or say "governance charter"? | Literal | |

## Resolved

| ID | Decision | Date |
|---|---|---|
