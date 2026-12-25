// Tests for opt-in bestRepsAtTarget in query_exercise_history (#281).
// Run from functions/: npm run build && node --test best-reps.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let DOCS = [];
let getCalls = 0;
function makeDoc(sets) {
  return {
    id: 'session-x',
    data: () => ({}),
    ref: {
      collection: () => ({
        get: async () => ({ docs: [{ data: () => ({ exerciseName: 'Squat', sets }) }] }),
      }),
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-best-reps' });
admin.firestore().collection = () => {
  const query = {
    orderBy() { return query; },
    where() { return query; },
    limit() { return query; },
    async get() { getCalls++; return { docs: DOCS }; },
  };
  return { orderBy() { return query; } };
};
const { handleSessionTool } = require('./lib/tools/session-tools.js');

async function history(args) {
  getCalls = 0;
  const res = await handleSessionTool(
    'query_exercise_history',
    { exerciseName: 'Squat', ...args },
    'test-user',
  );
  return res;
}

test('equal totals at different rep splits resolve by exact target weight', async () => {
  DOCS = [
    makeDoc([{ reps: 3, weight: 80 }, { reps: 5, weight: 60 }, { reps: 3, weight: 60 }]),
    makeDoc([{ reps: 3, weight: 80 }, { reps: 6, weight: 60 }, { reps: 2, weight: 60 }]),
  ];
  const res = await history({ targetWeight: 60 });
  assert.notEqual(res.isError, true, res.content[0].text);
  const rows = JSON.parse(res.content[0].text).history;
  assert.deepEqual(rows.map((r) => r.bestRepsAtTarget), [5, 6]);
});

test('omitting targetWeight preserves the existing response', async () => {
  DOCS = [makeDoc([{ reps: 5, weight: 60 }])];
  const res = await history({});
  assert.notEqual(res.isError, true);
  const first = JSON.parse(res.content[0].text).history[0];
  assert.equal('bestRepsAtTarget' in first, false);
  assert.deepEqual(first.sets, [{ reps: 5, weight: 60 }]);
});

test('explicit zero at the target returns 0 and absent matches return null', async () => {
  DOCS = [makeDoc([{ reps: 0, weight: 60 }])];
  let res = await history({ targetWeight: 60 });
  assert.equal(JSON.parse(res.content[0].text).history[0].bestRepsAtTarget, 0);

  DOCS = [makeDoc([{ reps: 5, weight: 70 }])];
  res = await history({ targetWeight: 60 });
  assert.equal(JSON.parse(res.content[0].text).history[0].bestRepsAtTarget, null);
});

test('a missing load never matches zero and invalid reps do not count', async () => {
  DOCS = [makeDoc([{ reps: 5 }])];
  let res = await history({ targetWeight: 0 });
  assert.equal(JSON.parse(res.content[0].text).history[0].bestRepsAtTarget, null);

  DOCS = [makeDoc([{ reps: 2.5, weight: 60 }, { reps: 4, weight: 60 }])];
  res = await history({ targetWeight: 60 });
  assert.equal(JSON.parse(res.content[0].text).history[0].bestRepsAtTarget, 4);
});

test('invalid targetWeight errors before reads', async () => {
  DOCS = [makeDoc([{ reps: 5, weight: 60 }])];
  for (const targetWeight of [-5, '60', NaN]) {
    const res = await history({ targetWeight });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /targetWeight must be a nonnegative number/);
    assert.equal(getCalls, 0);
  }
});
