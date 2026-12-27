export namespace PAGES {
    namespace install {
        export let title: string;
        export { installSteps as view };
    }
    namespace backup {
        let title_1: string;
        export { title_1 as title };
        export { backup as view };
    }
    namespace restore {
        let title_2: string;
        export { title_2 as title };
        export { restore as view };
    }
    namespace reset {
        let title_3: string;
        export { title_3 as title };
        export { reset as view };
    }
    namespace licenses {
        let title_4: string;
        export { title_4 as title };
        export { licenses as view };
    }
}
/**
 * iOS has no question of its own: these are the steps, in the words of Pip's
 * Pocket Forts. The installed app starts empty, so they name the backup.
 *
 * @param {{ up(): void }} screen
 */
declare function installSteps(screen: {
    up(): void;
}): (HTMLParagraphElement | HTMLButtonElement | HTMLOListElement)[];
/** @param {{ exportSave(): string }} screen */
declare function backup_1(screen: {
    exportSave(): string;
}): (HTMLParagraphElement | HTMLButtonElement)[];
/** @param {{ importSave(text: string): string, done(note: string): void }} screen */
declare function restore_1(screen: {
    importSave(text: string): string;
    done(note: string): void;
}): (HTMLParagraphElement | HTMLButtonElement)[];
/** @param {{ reset(): void, up(): void, done(note: string): void }} screen */
declare function reset_1(screen: {
    reset(): void;
    up(): void;
    done(note: string): void;
}): (HTMLParagraphElement | HTMLButtonElement)[];
/** The full texts ship with the game and are cached with it: no link leads out. */
declare function licenses_1(): HTMLPreElement[];
export {};
