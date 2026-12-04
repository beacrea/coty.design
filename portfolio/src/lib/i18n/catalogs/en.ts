/**
 * English UI catalog — the source of truth. `Messages` is inferred from it, so
 * every other catalog must have exactly this shape (a missing key is a type
 * error). Conventions: see content/i18n/TRANSCREATION.md.
 */
export type DoctrineStatus =
  | 'Proposed'
  | 'Active'
  | 'Emerging'
  | 'Supported'
  | 'Strongly supported'
  | 'Contentious'
  | 'Refuted (for now)'
  | 'Retired';

export const en = {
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
        'Co‑founder and Director of Innovation at Underline. I run a skunkworks for new technologies, products, and services built on the first privately funded open‑access fiber network in the US, spanning product strategy, AI R&D, product design, and design engineering. Before that, I led product at Underline for more than five years.',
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
