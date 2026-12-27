/**
 * @file A graphics chip that refuses a shader: Three.js then leaves out whatever uses it, without a word. Here it is
 * said: `paintfailed` on the canvas, once (a game shows it to a grown-up).
 *
 * Safari now and then refuses a sound shader when it links it. So first each one gets one more try, with other text.
 */

/** @param {import('three').WebGLRenderer} renderer @param {EventTarget} canvas */
export function watchShaders(renderer, canvas) {
  let told = false;
  renderer.debug.onShaderError = (gl, program, ...shaders) => {
    if (linkAgain(gl, program, shaders)) {
      console.warn('A shader was refused once and linked on the second try.');
      return;
    }
    const why = [...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)].join(' ');
    console.error('A shader was refused:', why);
    if (told) return;
    told = true;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const chip = (info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || 'unknown chip';
    const detail = `${why.replace(/\s+/g, ' ').trim().slice(0, 160)} · ${chip}`;
    canvas.dispatchEvent(new CustomEvent('paintfailed', { detail }));
  };
}

/**
 * A comment at the end changes the text and nothing else, so that nothing remembered of the first try is used again.
 * Three.js reads the program's uniforms only after this, and so gets those of the second link.
 * @param {WebGL2RenderingContext} gl @param {WebGLProgram} program @param {WebGLShader[]} shaders
 */
function linkAgain(gl, program, shaders) {
  for (const shader of shaders) {
    gl.shaderSource(shader, `${gl.getShaderSource(shader)}\n// again\n`);
    gl.compileShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true;
}
