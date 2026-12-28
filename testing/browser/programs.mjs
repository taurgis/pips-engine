/**
 * No picture may wait for a new shader program while a child plays: making one holds up the screen, on
 * an old tablet for a visible moment. Counted is every program that the browser links for the board
 * after the level is on the screen and then draws with, up to and behind its end card. What is only
 * made ahead for the next level is not drawn with yet. The game fixes the quality in its save: a step
 * down, which a slow runner brings about by itself, takes the shadows away and needs other programs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * `programsTests(game, { levels, ids, device, enter, play })` makes one test for each id.
 *
 * `device(before)`: a fresh device on which the levels `before` are solved. `enter(page, id, before)`:
 * from the start screen into the level, until nothing moves. `play(page, level)`: solve it, until its
 * end card is there. `canvas`: the id of the board's canvas.
 */
export function programsTests(game, { levels, ids, device, enter, play, canvas = 'scene' }) {
  for (const id of ids) {
    test(`level ${id} makes no program while it is played`, { timeout: 240_000 }, async () => {
      const before = levels.filter((level) => level.id < id).map((level) => level.id);
      const { context, page, problems } = await device(before);
      await page.addInitScript((board) => {
        window.__links = 0;
        window.__waited = 0;
        window.__fresh = null;
        const gl = window.WebGL2RenderingContext.prototype;
        const { linkProgram, useProgram } = gl;
        gl.linkProgram = function counted(program) {
          if (this.canvas.id === board) {
            window.__links += 1;
            window.__fresh?.add(program);
          }
          return linkProgram.call(this, program);
        };
        gl.useProgram = function watched(program) {
          if (window.__fresh?.delete(program)) window.__waited += 1;
          return useProgram.call(this, program);
        };
      }, canvas);
      await page.reload();
      await game.ready(page);
      await enter(page, id, before);
      assert.ok(await page.evaluate(() => window.__links) > 0, 'the programs of the level were counted');
      await page.evaluate(() => { window.__fresh = new Set(); });
      await play(page, levels.find((level) => level.id === id));
      // What goes on behind the end card.
      await page.waitForTimeout(1500);
      assert.equal(await page.evaluate(() => window.__waited), 0, 'programs a picture waited for');
      assert.deepEqual(problems, []);
      await context.close();
    });
  }
}
