# Semantic review: German and French agent corpus (de, fr), 2026-12-04

**Scope:** all 255 entries of `agent-corpus.de.json` and `agent-corpus.fr.json` (llms.txt, llms-full.txt, agent dossier). de-CH is derived from de and inherits the fixes.
**Method:** `content/i18n/QA-REVIEW.md`. For each language, one agent back-translated the text blind, seeing only the translations; a second compared English, translation, and back-translation for all 255 keys. The comparison was seeded with the error classes from the Dutch review (`2026-12-04-nl-agent-corpus.md`). The lead reviewer verified every finding.
**Gate before:** 985/985 tests. **Gate after:** 986/986 tests.

## German: 11 findings, 10 entries fixed

| # | Key | Code | Severity | Back-translation (blind) | Issue | Fix applied |
|---|---|---|---|---|---|---|
| 1 | expertiseDomains[9].evidence | M1 / L1, K1 | major | "Founder of Functional Kansas City, AIGA KC, Rotary Club of Manhattan [New York?]" | The fronted *Gründer von* covers the whole list, and Manhattan reads as New York | „Functional Kansas City (Gründer), AIGA KC, Rotary Club of Manhattan (Kansas, USA)“ (the nl gloss was added too) |
| 2 | careerTimeline[6].milestone | M2 | major | "**accompanied** as underwriter … in tranches" | "Underwrote" was weakened | „übernahm … die Emission“, „Stückelung“ |
| 3 | expertiseDomains[8].depth | M2 | major | "throughout the **entire** USA" | Scope overstated | „in verschiedenen Regionen der USA“ |
| 4 | evidenceArtifacts[3].summary | C1 | major | "spread in breadth and at the top [?]" | Field vs. frontier adoption was opaque | „Verbreitung im gesamten Feld … bei den am weitesten fortgeschrittenen Systemen“ |
| 5 | careerTimeline[6].outcome | M2 | minor | "**proves** substantial experience" | "Represent credentials" became proof. The agent's proposed *Referenzen* was rejected: like nl *referenties*, it reads as people vouching for him. | „spricht für“ |
| 6 | narrativeThroughLine.evidence[0] | M1 | minor | "made … **more affordable**" | "Lowered barriers" was narrowed to price | „senkte die Hürden zu …“ |
| 7 | evidenceArtifacts[0].summary | M1 | minor | "**continuous** responsibility" | "End-to-end" (the whole chain) read as a duration | „End-to-End-Verantwortung“ |
| 8 | expertiseDomains[4].depth | T1 | minor | "from start to finish" | "End-to-end" rendered a third way | „End-to-End-Infrastruktur“ |
| 9 | operatingPhilosophy[1] | C1 | minor | "exchange points [UNCLEAR]" | *Austauschpunkte* isn't an established term | „an welchen Stellen sich Werte austauschen lassen“ |
| 10 | capabilities[5].summary | C1 | minor | "documentation that explains first [before what?]" | Cryptic | „bei der das Erklären an erster Stelle steht“ |

## French: 18 findings, 17 fixed

| # | Key(s) | Code | Severity | Issue | Fix applied |
|---|---|---|---|---|---|
| 1 | operatingPhilosophy[1], capabilities[0].summary, capabilities[1].evidence, capabilities[4].summary, productionOwnership.architecture[0], accessibility[0], evidenceArtifacts[1].summary | T1 | major (6), minor (1) | *Schéma* for colour scheme reads as diagram, and it collides with *schémas* = data schemas; "bi-schéma" was opaque | « mode de couleurs (clair ou sombre) » |
| 2 | careerTimeline[4].aiRelevance | M2 | major | "Feel continuous" was stated as fact | « fait apparaître … comme le prolongement » |
| 3 | operatingPhilosophy[0] | C1 | major | « pour que auteurs » is ungrammatical | « pour que les auteurs, les … » |
| 4 | evidenceArtifacts[1].kind | M1 | major | "Clean-slate" became "complete" | « repartant de zéro » |
| 5 | canonicalBio | M1 | minor | The present tense made the 2015 Watson work read as ongoing | « a développé » |
| 6 | capabilities[2].evidence | M1 | minor | « malgré » added a "despite" | « lors de » |
| 7 | operatingPhilosophy[3] | M2 | minor | A principle was stated as fact | Infinitive, like the other principles |
| 8 | careerTimeline[6].phase | C1 | minor | « à l’échelle du capital-risque » is unclear | « à l’échelle d’une startup financée par le capital-risque » |
| 9 | capabilities[3].name | C1 | minor | « Du Figma » | « De Figma » |
| 10 | articles[4].note | C1 | minor | "vs." became "or" | « la différence entre … et … » |
| 11 | pressCoverage[3].note | K1 | minor | Rotten Tomatoes is unknown to many readers | Glossed as a site that aggregates film reviews |
| — | speakingTopics[4] | K1 | minor | "Context engineering" is unglossed | **Not applied:** the proposed gloss would settle open question B2. Deferred to `OPEN-QUESTIONS.md`. |

Clean in French: civic, the scope of "founder", underwriting (*prise ferme*), end-to-end (*de bout en bout*), external authorship, and the co-founding motive. False friends: none (only valid uses of *contrôle*).

## Promoted to the mechanical tier

- `scripts/i18n-qa-rules.ts`: `scheme` → fr *schéma* is an error.
- (From the nl review, now verified for de and fr: the `civic tech` glossary term and the `pijpline` rule.)

## Verdict

- de (and de-CH): fit to ship.
- fr: fit to ship; one deferred item (B2).

Shared risk in all three languages: the English source (`OPEN-QUESTIONS.md`, section A).

## Addendum: reconciliation with author answers (same day)

The author answered A1, A2, B1, B3, C1, C2, and C3 (see `OPEN-QUESTIONS.md` › Resolved). One English change (`careerTimeline[6].outcome`) and 25 translation changes followed. The changed entries were back-translated blind (28 entries across de/fr/nl). Findings acted on:
- nl *grondwetten* read as national constitutions → *constituties*, as Dutch tech press uses it.
- An unglossed *algorithmische Barrierefreiheit* / *accessibilité algorithmique* / *algoritmische toegankelijkheid* read as "accessibility of algorithms" → "checked by algorithms".
- "This milestone" in the outcome pointed outside the entry → it now names the Cambridge issue.
- nl *publieke financiering* (government funding) was removed from the outcome.

Two glossary terms were promoted to the mechanical tier: *constitution* and *computed accessibility*. The constitution rule immediately caught 3 doctrine and corpus entries that rendered it differently (de „Constitutions“, nl *constituties*/*governancegrondwet*), which are now aligned.
Gate: 992/992.

Not acted on (pre-existing, minor, outside the changed scope): "agents" read as police officers or civil servants without context (nl/fr); de *Beitragsverträge*; unexplained "SDD" and "DTCG" in single entries; fr *domaines inédits*. Candidates for the next quarterly sample.

## Addendum 2: A3–A6 and B2 (same day)

**English changed** (A3–A6; see `OPEN-QUESTIONS.md`): the bio now says he leads product (not the network); Underline is "an" intelligent platform; "is common in Europe"; "nearly four years"; one design organization founded. `agent-labels/en.ts` was changed to match. de/fr/nl re-transcreated (23 entries).

**Blind back-translation of the 23 changed entries.** Findings acted on:
- **B2 (major, all three locales):** *Interpretierbarkeit* / *interprétabilité* / *interpreteerbaarheid* read as explainable AI, the opposite of the intended "machines understand content". Reworded, and promoted to a false-friend rule.
- **Unclear wording, fr:**
  - *registres de décisions* → *décisions d’architecture consignées*.
  - *changements cassants* → *changements incompatibles*.
  - *agents* → *agents IA*.
  - *association consacrée au design* → *association pour la communauté du design*.
- **Unclear wording, de:** *für Agents lesbaren Betrieb* → *für KI-Agenten lesbare Betriebsabläufe*.

Noted, not changed (pre-existing; candidates for the quarterly sample):
- de *kommunale Infrastruktur* leans municipal.
- fr *infrastructures communautaires* can evoke communautarisme.
- "Production-history layer" is opaque in all three languages.
- fr *dès 2015* adds emphasis.
- *système de production* can read as manufacturing.

Gate: 992/992.

## Addendum 3: innovation scope (A3 clarified)

English: the bio, `expertiseDomains[2].depth`, and a new `currentScope[3]` now say he leads innovation on new technologies, products, and services that the network's architecture enables. The 9 changed entries were back-translated blind. Fixed:
- de *erst* / nl *pas* ("only possible") overstated "made possible by" (M2).
- Two colons in one sentence (all three bios).
- An ambiguous "its architecture" (de/nl depth).

Gate: 995/995.
