/** On his four paws, at rest: how the mesh is made, but for the tail. @returns {Sheet} */
export function standing(): Sheet;
/** On his haunches, front legs straight, tail round to one side. @returns {Sheet} */
export function sitting(): Sheet;
/** Up off the floor for joy, at the top of a hop: his back arched and his head thrown back, eyes shut
 *  and mouth open with laughing, both front paws up and his tail up behind him. With
 *  something round about his head (`tucked` 1) he cannot get them up beside it: then he turns a little
 *  and reaches forward and up with them, under it.
 *  @param {number} [tucked] 0 to 1 @returns {Sheet} */
export function hopping(tucked?: number): Sheet;
/** Coming down from it: his front paws reach for the floor first, his haunches still up and his
 *  knees drawn in, or they stick out beside him.
 *  @param {Sheet} s the top of the hop @returns {Sheet} */
export function landing(s: Sheet): Sheet;
/** Gathered for a leap: haunches down, chest low, all four paws under him. @returns {Sheet} */
export function crouched(): Sheet;
/** Down on his elbows with his rump and tail up: how a fox asks another to play. @returns {Sheet} */
export function bowing(): Sheet;
/** Down on his belly, his chin just over his front paws and his tail round to his nose.
 *  @param {number} [doze] 0: head up, 1: on his paws @returns {Sheet} */
export function lying(doze?: number): Sheet;
/** At the end of the push: his hind legs drawn out straight, up on his toes, his front paws hanging
 *  from folded wrists. @param {number} low how far his hind paws are asked under the floor, for a leap
 *  that lifts him while he still stands on them */
export function pushing(low?: number): import("./sheet.js").Sheet;
/** Coming down: his front legs reach for the ground, one a little before the other, his haunches
 *  high behind them and his tail up to keep his balance. */
export function diving(): import("./sheet.js").Sheet;
/** Gathered: he sinks onto his haunches, and drives himself up from them again. @param {number} k */
export function gathering(k: number): import("./sheet.js").Sheet;
/**
 * He holds something down: his front paws planted far ahead on its edge, his chest low over them
 * and his haunches up, as a fox that has pounced. `push` 0 to 1 puts all his weight on it.
 * @param {number} [push] @returns {Sheet}
 */
export function holding(push?: number): Sheet;
/**
 * As a dog that points: his whole body turned to it, nose, back and tail in one line, and the
 * front paw on the child's side up. `aim` is the way there from his eyes, of length 1.
 * @param {readonly number[]} aim @param {number} [chin] how far the camera has him hold it up
 * @returns {Sheet}
 */
export function pointing([x, y, z]: readonly number[], chin?: number): Sheet;
/**
 * He has spotted something and stays where he sits, for a game that sees him from above and would
 * only get his back if he turned to it: head and ears up and to that side, and the front paw on
 * that side lifted before him. `aim` is the way there from his eyes, of length 1.
 * @param {readonly number[]} aim @returns {Sheet}
 */
export function spotting([x, , z]: readonly number[]): Sheet;
/** His tail lies on the floor where he is low, and never goes into it. @param {Sheet} s */
export function grounded(s: Sheet): import("./sheet.js").Sheet;
/** Sitting with both front paws up it comes round in front of his hind feet, or his underside
 *  would show there as a bare band. */
export const TAIL_WRAP: readonly number[][];
/** Straight out behind him at the top of a leap. */
export const TAIL_FLY: number[][];
export function springing(k: number): import("./sheet.js").Sheet;
export function leaping(k: number): Sheet;
export type Sheet = import("./sheet.js").Sheet;
