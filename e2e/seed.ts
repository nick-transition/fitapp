import { execFileSync } from 'node:child_process';

export interface SeedOptions {
  /** Environment handed to the seed script (inherited output, emulator hosts). */
  env?: NodeJS.ProcessEnv;
}

/**
 * Runs the emulator seed script.
 *
 * The script path is passed as a single argument to the current Node binary
 * instead of being interpolated into a shell command line, so checkouts whose
 * absolute path contains spaces (or other shell metacharacters) still work.
 * The child inherits stdio so seed output stays in the Playwright log.
 */
export function runSeed(seedPath: string, options: SeedOptions = {}): void {
  execFileSync(process.execPath, [seedPath], {
    stdio: 'inherit',
    env: options.env ?? process.env,
  });
}
