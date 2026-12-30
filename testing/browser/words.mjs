/**
 * Words that do not fit where they stand: cut off, past the edge of their button or of the screen, or broken
 * in the middle.
 * For the browser tests of a game. Which screens, which languages and the way there are the test's.
 */

/** The smallest phones, upright and on their side, as `[width, height]`. */
export const SMALL_SCREENS = [[320, 568], [360, 640], [375, 667], [568, 320]];

/** A word is often fitted in the frame after its button gets its size: two frames on, it is. */
export const settled = (page) => page.evaluate(() => new Promise((done) => {
  requestAnimationFrame(() => requestAnimationFrame(() => done(true)));
}));

/**
 * Of the languages whose words are the same, the first: a language without words of its own shows the
 * English ones, and looking at those once is enough.
 *
 * @template T @param {T[]} locales @param {(locale: T) => string[]} words @returns {T[]}
 */
export function differingLanguages(locales, words) {
  const seen = new Map();
  for (const locale of locales) {
    const said = words(locale).join('|');
    if (!seen.has(said)) seen.set(said, locale);
  }
  return [...seen.values()];
}

/** Runs in the page, so it needs everything it uses inside. */
function measure({ places, room, headroom }) {
  // Words of these scripts break between any two letters.
  const unspaced = /[\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;
  // Text for a screen reader is kept on a spot of a pixel, or clipped away.
  const putAway = (element) => {
    const style = window.getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return style.opacity === '0' || style.clipPath !== 'none' || style.clip !== 'auto'
      || (style.overflow !== 'visible' && box.width <= 1 && box.height <= 1);
  };
  const seen = (element, place) => {
    if (!element.getClientRects().length || window.getComputedStyle(element).visibility === 'hidden') return false;
    for (let at = element; at && at !== place.parentElement; at = at.parentElement) if (putAway(at)) return false;
    return true;
  };
  // A row that scrolls sideways keeps what is off the screen within reach.
  const scrolled = (element) => {
    for (let at = element; at && at !== document.body; at = at.parentElement) {
      if (/auto|scroll/.test(window.getComputedStyle(at).overflowX) && at.scrollWidth > at.clientWidth) return true;
    }
    return false;
  };
  const wide = document.documentElement.clientWidth;
  const found = new Set();
  for (const place of document.querySelectorAll(places)) {
    if (!seen(place, place)) continue;
    const box = place.getBoundingClientRect();
    const walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent ?? '';
      const holder = node.parentElement;
      if (!text.trim() || !holder || !seen(holder, place)) continue;
      const say = (why) => found.add(`${place.getAttribute('data-key') ?? place.tagName.toLowerCase()} "${text.trim()}": ${why}`);
      const style = window.getComputedStyle(holder);
      const size = parseFloat(style.fontSize);
      const range = document.createRange();
      range.selectNodeContents(node);
      const word = range.getBoundingClientRect();
      for (let at = holder; at && at !== place.parentElement; at = at.parentElement) {
        // An inline element has no width of its own and cannot cut anything off.
        if (at.clientWidth && window.getComputedStyle(at).overflowX !== 'visible' && at.scrollWidth > at.clientWidth + 1) say('cut off');
      }
      const side = Math.min(word.left - box.left, box.right - word.right);
      if (side < room - 0.5) say(`${side.toFixed(1)} px from the side`);
      // A button may grow with its word, past the screen.
      const off = Math.max(-word.left, word.right - wide);
      if (off > 0.5 && !scrolled(holder)) say(`${off.toFixed(1)} px off the screen`);
      const end = Math.min(word.top - box.top, box.bottom - word.bottom);
      // Unless a test asks for more: the box of a line is a little taller than its letters.
      if (end < (headroom ?? -size / 4) - 0.5) say(`${end.toFixed(1)} px from the top or the bottom`);
      if (style.hyphens === 'auto' || style.webkitHyphens === 'auto') continue;
      // A break at a space, a hyphen or a soft hyphen is meant.
      for (const part of text.matchAll(/[^\s\u00AD\u200B\-\u2010-\u2015/]+/g)) {
        if (unspaced.test(part[0])) continue;
        // Where its first and its last letter stand. A letter's own box is the last one: before it comes the
        // hyphen of a soft break.
        const top = (at) => {
          range.setStart(node, at);
          range.setEnd(node, at + 1);
          return [...range.getClientRects()].at(-1)?.top ?? 0;
        };
        if (top(part.index + part[0].length - 1) - top(part.index) > size / 2) say(`"${part[0]}" is broken across two lines`);
      }
    }
  }
  return [...found];
}

/**
 * Every word on the screen that does not fit, one line each, empty when all fit.
 *
 * `places`: a CSS selector of the boxes that their words must stay in. `room`: how far from the left and
 * right edge of its place a word has to stay, in px (below 0: how far it may stick out). `headroom`: the
 * same for the top and the bottom; without it a line may reach a quarter of its letter size outside.
 *
 * @param {import('playwright').Page} page @param {{ places?: string, room?: number, headroom?: number }} [what]
 * @returns {Promise<string[]>}
 */
export async function tightWords(page, { places = 'button, h1, h2, h3', room = 0, headroom } = {}) {
  await settled(page);
  return page.evaluate(measure, { places, room, headroom });
}
