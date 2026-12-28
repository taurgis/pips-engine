/**
 * @file Work done ahead, one small step at a time: the shader programs that will
 * draw a level, so that no tap has to wait for them.
 */

/**
 * Makes the shader programs of everything under an object, one material a step.
 *
 * @param {{ renderer?: any, camera: any, scene: any }} engine
 * @param {{ safely(name: string, run: () => void): unknown }} guard of `guard.js`
 * @returns {(object: any) => (() => void)[]}
 */
export function compiler(engine, { safely }) {
  return (object) => {
    const renderer = engine.renderer;
    if (!renderer?.compile) return [];
    const meshes = new Map();
    object.traverse((node) => {
      if (node.material && !meshes.has(node.material)) meshes.set(node.material, node);
    });
    return [...meshes.values()].map((mesh) => () => void safely('compile', () => {
      // Ask for its uniforms too: that waits for the program to be linked, here and not in a frame.
      for (const material of renderer.compile(mesh, engine.camera, engine.scene)) {
        renderer.properties.get(material).currentProgram?.getUniforms();
      }
    }));
  };
}

/**
 * `count` steps that between them do what `make` lists, one thing each. `make`
 * is asked at the first step, when what it reads is there, and again at the next
 * as long as it gives no list.
 *
 * @param {number} count
 * @param {() => (() => void)[] | null | undefined} make
 * @yields {() => void} the next step
 * @returns {Generator<() => void, void, unknown>}
 */
export function* oneAStep(count, make) {
  /** @type {(() => void)[] | null | undefined} */
  let left = null;
  for (let i = 0; i < count; i += 1) {
    yield () => {
      left ??= make();
      left?.shift()?.();
    };
  }
}
