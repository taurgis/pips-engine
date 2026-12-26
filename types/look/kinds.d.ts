/**
 * The material that a draw of `object` with `material` uses. A plain mesh draws with
 * the material itself; the others with a twin that reads everything from it, so a
 * later change to the material reaches its twins.
 *
 * @param {Material} material
 * @param {object} object
 * @returns {Material}
 */
export function forKind(material: Material, object: object): Material;
/**
 * Makes a renderer draw every kind of mesh with its own twin, in its pictures and
 * in its shadow map.
 *
 * @param {any} renderer
 */
export function splitByKind(renderer: any): void;
export type Material = any & {
    uniformsNeedUpdate?: boolean;
};
