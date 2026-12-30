/**
 * @typedef {{
 *   unlock(): void,
 *   setMuted(muted: boolean): void,
 *   setVolumes(volumes: { master?: number, music?: number, sfx?: number }): void,
 *   scene(name: any): void,
 *   sfx(name: string, detail?: { keep?: boolean, then?: { text: string, mood?: string }, [field: string]: any }): void,
 *   pipSay(text: string, mood?: string): void,
 *   suspend(): void,
 *   resume(): void,
 *   close(): void,
 *   retune(): void,
 * }} Sound
 *
 * @typedef {{
 *   gain: any,
 *   underSpeech: number,
 *   tick(lookahead: number): void,
 *   stop(): void,
 * }} Beside sounds that go on by themselves, such as the place round the child:
 *   `gain` is the gain of their own way out, turned down to `underSpeech` while a
 *   line is read aloud; `tick` plans them `lookahead` seconds ahead, while the
 *   effects can be heard, and `stop` ends what is planned
 */
/**
 * @param {{
 *   themes: Readonly<Record<string, any>>,
 *   themeForScene: (scene: any) => string,
 *   sounds: Readonly<Record<string, import('./effects.js').Sound>>,
 *   volumes: { master: number, music: number, sfx: number },
 *   hushes?: readonly string[],
 *   sfxRoom?: number,
 *   pipWait?: number,
 *   createMusic?: (ctx: any, graph: any, options: { themes: any, seed: number, now: () => number }) => MusicEngine,
 *   still?: readonly string[],
 *   tune?: (music: any, scene: any) => void,
 *   busy?: (scene: any, moving: boolean) => boolean,
 *   createBudget?: (clock: () => number) => {
 *     acquire(start: number, end: number, important?: boolean): boolean, everyStep?: boolean, clear?: () => void,
 *   },
 *   beside?: (ctx: any, output: any, budget: any, seed: number) => Beside | null,
 *   env?: { window?: any, document?: any, seed?: number, now?: () => number },
 * }} game `themes` by id, with a `menu` among them, and which one each scene plays;
 *   `sounds`: the book of effects; `volumes`: where the sliders start; `hushes`: the
 *   effects that end what Pip was about to say; `sfxRoom`: see mixer.js;
 *   `pipWait`: the longest (s) Pip waits for an effect that tells something (2.5);
 *   `createMusic`: a music engine of the game's own on top of this one. `still`:
 *   the effects of something that moves on by itself, which do not hold up the
 *   building of notes; `tune`: sets the music for a scene (its theme), again on
 *   `retune`; `busy`: whether building has to wait, told whether something on
 *   screen may still move; `createBudget`: the voices of the effects (12), and of
 *   what sounds beside them; with `everyStep` every step of an effect takes one,
 *   not only its notes; `beside`: what goes on beside the effects, made with the
 *   context. `env` is for tests; its `now` is a clock in milliseconds that runs
 *   while the audio clock does not.
 * @returns {Sound}
 */
export function createSound({ themes, themeForScene, sounds, volumes: startVolumes, hushes, sfxRoom, pipWait, createMusic, still, tune, busy, createBudget, beside, env, }: {
    themes: Readonly<Record<string, any>>;
    themeForScene: (scene: any) => string;
    sounds: Readonly<Record<string, import("./effects.js").Sound>>;
    volumes: {
        master: number;
        music: number;
        sfx: number;
    };
    hushes?: readonly string[];
    sfxRoom?: number;
    pipWait?: number;
    createMusic?: (ctx: any, graph: any, options: {
        themes: any;
        seed: number;
        now: () => number;
    }) => MusicEngine;
    still?: readonly string[];
    tune?: (music: any, scene: any) => void;
    busy?: (scene: any, moving: boolean) => boolean;
    createBudget?: (clock: () => number) => {
        acquire(start: number, end: number, important?: boolean): boolean;
        everyStep?: boolean;
        clear?: () => void;
    };
    beside?: (ctx: any, output: any, budget: any, seed: number) => Beside | null;
    env?: {
        window?: any;
        document?: any;
        seed?: number;
        now?: () => number;
    };
}): Sound;
export type Sound = {
    unlock(): void;
    setMuted(muted: boolean): void;
    setVolumes(volumes: {
        master?: number;
        music?: number;
        sfx?: number;
    }): void;
    scene(name: any): void;
    sfx(name: string, detail?: {
        keep?: boolean;
        then?: {
            text: string;
            mood?: string;
        };
        [field: string]: any;
    }): void;
    pipSay(text: string, mood?: string): void;
    suspend(): void;
    resume(): void;
    close(): void;
    retune(): void;
};
/**
 * sounds that go on by themselves, such as the place round the child:
 *  `gain` is the gain of their own way out, turned down to `underSpeech` while a
 *  line is read aloud; `tick` plans them `lookahead` seconds ahead, while the
 *  effects can be heard, and `stop` ends what is planned
 */
export type Beside = {
    gain: any;
    underSpeech: number;
    tick(lookahead: number): void;
    stop(): void;
};
import { MusicEngine } from './music/engine.js';
