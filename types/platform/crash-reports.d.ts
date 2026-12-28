/**
 * @file Crash reports (Sentry) for a game that children play.
 *
 * - Off until an adult turns them on. A build without a DSN has no switch.
 * - The SDK is not in the main bundle: it is loaded only after that yes.
 *   It is the game's own package, so the game says how it is loaded
 *   (`loadSdk`), only when the build has a DSN: a build without one then does
 *   not carry it at all.
 * - Errors only: no tracing, logs, replay, sessions or feedback.
 * - No personal or device data, and every event is scrubbed before it leaves.
 * - Turning them off stops sending at once.
 */
/** Strip everything that is not needed to fix a crash. */
export function scrubEvent(event: any): any;
/** A real crash of the game, not an extension, a blocked script or browser noise. */
export function isGameCrash(error: any, filename?: string, origin?: string): boolean;
/**
 * @param {{ dsn?: string, release?: string, environment?: string,
 *           loadSdk?: () => Promise<any> }} [config] without `loadSdk` nothing is available
 */
export function createCrashReports({ dsn, release, environment, loadSdk, }?: {
    dsn?: string;
    release?: string;
    environment?: string;
    loadSdk?: () => Promise<any>;
}): {
    available: () => boolean;
    options: () => {
        dsn: string;
        release: string;
        environment: string;
        dataCollection: {
            userInfo: boolean;
            cookies: boolean;
            httpHeaders: boolean;
            httpBodies: any[];
            urlQueryParams: boolean;
            stackFrameVariables: boolean;
        };
        maxBreadcrumbs: number;
        sendClientReports: boolean;
        integrations: (defaults: any) => any;
        beforeBreadcrumb: () => any;
        beforeSend: (event: any) => any;
    };
    set: (on: any) => Promise<boolean>;
    watch: ({ onCrashWhileOff, target }?: {
        onCrashWhileOff?: () => void;
        target?: any;
    }) => () => void;
};
