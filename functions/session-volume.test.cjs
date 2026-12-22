// Tests for opt-in volumeLoad in query_exercise_history (#257).
// Run from functions/: npm run build && node --test session-volume.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let fakeEntry;
function makeSessionDoc() {
  return {
    data: () => ({}),
    ref: {
      collection: () => ({
        get: async () => ({ docs: [{ data: () => fakeEntry }] }),
      }),
    },
  };
}
function makeQuery() {
  const query = {
    orderBy() { return query; },
    where() { return query; },
    limit() { return query; },
    async get() { return { docs: [makeSessionDoc()] }; },
  };
  return query;
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-session-volume' });
admin.firestore().collection = () => ({
  orderBy() { return makeQuery(); },
  where() { return makeQuery(); },
});
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function history(args) {
  const res = await handleSessionTool(
    'query_exercise_history',
    { exerciseName: 'Squat', ...args },
    'test-user',
  );
  assert.notEqual(res.isError, true, res.content[0].text);
  return JSON.parse(res.content[0].text).history[0];
}
function entryWithSets(sets) {
  fakeEntry = { exerciseName: 'Squat', sets };
}

test('omitted includeVolume leaves the response unchanged', async () => {
  entryWithSets([{ reps: 5, weight: 60 }, { reps: 5, weight: 40 }]);
  const first = await history({});
  assert.equal('volumeLoad' in first, false);
  assert.deepEqual(first.sets, [{ reps: 5, weight: 60 }, { reps: 5, weight: 40 }]);
});

test('includeVolume false leaves the response unchanged', async () => {
  entryWithSets([{ reps: 5, weight: 60 }]);
  const first = await history({ includeVolume: false });
  assert.equal('volumeLoad' in first, false);
});

test('volumeLoad sums reps x weight for the documented examples', async () => {
  entryWithSets([{ reps: 5, weight: 60 }, { reps: 5, weight: 40 }]);
  assert.equal((await history({ includeVolume: true })).volumeLoad, 500);

  entryWithSets([{ reps: 5, weight: 60 }, { reps: 5, weight: 50 }]);
  assert.equal((await history({ includeVolume: true })).volumeLoad, 550);

  entryWithSets([{ reps: 3, weight: 72.5 }]);
  assert.equal((await history({ includeVolume: true })).volumeLoad, 217.5);
});

test('explicit zero weight or zero reps contributes zero', async () => {
  entryWithSets([{ reps: 5, weight: 0 }, { reps: 0, weight: 50 }]);
  assert.equal((await history({ includeVolume: true })).volumeLoad, 0);
});

test('incomplete set data yields null volumeLoad', async () => {
  const cases = [
    [{ reps: 5 }],                              // missing weight
    [{ reps: 5, weight: -1 }],                  // negative weight
    [{ reps: -1, weight: 10 }],                 // negative reps
    [{ reps: 2.5, weight: 10 }],                // fractional reps
    [{ reps: Number.MAX_SAFE_INTEGER + 1, weight: 1 }], // unsafe reps
    [],                                         // empty sets
    [{ reps: 2, weight: 1e308 }],               // non-finite total
  ];
  for (const sets of cases) {
    entryWithSets(sets);
    assert.equal((await history({ includeVolume: true })).volumeLoad, null);
  }
  fakeEntry = { exerciseName: 'Squat' }; // absent sets
  assert.equal((await history({ includeVolume: true })).volumeLoad, null);
});
