/**
 * For a test file that takes long: `npm run quick` asks it for a part of its cases when nothing that it
 * measures has changed (`long` in `tools/check/quick.mjs`). `npm test`, `npm run verify` and GitHub always
 * get all of them.
 */
export const partOnly = (url) => (process.env.PIP_QUICK_PART ?? '').split(',')
  .some((file) => file !== '' && url.endsWith(`/${file}`));

/**
 * The cases of a long test file: all of them, or every `step`th one, from the first, when a part is asked for.
 *
 * @template T @param {string} url `import.meta.url` of the test file @param {T[]} cases @returns {T[]}
 */
export const casesOf = (url, cases, step = 10) => (partOnly(url) ? cases.filter((_, i) => i % step === 0) : cases);
