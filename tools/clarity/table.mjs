/** The sums of `run.mjs` as a table, and where one of them fell too far. */

/** So many points a sum may drop (docs/research/clarity.md, CL7). */
export const ALLOWED = 5;
const SUMS = { edge: 'edge at 3:1', top: 'stands out on a figure', grey: 'the same in grey' };

export function table(before, after) {
  const head = `| Level | ${Object.values(SUMS).join(' | ')} |\n| --- | ${Object.keys(SUMS).map(() => '---').join(' | ')} |`;
  const rows = Object.keys(after).map((name) => {
    const cells = Object.keys(SUMS).map((sum) => `${before[name]?.[sum] ?? '-'} to ${after[name][sum]}%`);
    return `| ${name} | ${cells.join(' | ')} |`;
  });
  return `${head}\n${rows.join('\n')}\n`;
}

export function fallen(before, after) {
  return Object.keys(after).flatMap((name) => Object.entries(SUMS)
    .filter(([sum]) => before[name] && after[name][sum] < before[name][sum] - ALLOWED)
    .map(([sum, words]) => `${name}: ${words} ${before[name][sum]}% to ${after[name][sum]}%`));
}
