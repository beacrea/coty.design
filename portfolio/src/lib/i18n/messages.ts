/**
 * Every human-facing string on the Svelte site, per locale.
 *
 * English is the source of truth: `Messages` is inferred from `en`, so a
 * missing or misshapen key in `de`/`fr` is a type error, not a runtime blank.
 *
 * Typography: ` ` (NBSP) glues the last word to its predecessor to avoid
 * widows, `‑` is a non-breaking hyphen. French uses ` ` (narrow NBSP)
 * before `: ; ? !` per Imprimerie nationale convention. German and French copy
 * deliberately drops the English serial comma — it is an English-only rule.
 *
 * Shared by client and server (server renders pre-hydration placeholders and
 * meta tags from it), so keep this file free of DOM/Vite/Node globals.
 */
import type { Locale } from './locales';

export type DoctrineStatus =
  | 'Proposed'
  | 'Active'
  | 'Emerging'
  | 'Supported'
  | 'Strongly supported'
  | 'Contentious'
  | 'Refuted (for now)'
  | 'Retired';

const en = {
  meta: {
    title: 'Coty Beasley - Design and Product Leader',
    description:
      'Good design brings clarity to complexity and makes technology actually useful. Design and product leadership portfolio.',
    twitterDescription: 'Good design brings clarity to complexity and makes technology actually useful.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Product Architect, Technologist, & Co‑Founder',
      summary:
        'I define how complex products fit together, aligning strategy, AI behavior, workflows, and interface rules so platforms scale without losing clarity.',
    },
    capabilities: {
      heading: 'What I Work On',
      items: [
        'Product vision, strategy, and architecture for complex multiparty platforms',
        'AI‑enabled workflow design, advancing productive and responsible use of AI in real products',
        'Design infrastructure: scalable systems, component architecture, and design‑engineering alignment',
        'Humanizing complex systems, making technology genuinely useful and coherent for the people it serves',
        'Operating model definition, shaping how cross‑functional product teams work together',
        'Semantic governance: canonical schemas, contracts, and interface specifications that keep platforms consistent at scale',
      ],
    },
    bio: {
      heading: 'Background',
      items: [
        'Co‑founder at Underline, where I lead product strategy, AI innovation, and design engineering for the first privately funded open‑access fiber network in the US.',
        'Our mission is to make essential infrastructure accessible, competitive, and responsive to real human needs.',
        'My work is built on a foundation in computer science, combined with two decades in product and design leadership. Each engagement aims for technical rigor, empathy, and entrepreneurship.',
        'Across every domain, one consistent idea shapes my approach: critical systems — infrastructure, finance, data — should be accessible to the people who depend on them.',
      ],
    },
    proofStrip: {
      heading: 'Track Record',
      rows: [
        {
          label: 'Previously',
          items: [
            'VP Product, Neighborly (civic fintech)',
            'Co‑Founder & Head of Product, Edge Up Sports × IBM Watson',
          ],
        },
        {
          label: 'Featured In',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Sectors',
          items: ['Infrastructure', 'Fintech', 'Civic Tech', 'Enterprise', 'AI Systems'],
        },
      ],
    },
    domainExperience: {
      heading: 'Domain Experience',
      items: [
        'Telecommunications and network infrastructure',
        'Financial technology and civic fintech',
        'Civic and government technology platforms',
        'AI systems, context engineering, and intelligent workflows',
        'Medical platforms and connected devices',
        'Digital mapping, GIS, and spatial systems',
        'Multimedia, interface, and brand systems',
      ],
    },
    advisory: {
      heading: 'Advisory & Speaking',
      framing:
        'Drawing on two decades across infrastructure, fintech, and AI systems, I occasionally take on a small number of advisory and speaking engagements.',
      items: [
        'Product architecture and strategy',
        'AI product thinking',
        'Design system architecture',
        'Building infrastructure for public benefit',
      ],
    },
    connect: {
      heading: 'Connect',
      items: [
        { text: 'LinkedIn', description: 'for professional conversations', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'GitHub', description: 'for code and collaborations', url: 'https://github.com/beacrea' },
        { text: 'Advisory & speaking', description: 'inquiries via LinkedIn', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'Email', description: 'available upon request', url: null as string | null },
      ],
    },
    doctrinePromo: {
      heading: 'Doctrine',
      description:
        'Positions I’ve taken on how AI‑assisted development is changing the nature of work, tracked with explicit evidence standards, periodic observations, and confidence levels.',
      buttonText: 'View Doctrine →',
    },
  },

  ui: {
    skipLink: 'Skip to main content',
    opensInNewTab: ' (opens in new tab)',
    observeOrganisms: 'Observe organisms',
    showContent: 'Show content',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    languageNav: 'Language',
  },

  doctrine: {
    title: 'Doctrine',
    namePrefix: 'Doctrine: ',
    attribution:
      'Positions I’ve taken on how AI-assisted development is evolving, tracked against real-world evidence.',
    back: '← Back',
    backToPortfolio: '← Back to portfolio',
    backToPortfolioAria: 'Back to portfolio',
    backToDoctrine: '← Back to Doctrine',
    backToDoctrineAria: 'Back to doctrine',
    updated: (date: string) => `Updated ${date}`,
    reviewShort: (cadence: string) => `${cadence} review`,
    reviewFooter: (cadence: string, status: string) => `Review cadence: ${cadence} · Status: ${status}`,
    coreThesis: 'Core Thesis',
    distribution: 'Evidence Confidence Distribution',
    claims: 'Claims',
    claimsCount: (n: number) => `Claims (${n})`,
    viewClaimAria: (num: string, title: string) => `View claim ${num}: ${title}`,
    sources: (n: number) => `${n} ${n === 1 ? 'source' : 'sources'}`,
    signals: (n: number) => `${n} signals`,
    challengesCount: (n: number) => `${n} ${n === 1 ? 'challenge' : 'challenges'}`,
    viewDetails: 'View details →',
    workingDefinitions: 'Working Definitions',
    loading: 'Loading doctrine…',
    loadError: 'Failed to load doctrine data.',
    claimNotFound: 'Claim not found.',
    claimLabel: 'Claim',
    claimNumber: (n: string) => `Claim #${n}`,
    splitFrom: 'Split from',
    splitIn: 'in',
    statement: 'Statement',
    rationale: 'Rationale',
    confidenceLevel: 'Confidence Level',
    confidenceAria: (level: number, max: number) => `Confidence: ${level} of ${max}`,
    supportingSignals: 'Supporting Signals',
    challenges: 'Challenges',
    evidence: 'Evidence',
    evaluationCriteria: 'Evaluation Criteria',
    observations: 'Observations',
    tier: (t: string) => `Tier ${t}`,
    roleCount: (n: number, role: string) => `${n} ${role.toLowerCase()}`,
    definitionAria: (status: string) => `${status} definition`,
    roles: {
      supporting: 'Supporting',
      challenging: 'Challenging',
      contextual: 'Contextual',
    } as Record<string, string>,
    statuses: {
      Proposed: 'Proposed',
      Active: 'Active',
      Emerging: 'Emerging',
      Supported: 'Supported',
      'Strongly supported': 'Strongly supported',
      Contentious: 'Contentious',
      'Refuted (for now)': 'Refuted (for now)',
      Retired: 'Retired',
    } as Record<DoctrineStatus, string>,
  },
};

export type Messages = typeof en;

const de: Messages = {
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
        'Mitgründer von Underline. Dort verantworte ich Produktstrategie, KI‑Innovation und Design Engineering für das erste privat finanzierte Open‑Access‑Glasfasernetz der USA – ein Netz, das allen Anbietern zu gleichen Bedingungen offensteht.',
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

const fr: Messages = {
  meta: {
    title: 'Coty Beasley – Architecte produit, cofondateur d’Underline',
    description:
      'Architecture produit, workflows augmentés par l’IA et design systems pour plateformes complexes. Portfolio de Coty Beasley, cofondateur d’Underline (États-Unis).',
    twitterDescription: 'Architecture produit, workflows augmentés par l’IA et design systems pour plateformes complexes.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Architecte produit, technologue, cofondateur',
      summary:
        'Je veille à ce que les produits complexes fonctionnent comme un tout : stratégie, comportement de l’IA, parcours et règles d’interface s’emboîtent pour que la plateforme puisse grandir sans perdre en lisibilité.',
    },
    capabilities: {
      heading: 'Domaines d’expertise',
      items: [
        'Vision, stratégie et architecture produit pour des plateformes complexes à multiples parties prenantes',
        'L’IA au service du produit : des workflows qui en font un usage productif et responsable',
        'Infrastructure de design : systèmes évolutifs, architecture de composants et articulation étroite entre design et développement',
        'Rendre les systèmes complexes compréhensibles et réellement utiles pour celles et ceux qui les utilisent',
        'Modèles opérationnels : organiser la collaboration des équipes produit transverses',
        'Gouvernance sémantique : schémas de référence, contrats d’interface et spécifications qui assurent la cohérence des grandes plateformes',
      ],
    },
    bio: {
      heading: 'Parcours',
      items: [
        'Cofondateur d’Underline, où je pilote la stratégie produit, l’innovation en IA et le design engineering du premier réseau de fibre optique en accès ouvert financé par des capitaux privés aux États‑Unis — un réseau ouvert à tous les opérateurs aux mêmes conditions.',
        'Notre objectif : des infrastructures essentielles accessibles, ouvertes à la concurrence et pensées pour les besoins réels des personnes.',
        'Mon travail s’appuie sur une formation en informatique et sur vingt ans de responsabilités en produit et en design. J’y associe rigueur technique, empathie et sens de l’entrepreneuriat.',
        'Un fil conducteur relie toutes mes expériences : les systèmes critiques — infrastructures, finance, données — doivent rester accessibles à celles et ceux qui en dépendent.',
      ],
    },
    proofStrip: {
      heading: 'Repères',
      rows: [
        {
          label: 'Auparavant',
          items: [
            'VP Product, Neighborly (fintech pour le financement des collectivités)',
            'Cofondateur & Head of Product, Edge Up Sports (avec IBM Watson)',
          ],
        },
        {
          label: 'Presse',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Secteurs',
          items: ['Infrastructures', 'Fintech', 'Secteur public', 'Entreprise', 'Systèmes d’IA'],
        },
      ],
    },
    domainExperience: {
      heading: 'Expérience sectorielle',
      items: [
        'Télécommunications et infrastructures réseau',
        'Technologies financières, y compris pour le secteur public',
        'Plateformes pour les administrations et les collectivités',
        'Systèmes d’IA, context engineering et workflows intelligents',
        'Plateformes médicales et objets connectés',
        'Cartographie numérique, SIG et systèmes spatiaux',
        'Multimédia, interfaces et identités de marque',
      ],
    },
    advisory: {
      heading: 'Conseil & conférences',
      framing:
        'J’accepte ponctuellement quelques missions de conseil et interventions, en m’appuyant sur vingt ans d’expérience dans les infrastructures, la fintech et les systèmes d’IA.',
      items: [
        'Architecture et stratégie produit',
        'L’IA dans la conception de produits',
        'Architecture de design systems',
        'Des infrastructures d’intérêt général',
      ],
    },
    connect: {
      heading: 'Contact',
      items: [
        { text: 'LinkedIn', description: 'pour les échanges professionnels', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'GitHub', description: 'pour le code et les projets communs', url: 'https://github.com/beacrea' },
        { text: 'Conseil & conférences', description: 'demandes via LinkedIn', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'E‑mail', description: 'sur demande', url: null },
      ],
    },
    doctrinePromo: {
      heading: 'Doctrine',
      description:
        'Mes positions sur la façon dont le développement logiciel assisté par l’IA transforme le travail — avec des critères de preuve explicites, des observations régulières et un niveau de confiance affiché.',
      buttonText: 'Découvrir la doctrine →',
    },
  },

  ui: {
    skipLink: 'Aller au contenu principal',
    opensInNewTab: ' (s’ouvre dans un nouvel onglet)',
    observeOrganisms: 'Observer les organismes',
    showContent: 'Afficher le contenu',
    switchToLight: 'Passer en mode clair',
    switchToDark: 'Passer en mode sombre',
    languageNav: 'Langue',
  },

  doctrine: {
    title: 'Doctrine',
    namePrefix: 'Doctrine : ',
    attribution:
      'Mes positions sur l’évolution du développement logiciel assisté par l’IA, confrontées en continu aux faits.',
    back: '← Retour',
    backToPortfolio: '← Retour au portfolio',
    backToPortfolioAria: 'Retour au portfolio',
    backToDoctrine: '← Retour à la doctrine',
    backToDoctrineAria: 'Retour à la doctrine',
    updated: (date: string) => `Mis à jour le ${date}`,
    reviewShort: (cadence: string) => `Revue ${cadence.toLowerCase()}`,
    reviewFooter: (cadence: string, status: string) => `Cadence de revue : ${cadence} · Statut : ${status}`,
    coreThesis: 'Thèse centrale',
    distribution: 'Répartition des niveaux de confiance',
    claims: 'Affirmations',
    claimsCount: (n: number) => `Affirmations (${n})`,
    viewClaimAria: (num: string, title: string) => `Voir l’affirmation ${num} : ${title}`,
    sources: (n: number) => `${n} source${n > 1 ? 's' : ''}`,
    signals: (n: number) => `${n} signal${n > 1 ? 'aux' : ''}`,
    challengesCount: (n: number) => `${n} objection${n > 1 ? 's' : ''}`,
    viewDetails: 'Voir le détail →',
    workingDefinitions: 'Définitions de travail',
    loading: 'Chargement de la doctrine…',
    loadError: 'Impossible de charger la doctrine.',
    claimNotFound: 'Affirmation introuvable.',
    claimLabel: 'Affirmation',
    claimNumber: (n: string) => `Affirmation nº ${n}`,
    splitFrom: 'Issue de la scission de',
    splitIn: 'en',
    statement: 'Énoncé',
    rationale: 'Justification',
    confidenceLevel: 'Niveau de confiance',
    confidenceAria: (level: number, max: number) => `Confiance : ${level} sur ${max}`,
    supportingSignals: 'Signaux favorables',
    challenges: 'Objections',
    evidence: 'Preuves',
    evaluationCriteria: 'Critères d’évaluation',
    observations: 'Observations',
    tier: (t: string) => `Niveau ${t}`,
    roleCount: (n: number, role: string) => `${n} ${role.toLowerCase()}${n > 1 ? 's' : ''}`,
    definitionAria: (status: string) => `Définition : ${status}`,
    roles: {
      supporting: 'Favorable',
      challenging: 'Contradictoire',
      contextual: 'Contextuelle',
    },
    statuses: {
      Proposed: 'Proposée',
      Active: 'Active',
      Emerging: 'Émergente',
      Supported: 'Étayée',
      'Strongly supported': 'Fortement étayée',
      Contentious: 'Controversée',
      'Refuted (for now)': 'Réfutée (pour l’instant)',
      Retired: 'Retirée',
    },
  },
};

const MESSAGES: Record<Locale, Messages> = { en, de, fr };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale] ?? en;
}

/** Locale-aware long date for ISO `YYYY-MM-DD` strings; passes anything else through. */
export function formatDate(value: string, locale: Locale): string {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return value;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
