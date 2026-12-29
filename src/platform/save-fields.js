/**
 * @file The fields of a save that every Pip game with levels keeps in the same way. A bad field falls
 * back on its own. The order of the fields is part of the checksum: never sort them.
 */

/** @returns {value is any} */
export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** A whole number from 0 to `max`, or 0. @param {unknown} value @param {number} max */
export const count = (value, max) => (Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(/** @type {number} */ (value)))) : 0);

/** The name of an idea (`Lesson.idea`). Any such name is kept, also one of a newer version. */
const IDEA = /^[a-z][a-z0-9-]{0,23}$/;
const HIGHEST_HELP = 9;

/**
 * @template {Record<string, number>} V
 * @param {{ volumes: V, locales: readonly string[], qualities: readonly string[], limits: readonly number[],
 *   breaks: readonly number[], feats: readonly string[], highestLevel?: number }} known `volumes`: the
 *   sliders with where they start. `highestLevel` is far above the number of levels, so that a newer
 *   save is not cut short
 */
export function createFields({ volumes, locales, qualities, limits, breaks, feats, highestLevel = 999 }) {
  /** @returns {{ [name in keyof V]: number }} */
  function mix(input) {
    const raw = isObject(input) ? input : {};
    return /** @type {any} */ (Object.fromEntries(Object.entries(volumes).map(([name, fallback]) => (
      [name, Number.isFinite(raw[name]) ? Math.max(0, Math.min(1, raw[name])) : fallback]))));
  }

  function parental(input) {
    const raw = isObject(input) ? input : {};
    return {
      limitMin: limits.includes(raw.limitMin) ? /** @type {number} */ (raw.limitMin) : 0,
      breakEvery: breaks.includes(raw.breakEvery) ? /** @type {number} */ (raw.breakEvery) : 0,
    };
  }

  function playToday(input) {
    const raw = isObject(input) ? input : {};
    return {
      day: typeof raw.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? /** @type {string} */ (raw.day) : '',
      seconds: count(raw.seconds, 86400),
      bonus: count(raw.bonus, 1440),
      levels: count(raw.levels, 9999),
      sinceBreak: count(raw.sinceBreak, 9999),
    };
  }

  return {
    /** Level numbers, each once and in order. @returns {number[]} */
    levels(input) {
      const list = Array.isArray(input) ? input : [];
      return [...new Set(list.filter((id) => Number.isInteger(id) && id >= 1 && id <= highestLevel))].sort((a, b) => a - b);
    },
    /** Clever moments, each once, in the order of the first time. @returns {string[]} */
    feats: (input) => [...new Set((Array.isArray(input) ? input : []).filter((name) => feats.includes(name)))],
    /**
     * What was earned last: one of the parts or sets of `size` levels, or a clever moment.
     *
     * @template {'part'|'set'} G
     * @param {unknown} input @param {G} group @param {number} size
     * @returns {Record<G, number> | { feat: string } | null}
     */
    newest(input, group, size) {
      if (!isObject(input)) return null;
      const number = input[group];
      if (Number.isInteger(number) && number >= 1 && number <= Math.ceil(highestLevel / size)) {
        return /** @type {Record<G, number>} */ ({ [group]: number });
      }
      return feats.includes(input.feat) ? { feat: input.feat } : null;
    },
    /** How often each idea went well without help, 0 to 9. @returns {Record<string, number>} */
    help(input) {
      return Object.fromEntries(Object.entries(isObject(input) ? input : {})
        .filter(([idea, times]) => IDEA.test(idea) && Number.isFinite(times))
        .map(([idea, times]) => [idea, count(times, HIGHEST_HELP)]));
    },
    /** From `muted` to `crashPromptDismissed`: the same fields in the same order in every game. */
    settings(raw) {
      const chosen = raw.localeChosen === true && locales.includes(raw.locale);
      return {
        muted: raw.soundChosen === true ? raw.muted === true : true,
        soundChosen: raw.soundChosen === true,
        mix: mix(raw.mix),
        locale: chosen ? /** @type {string} */ (raw.locale) : 'en',
        localeChosen: chosen,
        // `any`: a game's own list of names is narrower than what the types can tell from it.
        quality: /** @type {any} */ (qualities.includes(raw.quality) ? raw.quality : 'auto'),
        calm: raw.calm === true,
        extraClear: raw.extraClear === true,
        readAloud: raw.readAloud !== false,
        leftHanded: raw.leftHanded === true,
        parental: parental(raw.parental),
        playToday: playToday(raw.playToday),
        crashReports: raw.crashReports === true,
        crashPromptDismissed: raw.crashPromptDismissed === true,
      };
    },
  };
}
