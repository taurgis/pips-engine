/**
 * @file Pip made in small steps, for a screen that may not stand still while he
 * is made.
 */

import { createPip, pipSteps } from './Pip.js';

/**
 * Run `steps` one at a time, then `make` gives him. `make` first does whatever
 * steps were not run, so a screen that cannot wait any longer just calls it.
 * Both work once.
 * @param {{ preset?: import('../look/types.js').QualityPreset, chin?: number, sits?: boolean }} [options]
 */
export function createPipAhead({ preset = 'balanced', chin, sits } = {}) {
  const steps = pipSteps(preset);
  const left = [...steps];
  const take = () => { left.shift()?.(); };
  return {
    steps: steps.map(() => take),
    make() {
      while (left.length) take();
      return createPip({ preset, chin, sits });
    },
  };
}
