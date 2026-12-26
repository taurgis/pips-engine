/** What a game has Pip wear besides (shape.js `Extras`), and turning the way he cheers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPip, pipSteps } from '../../src/fox/Pip.js';
import { createPipAhead } from '../../src/fox/ahead.js';
import { NAMES, namesWith, NO_EXTRAS, pipGeometry } from '../../src/fox/shape.js';
import { merge, slab } from '../../src/look/geo.js';

/** A small block on his back, on a bone of its own that turns as time goes by. */
const pack = () => {
  let moved = 0;
  return {
    bones: [{ name: 'pack', parent: 'mid', at: [0, 0.35, -0.12] }],
    parts: () => [['pack', merge([slab({ c: [0, 0.3, 0], size: [0.05, 0.05, 0.05] }, '#ffffff')])]],
    move(bones) {
      moved += 1;
      bones.pack.rotation.y = moved * 0.01;
    },
    get moved() { return moved; },
  };
};

test('without extras he has the bones of the fox and no others', () => {
  assert.deepEqual(namesWith(NO_EXTRAS), NAMES);
});

test('an extra gets its bone, its shape and its move', () => {
  const extras = pack();
  const bare = createPip();
  const pip = createPip({ extras });
  assert.ok(pip.bones.pack);
  assert.ok(!bare.bones.pack);
  const points = (figure) => {
    let n = 0;
    figure.group.traverse((child) => { if (child.isSkinnedMesh && !child.userData.ink) n += child.geometry.attributes.position.count; });
    return n;
  };
  assert.ok(points(pip) > points(bare), 'his shape holds the extra');
  pip.update(1 / 60);
  assert.ok(extras.moved > 0 && pip.bones.pack.rotation.y > 0);
  pip.dispose();
  bare.dispose();
});

test('shapes made ahead for one Pip are not taken by one dressed otherwise', () => {
  const extras = pack();
  for (const step of pipSteps('saver')) step();
  const dressed = createPip({ preset: 'saver', extras });
  assert.ok(dressed.bones.pack);
  dressed.dispose();
  createPip({ preset: 'saver' }).dispose();
});

test('made ahead in steps he is the same, also when not every step was run', () => {
  const ahead = createPipAhead({ preset: 'balanced' });
  ahead.steps[0]();
  const pip = ahead.make();
  assert.ok(pip.bones.head);
  assert.ok(pipGeometry('balanced').attributes.position.count > 0);
  pip.dispose();
});

test('turned to the other side, he cheers that way', () => {
  const nose = (side) => {
    const pip = createPip({ seed: 3 });
    pip.turnsTo(side);
    pip.setPose('cheer');
    let most = 0;
    const head = new Vector3();
    for (let t = 0; t < 2.5; t += 1 / 60) {
      pip.update(1 / 60);
      pip.group.updateMatrixWorld(true);
      pip.bones.head.getWorldPosition(head);
      if (Math.abs(head.x) > Math.abs(most)) most = head.x;
    }
    pip.dispose();
    return most;
  };
  assert.ok(nose(1) * nose(-1) < 0, `${nose(1)} and ${nose(-1)}`);
});
