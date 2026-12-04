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
| B2 | `speakingTopics[4]`, `expertiseDomains[7].depth` | The author described "machine **interoperability**" (software that works between systems), but the English says "machine **interpretability**", which the corpus elsewhere ties to how AI understands information. Is the English a typo for interoperability, or are both meant? | machine-readability (all three languages) | |

## C. Added by the de and fr agent-corpus reviews

(See `2026-12-04-de-fr-agent-corpus.md`.) The blind readers raised section A items on their own, without seeing the English: A1 (de, nl; fr flagged the same line as boastful), A2 (de, fr, nl), A3 (fr), A4 (fr, nl), A6 (de, fr), A7 (de, fr), A8 (de, fr).

| ID | Key | Question | Current state | Resolution |
|---|---|---|---|---|

## Resolved

| ID | Decision | Date |
|---|---|---|
| A1 | The author joined Neighborly in March 2017, after the Cambridge bond deal was completed, and didn't contribute to it. **English changed:** `careerTimeline[6].outcome` now says he joined shortly after the milestone. de/fr/nl re-transcreated, naming the Cambridge issue explicitly. | 2026-12-04 |
| A2 | Leadership began around 2008 (MIS Technologies, The Bobblehead LLC; both in the timeline from 2007/2008), which supports "two decades" as a round figure. The review's 11–13 years was wrong: it ignored the 2007–2011 roles. **English kept.** fr "20 ans" → « deux décennies » and nl "Twintig jaar" → "Twee decennia", so the translations aren't more exact than the English. | 2026-12-04 |
| B1 | "Operating systems" means the core software platforms that applications run on. The translations (*Betriebssysteme*, *systèmes d’exploitation*, *besturingssystemen*) were already correct; no change. | 2026-12-04 |
| B3 | "Accessibility computation" means algorithms that assess visual contrast and similar properties using colour spaces and visual analysis. Rendered as accessibility *checked by algorithms* (*algorithmisch geprüfte Barrierefreiheit*, *accessibilité vérifiée par algorithme*, *algoritmisch getoetste toegankelijkheid*). The positioning entries add a contrast gloss. A bare "algorithmic accessibility" read as "accessibility of algorithms" to fr/nl blind readers. Glossary term added. | 2026-12-04 |
| C1 | "Context engineering" is an AI term of art. fr `speakingTopics[4]` is glossed « (conception du contexte fourni aux modèles d’IA) ». de/nl readers didn't flag it. | 2026-12-04 |
| C2 | The self-applied "pioneer" was toned down in the translations only (the English stays for its US audience): "introduces emerging technology early into his field" (`simultaneousModes[4]`), "seeks out new ground" (`rareCombination[4]`), "works at the intersection" (`bridgesVerticals[2]`). | 2026-12-04 |
| C3 | "Constitution" is the AI-governance term (Constitutional AI). It follows the tech press: de *Verfassung* (heise, computerwoche), fr *constitution* glossed as *charte de principes* (Le Monde Informatique), nl *constitutie* (Techzine; *grondwet* reads as the national constitution). The AI sense is glossed in the corpus; the doctrine's Thoughtworks entries were aligned. Glossary term added. | 2026-12-04 |
