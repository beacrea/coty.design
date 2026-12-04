# Agent instructions: coty.design

Read before changing copy or content. Project context lives in `replit.md` (root and per-app) and `.agents/memory/`.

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
npm run build
npm run test:doctrine-seo
```

A stale overlay entry is not shown. The page falls back to English, so a skipped transcreation shows up as English text on `/de` or `/fr`, never as wrong text.

## Other conventions

- Oxford (serial) comma in **English** copy only; it does not apply to German or French.
- Keep agent-facing evidence employer-neutral (see `.agents/memory/portfolio-dossier-neutrality.md`).
- Doctrine auto-sync is intentionally dormant (see `.agents/memory/doctrine-sync-dormant.md`). After hand-editing `doctrine.jsonld`, refresh the DE/FR overlays.
