/** His face without a shader (fox/face-flat.js). That it matches the material is the drawing test's to say. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EYE_BONES, faceVertex, paintFace } from '../../src/fox/face-flat.js';
import { createFigure } from '../../src/fox/figure.js';

const OPEN = { x: 0, y: 0, z: 0, w: 0 };
const SHUT = { x: 1, y: 1, z: 0, w: 0 };
const REST = { x: 0.5, y: 0, z: 0, w: 0.75 };

/** What every point of his painted skin and his eyes comes to. */
function painted(uLid, uMouth) {
  const figure = createFigure({ preset: 'high' });
  const { geometry, skeleton } = figure.skin;
  const { position, color, skinIndex } = geometry.attributes;
  const index = geometry.index;
  const found = { changed: 0, eyes: 0, gone: 0 };
  const group = geometry.groups.find((one) => one.materialIndex === 1);
  assert.ok(group, 'a part of his shape wears the face');
  const seen = new Set();
  for (let c = group.start; c < group.start + group.count && c < (index ?? position).count; c++) seen.add(index ? index.getX(c) : c);
  for (const i of seen) {
    const eye = EYE_BONES.includes(skeleton.bones[skinIndex.getX(i)].name);
    const at = [position.getX(i), position.getY(i), position.getZ(i)];
    const base = [color.getX(i), color.getY(i), color.getZ(i)];
    const vertex = faceVertex(at, eye, uLid);
    const colour = paintFace(vertex.face, base, eye, uLid, uMouth, 0.004);
    assert.ok(colour.every((v) => v >= 0 && v <= 1.0001));
    if (eye) {
      found.eyes += 1;
      if (vertex.at.some((v, k) => Math.abs(v - at[k]) > 1e-9)) found.gone += 1;
    } else if (colour.some((v, k) => Math.abs(v - base[k]) > 0.05)) found.changed += 1;
  }
  figure.dispose();
  return found;
}

test('open, his eyes stay where they are and brows, blush and mouth are painted', () => {
  const found = painted(OPEN, REST);
  assert.ok(found.eyes > 0 && found.gone === 0);
  assert.ok(found.changed > 20, `${found.changed} points painted`);
});

test('shut, his eyes are gone and a stroke stands for them', () => {
  const found = painted(SHUT, REST);
  assert.equal(found.gone, found.eyes);
  const stroke = paintFace([0.075, 0.592, 0.175], [0.87, 0.22, 0.025], false, SHUT, REST);
  assert.ok(stroke[0] < 0.1, 'ink');
});

test('his nose keeps its colour', () => {
  const ink = [0.0194, 0.0368, 0.0497];
  assert.equal(paintFace([0, 0.574, 0.33], ink, false, OPEN, REST), ink);
});
