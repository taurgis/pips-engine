/** Just enough of a browser to run the settings dialog and the real sum in Node. */

class Node {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.attributes = new Map();
    this.listeners = new Map();
    this.children = [];
    this.parent = null;
    this.className = '';
    this.textContent = '';
    this.value = '';
    this.disabled = false;
    this.scrollTop = 0;
    this.offsetTop = 0;
  }

  /** Somewhere to write a style to; `fake-browser.js` lays its own over this. */
  get style() {
    this.styles ??= { setProperty(name, value) { this[name] = value; } };
    return this.styles;
  }

  set style(value) { this.styles = value; }

  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  removeAttribute(name) { this.attributes.delete(name); }
  toggleAttribute(name, on) { if (on) this.attributes.set(name, ''); else this.attributes.delete(name); }
  addEventListener(type, listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((other) => other !== listener));
  }
  dispatch(type, detail = {}) {
    const event = { target: this, preventDefault() {}, stopPropagation() {}, ...detail };
    for (const listener of [...(this.listeners.get(type) ?? [])]) listener(event);
  }
  click() { if (!this.disabled) this.dispatch('click'); }

  appendChild(added) {
    // `append` takes a string too: it becomes a node of its text.
    const child = typeof added === 'string' ? Object.assign(new Node('#text'), { textContent: added }) : added;
    child.parent = this;
    this.children.push(child);
    return child;
  }
  append(...children) { children.forEach((child) => this.appendChild(child)); }
  replaceChildren(...children) {
    this.children.forEach((child) => { child.parent = null; });
    this.children = [];
    this.append(...children);
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
    this.parent = null;
  }

  *walk() {
    for (const child of this.children) {
      yield child;
      yield* child.walk();
    }
  }
  contains(node) { return node === this || [...this.walk()].includes(node); }
  get isConnected() { return Boolean(globalThis.document?.body.contains(this)); }
  /** `.class`, `[name="value"]` and a tag name only. */
  matches(selector) {
    const byName = /^\[([\w-]+)="(.*)"\]$/.exec(selector);
    if (byName) return this.getAttribute(byName[1]) === byName[2];
    if (selector.startsWith('.')) return this.className.split(' ').includes(selector.slice(1));
    return this.tagName === selector.toUpperCase();
  }
  querySelectorAll(selector) { return [...this.walk()].filter((node) => node.matches(selector)); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  closest(selector) { return this.matches(selector) ? this : this.parent?.closest(selector) ?? null; }
  focus() { globalThis.document.activeElement = this; }
  set innerHTML(_html) { /* the close button and its drawing are not needed here */ }
}

/** Puts a fresh `window` and `document` in place. */
export function installDom({ reducedMotion = false, moreContrast = false } = {}) {
  const document = new Node('#document');
  document.body = new Node('body');
  document.documentElement = new Node('html');
  document.activeElement = document.body;
  document.createElement = (tag) => new Node(tag);
  document.createElementNS = (_space, tag) => new Node(tag);
  globalThis.document = document;
  globalThis.window = {
    matchMedia: (query) => ({ matches: (reducedMotion && query.includes('reduce')) || (moreContrast && query.includes('contrast')) }),
    navigator: {},
    fetch: async () => ({ ok: true, text: async () => 'The MIT License' }),
  };
  return document;
}
