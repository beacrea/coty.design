---
title: "Internationalization: German and French transcreation"
version: "1.1.0"
status: "Accepted"
date: "2026-12-04"
authors:
  - "Coty Beasley"
supersedes: null
---

# ADR-005: Internationalization (DE/FR transcreation)

## Context

The portfolio targets Swiss, German, Austrian, and broader Central European audiences in addition to English readers. Agent-facing content (llms.txt, llms-full.txt, dossier) must be localized too, not just the UI. The site is planned to move off Replit, so nothing may depend on Replit-specific runtime, configuration, or agent context.

## Decisions

1. **Path-prefixed locales.** English at `/`, German at `/de`, French at `/fr`.
   Every variant has its own crawlable, cacheable URL, which hreflang requires.
   Cookie-only or header-only negotiation would hide variants from search engines.
2. **Transcreation, not translation.**
   DE/FR copy is rewritten for European readers (sober register, US concepts glossed); see `portfolio/content/i18n/TRANSCREATION.md`.
3. **Three content stores, one source of truth.**
   - UI copy lives in a typed catalog (`src/lib/i18n/messages.ts`): `Messages = typeof en`, so a missing key is a build error.
   - Long-form JSON (corpus, doctrine) stays English-canonical. DE/FR are sparse overlays keyed by stable JSON paths and pinned to a hash of the English text.
     When the English changes, the overlay entry is ignored (English fallback) rather than serving a translation of text that no longer exists.
     `i18n:check` and `validate-corpus` fail on drift.
   - Doctrine enum fields (`status`, `tier`, `role`) are never translated in data; the UI translates their labels.
4. **The language cue is advisory, and explicit choice wins.**
   An unprefixed English page redirects to DE/FR when the visitor's language preference asks for it, through the single rule `preferenceRedirect` (`src/lib/i18n/locales.ts`).
   It runs both server-side (Express, `Accept-Language`, 302 with `Vary`) and client-side (`navigator.languages`) so it works on any host.
   The footer-switcher cookie outranks the header, and prefixed URLs are never redirected.
   Bots are never redirected; AI agents get dossier content negotiation instead.
5. **Host-agnostic output.** `npm run build` = `vite build` + `scripts/prerender.ts`, which writes every localized page (with meta, hreflang, JSON-LD, and pre-hydration content), every llms*.txt, the localized doctrine JSON, the sitemap, and `404.html` into `dist/`, using the same functions as the Express routes.
   `dist/` deploys as-is to any static host. Express becomes optional; it only adds request-time extras (server redirect, UA-based agent dossier, response headers).
6. **Enforcement is in the repository, not the platform.**
   - `AGENTS.md` is the canonical agent instruction file (read by most coding agents; `CLAUDE.md` imports it).
   - `.github/workflows/portfolio-ci.yml` gates every change on sync, build, and tests.
   - `replit.md` only points to these and can be deleted at migration.

7. **i18n test suite modeled on W3C practice.**
   `portfolio/tests/i18n/` follows the W3C i18n test-writing guidance (https://github.com/w3c/i18n-tests/wiki/Creating-tests-for-the-i18n-test-suite), adapted from browser conformance to site conformance.
   Each test makes one assertion, and its title states the pass condition. A control test marks results invalid when there is no build. Tests use the real shipped text.
   - **Built pages** (`site.i18n.test.ts`) are checked for each locale, along the W3C Internationalization Checker categories:
     - character encoding;
     - `lang` correctness and BCP 47 form;
     - `og:locale`;
     - canonical URL;
     - hreflang completeness, self-reference, reciprocity, and x-default;
     - leaks of English UI text;
     - internal links staying in the page's locale;
     - sitemap clusters, the 404 page, and agent-document cross-links.
   - **Catalogs and overlays** (`catalog.i18n.test.ts`) are checked for:
     - key parity;
     - CLDR plural forms via `Intl.PluralRules` (French singular at 0);
     - locale date formats;
     - French and German typography;
     - fact preservation: URLs, markdown links, years, and markdown markers must survive transcreation.
   - Direction (bidi) is out of scope while every locale is LTR; add tests before adding an RTL locale.
   - `npm run i18n:w3c` (`scripts/w3c-i18n-check.mjs`, in CI after the build) emulates the checker's per-page tests on `dist/`: charset within the first 1024 bytes, no BOM, well-formed `lang`, hreflang self-reference, `x-default`, reciprocity and target-language agreement, canonical.
   - After deploying, also run the public URLs through the W3C Internationalization Checker (https://validator.w3.org/i18n-checker/) for what depends on the host: the `Content-Type` charset and `Content-Language` headers.
     Done on 2026-12-04 for the Replit deploy: all six locale homepages report no issues (`portfolio/content/i18n/reviews/2026-12-04-live-deploy.md`). Repeat it after moving to a new host.

8. **Regional variants are derived, not translated (v1.1).**
   `de-CH` (`/de-ch`) is built from `de` by rule-based transforms (`src/lib/i18n/regional.ts`): ß → ss, „…“ → «…», ‚…‘ → ‹…›, 4.867 → 4’867.
   The region cue is the region subtag of `Accept-Language` / `navigator.languages`; `gsw` maps to `de-CH`. IP geolocation is never used.
   Austrian and Belgian/Swiss French differences are too small for separate URLs.
9. **Region-aware display formatting (v1.1).**
   Dates on screen use the reader's regional locale when it matches the page language (`de-AT` → "Jänner", `en-GB` → "23 June 2026").
   This is display chrome, not indexed text, so it may differ per visitor without its own URL.
10. **Dutch (`/nl`) for Amsterdam (v1.1).**
    Dutch is fully transcreated: direct, understated register; the reader addressed as *je*.
11. **Adding languages is a standard procedure (v1.1).**
    - One catalog file per language.
    - Typography as data (`typography.ts`) enforced by a generic suite.
    - Authored and derived locales are distinguished in the registry.
    - Step-by-step guide: `portfolio/content/i18n/ADDING-A-LANGUAGE.md`.
12. **Self-built font subsets (v1.1).**
    Google Fonts' Source Sans 3 subsets lack U+2011 (non-breaking hyphen), U+202F (French narrow no-break space), and ← →, so those characters rendered in a fallback system font in every locale.
    Subsets are now built from Adobe's 3.052 release (`scripts/subset-fonts.sh`) at the same size, renamed internally per the OFL Reserved Font Name clause.
    A glyph-coverage test guards every locale.
13. **Spanish (`/es`), one neutral locale (v1.2).**
    Neutral international Spanish for Latin America and US Hispanics that reads naturally in Spain; every `es-*` browser negotiates to it, and `og:locale` is `es_LA`.
    The reader is addressed as *usted*. Where neutral Spanish splits, the Latin American form wins everywhere (*costo*, *portafolio*).
    Typography: “…”, an em dash attached to the aside (*—así—*, a new `parentheticalDash: 'attached'` style), mandatory ¿ ¡, and RAE/ASALE numbers (26.08; 4 867 with a no-break space; 26 %).
    No derived `es-ES`: revisit only if Spanish readers flag vocabulary that neutral choices can't solve.
14. **French stays one locale for Québec too (v1.2).**
    `/fr` avoids France-only anglicisms and vocabulary instead of adding `fr-CA` (see `reviews/2026-12-04-fr-CA-assessment.md`).

## Consequences

- Every English content change costs a DE/FR transcreation pass. That's intended: CI blocks drift, and English fallback limits the damage if a change slips through.
- Static hosts serve `/de/` (trailing slash) from `de/index.html`. Canonical URLs are slash-less, so configure the host to serve `/de` without redirecting (e.g. pretty URLs / trailing-slash "never"), or accept the 308. The canonical and hreflang tags already point at the slash-less URL.
- Without Express, AI crawlers hitting `/` get the SPA HTML rather than the dossier. They still find llms.txt via `<link rel="describedby">`, the sitemap, and hreflang.
  Reintroduce UA-based serving with an edge function if needed.

## Migration checklist (off Replit)

The current Replit deploy (Express) is verified in `portfolio/content/i18n/reviews/2026-12-04-live-deploy.md`. Use that record as the acceptance list for the new host: the same URLs, status codes, headers, and redirects.

- [ ] Deploy `portfolio/dist` (static) or run `npm start` (Express) on the new host.
- [ ] Configure trailing-slash behavior for `/de`, `/fr` (see Consequences).
- [ ] Optional: host headers for `*.txt` (`Content-Type: text/markdown; charset=utf-8`) and `Vary: Accept-Language, Cookie` on HTML.
- [ ] Optional: an edge function that applies `preferenceRedirect` and UA-based dossier serving.
- [ ] Delete `replit.md` files once nothing reads them; `AGENTS.md` already carries everything.
