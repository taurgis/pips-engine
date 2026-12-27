/**
 * @file Pip made in small steps, for a screen that may not stand still while he
 * is made.
 */

import { createPip, pipSteps } from './Pip.js';

/**
 * Run `steps` one at a time, then `make` gives him. `make` first does whatever
 * steps were not run, so a screen that cannot wait any longer just calls it.
 * Both work once. Every option of `createPip` counts.
 * @param {NonNullable<Parameters<typeof createPip>[0]>} [options]
 */
export function createPipAhead(options = {}) {
  const { preset = 'balanced', extras } = options;
  const steps = pipSteps(preset, extras);
  const left = [...steps];
  const take = () => { left.shift()?.(); };
  return {
    steps: steps.map(() => take),
    make() {
      while (left.length) take();
      return createPip({ ...options, preset });
    },
  };
}
