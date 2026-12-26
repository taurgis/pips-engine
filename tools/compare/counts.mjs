/** The counts of boards.mjs, before beside after, and which of them went up. */

/** More than a tenth up is to be said in the pull request (docs/plan.md, EN1). */
const MUCH = 1.1;
/** `calls`, `triangles` and `litter` (kB) are a picture's; `programs` are all of a level, `later` those built during play. */
const NAMES = ['calls', 'triangles', 'programs', 'later', 'litter'];

/** @param {Record<string, Record<string, number>>} before @param {Record<string, Record<string, number>>} after */
export function risen(before, after) {
  return Object.keys(after).flatMap((shot) => NAMES
    .filter((name) => before[shot] && after[shot][name] > before[shot][name] * MUCH)
    .map((name) => `${shot}: ${name} ${before[shot][name]} to ${after[shot][name]}`));
}

/** A table to keep beside the pictures: `before > after` where they differ. */
export function countsTable(before, after) {
  const cell = (shot, name) => {
    const was = before[shot]?.[name];
    const is = after[shot][name];
    return was === undefined || was === is ? `${is}` : `${was} > ${is}`;
  };
  return [
    `| picture | ${NAMES.join(' | ')} (kB) |`,
    `| --- |${' --- |'.repeat(NAMES.length)}`,
    ...Object.keys(after).map((shot) => `| ${shot} | ${NAMES.map((name) => cell(shot, name)).join(' | ')} |`),
    '',
  ].join('\n');
}
