/**
 * The type declarations of the package, written from the JSDoc of src/ into
 * types/ (`npm run types`). They are kept in git, because a game reads them
 * straight from GitHub, where nothing is built. `--check` writes nothing and
 * fails when they are out of date.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

/** Writes the declarations of src/ into `out`. */
export function writeTypes(out) {
  const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(process.execPath, [tsc, '-p', join(root, 'tsconfig.types.json'), '--outDir', out], { cwd: root, stdio: 'inherit' });
}

/** The files below `dir`, by their path in it. */
function filesOf(dir) {
  return new Map(readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name);
      return [relative(dir, path), readFileSync(path, 'utf8')];
    }));
}

/** The declarations that differ between types/ and what src/ gives now. */
export function staleTypes() {
  const fresh = mkdtempSync(join(tmpdir(), 'pips-types-'));
  try {
    writeTypes(fresh);
    const want = filesOf(fresh);
    const have = filesOf(join(root, 'types'));
    return [...new Set([...want.keys(), ...have.keys()])].filter((file) => want.get(file) !== have.get(file)).sort();
  } finally {
    rmSync(fresh, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const stale = staleTypes();
    if (stale.length) {
      console.error(`types/ is out of date (${stale.join(', ')}). Run npm run types.`);
      process.exit(1);
    }
    console.log('TYPES OK');
  } else {
    rmSync(join(root, 'types'), { recursive: true, force: true });
    writeTypes(join(root, 'types'));
  }
}
