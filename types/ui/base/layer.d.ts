/** @file A dialog on the device's back button: back closes it, and closing it takes it off again. */
/**
 * The entry goes on before the dialog opens, so that whatever the dialog opens
 * in the same moment lies above it. Closing one dialog and opening the next in
 * the same tap needs no wait: the back button's history replaces the entry.
 *
 * @template {{ close(): void }} T
 * @param {(kind: string, onBack: () => void) => () => void} onLayer
 * @param {string} kind
 * @param {(leave: () => void) => T} open opens the dialog; it calls `leave` when that closes
 * @returns {T} what `open` returned
 */
export function openLayer<T extends {
    close(): void;
}>(onLayer: (kind: string, onBack: () => void) => () => void, kind: string, open: (leave: () => void) => T): T;
