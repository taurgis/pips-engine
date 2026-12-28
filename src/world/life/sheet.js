/** @file One drawing of flat coloured pieces, whose corners are written anew when something moves. */

import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from 'three';

/** A list of flat coloured triangles whose corners are written anew when they move. */
export function sheet() {
  /** @type {{ local: number[][], colour: Color, start: number, faces: number[][] }[]} */
  const pieces = [];
  let count = 0;
  return {
    /** A flat polygon, given in any coordinates that `write` turns into the world. */
    add(outline, colour) {
      const faces = ShapeUtils.triangulateShape(outline.map(([x, y]) => new Vector2(x, y)), []);
      const piece = { local: outline, colour: new Color(colour), start: count, faces };
      count += outline.length;
      pieces.push(piece);
      return piece;
    },
    pieces,
    build() {
      const geometry = new BufferGeometry();
      const colours = new Float32Array(count * 3);
      const index = [];
      for (const { local, colour, start, faces } of pieces) {
        local.forEach((_, i) => colours.set([colour.r, colour.g, colour.b], (start + i) * 3));
        for (const face of faces) index.push(...face.map((i) => i + start));
      }
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
      geometry.setAttribute('color', new BufferAttribute(colours, 3));
      geometry.setIndex(index);
      return geometry;
    },
  };
}

/** Puts the corners of a piece of a sheet where `place` says. */
export function write(array, piece, place) {
  piece.local.forEach(([x, y], i) => array.set(place(x, y), (piece.start + i) * 3));
}
