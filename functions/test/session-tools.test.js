/**
 * Regression tests for query_exercise_history (repeated exercise blocks).
 *
 * Runs against the compiled handler in ../lib with a hand-rolled fake
 * Firestore, so no emulator, credentials or live data are needed.
 *
 * From functions/:
 *   npm test   (= npm run build && node --test test/)
 */

const { test } = require('node:test');
const assert = require('node:assert');

const { handleSessionTool, sessionToolDefinitions } = require('../lib/tools/session-tools.js');

const STARTED_AT = '2026-01-05T10:00:00.000Z';
const COMPLETED_AT = '2026-01-05T11:00:00.000Z';

const ts = (iso) => ({ toDate: () => new Date(iso) });

function sessionData(overrides = {}) {
  return {
    startedAt: ts(STARTED_AT),
    completedAt: ts(COMPLETED_AT),
    ...overrides,
  };
}

function makeSession({ id, data = sessionData(), entries = [] }) {
  const state = { entryReads: 0 };
  const doc = {
    id,
    data: () => data,
    ref: {
      collection: (name) => {
        assert.strictEqual(name, 'entries');
        return {
          get: async () => {
            state.entryReads += 1;
            return {
              docs: entries.map((entryData, i) => ({ id: `${id}-entry-${i}`, data: () => entryData })),
            };
          },
        };
      },
    },
  };
  return { doc, state };
}

function makeFakeDb(sessions) {
  const stats = { collectionPaths: [], limits: [] };
  const makeQuery = (limit) => ({
    where: () => makeQuery(limit),
    orderBy: () => makeQuery(limit),
    limit: (n) => {
      stats.limits.push(n);
      return makeQuery(n);
    },
    get: async () => ({ docs: sessions.map((s) => s.doc).slice(0, limit ?? Infinity) }),
  });
  return {
    stats,
    collection: (path) => {
      stats.collectionPaths.push(path);
      assert.match(path, /^users\/[^/]+\/sessions$/);
      return makeQuery(null);
    },
  };
}

async function queryHistoryWithDb(args, sessions) {
  const db = makeFakeDb(sessions);
  const result = await handleSessionTool('query_exercise_history', args, 'test-user', db);
  assert.strictEqual(result.isError, undefined, JSON.stringify(result));
  return { payload: JSON.parse(result.content[0].text), db };
}

async function queryHistory(args, sessions) {
  const { payload } = await queryHistoryWithDb(args, sessions);
  return payload;
}

test('repeated exercises: both blocks survive with their own notes', async () => {
  const warmupSets = [{ reps: 10, weight: 45 }];
  const workingSets = [{ reps: 5, weight: 135 }];
  const session = makeSession({
    id: 's1',
    entries: [
      { exerciseName: 'Squat', sets: warmupSets, notes: 'warm-up' },
      { exerciseName: 'Squat', sets: workingSets, notes: 'working sets' },
    ],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);

  assert.strictEqual(payload.matchCount, 1);
  assert.strictEqual(payload.history.length, 1);
  const result = payload.history[0];

  // Top level keeps the original first-match semantics.
  assert.deepStrictEqual(result.sets, warmupSets);
  assert.strictEqual(result.notes, 'warm-up');

  // Both blocks are listed independently - reps are not summed or merged.
  assert.deepStrictEqual(result.matchingEntries, [
    { exerciseName: 'Squat', sets: warmupSets, notes: 'warm-up' },
    { exerciseName: 'Squat', sets: workingSets, notes: 'working sets' },
  ]);
});

test('matchingEntries includes the first match in document order', async () => {
  const session = makeSession({
    id: 's1',
    entries: [
      { exerciseName: 'Squat', sets: [{ reps: 10 }], notes: 'first' },
      { exerciseName: 'Squat', sets: [{ reps: 8 }] },
      { exerciseName: 'Squat', sets: [{ reps: 5 }], notes: 'last' },
    ],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  const result = payload.history[0];

  assert.deepStrictEqual(result.matchingEntries.map((e) => e.sets[0].reps), [10, 8, 5]);
  assert.deepStrictEqual(result.sets, [{ reps: 10 }]);
  assert.strictEqual(result.notes, 'first');
  assert.strictEqual(result.matchingEntries[0].notes, 'first');
  // Entries without notes omit the key entirely.
  assert.ok(!('notes' in result.matchingEntries[1]));
});

test('variants stay distinct under the existing substring rule', async () => {
  const frontSets = [{ reps: 6, weight: 95 }];
  const backSets = [{ reps: 5, weight: 185 }];
  const session = makeSession({
    id: 's1',
    entries: [
      { exerciseName: 'Front Squat', sets: frontSets, notes: 'upright torso' },
      { exerciseName: 'Back Squat', sets: backSets },
    ],
  });

  const broad = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.strictEqual(broad.matchCount, 1);
  const broadResult = broad.history[0];
  assert.deepStrictEqual(
    broadResult.matchingEntries.map((e) => e.exerciseName),
    ['Front Squat', 'Back Squat']
  );
  assert.deepStrictEqual(broadResult.matchingEntries[0].sets, frontSets);
  assert.deepStrictEqual(broadResult.matchingEntries[1].sets, backSets);
  assert.strictEqual(broadResult.matchingEntries[0].notes, 'upright torso');

  const narrow = await queryHistory({ exerciseName: 'front squat' }, [session]);
  assert.strictEqual(narrow.matchCount, 1);
  assert.deepStrictEqual(narrow.history[0].sets, frontSets);
  assert.ok(!('matchingEntries' in narrow.history[0]));
});

test('zero matches keep the original response shape', async () => {
  const session = makeSession({
    id: 's1',
    entries: [{ exerciseName: 'Bench Press', sets: [{ reps: 5 }] }],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.deepStrictEqual(payload, { exerciseName: 'squat', matchCount: 0, history: [] });
});

test('single match keeps the original response shape without matchingEntries', async () => {
  const session = makeSession({
    id: 's1',
    data: sessionData({ planName: 'Strength', dayName: 'Lower Body' }),
    entries: [{ exerciseName: 'Squat', sets: [{ reps: 5, weight: 135 }], notes: 'felt strong' }],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.strictEqual(payload.matchCount, 1);
  assert.deepStrictEqual(payload.history, [
    {
      sessionId: 's1',
      date: COMPLETED_AT,
      planName: 'Strength',
      dayName: 'Lower Body',
      sets: [{ reps: 5, weight: 135 }],
      notes: 'felt strong',
    },
  ]);
  assert.deepStrictEqual(Object.keys(payload.history[0]).sort(), [
    'date',
    'dayName',
    'notes',
    'planName',
    'sessionId',
    'sets',
  ]);
});

test('day and plan filters exclude sessions without reading their entries', async () => {
  const make = (id, fields) =>
    makeSession({
      id,
      data: sessionData(fields),
      entries: [{ exerciseName: 'Squat', sets: [{ reps: 5 }] }],
    });
  const matching = make('match', { dayName: 'Lower Body', planName: 'Strength' });
  const wrongDay = make('wrong-day', { dayName: 'Upper Body', planName: 'Strength' });
  const wrongPlan = make('wrong-plan', { dayName: 'Lower Body', planName: 'Hypertrophy' });

  const payload = await queryHistory(
    { exerciseName: 'squat', dayName: 'lower', planName: 'strength' },
    [matching, wrongDay, wrongPlan]
  );

  assert.strictEqual(payload.matchCount, 1);
  assert.deepStrictEqual(payload.history.map((r) => r.sessionId), ['match']);
  assert.strictEqual(matching.state.entryReads, 1);
  assert.strictEqual(wrongDay.state.entryReads, 0);
  assert.strictEqual(wrongPlan.state.entryReads, 0);
});

test('session limit counts sessions and stops reading entries past the limit', async () => {
  const first = makeSession({
    id: 's1',
    entries: [
      { exerciseName: 'Squat', sets: [{ reps: 10 }], notes: 'warm-up' },
      { exerciseName: 'Squat', sets: [{ reps: 5 }], notes: 'working' },
    ],
  });
  const second = makeSession({
    id: 's2',
    entries: [{ exerciseName: 'Squat', sets: [{ reps: 5 }] }],
  });
  const third = makeSession({
    id: 's3',
    entries: [{ exerciseName: 'Squat', sets: [{ reps: 5 }] }],
  });

  const { payload, db } = await queryHistoryWithDb(
    { exerciseName: 'squat', limit: 2 },
    [first, second, third]
  );

  // The handler still scans behind the fixed 100-session query cap.
  assert.ok(db.stats.limits.includes(100), `query limits: ${db.stats.limits}`);

  // Counts and limits still refer to sessions, not to matching blocks.
  assert.strictEqual(payload.matchCount, 2);
  assert.deepStrictEqual(payload.history.map((r) => r.sessionId), ['s1', 's2']);
  // The multi-block session keeps every block even at the limit.
  assert.strictEqual(payload.history[0].matchingEntries.length, 2);
  assert.strictEqual(first.state.entryReads, 1);
  assert.strictEqual(second.state.entryReads, 1);
  // Truncation happens before the third session's entries are read.
  assert.strictEqual(third.state.entryReads, 0);

  // The fake honours query limits, so an ignored limit cannot mask a regression.
  const truncated = await db
    .collection('users/test-user/sessions')
    .orderBy('startedAt', 'desc')
    .limit(2)
    .get();
  assert.strictEqual(truncated.docs.length, 2);
});

test('entries without a usable name are skipped and do not disturb the first match', async () => {
  const warmupSets = [{ reps: 10 }];
  const workingSets = [{ reps: 5 }];
  const session = makeSession({
    id: 's1',
    entries: [
      { exerciseName: 'Squat', sets: warmupSets, notes: 'warm-up' },
      { sets: [{ reps: 12 }] },
      { exerciseName: null, sets: [{ reps: 12 }] },
      { exerciseName: 'Squat', sets: workingSets, notes: 'working' },
    ],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.strictEqual(payload.matchCount, 1);
  const result = payload.history[0];
  assert.deepStrictEqual(result.sets, warmupSets);
  assert.strictEqual(result.notes, 'warm-up');
  assert.deepStrictEqual(result.matchingEntries, [
    { exerciseName: 'Squat', sets: warmupSets, notes: 'warm-up' },
    { exerciseName: 'Squat', sets: workingSets, notes: 'working' },
  ]);
});

test('nameless entries before the first match do not shift the first match', async () => {
  const workingSets = [{ reps: 5, weight: 135 }];
  const backoffSets = [{ reps: 3, weight: 155 }];
  const session = makeSession({
    id: 's1',
    entries: [
      { sets: [{ reps: 12 }] },
      { exerciseName: null, sets: [{ reps: 12 }] },
      { exerciseName: 'Squat', sets: workingSets, notes: 'first valid' },
      { exerciseName: 'Squat', sets: backoffSets, notes: 'back-off' },
    ],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.strictEqual(payload.matchCount, 1);
  const result = payload.history[0];
  assert.deepStrictEqual(result.sets, workingSets);
  assert.strictEqual(result.notes, 'first valid');
  assert.deepStrictEqual(result.matchingEntries, [
    { exerciseName: 'Squat', sets: workingSets, notes: 'first valid' },
    { exerciseName: 'Squat', sets: backoffSets, notes: 'back-off' },
  ]);
});

test('session with only nameless entries is a zero match', async () => {
  const session = makeSession({
    id: 's1',
    entries: [
      { sets: [{ reps: 10 }] },
      { exerciseName: null, sets: [{ reps: 10 }] },
    ],
  });

  const payload = await queryHistory({ exerciseName: 'squat' }, [session]);
  assert.deepStrictEqual(payload, { exerciseName: 'squat', matchCount: 0, history: [] });
  // The session was still read - nameless entries are skipped, not avoided.
  assert.strictEqual(session.state.entryReads, 1);
});

test('tool description explains matchingEntries includes the first match', () => {
  const definition = sessionToolDefinitions.find((t) => t.name === 'query_exercise_history');
  assert.ok(definition);
  assert.match(definition.description, /matchingEntries/);
  assert.match(definition.description, /including the first match/);
});
