import type { Messages } from './en';

/**
 * Dutch (Netherlands/Amsterdam; readable in Flanders). Transcreated — see
 * content/i18n/TRANSCREATION.md. Direct, understated register ("doe maar
 * normaal"); reader addressed as "je"; quotes “…”, no space before ; : ! ?.
 */
export const nl: Messages = {
  meta: {
    title: 'Coty Beasley – productarchitect en medeoprichter van Underline',
    description:
      'Productarchitectuur, AI-ondersteunde workflows en designsystems voor complexe platformen. Portfolio van Coty Beasley, medeoprichter van Underline (VS).',
    twitterDescription: 'Productarchitectuur, AI-ondersteunde workflows en designsystems voor complexe platformen.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Productarchitect, technoloog, medeoprichter',
      summary:
        'Ik zorg dat complexe producten als geheel kloppen: strategie, AI‑gedrag, workflows en interfaceregels sluiten op elkaar aan, zodat een platform kan groeien zonder onoverzichtelijk te worden.',
    },
    capabilities: {
      heading: 'Waar ik aan werk',
      items: [
        'Productvisie, strategie en architectuur voor complexe platformen met veel partijen',
        'AI in echte producten: workflows die AI productief en verantwoord inzetten',
        'Design‑infrastructuur: schaalbare systemen, componentarchitectuur en nauwe samenwerking tussen design en engineering',
        'Complexe systemen begrijpelijk en echt bruikbaar maken voor de mensen die ermee werken',
        'Operating models: hoe multidisciplinaire productteams samenwerken',
        'Semantische governance: vaste schema’s, interfacecontracten en specificaties die ook grote platformen consistent houden',
      ],
    },
    bio: {
      heading: 'Achtergrond',
      items: [
        'Medeoprichter en Director of Innovation bij Underline. In een skunkworks-rol, autonoom en los van de kernactiviteiten, ontwikkel ik nieuwe technologieën, producten en diensten op het eerste particulier gefinancierde open‑access glasvezelnetwerk in de VS: van productstrategie en AI-onderzoek en -ontwikkeling tot productdesign en design engineering. Daarvoor leidde ik ruim vijf jaar het product bij Underline.',
        'Ons doel: basisinfrastructuur die toegankelijk is, echte concurrentie mogelijk maakt en aansluit op wat mensen werkelijk nodig hebben.',
        'Mijn basis is informatica, aangevuld met twintig jaar leidinggeven in product en design. Ik combineer technische grondigheid met empathie en ondernemerschap.',
        'Eén gedachte loopt door al mijn werk: kritieke systemen – infrastructuur, financiën, data – moeten toegankelijk zijn voor de mensen die ervan afhankelijk zijn.',
      ],
    },
    proofStrip: {
      heading: 'Trackrecord',
      rows: [
        {
          label: 'Eerder',
          items: [
            'VP Product, Neighborly (fintech voor gemeentelijke financiering)',
            'Medeoprichter & Head of Product, Edge Up Sports (met IBM Watson)',
          ],
        },
        {
          label: 'In de media',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Sectoren',
          items: ['Infrastructuur', 'Fintech', 'Publieke sector', 'Enterprise', 'AI‑systemen'],
        },
      ],
    },
    domainExperience: {
      heading: 'Sectorervaring',
      items: [
        'Telecommunicatie en netwerkinfrastructuur',
        'Financiële technologie, ook voor de publieke sector',
        'Platformen voor overheden en gemeenten',
        'AI‑systemen, context engineering en slimme workflows',
        'Medische platformen en verbonden apparaten',
        'Digitale cartografie, GIS en ruimtelijke systemen',
        'Multimedia, interfaces en merksystemen',
      ],
    },
    advisory: {
      heading: 'Advies & lezingen',
      framing:
        'Af en toe neem ik een beperkt aantal adviesopdrachten en lezingen aan, op basis van twintig jaar ervaring in infrastructuur, fintech en AI‑systemen.',
      items: [
        'Productarchitectuur en strategie',
        'AI in productontwikkeling',
        'Architectuur van designsystems',
        'Infrastructuur in het publieke belang',
      ],
    },
    connect: {
      heading: 'Contact',
      items: [
        { text: 'LinkedIn', description: 'voor professionele contacten', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'GitHub', description: 'voor code en samenwerking', url: 'https://github.com/beacrea' },
        { text: 'Advies & lezingen', description: 'aanvragen via LinkedIn', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'E‑mail', description: 'op aanvraag', url: null },
      ],
    },
    doctrinePromo: {
      heading: 'Doctrine',
      description:
        'Mijn stellingen over hoe AI‑ondersteunde softwareontwikkeling het werk verandert – met expliciete bewijscriteria, periodieke observaties en een zichtbaar betrouwbaarheidsniveau.',
      buttonText: 'Bekijk de doctrine →',
    },
  },

  ui: {
    skipLink: 'Naar de hoofdinhoud',
    opensInNewTab: ' (opent in nieuw tabblad)',
    observeOrganisms: 'Organismen bekijken',
    showContent: 'Inhoud tonen',
    switchToLight: 'Naar lichte modus',
    switchToDark: 'Naar donkere modus',
    languageNav: 'Taal',
  },

  doctrine: {
    title: 'Doctrine',
    namePrefix: 'Doctrine: ',
    attribution:
      'Mijn stellingen over de richting van AI-ondersteunde softwareontwikkeling, voortdurend getoetst aan de praktijk.',
    back: '← Terug',
    backToPortfolio: '← Terug naar portfolio',
    backToPortfolioAria: 'Terug naar portfolio',
    backToDoctrine: '← Terug naar de doctrine',
    backToDoctrineAria: 'Terug naar de doctrine',
    updated: (date: string) => `Bijgewerkt op ${date}`,
    reviewShort: (cadence: string) => `Herzien ${cadence.toLowerCase()}`,
    reviewFooter: (cadence: string, status: string) => `Herzieningsritme: ${cadence} · Status: ${status}`,
    coreThesis: 'Kernthese',
    distribution: 'Verdeling van het betrouwbaarheidsniveau',
    claims: 'Stellingen',
    claimsCount: (n: number) => `Stellingen (${n})`,
    viewClaimAria: (num: string, title: string) => `Bekijk stelling ${num}: ${title}`,
    sources: (n: number) => `${n} ${n === 1 ? 'bron' : 'bronnen'}`,
    signals: (n: number) => `${n} ${n === 1 ? 'signaal' : 'signalen'}`,
    challengesCount: (n: number) => `${n} ${n === 1 ? 'tegenargument' : 'tegenargumenten'}`,
    viewDetails: 'Details bekijken →',
    workingDefinitions: 'Werkdefinities',
    loading: 'Doctrine wordt geladen…',
    loadError: 'De doctrine kon niet worden geladen.',
    claimNotFound: 'Stelling niet gevonden.',
    claimLabel: 'Stelling',
    claimNumber: (n: string) => `Stelling ${n}`,
    splitFrom: 'Afgesplitst van',
    splitIn: 'in',
    statement: 'Kernbewering',
    rationale: 'Onderbouwing',
    confidenceLevel: 'Betrouwbaarheidsniveau',
    confidenceAria: (level: number, max: number) => `Betrouwbaarheid: ${level} van ${max}`,
    supportingSignals: 'Ondersteunende signalen',
    challenges: 'Tegenargumenten',
    evidence: 'Bewijs',
    evaluationCriteria: 'Evaluatiecriteria',
    observations: 'Observaties',
    tier: (t: string) => `Niveau ${t}`,
    roleCount: (n: number, role: string) => `${n} ${role.toLowerCase()}`,
    definitionAria: (status: string) => `Definitie: ${status}`,
    roles: {
      supporting: 'Ondersteunend',
      challenging: 'Weerleggend',
      contextual: 'Contextueel',
    },
    statuses: {
      Proposed: 'Voorgesteld',
      Active: 'Actief',
      Emerging: 'Opkomend',
      Supported: 'Ondersteund',
      'Strongly supported': 'Sterk ondersteund',
      Contentious: 'Omstreden',
      'Refuted (for now)': 'Voorlopig weerlegd',
      Retired: 'Ingetrokken',
    },
  },
};
