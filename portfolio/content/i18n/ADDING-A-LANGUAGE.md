# Adding a language or regional variant

This is the standard procedure; follow the steps in order.
The registry, the tests, and the build are generic: when a step is missing, a test fails and names it.
Reference implementations: `nl` (an authored language) and `de-CH` (a derived variant).

## 0. Decide: authored language or derived variant?

| | Authored language (e.g. `nl`, `it`, `pl`) | Derived variant (e.g. `de-CH`, a hypothetical `fr-CA`) |
|---|---|---|
| When | Different language | Same language: orthography, typography, or number format differ, but the text would say the same thing |
| Content work | Full transcreation (UI, labels, ~550 content strings) | None: a string transform in `regional.ts` |
| Overlays | `content/i18n/{kind}.{xx}.json` | none, derived at load time |

Prefer a derived variant whenever the differences are mechanical. Transcreate only when a native reader would *write* the text differently.

## 1. Register the locale: `src/lib/i18n/locales.ts`

- Add the code to `LOCALES` (BCP 47: `nl`, `de-CH`).
- Add a `LOCALE_META` entry with `nativeName`, `switcherLabel`, `ogLocale` (`nl_NL`), `htmlLang` (BCP 47), and `segment` (lowercase URL prefix: `nl`, `de-ch`).
- **Derived variant:** add it to `DERIVED_LOCALES` (`'de-CH': 'de'`).
- **Negotiation:** exact regional tags and base languages match automatically. Special aliases (e.g. `gsw` → `de-CH`) go in `matchTag()`.

## 2. Declare typography: `src/lib/i18n/typography.ts`

Add a `TYPOGRAPHY` profile: quotation marks, nested quotes, inner spacing, the space before `; : ! ?`, the parenthetical dash, and forbidden patterns with reasons.
Cite the authority (national style guide).
`tests/i18n/typography.i18n.test.ts` enforces the profile on everything; you don't write new tests.

## 3. UI and agent-label catalogs

- **Authored:** create `src/lib/i18n/catalogs/xx.ts` (`export const xx: Messages = {…}`) and `server/lib/agent-labels/xx.ts` (`export const xx: AgentLabels = {…}`).
  Register both in `src/lib/i18n/messages.ts` and `server/lib/agent-labels.ts`.
  Start from `en.ts` and transcreate. Don't copy another language.
- **Derived:** register `deriveRegional(base, 'xx-YY')` in the same two registries, and add the transform to `TRANSFORMS` in `src/lib/i18n/regional.ts`, with tests in `tests/i18n/regional.i18n.test.ts`.

## 4. Long-form content (authored languages only)

Before splitting the work across translators or agents, add the new language's column to every term in `content/i18n/glossary.json`. Otherwise batches drift apart: Dutch did, with *zeggenschap* vs. *gezag*.

Run this in `portfolio/`:

```bash
npm run i18n -- extract agent-corpus xx /tmp/corpus.xx.json
npm run i18n -- extract doctrine xx /tmp/doctrine.xx.json
# transcreate the values (keep the keys) following TRANSCREATION.md; then:
npm run i18n -- apply agent-corpus xx /tmp/corpus.xx.json
npm run i18n -- apply doctrine xx /tmp/doctrine.xx.json
```

## 5. Write the language brief: `TRANSCREATION.md`

Add a section with:
- the audience and register (formality, pronoun of address);
- the US concepts that need glosses;
- a glossary column;
- typography notes matching the profile.

Agents and humans transcreate from this brief.

## 6. Add test fixtures

Add the new locale to these tables (the tests fail and name what's missing):

| Test file | Fixtures |
|---|---|
| `tests/i18n/catalog.i18n.test.ts` | plural forms and the expected date format |
| `server/lib/locale-negotiation.test.ts` | negotiation cases (`xx-YY` → `xx`) |
| `tests/i18n/semantics.i18n.test.ts` | false friends and register rules |

## 7. Verify (the definition of done)

```bash
npm run i18n:check && npm run validate-corpus && npm run build && npm test
```

Then:
- Visually check `/xx` on desktop and at 375px. Long compounds (German, Dutch) are the usual layout risk.
- Run the semantic QA review (`content/i18n/QA-REVIEW.md`) on the new content.
- After deploying, run the public URLs through the W3C Internationalization Checker.

Nothing else changes. The sitemap, hreflang clusters, prerender, routes, the switcher, and the redirect all iterate `LOCALES`.
