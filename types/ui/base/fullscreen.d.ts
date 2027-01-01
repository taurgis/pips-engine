/**
 * @param {Object} [options]
 * @param {string} [options.className]
 * @param {string} [options.style] whose icon style sheet draws it, as `icon` takes it
 * @param {ReturnType<typeof createFullscreen>} [options.screen] a stand-in in a test
 * @param {Document} [options.doc]
 * @returns {HTMLElement|null} nothing where there is no full screen to be had
 */
export function fullscreenButton({ className, style, screen, doc, }?: {
    className?: string;
    style?: string;
    screen?: ReturnType<typeof createFullscreen>;
    doc?: Document;
}): HTMLElement | null;
import { createFullscreen } from '../../platform/fullscreen.js';
