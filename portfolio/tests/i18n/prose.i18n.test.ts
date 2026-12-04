/**
 * Labels run into prose (llms.txt intro): es, fr, and nl don't capitalize them
 * mid-sentence, but proper names and acronyms keep their capitals.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { labelInProse, PROTECTED_NAMES } from '../../src/lib/i18n/prose.js';

test('labelInProse lowercases an ordinary capitalized label', () => {
  assert.equal(labelInProse('Arquitecto de producto, tecnólogo y cofundador'), 'arquitecto de producto, tecnólogo y cofundador');
});

test('labelInProse keeps acronyms and mixed-case words (SIG, IoT, AI, UX)', () => {
  for (const label of ['SIG y datos espaciales', 'IoT y hogar', 'AI en cognitive computing', 'UX-strategie']) assert.equal(labelInProse(label), label);
});

test('labelInProse never lowercases a protected proper name', () => {
  for (const name of PROTECTED_NAMES) assert.equal(labelInProse(`${name} platform`), `${name} platform`);
});

const DIST = path.resolve(import.meta.dirname, '../../dist');
for (const locale of ['es', 'fr', 'nl']) {
  test(`${locale}: llms.txt intro has no capitalized label after the verb, and Underline stays capitalized`, { skip: !fs.existsSync(DIST) && 'needs a build' }, () => {
    const intro = fs.readFileSync(path.join(DIST, locale, 'llms.txt'), 'utf-8').split('\n')[4];
    assert.match(intro, /Underline/);
    assert.doesNotMatch(intro, /\b(es|est|is|como) (Arquitecto|Architecte|Productarchitect)/u);
    assert.doesNotMatch(intro, /(especialización|expertise ?|Vakgebieden): \p{Lu}\p{Ll}/u);
  });
}
