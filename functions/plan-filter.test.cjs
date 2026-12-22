// Tests for the list_workout_plans programId filter (#231).
// Run from functions/: npm run build && node --test plan-filter.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const PLANS = [
  { id: 'plan-p1', data: { programId: 'p1', name: 'Monday' } },
  { id: 'plan-p10', data: { programId: 'p10', name: 'Monday' } },
  { id: 'plan-free', data: { name: 'Monday' } },
];
let calls;
function fakeCollection() {
  calls = { getCalls: 0, wheres: [] };
  const docs = PLANS.map((p) => ({ id: p.id, data: () => p.data }));
  return {
    async get() { calls.getCalls++; return { docs }; },
    where(field, op, value) {
      calls.wheres.push([field, op, value]);
      return {
        async get() {
          calls.getCalls++;
          const filtered = docs.filter((d) => d.data()[field] === value);
          return { docs: filtered };
        },
      };
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-plan-filter' });
admin.firestore().collection = () => fakeCollection();
const { handlePlanTool } = require('./lib/tools/plan-tools.js');

async function listPlans(args) {
  calls = { getCalls: 0, wheres: [] };
  const res = await handlePlanTool('list_workout_plans', args, 'test-user');
  return { res, plans: res.isError ? null : JSON.parse(res.content[0].text) };
}

test('omitting programId preserves all plans', async () => {
  const { res, plans } = await listPlans({});
  assert.notEqual(res.isError, true);
  assert.deepEqual(plans.map((p) => p.id), ['plan-p1', 'plan-p10', 'plan-free']);
  assert.deepEqual(calls.wheres, []);
});

test('programId p1 selects only p1 plans', async () => {
  const { plans } = await listPlans({ programId: 'p1' });
  assert.deepEqual(plans.map((p) => p.id), ['plan-p1']);
  assert.deepEqual(calls.wheres, [['programId', '==', 'p1']]);
});

test('unknown programId returns an empty list', async () => {
  const { plans } = await listPlans({ programId: 'nope' });
  assert.deepEqual(plans, []);
});

for (const bad of ['', '   ', 42, null]) {
  test(`invalid programId ${JSON.stringify(bad)} errors before reads`, async () => {
    const { res } = await listPlans({ programId: bad });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /non-blank string/);
    assert.equal(calls.getCalls, 0);
  });
}
