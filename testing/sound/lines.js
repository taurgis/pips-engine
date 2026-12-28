/**
 * The rules for a tune, written out on their own (the composer has its own check for the variations
 * it makes): a reason for every fault of a phrase of four bars.
 */
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const mod = (n, m) => ((n % m) + m) % m;

/** The pitch classes of the chord on a degree of the theme's scale. */
const chordOn = (theme, degree) => [0, 2, 4].map((up) => mod(theme.tonic + MAJOR[(degree + up) % 7], 12));

/**
 * `openOn(home)` is the degree a question ends on, for a tune that comes home to `theme.song.home`
 * (0 without one). `turns`: another tune begins after this phrase, maybe in another register.
 */
export function lineFaults(theme, line, { half, next, bells = false, turns = false, openOn = () => 4 }) {
  const s = theme.song.beats * 4;
  const home = theme.song.home ?? 0;
  const faults = [];
  const chordAt = (step) => theme.song.chords[half * 4 + Math.floor(step / s)][step % s < 8 ? 0 : 1];
  const onChord = (midi, step) => chordOn(theme, chordAt(step)).includes(mod(midi, 12));
  const strong = (step) => step % s === 0 || (theme.song.beats === 4 && step % s === 8);
  for (let bar = 0; bar < 4; bar++) {
    if (!line.some(([step]) => step === bar * s)) faults.push(`1: no note on the first beat of bar ${bar + 1}`);
  }
  line.forEach(([step, midi, length], i) => {
    const after = line[i + 1];
    const to = after ? after[1] : next;
    const move = to - midi;
    const where = `at step ${step}`;
    if (after && after[0] - step - length > 2) faults.push(`2: a hole ${where}`);
    if (!after && 4 * s - step - length > s / 2) faults.push(`2: ends ${where}, long before the phrase does`);
    if (length > 8 && step < 3 * s) faults.push(`3: stands still ${where}`);
    if (!bells && after && Math.abs(move) > 9) faults.push(`4: a leap of ${move} ${where}`);
    if (!bells && after && Math.abs(move) > 5) {
      const then = (line[i + 2]?.[1] ?? next) - to;
      if (Math.sign(then) === Math.sign(move) && Math.abs(then) > 2) faults.push(`4: a leap goes on ${where}`);
    }
    if (!onChord(midi, step)) {
      const byStep = Math.abs(move) > 0 && Math.abs(move) <= 2;
      if (strong(step) || length > 4) {
        if (!(length <= 4 && byStep)) faults.push(`5: off the chord on a strong or long note ${where}`);
      } else {
        const reached = i > 0 && Math.abs(midi - line[i - 1][1]) <= 2;
        if (!(Math.abs(move) <= 2 || (length <= 2 && reached))) faults.push(`6: off the chord and left by a leap ${where}`);
      }
    }
    if (!MAJOR.includes(mod(midi - theme.tonic, 12))) faults.push(`key ${where}`);
  });
  const [lastStep, lastMidi] = line.at(-1);
  if (half === 0) {
    const open = openOn(home);
    if (theme.song.chords[3][1] !== open || !chordOn(theme, open).includes(mod(lastMidi, 12))) faults.push('7: the question does not end on the V');
  } else {
    const rests = line.some(([step, midi, length]) => step >= 3 * s && length >= 2 && chordAt(step) === home
      && chordOn(theme, home).includes(mod(midi, 12)));
    if (!rests) faults.push('7: the answer does not come home');
  }
  // After its breath another tune may begin in another register; the same one goes on where it was.
  if (Math.abs(next - lastMidi) > (turns ? 24 : 9)) faults.push(`7: ${next - lastMidi} to the next phrase after step ${lastStep}`);
  const pitches = line.map((note) => note[1]);
  if (Math.max(...pitches) - Math.min(...pitches) > 17) faults.push('8: more than 17 semitones');
  return faults;
}
