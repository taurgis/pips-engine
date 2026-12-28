/**
 * What a game hands `VitePWA`: the card of the installed app (`manifest`) and what the worker keeps
 * (`offline`). The game keeps the call to VitePWA and what only it has in it. The order of the keys
 * is that of the games, so that the built files stay the same.
 */

const ICONS = [
  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
  { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

/** The kinds of files a game keeps for playing without internet, in the order of the pattern. */
export const KINDS = ['js', 'css', 'html', 'png', 'svg', 'woff2', 'webp', 'txt'];

/**
 * @param {object} game
 * @param {string} game.folder the folder on the origin, such as `pips-penguins`; the other games share the origin
 * @param {string} game.name
 * @param {string} game.shortName
 * @param {string} game.description
 * @param {string} game.colour of the background and the bar
 * @param {object[]} [game.screenshots] what a browser shows before it installs the game
 * @param {boolean} [game.focusExisting] a second start shows the game that is open already
 */
export function manifest({ folder, name, shortName, description, colour, screenshots, focusExisting = true }) {
  return {
    // Resolved against the origin, which the other Pip games share: keep the folder in it.
    id: `/${folder}/`,
    name,
    short_name: shortName,
    lang: 'en',
    dir: 'ltr',
    description,
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'any',
    background_color: colour,
    theme_color: colour,
    prefer_related_applications: false,
    ...(focusExisting ? { launch_handler: { client_mode: 'focus-existing' } } : {}),
    categories: ['games', 'education', 'kids'],
    icons: ICONS.map((icon) => ({ ...icon })),
    ...(screenshots ? { screenshots } : {}),
  };
}

/**
 * The options of the worker (Workbox). What a game does not give is not in the object.
 *
 * @param {object} [game]
 * @param {string[]} [game.kinds] the kinds of files that are kept, in the order of the pattern
 * @param {string[]} [game.ignore] what is left out; icons, launch images and screenshots are only fetched when the game is put on the device
 * @param {number} [game.maxMB] the largest file that is kept
 * @param {RegExp[]} [game.denylist] pages that are not answered with the game's own
 * @param {object[]} [game.runtimeCaching] what is kept once it was fetched
 */
export function offline({ kinds = KINDS, ignore = ['**/node_modules/**/*', '**/icons/**', '**/splash/**', '**/screenshots/**'], maxMB = 3, denylist, runtimeCaching } = {}) {
  return {
    globPatterns: [`**/*.{${kinds.join(',')}}`],
    globIgnores: ignore,
    maximumFileSizeToCacheInBytes: maxMB * 1024 * 1024,
    navigateFallback: 'index.html',
    ...(denylist ? { navigateFallbackDenylist: denylist } : {}),
    cleanupOutdatedCaches: true,
    ...(runtimeCaching ? { runtimeCaching } : {}),
    // The first worker takes the page that brought it. Without this that page asks the network for whatever
    // it has not loaded yet, until it is opened again, and that fails for a child who is in the car by then.
    // No skipWaiting: a new version waits, the update is applied on purpose.
    clientsClaim: true,
  };
}
