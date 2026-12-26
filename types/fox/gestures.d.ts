/** When he pushes off in a pose, and how high in model units. `every` starts the list again. */
export const HOPS: Readonly<{
    jump: {
        at: number[][];
        every: number;
    };
    jumpWet: {
        at: number[][];
        every: number;
    };
}>;
/** The moment that shows a pose best, for calm motion. */
export const STILL: Readonly<{
    idle: 0;
    jump: 1.6;
    wave: 0.72;
    point: 0.8;
    oops: 0.9;
    tired: 6;
    think: 1;
    shake: 0;
    lean: 1;
    heave: 0.3;
}>;
export const POSES: Readonly<{
    idle(): void;
    /** He holds something down by its edge, at rest. */
    lean(T: any, t: any, { aim }: {
        aim: any;
    }): void;
    /** It comes up under his paws: all his weight on it, teeth together. */
    heave(T: any, t: any, { aim }: {
        aim: any;
    }): void;
    /**
     * Cheering, as a fox plays: he gathers and wiggles his rump, springs up as for a mouse, comes down
     * on his front paws, bows with his tail going, and does it again. Then he sits, glad. He does it with
     * his flank to the child and his face too: straight from the front all of this is behind his head.
     * A swimmer under water swims a round (swim.js), and only his face and tail are left to do here.
     */
    jump(T: any, t: any, now: any): void;
    /** Hello and goodnight. A front leg of a fox goes forward and up, hardly aside: he leans over to
     *  the other paw, lifts this one before him and paws the air with it. */
    wave(T: any, t: any): void;
    /** He looks there first, then points, then looks at the child: do you see it? */
    point(T: any, t: any, { aim }: {
        aim: any;
    }): void;
    /** Something went wrong, and it is nobody's fault: a start, ears down, and he rubs his nose over
     *  his wrist. An animal brings its head to its paw, not its paw to its head. After a moment he
     *  looks up at the child over that paw, who may want help just then. Then up again. */
    oops(T: any, t: any): void;
    /** Tired: a yawn with his ears back, down on his belly, his chin on his paws and his tail round to
     *  his nose. Now and then an eye opens and an ear turns. Under water he stays up and nods. */
    tired(T: any, t: any, { wet }: {
        wet: any;
    }): void;
    /** What is that? His head goes from one side to the other to hear where it is, one paw off the
     *  floor, his ears each their own way. */
    think(T: any, t: any): void;
    /** From nose to tail, as a wet fox does. */
    shake(T: any, t: any): void;
}>;
/** Little things he does by himself while he waits, and how long each takes. `dry`: not under water. */
export const FIDGETS: Readonly<{
    /** What was that? */
    tilt: {
        long: number;
        move(T: any, t: any): void;
    };
    /** Nose up, short sniffs. */
    sniff: {
        long: number;
        dry: boolean;
        move(T: any, t: any): void;
    };
    shake: {
        long: number;
        dry: boolean;
        move: (T: any, t: any) => void;
    };
    /** A wash of the paw: it comes up a little, and his head goes down to it. */
    lick: {
        long: number;
        dry: boolean;
        move(T: any, t: any): void;
    };
    /** A stretch, front paws first, with a yawn. */
    stretch: {
        long: number;
        dry: boolean;
        move(T: any, t: any): void;
    };
    /** Glad to be here. */
    wag: {
        long: number;
        move(T: any, t: any): void;
    };
}>;
export type Targets = Record<string, number>;
/**
 * airborne 0..1, under water 0..1, which side he turns to for a cheer, what he points at, and whether he swims (swim.js).
 */
export type Now = {
    air: number;
    wet: number;
    side: number;
    aim: number[] | null;
    swims?: boolean;
};
