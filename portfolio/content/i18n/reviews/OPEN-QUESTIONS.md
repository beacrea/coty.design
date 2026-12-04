# Open questions for PR #86 reconciliation

Questions that only the author can answer, collected from the semantic reviews in this folder. Each one blocks or qualifies a translated claim.

**Resolving an item:**
1. Write the decision in the *Resolution* column.
2. If the English changes, edit `content/agent-corpus.json` (or `public/doctrine.jsonld`), then re-transcreate the affected keys in de, fr, and nl (`npm run i18n:check` lists them as stale). Re-run the review on those keys: `npm run i18n -- review <locale> --since <base>`.
3. If the English stays, record why, and confirm the translations carry the intended reading.
4. Move the row to *Resolved* below.

Until an item is resolved, the translations keep the current English meaning. Where the English is ambiguous, they keep their current reading.

## A. English source issues

All resolved; see *Resolved*.


## B. Meaning questions

The English is ambiguous, and each language had to pick a reading. Answer with the intended meaning; the translations then get aligned.

All resolved; see *Resolved*.

## C. Added by the de and fr agent-corpus reviews

(See `2026-12-04-de-fr-agent-corpus.md`.) The blind readers raised section A items on their own, without seeing the English: A1 (de, nl; fr flagged the same line as boastful), A2 (de, fr, nl), A3 (fr), A4 (fr, nl), A6 (de, fr), A7 (de, fr), A8 (de, fr).

All resolved; see *Resolved*.

## Resolved

| ID | Decision | Date |
|---|---|---|
| A7d | The author's archived 2019 case studies were added as achievements. **Edge Up Sports:** led interface design, features, branding, and marketing for a six-person team, and spoke at IBM World of Watson 2015; "mobile app startup" was corrected to "sports-analytics startup", since the product was a responsive web app. **Neighborly:** the 2018 B2B muni analysis platform (vision and first design system; an in-house firm of three managing more than $150M within a year), and the 2019 open-access broadband demand campaigns (446 signups, 89% of goal; 82 volunteers; pre-orders never opened for lack of funding). Deliberately left out: "returns over the market benchmark" (an investment-performance claim) and "easier and faster" (SORA). | 2026-12-04 |
| A7c | Medical evidence corrected from the author's sources: the "CPAP machine" was **Kona**, a hospital ventilator, designed with RBC Corp in 2011; SORA (later Redivus Health) was a 2016 contract as Principal Designer and sole designer on a six-month MVP (decision trees for sepsis, stroke, and code blue; drug timers; EKG integration; documentation; collaboration). The launched MVP focused on stroke and sepsis. The site no longer says the app was used for code blue. Efficacy claims from the author's 2019 portfolio were deliberately left out. Screenshots supplied for context are not published. | 2026-12-04 |
| E1 | Homepage intro updated (author-confirmed): Director of Innovation, skunkworks scope, and product leadership as past (more than five years). de/fr/nl transcreated and checked blind. | 2026-12-04 |
| E2 | "This model is common in Europe" (`careerTimeline[7].description`) checked against sources: open-access fiber is widespread in Sweden (around 170 municipal city networks, e.g. Stokab), and Austria requires it for publicly funded networks. Not universal, but "common" is defensible. Kept. | 2026-12-04 |
| A7b | Smart home is evidenced: a connected-apartment platform **concept** for a property management company (building and unit access, HVAC, lighting, a marketplace for local internet service, consolidated billing with rent), and many personal IoT projects (lighting, HVAC, locks, soil and temperature sensors, irrigation, registered hyperlocal weather stations, extensive Home Assistant development). Follow-up from the author: he was brought on partly for his design and connected-systems experience, and earlier, at MIS Technologies (AV), he developed control interfaces for integrated hardware (relays, shades, projectors); both added. Added as `expertiseDomains[11]` *Smart Home & IoT*; de/fr/nl transcreated and checked blind ("concept" preserved in every language). With A7a, "smart home + medical devices" in `bridgesVerticals[2]` is now supported. | 2026-12-04 |
| A7a | The author described the medical work: the complete operator interface for a hospital CPAP machine (all states, diagnostics, and readouts, from the hardware engineers' specifications), and, with SORA (later Redivus Health), a point-of-care app for code blue and sepsis support used by doctors, nurses, and paramedics (an expert system for drugs and doses, real-time EKG, designed for cognitive load and accuracy). Added as `expertiseDomains[10]` *Medical Devices & Clinical Decision Support*; de/fr/nl transcreated (code blue glossed as resuscitation; fr PPC (CPAP); nl *medische hulpmiddelen*, the MDR term) and checked blind. | 2026-12-04 |
| A8 | The author held a combined head-of-product and product-design role in Underline's early days and used the titles fluidly. Converged on **Head of Product**, which matches the title history. `articles[5].bylineContext` now says he wrote it as Co-Founder and Head of Product, a role then also covering product design, and keeps the literal byline ("Head of Design") in parentheses. de/fr/nl updated. | 2026-12-04 |
| D1 | **Role change (author, 2026-12-04):** he no longer leads product. He was Head of Product / Co-Founder (Nov 2019–Apr 2025); his title since April 2025 is **Director of Innovation**, a skunkworks role spanning product strategy, AI R&D, product design, and design engineering for new technologies, products, and services the network's architecture enables. The title is retroactive: it replaces "Head of Product Design & Innovation", which no longer appears anywhere. English updated in the bio, title history, current scope ("Leading cross-functional product teams" removed), expertise, production-ownership role, and 5 press notes (2021–2022 coverage now says "Head of Product at the time"). de/fr/nl re-transcreated (12 entries each) and checked blind. The homepage intro is pending the author's wording. | 2026-12-04 |
| B2 | The English "machine interpretability" stays: it means how well machines and AI understand content. In de/fr/nl, *Interpretierbarkeit* / *interprétabilité* / *interpreteerbaarheid* read as explainable AI (XAI), the opposite direction, so the translations now say "machine comprehensibility of content" (`speakingTopics[4]`, `expertiseDomains[7].depth`). Promoted to a false-friend rule. | 2026-12-04 |
| A3 | **English changed:** the bio first said "leading product for the first … network". The author then clarified that he leads the innovation effort: new technologies, products, and services on the network, enabled specifically by how its systems and platform were architected. Now in `canonicalBio`, `expertiseDomains[2].depth`, and a new `careerTimeline[7].currentScope[3]`. Re-transcreated and checked blind. The first de/nl drafts said "*only* possible through" (*erst*, *pas*), stronger than the English; corrected to "enabled by". | 2026-12-04 |
| A4 | **English changed:** "an intelligent community infrastructure platform" (corpus and `agent-labels/en.ts`), and "this model *is* common in Europe … gave Underline a first-mover position". de/fr/nl adjusted for the article and tense. | 2026-12-04 |
| A5 | **English changed:** "nearly four years" (3 keys). de *fast*, fr *près de*, nl *bijna*. | 2026-12-04 |
| A6 | **English changed:** "Founded a design community organization" (singular). de/fr/nl adjusted. | 2026-12-04 |
| A9 | Kept as is (tone only; optional). | 2026-12-04 |
| A1 | The author joined Neighborly in March 2017, after the Cambridge bond deal was completed, and didn't contribute to it. **English changed:** `careerTimeline[6].outcome` now says he joined shortly after the milestone. de/fr/nl re-transcreated, naming the Cambridge issue explicitly. | 2026-12-04 |
| A2 | Leadership began around 2008 (MIS Technologies, The Bobblehead LLC; both in the timeline from 2007/2008), which supports "two decades" as a round figure. The review's 11–13 years was wrong: it ignored the 2007–2011 roles. **English kept.** fr "20 ans" → « deux décennies » and nl "Twintig jaar" → "Twee decennia", so the translations aren't more exact than the English. | 2026-12-04 |
| B1 | "Operating systems" means the core software platforms that applications run on. The translations (*Betriebssysteme*, *systèmes d’exploitation*, *besturingssystemen*) were already correct; no change. | 2026-12-04 |
| B3 | "Accessibility computation" means algorithms that assess visual contrast and similar properties using colour spaces and visual analysis. Rendered as accessibility *checked by algorithms* (*algorithmisch geprüfte Barrierefreiheit*, *accessibilité vérifiée par algorithme*, *algoritmisch getoetste toegankelijkheid*). The positioning entries add a contrast gloss. A bare "algorithmic accessibility" read as "accessibility of algorithms" to fr/nl blind readers. Glossary term added. | 2026-12-04 |
| C1 | "Context engineering" is an AI term of art. fr `speakingTopics[4]` is glossed « (conception du contexte fourni aux modèles d’IA) ». de/nl readers didn't flag it. | 2026-12-04 |
| C2 | The self-applied "pioneer" was toned down in the translations only (the English stays for its US audience): "introduces emerging technology early into his field" (`simultaneousModes[4]`), "seeks out new ground" (`rareCombination[4]`), "works at the intersection" (`bridgesVerticals[2]`). | 2026-12-04 |
| C3 | "Constitution" is the AI-governance term (Constitutional AI). It follows the tech press: de *Verfassung* (heise, computerwoche), fr *constitution* glossed as *charte de principes* (Le Monde Informatique), nl *constitutie* (Techzine; *grondwet* reads as the national constitution). The AI sense is glossed in the corpus; the doctrine's Thoughtworks entries were aligned. Glossary term added. | 2026-12-04 |
