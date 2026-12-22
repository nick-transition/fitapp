// Tests for quick exercise notes storage and history read (#188).
// Run from functions/: npm run build && node --test quick-notes.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let captured;
let fakeEntry;
function makeRef() {
  const query = {
    orderBy() { return query; },
    where() { return query; },
    limit() { return query; },
    async get() {
      return {
        docs: [{
          data: () => ({}),
          ref: { collection: () => ({ get: async () => ({ docs: [{ data: () => fakeEntry }] }) }) },
        }],
      };
    },
  };
  return {
    orderBy() { return query; },
    async add(data) {
      captured.session = data;
      return {
        id: 'session-1',
        collection: () => ({
          async add(entry) { captured.entry = entry; return { id: 'entry-1' }; },
        }),
      };
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-quick-notes' });
admin.firestore().collection = () => makeRef();
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function logQuick(args) {
  captured = {};
  const res = await handleSessionTool('log_quick_exercise', args, 'test-user');
  assert.notEqual(res.isError, true, res.content[0].text);
  return res;
}

test('nonempty note lands on the entry only, journal stays on the session', async () => {
  const res = await logQuick({
    exerciseName: 'Row',
    sets: [{ reps: 8, weight: 20 }],
    notes: '2 s pause',
    journalEntry: 'felt strong',
  });
  assert.equal(captured.entry.notes, '2 s pause');
  assert.equal('notes' in captured.session, false);
  assert.equal(captured.session.journalEntry, 'felt strong');
  const body = JSON.parse(res.content[0].text);
  assert.deepEqual(
    { success: body.success, exerciseName: body.exerciseName, setCount: body.setCount },
    { success: true, exerciseName: 'Row', setCount: 1 },
  );
});

test('missing and empty notes stay omitted from the entry', async () => {
  await logQuick({ exerciseName: 'Row', sets: [{ reps: 8 }] });
  assert.equal('notes' in captured.entry, false);

  await logQuick({ exerciseName: 'Row', sets: [{ reps: 8 }], notes: '' });
  assert.equal('notes' in captured.entry, false);

  await logQuick({ exerciseName: 'Row', sets: [{ reps: 8 }], notes: '   ' });
  assert.equal('notes' in captured.entry, false);
});

test('history read returns the stored entry note with the sets', async () => {
  fakeEntry = { exerciseName: 'Row', sets: [{ reps: 8, weight: 20 }], notes: '2 s pause' };
  const res = await handleSessionTool(
    'query_exercise_history',
    { exerciseName: 'Row' },
    'test-user',
  );
  assert.notEqual(res.isError, true, res.content[0].text);
  const first = JSON.parse(res.content[0].text).history[0];
  assert.equal(first.notes, '2 s pause');
  assert.deepEqual(first.sets, [{ reps: 8, weight: 20 }]);
});
