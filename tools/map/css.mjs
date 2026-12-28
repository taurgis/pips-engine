/** The style sheet that goes with the pictures of a map (run.mjs). */

const NOTE = `/* Made by \`npm run map\` of pips-engine; run it again instead of editing.
 * The pictures of this game's places, for pips-engine/ui/walk/walk.css. */`;

/**
 * @param {{ name: string, width: number, height: number, ground: string, sky: string, behind: string }[]} places
 * @param {{ things?: { name: string, width: number, height: number }[], pip?: boolean }} [more]
 */
export function sheetOf(places, { things = [], pip = true } = {}) {
  const rules = places.map(({ name, width, height, ground, sky, behind }) => [
    `.walk-at--${name} { --walk-shape: ${width} / ${height}; --walk-ground: ${ground}; --walk-sky: ${sky}; --walk-behind: ${behind}; }`,
    `.walk-at--${name}::before { background-image: url('./${name}.webp'); }`,
  ].join('\n'));
  for (const { name, width, height } of things) rules.push(`.walk-is--${name} { --walk-shape: ${width} / ${height}; background-image: url('./${name}.webp'); }`);
  if (pip) rules.push(".walk-pip { background-image: url('./pip.webp'); }");
  return `${NOTE}\n${rules.join('\n')}\n`;
}
