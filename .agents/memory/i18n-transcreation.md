---
name: Transcreation stays in sync
description: Every English content change on the portfolio must ship with matching German and French transcreations.
---

The portfolio is served in English, German (`/de`), and French (`/fr`), including llms.txt, llms-full.txt, the dossier, and the doctrine.

**Rule:** any change to English copy or content (`messages.ts`, `agent-labels.ts`, `agent-corpus.json`, `doctrine.jsonld`) must update DE and FR in the same change. Those versions are transcreations, not literal translations. The audience is Switzerland first, then Germany, Austria, and Central Europe, in a sober register with US concepts glossed.

**Why:** the owner explicitly asked that all future changes keep the languages in sync. Overlays are hash-pinned to the English text, so a skipped update silently shows English on `/de` and `/fr`.

**How to apply:** follow `portfolio/content/i18n/TRANSCREATION.md`, use `npm run i18n -- extract|apply`, and finish with `npm run i18n:check` and `npm run validate-corpus` both green.
