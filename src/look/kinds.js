/**
 * @file One material may hang on plain, instanced and skinned meshes. Three.js then
 * works out anew which program it needs every time another kind of mesh is drawn,
 * several times a picture. Here each kind gets a twin of the material, only for
 * the draw: a mesh keeps the material it was given, and what is drawn before what
 * stays the same, so no pixel changes.
 */

/** @typedef {import('three').Material & { uniformsNeedUpdate?: boolean }} Material */

/** @type {WeakMap<Material, Record<string, Material>>} */
const twins = new WeakMap();
/** The ids Three.js gives out count up from 0; a twin's go down, so that none is ever twice. */
let lastId = 0;

/** @param {any} object */
function kindOf(object) {
  if (object.isSkinnedMesh) return 'skinned';
  if (object.isInstancedMesh) return object.instanceColor ? 'coloured' : 'instanced';
  if (object.isBatchedMesh) return 'batched';
  return '';
}

/**
 * The material that a draw of `object` with `material` uses. A plain mesh draws with
 * the material itself; the others with a twin that reads everything from it, so a
 * later change to the material reaches its twins.
 *
 * @param {Material} material
 * @param {object} object
 * @returns {Material}
 */
export function forKind(material, object) {
  const kind = kindOf(object);
  if (!kind) return material;
  let made = twins.get(material);
  if (!made) {
    const own = {};
    made = own;
    twins.set(material, made);
    // Freeing the material frees what the renderer made for its twins too.
    material.addEventListener('dispose', () => Object.values(own).forEach((twin) => twin.dispose()));
  }
  let twin = made[kind];
  if (!twin) {
    lastId -= 1;
    twin = Object.create(material, {
      id: { value: lastId },
      // Its own listeners, or the renderer would hear of a freed twin only through the material.
      _listeners: { value: undefined, writable: true },
      // The renderer writes this one, so it has to reach the material.
      uniformsNeedUpdate: {
        get: () => material.uniformsNeedUpdate,
        set: (value) => { material.uniformsNeedUpdate = value; },
      },
    });
    made[kind] = twin;
  }
  return twin;
}

/**
 * Makes a renderer draw every kind of mesh with its own twin, in its pictures and
 * in its shadow map.
 *
 * @param {any} renderer
 */
export function splitByKind(renderer) {
  const draw = renderer.renderBufferDirect;
  if (typeof draw !== 'function') return;
  renderer.renderBufferDirect = (camera, scene, geometry, material, object, group) => {
    draw.call(renderer, camera, scene, geometry, forKind(material, object), object, group);
  };
}
