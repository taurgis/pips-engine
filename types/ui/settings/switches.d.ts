/**
 * A switch as the pages draw it. `key` names its button, `drawing` is a name of
 * `ui/base/icons.js` (a game adds its own with `addIcons`), `state` the word for
 * on or off, `help` what it does; `fixed` cannot be changed here.
 *
 * @typedef {{ key: string, drawing: import('../base/icons.js').IconName, label: string, on: boolean,
 *   state: string, fixed?: boolean, help?: string, onToggle(): void }} Switch
 */
/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean }} screen
 * @returns {Record<'sound'|'readAloud'|'calm'|'leftHanded'|'extraClear', Switch>}
 */
export function childSwitches(screen: {
    save(): any;
    change(patch: any): void;
    hasVoice(): boolean;
}): Record<"sound" | "readAloud" | "calm" | "leftHanded" | "extraClear", Switch>;
/**
 * A switch as the pages draw it. `key` names its button, `drawing` is a name of
 * `ui/base/icons.js` (a game adds its own with `addIcons`), `state` the word for
 * on or off, `help` what it does; `fixed` cannot be changed here.
 */
export type Switch = {
    key: string;
    drawing: import("../base/icons.js").IconName;
    label: string;
    on: boolean;
    state: string;
    fixed?: boolean;
    help?: string;
    onToggle(): void;
};
