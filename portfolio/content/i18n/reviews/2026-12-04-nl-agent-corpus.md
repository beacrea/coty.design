# Semantic review: Dutch agent corpus (nl), 2026-12-04

**Scope:** all 255 entries of `agent-corpus.nl.json` (llms.txt, llms-full.txt, agent dossier).
**Method:** `content/i18n/QA-REVIEW.md`. One agent back-translated the Dutch blind, seeing only the translations. A second agent then compared English, Dutch, and back-translation for all 255 keys; the lead reviewer verified every finding against the English.
**Gate before:** 981/981 tests. **Gate after:** 985/985 tests.

## Findings fixed

| # | Locale | Key | Code | Severity | Back-translation (blind) | Issue | Fix applied |
|---|---|---|---|---|---|---|---|
| 1 | nl | expertiseDomains[9].evidence | M1 / L1 | major | "Founder of Functional Kansas City, AIGA KC, Rotary Club of Manhattan" | Fronted *Oprichter van* governs the whole list: claims he founded AIGA KC and the Rotary Club | "Functional Kansas City (oprichter), AIGA KC, …" |
| 2 | nl | canonicalBio | M1 | major | "product leadership in the **public sector**" | "Civic" became government work | "productleiderschap in civic tech" |
| 3 | de | canonicalBio | M1 | major | (found by cross-check) "Produktverantwortung im **öffentlichen Sektor**" | Same error class in German | „Produktverantwortung in der Civic Tech“ |
| 4 | nl | expertiseDomains[5].depth, careerTimeline[6].phase | M1 | major | "fintech for the public sector [at venture scale, unidiomatic]" | Same error class; *op venture-schaal* also unclear | "civic fintech", "civic fintech met venture capital" |
| 5 | nl | careerTimeline[6].outcome | C1 | minor | "strong **references**" | *Referenties* = people vouching for him | "een sterk trackrecord" |
| 6 | nl | identity.simultaneousModes[4] | M1 | minor | "Early **adopter**" | "Pioneer" became a user, not a builder | "Pionier in opkomende technologie …" |
| 7 | nl | careerTimeline[4].aiRelevance | M2 | minor | "**is** a logical continuation" | "Feel continuous" (perception) was stated as fact | "voelt … als een logisch vervolg" |
| 8 | nl | careerTimeline[6].milestone | M1 | minor | "**handled the issuance**" | "Underwrote" is a specific role | "trad op als underwriter" |
| 9 | nl | designSystemsExperience.capabilities[3].summary | T1 / C1 | minor | "the **authority** of the repository [unclear]" | *Zeggenschap* (say, control) hides the source-of-truth sense | "de repository als gezaghebbende bron" (per the glossary note) |
| 10 | nl | …capabilities[3].evidence, scopeBoundaries[0] | C1 | minor | — | *pijpline* is a misspelled hybrid | *pijplijn* |
| 11 | nl | …productionOwnership.currentStatus | M1 | minor | "external **authors**" | "Authorship" (where authoring happens) became other people | "extern auteurschap" |
| 12 | nl | …evidenceArtifacts[0].summary, expertiseDomains[4].depth | M2 | minor | "**full** / **complete**" | "End-to-end" became sole or complete ownership, conflicting with scopeBoundaries | "van begin tot eind" |
| 13 | nl | expertiseDomains[8].depth | M2 | minor | "across the **whole** US" | Strengthened; only three sites are documented | "op meerdere plekken in de VS" |
| 14 | nl | pressCoverage[10].note | M1 | minor | "led to the founding of Underline" | The theme motivated *him*; it did not cause the company | "dat hem later ertoe bracht Underline mede op te richten" |

## Promoted to the mechanical tier

- `glossary.json`: `civic tech / fintech / product` must stay *civic* (de *Civic*, fr *civi…*, nl *civic*), never "public sector".
- `scripts/i18n-qa-rules.ts`: `pipeline` → nl *pijpline* is an error.

## Open: English source issues (not edited; changing them re-triggers transcreation in every language)

| # | Key | Severity | Issue |
|---|---|---|---|
| S1 | careerTimeline[6].outcome | blocker | "Leadership through" the Cambridge bond (February 2017) when he joined Neighborly in March 2017; "first retail municipal bond transaction" overstates the milestone's "first transaction of its kind" |
| S2 | expertiseDomains[0].depth | major | "Two decades" of leadership; the dated leadership roles begin 2013–2015 (about 11–13 years) |
| S3 | canonicalBio | minor | "Leading the first … network"; elsewhere he leads *product* for it |
| S4 | careerTimeline[7].description | minor | "The nation's intelligent … platform" reads as exclusivity; "was common in Europe" (past tense) implies it no longer is |
| S5 | designSystemsExperience.* (3 keys) | minor | "Four years" of ownership; the dates give about 3 years 8 months |
| S6 | expertiseDomains[9].depth | minor | "Founded … organizations" (plural); one founding is documented |
| S7 | differentiators.bridgesVerticals[2] | minor | Smart home and medical devices: no supporting entry in the corpus |
| S8 | publishedWork.articles[5].bylineContext | minor | "Head of Design" is not in Underline's title history |
| S9 | identity.education[1].note, publishedWork.topics | minor | "Lucrative" and "The Singularity" read oddly to sober readers (tone only) |

## Open: meaning questions (Dutch kept as is until answered)

- careerTimeline[7].currentScope[0]: does "fiber network **operating systems**" mean software (*besturingssystemen*) or the operational systems of running a network (*operationele systemen*)?
- speakingTopics[4]: "machine interpretability" as **machine-readability** (current Dutch) or ML **model interpretability**?
- designSystemsExperience.positioning: "accessibility computation" is rendered *berekende toegankelijkheid*; acceptable if it means computed contrast and conformance.

## Verdict

nl agent corpus: fit to ship after the fixes above. The remaining risk sits in the English source (S1, S2).
