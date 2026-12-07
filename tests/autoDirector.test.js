import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStoryboard } from '../js/autoDirector.js';

test('creates a hook followed by one scene per non-empty script line', () => {
  const result = buildStoryboard('HOOK', 'First fact\n\nSecond fact');
  assert.equal(result.scenes.length, 3);
  assert.equal(result.scenes[0].type, 'hook');
  assert.equal(result.scenes[1].text, 'First fact');
  assert.equal(result.scenes[2].text, 'Second fact');
});

test('assigns contiguous positive scene timings', () => {
  const result = buildStoryboard('HOOK', 'A short fact\nA longer fact with several words');
  assert.ok(result.totalDuration > 0);
  result.scenes.forEach((scene, index) => {
    assert.ok(scene.duration > 0);
    assert.ok(Math.abs((scene.endTime - scene.startTime) - scene.duration) < 1e-9);
    if (index > 0) assert.equal(scene.startTime, result.scenes[index - 1].endTime);
  });
});

test('uses uploaded narration duration as the target when it is long enough', () => {
  const result = buildStoryboard('HOOK', 'A short fact\nAnother short fact', 30);
  assert.ok(result.totalDuration >= 30);
  assert.ok(Math.abs(result.totalDuration - 30) < 0.000001);
});

test('provides a fallback scene for an empty script', () => {
  const result = buildStoryboard('HOOK', '  \n ');
  assert.equal(result.scenes.length, 2);
  assert.match(result.scenes[1].text, /Fakta pertama/);
});
