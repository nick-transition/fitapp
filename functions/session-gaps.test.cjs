// Tests for opt-in match gaps in query_exercise_history (#261).
// Run from functions/: npm run build && node --test session-gaps.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const ts = (iso) => ({ toDate: () => new Date(iso) });
let DOCS = [];
function makeDoc(id, startedIso, completedIso, entry) {
  return {
    id,
    data: () => ({
      startedAt: startedIso ? ts(startedIso) : undefined,
      completedAt: completedIso ? ts(completedIso) : undefined,
    }),
    ref: {
      collection: () => ({
        get: async () => ({ docs: [{ data: () => entry }] }),
      }),
    },
  };
}
const squat = { exerciseName: 'Squat', sets: [{ reps: 5, weight: 60 }] };
const row = { exerciseName: 'Row', sets: [{ reps: 8, weight: 20 }] };

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-session-gaps' });
admin.firestore().collection = () => {
  const query = {
    orderBy() { return query; },
    where() { return query; },
    limit() { return query; },
    async get() { return { docs: DOCS }; },
  };
  return { orderBy() { return query; } };
};
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function history(args) {
  const res = await handleSessionTool(
    'query_exercise_history',
    { exerciseName: 'Squat', ...args },
    'test-user',
  );
  assert.notEqual(res.isError, true, res.content[0].text);
  return JSON.parse(res.content[0].text);
}

test('adjacent returned matches give start-to-start seconds across an unrelated row', async () => {
  DOCS = [
    makeDoc('wed', '2026-12-23T10:00:00Z', '2026-12-23T12:00:00Z', squat),
    makeDoc('tue-row', '2026-12-22T10:00:00Z', '2026-12-22T11:00:00Z', row),
    makeDoc('mon', '2026-12-21T09:00:00Z', '2026-12-21T10:00:00Z', squat),
  ];
  const out = await history({ includeMatchGaps: true });
  assert.equal(out.matchCount, 2);
  assert.equal(out.history[0].sessionId, 'wed');
  assert.equal(out.history[0].secondsSinceOlderMatch, 176400);
  assert.equal(out.history[0].date, '2026-12-23T12:00:00.000Z');
  assert.equal(out.history[1].secondsSinceOlderMatch, null);
});

test('omitted or false includeMatchGaps preserves the current response', async () => {
  DOCS = [makeDoc('wed', '2026-12-23T10:00:00Z', '2026-12-23T12:00:00Z', squat)];
  for (const args of [{}, { includeMatchGaps: false }]) {
    const out = await history(args);
    assert.equal('secondsSinceOlderMatch' in out.history[0], false);
  }
});

test('equal starts yield zero and a single match yields null', async () => {
  DOCS = [
    makeDoc('a', '2026-12-23T10:00:00Z', '2026-12-23T11:00:00Z', squat),
    makeDoc('b', '2026-12-23T10:00:00Z', '2026-12-23T11:30:00Z', squat),
  ];
  const out = await history({ includeMatchGaps: true });
  assert.equal(out.history[0].secondsSinceOlderMatch, 0);
  assert.equal(out.history[1].secondsSinceOlderMatch, null);

  DOCS = [makeDoc('only', '2026-12-23T10:00:00Z', '2026-12-23T11:00:00Z', squat)];
  const single = await history({ includeMatchGaps: true });
  assert.equal(single.history[0].secondsSinceOlderMatch, null);
});

test('a missing start endpoint yields null gaps', async () => {
  DOCS = [
    makeDoc('newer', '2026-12-23T10:00:00Z', '2026-12-23T11:00:00Z', squat),
    makeDoc('older-no-start', null, '2026-12-21T10:00:00Z', squat),
  ];
  const out = await history({ includeMatchGaps: true });
  assert.equal(out.history[0].secondsSinceOlderMatch, null);
  assert.equal(out.history[1].secondsSinceOlderMatch, null);
});
