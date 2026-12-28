/**
 * A screen of two pages: an overview with stops, and one stop of it opened. The
 * device's back button and the button of the screen both lead from a stop to the
 * overview first, and the focus goes along: to the way back when a stop opens, to
 * the stop itself on return.
 */

/**
 * @template S
 * @param {Object} deps
 * @param {HTMLElement} deps.node the screen; the page goes last in it
 * @param {HTMLElement} deps.back the button to the screen before
 * @param {string} deps.layer what the back button's list calls an opened stop
 * @param {(kind: string, onBack: () => void) => () => void} deps.onLayer
 * @param {() => HTMLElement} deps.overview
 * @param {(stop: S) => HTMLElement} deps.inside
 * @param {() => void} [deps.arrived] an opened stop is on the page now
 * @param {(stop: S | null) => (HTMLElement | null | undefined)} deps.look brings a stop of the overview
 *   into view, `null` for the one where the child is, and says what to focus
 */
export function createPages({ node, back, layer, onLayer, overview, inside, arrived, look }) {
  /** @type {HTMLElement | undefined} */
  let body;
  /** @type {S | null} */
  let open = null;
  /** Takes the opened stop off the device's back button. @type {(() => void) | null} */
  let leave = null;

  function put(page) {
    body?.remove();
    body = page;
    node.append(page);
  }

  function forget() {
    leave?.();
    leave = null;
  }

  function hide() {
    forget();
    const left = open;
    open = null;
    put(overview());
    look(left)?.focus();
  }

  put(overview());
  return {
    /** @param {S} stop */
    show(stop) {
      open = stop;
      put(inside(stop));
      arrived?.();
      leave = onLayer(layer, () => {
        leave = null;
        hide();
      });
      back.focus();
    },
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw: () => look(null) ?? back,
    /** The back button: from an opened stop to the overview. @returns {boolean} whether it did */
    back() {
      if (open === null) return false;
      hide();
      return true;
    },
    close: forget,
  };
}
