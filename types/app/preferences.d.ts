/**
 * @param {any} save
 * @param {any} previous the save these parts got last, null at the start
 * @param {Object} parts
 * @param {{ setVolumes(mix: any): void, setMuted(muted: boolean): void }} parts.audio
 * @param {any} parts.board null until it is made, after the start screen is drawn
 * @param {Object} [options]
 * @param {string} [options.about] message key of what the page says about the
 *   game (`<meta name="description">`), for a game that says it in the language
 *   on screen
 */
export function applyPreferences(save: any, previous: any, { audio, board }: {
    audio: {
        setVolumes(mix: any): void;
        setMuted(muted: boolean): void;
    };
    board: any;
}, { about }?: {
    about?: string;
}): void;
/**
 * The choices the board needs; also for one that is made after they were applied.
 *
 * @param {any} save
 * @param {{ setCalm(calm: boolean): void, setExtraClear(on: boolean): void, setQuality(quality: any): void }} board
 * @param {any} [previous] the save this board got last, none for a new one
 */
export function applyToBoard(save: any, board: {
    setCalm(calm: boolean): void;
    setExtraClear(on: boolean): void;
    setQuality(quality: any): void;
}, previous?: any): void;
