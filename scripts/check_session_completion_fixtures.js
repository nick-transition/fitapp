/**
 * check_session_completion_fixtures.js
 *
 * Validates functions/fixtures/session-completion-notifications.json:
 * the file parses as JSON, every required case is present, each case's
 * expectedNotificationCount matches its expectedRecipients, no case
 * repeats a (coachId, sessionId) pair, and a simulated dispatch under
 * the fixture policy reproduces every expected recipient set exactly.
 *
 * Usage (from the project root):
 *   node scripts/check_session_completion_fixtures.js [fixture-path]
 *
 * Exit code 0 means every check passed. Any failure exits 1 with the
 * offending case id and reason.
 */

const fs = require('fs');
const path = require('path');

const fixturePath =
  process.argv[2] ||
  path.join(__dirname, '..', 'functions', 'fixtures', 'session-completion-notifications.json');

const REQUIRED_CASES = [
  'first-completion',
  'duplicate-delivery',
  'two-distinct-sessions',
  'unrelated-coach',
  'disconnected-coach',
];

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

let raw;
try {
  raw = fs.readFileSync(fixturePath, 'utf8');
} catch (e) {
  fail(`cannot read fixture at ${fixturePath}: ${e.message}`);
}

let fixture;
try {
  fixture = JSON.parse(raw);
} catch (e) {
  fail(`fixture is not valid JSON: ${e.message}`);
}

if (!fixture.policy || typeof fixture.policy !== 'object') {
  fail('fixture.policy is missing');
}
if (!/no notification/i.test(fixture.policy.disconnectedCoach || '')) {
  fail('policy.disconnectedCoach must state the disconnected outcome');
}
if (!Array.isArray(fixture.cases) || fixture.cases.length === 0) {
  fail('fixture.cases must be a non-empty array');
}

const seenIds = new Set();
for (const testCase of fixture.cases) {
  if (!testCase.id) fail('a case has no id');
  if (seenIds.has(testCase.id)) fail(`duplicate case id ${testCase.id}`);
  seenIds.add(testCase.id);

  if (!Array.isArray(testCase.events) || testCase.events.length === 0) {
    fail(`case ${testCase.id}: events must be a non-empty array`);
  }
  if (!Array.isArray(testCase.coachConnections)) {
    fail(`case ${testCase.id}: coachConnections must be an array`);
  }
  if (!Array.isArray(testCase.expectedRecipients)) {
    fail(`case ${testCase.id}: expectedRecipients must be an array`);
  }
  if (testCase.expectedNotificationCount !== testCase.expectedRecipients.length) {
    fail(
      `case ${testCase.id}: expectedNotificationCount ` +
        `${testCase.expectedNotificationCount} != expectedRecipients length ${testCase.expectedRecipients.length}`,
    );
  }

  const pairKeys = testCase.expectedRecipients.map((r) => `${r.coachId}/${r.sessionId}`);
  if (new Set(pairKeys).size !== pairKeys.length) {
    fail(`case ${testCase.id}: duplicate recipient pair in expectedRecipients`);
  }

  // Simulate dispatch: connected coaches of the completing athlete get one
  // notification per session, however many times the event arrives.
  const simulated = new Set();
  for (const event of testCase.events) {
    for (const conn of testCase.coachConnections) {
      if (conn.athleteId === event.athleteId && conn.connected === true) {
        simulated.add(`${conn.coachId}/${event.sessionId}`);
      }
    }
  }
  const expected = new Set(pairKeys);
  const matches =
    simulated.size === expected.size && [...expected].every((k) => simulated.has(k));
  if (!matches) {
    fail(
      `case ${testCase.id}: policy simulation [${[...simulated].join(', ')}] != ` +
        `expected [${[...expected].join(', ')}]`,
    );
  }
}

for (const required of REQUIRED_CASES) {
  if (!seenIds.has(required)) fail(`missing required case ${required}`);
}

console.log(
  `PASS: ${fixture.cases.length} cases valid in ${path.relative(process.cwd(), fixturePath)}`,
);
