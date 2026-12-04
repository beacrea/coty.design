import type { Messages } from './en';

/** French (France, Romandie, Belgium). Transcreated — see content/i18n/TRANSCREATION.md. */
export const fr: Messages = {
  meta: {
    title: 'Coty Beasley — Architecte produit, cofondateur d’Underline',
    description:
      'Architecture produit, flux de travail augmentés par l’IA et systèmes de design pour plateformes complexes. Portfolio de Coty Beasley, cofondateur d’Underline (États-Unis).',
    twitterDescription: 'Architecture produit, flux de travail augmentés par l’IA et systèmes de design pour plateformes complexes.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Architecte produit, technologue, cofondateur',
      summary:
        'Je veille à ce que les produits complexes fonctionnent comme un tout : stratégie, comportement de l’IA, flux de travail et règles d’interface s’emboîtent pour que la plateforme puisse grandir sans perdre en lisibilité.',
    },
    capabilities: {
      heading: 'Domaines d’expertise',
      items: [
        'Vision, stratégie et architecture produit pour des plateformes complexes à multiples parties prenantes',
        'L’IA au service du produit : des flux de travail qui en font un usage productif et responsable',
        'Infrastructure de design : systèmes évolutifs, architecture de composants et articulation étroite entre design et développement',
        'Rendre les systèmes complexes compréhensibles et réellement utiles pour celles et ceux qui les utilisent',
        'Modèles opérationnels : organiser la collaboration des équipes produit transverses',
        'Gouvernance sémantique : schémas de référence, contrats d’interface et spécifications qui assurent la cohérence des grandes plateformes',
      ],
    },
    bio: {
      heading: 'Parcours',
      items: [
        'Cofondateur et Director of Innovation d’Underline. Dans un rôle de type skunkworks, exercé de façon autonome en marge des activités principales, je développe de nouvelles technologies, produits et services sur le premier réseau de fibre optique en accès ouvert financé par des capitaux privés aux États‑Unis : stratégie produit, recherche et développement en IA, design produit et design engineering. Auparavant, j’ai dirigé le produit d’Underline pendant plus de cinq ans.',
        'Notre objectif : des infrastructures essentielles accessibles, ouvertes à la concurrence et pensées pour les besoins réels des personnes.',
        'Mon travail s’appuie sur une formation en informatique et sur deux décennies de responsabilités en produit et en design. J’y associe rigueur technique, empathie et sens de l’entrepreneuriat.',
        'Un fil conducteur relie toutes mes expériences : les systèmes critiques — infrastructures, finance, données — doivent rester accessibles à celles et ceux qui en dépendent.',
      ],
    },
    proofStrip: {
      heading: 'Repères',
      rows: [
        {
          label: 'Auparavant',
          items: [
            'VP Product, Neighborly (fintech civique, obligations municipales)',
            'Cofondateur & Head of Product, Edge Up Sports (avec IBM Watson)',
          ],
        },
        {
          label: 'Presse',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Secteurs',
          items: ['Infrastructures', 'Fintech', 'Civic tech', 'Entreprise', 'Systèmes d’IA'],
        },
      ],
    },
    domainExperience: {
      heading: 'Expérience sectorielle',
      items: [
        'Télécommunications et infrastructures réseau',
        'Technologies financières et fintech civique',
        'Plateformes de civic tech et pour les administrations',
        'Systèmes d’IA, context engineering et flux de travail intelligents',
        'Plateformes médicales et objets connectés',
        'Cartographie numérique, SIG et systèmes spatiaux',
        'Multimédia, interfaces et identités de marque',
      ],
    },
    advisory: {
      heading: 'Conseil & conférences',
      framing:
        'J’accepte ponctuellement quelques missions de conseil et interventions, en m’appuyant sur deux décennies d’expérience dans les infrastructures, la fintech et les systèmes d’IA.',
      items: [
        'Architecture et stratégie produit',
        'L’IA dans la conception de produits',
        'Architecture de systèmes de design',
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
