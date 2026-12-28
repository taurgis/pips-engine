/**
 * His eyes and mouth for this moment: what is painted, and the bones that hide and squash his eyes.
 * @param {Record<string, any>} bones of figure.js
 * @param {ReturnType<typeof createFacePaint>} paint
 * @param {import('./sheet.js').Sheet} sheet @param {import('./figure.js').Face} face
 */
export function applyFace(bones: Record<string, any>, paint: ReturnType<typeof createFacePaint>, sheet: import("./sheet.js").Sheet, face: import("./figure.js").Face): void;
/** One for each Pip: his own face. */
export function createFacePaint(): {
    material: any;
    uniforms: {
        uLid: {
            value: {
                x: number;
                y: number;
                z: number;
                w: number;
            };
        };
        uMouth: {
            value: {
                x: number;
                y: number;
                z: number;
                w: number;
            };
        };
    };
};
/** The sums of the shader, for the drawing test: `face-flat.js` does the same without one. */
export const FACE_GLSL: Readonly<{
    lid: "\nuniform vec4 uLid;\nfloat lidEdge( float x ) {\n\tfloat low = 0.688 - uLid.x * 0.075 - ( x + 0.012 ) * ( x + 0.012 ) * 13.0 - x * 0.45;\n\t// It takes its shape as it comes down: open, it is above the eye.\n\treturn mix( 0.70, low, min( 1.0, uLid.x * 2.5 ) );\n}\nfloat aside( vec3 p ) { return ( atan( abs( p.x ), p.z - 0.03 ) - 0.467 ) * 0.146; }";
    paint: "\n// uLid: how far the upper lids are down, shut, glad, worry\nuniform vec4 uMouth; // smile, open, brow, blush\nvarying vec3 vFace;\nvarying float vEye;\nfloat soft( float d ) { float w = max( fwidth( d ), 1e-5 ); return clamp( 0.5 - d / w, 0.0, 1.0 ); }\nfloat oval( vec2 p, vec2 r ) { float k = length( p / r ); return ( k - 1.0 ) * min( r.x, r.y ); }\nvec3 paintFace( vec3 base ) {\n\tvec3 ink = vec3( 0.0194, 0.0368, 0.0497 );\n\tvec3 dark = vec3( 0.539, 0.102, 0.0091 );\n\tvec3 p = vFace;\n\tfloat s = p.x < 0.0 ? -1.0 : 1.0;\n\tfloat ax = abs( p.x );\n\t// Along the round of his head, not straight through it: an eye is as wide from the front as from aside.\n\tvec2 e = vec2( aside( p ), p.y - 0.625 );\n\t// His open eyes are shapes, not paint. Under a lid that is down, they end at its edge (the vertex\n\t// shader): what lies on the edge is the lid itself, and just under it runs its dark rim.\n\tif ( vEye > 0.5 ) {\n\t\tfloat edge = lidEdge( e.x );\n\t\tif ( uLid.x > 0.0 && p.y > edge - 0.006 ) return p.y > edge - 0.0008 ? vec3( 0.80, 0.19, 0.02 ) : ink;\n\t\treturn base;\n\t}\n\t// his nose and the inside of his mouth are what they are\n\tif ( ( base.r < 0.2 && base.g < 0.05 ) || base.b > 0.97 ) return base;\n\tvec3 col = base;\n\tif ( p.z > 0.06 && p.y > 0.5 ) {\n\t\t// blush, soft, on the cheek\n\t\tfloat bl = length( vec2( ( ax - 0.128 ) / 0.036, ( p.y - 0.567 ) / 0.024 ) );\n\t\tcol = mix( col, vec3( 1.0, 0.36, 0.27 ), ( 1.0 - smoothstep( 0.45, 1.0, bl ) ) * uMouth.w );\n\t\tfloat shut = uLid.y;\n\t\tfloat joy = uLid.z;\n\t\tvec2 r = vec2( 0.0455, 0.056 );\n\t\tfloat k = clamp( e.x / r.x, -1.3, 1.3 );\n\t\t// upper lid: comes down to a soft curve; lower lid: joy pushes it up into an arch\n\t\tfloat top = mix( r.y * 1.05, -r.y * 0.30, shut ) - mix( 0.0, 0.016, shut ) * ( 1.0 - k * k );\n\t\ttop -= ( 1.0 - shut ) * uLid.w * 0.020 * ( k * 0.7 + 0.45 );\n\t\tfloat low = mix( -r.y * 1.25, r.y * 0.22, joy ) + ( 0.010 + 0.016 * joy ) * ( 1.0 - k * k );\n\t\t// shut or glad: one curved stroke that tapers to its ends\n\t\tfloat width = 0.0066 * sqrt( max( 0.0, 1.0 - k * k * 0.82 ) );\n\t\tfloat edge = joy > shut ? low : top;\n\t\tfloat much = max( shut, joy );\n\t\tfloat stroke = max( abs( e.y - edge ) - width, abs( e.x ) - r.x * 1.12 );\n\t\tcol = mix( col, ink, soft( stroke ) * much );\n\t\t// brow\n\t\tfloat tilt = uLid.w * 0.55 - 0.12;\n\t\t// (it keeps its own place, apart from the eyes)\n\t\tvec2 b = vec2( ( atan( ax, p.z - 0.03 ) - 0.545 ) * 0.146 + 0.002, p.y - 0.717 - uMouth.z * 0.016 );\n\t\tb = vec2( b.x, b.y + b.x * tilt + b.x * b.x * 7.0 );\n\t\tcol = mix( col, dark, soft( oval( b, vec2( 0.021, 0.0068 ) ) ) * 0.9 );\n\t}\n\t// mouth, on the muzzle: under his nose down, then along both sides and up\n\tif ( p.z > 0.15 ) {\n\t\tfloat smile = uMouth.x;\n\t\tfloat back = clamp( ( 0.302 - p.z ) / 0.115, 0.0, 1.3 );\n\t\tfloat line = 0.5455 - 0.006 * sin( min( back, 1.0 ) * 3.1416 ) + smile * 0.022 * back * back;\n\t\tfloat end = p.z - ( 0.302 - 0.115 * ( 0.72 + 0.28 * abs( smile ) ) );\n\t\tfloat open = uMouth.y;\n\t\tfloat drop = open * 0.034 * ( 1.0 - pow( min( back / 0.92, 1.0 ), 2.5 ) );\n\t\tfloat hole = max( max( p.y - line, line - drop - p.y ), -end );\n\t\tcol = mix( col, vec3( 0.19, 0.022, 0.025 ), soft( hole ) * step( 0.03, open ) );\n\t\tcol = mix( col, vec3( 1.0, 0.27, 0.24 ), soft( max( hole, p.y - line + drop * 0.55 ) ) * step( 0.2, open ) );\n\t\tfloat w = 0.0034 * ( 1.0 - 0.35 * back );\n\t\tfloat along = max( abs( p.y - line ) - w, -end );\n\t\tfloat under = max( ax - 0.0032, max( p.y - 0.562, line - p.y ) );\n\t\tif ( p.z > 0.27 ) along = min( along, under );\n\t\tif ( open > 0.03 ) along = min( along, max( abs( p.y - line + drop ) - w * 0.8, -end ) );\n\t\tcol = mix( col, ink, soft( along ) );\n\t}\n\treturn col;\n}";
}>;
