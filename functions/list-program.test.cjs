// Tests for programId in list_sessions rows (#258).
// Run from functions/: npm run build && node --test list-program.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const ts = (iso) => ({ toDate: () => new Date(iso) });
function makeDoc(id, data) {
  return {
    id,
    data: () => data,
    ref: {
      collection: () => ({
        orderBy() { return { get: async () => ({ docs: [] }) }; },
      }),
    },
  };
}
const DOCS = [
  makeDoc('winter-session', {
    planName: 'Base', dayName: 'Day 1', programId: 'winter',
    startedAt: ts('2026-01-05T10:00:00Z'), completedAt: ts('2026-01-05T11:00:00Z'),
  }),
  makeDoc('spring-session', {
    planName: 'Base', dayName: 'Day 1', programId: 'spring',
    startedAt: ts('2026-04-05T10:00:00Z'), completedAt: ts('2026-04-05T11:00:00Z'),
  }),
  makeDoc('legacy-session', {
    planName: 'Base', dayName: 'Day 1',
    startedAt: ts('2025-12-01T10:00:00Z'), completedAt: ts('2025-12-01T11:00:00Z'),
  }),
];
let sessionGets = 0;
function makeRef() {
  const query = {
    orderBy() { return query; },
    limit() { return query; },
    async get() { sessionGets++; return { docs: DOCS }; },
  };
  return { orderBy() { return query; } };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-list-program' });
admin.firestore().collection = () => makeRef();
const { handleSessionTool } = require('./lib/tools/session-tools.js');

test('same-label sessions return their stored programId or null', async () => {
  sessionGets = 0;
  const res = await handleSessionTool('list_sessions', {}, 'test-user');
  assert.notEqual(res.isError, true, res.content[0].text);
  const sessions = JSON.parse(res.content[0].text);
  assert.deepEqual(sessions.map((s) => s.sessionId), ['winter-session', 'spring-session', 'legacy-session']);
  assert.deepEqual(sessions.map((s) => s.programId), ['winter', 'spring', null]);
  assert.deepEqual(sessions.map((s) => s.planName), ['Base', 'Base', 'Base']);
  assert.equal(sessions[0].date, '2026-01-05T11:00:00.000Z');
  assert.equal(sessionGets, 1);
});
