/**
 * @file Two tabs, one save. What another tab stored is taken over whole; only what this tab changed and has not
 * stored yet is laid on top of it. Trial for package D3 (docs/sharing.md).
 */

export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** What this tab added to a list since `base`, and `theirs` does not hold yet. */
export const mergeList = (base, ours, theirs) => [...theirs, ...ours.filter((item) => !base.includes(item) && !theirs.includes(item))];

/** The same for numbers, in order. */
export const mergeNumbers = (base, ours, theirs) => mergeList(base, ours, theirs).sort((a, b) => a - b);

/** Counts by name: each name that changed here since `base` stands. */
export function mergeCounts(base = {}, ours = {}, theirs = {}) {
  return { ...theirs, ...Object.fromEntries(Object.entries(ours).filter(([name, value]) => value !== base[name])) };
}

/** Today's counters: what both tabs counted adds up. @param {string} counts what a game counts: `levels` or `days` */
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
 * @param {{ counts: 'levels'|'days', fields?: Record<string, (base: any, ours: any, theirs: any, whole: { base: any, ours: any, theirs: any }) => any> }} game
 *   `fields`: how a field is laid together that is more than one value
 * @returns {(base: any, ours: any, theirs: any) => any} the save as this tab last read or wrote it, as it is here, as another tab stored it
 */
export function createMerge({ counts, fields = {} }) {
  const own = { ...fields, playToday: mergeToday(counts) };
  return (base, ours, theirs) => {
    const merged = { ...theirs };
    for (const [field, value] of Object.entries(ours)) {
      if (!same(value, base[field])) merged[field] = value;
    }
    for (const [field, lay] of Object.entries(own)) merged[field] = lay(base[field], ours[field], theirs[field], { base, ours, theirs });
    return merged;
  };
}
