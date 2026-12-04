import type { Messages } from './en';

/** German (Germany/Austria; de-CH is derived from this file). Transcreated — see content/i18n/TRANSCREATION.md. */
export const de: Messages = {
  meta: {
    title: 'Coty Beasley – Produktarchitekt und Mitgründer von Underline',
    description:
      'Produktarchitektur, KI-gestützte Workflows und Designsysteme für komplexe Plattformen. Portfolio von Coty Beasley, Mitgründer von Underline (USA).',
    twitterDescription: 'Produktarchitektur, KI-gestützte Workflows und Designsysteme für komplexe Plattformen.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Produktarchitekt, Technologe, Mitgründer',
      summary:
        'Ich sorge dafür, dass komplexe Produkte als Ganzes funktionieren: Strategie, KI‑Verhalten, Abläufe und Interface‑Regeln greifen ineinander – damit eine Plattform wachsen kann, ohne unübersichtlich zu werden.',
    },
    capabilities: {
      heading: 'Schwerpunkte',
      items: [
        'Produktvision, Strategie und Architektur für komplexe Plattformen mit vielen Beteiligten',
        'KI im Produktalltag: Workflows, die KI produktiv und verantwortungsvoll einsetzen',
        'Design‑Infrastruktur: skalierbare Systeme, Komponentenarchitektur und eine enge Verzahnung von Design und Entwicklung',
        'Komplexe Systeme so gestalten, dass sie für die Menschen, die damit arbeiten, verständlich und wirklich hilfreich sind',
        'Operating Models: wie funktionsübergreifende Produktteams zusammenarbeiten',
        'Semantische Governance: verbindliche Schemas, Schnittstellenverträge und Spezifikationen, die auch große Plattformen konsistent halten',
      ],
    },
    bio: {
      heading: 'Werdegang',
      items: [
        'Mitgründer und Director of Innovation bei Underline. In einer Skunkworks-Rolle, also weitgehend autonom und abseits des Tagesgeschäfts, entwickle ich neue Technologien, Produkte und Dienste auf dem ersten privat finanzierten Open‑Access‑Glasfasernetz der USA: von der Produktstrategie über KI-Forschung und -Entwicklung bis zu Produktdesign und Design Engineering. Davor habe ich mehr als fünf Jahre lang den Produktbereich bei Underline geleitet.',
        'Unser Ziel: grundlegende Infrastruktur, die zugänglich ist, echten Wettbewerb ermöglicht und sich an den tatsächlichen Bedürfnissen der Menschen orientiert.',
        'Ausgangspunkt meiner Arbeit ist die Informatik, ergänzt durch zwanzig Jahre Führungsverantwortung in Produkt und Design. Ich verbinde technische Gründlichkeit mit Empathie und unternehmerischem Denken.',
        'Ein Gedanke zieht sich durch alle Stationen: Kritische Systeme – Infrastruktur, Finanzen, Daten – müssen für die Menschen zugänglich sein, die auf sie angewiesen sind.',
      ],
    },
    proofStrip: {
      heading: 'Stationen & Referenzen',
      rows: [
        {
          label: 'Zuvor',
          items: [
            'VP Product, Neighborly (Fintech für Kommunalfinanzierung)',
            'Mitgründer & Head of Product, Edge Up Sports (mit IBM Watson)',
          ],
        },
        {
          label: 'Medien',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Branchen',
          items: ['Infrastruktur', 'Fintech', 'Öffentlicher Sektor', 'Enterprise', 'KI‑Systeme'],
        },
      ],
    },
    domainExperience: {
      heading: 'Branchenerfahrung',
      items: [
        'Telekommunikation und Netzinfrastruktur',
        'Finanztechnologie, auch für den öffentlichen Sektor',
        'Plattformen für Verwaltung und Behörden',
        'KI‑Systeme, Context Engineering und intelligente Workflows',
        'Medizinische Plattformen und vernetzte Geräte',
        'Digitale Kartografie, GIS und raumbezogene Systeme',
        'Multimedia, Interfaces und Markensysteme',
      ],
    },
    advisory: {
      heading: 'Beratung & Vorträge',
      framing:
        'Gelegentlich übernehme ich ausgewählte Beratungsmandate und Vorträge – gestützt auf zwanzig Jahre Erfahrung in Infrastruktur, Fintech und KI‑Systemen.',
      items: [
        'Produktarchitektur und Strategie',
        'KI in der Produktentwicklung',
        'Architektur von Designsystemen',
        'Infrastruktur im öffentlichen Interesse',
      ],
    },
    connect: {
      heading: 'Kontakt',
      items: [
        { text: 'LinkedIn', description: 'für berufliche Anfragen', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'GitHub', description: 'für Code und gemeinsame Projekte', url: 'https://github.com/beacrea' },
        { text: 'Beratung & Vorträge', description: 'Anfragen bitte über LinkedIn', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'E‑Mail', description: 'auf Anfrage', url: null },
      ],
    },
    doctrinePromo: {
      heading: 'Doktrin',
      description:
        'Meine Thesen dazu, wie KI‑gestützte Softwareentwicklung die Arbeit verändert – mit offengelegten Evidenzkriterien, regelmäßigen Beobachtungen und ausgewiesenem Konfidenzniveau.',
      buttonText: 'Doktrin ansehen →',
    },
  },

  ui: {
    skipLink: 'Zum Hauptinhalt springen',
    opensInNewTab: ' (öffnet in neuem Tab)',
    observeOrganisms: 'Organismen beobachten',
    showContent: 'Inhalt anzeigen',
    switchToLight: 'Zum hellen Modus wechseln',
    switchToDark: 'Zum dunklen Modus wechseln',
    languageNav: 'Sprache',
  },

  doctrine: {
    title: 'Doktrin',
    namePrefix: 'Doktrin: ',
    attribution:
      'Meine Thesen dazu, wohin sich KI-gestützte Softwareentwicklung bewegt – laufend an der Realität überprüft.',
    back: '← Zurück',
    backToPortfolio: '← Zurück zum Portfolio',
    backToPortfolioAria: 'Zurück zum Portfolio',
    backToDoctrine: '← Zurück zur Doktrin',
    backToDoctrineAria: 'Zurück zur Doktrin',
    updated: (date: string) => `Aktualisiert am ${date}`,
    reviewShort: (cadence: string) => `Überprüfung: ${cadence.toLowerCase()}`,
    reviewFooter: (cadence: string, status: string) => `Überprüfungsrhythmus: ${cadence} · Status: ${status}`,
    coreThesis: 'Kernthese',
    distribution: 'Verteilung der Evidenzkonfidenz',
    claims: 'Thesen',
    claimsCount: (n: number) => `Thesen (${n})`,
    viewClaimAria: (num: string, title: string) => `These ${num} ansehen: ${title}`,
    sources: (n: number) => `${n} ${n === 1 ? 'Quelle' : 'Quellen'}`,
    signals: (n: number) => `${n} ${n === 1 ? 'Signal' : 'Signale'}`,
    challengesCount: (n: number) => `${n} ${n === 1 ? 'Einwand' : 'Einwände'}`,
    viewDetails: 'Details ansehen →',
    workingDefinitions: 'Arbeitsdefinitionen',
    loading: 'Doktrin wird geladen…',
    loadError: 'Die Doktrin konnte nicht geladen werden.',
    claimNotFound: 'These nicht gefunden.',
    claimLabel: 'These',
    claimNumber: (n: string) => `These Nr. ${n}`,
    splitFrom: 'Abgespalten von',
    splitIn: 'in',
    statement: 'Aussage',
    rationale: 'Begründung',
    confidenceLevel: 'Konfidenzstufe',
    confidenceAria: (level: number, max: number) => `Konfidenz: ${level} von ${max}`,
    supportingSignals: 'Stützende Signale',
    challenges: 'Einwände',
    evidence: 'Evidenz',
    evaluationCriteria: 'Bewertungskriterien',
    observations: 'Beobachtungen',
    tier: (t: string) => `Stufe ${t}`,
    roleCount: (n: number, role: string) => `${n} ${role.toLowerCase()}`,
    definitionAria: (status: string) => `Definition: ${status}`,
    roles: {
      supporting: 'Stützend',
      challenging: 'Widersprechend',
      contextual: 'Kontextuell',
    },
    statuses: {
      Proposed: 'Vorgeschlagen',
      Active: 'Aktiv',
      Emerging: 'Aufkommend',
      Supported: 'Gestützt',
      'Strongly supported': 'Stark gestützt',
      Contentious: 'Umstritten',
      'Refuted (for now)': 'Vorerst widerlegt',
      Retired: 'Zurückgezogen',
    },
  },
};
