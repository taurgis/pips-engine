/**
 * His face is painted twice: by the material (`fox/face-paint.js`) and, for a tool without shaders, point by point
 * (`fox/face-flat.js`). Both paint the same patch of his head here, for several faces, and every pixel has to agree.
 */
import { Mesh, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { paintFace } from '../../src/fox/face-flat.js';
import { FACE_GLSL } from '../../src/fox/face-paint.js';

const SIZE = 128;
/** The patch: across his head, and from his chin to over his brows. */
const [LEFT, RIGHT, LOW, HIGH] = [-0.18, 0.18, 0.49, 0.75];
const ORANGE = [0.87, 0.22, 0.025];
/** uLid (lids down, shut, glad, worry), uMouth (smile, open, brow, blush), and whether it is an eye. */
const FACES = [
  [[0, 0, 0, 0], [0.5, 0, 0, 0.75], 0],
  [[1, 1, 0, 0], [0.5, 0, 0, 0.75], 0],
  [[0, 0, 1, 0], [1, 0.6, 0.5, 0.95], 0],
  [[0.5, 0, 0, 1], [-0.4, 0, -0.5, 0.7], 0],
  [[0, 0, 0, 0], [0.8, 1, 0, 0.75], 0],
  [[0.5, 0, 0, 0], [0.5, 0, 0, 0.75], 1],
];

/** The front of the ball of his head and the muzzle before it, roughly: any place will do, both get the same. */
const front = /* glsl */`
float frontOf( float x, float y ) {
	float k = x * x / 0.030625 + ( y - 0.6 ) * ( y - 0.6 ) / 0.021904;
	float ball = 0.03 + 0.155 * sqrt( max( 0.0, 1.0 - k ) );
	return abs( x ) < 0.06 && y < 0.58 ? max( ball, 0.31 - 3.0 * x * x ) : ball;
}`;
const frontOf = (x, y) => {
  const k = (x * x) / 0.030625 + ((y - 0.6) * (y - 0.6)) / 0.021904;
  const ball = 0.03 + 0.155 * Math.sqrt(Math.max(0, 1 - k));
  return Math.abs(x) < 0.06 && y < 0.58 ? Math.max(ball, 0.31 - 3 * x * x) : ball;
};

function material() {
  // Hard edges, as `paintFace` draws them without a width; the point comes from the pixel.
  const paint = FACE_GLSL.paint
    .replace('varying vec3 vFace;', 'vec3 vFace;')
    .replace('varying float vEye;', 'uniform float vEye;')
    .replace('max( fwidth( d ), 1e-5 )', '1e-5');
  const n = (v) => v.toFixed(6);
  return new ShaderMaterial({
    uniforms: { uLid: { value: new Vector4() }, uMouth: { value: new Vector4() }, vEye: { value: 0 }, uBase: { value: new Vector3(...ORANGE) } },
    vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: `${FACE_GLSL.lid}\n${paint}\n${front}
uniform vec3 uBase;
void main() {
	float x = ${n(LEFT)} + gl_FragCoord.x / ${n(SIZE)} * ${n(RIGHT - LEFT)};
	float y = ${n(LOW)} + gl_FragCoord.y / ${n(SIZE)} * ${n(HIGH - LOW)};
	vFace = vec3( x, y, frontOf( x, y ) );
	gl_FragColor = vec4( paintFace( uBase ), 1.0 );
}`,
    toneMapped: false,
  });
}

/** @param {import('three').WebGLRenderer} renderer @returns {number} the pixels, of all faces, that do not agree */
export function faceTwin(renderer) {
  const shader = material();
  const plane = new Mesh(new PlaneGeometry(2, 2), shader);
  plane.frustumCulled = false;
  const camera = new OrthographicCamera();
  const target = new WebGLRenderTarget(SIZE, SIZE);
  const pixels = new Uint8Array(SIZE * SIZE * 4);
  const before = renderer.getRenderTarget();
  let wrong = 0;
  for (const [lid, mouth, eye] of FACES) {
    shader.uniforms.uLid.value.set(...lid);
    shader.uniforms.uMouth.value.set(...mouth);
    shader.uniforms.vEye.value = eye;
    renderer.setRenderTarget(target);
    renderer.render(plane, camera);
    renderer.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, pixels);
    const uLid = shader.uniforms.uLid.value;
    const uMouth = shader.uniforms.uMouth.value;
    for (let j = 0; j < SIZE; j++) {
      for (let i = 0; i < SIZE; i++) {
        const x = LEFT + ((i + 0.5) / SIZE) * (RIGHT - LEFT);
        const y = LOW + ((j + 0.5) / SIZE) * (HIGH - LOW);
        const colour = paintFace([x, y, frontOf(x, y)], ORANGE, eye > 0, uLid, uMouth);
        const o = (j * SIZE + i) * 4;
        if (colour.some((v, k) => Math.abs(Math.round(v * 255) - pixels[o + k]) > 3)) wrong += 1;
      }
    }
  }
  renderer.setRenderTarget(before);
  target.dispose();
  shader.dispose();
  plane.geometry.dispose();
  return wrong;
}
