import type { Locale } from './i18n/locales';
import { getMessages } from './i18n/messages';

export interface ConnectItem {
  text: string;
  description: string;
  url: string | null;
}

export interface ProofRow {
  label: string;
  items: string[];
}

const currentYear = new Date().getFullYear();

/** Localized page copy plus build metadata (which needs Vite's __APP_VERSION__, hence not in messages.ts). */
export function getSiteContent(locale: Locale) {
  return {
    ...getMessages(locale).site,
    metadata: {
      legal: `© Coty Beasley ${currentYear}`,
      version: `v${__APP_VERSION__}`,
      versionUrl: `https://github.com/beacrea/coty.design/releases/tag/portfolio-v${__APP_VERSION__}`,
    },
  };
}
