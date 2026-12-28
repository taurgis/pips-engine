/** What a board takes from world/: movements, guarded parts, waiting and work ahead. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGuard } from 'pips-engine/world/guard.js';
import { compiler, oneAStep } from 'pips-engine/world/prepare.js';
import { createTimeline } from 'pips-engine/world/timeline.js';
import { createWaiting } from 'pips-engine/world/waiting.js';

test('a timeline runs what is due, and a finish keeps only what is marked', () => {
  const seen = [];
  const timeline = createTimeline();
  timeline.span(0, 1, (k) => seen.push(k));
  timeline.at(0.5, () => seen.push('half'));
  timeline.at(3, () => seen.push('late'));
  timeline.at(4, () => seen.push('kept'), { keep: true });
  timeline.update(0.5);
  assert.deepEqual(seen, [0.5, 'half']);
  assert.equal(timeline.done, false);
  timeline.finish();
  assert.deepEqual(seen, [0.5, 'half', 'kept']);
  assert.equal(timeline.done, true);
  assert.equal(timeline.long, 4);
});

test('a part that throws is reported once and left out until the next level', () => {
  const reports = [];
  const guard = createGuard((error, part) => reports.push(`${part}: ${error.message}`));
  const fail = () => { throw new Error('no'); };
  assert.equal(guard.safely('rope', fail), undefined);
  assert.equal(guard.safely('rope', () => 1), undefined);
  assert.equal(guard.broken('rope'), true);
  assert.deepEqual(reports, ['rope: no']);
  guard.reset();
  assert.equal(guard.safely('rope', () => 1), 1);
});

test('waiting keeps one promise, and a new one keeps the old', async () => {
  const waiting = createWaiting();
  const first = waiting.wait();
  const second = waiting.wait();
  await first;
  assert.equal(waiting.open, true);
  waiting.done();
  await second;
  assert.equal(waiting.open, false);
});

test('one thing a step: what there is to do is asked until there is a list', () => {
  const done = [];
  let asked = 0;
  const steps = oneAStep(4, () => ((asked += 1) < 2 ? null : [() => done.push('a'), () => done.push('b')]));
  for (const step of steps) step();
  assert.equal(asked, 2);
  assert.deepEqual(done, ['a', 'b']);
});

test('the programs of an object are made one material a step', () => {
  const made = [];
  const engine = {
    camera: {}, scene: {},
    renderer: { compile: (mesh) => { made.push(mesh.material); return []; }, properties: { get: () => ({}) } },
  };
  const [a, b] = [{}, {}];
  const object = { traverse: (visit) => [{ material: a }, { material: b }, { material: a }, {}].forEach(visit) };
  const steps = compiler(engine, createGuard())(object);
  assert.equal(steps.length, 2);
  for (const step of steps) step();
  assert.deepEqual(made, [a, b]);
  assert.deepEqual(compiler({ camera: {}, scene: {} }, createGuard())(object), []);
});
