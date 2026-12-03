import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { normalizeCode, sha256FallbackHex } from '../src/lib/crypto.ts';
import { getCountdown, pluralizeRu } from '../src/lib/time.ts';

test('sha256FallbackHex matches Node crypto SHA-256 across edge cases', () => {
  const samples = [
    '',
    'hello',
    'зима2026',
    'елка 2026',
    '🎄✨❄️',
    'a'.repeat(55),
    'a'.repeat(56),
    'a'.repeat(64),
    'b'.repeat(130),
  ];

  for (const sample of samples) {
    const expected = createHash('sha256').update(sample, 'utf8').digest('hex');
    assert.equal(sha256FallbackHex(sample), expected, `Mismatch for: ${sample}`);
  }
});

test('normalizeCode handles whitespace, case, yo->e, and NFD->NFC', () => {
  assert.equal(normalizeCode('  Зима2026  '), 'зима2026');
  assert.equal(normalizeCode('  Ёлка   2026 '), 'елка 2026');
  assert.equal(normalizeCode('е\u0308лка   2026'), 'елка 2026');
  assert.equal(normalizeCode('   '), '');
});

test('getCountdown computes parts, expiration, and invalid date safely', () => {
  const target = '2026-12-31T00:00:00+03:00';
  const targetMs = Date.parse(target);

  const before = getCountdown(
    target,
    targetMs - ((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000),
  );
  assert.deepEqual(before, {
    days: 2,
    hours: 3,
    minutes: 4,
    seconds: 5,
    isExpired: false,
  });

  const exact = getCountdown(target, targetMs);
  assert.deepEqual(exact, {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: true,
  });

  const after = getCountdown(target, targetMs + 60_000);
  assert.equal(after.isExpired, true);

  const invalid = getCountdown('not-a-date', targetMs);
  assert.deepEqual(invalid, {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });
});

test('pluralizeRu selects the right Russian form across boundaries', () => {
  const forms: [string, string, string] = ['день', 'дня', 'дней'];
  const expected: Array<[number, string]> = [
    [0, 'дней'],
    [1, 'день'],
    [2, 'дня'],
    [4, 'дня'],
    [5, 'дней'],
    [11, 'дней'],
    [14, 'дней'],
    [21, 'день'],
    [22, 'дня'],
    [25, 'дней'],
    [111, 'дней'],
  ];

  for (const [value, form] of expected) {
    assert.equal(pluralizeRu(value, forms), form, `Failed for ${value}`);
  }
});
