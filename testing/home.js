/**
 * Just enough of a browser for a game's start screen and map, with a stage that draws nothing.
 *
 * A game's tests/ui/home/harness.js:
 *
 *   export const { levels, upTo, open } = homeHarness({ createHome, placeOf, stage: (log) => ({ showColony() {} }) });
 */

class Node {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.attributes = new Map();
    this.listeners = new Map();
    this.children = [];
    this.parent = null;
    this.className = '';
    this.textContent = '';
    this.hidden = false;
    this.style = {};
    this.onclick = null;
  }

  get classList() {
    const names = () => this.className.split(' ').filter(Boolean);
    const has = (name) => names().includes(name);
    const toggle = (name, on = !has(name)) => {
      this.className = [...names().filter((other) => other !== name), ...(on ? [name] : [])].join(' ');
    };
    return { contains: has, toggle, add: (name) => toggle(name, true), remove: (name) => toggle(name, false) };
  }

  setAttribute(name, value) {
    if (name === 'class') this.className = String(value);
    this.attributes.set(name, String(value));
  }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  removeAttribute(name) { this.attributes.delete(name); }
  addEventListener(type, listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  /** `at` is where the finger is (`clientX`, `clientY`). */
  click(at = {}) {
    for (const listener of this.listeners.get('click') ?? []) listener({ target: this, ...at });
    this.onclick?.({ target: this, ...at });
  }

  appendChild(child) {
    child.remove();
    child.parent = this;
    this.children.push(child);
    return child;
  }
  append(...children) { children.forEach((child) => this.appendChild(child)); }
  replaceChildren(...children) {
    [...this.children].forEach((child) => child.remove());
    this.append(...children);
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
    this.parent = null;
  }

  *walk() {
    yield this;
    for (const child of this.children) yield* child.walk();
  }
  focus() { globalThis.document.activeElement = this; }
  getBoundingClientRect() { return { left: 10, top: 20, width: 100, height: 150 }; }
  get clientWidth() { return 320; }
  get clientHeight() { return 480; }
}

function installDom() {
  const frames = [];
  globalThis.document = {
    createElement: (tag) => new Node(tag),
    createElementNS: (_space, tag) => new Node(tag),
    documentElement: new Node('html'),
    activeElement: null,
  };
  globalThis.window = {
    requestAnimationFrame: (run) => frames.push(run),
    cancelAnimationFrame: () => { frames.length = 0; },
    performance: { now: () => 0 },
    matchMedia: () => ({ matches: false }),
  };
  return frames;
}

/** A stage that draws nothing and writes down what it was asked. A game adds what its own stage shows. */
function fakeStage(log, more) {
  return {
    settled: false,
    lively: true,
    showPip(place, extra) { log.push(['showPip', place, extra]); },
    setCalm() {},
    setQuality(choice) { log.push(['setQuality', choice]); },
    update() { return true; },
    resize() {},
    dispose() {},
    ...more(log),
  };
}

/**
 * @param {object} game
 * @param {(root: object, callbacks: object, screens?: object) => object} game.createHome
 * @param {(level: number) => unknown} game.placeOf the place of a level
 * @param {(log: unknown[][]) => object} [game.stage] what this game's stage does besides
 * @param {number} [game.count] how many levels are live at the start
 * @param {object} [game.state] what its state holds besides
 * @param {(state: object, call: Function) => object} [game.callbacks] the callbacks only this game has
 */
export function homeHarness({ createHome, placeOf, stage = () => ({}), count = 200, state: more = {}, callbacks = () => ({}) }) {
  /** The live levels `1` to `count`, each in the place of its part. */
  const levels = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, place: placeOf(i + 1), dots: 1 }));
  /** Level numbers `1` to `count`. */
  const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

  /**
   * The screens, with what they call written down.
   * @param {object} [state] what differs from a fresh state
   * @param {object} [device] `noStage`: there is no second canvas; any other key is a screen given to `createHome`
   */
  function open(state = {}, { noStage = false, ...screens } = {}) {
    const frames = installDom();
    const root = new Node('div');
    const now = {
      levels: levels(count), solved: [], feats: [], newest: null, muted: false, soundChosen: true,
      updateReady: false, ...more, ...state,
    };
    const calls = [];
    const drawn = [];
    /** What lies on the device's back button. */
    const layers = [];
    const call = (name) => (...args) => calls.push([name, ...args]);
    let view = null;
    const given = Object.fromEntries(Object.entries(screens).filter(([, screen]) => screen !== undefined));
    const home = createHome(root, {
      getState: () => now,
      onPlay: call('play'),
      onSettings: call('settings'),
      onLanguage: call('language'),
      onSound: (muted) => {
        calls.push(['sound', muted]);
        Object.assign(now, { muted, soundChosen: true });
      },
      onUpdate: call('update'),
      onSfx: call('sfx'),
      onReadAloud: call('read'),
      canReadAloud: () => true,
      onSettled: call('settled'),
      onLayer: (kind, onBack) => {
        const layer = { kind, onBack };
        layers.push(layer);
        return () => {
          const at = layers.indexOf(layer);
          if (at >= 0) layers.splice(at, 1);
        };
      },
      createStage: () => {
        if (noStage) throw new Error('no second canvas');
        view = fakeStage(drawn, stage);
        return view;
      },
      ...callbacks(now, call),
    }, Object.keys(given).length ? given : undefined);

    const all = () => [...root.walk()];
    const byClass = (name) => all().filter((node) => node.classList.contains(name));
    const keys = () => all().map((node) => node.getAttribute('data-key')).filter(Boolean);
    const find = (key) => all().find((node) => node.getAttribute('data-key') === key) ?? null;
    return {
      home,
      root,
      state: now,
      calls,
      drawn,
      layers,
      all,
      byClass,
      keys,
      find,
      tap: (key) => find(key).click(),
      called: (name) => calls.filter(([what]) => what === name),
      /** Every word on the screen. */
      words: (node = root) => [...node.walk()].map((each) => each.textContent).filter(Boolean),
      /** The device's back button: the topmost layer goes. */
      deviceBack() {
        layers.pop().onBack();
      },
      /** One frame of the screen. */
      frame(at = 100) {
        frames.splice(0).forEach((run) => run(at));
      },
      get view() { return view; },
    };
  }

  return { levels, upTo, open };
}
