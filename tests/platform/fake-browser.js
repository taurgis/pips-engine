/** A browser with only what the full screen asks of it. */

/**
 * @param {{ webkit?: boolean, none?: boolean, forbidden?: boolean, standalone?: boolean,
 *           mode?: string, refuses?: boolean, agent?: string, platform?: string, touch?: number }} [how]
 *   `mode` is the display mode that matches, `touch` the fingers a screen takes at once
 */
export function browser({ webkit = false, none = false, forbidden = false, standalone = false, mode = '', refuses = false, agent = '', platform = '', touch = 0 } = {}) {
  const heard = new Set();
  const asked = [];
  const name = (plain) => (webkit ? `webkit${plain[0].toUpperCase()}${plain.slice(1)}` : plain);
  const page = {};
  const doc = {
    documentElement: page,
    addEventListener: (type, listener) => { if (type === name('fullscreenchange')) heard.add(listener); },
    removeEventListener: (type, listener) => heard.delete(listener),
  };
  const change = (element) => {
    doc[name('fullscreenElement')] = element;
    heard.forEach((listener) => listener());
  };
  if (!none) {
    doc[name('fullscreenEnabled')] = !forbidden;
    doc[name('fullscreenElement')] = null;
    page[name('requestFullscreen')] = async (options) => {
      if (refuses) throw new TypeError('not now');
      if (options) asked.push(options);
      change(page);
    };
    doc[name('exitFullscreen')] = async () => change(null);
  }
  const win = { document: doc, matchMedia: (query) => ({ matches: query === `(display-mode: ${mode})` }) };
  return { win, doc, nav: { userAgent: agent, platform, maxTouchPoints: touch, ...(standalone ? { standalone: true } : {}) }, asked };
}
