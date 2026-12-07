import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWordTimingSrt } from '../js/wordTiming.js';

test('parses WordAlign word-level SRT cues with comma timestamps', () => {
  const result = parseWordTimingSrt('1\n00:00:01,000 --> 00:00:01,400\nHalo\n\n2\n00:00:01,500 --> 00:00:02,000\nwarga!');
  assert.equal(result.length, 2);
  assert.deepEqual(result[0], { word: 'Halo', start: 1, end: 1.4 });
  assert.equal(result[1].word, 'warga!');
  assert.equal(result[1].start, 1.5);
});

test('splits multiword cues into proportional word timings', () => {
  const result = parseWordTimingSrt('1\n00:00:00.000 --> 00:00:02.000\nini contoh');
  assert.equal(result.length, 2);
  assert.equal(result[0].start, 0);
  assert.equal(result[1].end, 2);
  assert.ok(result[0].end <= result[1].start + 1e-9);
});

test('ignores malformed and zero-duration cues', () => {
  const result = parseWordTimingSrt('garbage\n\n1\n00:00:02,000 --> 00:00:01,000\ninvalid');
  assert.deepEqual(result, []);
});
