/**
 * How loud a game sounds, against its targets: the bed of music in every place, every effect and
 * every line of Pip, and every effect across the places. Ends with status 1 when one is missed.
 *
 * The bed is the gated loudness of 24 s of music over 4 seeds, the punch is the loudest 0.1 s of an
 * effect or a line. Effects are pitched in the key of the place, so each is measured in every theme.
 */
import { integrated, mean, punch, smallSpeaker, weigh } from './loudness.mjs';
import { openMeter } from './meter.mjs';

const SEEDS = [1, 2, 3, 4];

/** Every effect of a book with a target of its own, one for each of its forms. */
export const effectForms = (sounds) => Object.entries(sounds).flatMap(([name, sound]) => (sound.forms ?? [{}]).map((detail) => ({
  name: [name, ...Object.entries(detail).map(([key, value]) => `${key} ${value}`)].join(' '),
  target: sound.target,
  options: { effect: name, detail },
})));

/**
 * @param {object} game what `openMeter` takes, and:
 * @param {string[]} game.themes the ids of the places
 * @param {{ name: string, target: number, options: object }[]} game.effects what is measured in punch
 * @param {{ name: string, text: string, mood: string, target: number }[]} game.lines what Pip says
 * @param {{ range?: number[], extra?: Record<string, number> }} [game.bed] where the music has to lie
 * @param {number} [game.spread] how much an effect may differ from place to place; 0: not looked at
 * @param {(name: string, phone: number, target: number, options: object) => boolean} [game.onPhone]
 *   whether a sound gets through a small speaker; by default an effect may lose 7 there
 * @param {(tools: object) => Promise<void>} [game.more] what only this game measures; it gets `take`, `row`,
 *   `verdict`, `seeds` and `levels`: what was found for each effect and line (`name`, `target`, `level`,
 *   `phone`, `options`)
 * @returns {Promise<number>} how many targets were missed
 */
export async function soundLevels({
  themes, effects, lines, bed: { range = [-25, -21], extra = {} } = {}, spread = 4, tolerance = 1.5, seconds = 2.6,
  onPhone = (name, phone, target, options) => !options.effect || phone >= target - 7, more, widths = [26, 11], ...meter
}) {
  const open = await openMeter(meter);
  let missed = 0;
  const verdict = (ok) => {
    if (!ok) missed += 1;
    return ok ? 'ok' : 'MISSED';
  };
  const row = (...cells) => console.log(cells.map((cell, i) => String(cell).padEnd(widths[i ? 1 : 0])).join(''));
  try {
    row('music', 'bed', 'range');
    for (const theme of themes) {
      const levels = [];
      for (const seed of SEEDS) levels.push(integrated(weigh(await open.take({ seconds: 24, theme, seed, music: true }))));
      const bed = mean(levels);
      const top = range[1] + (extra[theme] ?? 0);
      row(theme, bed.toFixed(1), `${range[0]}..${top}`, verdict(bed >= range[0] && bed <= top + 0.05));
    }

    const sounds = [...effects, ...lines.map(({ name, target, ...pip }) => ({ name, target, options: { pip } }))];
    const found = [];
    console.log('');
    row('sound', 'punch', 'target', '', 'small');
    for (const { name, target, options } of sounds) {
      const punches = [];
      const small = [];
      for (const seed of SEEDS) {
        const heard = await open.take({ seconds, seed, ...options });
        punches.push(punch(weigh(heard)));
        small.push(punch(smallSpeaker(heard)));
      }
      const level = mean(punches);
      const phone = mean(small);
      row(name, level.toFixed(1), target, verdict(Math.abs(level - target) <= tolerance && onPhone(name, phone, target, options)), phone.toFixed(1));
      found.push({ name, target, level, phone, options });
    }

    if (spread) {
      console.log('');
      row('in each place', 'quietest', 'loudest', '');
      for (const { name, options } of effects) {
        const punches = [];
        for (const theme of themes) {
          const takes = [];
          for (const seed of SEEDS) takes.push(punch(weigh(await open.take({ seconds, seed, theme, ...options }))));
          punches.push(mean(takes));
        }
        const [low, high] = [Math.min(...punches), Math.max(...punches)];
        row(name, low.toFixed(1), high.toFixed(1), verdict(high - low <= spread));
      }
    }
    await more?.({ take: open.take, row, verdict, seeds: SEEDS, levels: found });
  } finally {
    await open.close();
  }
  console.log(missed ? `\n${missed} target(s) missed` : '\nAll targets met');
  return missed;
}
