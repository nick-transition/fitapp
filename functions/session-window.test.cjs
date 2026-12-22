const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { handleSessionTool } = require('./lib/tools/session-tools.js');

assert.match(process.env.FIRESTORE_EMULATOR_HOST ?? '', /^127\.0\.0\.1:\d+$/);
const app = admin.initializeApp({ projectId: 'demo-fitapp' });
after(() => app.delete());
const uid = require('node:crypto').randomUUID();
const list = args => handleSessionTool('list_sessions', args, uid);
const ids = async args => JSON.parse((await list(args)).content[0].text).map(s => s.sessionId);
const startedFrom = '2026-04-01T00:00:00+08:00';
const startedBefore = '2026-04-02T00:00:00+08:00';

test('list_sessions limits the requested local day by start time', async () => {
  const sessions = admin.firestore().collection(`users/${uid}/sessions`);
  const start = Date.parse(startedFrom);
  const end = Date.parse(startedBefore);
  const batch = admin.firestore().batch();
  for (const [id, at] of [['early', start-1], ['first', start], ['late', end-1], ['next', end]]) {
    batch.set(sessions.doc(id), { startedAt: new Date(at), completedAt: new Date(at+60000) });
  }
  await batch.commit();
  assert.deepEqual(await ids({}), ['next', 'late', 'first', 'early']);
  assert.deepEqual(await ids({ startedFrom, startedBefore, limit: 1 }), ['late']);
  assert.deepEqual(await ids({ startedFrom, startedBefore }), ['late', 'first']);
  assert.deepEqual(await ids({ startedFrom }), ['next', 'late', 'first']);
  assert.deepEqual(await ids({ startedBefore }), ['late', 'first', 'early']);
});

test('invalid dates, missing offsets and empty windows are errors', async () => {
  for (const args of [{ startedFrom: '2026-02-30T00:00:00Z' }, { startedBefore: '2026-04-01T00:00:00' },
    { startedFrom, startedBefore: startedFrom }, { startedFrom: startedBefore, startedBefore: startedFrom }]) {
    assert.equal((await list(args)).isError, true);
  }
});
