/** The flat Pip: the same shapes as an element of a page and as markup for an icon. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PIP_BOX, PIP_FACE, pipFace, pipFaceMarkup } from '../../src/ui/pip-face/pip-face.js';
import { fakeDom } from '../helpers/fake-dom.js';

const scarf = /** @type {const} */ (['path', { d: 'M0 0h9v9z', fill: '#ff6f61' }]);

test('he is drawn as an element that says nothing to a screen reader', () => {
  const { doc } = fakeDom();
  const svg = /** @type {any} */ (pipFace({ className: 'play-face', doc: /** @type {any} */ (doc) }));
  assert.equal(svg.getAttribute('viewBox'), PIP_BOX);
  assert.equal(svg.getAttribute('class'), 'play-face');
  assert.equal(svg.getAttribute('aria-hidden'), 'true');
  assert.equal(svg.children.length, PIP_FACE.length);
});

test('what a game lays over him comes last, on a page and in markup', () => {
  const { doc } = fakeDom();
  const svg = /** @type {any} */ (pipFace({ extras: [[...scarf]], doc: /** @type {any} */ (doc) }));
  assert.equal(svg.children.at(-1).getAttribute('fill'), '#ff6f61');
  const markup = pipFaceMarkup([[...scarf]]);
  assert.ok(markup.endsWith('<path d="M0 0h9v9z" fill="#ff6f61"/>'));
  assert.equal(markup.split('/>').length - 1, PIP_FACE.length + 1);
});

test('every number of his drawing is a number', () => {
  assert.doesNotMatch(pipFaceMarkup(), /NaN|undefined|null/);
});
