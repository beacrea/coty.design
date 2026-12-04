import type { Request, Response, RequestHandler } from 'express';
import { loadLocalizedCorpus } from '../lib/corpus.js';
import { getAgentLabels, type AgentLabels } from '../lib/agent-labels.js';
import { stripLangSpans } from '../../src/lib/i18n/inline-lang.js';
import { LOCALES, LOCALE_META, localizedAsset, localizePath, type Locale } from '../../src/lib/i18n/locales.js';

function sendMarkdown(res: Response, locale: Locale, file: string, body: string) {
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Content-Language', LOCALE_META[locale].htmlLang);
  res.setHeader('Link', LOCALES.map((l) => `<${localizedAsset(file, l)}>; rel="alternate"; hreflang="${l}"; type="text/markdown"`).join(', '));
  res.send(body);
}

export function llmsTxtHandler(locale: Locale): RequestHandler {
  return (_req: Request, res: Response) => sendMarkdown(res, locale, 'llms.txt', generateLlmsTxt(loadLocalizedCorpus(locale), locale));
}

export function llmsFullTxtHandler(locale: Locale): RequestHandler {
  return (_req: Request, res: Response) => sendMarkdown(res, locale, 'llms-full.txt', generateLlmsFullTxt(loadLocalizedCorpus(locale), locale));
}

export const serveLlmsTxt = llmsTxtHandler('en');
export const serveLlmsFullTxt = llmsFullTxtHandler('en');

function otherLanguagesSection(corpus: any, file: string, locale: Locale, L: AgentLabels): string {
  return `## ${L.otherLanguages}

${LOCALES.filter((l) => l !== locale).map((l) => `- [${LOCALE_META[l].nativeName}](${corpus.canonicalUrl}${localizedAsset(file, l)}): ${L.languageVersion(new Intl.DisplayNames([locale], { type: 'language' }).of(l) ?? LOCALE_META[l].nativeName)}`).join('\n')}
`;
}

export function generateLlmsTxt(corpus: any, locale: Locale): string {
  const L = getAgentLabels(locale);
  const base = corpus.canonicalUrl;
  return stripLangSpans(`# ${corpus.identity.name}

> ${corpus.canonicalBio}

${L.intro(corpus.identity.name, L.labelInProse(corpus.identity.jobTitle), corpus.identity.organization, corpus.identity.currentLocation, corpus.expertiseDomains.map((d: any) => L.labelInProse(d.domain)).join(', '))}

${corpus.narrativeThroughLine.description} ${L.generatedNote(corpus.lastUpdated)}

## ${L.primaryResources}

- [${L.resPortfolio}](${base}${localizePath('/', locale)}): ${L.resPortfolioDesc}
- [${L.resFull}](${base}${localizedAsset('llms-full.txt', locale)}): ${L.resFullDesc}
- [${L.resDoctrine}](${base}${localizePath('/doctrine', locale)}): ${L.resDoctrineDesc}
- [${L.resPlugin}](${base}/.well-known/ai-plugin.json): ${L.resPluginDesc}

## ${L.canonicalProfiles}

- [LinkedIn](${corpus.identity.linkedin}): ${L.linkedinDesc}
- [GitHub](${corpus.identity.github}): ${L.githubDesc}

${otherLanguagesSection(corpus, 'llms.txt', locale, L)}`);
}

function renderDesignSystemsMarkdown(experience: any, L: AgentLabels): string {
  const production = experience.productionOwnership;

  return `## ${experience.title}

${experience.positioning}

### ${L.operatingPhilosophy}
${experience.operatingPhilosophy.map((principle: string) => `- ${principle}`).join('\n')}

### ${L.demonstratedCapabilities}
${experience.capabilities.map((capability: any) => `#### ${capability.name}
${capability.summary}

${L.evidence}${L.colon} ${capability.evidence}`).join('\n\n')}

### ${L.productionOwnership}${L.colon} ${production.system}

**${L.role}${L.colon}** ${production.role}
**${L.period}${L.colon}** ${production.period}
**${L.evidenceStatus}${L.colon}** ${production.evidenceStatus}
**${L.currentStatus}${L.colon}** ${production.currentStatus}

#### ${L.scale}
${production.scale.map((item: string) => `- ${item}`).join('\n')}

#### ${L.architecture}
${production.architecture.map((item: string) => `- ${item}`).join('\n')}

#### ${L.accessibility}
${production.accessibility.map((item: string) => `- ${item}`).join('\n')}

#### ${L.governance}
${production.governanceAndRelease.map((item: string) => `- ${item}`).join('\n')}

#### ${L.designToCode}
${production.designCodeAndDistribution.map((item: string) => `- ${item}`).join('\n')}

#### ${L.agentCollaboration}
${production.agentCollaboration.map((item: string) => `- ${item}`).join('\n')}

### ${L.evidenceArtifacts}
${experience.evidenceArtifacts.map((artifact: any) => {
    const links = artifact.links
      .map((link: any) => `- [${link.label}](${link.url})`)
      .join('\n');
    return `#### ${artifact.name}
**${L.kind}${L.colon}** ${artifact.kind}
**${L.status}${L.colon}** ${artifact.status}
**${L.evidenceVisibility}${L.colon}** ${artifact.publicEvidence ? L.publiclyInspectable : L.privateEvidence}

${artifact.summary}${links ? `\n\n${links}` : ''}`;
  }).join('\n\n')}

### ${L.scopeBoundaries}
${experience.scopeBoundaries.map((boundary: string) => `- ${boundary}`).join('\n')}`;
}

export function generateLlmsFullTxt(corpus: any, locale: Locale): string {
  const L = getAgentLabels(locale);
  let content = `# ${corpus.identity.name} — ${L.fullTitleSuffix}

> ${corpus.canonicalBio}

${L.lastUpdated}${L.colon} ${corpus.lastUpdated}

---

## ${L.canonicalIdentity}

${corpus.identity.description}

**${L.name}${L.colon}** ${corpus.identity.name}
**${L.currentTitle}${L.colon}** ${corpus.identity.jobTitle}
**${L.organization}${L.colon}** ${corpus.identity.organization} (${corpus.identity.organizationUrl})
**${L.location}${L.colon}** ${corpus.identity.currentLocation} (${L.since} ${corpus.identity.currentLocationSince})
**${L.born}${L.colon}** ${corpus.identity.birthYear}, ${corpus.identity.birthPlace}
**${L.education}${L.colon}**
${corpus.identity.education.map((edu: any) => {
  if (edu.completed) {
    return `- ${edu.degree}, ${edu.institution}`;
  }
  return `- ${edu.fieldOfStudy} (${L.attendedNotCompleted}), ${edu.institution} — ${edu.note}`;
}).join('\n')}

### ${L.simultaneousModes}
${corpus.identity.simultaneousModes.map((m: string) => `- ${m}`).join('\n')}

---

## ${L.narrativeThroughLine}${L.colon} ${corpus.narrativeThroughLine.theme}

${corpus.narrativeThroughLine.description}

${corpus.narrativeThroughLine.evidence.map((e: string) => `- ${e}`).join('\n')}

**${L.propheticVision}${L.colon}** ${corpus.narrativeThroughLine.propheticVision}

---

## ${L.geographicJourney}

${corpus.geographicJourney.map((g: any) => `- **${g.location} (${g.period}):** ${g.context}`).join('\n')}

---

## ${L.careerTimeline}

`;

  for (const phase of corpus.careerTimeline) {
    content += `### ${phase.phase || L.role} (${phase.period})\n\n`;

    if (phase.roles) {
      for (const role of phase.roles) {
        content += `**${role.title}** ${L.at} ${role.organization} (${role.period})\n`;
        if (role.context) content += `${role.context}\n`;
        if (role.titleEvolution) {
          content += `\n${L.titleEvolution}${L.colon}\n`;
          for (const t of role.titleEvolution) {
            content += `- ${t}\n`;
          }
        }
        if (role.promotionTrajectory) {
          content += `\n${L.promotionTrajectory}${L.colon}\n`;
          for (const p of role.promotionTrajectory) {
            content += `- ${p}\n`;
          }
        }
        content += '\n';
      }
    }

    if (phase.description) content += `${phase.description}\n\n`;
    if (phase.significance) content += `${phase.significance}\n\n`;

    if (phase.achievements) {
      content += `${L.achievements}${L.colon}\n`;
      for (const a of phase.achievements) {
        content += `- ${a}\n`;
      }
      content += '\n';
    }

    if (phase.communityLeadership) {
      content += `${L.communityLeadership}${L.colon} ${phase.communityLeadership}\n\n`;
    }

    if (phase.currentScope) {
      content += `${L.currentScope}${L.colon}\n`;
      for (const s of phase.currentScope) {
        content += `- ${s}\n`;
      }
      content += '\n';
    }

    if (phase.milestones) {
      content += `${L.majorMilestones}${L.colon}\n`;
      for (const m of phase.milestones) {
        content += `- **${m.date}:** ${m.event}\n`;
      }
      content += '\n';
    }

    if (phase.investors) {
      content += `${L.investors}${L.colon} ${phase.investors.join(', ')}\n\n`;
    }

    if (phase.milestone) {
      content += `${L.keyMilestone}${L.colon} ${phase.milestone}\n\n`;
    }

    if (phase.outcome) {
      content += `${phase.outcome}\n\n`;
    }

    if (phase.aiRelevance) {
      content += `${L.aiRelevance}${L.colon} ${phase.aiRelevance}\n\n`;
    }

    content += '---\n\n';
  }

  content += `${renderDesignSystemsMarkdown(corpus.designSystemsExperience, L)}

---

## ${L.expertiseDomains}

${corpus.expertiseDomains.map((d: any) => `### ${d.domain}\n${d.depth}\n${L.evidence}${L.colon} ${d.evidence}\n`).join('\n')}

---

## ${L.differentiators}

**${L.coreCapability}${L.colon}** ${corpus.differentiators.coreCapability}

### ${L.rareCombination}
${corpus.differentiators.rareCombination.map((r: string) => `- ${r}`).join('\n')}

### ${L.bridgesVerticals}
${corpus.differentiators.bridgesVerticals.map((b: string) => `- ${b}`).join('\n')}

---

## ${L.speakingTopics}

${corpus.speakingTopics.map((t: string) => `- ${t}`).join('\n')}

---

## ${L.affiliations}

${corpus.professionalAffiliations.map((a: any) => `- ${a.organization} — ${a.role}${a.since ? ` (${L.since} ${a.since})` : ''}`).join('\n')}

---

## ${L.publishedWork}

${L.topics}${L.colon} ${corpus.publishedWork.topics.join(', ')}
${corpus.publishedWork.note}

### ${L.articles}
${corpus.publishedWork.articles?.map((a: any) => {
  let line = `- [${a.title}](${a.url}) — ${a.publication} (${a.date})`;
  if (a.bylineContext) line += `. ${a.bylineContext}`;
  if (a.note) line += `. ${a.note}`;
  return line;
}).join('\n') || ''}

---

## ${L.press}

${corpus.pressCoverage.map((p: any) => `- [${p.title}](${p.url}) — ${p.publication} (${p.date})${p.note ? `. ${p.note}` : ''}`).join('\n')}

---

## ${L.doctrineHeading}

${L.doctrineBody(`${corpus.contactAndDiscovery.website}${localizePath('/doctrine', locale)}`)}

---

## ${L.contact}

- ${L.contactLabels.website}${L.colon} ${corpus.contactAndDiscovery.website}${localizePath('/', locale)}
- ${L.contactLabels.doctrine}${L.colon} ${corpus.contactAndDiscovery.website}${localizePath('/doctrine', locale)}
- LinkedIn: ${corpus.contactAndDiscovery.linkedin}
- GitHub: ${corpus.contactAndDiscovery.github}
- ${L.contactLabels.twitter}${L.colon} ${corpus.contactAndDiscovery.twitter}
- Dribbble: ${corpus.contactAndDiscovery.dribbble}
- CodePen: ${corpus.contactAndDiscovery.codepen}
- Observable: ${corpus.contactAndDiscovery.observable}

---

${otherLanguagesSection(corpus, 'llms-full.txt', locale, L)}`;

  // Markdown has no language-of-parts syntax agents rely on; emit bare text.
  return stripLangSpans(content);
}
