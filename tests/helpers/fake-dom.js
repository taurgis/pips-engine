/**
 * A page of a few lines, for code that only makes elements and listens to them.
 * Events go down from the document (capture), then to the target, as in a browser.
 */
export function fakeDom() {
  const doc = {
    activeElement: null,
    listeners: [],
    createElement: (tag) => element(tag),
    createElementNS: (_, tag) => element(tag),
    addEventListener(type, handler, capture) { doc.listeners.push({ type, handler, capture }); },
    removeEventListener(type, handler) {
      doc.listeners = doc.listeners.filter((l) => !(l.type === type && l.handler === handler));
    },
  };

  function element(tag) {
    const node = {
      tag,
      ownerDocument: doc,
      children: [],
      parentNode: null,
      attributes: {},
      style: {},
      listeners: [],
      hidden: false,
      textContent: '',
      get firstChild() { return node.children[0] ?? null; },
      get nextSibling() {
        const siblings = node.parentNode?.children ?? [];
        return siblings[siblings.indexOf(node) + 1] ?? null;
      },
      setAttribute(name, value) { node.attributes[name] = String(value); },
      getAttribute: (name) => node.attributes[name] ?? null,
      insertBefore(child, before) {
        take(child);
        const at = before ? node.children.indexOf(before) : node.children.length;
        node.children.splice(at, 0, child);
        child.parentNode = node;
        return child;
      },
      appendChild: (child) => node.insertBefore(child, null),
      append: (...children) => { for (const child of children) node.insertBefore(child, null); },
      remove() { take(node); },
      addEventListener(type, handler) { node.listeners.push({ type, handler }); },
      focus() {
        if (doc.activeElement === node) return;
        doc.activeElement?.blur();
        doc.activeElement = node;
        fire(node, 'focus');
      },
      blur() {
        if (doc.activeElement !== node) return;
        doc.activeElement = null;
        fire(node, 'blur');
      },
    };
    return node;
  }

  /** Out of its parent. A focused element that moves or goes loses the focus, as in a browser. */
  function take(child) {
    if (!child.parentNode) return;
    child.blur();
    child.parentNode.children.splice(child.parentNode.children.indexOf(child), 1);
    child.parentNode = null;
  }

  /** @returns the event, with what was done to it */
  function fire(target, type, detail = {}) {
    const event = {
      type, target, stopped: false, prevented: false,
      stopPropagation() { event.stopped = true; },
      preventDefault() { event.prevented = true; },
      ...detail,
    };
    for (const l of doc.listeners) if (l.type === type && l.capture) l.handler(event);
    if (!event.stopped) for (const l of target.listeners) if (l.type === type) l.handler(event);
    return event;
  }

  return { doc, element, fire };
}
