# Coty.Design Monorepo

## Overview

This is the monorepo for Coty Beasley's personal web presence, containing multiple projects:

- **`/portfolio`** — Portfolio site (Svelte + Vite), live at coty.design
- **`/ask`** — AI-powered Q&A chatbot (React + Express), live at ask.coty.design
- **`/blog`** — Static blog (Harp.js), live at coty.blog
- **`/labs`** — Experimental sandbox

## Replit Project Context

**This is a shared monorepo.** Two Replit projects point to this repository:

| Replit Project | Directory | Workflow | Port |
|----------------|-----------|----------|------|
| Main Site | `/portfolio` | `cd portfolio && PORT=5000 npm run dev` | 5000 |
| Ask Chatbot | `/ask` | `cd ask && npm run dev` | 5000 |

Each app has its own subdirectory-specific documentation:
- See `portfolio/replit.md` for portfolio-specific context
- See `ask/replit.md` for chatbot-specific context

The `.replit` file is gitignored since each Replit project has its own configuration.

## Documentation Structure

```
docs/
├── adrs/               # Architecture Decision Records (technical)
│   ├── ADR-001-Monorepo-Structure.md
│   ├── ADR-002-Port-Allocation.md
│   └── ADR-003-Replit-Config-Strategy.md
├── eras/               # Design Era Records (philosophy & strategy)
│   ├── README.md
│   ├── DER-000-template.md
│   └── DER-005-convergence.md
├── systems/            # Technical system documentation
│   └── portfolio-generative-background.md
└── BACKLOG.md          # Future enhancements and ideas
```

### ADRs vs DERs

- **ADRs (Architecture Decision Records)** — Technical implementation decisions
- **DERs (Design Era Records)** — Design philosophy, strategy, and evolution across major versions

## Internationalization (DE/FR)

The portfolio is served in English (root), German (`/de`), and French (`/fr`), covering the UI, doctrine, llms.txt, llms-full.txt, dossier, meta tags, hreflang, and sitemap.
**Every English content change must ship with German and French transcreations in the same change.**
See `AGENTS.md` and `portfolio/content/i18n/TRANSCREATION.md`.
Check with `cd portfolio && npm run i18n:check && npm run validate-corpus`.
Language cue: humans on an English page URL are redirected to `/de` or `/fr` when their language preference asks for it. The server does it with a 302 (`server/middleware/locale-negotiation.ts`, using `Accept-Language`), and the client does it at render time (`src/lib/i18n/client-redirect.ts`, using `navigator.languages`) for CDN-cached or static HTML and bfcache restores. Both call the single rule `preferenceRedirect` in `src/lib/i18n/locales.ts`. The `lang` cookie set by the footer switcher overrides the header, prefixed URLs are never redirected, and bots are never redirected (AI agents instead get the dossier at `/` in their `Accept-Language`).

## User Preferences

- Simple language in explanations
- Functional programming patterns preferred
- Iterative development approach
- Ask before making major architectural changes
- Detailed explanations welcomed
- Use Oxford (serial) commas in all English copy and written content (not in German/French transcreations)

## Current Version

**Portfolio:** v5.0 "Convergence" — See [DER-005](docs/eras/DER-005-convergence.md) for design philosophy

Key characteristics:
- Dynamic version display fetched from GitHub Releases API at runtime (`src/lib/github-version.ts`), with local `package.json` version as fallback
- OKLCH color space for perceptual uniformity
- DTCG v2025.10 compliant design tokens
- WCAG AA accessibility compliance
- AI agent detection with enhanced structured data
- Generative background with evolving geometric organisms
- Deferred canvas initialization via requestIdleCallback for improved mobile TTI
- Decorative elements (canvas, SVG icons) hidden from assistive technology via aria-hidden
- Screen reader announcements for external links opening in new tabs (.sr-only utility)
- Observe mode properly hides content from screen readers via aria-hidden on main landmark
- Vite module preload polyfill enabled for faster LCP
- Lighthouse CLI available: `npm run lighthouse:local` (local server) and `npm run lighthouse:prod` (production)
- App placeholder renders as fixed overlay outside `#app` for proper LCP detection
- **Doctrine page** (`/doctrine`) — Structured claims about AI-assisted development, rendered from `public/doctrine.jsonld`
  - Client-side routing via `src/stores/router.ts` (path-based, supports `/`, `/doctrine`, `/doctrine/:claimId`)
  - Dashboard view with thesis banner, confidence distribution bar, claims grid, definitions
  - Claim detail view with statement, rationale, confidence bar, evidence, observations
  - Components: `src/components/doctrine/` (DoctrinePage, DoctrineDashboard, ClaimDetail, StatusBadge, ConfidenceMeter, ConfidenceBar, DistributionBar)
  - Registered in route registry for sitemap inclusion; referenced in llms.txt/llms-full.txt and index.html structured data

### Generative Background

The portfolio features a subtle canvas-based generative background (`GenerativeBackground.svelte`) that evokes an underwater/fluid environment. Geometric organisms (3-5 sided polygons) float softly and interact when they encounter each other through morphing, evolution, repulsion bursts, and size pulses.

**Key Features**:
- Boids-style flocking behavior (cohesion, alignment, separation)
- Food competition system with aggressive speed boosts
- Subtle bioluminescence glow on eating and interactions
- Depth layers with 40-100% opacity variation
- Environmental bubbles following flow field currents (top-down view)
- Lobes, tendrils, chain links, and internal spokes
- Population density control with configurable target and aggressiveness
- 3D rotation effect: organisms use full 3-axis rotation (yaw, pitch, roll) with perspective projection, creating convincing depth as they navigate through fluid from a top-down view
- Flow field background: drifting gradient bands with time-based displacement

**Configuration**: `src/lib/generative-config.ts`

> **Full Documentation**: See [docs/systems/portfolio-generative-background.md](docs/systems/portfolio-generative-background.md) for comprehensive technical reference including architecture, behavioral systems, visual effects, configuration, and maintenance guidance.

## External Dependencies

### Portfolio (`/portfolio`)
- **Svelte 5** + **Vite 7** — Framework and build tool
- **Source Sans 3** — Typography (self-hosted, variable weight 200-900)
- **Express.js** — Server for AI agent detection and dossier serving
- **better-sqlite3** — Agent analytics logging
- **isbot** — AI agent detection

### Agent Infrastructure (`/portfolio/server/`)
- Agent detection middleware with crawler-role classification (training/search/user-retrieval)
- Structured dossier HTML served to AI agents at `/` (humans get normal Svelte app)
- Auto-generated `/llms.txt` and `/llms-full.txt` from corpus
- `/agent-preview` — Diagnostic view of what AI agents see
- `/agent-insights` — Analytics dashboard for agent visit tracking
- `/api/dossier-preview` — API for rendered dossier content
- `POST /api/sync-doctrine` — Syncs `doctrine.jsonld` from GitHub (`nrfta/product-docs`); supports GitHub webhook push events (HMAC-SHA256 verified) and manual triggers via `X-Sync-Secret` header
  - **Status: intentionally dormant.** `doctrine.jsonld` is maintained manually in `portfolio/public/` and the served copy only changes by hand. Auto-sync from `nrfta/product-docs` is deliberately not wired up to avoid coupling this personal site to a company private repo's access credentials. The sync code remains in place so it can be re-enabled later by supplying a `GITHUB_TOKEN` with read access to that repo.
- Professional ontology corpus: `portfolio/content/agent-corpus.json`
- Corpus validation: `npm run validate-corpus`
- Agent endpoint validation: `npm run validate-agent` (tests all agent-facing endpoints against corpus, 29 checks)

### Agent Discoverability (passive signals for tool-using agents)
Tool-using agents (Claude Code, ChatGPT browsing, MCP tools) use generic User-Agent strings and bypass active agent detection. Five layered passive signals ensure they can still discover agent-optimized content:
1. **HTTP `Link` headers** — Root route returns `Link` headers pointing to `/llms.txt` and `/llms-full.txt` (works before any DOM parsing)
2. **HTML `<link rel="alternate">` tags** — In `index.html` `<head>`, visible to any DOM-parsing agent
3. **JSON-LD `subjectOf`** — The `Person` schema in `index.html` includes `subjectOf` pointing to `llms.txt` as a `TextDigitalDocument`
4. **`/.well-known/ai-plugin.json`** — Static manifest advertising agent-optimized endpoints (OpenAI plugin convention)
5. **YAML frontmatter in `llms.txt`** — Machine-readable `full:` URL and `updated:` date at the top of the generated output

### Chatbot (`/ask`)
- **React** + **Vite** — Frontend
- **Express.js** — Backend
- **OpenAI API** — LLM responses (GPT-4o-mini)
- **PostgreSQL** + **Drizzle ORM** — Database

## Build Commands

### Portfolio
```bash
cd portfolio && PORT=5000 npm run dev       # Development (Express + Vite middleware)
cd portfolio && npm run build               # Production build
cd portfolio && npm run validate-corpus     # Validate agent corpus
```

### Chatbot
```bash
cd ask && npm run dev         # Development
cd ask && npm run build       # Production build
cd ask && npm run db:push     # Push Drizzle schema
```

## Agent Content Maintenance

The professional ontology corpus at `portfolio/content/agent-corpus.json` is the single source of truth for all AI-facing content. When updating professional information:

1. Edit `agent-corpus.json`
2. Run `npm run validate-corpus` to verify (all 53 checks should pass)
3. Run `npm run validate-agent` to verify all endpoints serve correct data (requires server running)
4. The dossier, llms.txt, and llms-full.txt auto-generate from the corpus
5. Check `/agent-preview` to see how AI agents will consume the content
6. Monitor `/agent-insights` to track which agents are visiting

### SEO Assets
- `portfolio/public/robots.txt` — Crawler-role-aware rules with sitemap pointer
- `portfolio/public/sitemap.xml` — XML sitemap for search engines
- `portfolio/index.html` — Contains OG/Twitter meta tags, canonical URL, JSON-LD structured data

### Deployment
The Express server handles both AI agent and human traffic. Deployment target is `autoscale`:
- **Build:** `npm run build --prefix portfolio` (Vite builds static assets to `portfolio/dist`)
- **Run:** `npm run start --prefix portfolio` (starts Express with `NODE_ENV=production`)
- In production, Express serves Vite-built static files for humans and the structured dossier for AI agents
- In dev, Vite runs in middleware mode through Express with HMR websocket sharing the same HTTP server

---

_Last updated: 2026-06-27_
