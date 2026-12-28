/** The style sheet that goes with the pictures of a map (run.mjs). */

const NOTE = `/* Made by \`npm run map\` of pips-engine; run it again instead of editing.
 * The pictures of this game's places, for pips-engine/ui/walk/walk.css. */`;

/**
 * @param {{ name: string, width: number, height: number, ground: string, sky: string, behind: string }[]} places
 */
export function sheetOf(places) {
  const rules = places.map(({ name, width, height, ground, sky, behind }) => [
    `.walk-at--${name} { --walk-shape: ${width} / ${height}; --walk-ground: ${ground}; --walk-sky: ${sky}; --walk-behind: ${behind}; }`,
    `.walk-at--${name}::before { background-image: url('./${name}.webp'); }`,
  ].join('\n'));
  return `${NOTE}\n${rules.join('\n')}\n.walk-pip { background-image: url('./pip.webp'); }\n`;
}
