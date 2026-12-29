/** Counts by name: each name that changed here since `base` stands. */
export function mergeCounts(base?: {}, ours?: {}, theirs?: {}): {};
/**
 * @param {Object} game
 * @param {'levels'|'days'} game.counts what `playToday` counts
 * @param {Record<string, (base: any, ours: any, theirs: any) => any>} [game.fields] how a field is laid together
 *   that is more than one value (`mergeNumbers`, `mergeList`, `mergeCounts`, or a game's own)
 * @returns {(base: any, ours: any, theirs: any) => any} takes the save as this tab last read or wrote it, as it
 *   is here, and as another tab stored it
 */
export function createMerge({ counts, fields }: {
    counts: "levels" | "days";
    fields?: Record<string, (base: any, ours: any, theirs: any) => any>;
}): (base: any, ours: any, theirs: any) => any;
export function same(a: any, b: any): boolean;
export function mergeList<T>(base: T[], ours: T[], theirs: T[]): T[];
export function mergeNumbers(base: number[], ours: number[], theirs: number[]): number[];
