/** The one canvas: when it is drawn, what it is told, and what a game with drawings of its own gets where it cannot draw. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStageHost } from '../../../src/ui/home/stage.js';
import { harness } from './harness.js';

/** A page with an element to draw in, the frames, and a view that writes down what it was asked. */
function setUp({ view: more = {}, options, failing = false } = {}) {
  const app = harness().open();
  const log = [];
  const hidden = [];
  globalThis.document.addEventListener = (type, run) => hidden.push(run);
  const view = {
    resize: (room, name) => log.push(['resize', room, name]),
    update: (dt) => log.push(['update', dt]),
    setCalm: (calm) => log.push(['calm', calm]),
    ...more,
  };
  let settled = 0;
  const host = createStageHost(() => {
    if (failing) throw new Error('no second canvas');
    return view;
  }, () => { settled += 1; }, options);
  const parent = globalThis.document.createElement('div');
  return { app, host, parent, view, log, hidden, settled: () => settled, names: () => log.map(([name]) => name) };
}

test('it is told how to draw, then what, and only a new size after that', () => {
  const ui = setUp();
  const canvas = ui.host.mount(ui.parent, () => ui.log.push(['setup']));
  assert.equal(ui.parent.children[0], canvas);
  assert.equal(canvas.getAttribute('aria-hidden'), 'true');
  assert.deepEqual(ui.names(), ['calm', 'setup', 'resize']);
  ui.app.frame(100);
  ui.app.frame(200);
  assert.equal(ui.names().filter((name) => name === 'resize').length, 1);
  assert.ok(ui.names().includes('update'));
  ui.host.stop();
  assert.equal(ui.parent.children.length, 0);
});

test('Pip’s part of the screen and the name are told where they are', () => {
  const ui = setUp();
  const room = Object.assign(globalThis.document.createElement('div'), { offsetLeft: 1, offsetTop: 2, offsetWidth: 3, offsetHeight: 4 });
  const name = globalThis.document.createElement('span');
  ui.host.mount(ui.parent, () => {}, { room, name });
  assert.deepEqual(ui.log.at(-1), ['resize', { x: 1, y: 2, width: 3, height: 4 }, { x: 0, y: 0, width: 100, height: 150 }]);
});

test('once everything has come in, that is said once', () => {
  const ui = setUp({ view: { settled: true } });
  ui.host.mount(ui.parent, () => {});
  ui.app.frame(100);
  ui.app.frame(200);
  ui.host.none();
  assert.equal(ui.settled(), 1);
});

test('without a second canvas the screens work, and nothing is waited for', () => {
  const ui = setUp({ failing: true });
  const warned = [];
  const { warn } = console;
  console.warn = (...args) => warned.push(args);
  try {
    assert.equal(ui.host.mount(ui.parent, () => {}), null);
  } finally {
    console.warn = warn;
  }
  assert.equal(ui.settled(), 1);
  assert.equal(warned.length, 1);
  assert.equal(ui.host.at(1, 2), null);
  ui.host.act();
});

test('a tap and the ends of a screen reach the view', () => {
  const got = [];
  const ui = setUp({
    view: {
      at: (x, y) => `${x},${y}`, act: (key) => got.push(['act', key]),
      leave: () => got.push(['leave']), rest: () => got.push(['rest']), release: () => got.push(['release']),
    },
  });
  ui.host.mount(ui.parent, () => {});
  assert.equal(ui.host.at(1, 2), '1,2');
  ui.host.act('frog');
  ui.host.leave();
  ui.host.rest();
  ui.host.release();
  assert.deepEqual(got, [['act', 'frog'], ['leave'], ['rest'], ['release']]);
});

test('a fault while drawing is said once and ends the canvas, not the game', () => {
  const thrown = [];
  const ui = setUp({ view: { update: () => { throw new Error('broken'); } } });
  globalThis.window.setTimeout = (run) => thrown.push(run);
  ui.host.mount(ui.parent, () => {});
  for (const at of [100, 200, 300]) ui.app.frame(at);
  assert.equal(thrown.length, 1);
  assert.throws(() => thrown[0](), /broken/, 'the fault goes where all faults go');
  assert.equal(ui.parent.children.length, 0, 'the canvas is gone');
  assert.equal(ui.parent.classList.contains('is-flat'), false);
  assert.equal(ui.hidden.length, 0);
});

/** The start screen with a canvas, and what the browser can do to it. */
function shown() {
  const ui = setUp();
  const waiting = [];
  globalThis.window.setTimeout = (run) => waiting.push(run);
  globalThis.window.clearTimeout = () => {};
  globalThis.document.body = globalThis.document.createElement('body');
  const canvas = ui.host.mount(ui.parent, () => {});
  Object.defineProperty(canvas, 'isConnected', { get: () => canvas.parent !== null });
  return {
    ui,
    canvas,
    happens: (type) => canvas.listeners.get(type).forEach((listener) => listener({ preventDefault() {} })),
    wait: () => waiting.shift()(),
    notices: () => globalThis.document.body.children.length,
  };
}

test('a picture that the browser takes away and keeps is said, and unsaid when it comes back', () => {
  const { happens, wait, notices } = shown();
  happens('webglcontextlost');
  assert.equal(notices(), 0, 'it may be back in a moment');
  wait();
  assert.equal(notices(), 1);
  happens('webglcontextrestored');
  assert.equal(notices(), 0);
});

test('a canvas that is off the page says nothing, until a screen shows it again', () => {
  const { ui, happens, wait, notices } = shown();
  ui.host.stop();
  happens('webglcontextlost');
  wait();
  assert.equal(notices(), 0);
  ui.host.mount(ui.parent, () => {});
  wait();
  assert.equal(notices(), 1);
});

test('with drawings of its own, the element says where nothing can be drawn', () => {
  const thrown = [];
  const ui = setUp({ options: { flat: true }, view: { lost: false, update: () => { throw new Error('broken'); } } });
  globalThis.window.setTimeout = (run) => thrown.push(run);
  ui.host.mount(ui.parent, () => {});
  assert.ok(!ui.parent.classList.contains('is-flat'));
  ui.app.frame(100);
  assert.ok(ui.parent.classList.contains('is-flat'));
  assert.equal(ui.parent.children.length, 0, 'the canvas is gone');
  assert.throws(() => thrown[0](), /broken/, 'and the fault goes where all faults go');
  assert.equal(ui.host.mount(ui.parent, () => {}), null, 'it is not tried again');
});

test('with drawings of its own, a fault while showing does not stop the game, and a lost picture shows them', () => {
  const thrown = [];
  const ui = setUp({ options: { flat: true }, view: { lost: true } });
  ui.host.mount(ui.parent, () => {});
  assert.ok(ui.parent.classList.contains('is-flat'));
  ui.view.lost = false;
  ui.app.frame(100);
  assert.ok(!ui.parent.classList.contains('is-flat'));
  globalThis.window.setTimeout = (run) => thrown.push(run);
  assert.equal(ui.host.mount(ui.parent, () => { throw new Error('no toys'); }), null);
  assert.equal(thrown.length, 1);
});

test('with drawings of its own, a page that was hidden is drawn again, once', () => {
  let drawn = 0;
  const ui = setUp({ options: { flat: true }, view: { redraw: () => { drawn += 1; } } });
  ui.host.mount(ui.parent, () => {});
  ui.hidden[0]();
  ui.app.frame(100);
  ui.app.frame(200);
  assert.equal(drawn, 1);
});

test('whoever asks is told when the picture was laid out, and when it moved', () => {
  const seen = [];
  const ui = setUp();
  const canvas = ui.host.mount(ui.parent, () => {}, { placed: (view) => seen.push(view) });
  // The stand-in of a page has no `parentElement`.
  Object.assign(ui.parent, { offsetTop: 0 });
  canvas.parentElement = ui.parent;
  ui.app.frame(50);
  assert.equal(seen.length, 2, 'the first frame finds where it stands');
  ui.app.frame(100);
  assert.equal(seen.length, 2);
  ui.parent.offsetTop = 40;
  ui.app.frame(200);
  assert.equal(seen.length, 3);
  assert.equal(seen[0], ui.view);
});
