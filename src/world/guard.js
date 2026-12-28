/**
 * @file A part of the board that throws is left out for the rest of the level and
 * reported. Everybody still ends where the state says.
 */

const say = (error, name) => console.error(`The board goes on without ${name}`, error);

/** @param {(error: unknown, part: string) => void} [report] by default to the console */
export function createGuard(report = say) {
  const broken = new Set();
  return {
    /** A new level: every part may try again. */
    reset() {
      broken.clear();
    },
    /** @param {string} name */
    broken: (name) => broken.has(name),
    /**
     * @template T @param {string} name @param {() => T} run @returns {T | undefined}
     */
    safely(name, run) {
      if (broken.has(name)) return undefined;
      try {
        return run();
      } catch (error) {
        broken.add(name);
        report(error, name);
        return undefined;
      }
    },
  };
}
