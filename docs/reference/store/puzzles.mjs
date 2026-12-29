/** @file The five puzzle games for `compare.mjs`: what each says to the shared store, and saves to try it with. */
import { createFields, isObject } from '../../../src/platform/save-fields.js';

/**
 * @param {{ name: string, old: any, load(file: string): Promise<any>, dice: any }} given `old`: the game's own store, `load`: a file of its `src`
 * @returns {Promise<{ options: object, anySave(): object }|null>}
 */
export async function puzzle({ name, old, load, dice: { next, pick, yes, junk } }) {
  const { FEATS } = await load('core/feats.js');
  const { LOCALE_IDS } = await load('i18n/index.js');
  const { BREAK_CHOICES, LIMIT_CHOICES } = await load('shared/play-time.js');
  const { DEFAULT_VOLUMES, QUALITY_CHOICES } = await load('shared/settings.js');
  const campaign = await load('shared/campaign.js');
  const fields = createFields({
    volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES, feats: FEATS,
  });
  const empty = () => old.sanitize({});

  /** What each game says to the shared store. Its own fields still come from its own code, here as it was. */
  const GAMES = {
    'pips-wind-ups': {
      game: null,
      beforeEnvelopes: (parsed) => Array.isArray(parsed.solved),
      fresh: () => ({ solved: [], feats: [], kept: [], newest: null, halfway: null, mats: empty().mats }),
      fields(raw, was) {
        const solved = fields.levels(raw.solved);
        return {
          solved, feats: fields.feats(raw.feats), kept: Array.isArray(raw.kept) ? fields.levels(raw.kept) : [...solved],
          newest: fields.newest(raw.newest, 'set', campaign.LEVELS_PER_SET), halfway: was.halfway, mats: was.mats, ...fields.settings(raw),
        };
      },
    },
    'pips-fireflies': {
      forCopy: (save) => ({ ...save, halfway: null }),
      fields: (raw, was) => ({ ...journey(raw), halfway: was.halfway, ...fields.settings(raw) }),
    },
    'pips-burrow': {
      fresh: () => ({ ...start(), hills: empty().hills }),
      fields: (raw, was) => ({ ...journey(raw), hills: was.hills, halfway: was.halfway, ...fields.settings(raw) }),
    },
    'pips-penguins': { fields: (raw, was) => ({ ...journey(raw), ...fields.settings(raw), halfway: was.halfway }) },
    'pips-starfish': { fields: (raw, was) => ({ ...journey(raw), ...fields.settings(raw), halfway: was.halfway }) },
  };
  const start = () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null });
  const journey = (raw) => ({
    solved: fields.levels(raw.solved), feats: fields.feats(raw.feats),
    newest: fields.newest(raw.newest, 'part', campaign.LEVELS_PER_PART), help: fields.help(raw.help),
  });

  if (!GAMES[name]) return null;
  const { fields: ownFields, ...own } = GAMES[name];

  const seen = () => pick([{}, junk(), {
    turns: 3, taps: 2, stuck: true, returned: true, step: 9, looks: ['1:0'], walked: true, launches: 2, before: [0],
  }]);
  const halfway = () => pick([null, junk(), {
    level: 5, of: 'deadbeef', to: '0123abcd', at: 'ab#*', who: 1, moves: [1, 2, -1], made: [{ a: 1, b: 2, pip: 'left' }, { again: true }],
    pip: 'left', taps: [0, 3], wished: true, stuck: true, seen: seen(), lines: [[1, 2, 3, 4]], now: [0], steps: [[-1]],
  }, { level: 5, of: 'deadbeef', moves: [{ from: 1, to: 2 }, 'again', { moon: true }, { pop: 3 }], seen: seen() }]);

  function anySave() {
    const save = {
      solved: Array.from({ length: Math.floor(next() * 30) }, () => 1 + Math.floor(next() * 220)),
      feats: FEATS.filter(() => yes(0.3)),
      newest: pick([null, { part: 3 }, { set: 2 }, { feat: FEATS[0] }, junk()]),
      help: pick([{}, { wind: 2, BAD: 1, ice: 99 }]),
      kept: pick([undefined, [1, 2, 3], junk()]),
      mats: junk(),
      hills: junk(),
      muted: yes(),
      soundChosen: yes(),
      mix: pick([{ master: 0.3, music: 2, sfx: 0 }, junk()]),
      locale: pick(['nl', 'de', 'zz']),
      localeChosen: yes(0.7),
      quality: pick(['high', 'saver', 'zz']),
      calm: yes(),
      extraClear: yes(),
      readAloud: yes(),
      leftHanded: yes(),
      parental: { limitMin: pick([0, 15, 30, 7]), breakEvery: pick([0, 3, 5, 7]) },
      playToday: { day: '2026-12-28', seconds: 100.5, bonus: 5, levels: 3, sinceBreak: 1 },
      crashReports: yes(),
      crashPromptDismissed: yes(),
      halfway: halfway(),
    };
    for (const field of Object.keys(save)) if (yes(0.08)) save[field] = junk();
    return save;
  }

  return {
    options: { fresh: start, ...own, sanitize: (input) => ownFields(isObject(input) ? input : {}, old.sanitize(input)) },
    anySave,
  };
}
