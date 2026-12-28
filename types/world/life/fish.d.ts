/**
 * @param {object} options
 * @param {[number, number]} options.from where the school comes in
 * @param {[number, number]} options.to where it is gone again
 * @param {number} [options.count] up to nine
 * @param {number} [options.size]
 * @param {number} [options.speed] units a second, for fish of size 1
 * @param {string} [options.colour]
 * @param {number} [options.opacity]
 * @param {number} [options.seed]
 */
export function fish({ from, to, count, size, speed, colour, opacity, seed }: {
    from: [number, number];
    to: [number, number];
    count?: number;
    size?: number;
    speed?: number;
    colour?: string;
    opacity?: number;
    seed?: number;
}): import("./drawing.js").LifeThing;
