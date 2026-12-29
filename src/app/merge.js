/**
 * @file Two tabs, one save. What another tab stored is taken over whole; only what this tab changed and has not
 * stored yet is laid on top of it.
 */

/** Whether two values of a save are the same. */
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * What this tab added to a list since `base`, and `theirs` does not hold yet. A thing counts as added here only
 * when `base` did not have it, so that starting again in the other tab is not undone.
 *
 * @template T @param {T[]} base @param {T[]} ours @param {T[]} theirs @returns {T[]}
 */
export const mergeList = (base, ours, theirs) => [...theirs, ...ours.filter((item) => !base.includes(item) && !theirs.includes(item))];

/** The same for numbers, in order. @param {number[]} base @param {number[]} ours @param {number[]} theirs */
export const mergeNumbers = (base, ours, theirs) => mergeList(base, ours, theirs).sort((a, b) => a - b);

/** Counts by name: each name that changed here since `base` stands. */
export function mergeCounts(base = {}, ours = {}, theirs = {}) {
  return { ...theirs, ...Object.fromEntries(Object.entries(ours).filter(([name, value]) => value !== base[name])) };
}

/** Today's counters: what both tabs counted adds up. @param {'levels'|'days'} counts what a game counts */
const mergeToday = (counts) => (base, ours, theirs) => {
  if (same(ours, base)) return theirs;
  // Days are YYYY-MM-DD, so a later day sorts later.
  if (ours.day !== theirs.day) return ours.day > theirs.day ? ours : theirs;
  const from = (name) => (base.day === ours.day ? base[name] : 0);
  const sum = (name) => theirs[name] + Math.max(0, ours[name] - from(name));
  return {
    day: ours.day,
    seconds: sum('seconds'),
    bonus: sum('bonus'),
    [counts]: sum(counts),
    // It goes back to 0 when a break reminder is given.
    sinceBreak: ours.sinceBreak < from('sinceBreak') ? ours.sinceBreak : sum('sinceBreak'),
  };
};

/**
 * @param {Object} game
 * @param {'levels'|'days'} game.counts what `playToday` counts
 * @param {Record<string, (base: any, ours: any, theirs: any) => any>} [game.fields] how a field is laid together
 *   that is more than one value (`mergeNumbers`, `mergeList`, `mergeCounts`, or a game's own)
 * @returns {(base: any, ours: any, theirs: any) => any} takes the save as this tab last read or wrote it, as it
 *   is here, and as another tab stored it
 */
export function createMerge({ counts, fields = {} }) {
  const own = { ...fields, playToday: mergeToday(counts) };
  return (base, ours, theirs) => {
    const merged = { ...theirs };
    for (const [field, value] of Object.entries(ours)) {
      if (!same(value, base[field])) merged[field] = value;
    }
    for (const [field, lay] of Object.entries(own)) merged[field] = lay(base[field], ours[field], theirs[field]);
    return merged;
  };
}
