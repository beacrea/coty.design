# Post-deploy verification: live site, 2026-12-04

**Deployed:** `main` at `4059d8e` (merge of PR #86), published from Replit (Express, `npm start`) to https://coty.design.
**Method:** HTTP checks with `curl` from a cloud session, and the real [W3C Internationalization Checker](https://validator.w3.org/i18n-checker/) on the public URLs. This closes the post-deploy item in ADR-005 §7.

## W3C Internationalization Checker

| URL | Result | `<html lang>` | Encoding (HTTP / meta) | BOM |
|---|---|---|---|---|
| https://coty.design/ | No issues to report | `en` | utf-8 / UTF-8 | No |
| https://coty.design/es | No issues to report | `es` | utf-8 / UTF-8 | No |
| https://coty.design/de | No issues to report | `de` | utf-8 / UTF-8 | No |
| https://coty.design/de-ch | No issues to report | `de-CH` | utf-8 / UTF-8 | No |
| https://coty.design/fr | No issues to report | `fr` | utf-8 / UTF-8 | No |
| https://coty.design/nl | No issues to report | `nl` | utf-8 / UTF-8 | No |

Doctrine pages were not run through the checker: after six requests, the validator's Cloudflare front end began serving a JavaScript challenge. They share the homepage's head template and pass `npm run i18n:w3c` in CI. To check one by hand, enter https://coty.design/es/doctrine/authority-shift at the checker.

The checker reported "HTTP Content-Language: none found", but `curl` sees `content-language: es` on `/es`. The checker's fetch may not get the header, which is informational only; `<html lang>` is authoritative, per W3C.

## Routing and content

| Check | Result |
|---|---|
| `/`, `/es`, `/de`, `/de-ch`, `/fr`, `/nl`, `/es/doctrine`, `/es/doctrine/authority-shift` | 200, `text/html; charset=utf-8`, correct `lang` |
| Unsupported prefix (`/it`) and unknown path (`/nope`) | 404 |
| Trailing slash (`/es/`, `/de/doctrine/`) | 200, no redirect; canonical stays slash-less |
| `/es/llms.txt`, `/es/llms-full.txt`, `/llms.txt` | 200, `text/markdown; charset=utf-8` |
| `/sitemap.xml` | 200, `application/xml; charset=utf-8` |
| `/es` hreflang cluster | `de`, `de-CH`, `en`, `es`, `fr`, `nl`, `x-default` |
| `/es` body | Spanish ("Arquitecto de producto, tecnólogo y cofundador") |
| `/es/llms.txt` intro | The label fix is live: "Coty Beasley trabaja en Underline como arquitecto de producto, tecnólogo y cofundador …" |
| `/de-ch/doctrine/authority-shift` | «…» (3), no „…“, no ß in the text; `/de/…` has „…“ (3) |

## Language redirect

| Request to `/` or `/doctrine` | Result |
|---|---|
| Browser, `Accept-Language: es-MX` | `302 → /es`, `Vary: Accept-Language, Cookie`, `Cache-Control: private, no-store` |
| Googlebot, `Accept-Language: es-MX` | `200`, no redirect (crawlers see every variant at its own URL) |
| Browser, `es-MX` + cookie `lang=fr` | `302 → /fr/doctrine` (an explicit choice beats the browser cue) |

## Open

- BL-005: a native-speaker read of `/es` (`reviews/packets/es-native-review.md`).
- Moving off Replit: ADR-005's migration checklist still applies to the next host. The `.txt` content type, the `Vary` header, and the redirect above come from Express; a static host needs host headers or an edge function for them.
