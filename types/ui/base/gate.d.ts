/**
 * @param {{ onPass(): void, onClose?(): void }} handlers `onClose` also runs after a pass
 * @returns {{ close(): void }}
 */
export function openGate({ onPass, onClose }: {
    onPass(): void;
    onClose?(): void;
}): {
    close(): void;
};
