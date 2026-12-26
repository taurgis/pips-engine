/**
 * The first move of a level in each game, as a finger makes it: a picture of
 * things under way, and the shaders that are only built once something happens.
 * `lib(path)` imports a module of the game's checkout.
 */

const at = (page, what) => page.evaluate((target) => window.__pip.screenOf(target), what);

async function tap(page, what) {
  const spot = await at(page, what);
  await page.touchscreen.tap(spot.x, spot.y);
}

/** Where a point of Fireflies' ground is on the screen, found by stepping towards it. */
const onScreen = (page, point, near) => page.evaluate(([[x, z], from]) => {
  const p = { ...from };
  for (let n = 0; n < 12; n++) {
    const [ax, az] = window.__pip.ground(p.x, p.y);
    const [bx, bz] = window.__pip.ground(p.x + 1, p.y);
    const [cx, cz] = window.__pip.ground(p.x, p.y + 1);
    const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    p.x += ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / det;
    p.y += ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / det;
  }
  return p;
}, [point, near]);

export const MOVES = {
  async 'pips-wind-ups'(page, level, lib) {
    const { createSession } = await lib('src/core/session.js');
    await tap(page, level.hand?.[0] ?? createSession(level).hint());
  },
  /** The line of the first light that the level does not give. */
  async 'pips-fireflies'(page, level) {
    const fly = level.flies.findIndex((one) => !one.given && !one.route);
    let spot = await at(page, { fly: Math.max(0, fly) });
    await page.mouse.move(spot.x, spot.y);
    await page.mouse.down();
    for (const point of level.plan[Math.max(0, fly)]) {
      spot = await onScreen(page, point, spot);
      await page.mouse.move(spot.x, spot.y, { steps: 8 });
    }
    await page.mouse.up();
  },
  async 'pips-starfish'(page, level) {
    const move = level.plan[0];
    if ('moon' in move) await page.evaluate(() => document.querySelector('[data-key="moon"]').click());
    else if ('pop' in move) await tap(page, { bubble: move.pop });
    else {
      await tap(page, { star: move.from });
      await tap(page, { hole: move.to });
    }
  },
  async 'pips-penguins'(page, level, lib) {
    const { createSession } = await lib('src/core/session.js');
    const { a, b } = level.plan[0];
    // A penguin first, then the other spot: a plan may name the empty one first.
    const spots = createSession(level).state.spots[a] === null ? [b, a] : [a, b];
    for (const spot of spots) await tap(page, { spot });
  },
  async 'pips-burrow'(page, level) {
    const { who, way, side } = level.plan[0];
    if (who !== undefined) await tap(page, { who });
    await tap(page, { way, side });
  },
};
