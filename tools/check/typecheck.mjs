/**
 * Type check of a game: its contracts and every file in src/ that names one of
 * them, with the JSDoc types of the contract. Other files are read for their
 * types, but their own mistakes are not reported, so code taken from the other
 * Pip games stays as it is until it uses a contract.
 *
 * A game's tools/typecheck.mjs calls `typecheckCli` with its own TypeScript.
 */
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** `root` is the URL of the game, `contracts` the names of its contract files in src/. */
export function typecheckCli({ root: url, ts, contracts = ['contracts.js'] }) {
  const root = fileURLToPath(url);
  const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
  const { options, fileNames, errors } = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const program = ts.createProgram(fileNames, options);

  const checked = fileNames.filter((file) => contracts.some((name) => file.endsWith(`/src/${name}`)
    || readFileSync(file, 'utf8').includes(name)));
  const found = [
    ...errors,
    ...program.getOptionsDiagnostics(),
    ...program.getGlobalDiagnostics(),
    ...checked.flatMap((file) => {
      const source = program.getSourceFile(file);
      return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];
    }),
  ];

  if (found.length) {
    console.error(ts.formatDiagnostics(found, {
      getCurrentDirectory: () => root,
      getCanonicalFileName: (file) => relative(root, file),
      getNewLine: () => '\n',
    }));
    process.exit(1);
  }
  console.log(`TYPE CHECK OK: ${checked.length} files that use ${contracts.map((name) => `src/${name}`).join(', ')}`);
}
