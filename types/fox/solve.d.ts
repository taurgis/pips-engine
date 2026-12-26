/**
 * Every joint of rig.js for a sheet.
 * @param {Sheet} s @returns {Record<string, any>}
 */
export function solve(s: Sheet): Record<string, any>;
export type Sheet = import("./poses.js").Sheet;
export type V = [number, number, number];
