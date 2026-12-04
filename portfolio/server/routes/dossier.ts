import type { Request, Response } from 'express';
import { loadLocalizedCorpus } from '../lib/corpus.js';
import { getAgentLabels, type AgentLabels } from '../lib/agent-labels.js';
import { langSpansToHtml, stripLangSpans } from '../../src/lib/i18n/inline-lang.js';
import { LOCALES, LOCALE_META, localizePath, localizedAsset, type Locale } from '../../src/lib/i18n/locales.js';

export function serveDossier(_req: Request, res: Response, locale: Locale = 'en') {
  const html = renderDossierHtml(locale);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Language', LOCALE_META[locale].htmlLang);
  res.setHeader('X-Content-Source', 'agent-dossier');
  res.send(html);
}

/**
 * Full dossier HTML. Language-of-parts spans become <span lang> in <body>;
 * <head> (meta content, JSON-LD) gets bare text.
 */
export function renderDossierHtml(locale: Locale): string {
  const corpus = loadLocalizedCorpus(locale);
  const L = getAgentLabels(locale);
  const html = buildDossierHtml(corpus, buildJsonLd(corpus, locale, L), locale, L);
  const bodyAt = html.indexOf('<body>');
  return stripLangSpans(html.slice(0, bodyAt)) + langSpansToHtml(html.slice(bodyAt));
}

function buildJsonLd(corpus: any, locale: Locale, L: AgentLabels) {
  const pageUrl = `${corpus.canonicalUrl}${localizePath('/', locale)}`;
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${corpus.canonicalUrl}/#profilepage`,
    "url": pageUrl,
    "inLanguage": LOCALE_META[locale].htmlLang,
    "name": corpus.identity.name,
    "dateModified": corpus.lastUpdated,
    "mainEntity": {
      "@type": "Person",
      "@id": `${corpus.canonicalUrl}/#person`,
      "name": corpus.identity.name,
      "jobTitle": corpus.identity.jobTitle,
      "description": corpus.identity.description,
      "url": corpus.canonicalUrl,
      "image": `${corpus.canonicalUrl}/og-image.png`,
      "birthPlace": {
        "@type": "Place",
        "name": corpus.identity.birthPlace
      },
      "homeLocation": {
        "@type": "Place",
        "name": corpus.identity.currentLocation
      },
      "alumniOf": corpus.identity.education.map((edu: any) => ({
        "@type": "CollegeOrUniversity",
        "name": edu.institution
      })),
      "hasCredential": corpus.identity.education
        .filter((edu: any) => edu.completed && edu.degree)
        .map((edu: any) => ({
          "@type": "EducationalOccupationalCredential",
          "credentialCategory": edu.degree
        })),
      "worksFor": {
        "@type": "Organization",
        "name": corpus.identity.organization,
        "url": corpus.identity.organizationUrl,
        "description": L.worksForDescription
      },
      "hasOccupation": {
        "@type": "Occupation",
        "name": corpus.identity.jobTitle,
        "occupationalCategory": L.occupationalCategory
      },
      "knowsAbout": corpus.expertiseDomains.map((d: any) => ({
        "@type": "Thing",
        "name": d.domain,
        "description": d.depth
      })),
      "sameAs": [
        corpus.identity.linkedin,
        corpus.identity.github,
        corpus.contactAndDiscovery.twitter,
        corpus.contactAndDiscovery.dribbble,
        corpus.contactAndDiscovery.codepen,
        corpus.contactAndDiscovery.observable
      ].filter(Boolean),
      "memberOf": corpus.professionalAffiliations.map((a: any) => ({
        "@type": "Organization",
        "name": a.organization,
        "roleName": a.role
      }))
    }
  };
}

function buildDossierHtml(corpus: any, jsonLd: any, locale: Locale, L: AgentLabels): string {
  // Cited titles and publication names stay in their original (English) form.
  const en = locale === 'en' ? '' : ' lang="en"';
  const pageUrl = `${corpus.canonicalUrl}${localizePath('/', locale)}`;
  return `<!DOCTYPE html>
<html lang="${LOCALE_META[locale].htmlLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${corpus.identity.name} — ${L.htmlTitleSuffix}</title>
  <meta name="description" content="${corpus.canonicalBio}">
  <meta name="author" content="${corpus.identity.name}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${pageUrl}">
  ${LOCALES.map((l) => `<link rel="alternate" hreflang="${l}" href="${corpus.canonicalUrl}${localizePath('/', l)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${corpus.canonicalUrl}/">
  <link rel="alternate" type="text/markdown" href="${localizedAsset('llms.txt', locale)}">
  <meta property="og:type" content="profile">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:locale" content="${LOCALE_META[locale].ogLocale}">
  <meta property="og:title" content="${corpus.identity.name} — ${corpus.identity.jobTitle}">
  <meta property="og:description" content="${corpus.canonicalBio}">
  <meta property="og:image" content="${corpus.canonicalUrl}/og-image.png">
  <meta name="last-modified" content="${corpus.lastUpdated}">
  <script type="application/ld+json">${JSON.stringify(jsonLd, null, 2)}</script>
</head>
<body>
  <article>
    <header>
      <h1>${corpus.identity.name}</h1>
      <p><strong>${corpus.identity.jobTitle}</strong> ${L.at} <a href="${corpus.identity.organizationUrl}">${corpus.identity.organization}</a></p>
      <p>${corpus.canonicalBio}</p>
      <p>${L.basedIn}${L.colon} ${corpus.identity.currentLocation} (${L.since} ${corpus.identity.currentLocationSince}) · <a href="${corpus.canonicalUrl}">${corpus.canonicalUrl}</a> · <a href="${corpus.identity.linkedin}">LinkedIn</a> · <a href="${corpus.identity.github}">GitHub</a></p>
      <p><em>${L.lastUpdated}${L.colon} ${corpus.lastUpdated}</em></p>
    </header>

    <section>
      <h2>${L.education}</h2>
      ${corpus.identity.education.map((edu: any) => {
        if (edu.completed) {
          return `<p>${edu.degree}, ${edu.institution}</p>`;
        }
        return `<p>${edu.fieldOfStudy} (${L.attendedNotCompleted}), ${edu.institution}</p><p><em>${edu.note}</em></p>`;
      }).join('\n      ')}
    </section>

    <section>
      <h2>${L.narrativeThroughLine}${L.colon} ${corpus.narrativeThroughLine.theme}</h2>
      <p>${corpus.narrativeThroughLine.description}</p>
      <ul>${corpus.narrativeThroughLine.evidence.map((e: string) => `<li>${e}</li>`).join('\n        ')}</ul>
      <p><strong>${L.propheticVision}${L.colon}</strong> ${corpus.narrativeThroughLine.propheticVision}</p>
    </section>

    <section>
      <h2>${L.currentRole}${L.colon} ${corpus.identity.organization}</h2>
      ${renderCurrentRole(corpus, L)}
    </section>

    ${renderDesignSystemsExperience(corpus.designSystemsExperience, L)}

    <section>
      <h2>${L.expertiseDomains}</h2>
      <dl>
        ${corpus.expertiseDomains.map((d: any) => `<dt>${d.domain}</dt><dd>${d.depth} (${L.evidence}${L.colon} ${d.evidence})</dd>`).join('\n        ')}
      </dl>
    </section>

    <section>
      <h2>${L.differentiators}</h2>
      <p><strong>${L.coreCapability}${L.colon}</strong> ${corpus.differentiators.coreCapability}</p>
      <h3>${L.rareCombination}</h3>
      <ul>${corpus.differentiators.rareCombination.map((r: string) => `<li>${r}</li>`).join('\n        ')}</ul>
    </section>

    <section>
      <h2>${L.careerTimeline}</h2>
      ${renderCareerTimeline(corpus, L)}
    </section>

    <section>
      <h2>${L.geographicJourney}</h2>
      <ul>${corpus.geographicJourney.map((g: any) => `<li><strong>${g.location} (${g.period}):</strong> ${g.context}</li>`).join('\n        ')}</ul>
    </section>

    <section>
      <h2>${L.speakingTopics}</h2>
      <ul>${corpus.speakingTopics.map((t: string) => `<li>${t}</li>`).join('\n        ')}</ul>
    </section>

    <section>
      <h2>${L.affiliations}</h2>
      <ul>${corpus.professionalAffiliations.map((a: any) => `<li>${a.organization} — ${a.role}${a.since ? ` (${L.since} ${a.since})` : ''}</li>`).join('\n        ')}</ul>
    </section>

    <section>
      <h2>${L.publishedWorkShort}</h2>
      <p>${L.topics}${L.colon} ${corpus.publishedWork.topics.join(', ')}</p>
      <p>${corpus.publishedWork.note}</p>
      ${corpus.publishedWork.articles ? `<h3>${L.bylinedArticles}</h3>
      <ul>${corpus.publishedWork.articles.map((a: any) => `<li><a href="${a.url}"${en}>${a.title}</a> — ${a.publication} (${a.date})${a.bylineContext ? `. ${a.bylineContext}` : ''}${a.note ? `. ${a.note}` : ''}</li>`).join('\n        ')}</ul>` : ''}
    </section>

    <section>
      <h2>${L.press}</h2>
      <ul>${corpus.pressCoverage.map((p: any) => `<li><a href="${p.url}"${en}>${p.title}</a> — ${p.publication} (${p.date})${p.note ? `. ${p.note}` : ''}</li>`).join('\n        ')}</ul>
    </section>

    <section>
      <h2>${L.contact}</h2>
      <ul>
        ${Object.entries(corpus.contactAndDiscovery).map(([key, url]: [string, any]) => `<li>${L.contactLabels[key] ?? key}${L.colon} <a href="${url}">${url}</a></li>`).join('\n        ')}
      </ul>
    </section>
  </article>
</body>
</html>`;
}

function renderDesignSystemsExperience(experience: any, L: AgentLabels): string {
  const production = experience.productionOwnership;

  return `<section>
      <h2>${experience.title}</h2>
      <p>${experience.positioning}</p>

      <h3>${L.operatingPhilosophy}</h3>
      <ul>${experience.operatingPhilosophy.map((principle: string) => `<li>${principle}</li>`).join('\n        ')}</ul>

      <h3>${L.demonstratedCapabilities}</h3>
      ${experience.capabilities.map((capability: any) => `<h4>${capability.name}</h4>
      <p>${capability.summary}</p>
      <p><strong>${L.evidence}${L.colon}</strong> ${capability.evidence}</p>`).join('\n      ')}

      <h3>${L.productionOwnership}${L.colon} ${production.system}</h3>
      <p><strong>${L.role}${L.colon}</strong> ${production.role}</p>
      <p><strong>${L.period}${L.colon}</strong> ${production.period}</p>
      <p><strong>${L.evidenceStatus}${L.colon}</strong> ${production.evidenceStatus}</p>
      <p><strong>${L.currentStatus}${L.colon}</strong> ${production.currentStatus}</p>

      <h4>${L.scale}</h4>
      <ul>${production.scale.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>
      <h4>${L.architecture}</h4>
      <ul>${production.architecture.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>
      <h4>${L.accessibility}</h4>
      <ul>${production.accessibility.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>
      <h4>${L.governance}</h4>
      <ul>${production.governanceAndRelease.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>
      <h4>${L.designToCode}</h4>
      <ul>${production.designCodeAndDistribution.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>
      <h4>${L.agentCollaboration}</h4>
      <ul>${production.agentCollaboration.map((item: string) => `<li>${item}</li>`).join('\n        ')}</ul>

      <h3>${L.evidenceArtifacts}</h3>
      ${experience.evidenceArtifacts.map((artifact: any) => `<h4>${artifact.name}</h4>
      <p><strong>${L.kind}${L.colon}</strong> ${artifact.kind}<br>
      <strong>${L.status}${L.colon}</strong> ${artifact.status}<br>
      <strong>${L.evidenceVisibility}${L.colon}</strong> ${artifact.publicEvidence ? L.publiclyInspectable : L.privateEvidence}</p>
      <p>${artifact.summary}</p>
      ${artifact.links.length > 0 ? `<ul>${artifact.links.map((link: any) => `<li><a href="${link.url}">${link.label}</a></li>`).join('')}</ul>` : ''}`).join('\n      ')}

      <h3>${L.scopeBoundaries}</h3>
      <ul>${experience.scopeBoundaries.map((boundary: string) => `<li>${boundary}</li>`).join('\n        ')}</ul>
    </section>`;
}

function renderCurrentRole(corpus: any, L: AgentLabels): string {
  // Phase titles are translated, so find the current role structurally (only it has currentScope + milestones).
  const underline = corpus.careerTimeline.find((c: any) => c.currentScope && c.milestones);
  if (!underline) return '';

  let html = `<p>${underline.description}</p>`;
  html += `<h3>${L.currentScope}</h3><ul>${underline.currentScope.map((s: string) => `<li>${s}</li>`).join('')}</ul>`;
  html += `<h3>${L.majorMilestones}</h3><ul>${underline.milestones.map((m: any) => `<li><strong>${m.date}:</strong> ${m.event}</li>`).join('')}</ul>`;
  html += `<h3>${L.investorsPartners}</h3><ul>${underline.investors.map((i: string) => `<li>${i}</li>`).join('')}</ul>`;
  return html;
}

function renderCareerTimeline(corpus: any, L: AgentLabels): string {
  return corpus.careerTimeline.map((phase: any) => {
    let html = `<h3>${phase.phase || L.role} (${phase.period})</h3>`;
    if (phase.roles) {
      html += `<ul>${phase.roles.map((r: any) => {
        let role = `<li><strong>${r.title}</strong> ${L.at} ${r.organization} (${r.period})`;
        if (r.context) role += ` — ${r.context}`;
        if (r.promotionTrajectory) {
          role += `<ul>${r.promotionTrajectory.map((p: string) => `<li>${p}</li>`).join('')}</ul>`;
        }
        role += '</li>';
        return role;
      }).join('')}</ul>`;
    }
    if (phase.significance) html += `<p>${phase.significance}</p>`;
    if (phase.achievements) {
      html += `<ul>${phase.achievements.map((a: string) => `<li>${a}</li>`).join('')}</ul>`;
    }
    if (phase.investors) {
      html += `<p><strong>${L.investors}${L.colon}</strong> ${phase.investors.join(', ')}</p>`;
    }
    if (phase.milestone) {
      html += `<p><strong>${L.keyMilestone}${L.colon}</strong> ${phase.milestone}</p>`;
    }
    return html;
  }).join('\n');
}
