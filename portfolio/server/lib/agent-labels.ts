/**
 * Template chrome for agent-facing documents (llms.txt, llms-full.txt, dossier):
 * one catalog per authored language in ./agent-labels/, regional variants
 * derived here. Corpus *content* is localized by overlays (./i18n.ts).
 * Adding a language: content/i18n/ADDING-A-LANGUAGE.md.
 */
import type { Locale } from '../../src/lib/i18n/locales.js';
import { deriveRegional } from '../../src/lib/i18n/regional.js';
import { en, type AgentLabels } from './agent-labels/en.js';
import { de } from './agent-labels/de.js';
import { fr } from './agent-labels/fr.js';
import { es } from './agent-labels/es.js';
import { nl } from './agent-labels/nl.js';

export type { AgentLabels };

const LABELS: Record<Locale, AgentLabels> = { en, de, 'de-CH': deriveRegional(de, 'de-CH'), es, fr, nl };

export function getAgentLabels(locale: Locale): AgentLabels {
  return LABELS[locale] ?? en;
}
