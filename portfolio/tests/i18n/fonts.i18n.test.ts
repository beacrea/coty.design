/**
 * Glyph coverage: every character any locale renders must be in a shipped
 * web font whose @font-face unicode-range includes it. Otherwise the browser
 * silently falls back to a system font mid-word (this caught U+2011, U+202F,
 * ← and → missing from Google's subsets). Adding a language that needs new
 * scripts makes this fail and points at scripts/subset-fonts.sh.
 *
 * Reads the shipped WOFF2 files directly (minimal WOFF2 + cmap parser) so it
 * runs in plain Node without font tooling.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { LOCALES, localePrefix } from '../../src/lib/i18n/locales.js';
import { getMessages } from '../../src/lib/i18n/messages.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = path.join(ROOT, 'dist');

/* --------------------------------------------------- WOFF2 → cmap codepoints */

const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG',
  'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT',
  'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just',
  'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

function woff2Codepoints(file: string): Set<number> {
  const buf = fs.readFileSync(file);
  assert.equal(buf.toString('latin1', 0, 4), 'wOF2', `${file} is not WOFF2`);
  const numTables = buf.readUInt16BE(12);
  let off = 48;
  const base128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) { const b = buf[off++]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) return v; }
    throw new Error('bad UIntBase128');
  };
  const tables: { tag: string; length: number }[] = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[off++];
    const tag = (flags & 0x3f) === 63 ? buf.toString('latin1', off, (off += 4)) : KNOWN_TAGS[flags & 0x3f];
    const version = (flags >> 6) & 3;
    const origLength = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    tables.push({ tag, length: transformed ? base128() : origLength });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(off, off + buf.readUInt32BE(20)));
  let pos = 0;
  let cmap: Buffer | undefined;
  for (const t of tables) { if (t.tag === 'cmap') cmap = data.subarray(pos, pos + t.length); pos += t.length; }
  assert.ok(cmap, `${file} has no cmap`);

  const out = new Set<number>();
  const n = cmap.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const sub = cmap.subarray(cmap.readUInt32BE(4 + i * 8 + 4));
    const format = sub.readUInt16BE(0);
    if (format === 4) {
      const segX2 = sub.readUInt16BE(6);
      for (let s = 0; s < segX2 / 2; s++) {
        const end = sub.readUInt16BE(14 + s * 2), start = sub.readUInt16BE(16 + segX2 + s * 2);
        const delta = sub.readInt16BE(16 + segX2 * 2 + s * 2), roOff = 16 + segX2 * 3 + s * 2, ro = sub.readUInt16BE(roOff);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const gid = ro === 0 ? (c + delta) & 0xffff : sub.readUInt16BE(roOff + ro + (c - start) * 2);
          if (gid) out.add(c);
        }
      }
    } else if (format === 12) {
      const groups = sub.readUInt32BE(12);
      for (let g = 0; g < groups; g++) {
        const start = sub.readUInt32BE(16 + g * 12), end = sub.readUInt32BE(20 + g * 12);
        for (let c = start; c <= end; c++) out.add(c);
      }
    }
  }
  return out;
}

/* ------------------------------------------------ @font-face rules in app.css */

const css = fs.readFileSync(path.join(ROOT, 'src/app.css'), 'utf-8');
const faces = [...css.matchAll(/src: url\('(\/fonts\/[^']+)'\)[^;]*;\s*unicode-range: ([^;]+);/g)].map(([, src, range]) => ({
  src,
  ranges: range.split(',').map((r) => r.trim().slice(2).split('-').map((h) => parseInt(h, 16))).map(([a, b]) => [a, b ?? a] as const),
  cmap: woff2Codepoints(path.join(ROOT, 'public', src)),
}));
const covered = (cp: number) => faces.some((f) => f.ranges.some(([a, b]) => cp >= a && cp <= b) && f.cmap.has(cp));

/* --------------------------------------------------------- rendered text */

// eslint-disable-next-line no-new-wrappers
const SAMPLE = [new String('2'), new String('Ab'), new String('Cd')];
const flatten = (n: unknown): string => typeof n === 'string' ? n
  : typeof n === 'function' ? String((n as (...a: unknown[]) => unknown)(...SAMPLE))
  : Array.isArray(n) ? n.map(flatten).join(' ')
  : n && typeof n === 'object' ? Object.values(n).map(flatten).join(' ') : '';

function renderedText(locale: (typeof LOCALES)[number]): string {
  const dir = path.join(DIST, localePrefix(locale));
  const others = LOCALES.filter((l) => l !== 'en').map((l) => path.join(DIST, localePrefix(l)));
  const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return locale === 'en' && others.includes(p) ? [] : walk(p);
    return /\.(html|jsonld)$/.test(e.name) ? [p] : [];
  });
  const files = walk(dir).map((f) => fs.readFileSync(f, 'utf-8')
    .replace(/<head\b[\s\S]*?<\/head[^>]*>|<script\b[\s\S]*?<\/script[^>]*>|<style\b[\s\S]*?<\/style[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' '));
  return flatten(getMessages(locale)) + files.join(' ');
}

describe('font coverage', () => {
  test('control: @font-face rules and font files were found', () => {
    assert.ok(faces.length >= 1 && faces.every((f) => f.cmap.size > 100));
  });
  for (const locale of LOCALES) {
    test(`${locale}: every rendered character is in a shipped web font (no system-font fallback)`, () => {
      const missing = [...new Set(renderedText(locale))]
        .filter((c) => !/[\n\r\t]/.test(c) && !covered(c.codePointAt(0)!))
        .map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')} ${JSON.stringify(c)}`);
      assert.deepEqual(missing, [], 'add the range to scripts/subset-fonts.sh and src/app.css, then rerun the script');
    });
  }
});
