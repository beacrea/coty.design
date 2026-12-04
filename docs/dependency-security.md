# Dependency security maintenance

Use Node.js 22.19 or newer for the root tooling, portfolio, and chatbot.
The `.node-version` file pins the tested version. Lighthouse 13 requires this
runtime; older Lighthouse releases bring in vulnerable browser-download and
telemetry packages. The legacy Harp blog is unchanged.

Each application has its own npm manifest and lockfile. Install dependencies
in each directory independently, and commit the matching lockfile with any
manifest change.

Keep lockfile tarball URLs on `https://registry.npmjs.org/` so clean installs
also work outside Replit. Replit's package tooling can write internal registry
URLs into generated lockfiles; normalize only those URLs after installation,
without changing package versions or integrity hashes.

## Chatbot overrides

- `@esbuild-kit/core-utils` still requires an obsolete esbuild release through
  the latest stable Drizzle Kit. Override only this dependency's esbuild to
  the patched 0.25 line. Do not change the database schema or run migrations
  for this dependency update.
- The latest Tailwind Typography pins `postcss-selector-parser` to an affected
  6.x release. Override 6.x consumers to the patched 6.1.5 release, preserving
  the existing major-version API.

Recheck these overrides when updating the parent packages; remove them when
the parents resolve safe versions themselves.

## Verification

The dependency audit on 2026-11-05 found none of the 90 originally reported
advisory/package-version pairs after the updates. Also verified:

- Portfolio production build, doctrine SEO tests, corpus validation, and
  agent endpoint validation.
- Chatbot TypeScript check and client/server production build.

## Zod and Deepmerge findings (2026-12-04)

- [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5):
  Fixed in Zod 4.6.6. The chatbot now requires Zod 4.6.7 or newer, together
  with Zod 4-compatible Drizzle Zod, Hook Form resolvers, and validation-error
  formatting. The chat route uses `ZodError.issues` to retain structured
  validation details in HTTP 400 responses. Root and portfolio lockfiles
  already resolve Zod 4.6.7.
- [GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4):
  **Withdrawn by GitHub on 2026-11-16** because it does not describe a security
  vulnerability. Deepmerge 4.3.1 remains the latest release and is retained
  in root tooling and the portfolio's Svelte Vite plugin. No downgrade,
  replacement, or audit suppression is needed; the current dependency scan
  no longer reports this advisory.

The chatbot's Vite minimum was also raised to 6.4.6: the package firewall
blocked installation of the previously locked 6.4.5 release. This is a
same-major patch update, not a build-tool migration.

Run `cd ask && npm test && npm run check && npm run build` to exercise schema
validation, Zod integration compatibility, type checking, and both bundles.

Verification on 2026-12-04 passed the six schema/integration regression tests,
TypeScript check, production build, and an empty-cache `npm ci` using the
portable lockfile. The built chatbot landing page also rendered in a browser.
Live chat and database access were not exercised by the static frontend preview.
The dependency scan reported neither advisory above; it still reported 11
unrelated findings across the three lockfiles (5 high, 6 moderate), involving
`ws`, `glob`, and `minimatch`, outside the scope of these two findings.

The absence of the original findings is not a claim that the repository
has no remaining vulnerabilities.
