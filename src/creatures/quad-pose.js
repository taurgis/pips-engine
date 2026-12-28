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

export const FEET = /** @type {const} */ (['fl', 'fr', 'hl', 'hr']);
/** What a `Gait` calls each foot. */
const NAMED = /** @type {const} */ ({ fl: 'FL', fr: 'FR', hl: 'HL', hr: 'HR' });

/** Every number that says how the animal holds itself, at rest and without feet. */
const HOLD = {
  // The whole animal, from its gait (`Root`).
  ry: 0, rz: 0, rpitch: 0, rroll: 0, rsx: 1, rsy: 1, pivot: 0,
  // The body on top of that, and the rest.
  bob: 0, fwd: 0, pitch: 0, yaw: 0, roll: 0, squash: 0,
  // Drawn out along its back, as in the middle of a jump (and a little narrower and lower for it).
  long: 0,
  // The hind end of a back that stretches and bunches (`Plan.rump`), with the hips and the tail.
  rumpY: 0, rumpZ: 0,
  headPitch: 0, headYaw: 0, headRoll: 0, headFwd: 0, headDrop: 0,
  earBack: 0, earL: 0, earR: 0, eyes: 1, noseY: 0, tailPitch: 0, tailYaw: 0,
  carry: 0, shrink: 0, ball: 0, spin: 0, frontPitch: 0, hindPitch: 0,
};
/** Turns of a whole circle, which are blended the short way round. */
export const WRAPS = ['rpitch', 'spin'];

/** @typedef {Record<string, number>} Shape The numbers of `HOLD`, and x, y and z of each paw (`flx` …). */

/** @param {Plan} plan @returns {Shape} */
export function neutralOf(plan) {
  /** @type {Shape} */
  const shape = { ...HOLD };
  for (const foot of FEET) {
    const [x, y, z] = plan.paws[foot];
    Object.assign(shape, { [`${foot}x`]: x, [`${foot}y`]: y, [`${foot}z`]: z });
  }
  return shape;
}

/* ---------------------------------------------------------------- walking */

const frac = (x) => x - Math.floor(x);

/**
 * Where a paw is, `g` of the way round its own cycle, ahead of or behind its
 * place at rest. While it stands it goes back exactly as fast as the body goes
 * forward. It swings ahead on a curve that leaves and meets the floor at the
 * same speed, so that it is planted without a skid.
 * @returns {[number, number]} along, and height as a part of the lift
 */
export function footAt(g, stride, duty) {
  const reach = (stride * duty) / 2;
  if (g < duty) return [reach - stride * g, 0];
  const s = (g - duty) / (1 - duty);
  const slope = -stride * (1 - duty);
  const s2 = s * s;
  const s3 = s2 * s;
  const along = (2 * s3 - 3 * s2 + 1) * -reach + (s3 - 2 * s2 + s) * slope
    + (-2 * s3 + 3 * s2) * reach + (s3 - s2) * slope;
  return [along, Math.sin(Math.PI * s) ** 1.3];
}

/** `footAt` for a paw that comes down at `phase`, after `far` units. */
export const roundOf = (far, stride, duty, phase) => footAt(frac(far / stride + phase), stride, duty);

/**
 * The paws after `far` units of ground, `much` (0 to 1) from standing to walking,
 * at its gait.
 * @param {Shape} s @param {Gait} gait
 * @param {{ front: number, hind: number }} lift how high a paw swings
 */
export function walk(s, gait, lift, far, much) {
  for (const foot of FEET) {
    const [along, up] = roundOf(far, gait.stride, gait.duty, gait.phase[NAMED[foot]]);
    s[`${foot}z`] += along * much;
    s[`${foot}y`] += up * (foot[0] === 'f' ? lift.front : lift.hind) * much;
  }
}

/**
 * Takes the paws that are off the floor up with a body that bounds up, so that their legs keep their length
 * and are not drawn out to the floor. A paw that stands stays where it is.
 * @param {Shape} s with `walk` and `moveWith` in it @param {Gait} gait
 */
export function liftWith(s, gait, far, much) {
  for (const foot of FEET) {
    const g = frac(far / gait.stride + gait.phase[NAMED[foot]]);
    if (g < gait.duty) continue;
    s[`${foot}y`] += Math.max(0, s.ry) * Math.sin((Math.PI * (g - gait.duty)) / (1 - gait.duty)) * much;
  }
}

/** How the whole body moves in this pose, from the gait. In calm motion there is no twist.
 *  @param {Shape} s @param {Gait} gait @param {Pose} pose @param {boolean} calm */
export function moveWith(s, gait, pose, calm) {
  s.pivot = gait.pivot;
  const root = gait.root?.(pose.how, pose.k ?? 0, { far: pose.far ?? 0, twist: calm ? 0 : pose.twist ?? 0 });
  if (!root) return;
  const { y = 0, z = 0, pitch = 0, roll = 0, sx = 1, sy = 1 } = root;
  Object.assign(s, { ry: y, rz: z, rpitch: pitch, rroll: roll, rsx: sx, rsy: sy });
}

/* ---------------------------------------------------------------- paws */

/**
 * Swings a leg that is off the floor from its hip, `ahead` radians forward of straight down as seen from
 * outside and `long` times as long as it is at rest. A leg is swung, never drawn out like elastic: keep
 * `long` under 1.25. Set the paw's own pitch (`tipPaws`) first. `much` blends from where it is.
 * @param {Plan} plan @param {Shape} s with the whole body's move and pitch in it already
 * @param {string} foot
 */
export function swingLeg(plan, s, foot, ahead, long, much) {
  const hind = foot[0] === 'h';
  const hip = plan.hips[foot];
  const rest = plan.paws[foot];
  const reach = Math.hypot(rest[1] + plan.ankle - hip[1], rest[2] - hip[2]) * long;
  const way = ahead + s.rpitch + s.pitch;
  const own = hind ? s.hindPitch : s.frontPitch;
  const y = hip[1] + (hind ? s.rumpY : 0) - Math.cos(way) * reach - plan.ankle * Math.cos(own);
  const z = hip[2] + (hind ? s.rumpZ : 0) + Math.sin(way) * reach - plan.ankle * Math.sin(own);
  s[`${foot}y`] += (y - s[`${foot}y`]) * much;
  s[`${foot}z`] += (z - s[`${foot}z`]) * much;
}

/** Tips the front or hind paws `much` of the way to `tip` as seen from outside (toes down above 0).
 *  @param {Shape} s @param {'frontPitch'|'hindPitch'} which */
export function tipPaws(s, which, tip, much) {
  s[which] += (tip - s.rpitch - s.pitch - s[which]) * much;
}

/** How far a paw is pitched: with the body as far as it goes along (the short way round, in a somersault),
 *  and on top of that its own. */
export const pawPitch = (s, foot) => {
  const body = s.rpitch + s.pitch;
  return s.carry * Math.atan2(Math.sin(body), Math.cos(body)) + (foot[0] === 'f' ? s.frontPitch : s.hindPitch);
};

/** A pitched paw is long enough to dig its end into the floor: this is as low as its middle goes. */
export const pawFloor = (plan, s, foot) => {
  const toe = plan.toe?.[foot[0] === 'f' ? 'front' : 'hind'] ?? 0;
  return toe * Math.abs(Math.sin(pawPitch(s, foot))) - 0.012;
};
