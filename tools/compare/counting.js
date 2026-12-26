/**
 * Put in a game's page before the game, by boards.mjs: the same chance every
 * time, a canvas that keeps its picture, and a count of what is drawn. The test
 * hook of the games (`__PIP_TEST__`) tells where things are. This runs in the
 * page, so it takes nothing from outside itself.
 */
export function counting({ key, save }) {
  let seed = 20261;
  // Three.js draws from the same chance for the name of every object, so one material more in the
  // engine would move every blink and all the dust after it. boards.mjs deals anew at Play and at the move.
  window.__dealAnew = () => { seed = 20261; };
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // The stand-in clock starts a millisecond or two later on one run than on the next. Read between
  // two pictures that moves a phase by a hair, so the time is told in whole steps of a picture.
  const now = window.performance.now.bind(window.performance);
  window.performance.now = () => Math.floor(now() / 16) * 16;
  window.localStorage.setItem(key, save);
  window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };

  const count = { calls: 0, triangles: 0, programs: 0, frames: new Set() };
  window.__counts = count;

  const getContext = window.HTMLCanvasElement.prototype.getContext;
  window.HTMLCanvasElement.prototype.getContext = function keeping(type, options) {
    return getContext.call(this, type, /^webgl/.test(type) ? { ...options, preserveDrawingBuffer: true } : options);
  };

  const gl = window.WebGL2RenderingContext.prototype;
  const wrap = (name, after) => {
    const real = gl[name];
    gl[name] = function counted(...args) {
      after(args);
      return real.apply(this, args);
    };
  };
  const drawn = (mode, points, instances = 1) => {
    count.calls += 1;
    // 4 is TRIANGLES, 5 and 6 a strip and a fan.
    if (mode === 4) count.triangles += (points / 3) * instances;
    else if (mode === 5 || mode === 6) count.triangles += Math.max(0, points - 2) * instances;
    count.frames.add(window.performance.now());
  };
  wrap('drawArrays', (a) => drawn(a[0], a[2]));
  wrap('drawElements', (a) => drawn(a[0], a[1]));
  wrap('drawArraysInstanced', (a) => drawn(a[0], a[2], a[3]));
  wrap('drawElementsInstanced', (a) => drawn(a[0], a[1], a[4]));
  wrap('drawRangeElements', (a) => drawn(a[0], a[3]));
  wrap('createProgram', () => { count.programs += 1; });
}
