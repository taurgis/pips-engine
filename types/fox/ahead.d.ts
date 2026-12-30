/**
 * Run `steps` one at a time, then `make` gives him. `make` first does whatever
 * steps were not run, so a screen that cannot wait any longer just calls it.
 * Both work once. Every option of `createPip` counts.
 * @param {NonNullable<Parameters<typeof createPip>[0]>} [options]
 */
export function createPipAhead(options?: NonNullable<Parameters<typeof createPip>[0]>): {
    steps: (() => void)[];
    make(): {
        group: any;
        bones: Record<string, Bone>;
        readonly pose: string;
        readonly busy: boolean;
        readonly landed: number;
        holds(on: boolean): void;
        setPose(mood: string | null): void;
        act(how: import("./travel.js").How | (string & {}) | null, k?: number, more?: Partial<import("./travel-moves.js").Pose> & Record<string, any>): void;
        turnsTo(next: number): void;
        perk(): void;
        poke(on?: number): void;
        hush(on: boolean): void;
        hop(height?: number): void;
        say(seconds: number): void;
        look(at: [number, number, number] | null): void;
        setWet(next: number): void;
        setGuard(ball: import("./moves.js").Guard | null): void;
        setCalm(next: any): void;
        update(dt: number): void;
        dispose(): void;
    };
};
import { createPip } from './Pip.js';
