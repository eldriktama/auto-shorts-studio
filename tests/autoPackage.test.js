import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutoPackage } from '../js/autoPackage.js';

test('creates a complete overthinking package with a hook and call to action', () => {
  const result = createAutoPackage('overthinking sebelum tidur');
  assert.match(result.hookTitle, /OVERTHINKING/);
  assert.match(result.script, /skenario/i);
  assert.match(result.script, /Follow FAP/);
  assert.equal(result.category, 'Psikologi');
  assert.equal(result.targetDuration, 90);
});

test('selects the relevant editorial pack for procrastination and technology', () => {
  assert.match(createAutoPackage('prokrastinasi').script, /langkah pertama/i);
  assert.equal(createAutoPackage('teknologi AI').category, 'Teknologi');
});

test('rejects an empty topic and normalizes user input', () => {
  assert.throws(() => createAutoPackage('   '), /topik/i);
  assert.equal(createAutoPackage('  stres   kerja  ').topic, 'stres kerja');
});

test('accepts only supported target durations', () => {
  assert.equal(createAutoPackage('stres', { duration: 120 }).targetDuration, 120);
  assert.equal(createAutoPackage('stres', { duration: 45 }).targetDuration, 90);
});
