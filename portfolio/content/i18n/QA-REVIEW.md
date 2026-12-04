# Semantic QA review for transcreated content

Tests catch what a rule can describe. This review catches what needs judgment: whether each language still *says the same thing*, as clearly and appropriately, for its readers.

## Two tiers

| Tier | What | Where | Blocks merge? |
|---|---|---|---|
| **Mechanical** | False friends (billion ≠ *Billion*), dropped numbers or names, glossary drift, wrong form of address, unmarked English, untranslated strings, title case, typography, glyph coverage | `tests/i18n/*.test.ts`; rules in `scripts/i18n-qa-rules.ts`, `content/i18n/glossary.json`, `src/lib/i18n/typography.ts` | Yes (CI) |
| **Judgment** | Meaning drift, claim strength, clarity, tone, idiom, cultural connotation, symbols, layout fit | This procedure. Claude Code runs it with the `transcreation-qa` skill. | Findings marked *blocker* do |

When a judgment finding is really a *class* of error, promote it to the mechanical tier:
- add a false friend to `scripts/i18n-qa-rules.ts`,
- add a term to `glossary.json`,
- or add a pattern to `typography.ts`.

Every promotion makes the next review cheaper.

## When

- **Every content change:** review the entries that changed, `npm run i18n -- review <locale> --since origin/main review.md`.
- **New language:** the full packet (`npm run i18n -- review <locale> review.md`) before launch.
- **Quarterly:** a sample of about 50 entries per language, weighted to doctrine statements, rationales, and the homepage.

## Procedure

1. **The gate is green:** `npm run i18n:check && npm run build && npm test`. Don't review text that fails mechanical checks.
2. **Generate the packet** with the commands above. Each entry shows the translation, with the English collapsed underneath.
3. **Blind back-translation.** A reviewer who has **not** seen the English back-translates each translation into English.
   For an LLM, use a separate agent that is given only the translations.
   This is the core of the method: it shows what a reader of that language actually understands, not what the translator intended.
4. **Compare** the English source with the back-translation and the translation, using the rubric below.
5. **Record findings** in the format below, with a severity and a proposed fix.
6. **Fix through the overlay** (`npm run i18n -- extract/apply`, or edit `t` in `content/i18n/*.json`). Re-run the gate.
   Never change the English to make a translation fit. If the *English* is unclear, that's a separate change, and it re-triggers transcreation for every language.
7. **Promote** recurring error classes to the mechanical tier (see above).

## Rubric

| Code | Check | Typical failure |
|---|---|---|
| **M1 Meaning** | Same facts, scope, actors, and time | "first privately funded open-access network *in the US*" loses "in the US"; a gloss quietly adds a claim |
| **M2 Claim strength** | Hedges and certainty survive exactly | *suggests* → *beweist*; *may* → *will*; "Tier B" evidence described as conclusive; status names drift (*Supported* ≠ *Proven*); **a trend stated as a settled fact**: "shifts toward" or "increasingly" rendered as "follows" or "goes to". This was found in DE and FR claim titles in the 2026-12 review. |
| **M3 Omission / addition** | Nothing dropped, nothing invented | A clause disappears in a split sentence; an example gets added |
| **C1 Clarity** | A first-time reader understands it on one read | Ambiguous pronouns after restructuring; German noun-heavy style (*Nominalstil*) chains; sentences over ~30 words; double negatives |
| **C2 Register and tone** | Fits the audience brief | Hype survives ("visionary"); form of address mixes (*Sie/du*, *vous/tu*, *je/u*); too many or too few English loanwords |
| **T1 Terminology** | Consistent with the glossary and across files | The same concept named two ways; an ambiguous false friend used wrongly (*realisieren*, *contrôler*); **drift between translation batches** (nl *zeggenschap* vs. *gezag* for "authority", 2026-12). Put the shared key terms in `glossary.json` *before* content is split across translators or agents. |
| **S1 Symbols and conventions** | Means the same thing to these readers | Ambiguous numeric dates (04/12); `$` without context; miles or °F; `&` in French running prose; English Title Case in French or Dutch headings; ✓/✗ or emoji with culture-specific weight; arrows that imply reading direction |
| **K1 Culture** | Nothing reads unintended | Unexplained US institutions (SEC, NBER, municipal bonds, Fortune 500); sports or business idioms taken literally ("home run", "move the needle"); self-praise that reads as boasting in DACH or the Netherlands; political or religious connotations; humor or irony that doesn't travel; gendered phrasing against the locale's convention |
| **L1 Legal / reputation** | Claims about people, companies, and "first/only" remain defensible | Superlatives strengthened; a quote paraphrased as if verbatim; an English quote not marked `[…]{lang=en}` |
| **U1 Layout** | Fits the UI | German or Dutch expansion (+20–35%) breaking buttons and badges; awkward hyphenation; a widow on a heading. Check `/xx` at 375px. |

Severity:
- **blocker:** changes meaning, claims, or legal exposure.
- **major:** misleads, confuses, or visibly hurts credibility.
- **minor:** a style improvement.

## Per-language watchlist

- **de / de-CH**
  - *Nominalstil* chains.
  - *Sie* consistency.
  - *Billion* = 10¹².
  - *eventuell* = possibly.
  - *aktuell* = current.
  - *konsequent* = consistent.
  - Compound length in the UI.
  - de-CH is derived, so review `de`; for de-CH, check only names that must keep ß (`SWISS_SS_EXCEPTIONS`).
- **fr**
  - Anglicism density.
  - *évidence* = obviousness (but *mettre en évidence* = to highlight, which is fine).
  - *actuellement* = currently.
  - *billion* = 10¹².
  - No `&` in running prose.
  - Sentence-case headings.
  - Neutral for France, Romandie, and Belgium (no *septante* or *soixante-dix*: use digits).
- **nl**
  - *eventueel* = possibly.
  - *actueel* = current.
  - *biljoen* = 10¹².
  - *je*, not *u*.
  - Lowercase month names.
  - Sentence-case headings.
  - Directness without curtness.
  - Don't over-translate the English tech terms Amsterdam teams actually use.
- **es**
  - *billón* = 10¹² (billion = *mil millones*).
  - *actualmente* = currently; *eventualmente* = possibly; *realizar* = carry out, not understand.
  - *usted* or impersonal; never *tú*, *vosotros*, *vos*.
  - One regional form per concept, Latin American where they split (*costo*, not *coste*), and one term per concept across batches (*nivel inicial*).
  - Every ? and ! has its opener ¿ ¡; asides are *—así—*.
  - A capitalized logical *O* mid-sentence is an English convention: use *o bien*.
  - Lowercase month names; sentence-case headings.

## Findings format

```
| # | Locale | Key | Code | Severity | Back-translation (blind) | Issue | Proposed fix |
```

**Native readers.** For a human read of naturalness (not meaning), use `npm run i18n:native -- <locale> <out.md>`. It gives a fixed selection of about 60 passages: translation first, English in an appendix, questions, and a feedback table. Record findings as an addendum to the locale's review.

Keep the record with the PR or change description, or in `content/i18n/reviews/YYYY-MM-DD-<scope>.md`. See `reviews/2026-12-04-core-doctrine.md` for an example.
If a finding is accepted as-is, add it to `content/i18n/qa-exceptions.json` with the reason (mechanical checks only).
