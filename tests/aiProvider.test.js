import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAiPackage } from '../js/aiProvider.js';

test('normalizes a valid Gemini package', () => {
  const result = normalizeAiPackage({
    category: 'Psikologi',
    hookTitle: 'KENAPA OTAK SUSAH DIAM?',
    script: 'Adegan satu.\n\nAdegan dua.',
    notice: 'Periksa sumber.'
  }, 'overthinking', 90);
  assert.equal(result.source, 'gemini-api');
  assert.equal(result.category, 'Psikologi');
  assert.equal(result.script, 'Adegan satu.\nAdegan dua.');
  assert.equal(result.targetDuration, 90);
});

test('rejects incomplete Gemini output', () => {
  assert.throws(() => normalizeAiPackage({ hookTitle: '', script: '' }, 'topik', 60), /lengkap/);
});

test('limits duration to supported values', () => {
  const result = normalizeAiPackage({ hookTitle: 'HOOK', script: 'Adegan.' }, 'topik', 45);
  assert.equal(result.targetDuration, 90);
});
