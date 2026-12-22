// Tests for the read-only get_library_exercise tool (#185).
// Run from functions/: npm run build && node --test library-lookup.test.cjs
// Firestore is stubbed: no emulator or credentials needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const RECORD = {
  name: 'Barbell Back Squat',
  description: 'Barbell across the upper back; squat until thighs are at least parallel.',
  tags: ['legs', 'quads', 'glutes'],
  aliases: ['back squat'],
  createdBy: 'seed-script',
};
let reads = 0;
function fakeCollection(path) {
  assert.equal(path, 'exerciseLibrary');
  return {
    doc(id) {
      return {
        async get() {
          reads++;
          return id === 'barbell-back-squat'
            ? { exists: true, id, data: () => RECORD }
            : { exists: false, id, data: () => undefined };
        },
      };
    },
  };
}

const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'demo-library-lookup' });
admin.firestore().collection = (path) => fakeCollection(path);
const { handlePlanTool } = require('./lib/tools/plan-tools.js');
const { handleToolCall, toolDefinitions } = require('./lib/tools/index.js');

async function get(args, scopes = ['workout:read']) {
  reads = 0;
  return handleToolCall('get_library_exercise', args, { userId: 'test-user', scopes });
}

test('tool is registered behind the workout:read scope', async () => {
  assert.ok(toolDefinitions.some((t) => t.name === 'get_library_exercise'));
  const denied = await get({ id: 'barbell-back-squat' }, []);
  assert.equal(denied.isError, true);
  assert.match(denied.content[0].text, /Missing required scope: workout:read/);
  assert.equal(reads, 0);
});

test('found ID returns the library record', async () => {
  const res = await get({ id: 'barbell-back-squat' });
  assert.notEqual(res.isError, true);
  const body = JSON.parse(res.content[0].text);
  assert.equal(body.id, 'barbell-back-squat');
  assert.equal(body.name, RECORD.name);
  assert.deepEqual(body.tags, RECORD.tags);
});

test('missing ID returns a clear not-found error', async () => {
  const res = await get({ id: 'no-such-exercise' });
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /Exercise not found/);
});

test('blank or non-string ID errors before reads', async () => {
  for (const id of ['', '   ', 42]) {
    const res = await get({ id });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /non-blank string/);
    assert.equal(reads, 0);
  }
});

test('direct handler returns the record without mutation', async () => {
  reads = 0;
  const res = await handlePlanTool('get_library_exercise', { id: 'barbell-back-squat' }, 'test-user');
  assert.notEqual(res.isError, true);
  assert.equal(JSON.parse(res.content[0].text).id, 'barbell-back-squat');
});
