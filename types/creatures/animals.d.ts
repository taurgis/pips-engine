/**
 * Everybody of a level. `entries[id]` is who `set(id, pose)` moves; an empty one
 * (a game's own figure) keeps its number free. Nobody is seen before it has a
 * place.
 * In a pose with `loose` above 0, ears, tails, heads and bellies follow on
 * springs (loose.js), by that share of the most each may swing.
 * @param {readonly (Entry|null|undefined)[]} entries
 * @param {{ preset?: Preset }} [options]
 */
export function createAnimals(entries: readonly (Entry | null | undefined)[], { preset }?: {
    preset?: Preset;
}): {
    /** Add this to the scene. */
    object: any;
    /** Where one is and how it holds itself; without a pose it is put away, unseen.
     *  @param {number} id @param {Pose|null} pose */
    set(id: number, pose: Pose | null): void;
    /** @param {number} dt seconds @param {boolean} still calm motion */
    update(dt: number, still: boolean): void;
    /** A finger on one of them. Nothing answers yet (docs/animals.md, AN4).
     *  @param {number} _id @param {number} [_side] */
    poke(_id: number, _side?: number): void;
    dispose(): void;
};
export function animalSteps(preset: Preset, entries: readonly (Entry | null)[]): (() => void)[];
export type Pose = import("./quad-pose.js").Pose;
export type Triple = import("./quad-pose.js").Triple;
export type Preset = "high" | "balanced" | "saver";
export type Joints = [string, string | null, Triple][];
export type Anchors = Record<string, any>;
export type Kind = {
    name: string;
    size?: number;
    anchors?: Anchors;
    joints: Joints;
    neutral: Record<string, number>;
    parts(preset: Preset): import("./animal-parts.js").Part[] | Iterable<import("./animal-parts.js").Part[]>;
    shape(s: Record<string, number>, pose: Pose, moment: import("./habits.js").Moment): void;
    bend(rig: import("./quad.js").Rig, s: Record<string, number>): void;
    look?(s: Record<string, number>, yaw: number): void;
    blend?(from: Record<string, number>, target: Record<string, number>): number | undefined;
    between?(s: Record<string, number>, mix: number, from: Record<string, number>, target: Record<string, number>, calm: boolean): boolean | void;
};
/**
 * Something an animal has on it. `name` says everything that makes its shapes
 * differ, its colours included.
 */
export type Extra = {
    name: string;
    joints?(anchors: Anchors): Joints;
    neutral?: Record<string, number>;
    parts(preset: Preset, anchors: Anchors): import("./animal-parts.js").Part[];
    shape?(s: Record<string, number>, pose: Pose, moment: import("./habits.js").Moment): void;
    bend?(rig: import("./quad.js").Rig, s: Record<string, number>): void;
};
/**
 * One animal of a level. `size` scales it, its ink line too. `line` says how wide
 * that line is instead, as at size `line`: 1 for one that is drawn large beside
 * figures of size 1. It may not be under 0.72 of `size`, where the line shader
 * no longer reads it.
 */
export type Entry = {
    kind: Kind;
    extras?: Extra[];
    size?: number;
    line?: number;
};
