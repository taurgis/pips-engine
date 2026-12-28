/**
 * @param {{ save(): Object, change(patch: Object): void, hasVoice(): boolean }} screen
 * @returns {Record<'sound'|'readAloud'|'calm'|'leftHanded'|'extraClear', { key: string,
 *   drawing: import('../base/icons.js').IconName, label: string, on: boolean, state: string,
 *   fixed: boolean, help: string, onToggle(): void }>} `fixed` cannot be changed here
 */
export function childSwitches(screen: {
    save(): any;
    change(patch: any): void;
    hasVoice(): boolean;
}): Record<"sound" | "readAloud" | "calm" | "leftHanded" | "extraClear", {
    key: string;
    drawing: import("../base/icons.js").IconName;
    label: string;
    on: boolean;
    state: string;
    fixed: boolean;
    help: string;
    onToggle(): void;
}>;
