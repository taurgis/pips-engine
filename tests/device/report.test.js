import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { NAMES } from '../../gallery/device/messages.js';
import { deviceName, percent, reportSecond, reportText, stats } from '../../gallery/device/report.js';
import { createStage } from '../../gallery/device/scenes.js';
import { fourfold, SECOND } from '../../gallery/device/second.js';
import { SETUPS, shadowChunk } from '../../gallery/device/setups.js';

const IPAD_OLD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Safari/605.1.15';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

test('the middle and the slowest 5%', () => {
  const values = Array.from({ length: 101 }, (_, i) => i).reverse();
  assert.deepEqual(stats(values), { median: 50, slow: 95 });
  assert.deepEqual(stats([4]), { median: 4, slow: 4 });
  assert.equal(stats([]), null);
  assert.equal(percent(9, 10), '-10%');
  assert.equal(percent(11, 10), '+10%');
});

test('a device is named by its kind, system and browser, and no more', () => {
  assert.equal(deviceName(IPAD_OLD, 5), 'iPad · Safari 15.6');
  assert.equal(deviceName(IPAD_OLD, 0), 'computer · Safari 15.6');
  assert.equal(deviceName(IPHONE, 5), 'iPhone · iOS 17.4 · Safari 17.4');
  assert.equal(deviceName(ANDROID, 5), 'Android telefoon · Chrome 131');
});

test('every measurement has a name, and the result is short enough to send', () => {
  const cost = Object.fromEntries(SETUPS.map(({ id }) => [id, [123.4, 130, 150]]));
  for (const { id } of SETUPS) assert.ok(NAMES[id], `no name for ${id}`);
  cost.shadow4 = [];
  const text = reportText({
    version: '0.1.0', date: '2026-01-01', device: deviceName(IPHONE, 5), gpu: 'Apple GPU',
    screen: [375, 667, 2], drawn: [750, 1334], hz: 60, filter: true, parallel: false,
    first: 812.6, shader: 140.2, drift: 1.04, real: { basis: [16.7, 16.6, 33], saver: [16.7] }, cost,
  });
  const lines = text.split('\n');
  assert.ok(lines.length <= 30, `${lines.length} lines`);
  assert.ok(lines.every((line) => line.length <= 48), lines.find((line) => line.length > 48));
  assert.ok(text.includes(' schaduw 4 vast niet gemeten'));
  assert.ok(text.includes(' geen schaduw 130/150 0%'));
  assert.ok(text.includes('verschil ronde 2 tegen ronde 1: +4%'));
});

test('the shadow code of Three.js is still found and replaced', () => {
  const made = shadowChunk('shadow = 0.5;');
  assert.ok(made, 'the chunk has changed');
  assert.ok(made.includes('shadow = 0.5;'));
  assert.ok(!made.includes('vogelDiskSample( 4, 5, phi )'));
  assert.equal(made.length < ShaderChunk.shadowmap_pars_fragment.length, true);
  assert.equal(shadowChunk('x', 'nothing here'), null);
});

test('the second result is short enough to send too', () => {
  const cost = Object.fromEntries(SECOND.map(({ id }) => [id, [123.4, 130, 150]]));
  for (const { id } of SECOND) assert.ok(NAMES[id], `no name for ${id}`);
  const text = reportSecond({
    version: '0.1.0', date: '2026-01-01', device: deviceName(IPHONE, 5), gpu: 'Apple GPU', screen: [375, 667, 2], drawn: [750, 1334],
    hz: 60, work: { median: 12.34, slow: 123.4 }, turn: 123.4, piles: [[1, 133], [2, 133], [3, 133], [4, 133], [6, 333]], again: 133, drift: 1.04, cost,
  });
  const lines = text.split('\n');
  assert.ok(lines.length <= 30, `${lines.length} lines`);
  assert.ok(lines.every((line) => line.length <= 48), lines.find((line) => line.length > 48));
  assert.ok(text.includes(' 1x 133 · 2x 133'));
  assert.ok(text.includes(' daarna weer 1x 133'));
  assert.ok(text.includes(' 4x driehoeken 130/150 0%'));
});

test('four times as many triangles, in the same place', () => {
  const stage = createStage();
  const { geometry } = /** @type {any} */ (stage.toys.children[0]);
  const made = fourfold(geometry);
  assert.equal(made.index.count, geometry.index.count * 4);
  assert.deepEqual(Object.keys(made.attributes), Object.keys(geometry.attributes));
  made.computeBoundingBox();
  geometry.computeBoundingBox();
  for (const corner of /** @type {const} */ (['min', 'max'])) {
    assert.ok(made.boundingBox[corner].distanceTo(geometry.boundingBox[corner]) < 1e-6);
  }
  stage.dispose();
});
