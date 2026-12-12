import { test, expect } from '@playwright/test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { runSeed } from './seed';

// Stand-in for scripts/seed_emulator.js: records one line per invocation so the
// test can assert the seed ran exactly once, and echoes the emulator host env.
const STAND_IN = `
require('node:fs').appendFileSync(
  process.env.SEED_MARKER_FILE,
  'ran:' + process.env.FIRESTORE_EMULATOR_HOST + '\\n',
);
`;

test.describe('seed invocation', () => {
  let root: string;

  test.beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'fitapp-seed-'));
  });

  test.afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  for (const folder of ['plain', 'checkout with spaces']) {
    test(`runs exactly once from a ${folder} checkout path`, () => {
      const dir = path.join(root, folder);
      mkdirSync(dir, { recursive: true });
      const seedPath = path.join(dir, 'stand_in_seed.js');
      writeFileSync(seedPath, STAND_IN);
      const marker = path.join(root, `${folder.replace(/\s+/g, '-')}.log`);

      runSeed(seedPath, {
        env: {
          ...process.env,
          SEED_MARKER_FILE: marker,
          FIRESTORE_EMULATOR_HOST: 'emulator-host:8081',
        },
      });

      // One line here and the host value below prove: single run, no shell
      // word-splitting on the space, and the caller's env survived intact.
      expect(readFileSync(marker, 'utf8')).toBe('ran:emulator-host:8081\n');
    });
  }

  test('a failing seed still fails setup', () => {
    const dir = path.join(root, 'plain');
    mkdirSync(dir, { recursive: true });
    const seedPath = path.join(dir, 'failing_seed.js');
    writeFileSync(seedPath, 'process.exit(3);');

    expect(() => runSeed(seedPath)).toThrow();
  });
});
