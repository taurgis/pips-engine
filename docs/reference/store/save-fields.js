/**
 * @file The fields that every Pip game keeps in the same way. Trial for package D2 (docs/sharing.md).
 * A bad field falls back on its own. The order of the fields is part of the checksum: never sort them.
 */

/** @returns {value is any} */
export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const count = (value, max) => (Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0);

/** The name of an idea (`Lesson.idea`). Any such name is kept, also one of a newer version. */
const IDEA = /^[a-z][a-z0-9-]{0,23}$/;
const HIGHEST_HELP = 9;

/**
 * @param {{ volumes: Record<string, number>, locales: readonly string[], qualities: readonly string[],
 *   limits: readonly number[], breaks: readonly number[], feats: readonly string[], highestLevel?: number }} known
 *   `highestLevel` is far above the number of levels, so that a newer save is not cut short
 */
export function createFields({ volumes, locales, qualities, limits, breaks, feats, highestLevel = 999 }) {
  function mix(input) {
    const raw = isObject(input) ? input : {};
    return Object.fromEntries(Object.entries(volumes).map(([name, fallback]) => (
      [name, Number.isFinite(raw[name]) ? Math.max(0, Math.min(1, raw[name])) : fallback])));
  }

  function parental(input) {
    const raw = isObject(input) ? input : {};
    return {
      limitMin: limits.includes(raw.limitMin) ? raw.limitMin : 0,
      breakEvery: breaks.includes(raw.breakEvery) ? raw.breakEvery : 0,
    };
  }

  function playToday(input) {
    const raw = isObject(input) ? input : {};
    return {
      day: typeof raw.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? raw.day : '',
      seconds: count(raw.seconds, 86400),
      bonus: count(raw.bonus, 1440),
      levels: count(raw.levels, 9999),
      sinceBreak: count(raw.sinceBreak, 9999),
    };
  }

  return {
    /** Level numbers, each once and in order. */
    levels(input) {
      const list = Array.isArray(input) ? input : [];
      return [...new Set(list.filter((id) => Number.isInteger(id) && id >= 1 && id <= highestLevel))].sort((a, b) => a - b);
    },
    /** Clever moments, each once, in the order of the first time. */
    feats: (input) => [...new Set((Array.isArray(input) ? input : []).filter((name) => feats.includes(name)))],
    /** What was earned last. @param {unknown} input @param {string} group `part` or `set` @param {number} size levels in one */
    newest(input, group, size) {
      if (!isObject(input)) return null;
      const number = input[group];
      if (Number.isInteger(number) && number >= 1 && number <= Math.ceil(highestLevel / size)) return { [group]: number };
      return feats.includes(input.feat) ? { feat: input.feat } : null;
    },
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
        locale: chosen ? raw.locale : 'en',
        localeChosen: chosen,
        quality: qualities.includes(raw.quality) ? raw.quality : 'auto',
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
