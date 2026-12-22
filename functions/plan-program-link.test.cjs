// Tests for create_workout_plan program-link validation (#271).
// Run from functions/: npm run build && node --test plan-program-link.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

let calls;
function resetCalls() {
  calls = { programReads: 0, planAdds: 0, writes: [], txCalls: 0 };
}
function makeFakeDb() {
  resetCalls();
  const programs = new Set(['p1']);
  const refFor = (path, id) => ({ __path: path, __id: id, id });
  return {
    collection(path) {
      return {
        doc(id) { return refFor(path, id ?? 'generated-plan'); },
        async add(data) {
          calls.planAdds++;
          calls.writes.push([path, data]);
          return { id: 'standalone-plan' };
        },
      };
    },
    async runTransaction(cb) {
      calls.txCalls++;
      const tx = {
        async get(ref) {
          if (ref.__path.endsWith('/programs')) calls.programReads++;
          return { exists: programs.has(ref.__id) };
        },
        set(ref, data) { calls.writes.push([ref.__path, data]); },
      };
      return cb(tx);
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-plan-program-link' });
const fake = makeFakeDb();
admin.firestore().collection = fake.collection;
admin.firestore().runTransaction = fake.runTransaction;
const { handlePlanTool } = require('./lib/tools/plan-tools.js');

async function create(args) {
  resetCalls();
  return handlePlanTool('create_workout_plan', args, 'test-user');
}

const PAYLOAD = {
  name: 'Wednesday',
  type: 'strength',
  description: 'A',
  schedule: 'Wednesday',
  days: [{ name: 'Day 1', exercises: [{ name: 'Row', sets: 3 }] }],
};

test('missing program rejects with Program not found and writes nothing', async () => {
  const res = await create({ ...PAYLOAD, programId: 'removed' });
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /Program not found/);
  assert.equal(calls.writes.length, 0);
  assert.equal(calls.planAdds, 0);
});

test('valid program link creates the plan in the transaction', async () => {
  const res = await create({ ...PAYLOAD, programId: 'p1' });
  assert.notEqual(res.isError, true, res.content[0].text);
  assert.equal(JSON.parse(res.content[0].text).planId, 'generated-plan');
  assert.equal(calls.txCalls, 1);
  assert.equal(calls.writes.length, 1);
  assert.equal(calls.writes[0][1].programId, 'p1');
  assert.equal(calls.writes[0][1].schedule, 'Wednesday');
});

test('omitted programId creates a standalone plan with no program read', async () => {
  const res = await create({ ...PAYLOAD });
  assert.notEqual(res.isError, true, res.content[0].text);
  assert.equal(JSON.parse(res.content[0].text).planId, 'standalone-plan');
  assert.equal(calls.programReads, 0);
  assert.equal(calls.txCalls, 0);
});

test('blank or non-string programId errors before reads and writes', async () => {
  for (const programId of ['   ', 42]) {
    const res = await create({ ...PAYLOAD, programId });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /non-blank string/);
    assert.equal(calls.txCalls, 0);
    assert.equal(calls.writes.length, 0);
  }
});
