# Agent instructions: coty.design

This is the canonical instruction file for any coding agent or contributor; `CLAUDE.md` imports it. It is platform-neutral: the site is moving off Replit, and nothing here depends on Replit.
Legacy context remains in `replit.md` (root and per-app) until the migration completes. Durable notes live in `.agents/memory/`. Architecture decisions are in `docs/adrs/`; for i18n, see `ADR-005-Internationalization.md`.

## Multilingual site: transcreation is part of every content change

The portfolio (`portfolio/`) ships in **English (source), German (`/de`), Swiss German (`/de-ch`, derived automatically from German), French (`/fr`), Dutch (`/nl`), and Spanish (`/es`)**: the UI, the doctrine pages, `llms.txt`, `llms-full.txt`, the agent dossier, and meta/structured data.

**Any change to English copy or content must update every authored language (German, French, Dutch, Spanish) in the same change.**
They are *transcreated*: rewritten for each audience (DACH; France, Romandie, Belgium and Québec; the Netherlands and Flanders; Latin America, US Hispanics and Spain) in a sober register, with US-specific concepts glossed. They are not literal translations. Swiss German is derived; never edit it directly.

The full brief, glossary, typography rules, and workflow are in [`portfolio/content/i18n/TRANSCREATION.md`](portfolio/content/i18n/TRANSCREATION.md). Follow it.

Where the English lives, and where each DE/FR counterpart goes:

- UI and homepage copy: `portfolio/src/lib/i18n/catalogs/{en,de,es,fr,nl}.ts` (one file per language; key parity is tested)
- Agent-document labels (llms*.txt, dossier): `portfolio/server/lib/agent-labels/{en,de,es,fr,nl}.ts`
- Corpus (`portfolio/content/agent-corpus.json`) and doctrine (`portfolio/public/doctrine.jsonld`): hash-pinned overlays in `portfolio/content/i18n/*.{de,es,fr,nl}.json`, maintained with `npm run i18n -- extract|apply` (run in `portfolio/`)
- Typography rules per locale: `portfolio/src/lib/i18n/typography.ts` (enforced by tests)
- Adding a language or regional variant: follow [`portfolio/content/i18n/ADDING-A-LANGUAGE.md`](portfolio/content/i18n/ADDING-A-LANGUAGE.md)

Done means all of these pass in `portfolio/`:

```bash
npm run i18n:check        # 0 missing, 0 stale
npm run validate-corpus   # includes per-locale sync checks
npm run build             # vite build + static prerender of every locale
npm run i18n:w3c          # W3C i18n checker emulation on dist/ (charset, lang, hreflang)
npm test                  # SEO, locale negotiation, and the i18n suite (tests/i18n, needs a build): typography, glyph coverage, hreflang, …
```

CI (`.github/workflows/portfolio-ci.yml`) runs the same gate on every push and PR that touches `portfolio/`.

A stale overlay entry is not shown. The page falls back to English, so a skipped transcreation shows up as English text on `/de` or `/fr`, never as wrong text.

## Semantic QA

Transcreations get two tiers of QA:
- **Mechanical checks** run in `npm test`: false friends, numbers, names, glossary, form of address, untranslated English, sentence case.
- **A judgment review** for meaning, claim strength, clarity, tone, and culture uses blind back-translation. The procedure and rubric are in [`portfolio/content/i18n/QA-REVIEW.md`](portfolio/content/i18n/QA-REVIEW.md); Claude Code runs it with the `transcreation-qa` skill (`.claude/skills/`).

Run the review on changed entries (`npm run i18n -- review <locale> --since <base>`) for any content change. When a finding is really a class of error, add a rule so the mechanical tier catches it next time.

## Hosting: keep it host-agnostic

- `npm run build` writes a complete static site to `portfolio/dist/`: all locales and pages with meta, hreflang, and JSON-LD, plus llms*.txt, the localized doctrine JSON, the sitemap, and `404.html`. It deploys to any static host. Express (`npm start`) is optional and only adds request-time extras.
- New routes or content must work in both modes. Add the page to `scripts/prerender.ts` (it reuses the Express render functions), and keep pure logic in `src/lib/i18n/` so the client, server, and build share it.
- Do not add platform-specific configuration (Replit, Vercel, Netlify, etc.) as the only way something works.

## Fonts

`portfolio/public/fonts/*.woff2` are rebuilt from Adobe's official Source Sans 3 by `npm run fonts:subset` (see the script header for why, and for OFL compliance). Don't swap them for Google Fonts subsets, which lack glyphs the site uses. `tests/i18n/fonts.i18n.test.ts` fails if any locale renders a character that isn't in the shipped fonts.

## Other conventions

- Oxford (serial) comma in **English** copy only; it does not apply to German or French.
- Keep agent-facing evidence employer-neutral (see `.agents/memory/portfolio-dossier-neutrality.md`).
- Doctrine auto-sync is intentionally dormant (see `.agents/memory/doctrine-sync-dormant.md`). After hand-editing `doctrine.jsonld`, refresh the DE/FR overlays.
