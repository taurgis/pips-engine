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

/** @param {{ head?: number }} [look] how much larger its head is @returns {import('../animals.js').Extra} */
export function bedtimeFace({ head = 1.3 } = {}) {
  return {
    name: 'bedtime face',
    joints({ eye: [, y, z] }) {
      return [['lids', 'head', [0, y, z]], ['wide', 'head', [0, y, z]]];
    },
    neutral: { shut: 0, wide: 0 },
    parts(preset, { eye: [x, y, z], eyeRadius: [rx, ry, rz] }) {
      const seg = SEG[preset];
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
          part('wide', flat([at * 1.18, y + 0.01, z + 0.002], [rx * 2, ry * 1.85, rz * 1.2], seg.white, '#ffffff'), false),
          part('wide', flat([at * 1.14, y + 0.006, z + rz * 1.14], [rx * 1.05, ry, rz * 0.6], seg.pupil, INK), false),
          ...(seg.glint ? [part('wide', flat([at * 1.14 - rx * 0.35, y + ry * 0.45, z + rz * 1.75], [rx * 0.27, ry * 0.24, rz * 0.3], seg.glint, '#ffffff'), false)] : []),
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
