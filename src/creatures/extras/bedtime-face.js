/**
 * @file A face that can be read small and from above: a larger head, shut eyes
 * that are clear lines when it sleeps (`how: 'sleep'`), and large white eyes when
 * it wakes (`how: 'wake'`). Otherwise the animal's own eyes show. It needs
 * `anchors.eye` (the left one, the right is its mirror) and `anchors.eyeRadius`.
 */

import { tube } from '../../look/geo.js';
import { flat, INK, part } from '../animal-parts.js';

const SEG = {
  high: { sides: 5, steps: 6, white: [8, 6], pupil: [6, 4], glint: [4, 3] },
  balanced: { sides: 4, steps: 4, white: [6, 5], pupil: [5, 3], glint: [3, 2] },
  saver: { sides: 3, steps: 3, white: [5, 3], pupil: [4, 2], glint: null },
};

/**
 * @param {{ head?: number, eyes?: number }} [look] how much larger its head is, and how much larger again its white eyes are
 * @returns {import('../animals.js').Extra}
 */
export function bedtimeFace({ head = 1.55, eyes = 1.1 } = {}) {
  return {
    name: 'bedtime face',
    joints({ eye: [, y, z] }) {
      return [['lids', 'head', [0, y, z]], ['wide', 'head', [0, y, z]]];
    },
    neutral: { shut: 0, wide: 0 },
    parts(preset, { eye: [x, y, z], eyeRadius: [rx, ry, rz] }) {
      const seg = SEG[preset];
      // Larger white eyes move apart and up a little, so that they do not run into each other or the nose.
      const big = [rx * eyes, ry * eyes, rz * eyes];
      const apart = x * (eyes - 1);
      const up = ry * (eyes - 1) * 0.8;
      return [-1, 1].flatMap((side) => {
        const at = x * side;
        const front = z + rz * 1.15;
        return [
          part('lids', tube({
            // A lid that hangs down in the middle: asleep, not cross.
            path: [[at - rx * 1.45, y + ry * 0.25, front - 0.012], [at, y - ry * 0.5, front + 0.006], [at + rx * 1.45, y + ry * 0.25, front - 0.012]],
            steps: seg.steps, sides: seg.sides, radius: (t) => 0.0125 - 0.004 * Math.abs(t * 2 - 1),
            color: (t, theta, out) => out.set(INK),
          }), false),
          // No ink line round the white: round two eyes it reads as glasses.
          part('wide', flat([(x * 1.18 + apart) * side, y + 0.01 + up, z + 0.002], [big[0] * 2, big[1] * 1.85, big[2] * 1.2], seg.white, '#ffffff'), false),
          part('wide', flat([(x * 1.14 + apart) * side, y + 0.006 + up, z + big[2] * 1.14], [big[0] * 1.05, big[1], big[2] * 0.6], seg.pupil, INK), false),
          ...(seg.glint ? [part('wide', flat([(x * 1.14 + apart) * side - big[0] * 0.35, y + up + big[1] * 0.45, z + big[2] * 1.75], [big[0] * 0.27, big[1] * 0.24, big[2] * 0.3], seg.glint, '#ffffff'), false)] : []),
        ];
      });
    },
    shape(s, pose) {
      const k = Math.max(0, Math.min(1, pose.k ?? 0));
      if (pose.how === 'sleep') s.shut = k;
      else if (pose.how === 'wake') s.wide = k;
    },
    bend(rig, s) {
      const shut = s.shut > 0.5;
      const wide = s.wide > 0.5;
      rig.lids.bone.scale.setScalar(shut ? 1 : 0);
      rig.wide.bone.scale.setScalar(wide ? 1 : 0);
      if (shut || wide) rig.eyes.bone.scale.setScalar(0);
      rig.head.bone.scale.multiplyScalar(head);
    },
  };
}
