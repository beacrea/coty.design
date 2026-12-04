import type { Messages } from './en';

/** Spanish (neutral international, Latin America and Spain). Transcreated — see content/i18n/TRANSCREATION.md. */
export const es: Messages = {
  meta: {
    title: 'Coty Beasley, arquitecto de producto y cofundador de Underline',
    description:
      'El buen diseño aporta claridad a lo complejo y hace que la tecnología sea útil de verdad. Portafolio de liderazgo en diseño y producto.',
    twitterDescription: 'El buen diseño aporta claridad a lo complejo y hace que la tecnología sea útil de verdad.',
    doctrineTitleSuffix: 'Coty Beasley',
  },

  site: {
    opener: {
      name: 'Coty Beasley',
      role: 'Arquitecto de producto, tecnólogo y cofundador',
      summary:
        'Defino cómo encajan las piezas de productos complejos: alineo la estrategia, el comportamiento de la IA, los flujos de trabajo y las reglas de interfaz para que las plataformas crezcan sin perder claridad.',
    },
    capabilities: {
      heading: 'En qué trabajo',
      items: [
        'Visión de producto, estrategia y arquitectura para plataformas complejas con múltiples partes interesadas',
        'Diseño de flujos de trabajo con IA, para impulsar un uso productivo y responsable de la IA en productos reales',
        'Infraestructura de diseño: sistemas escalables, arquitectura de componentes y alineación entre diseño e ingeniería',
        'Humanizar sistemas complejos, para que la tecnología resulte realmente útil y coherente para las personas a las que sirve',
        'Definición del modelo operativo: cómo colaboran los equipos de producto de distintas disciplinas',
        'Gobernanza semántica: esquemas canónicos, contratos y especificaciones de interfaz que mantienen la coherencia de las plataformas a gran escala',
      ],
    },
    bio: {
      heading: 'Perfil',
      items: [
        'Cofundador y Director of Innovation en Underline. Dirijo un skunkworks (trabajo de innovación en gran medida autónomo, al margen de la operación diaria) centrado en nuevas tecnologías, productos y servicios sobre la primera red de fibra óptica de acceso abierto de EE. UU. con financiación privada: abarca estrategia de producto, investigación y desarrollo en IA, diseño de producto e ingeniería de diseño. Antes, dirigí el producto en Underline durante más de cinco años.',
        'Nuestra misión es que la infraestructura esencial sea accesible, competitiva y responda a necesidades humanas reales.',
        'Mi trabajo parte de una formación en informática, a la que se suman dos décadas de liderazgo en producto y diseño. En cada proyecto busco rigor técnico, empatía y espíritu emprendedor.',
        'En todos los ámbitos, una misma idea orienta mi enfoque: los sistemas críticos —infraestructura, finanzas, datos— deben ser accesibles para las personas que dependen de ellos.',
      ],
    },
    proofStrip: {
      heading: 'Trayectoria',
      rows: [
        {
          label: 'Antes',
          items: [
            'VP Product, Neighborly (fintech cívica)',
            'Cofundador y Head of Product, Edge Up Sports (con IBM Watson)',
          ],
        },
        {
          label: 'En los medios',
          items: ['Wired', 'Fast Company', 'Bloomberg', 'NBC News', 'Forbes', 'NPR'],
        },
        {
          label: 'Sectores',
          items: ['Infraestructura', 'Fintech', 'Tecnología cívica', 'Software empresarial', 'Sistemas de IA'],
        },
      ],
    },
    domainExperience: {
      heading: 'Experiencia sectorial',
      items: [
        'Telecomunicaciones e infraestructura de redes',
        'Tecnología financiera y fintech cívica',
        'Plataformas de tecnología cívica y gubernamental',
        'Sistemas de IA, context engineering y flujos de trabajo inteligentes',
        'Plataformas médicas y dispositivos conectados',
        'Cartografía digital, SIG y sistemas espaciales',
        'Sistemas multimedia, de interfaz y de marca',
      ],
    },
    advisory: {
      heading: 'Asesoría y conferencias',
      framing:
        'Con dos décadas de experiencia en infraestructura, fintech y sistemas de IA, acepto ocasionalmente un número reducido de asesorías y conferencias.',
      items: [
        'Arquitectura y estrategia de producto',
        'La IA en el desarrollo de productos',
        'Arquitectura de sistemas de diseño',
        'Infraestructura de interés público',
      ],
    },
    connect: {
      heading: 'Contacto',
      items: [
        { text: 'LinkedIn', description: 'para conversaciones profesionales', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'GitHub', description: 'para código y colaboraciones', url: 'https://github.com/beacrea' },
        { text: 'Asesoría y conferencias', description: 'solicitudes por LinkedIn', url: 'https://linkedin.com/in/cbeasley0' },
        { text: 'Correo electrónico', description: 'disponible previa solicitud', url: null },
      ],
    },
    doctrinePromo: {
      heading: 'Doctrina',
      description:
        'Posiciones que he adoptado sobre cómo el desarrollo asistido por IA está cambiando la naturaleza del trabajo, con criterios de evidencia explícitos, observaciones periódicas y niveles de confianza.',
      buttonText: 'Ver la doctrina →',
    },
  },

  ui: {
    skipLink: 'Ir al contenido principal',
    opensInNewTab: ' (se abre en una pestaña nueva)',
    observeOrganisms: 'Observar organismos',
    showContent: 'Mostrar contenido',
    switchToLight: 'Cambiar al modo claro',
    switchToDark: 'Cambiar al modo oscuro',
    languageNav: 'Idioma',
  },

  doctrine: {
    title: 'Doctrina',
    namePrefix: 'Doctrina: ',
    attribution:
      'Posiciones que he adoptado sobre la evolución del desarrollo asistido por IA, contrastadas con evidencia del mundo real.',
    back: '← Volver',
    backToPortfolio: '← Volver al portafolio',
    backToPortfolioAria: 'Volver al portafolio',
    backToDoctrine: '← Volver a la doctrina',
    backToDoctrineAria: 'Volver a la doctrina',
    updated: (date: string) => `Actualización: ${date}`,
    reviewShort: (cadence: string) => `Revisión ${cadence.toLowerCase()}`,
    reviewFooter: (cadence: string, status: string) => `Frecuencia de revisión: ${cadence} · Estado: ${status}`,
    coreThesis: 'Tesis central',
    distribution: 'Distribución de la confianza en la evidencia',
    claims: 'Tesis',
    claimsCount: (n: number) => `Tesis (${n})`,
    viewClaimAria: (num: string, title: string) => `Ver la tesis ${num}: ${title}`,
    sources: (n: number) => `${n} ${n === 1 ? 'fuente' : 'fuentes'}`,
    signals: (n: number) => `${n} ${n === 1 ? 'señal' : 'señales'}`,
    challengesCount: (n: number) => `${n} ${n === 1 ? 'objeción' : 'objeciones'}`,
    viewDetails: 'Ver detalles →',
    workingDefinitions: 'Definiciones de trabajo',
    loading: 'Cargando la doctrina…',
    loadError: 'No se pudieron cargar los datos de la doctrina.',
    claimNotFound: 'No se encontró la tesis.',
    claimLabel: 'Tesis',
    claimNumber: (n: string) => `Tesis n.º ${n}`,
    splitFrom: 'Separada de',
    splitIn: 'en',
    statement: 'Enunciado',
    rationale: 'Fundamentación',
    confidenceLevel: 'Nivel de confianza',
    confidenceAria: (level: number, max: number) => `Confianza: ${level} de ${max}`,
    supportingSignals: 'Señales a favor',
    challenges: 'Objeciones',
    evidence: 'Evidencia',
    evaluationCriteria: 'Criterios de evaluación',
    observations: 'Observaciones',
    tier: (t: string) => `Nivel ${t}`,
    roleCount: (n: number, role: string) => `${n} ${role.toLowerCase()}`,
    definitionAria: (status: string) => `Definición: ${status}`,
    roles: {
      supporting: 'A favor',
      challenging: 'En contra',
      contextual: 'De contexto',
    },
    statuses: {
      Proposed: 'Propuesta',
      Active: 'Activa',
      Emerging: 'Emergente',
      Supported: 'Respaldada',
      'Strongly supported': 'Sólidamente respaldada',
      Contentious: 'Controvertida',
      'Refuted (for now)': 'Refutada (por ahora)',
      Retired: 'Retirada',
    },
  },
};
