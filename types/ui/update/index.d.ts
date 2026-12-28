/**
 * @param {{ onUpdate: () => void }} actions `onUpdate` loads the new version
 * @returns {HTMLDivElement} the bar; put it on the screen that may offer the update
 */
export function updateBanner({ onUpdate }: {
    onUpdate: () => void;
}): HTMLDivElement;
