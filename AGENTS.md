# Agent instructions: coty.design

This is the canonical instruction file for any coding agent or contributor; `CLAUDE.md` imports it. It is platform-neutral: the site is moving off Replit, and nothing here depends on Replit.
Legacy context remains in `replit.md` (root and per-app) until the migration completes. Durable notes live in `.agents/memory/`. Architecture decisions are in `docs/adrs/`; for i18n, see `ADR-005-Internationalization.md`.

## Multilingual site: transcreation is part of every content change

The portfolio (`portfolio/`) ships in **English (source), German (`/de`), and French (`/fr`)**: the UI, the doctrine pages, `llms.txt`, `llms-full.txt`, the agent dossier, and meta/structured data.

**Any change to English copy or content must update German and French in the same change.**
German and French are *transcreated*: rewritten for Swiss, German, Austrian, and Central European readers in a sober register, with US-specific concepts glossed. They are not literal translations.

The full brief, glossary, typography rules, and workflow are in [`portfolio/content/i18n/TRANSCREATION.md`](portfolio/content/i18n/TRANSCREATION.md). Follow it.

Where the English lives, and where each DE/FR counterpart goes:

- UI and homepage copy: `portfolio/src/lib/i18n/messages.ts` (`en` → `de`, `fr`; typed, so a missing key breaks the build)
- Agent-document labels (llms*.txt, dossier): `portfolio/server/lib/agent-labels.ts`
- Corpus (`portfolio/content/agent-corpus.json`) and doctrine (`portfolio/public/doctrine.jsonld`): hash-pinned overlays in `portfolio/content/i18n/*.{de,fr}.json`, maintained with `npm run i18n -- extract|apply` (run in `portfolio/`)

Done means all of these pass in `portfolio/`:

```bash
npm run i18n:check        # 0 missing, 0 stale
npm run validate-corpus   # includes per-locale sync checks
npm run build             # vite build + static prerender of every locale
npm test                  # SEO, locale negotiation, and the i18n suite (tests/i18n, needs a build)
```

CI (`.github/workflows/portfolio-ci.yml`) runs the same gate on every push and PR that touches `portfolio/`.

A stale overlay entry is not shown. The page falls back to English, so a skipped transcreation shows up as English text on `/de` or `/fr`, never as wrong text.

## Hosting: keep it host-agnostic

- `npm run build` writes a complete static site to `portfolio/dist/`: all locales and pages with meta, hreflang, and JSON-LD, plus llms*.txt, the localized doctrine JSON, the sitemap, and `404.html`. It deploys to any static host. Express (`npm start`) is optional and only adds request-time extras.
- New routes or content must work in both modes. Add the page to `scripts/prerender.ts` (it reuses the Express render functions), and keep pure logic in `src/lib/i18n/` so the client, server, and build share it.
- Do not add platform-specific configuration (Replit, Vercel, Netlify, etc.) as the only way something works.

## Other conventions

- Oxford (serial) comma in **English** copy only; it does not apply to German or French.
- Keep agent-facing evidence employer-neutral (see `.agents/memory/portfolio-dossier-neutrality.md`).
- Doctrine auto-sync is intentionally dormant (see `.agents/memory/doctrine-sync-dormant.md`). After hand-editing `doctrine.jsonld`, refresh the DE/FR overlays.
