/**
 * @param {PromptCallbacks} [callbacks]
 * @returns {Prompts}
 */
export function createPrompts(callbacks?: PromptCallbacks): Prompts;
/**
 * What the game does for the cards: `onLayer` puts a layer on the device's back
 * button, and without a `privacyPage` address there is no link.
 */
export type PromptCallbacks = {
    onLayer: (kind: string, onBack: () => void) => () => void;
    onReadAloud: (text: string) => void;
    canReadAloud: () => boolean;
    privacyPage?: () => string;
};
export type Prompts = {
    askGrownUp: (onPass: () => void) => void;
    tired: (actions: {
        onMoreTime(): void;
    }) => void;
    added: (actions: {
        onPlay(): void;
    }) => void;
    crash: (answers?: {
        onGrownups(): void;
        onNo(): void;
    }) => void;
    unsaved: () => void;
};
