// Regression tests for session tool limit validation (#245).
// Run from functions/: npm run build && node --test session-limits.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let calls;
function makeQuery() {
  const query = {
    orderBy() { return query; },
    where() { return query; },
    limit(n) { calls.limitArgs.push(n); return query; },
    async get() { calls.getCalls++; return { docs: [] }; },
  };
  return query;
}
function makeRef() {
  calls = { limitArgs: [], getCalls: 0 };
  const query = makeQuery();
  return {
    orderBy() { return query; },
    where() { return query; },
    collection() {
      return {
        orderBy() { return { get: async () => ({ docs: [] }) }; },
        get: async () => ({ docs: [] }),
      };
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-session-limits' });
admin.firestore().collection = () => makeRef();
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function listSessions(args) {
  return handleSessionTool('list_sessions', args, 'test-user');
}
async function exerciseHistory(args) {
  return handleSessionTool('query_exercise_history', args, 'test-user');
}

for (const bad of [1.5, 0, -3, 2.5]) {
  test(`list_sessions rejects limit ${bad} before reads`, async () => {
    const res = await listSessions({ limit: bad });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /positive integer/);
    assert.equal(calls.getCalls, 0);
  });
  test(`query_exercise_history rejects limit ${bad} before reads`, async () => {
    const res = await exerciseHistory({ exerciseName: 'Squat', limit: bad });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /positive integer/);
    assert.equal(calls.getCalls, 0);
  });
}

test('list_sessions defaults omitted limit to 10', async () => {
  const res = await listSessions({});
  assert.notEqual(res.isError, true);
  assert.deepEqual(calls.limitArgs, [10]);
});

test('list_sessions accepts limit 1 and caps 55 at 50', async () => {
  await listSessions({ limit: 1 });
  assert.deepEqual(calls.limitArgs, [1]);
  await listSessions({ limit: 55 });
  assert.deepEqual(calls.limitArgs, [50]);
});

test('query_exercise_history accepts a valid limit', async () => {
  const res = await exerciseHistory({ exerciseName: 'Squat', limit: 1 });
  assert.notEqual(res.isError, true);
  assert.match(res.content[0].text, /"matchCount":0/);
});
