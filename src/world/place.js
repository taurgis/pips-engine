/**
 * @file What a game's kit of places does, whatever its places are: making one in
 * small steps, setting its light, and giving back what it took.
 */

/**
 * The scenery of each quality as a list of steps, done ahead one at a time or
 * all at once when it is needed. `start(preset)` gives a job: `todo`, the steps,
 * and whatever they make.
 *
 * @template {{ todo: (() => unknown)[] }} Job
 * @param {(preset: any) => Job} start
 */
export function inSteps(start) {
  /** @type {Map<string, Job>} */
  const jobs = new Map();
  /** @returns {Job} */
  const jobFor = (preset) => {
    let job = jobs.get(preset);
    if (!job) jobs.set(preset, job = start(preset));
    return job;
  };
  return {
    /** @yields {() => unknown} the next step @returns {Generator<() => unknown, void, unknown>} */
    *steps(preset) {
      const job = jobFor(preset);
      for (let left = job.todo.length; left > 0; left -= 1) yield () => job.todo.shift()?.();
    },
    /** Does what is left and hands the job over: the next time starts anew. @returns {Job} */
    finish(preset) {
      const job = jobFor(preset);
      while (job.todo.length) job.todo.shift()();
      jobs.delete(preset);
      return job;
    },
  };
}

/**
 * Frees the graphics memory of `object` and takes it off its parent: its shapes,
 * its instances, what a mesh says to free itself (`userData.free`) and the
 * materials that are its own, with their pictures.
 *
 * @param {any} object nothing happens without one
 * @param {{ has(material: any): boolean }} [shared] the materials that stay, as
 *   they serve more than this object. Without it no material is freed.
 */
export function freeScenery(object, shared) {
  if (!object) return;
  const geometries = new Set();
  const materials = new Set();
  object.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry);
    if (shared && node.material && !shared.has(node.material)) materials.add(node.material);
    node.userData.free?.();
    // The places of an instanced mesh have a buffer of their own.
    if (node.isInstancedMesh) node.dispose();
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) {
    material.map?.dispose();
    material.dispose();
  }
  object.removeFromParent();
}

/**
 * Gives the lights of a scene (`look/lights.js` made them) those of a place.
 *
 * @param {any} scene
 * @param {{ from: number[], sun: any, sky: any, ground: any }} light where the
 *   sun stands, its colour, and the colours of the sky from above and below
 */
export function lightScene(scene, { from, sun, sky, ground }) {
  const lamp = scene.children.find((child) => child.isDirectionalLight && child.userData.sky);
  if (!lamp) return;
  lamp.color.set(sun);
  lamp.position.set(from[0], from[1], from[2]);
  lamp.userData.sky.color.set(sky);
  lamp.userData.sky.groundColor.set(ground);
}
