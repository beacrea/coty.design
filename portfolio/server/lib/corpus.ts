import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadLocalized } from './i18n.js';
import type { Locale } from '../../src/lib/i18n/locales.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CORPUS_PATH = path.resolve(__dirname, '../../content/agent-corpus.json');

let cachedCorpus: any = null;
let cachedMtime: number = 0;

export function loadCorpus(): any {
  const stat = fs.statSync(CORPUS_PATH);
  if (cachedCorpus && stat.mtimeMs === cachedMtime) {
    return cachedCorpus;
  }
  const raw = fs.readFileSync(CORPUS_PATH, 'utf-8');
  cachedCorpus = JSON.parse(raw);
  cachedMtime = stat.mtimeMs;
  return cachedCorpus;
}

export function getCorpusPath(): string {
  return CORPUS_PATH;
}

/** Corpus with the locale's translation overlay applied (English passthrough). */
export function loadLocalizedCorpus(locale: Locale): any {
  return loadLocalized('agent-corpus', locale, loadCorpus);
}
