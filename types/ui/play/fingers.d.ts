/**
 * @file Whether a finger or a key is at work, for a game's coach: the game tells
 * the screen of a level what a touch did, but not that a finger is on the glass.
 * It only listens, and takes nothing away from anybody.
 */
/**
 * @param {{ onTouch(): void, onLift(): void }} on `onTouch` at every finger or key that comes down,
 *   `onLift` when the last finger is gone
 */
export function watchFingers({ onTouch, onLift }: {
    onTouch(): void;
    onLift(): void;
}): {
    /** A finger is on the glass. */
    readonly down: boolean;
    stop(): void;
};
