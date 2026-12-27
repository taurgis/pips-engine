/**
 * @file The two movements of the camera at a win (GF1, docs/game-feel.md): a lean
 * in while the party is on, and a glide, in place of a jump, to where the card
 * needs the board to be. The game's own fit decides where that is; this only goes
 * there. A game leaves both out in calm motion.
 */
/** Seconds of the lean and of the glide. */
export const LEAN_S = 0.5;
export const GLIDE_S = 0.45;

/** @param {number} k */
const ease = (k) => k * k * (3 - 2 * k);

/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {() => { width: number, height: number }} size of the picture; a change of
 *   it ends both movements, as the game fits the board anew then
 */
export function createCameraMoves(camera, size) {
  /** @type {{ from: number, to: number, t: number, seconds: number } | null} */
  let lean = null;
  /** @type {{ a: View, b: View, t: number, seconds: number, shape: string } | null} */
  let glide = null;
  const shape = () => `${size().width}x${size().height}`;

  /**
   * @typedef {{ position: import('three').Vector3, quaternion: import('three').Quaternion,
   *           x: number, y: number, zoom: number }} View
   */
  /** @returns {View} */
  const look = () => ({
    position: camera.position.clone(),
    quaternion: camera.quaternion.clone(),
    x: camera.view?.enabled ? camera.view.offsetX : 0,
    y: camera.view?.enabled ? camera.view.offsetY : 0,
    zoom: camera.zoom,
  });

  /** @param {number} zoom */
  function zoomTo(zoom) {
    if (camera.zoom === zoom) return;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }

  /** @param {View} a @param {View} b @param {number} k */
  function between(a, b, k) {
    const { width, height } = size();
    camera.position.lerpVectors(a.position, b.position, k);
    camera.quaternion.slerpQuaternions(a.quaternion, b.quaternion, k);
    camera.updateMatrixWorld(true);
    camera.zoom = a.zoom + (b.zoom - a.zoom) * k;
    // This also updates the projection.
    camera.setViewOffset(width, height, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, width, height);
  }

  function stop() {
    lean = null;
    glide = null;
    zoomTo(1);
  }

  return {
    get moving() { return lean !== null || glide !== null; },
    /** @param {number} to how much nearer, such as 1.06 */
    lean(to, seconds = LEAN_S) {
      glide = null;
      lean = { from: camera.zoom, to, t: 0, seconds };
    },
    /**
     * Goes over to where `change` puts the camera at once, and out of a lean on the way.
     * @param {() => void} change
     */
    glide(change, seconds = GLIDE_S) {
      const a = look();
      lean = null;
      zoomTo(1);
      change();
      const b = look();
      glide = { a, b, t: 0, seconds, shape: shape() };
      between(a, b, 0);
    },
    /** Where the game puts the camera holds from now on. */
    stop,
    /** @param {number} dt seconds */
    update(dt) {
      if (glide) {
        if (glide.shape !== shape()) {
          stop();
          return;
        }
        glide.t = Math.min(1, glide.t + dt / glide.seconds);
        between(glide.a, glide.b, ease(glide.t));
        if (glide.t >= 1) glide = null;
      }
      if (lean) {
        lean.t = Math.min(1, lean.t + dt / lean.seconds);
        zoomTo(lean.from + (lean.to - lean.from) * (1 - (1 - lean.t) ** 3));
        if (lean.t >= 1) lean = null;
      }
    },
  };
}
