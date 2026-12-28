/** Called once by a game, before any dialog opens. @param {DialogDress} next */
export function dressDialogs(next: DialogDress): void;
/**
 * Open a modal dialog using the shared core chrome and keyboard focus trap.
 *
 * @param {object} options
 * @param {string} options.label Accessible dialog name (`aria-label`).
 * @param {string} options.closeLabel Accessible label for the close button.
 * @param {string} [options.overlayClass] Extra class name(s) on the overlay wrapper.
 * @param {string} [options.cardClass] Extra class name(s) on the `.modal-card` dialog.
 * @param {boolean} [options.calm] Suppresses entrance animation when calm motion is active.
 * @param {string} [options.contentHtml] Inner HTML appended after the shared close button.
 * @param {string|((card: HTMLElement) => HTMLElement|null)} [options.initialFocus]
 * @param {(event: KeyboardEvent) => void} [options.onKeyDown] Extra key handler (e.g. arrow paging).
 * @param {(options?: any) => void} [options.onClose] Called once when the dialog closes.
 * @param {Document} [options.doc] Document override for tests.
 */
export function openDialog({ label, closeLabel, overlayClass, cardClass, calm, contentHtml, initialFocus, onKeyDown, onClose, doc, }: {
    label: string;
    closeLabel: string;
    overlayClass?: string;
    cardClass?: string;
    calm?: boolean;
    contentHtml?: string;
    initialFocus?: string | ((card: HTMLElement) => HTMLElement | null);
    onKeyDown?: (event: KeyboardEvent) => void;
    onClose?: (options?: any) => void;
    doc?: Document;
}): {
    overlay: HTMLDivElement;
    card: HTMLElement;
    closeButton: Element;
    close: (options?: any) => void;
    focusInitial: () => void;
};
export function isDialogOpen(): boolean;
/**
 * What a game adds to every dialog, the ones the engine opens too.
 */
export type DialogDress = {
    /**
     * the close button stands in a bar (`.modal-bar`) that stays at the top of a card
     * that scrolls
     */
    bar?: boolean;
    /**
     * runs when a
     * dialog has opened; what it returns runs when it closes
     */
    watch?: (overlay: HTMLElement, card: HTMLElement, doc: Document) => (() => void);
};
