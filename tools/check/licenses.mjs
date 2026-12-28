/**
 * Licence compliance gate of the games and of the engine. Checks the licences in
 * package-lock.json and the notices for everything bundled in dist/.
 *
 * A game's tools/check-licenses.mjs calls `licenseCli` (docs/how-to.md, "A game
 * takes the checks"); the engine's own calls it with where its notices are.
 * Options: [distDir] | --lockfile-only | --root <dir> --dist <dir>
 */

import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLockfileLicenses } from './license/lockfile.mjs';
import { checkNoticesAndDist } from './license/notices.mjs';

// --- 4. Orchestrator & CLI ---------------------------------------------------

/** `notices` is the folder of THIRD_PARTY_NOTICES.txt, `build` the command that makes dist/. */
export function runLicenseCheck({
  rootDir,
  distDir = join(rootDir, 'dist'),
  lockfileOnly = false,
  notices = 'public',
  build = 'npm run build',
}) {
  const failures = [];
  const warnings = [];

  const lockfilePath = join(rootDir, 'package-lock.json');
  let lockStats = { total: 0, prod: 0, dev: 0, scopedExceptionsUsed: 0 };

  if (!existsSync(lockfilePath)) {
    failures.push(`lockfile: package-lock.json not found at ${lockfilePath}`);
  } else {
    try {
      const lockData = JSON.parse(readFileSync(lockfilePath, 'utf8'));
      const lockResult = checkLockfileLicenses(lockData);
      failures.push(...lockResult.failures);
      lockStats = lockResult.stats;
    } catch (err) {
      failures.push(`lockfile: failed to parse package-lock.json: ${err.message}`);
    }
  }

  const noticeResult = checkNoticesAndDist({ rootDir, distDir, lockfileOnly, notices, build });
  failures.push(...noticeResult.failures);
  warnings.push(...noticeResult.warnings);

  return {
    failures,
    warnings,
    stats: {
      ...lockStats,
      bundledCount: noticeResult.bundledCount,
      sectionCount: noticeResult.sectionCount,
      lockfileOnly,
    },
  };
}

function parseCliArgs(argv, defaultRoot) {
  let rootDir = defaultRoot;
  let distArg = null;
  let lockfileOnly = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--lockfile-only') {
      lockfileOnly = true;
    } else if (arg === '--root' && argv[i + 1]) {
      rootDir = resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--dist' && argv[i + 1]) {
      distArg = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('-') && !distArg) {
      distArg = arg;
    }
  }

  const distDir = distArg
    ? (isAbsolute(distArg) ? distArg : join(rootDir, distArg))
    : join(rootDir, 'dist');

  return { rootDir, distDir, lockfileOnly };
}

/**
 * The command line: reports and leaves with 1 on a failure. `root` is the URL of
 * the repository that is checked.
 */
export function licenseCli({ root, argv = process.argv.slice(2), ...where }) {
  const opts = parseCliArgs(argv, fileURLToPath(root));
  const { failures, warnings, stats } = runLicenseCheck({ ...where, ...opts });

  if (warnings.length) {
    console.log('LICENSE CHECK WARNINGS:');
    for (const w of warnings) console.log('  ' + w);
  }
  if (failures.length) {
    console.error('LICENSE COMPLIANCE FAILURES:');
    for (const f of failures) console.error('  ' + f);
    process.exit(1);
  }

  const modeSummary = stats.lockfileOnly
    ? 'lockfile-only mode (dist/ checks skipped)'
    : `${stats.bundledCount} bundled runtime component(s) verified against ${stats.sectionCount} notice section(s)`;
  console.log(
    `LICENSE CHECK OK — ${stats.total} lockfile packages (${stats.prod} prod, ${stats.dev} dev, ` +
    `${stats.scopedExceptionsUsed} scoped dev exceptions); ${modeSummary}`,
  );
}
