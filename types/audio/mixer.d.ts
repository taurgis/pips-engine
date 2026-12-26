export function volumeGain(volume: any): number;
/** Keep the old value for a field that is missing or not a number. */
export function mergeVolumes(current: any, next?: {}): {
    master: any;
    music: any;
    sfx: any;
};
/** Gain of the three buses for these volumes. */
export function busGains(volumes: any, muted?: boolean): {
    master: number;
    music: number;
    sfx: number;
};
/**
 * @param {any} ctx
 * @param {{ later?: boolean, sfxRoom?: number }} [options] `later`: the reverb waits for `fillRoom`;
 *   `sfxRoom`: how much of the effects goes into the echo
 */
export function buildGraph(ctx: any, { later, sfxRoom }?: {
    later?: boolean;
    sfxRoom?: number;
}): {
    master: any;
    sfx: any;
    music: any;
    musicIn: any;
    duck: any;
    musicFilter: any;
    reverbSend: any;
    fillRoom: () => boolean;
};
export const SFX_BUS_GAIN: 1.17;
export const MASTER_GAIN: 0.8;
export const DUCK_UNDER_SPEECH: 0.15;
/** Where the music's lowpass stands: open, or dull while a line is read aloud. */
export const MUSIC_CUTOFF_HZ: 12000;
export const SPEECH_CUTOFF_HZ: 800;
