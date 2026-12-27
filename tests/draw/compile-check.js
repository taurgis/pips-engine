/**
 * `engine.compile()` in a real browser: every material and kind of mesh of
 * specimens.js hangs hidden in a board, is compiled and then shown. No program
 * may be made at that first picture. Shadows are left out: the programs of the
 * shadow map are made at a draw (`engine.warm`).
 */
import { createEngine } from '../../src/look/Engine.js';
import { cells } from './specimens.js';

/** @returns {Promise<{ programs: number, late: number }>} programs after compiling, and those the picture still made */
export async function compileCheck() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:160px;height:160px';
  document.body.append(canvas);
  const engine = createEngine(canvas, { quality: 'balanced' });
  const parts = cells().flatMap((cell) => cell.build());
  for (const part of parts) {
    part.visible = false;
    engine.scene.add(part);
  }
  await engine.compile();
  const programs = engine.renderer.info.programs.length;
  for (const part of parts) {
    part.traverse((mesh) => {
      mesh.visible = true;
      mesh.frustumCulled = false;
      mesh.castShadow = false;
    });
  }
  engine.render();
  const late = engine.renderer.info.programs.length - programs;
  engine.close();
  canvas.remove();
  return { programs, late };
}
