/** Regional derivation and region-aware formatting. One assertion per test. */
import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { formatIsoDate, resolveFormatLocale, toSwissGerman } from '../../src/lib/i18n/regional.js';
import { getMessages } from '../../src/lib/i18n/messages.js';

describe('de → de-CH', () => {
  const cases: [string, string, string][] = [
    ['ß becomes ss', 'große Plattformen, Maßstab', 'grosse Plattformen, Massstab'],
    ['„…“ becomes «…»', 'die „Verifikationssteuer“', 'die «Verifikationssteuer»'],
    ['‚…‘ becomes ‹…›', '„er sagte ‚nein‘“', '«er sagte ‹nein›»'],
    ['thousands 4.867 becomes 4’867', '4.867 Entwickler, 1.250.000 Zeilen', '4’867 Entwickler, 1’250’000 Zeilen'],
    ['versions, dates and decimals untouched', 'v1.3.0, am 4.12.2026, 26,08 %', 'v1.3.0, am 4.12.2026, 26,08 %'],
    ['URLs untouched', 'siehe https://example.com/straße', 'siehe https://example.com/straße'],
    ['English spans untouched', '„[it’s a 1.000 thing]{lang=en}“', '«[it’s a 1.000 thing]{lang=en}»'],
  ];
  for (const [name, input, expected] of cases) {
    test(`toSwissGerman: ${name}`, () => assert.equal(toSwissGerman(input), expected));
  }
  test('de-CH catalog has no ß anywhere', () => {
    assert.doesNotMatch(JSON.stringify(getMessages('de-CH'), (_k, v) => (typeof v === 'function' ? v(new String('2'), new String('Ab'), new String('Cd')) : v)), /ß/);
  });
});

describe('format locale resolution', () => {
  test('de page + de-AT browser formats as de-AT', () => assert.equal(resolveFormatLocale('de', ['de-AT', 'en']), 'de-AT'));
  test('en page + en-GB browser formats as en-GB', () => assert.equal(resolveFormatLocale('en', ['en-GB']), 'en-GB'));
  test('de page + French browser formats as de (no cross-language formats)', () => assert.equal(resolveFormatLocale('de', ['fr-CH']), 'de'));
  test('de-CH page keeps de-CH regardless of browser', () => assert.equal(resolveFormatLocale('de-CH', ['de-DE']), 'de-CH'));
  test('invalid browser tags fall back to the page locale', () => assert.equal(resolveFormatLocale('nl', ['nl-!!']), 'nl'));
});

describe('formatIsoDate precision', () => {
  test('de-AT January is "Jänner 2025"', () => assert.equal(formatIsoDate('2025-01', 'de-AT'), 'Jänner 2025'));
  test('en-GB day-month order', () => assert.equal(formatIsoDate('2026-06-23', 'en-GB'), '23 June 2026'));
  test('nl months are lowercase', () => assert.equal(formatIsoDate('2026-03', 'nl'), 'maart 2026'));
  test('year-only stays a year', () => assert.equal(formatIsoDate('1975', 'fr'), '1975'));
  test('non-ISO passes through', () => assert.equal(formatIsoDate('Q2 2026', 'de'), 'Q2 2026'));
});
