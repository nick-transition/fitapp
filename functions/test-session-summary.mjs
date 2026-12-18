import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeEntrySets } from './lib/tools/session-tools.js';

test('summarizes valid sets arrays', () => {
  assert.equal(summarizeEntrySets([{ reps: 8 }, { reps: 5, weight: 20 }]), '8 reps, 5x20');
  assert.equal(summarizeEntrySets([]), '');
});

test('returns an explicit summary when sets are missing, null or not an array', () => {
  assert.equal(summarizeEntrySets(undefined), 'Sets unavailable');
  assert.equal(summarizeEntrySets(null), 'Sets unavailable');
  assert.equal(summarizeEntrySets({ reps: 8 }), 'Sets unavailable');
  assert.equal(summarizeEntrySets('8 reps'), 'Sets unavailable');
});
