// Tests for opt-in timing fields in list_sessions (#224).
// Run from functions/: npm run build && node --test session-timing.test.cjs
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
  makeDoc('open', { startedAt: ts('2026-12-22T11:00:00Z') }),
  makeDoc('done', {
    startedAt: ts('2026-12-22T10:00:00Z'),
    completedAt: ts('2026-12-22T11:00:00Z'),
  }),
];

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-session-timing' });
admin.firestore().collection = () => {
  const query = {
    orderBy() { return query; },
    limit() { return query; },
    async get() { return { docs: DOCS }; },
  };
  return { orderBy() { return query; } };
};
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function list(args) {
  const res = await handleSessionTool('list_sessions', args, 'test-user');
  assert.notEqual(res.isError, true, res.content[0].text);
  return JSON.parse(res.content[0].text);
}

test('omitted includeTiming keeps the current response', async () => {
  const sessions = await list({});
  assert.deepEqual(sessions.map((s) => s.sessionId), ['open', 'done']);
  for (const s of sessions) {
    assert.equal('startedAt' in s, false);
    assert.equal('completedAt' in s, false);
    assert.equal(s.date, '2026-12-22T11:00:00.000Z');
  }
});

test('includeTiming false keeps the current response', async () => {
  const sessions = await list({ includeTiming: false });
  assert.equal('startedAt' in sessions[0], false);
});

test('includeTiming true distinguishes open from completed workouts', async () => {
  const sessions = await list({ includeTiming: true });
  assert.deepEqual(sessions.map((s) => s.sessionId), ['open', 'done']);
  assert.equal(sessions[0].startedAt, '2026-12-22T11:00:00.000Z');
  assert.equal(sessions[0].completedAt, null);
  assert.equal(sessions[1].startedAt, '2026-12-22T10:00:00.000Z');
  assert.equal(sessions[1].completedAt, '2026-12-22T11:00:00.000Z');
  assert.equal(sessions[0].date, '2026-12-22T11:00:00.000Z');
});
