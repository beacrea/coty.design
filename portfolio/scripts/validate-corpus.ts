import fs from 'fs';
import path from 'path';
import { SOURCES, auditOverlay, readOverlay, type ContentKind } from '../server/lib/i18n.js';
import { AUTHORED_TRANSLATED_LOCALES as TRANSLATED_LOCALES } from '../src/lib/i18n/locales.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CORPUS_PATH = path.resolve(__dirname, '../content/agent-corpus.json');

interface ValidationResult {
  pass: boolean;
  check: string;
  message: string;
}

const results: ValidationResult[] = [];

function check(name: string, condition: boolean, message: string) {
  results.push({ pass: condition, check: name, message });
}

function run() {
  let corpus: any;
  try {
    const raw = fs.readFileSync(CORPUS_PATH, 'utf-8');
    corpus = JSON.parse(raw);
    check('JSON Parse', true, 'Corpus file is valid JSON');
  } catch (err) {
    check('JSON Parse', false, `Failed to parse corpus: ${err}`);
    printResults();
    process.exit(1);
  }

  check('Has lastUpdated', !!corpus.lastUpdated, `lastUpdated: ${corpus.lastUpdated || 'MISSING'}`);
  check('Has canonicalUrl', !!corpus.canonicalUrl, `canonicalUrl: ${corpus.canonicalUrl || 'MISSING'}`);
  check('Has canonicalBio', !!corpus.canonicalBio && corpus.canonicalBio.length > 50, `canonicalBio length: ${corpus.canonicalBio?.length || 0} chars`);

  check('Has identity', !!corpus.identity, 'identity section exists');
  if (corpus.identity) {
    check('identity.name', !!corpus.identity.name, `name: ${corpus.identity.name || 'MISSING'}`);
    check('identity.jobTitle', !!corpus.identity.jobTitle, `jobTitle: ${corpus.identity.jobTitle || 'MISSING'}`);
    check('identity.organization', !!corpus.identity.organization, `organization: ${corpus.identity.organization || 'MISSING'}`);
    check('identity.currentLocation', !!corpus.identity.currentLocation, `currentLocation: ${corpus.identity.currentLocation || 'MISSING'}`);
    check('identity.education', Array.isArray(corpus.identity.education) && corpus.identity.education.length > 0, `${corpus.identity.education?.length || 0} education entries`);
    if (Array.isArray(corpus.identity.education)) {
      for (const edu of corpus.identity.education) {
        check(`education entry: ${edu.institution}`, !!edu.institution, `institution: ${edu.institution || 'MISSING'}`);
        if (edu.completed) {
          check(`education degree: ${edu.institution}`, !!edu.degree, `degree: ${edu.degree || 'MISSING'}`);
        } else {
          check(`education fieldOfStudy: ${edu.institution}`, !!edu.fieldOfStudy, `fieldOfStudy: ${edu.fieldOfStudy || 'MISSING'}`);
          check(`education note: ${edu.institution}`, !!edu.note, `note: ${edu.note ? 'present' : 'MISSING'}`);
        }
      }
    }
    check('identity.linkedin', !!corpus.identity.linkedin, `linkedin: ${corpus.identity.linkedin || 'MISSING'}`);
    check('identity.github', !!corpus.identity.github, `github: ${corpus.identity.github || 'MISSING'}`);
    check('identity.description', !!corpus.identity.description && corpus.identity.description.length > 50, `description length: ${corpus.identity.description?.length || 0}`);
  }

  check('Has geographicJourney', Array.isArray(corpus.geographicJourney) && corpus.geographicJourney.length > 0, `${corpus.geographicJourney?.length || 0} entries`);
  check('Has narrativeThroughLine', !!corpus.narrativeThroughLine?.theme, `theme: ${corpus.narrativeThroughLine?.theme || 'MISSING'}`);

  check('Has careerTimeline', Array.isArray(corpus.careerTimeline) && corpus.careerTimeline.length > 0, `${corpus.careerTimeline?.length || 0} phases`);
  if (corpus.careerTimeline) {
    for (const phase of corpus.careerTimeline) {
      check(`timeline: ${phase.phase || phase.period}`, !!phase.period, `period: ${phase.period || 'MISSING'}`);
    }
  }

  const systems = corpus.designSystemsExperience;
  check('Has designSystemsExperience', !!systems?.title && !!systems?.positioning, 'design systems title and positioning exist');
  check('Has design systems philosophy', Array.isArray(systems?.operatingPhilosophy) && systems.operatingPhilosophy.length > 0, `${systems?.operatingPhilosophy?.length || 0} principles`);
  check('Has design systems capabilities', Array.isArray(systems?.capabilities) && systems.capabilities.length > 0, `${systems?.capabilities?.length || 0} capabilities`);
  if (Array.isArray(systems?.capabilities)) {
    for (const capability of systems.capabilities) {
      check(`design systems capability: ${capability.name}`, !!capability.name && !!capability.summary && !!capability.evidence, 'has name, summary, and evidence');
    }
  }
  check('Has production ownership evidence', !!systems?.productionOwnership?.system && !!systems?.productionOwnership?.evidenceStatus && !!systems?.productionOwnership?.currentStatus, 'system, evidence status, and current status exist');
  check('Has design systems evidence artifacts', Array.isArray(systems?.evidenceArtifacts) && systems.evidenceArtifacts.length > 0, `${systems?.evidenceArtifacts?.length || 0} artifacts`);
  if (Array.isArray(systems?.evidenceArtifacts)) {
    for (const artifact of systems.evidenceArtifacts) {
      check(`design systems artifact: ${artifact.name}`, !!artifact.name && !!artifact.kind && !!artifact.status && !!artifact.summary && typeof artifact.publicEvidence === 'boolean' && Array.isArray(artifact.links), 'has identity, status, visibility, summary, and links');
    }
  }
  check('Has design systems scope boundaries', Array.isArray(systems?.scopeBoundaries) && systems.scopeBoundaries.length > 0, `${systems?.scopeBoundaries?.length || 0} boundaries`);

  check('Has expertiseDomains', Array.isArray(corpus.expertiseDomains) && corpus.expertiseDomains.length >= 5, `${corpus.expertiseDomains?.length || 0} domains`);
  if (corpus.expertiseDomains) {
    for (const domain of corpus.expertiseDomains) {
      check(`domain: ${domain.domain}`, !!domain.domain && !!domain.evidence && !!domain.depth, 'has domain, evidence, and depth');
    }
  }

  check('Has differentiators', !!corpus.differentiators?.coreCapability, 'coreCapability exists');
  check('Has differentiators.rareCombination', Array.isArray(corpus.differentiators?.rareCombination) && corpus.differentiators.rareCombination.length > 0, `${corpus.differentiators?.rareCombination?.length || 0} items`);

  check('Has professionalAffiliations', Array.isArray(corpus.professionalAffiliations) && corpus.professionalAffiliations.length > 0, `${corpus.professionalAffiliations?.length || 0} affiliations`);
  check('Has pressCoverage', Array.isArray(corpus.pressCoverage) && corpus.pressCoverage.length > 0, `${corpus.pressCoverage?.length || 0} citations`);
  if (corpus.pressCoverage) {
    for (const press of corpus.pressCoverage) {
      check(`press: ${press.title?.slice(0, 40)}`, !!press.title && !!press.url && !!press.publication, 'has title, url, publication');
    }
  }

  check('Has speakingTopics', Array.isArray(corpus.speakingTopics) && corpus.speakingTopics.length > 0, `${corpus.speakingTopics?.length || 0} topics`);
  check('Has contactAndDiscovery', !!corpus.contactAndDiscovery?.website && !!corpus.contactAndDiscovery?.linkedin, 'has website and linkedin');
  check('Has publishedWork', !!corpus.publishedWork?.topics, 'publishedWork section exists');

  const bioWordCount = corpus.canonicalBio?.split(/\s+/).length || 0;
  check('Bio length 50-120 words', bioWordCount >= 50 && bioWordCount <= 120, `${bioWordCount} words (target: 60-90)`);

  // Translation overlays must track the English. A stale/missing entry silently
  // falls back to English at runtime, so surface it here. See content/i18n/TRANSCREATION.md.
  for (const kind of ['agent-corpus', 'doctrine'] as ContentKind[]) {
    const source = JSON.parse(fs.readFileSync(SOURCES[kind], 'utf-8'));
    for (const locale of TRANSLATED_LOCALES) {
      const r = auditOverlay(kind, source, readOverlay(kind, locale));
      check(`i18n ${kind}.${locale} in sync`, r.missing.length === 0 && r.stale.length === 0,
        `${r.translated}/${r.total} current (missing ${r.missing.length}, stale ${r.stale.length}) — run npm run i18n:check`);
    }
  }

  printResults();

  const failures = results.filter(r => !r.pass);
  if (failures.length > 0) {
    console.log(`\n❌ ${failures.length} check(s) failed`);
    process.exit(1);
  } else {
    console.log(`\n✅ All ${results.length} checks passed`);
    process.exit(0);
  }
}

function printResults() {
  console.log('\n=== Agent Corpus Validation ===\n');
  for (const r of results) {
    const icon = r.pass ? '✅' : '❌';
    console.log(`${icon} ${r.check}: ${r.message}`);
  }
}

run();
