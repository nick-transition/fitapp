// Tests for query_exercise_history date-range order validation (#216).
// Run from functions/: npm run build && node --test history-dates.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let calls;
function makeRef() {
  calls = { getCalls: 0, wheres: [] };
  const query = {
    orderBy() { return query; },
    where(field, op, value) {
      calls.wheres.push([field, op, value?.toMillis ? value.toMillis() : value]);
      return query;
    },
    limit() { return query; },
    async get() { calls.getCalls++; return { docs: [] }; },
  };
  return { orderBy() { return query; } };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-history-dates' });
admin.firestore().collection = () => makeRef();
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function history(args) {
  calls = { getCalls: 0, wheres: [] };
  return handleSessionTool(
    'query_exercise_history',
    { exerciseName: 'Row', ...args },
    'test-user',
  );
}

test('reversed offset bounds error before reads', async () => {
  const res = await history({
    startDate: '2026-12-18T09:30:00Z',
    endDate: '2026-12-18T10:00:00+01:00', // 09:00 UTC, half an hour before the start
  });
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /on or before/);
  assert.equal(calls.getCalls, 0);
});

test('equal instants in different offsets remain inclusive', async () => {
  const res = await history({
    startDate: '2026-12-18T10:00:00+01:00', // 09:00 UTC
    endDate: '2026-12-18T09:00:00Z',
  });
  assert.notEqual(res.isError, true);
  const instant = Date.parse('2026-12-18T09:00:00Z');
  assert.deepEqual(calls.wheres, [
    ['startedAt', '>=', instant],
    ['startedAt', '<=', instant],
  ]);
  assert.match(res.content[0].text, /"matchCount":0/);
});

test('valid range and one-sided bounds keep the response shape', async () => {
  const both = await history({
    startDate: '2026-12-18T09:00:00Z',
    endDate: '2026-12-18T10:00:00Z',
  });
  assert.notEqual(both.isError, true);
  assert.equal(calls.wheres.length, 2);

  const oneSided = await history({ startDate: '2026-12-18T09:00:00Z' });
  assert.notEqual(oneSided.isError, true);
  assert.deepEqual(calls.wheres.map((w) => w[1]), ['>=']);
  assert.match(oneSided.content[0].text, /"history":\[\]/);
});

test('invalid bound errors before reads', async () => {
  const res = await history({ startDate: 'not-a-date' });
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /Invalid startDate/);
  assert.equal(calls.getCalls, 0);
});
