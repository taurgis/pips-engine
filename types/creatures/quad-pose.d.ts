/** @typedef {Record<string, number>} Shape The numbers of `HOLD`, and x, y and z of each paw (`flx` …). */
/** @param {Plan} plan @returns {Shape} */
export function neutralOf(plan: Plan): Shape;
/**
 * Where a paw is, `g` of the way round its own cycle, ahead of or behind its
 * place at rest. While it stands it goes back exactly as fast as the body goes
 * forward. It swings ahead on a curve that leaves and meets the floor at the
 * same speed, so that it is planted without a skid.
 * @returns {[number, number]} along, and height as a part of the lift
 */
export function footAt(g: any, stride: any, duty: any): [number, number];
/**
 * The paws after `far` units of ground, `much` (0 to 1) from standing to walking,
 * at its gait.
 * @param {Shape} s @param {Gait} gait
 * @param {{ front: number, hind: number }} lift how high a paw swings
 */
export function walk(s: Shape, gait: Gait, lift: {
    front: number;
    hind: number;
}, far: any, much: any): void;
/**
 * Takes the paws that are off the floor up with a body that bounds up, so that their legs keep their length
 * and are not drawn out to the floor. A paw that stands stays where it is.
 * @param {Shape} s with `walk` and `moveWith` in it @param {Gait} gait
 */
export function liftWith(s: Shape, gait: Gait, far: any, much: any): void;
/** How the whole body moves in this pose, from the gait. In calm motion there is no twist.
 *  @param {Shape} s @param {Gait} gait @param {Pose} pose @param {boolean} calm */
export function moveWith(s: Shape, gait: Gait, pose: Pose, calm: boolean): void;
/**
 * Swings a leg that is off the floor from its hip, `ahead` radians forward of straight down as seen from
 * outside and `long` times as long as it is at rest. A leg is swung, never drawn out like elastic: keep
 * `long` under 1.25. Set the paw's own pitch (`tipPaws`) first. `much` blends from where it is.
 * @param {Plan} plan @param {Shape} s with the whole body's move and pitch in it already
 * @param {string} foot
 */
export function swingLeg(plan: Plan, s: Shape, foot: string, ahead: any, long: any, much: any): void;
/** Tips the front or hind paws `much` of the way to `tip` as seen from outside (toes down above 0).
 *  @param {Shape} s @param {'frontPitch'|'hindPitch'} which */
export function tipPaws(s: Shape, which: "frontPitch" | "hindPitch", tip: any, much: any): void;
/**
 * @file The numbers of an animal on four legs, without anything that draws: how
 * it holds itself (`Shape`) and how its paws walk. The figure turns them into
 * joints (quad.js) and balls.js into the balls that measure it, so the two never
 * disagree.
 */
/**
 * How an animal gets about, as numbers. `stride`: ground covered in one round of
 * the legs. `duty`: the share of the round that a foot stands. `phase`: when in
 * the round each foot comes down (HL HR FL FR). `speed`: units a second. `hop`:
 * how far a leap rises above the higher of its two ends. `pivot`: height of the
 * middle that the body turns about. `root`: how the body moves as a whole.
 * `rolls`: goes downhill as a ball.
 * @typedef {{ stride: number, duty: number, phase: Readonly<Record<string, number>>, speed: number, hop: number,
 *             pivot: number, rolls?: true,
 *             root?: (how: string, k: number, more?: { far?: number, twist?: number, calm?: boolean }) => Root | null }} Gait
 */
/** What is left out is 0, or 1 for the two scales: `y` up, `z` forward, `pitch`
 *  (positive: head forward), `roll`, `sx` wider, `sy` higher.
 *  @typedef {{ y?: number, z?: number, pitch?: number, roll?: number, sx?: number, sy?: number }} Root */
/**
 * Where an animal is and how it holds itself. `y` is the floor under it, `turn`
 * about y (0: towards +z). `how` names what it does, `k` how far into it, `far`
 * the ground covered in 'go', `twist` a turn in a leap, `tilt` `[x, z]` of the
 * floor it stands on, `look` a place its head turns to. `loose`: how much room
 * its ears and tail have to swing, none when not said (loose.js).
 * @typedef {{ x: number, y: number, z: number, turn: number, how: string, k?: number, far?: number,
 *             twist?: number, tilt?: [number, number], look?: [number, number, number], loose?: number }} Pose
 */
/** @typedef {[number, number, number]} Triple */
/**
 * What an animal is made of, for this body plan. All places at rest. `ankle`: how
 * far above the floor a leg ends. `ball`: the height of its middle when curled.
 * @typedef {{
 *   body: Triple, rump?: Triple, head: Triple, earL?: Triple, earR?: Triple, eyes: Triple, nose: Triple, tail?: Triple,
 *   hips: { fl: Triple, fr: Triple, hl: Triple, hr: Triple },
 *   paws: { fl: Triple, fr: Triple, hl: Triple, hr: Triple },
 *   ankle: number, toe?: { front: number, hind: number }, ball?: { y: number },
 * }} Plan
 */
export const FEET: readonly ["fl", "fr", "hl", "hr"];
/** Turns of a whole circle, which are blended the short way round. */
export const WRAPS: string[];
export function roundOf(far: any, stride: any, duty: any, phase: any): [number, number];
export function pawPitch(s: any, foot: any): any;
export function pawFloor(plan: any, s: any, foot: any): number;
/**
 * The numbers of `HOLD`, and x, y and z of each paw (`flx` …).
 */
export type Shape = Record<string, number>;
/**
 * How an animal gets about, as numbers. `stride`: ground covered in one round of
 * the legs. `duty`: the share of the round that a foot stands. `phase`: when in
 * the round each foot comes down (HL HR FL FR). `speed`: units a second. `hop`:
 * how far a leap rises above the higher of its two ends. `pivot`: height of the
 * middle that the body turns about. `root`: how the body moves as a whole.
 * `rolls`: goes downhill as a ball.
 */
export type Gait = {
    stride: number;
    duty: number;
    phase: Readonly<Record<string, number>>;
    speed: number;
    hop: number;
    pivot: number;
    rolls?: true;
    root?: (how: string, k: number, more?: {
        far?: number;
        twist?: number;
        calm?: boolean;
    }) => Root | null;
};
/**
 * What is left out is 0, or 1 for the two scales: `y` up, `z` forward, `pitch`
 * (positive: head forward), `roll`, `sx` wider, `sy` higher.
 */
export type Root = {
    y?: number;
    z?: number;
    pitch?: number;
    roll?: number;
    sx?: number;
    sy?: number;
};
/**
 * Where an animal is and how it holds itself. `y` is the floor under it, `turn`
 * about y (0: towards +z). `how` names what it does, `k` how far into it, `far`
 * the ground covered in 'go', `twist` a turn in a leap, `tilt` `[x, z]` of the
 * floor it stands on, `look` a place its head turns to. `loose`: how much room
 * its ears and tail have to swing, none when not said (loose.js).
 */
export type Pose = {
    x: number;
    y: number;
    z: number;
    turn: number;
    how: string;
    k?: number;
    far?: number;
    twist?: number;
    tilt?: [number, number];
    look?: [number, number, number];
    loose?: number;
};
export type Triple = [number, number, number];
/**
 * What an animal is made of, for this body plan. All places at rest. `ankle`: how
 * far above the floor a leg ends. `ball`: the height of its middle when curled.
 */
export type Plan = {
    body: Triple;
    rump?: Triple;
    head: Triple;
    earL?: Triple;
    earR?: Triple;
    eyes: Triple;
    nose: Triple;
    tail?: Triple;
    hips: {
        fl: Triple;
        fr: Triple;
        hl: Triple;
        hr: Triple;
    };
    paws: {
        fl: Triple;
        fr: Triple;
        hl: Triple;
        hr: Triple;
    };
    ankle: number;
    toe?: {
        front: number;
        hind: number;
    };
    ball?: {
        y: number;
    };
};
