/**
 * Translation overlays for long-form JSON content (agent corpus, doctrine).
 *
 * The English JSON stays the single source of truth. Each translated locale is
 * a sparse overlay keyed by a stable path into that JSON:
 *
 *   content/i18n/doctrine.de.json
 *   { "entries": { "claims[#claim-1].statement": { "h": "3f9a0c1b2e", "t": "…" } } }
 *
 * `h` is a hash of the English string at translation time. If the English
 * changes, the hash stops matching and the overlay entry is ignored — the page
 * falls back to the current English instead of serving a translation of text
 * that no longer exists. `npm run i18n:check` reports such stale entries.
 *
 * Arrays of objects carrying `@id` are addressed by id (`claims[#claim-3]`) so
 * reordering claims doesn't scramble translations; everything else by index.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authoredLocale, isDerivedLocale, type Locale } from '../../src/lib/i18n/locales.js';
import { deriveRegional } from '../../src/lib/i18n/regional.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
export const OVERLAY_DIR = path.join(ROOT, 'content/i18n');

export type ContentKind = 'agent-corpus' | 'doctrine';

export const SOURCES: Record<ContentKind, string> = {
  'agent-corpus': path.join(ROOT, 'content/agent-corpus.json'),
  doctrine: path.join(ROOT, 'public/doctrine.jsonld'),
};

export interface OverlayEntry { h: string; t: string }
export interface Overlay {
  $comment?: string;
  source: string;
  locale: Locale;
  entries: Record<string, OverlayEntry>;
}

/* ------------------------------------------------------------------ rules */

/**
 * Translatability is decided on the *shape* path (indices collapsed to `[]`),
 * e.g. `claims[].evidence[].summary`. Doctrine uses an allowlist because most
 * of its strings are machine fields (ids, archive paths, enum statuses that
 * drive colors). The corpus is mostly prose, so it uses a denylist of proper
 * nouns, citations, URLs, and dates.
 */
const DOCTRINE_ALLOW: RegExp[] = [
  /^(name|description|thesis|reviewCadence|status)$/,
  /^author\.schema:affiliation\.description$/,
  /^definitions\[\]\.(term|description)$/,
  /^claims\[\]\.(title|statement|rationale)$/,
  /^claims\[\]\.(supportingSignals|challenges|evaluationCriteria)\[\]$/,
  /^claims\[\]\.observations\[\]\.notes\[\]$/,
  /^claims\[\]\.evidence\[\]\.summary$/,
  /^statusRules\.statusDefinitions\.[^.]+$/,
  /^statusRules\.(promotionThreshold|demotionThreshold|splitRule)$/,
  /^evidenceQualityRubric\[\]\.description$/,
];

const CORPUS_DENY: RegExp[] = [
  /^\$schema$/,
  /^(lastUpdated|canonicalUrl)$/,
  /^contactAndDiscovery\./,
  /^identity\.(name|website|linkedin|github|organization|organizationUrl|currentLocationSince)$/,
  /^identity\.education\[\]\.institution$/,
  /^careerTimeline\[\]\.investors\[\]$/,
  /^careerTimeline\[\]\.roles\[\]\.organization$/,
  /^pressCoverage\[\]\.(title|publication|url|date)$/,
  /^publishedWork\.articles\[\]\.(title|publication|url|date)$/,
  /^designSystemsExperience\.evidenceArtifacts\[\]\.(name|links\[\]\.url)$/,
  /^designSystemsExperience\.productionOwnership\.system$/,
  /^professionalAffiliations\[\]\.organization$/,
];

function isMachineValue(value: string): boolean {
  return /^https?:\/\//.test(value) || !/\p{L}/u.test(value);
}

export function isTranslatable(kind: ContentKind, shape: string, value: string): boolean {
  if (!value.trim() || isMachineValue(value)) return false;
  if (kind === 'doctrine') return DOCTRINE_ALLOW.some((r) => r.test(shape));
  return !CORPUS_DENY.some((r) => r.test(shape));
}

/* ------------------------------------------------------------------ walk */

interface Leaf { key: string; shape: string; value: string }

function* walk(node: unknown, key: string, shape: string): Generator<Leaf> {
  if (typeof node === 'string') {
    yield { key, shape, value: node };
  } else if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      const item = node[i] as Record<string, unknown> | undefined;
      const id = item && typeof item === 'object' && typeof item['@id'] === 'string' ? `#${String(item['@id']).replace(/^#/, '')}` : String(i);
      yield* walk(node[i], `${key}[${id}]`, `${shape}[]`);
    }
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === '@context') continue;
      const join = (base: string) => (base ? `${base}.${k}` : k);
      yield* walk(v, join(key), join(shape));
    }
  }
}

export function hashText(text: string): string {
  return crypto.createHash('sha1').update(text, 'utf8').digest('hex').slice(0, 10);
}

/** All translatable English strings of a source, keyed by overlay path. */
export function collectTranslatable(kind: ContentKind, source: unknown): Map<string, string> {
  const out = new Map<string, string>();
  for (const leaf of walk(source, '', '')) {
    if (isTranslatable(kind, leaf.shape, leaf.value)) out.set(leaf.key, leaf.value);
  }
  return out;
}

/** Deep-clone `source`, swapping in overlay text wherever the source hash still matches. */
export function applyOverlay<T>(kind: ContentKind, source: T, overlay: Overlay | null): T {
  if (!overlay) return source;
  const clone = structuredClone(source);
  const replace = (node: unknown, key: string, shape: string): unknown => {
    if (typeof node === 'string') {
      const entry = overlay.entries[key];
      return entry && entry.h === hashText(node) && isTranslatable(kind, shape, node) ? entry.t : node;
    }
    if (Array.isArray(node)) {
      return node.map((item, i) => {
        const id = item && typeof item === 'object' && typeof item['@id'] === 'string' ? `#${String(item['@id']).replace(/^#/, '')}` : String(i);
        return replace(item, `${key}[${id}]`, `${shape}[]`);
      });
    }
    if (node && typeof node === 'object') {
      const obj = node as Record<string, unknown>;
      for (const k of Object.keys(obj)) {
        if (k === '@context') continue;
        const join = (base: string) => (base ? `${base}.${k}` : k);
        obj[k] = replace(obj[k], join(key), join(shape));
      }
      return obj;
    }
    return node;
  };
  return replace(clone, '', '') as T;
}

/* ------------------------------------------------------------------ io */

export function overlayPath(kind: ContentKind, locale: Locale): string {
  return path.join(OVERLAY_DIR, `${kind}.${locale}.json`);
}

export function readOverlay(kind: ContentKind, locale: Locale): Overlay | null {
  const file = overlayPath(kind, locale);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf-8')) as Overlay;
}

export interface OverlayReport { total: number; translated: number; missing: string[]; stale: string[]; orphaned: string[] }

export function auditOverlay(kind: ContentKind, source: unknown, overlay: Overlay | null): OverlayReport {
  const wanted = collectTranslatable(kind, source);
  const entries = overlay?.entries ?? {};
  const missing: string[] = [];
  const stale: string[] = [];
  for (const [key, text] of wanted) {
    const entry = entries[key];
    if (!entry) missing.push(key);
    else if (entry.h !== hashText(text)) stale.push(key);
  }
  const orphaned = Object.keys(entries).filter((k) => !wanted.has(k));
  return { total: wanted.size, translated: wanted.size - missing.length - stale.length, missing, stale, orphaned };
}

/* ------------------------------------------------------------------ cache */

const cache = new Map<string, { stamp: string; value: unknown }>();

function mtime(file: string): number {
  try { return fs.statSync(file).mtimeMs; } catch { return 0; }
}

/**
 * Localized copy of a content source, cached until either the English source
 * or the overlay file changes on disk (matches loadCorpus's mtime strategy, so
 * hand edits and the doctrine sync endpoint are picked up without a restart).
 */
export function loadLocalized<T>(kind: ContentKind, locale: Locale, loadSource: () => T): T {
  if (locale === 'en') return loadSource();
  // Regional variants (de-CH) have no overlay: derive from their authored locale.
  if (isDerivedLocale(locale)) return deriveRegional(loadLocalized(kind, authoredLocale(locale), loadSource), locale);
  const stamp = `${mtime(SOURCES[kind])}:${mtime(overlayPath(kind, locale))}`;
  const cacheKey = `${kind}:${locale}`;
  const hit = cache.get(cacheKey);
  if (hit && hit.stamp === stamp) return hit.value as T;
  const value = applyOverlay(kind, loadSource(), readOverlay(kind, locale));
  cache.set(cacheKey, { stamp, value });
  return value;
}

export function invalidateLocalizedCache(kind?: ContentKind): void {
  for (const k of [...cache.keys()]) if (!kind || k.startsWith(`${kind}:`)) cache.delete(k);
}
