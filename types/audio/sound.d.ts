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
 * }} Sound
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
 *   env?: { window?: any, document?: any, seed?: number, now?: () => number },
 * }} game `themes` by id, with a `menu` among them, and which one each scene plays;
 *   `sounds`: the book of effects; `volumes`: where the sliders start; `hushes`: the
 *   effects that end what Pip was about to say; `sfxRoom`: see mixer.js;
 *   `pipWait`: the longest (s) Pip waits for an effect that tells something (2.5);
 *   `createMusic`: a music engine of the game's own on top of this one. `env` is
 *   for tests; its `now` is a clock in milliseconds that runs while the audio
 *   clock does not.
 * @returns {Sound}
 */
export function createSound({ themes, themeForScene, sounds, volumes: startVolumes, hushes, sfxRoom, pipWait, createMusic, env, }: {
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
};
import { MusicEngine } from './music/engine.js';
