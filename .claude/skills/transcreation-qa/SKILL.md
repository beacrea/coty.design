---
name: transcreation-qa
description: Semantic QA for the portfolio's transcreated content (de, es, fr, nl, derived de-CH). Use after any change to English copy or content, after a transcreation pass, before adding a language, or when asked to check whether translations read as intended (meaning drift, claim strength, clarity, tone, idioms, cultural or symbol issues). Runs the mechanical gate, then a blind back-translation review per portfolio/content/i18n/QA-REVIEW.md, and fixes findings through the overlays.
---

# Transcreation QA

Canonical procedure and rubric: `portfolio/content/i18n/QA-REVIEW.md`. Read it first. This skill is the Claude Code runner for it.

## 1. Gate (mechanical tier)

In `portfolio/`:

```bash
npm run i18n:check && npm run build && npm test
```

Fix failures before the semantic review. Mechanical failures name the rule; most fixes go into `content/i18n/*.{de,es,fr,nl}.json` (the `t` values).

## 2. Packet

Per authored locale (de, es, fr, nl; never de-CH, which is derived):

```bash
npm run i18n -- review <locale> --since <base-ref> /tmp/review-<locale>.md   # changed entries
npm run i18n -- review <locale> /tmp/review-<locale>.md                      # full review
```

Use the branch's merge base as `<base-ref>` (for example `origin/main`). For a quarterly review, sample about 50 entries, weighted to doctrine titles, statements, rationales, and the homepage catalog (`src/lib/i18n/catalogs/<locale>.ts`). The homepage catalog isn't in the packet; review it directly.

## 3. Blind back-translation (keep this blind)

Spawn **one subagent per locale**. Give it only the translations: key plus translated text, with the English removed from the packet. Ask it to back-translate each entry into plain English, literally enough that drift shows. It must not read the English sources, the overlays' English, or this repository's English content. Being blind is the whole point.

## 4. Compare and classify

For each entry, compare the English source, the blind back-translation, and the translation, using the rubric codes M1–M3, C1–C2, T1, S1, K1, L1, and U1 in QA-REVIEW.md, plus the per-language watchlist. Assign a severity (blocker / major / minor). Don't flag legitimate transcreation: restructured sentences, glosses that add no claim, and toned-down hype are intended.

Report a findings table in the format QA-REVIEW.md specifies, then a one-line verdict per locale.

## 5. Fix

- Apply blocker and major fixes by editing the `t` values in `portfolio/content/i18n/<kind>.<locale>.json`, or the catalog files for UI strings. Keep the `h` hashes unchanged.
- Never edit the English to fit a translation. If the English itself is unclear, report it to the user as a separate change.
- If an error class recurs, promote it to the mechanical tier: `scripts/i18n-qa-rules.ts` (false friends), `content/i18n/glossary.json`, or `src/lib/i18n/typography.ts`.
- Re-run the gate. Accepted mechanical exceptions go in `content/i18n/qa-exceptions.json`, each with a reason.

Ask the user before changing anything that alters a factual claim, or when the right meaning is ambiguous.
