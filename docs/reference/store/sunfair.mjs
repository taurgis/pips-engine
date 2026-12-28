/**
 * @file Pip's Sunfair for `compare.mjs`. Its save differs: parks and photos, no levels, kept fields of a later
 * version, a text that may not grow over a limit, and a newer save that is left alone. What a save holds
 * (`save-shape.js`) and how photos are written small (`save-text.js`) stay the game's own, here as they were.
 */

/** What Sunfair's own store does not export, and this needs. */
export const HIDDEN = ['LONGEST_SAVE', 'PHOTO_AT_MOST', 'dropPhotos'];

const DAY = '2026-12-28';

/** @param {{ old: any, load(file: string): Promise<any>, dice: any }} given */
export async function sunfair({ old, load, dice: { next, pick, yes, junk } }) {
  const { packAlbums, unpackAlbums } = await load('platform/save-text.js');
  const upTo = (n) => Math.floor(next() * n);
  let photos = 0;
  /** What the run went through, or it says nothing: `compare.mjs` prints it. */
  const seen = { photosDropped: 0, newerLeftAlone: 0 };

  const word = () => `${pick(['r', 't', 'p', '~', ';'])}${upTo(4096).toString(36)},${upTo(16)};`;
  const park = (length) => Array.from({ length: Math.ceil(length / 6) }, word).join('').slice(0, length);
  const changed = (text) => {
    const at = upTo(text.length);
    return `${text.slice(0, at)}${word()}${text.slice(at + upTo(9))}`;
  };
  const camera = () => pick([{ x: 30.5, y: 40, zoom: 0.5 }, { x: 1, y: 2, zoom: 1, turn: 2 }, junk()]);

  /** @param {number} length of a park @param {number} many photos @param {boolean} alike each photo a little further than the last */
  function album(length, many, alike) {
    let last = park(length);
    return Array.from({ length: many }, () => {
      last = alike ? changed(last) : park(length);
      photos += 1;
      return {
        id: `photo-${photos}`, day: upTo(40), t: upTo(1200), camera: camera(), park: last,
        ...pick([{}, { visitor: 3 }, { guest: 'mole' }, { side: 2 }, { weather: 'snow' }, { visitor: -1, side: 9 }]),
      };
    });
  }

  function island(large) {
    const length = large ? 6000 : 20 + upTo(200);
    return {
      park: park(length), yesterday: pick([null, park(length)]), free: pick([null, park(length)]),
      album: album(length, large ? 30 : upTo(5), yes()),
      help: pick([{}, { sun: 2, BAD: 1, wish: 99 }]), guests: pick([{}, { owl: 1 }]), face: upTo(5),
      ...pick([{}, { sun: 300 }, { freeSun: 0, played: DAY }, { themes: { meadow: 'winter' } }, { unread: 'x', spare: '' }, { played: 'x' }]),
    };
  }

  function anySave() {
    const large = yes(0.01);
    const save = {
      version: 1,
      islands: [0, 1, 2].map(() => (large || yes(0.6) ? island(large) : null)),
      last: upTo(4),
      muted: yes(),
      soundChosen: yes(),
      mix: pick([{ master: 0.3, music: 2, sfx: 0 }, { master: 1, voices: 0.5 }, junk()]),
      locale: pick(['nl', 'de', 'zz']),
      localeChosen: yes(0.7),
      quality: pick(['auto', 'high', 'middle', 'low', 'saver']),
      calm: pick([true, false, null]),
      readAloud: yes(),
      leftHanded: yes(),
      balloons: yes(),
      freeBalloons: yes(),
      parental: { limitMin: pick([0, 15, 30, 7]), breakEvery: pick([0, 1, 3, 5]), ...(yes(0.1) && { quiet: 'evening' }) },
      playToday: { day: DAY, seconds: 100.5, bonus: 5, days: 3, sinceBreak: 1, ...(yes(0.1) && { rides: 4 }) },
      crashReports: yes(),
      crashPromptDismissed: yes(),
      ...(yes(0.1) && { seasons: { winter: true } }),
    };
    for (const field of Object.keys(save)) if (yes(0.05)) save[field] = junk();
    return save;
  }

  const idsOf = (saves) => new Set(saves.flatMap((save) => (save ? save.islands : []))
    .flatMap((island) => island?.album.map((photo) => photo.id) ?? []));

  return {
    options: {
      version: 1, sanitize: old.sanitize, fresh: () => ({ islands: [null, null, null], last: 0 }),
      pack: packAlbums, unpack: unpackAlbums, longest: old.LONGEST_SAVE,
      shorten(save, over) {
        seen.photosDropped += 1;
        return old.dropPhotos(save, Math.ceil(over / old.PHOTO_AT_MOST));
      },
      keepNewer: true, remember: 3,
    },
    anySave,
    /** What the game's own `store.js` keeps, on top of the shared one. */
    extra: (store) => ({
      ...store,
      photoIds() {
        const [now, backup] = store.readBoth();
        return now && idsOf([now, backup]);
      },
    }),
    doing: {
      newer(api) {
        const answer = api.newerSave();
        if (answer) seen.newerLeftAlone += 1;
        return answer;
      },
      photos: (api) => (api.photoIds() ? [...api.photoIds()] : null),
    },
    seen,
  };
}
