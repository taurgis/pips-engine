/** What the device can do, asked of a throwaway canvas. Nothing here says who owns it. */

/**
 * Whether a shadow map is smoothed: two texels, one lit and one dark, read half
 * way between them. Safari 15.0 to 15.3 gives one of the two (WebKit 232071).
 * @returns {boolean|null} null: could not be tried
 */
export function shadowFilter() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const gl = canvas.getContext('webgl2');
  if (!gl) return null;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, `#version 300 es
    void main() { gl_Position = vec4(0.0, 0.0, 0.0, 1.0); gl_PointSize = 1.0; }`));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    precision highp sampler2DShadow;
    uniform sampler2DShadow map;
    out vec4 colour;
    void main() { colour = vec4(texture(map, vec3(0.5, 0.5, 0.5))); }`));
  gl.linkProgram(program);
  let result = null;
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 2, 1, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, new Uint32Array([0, 0xffffffff]));
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    ]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.useProgram(program);
    gl.drawArrays(gl.POINTS, 0, 1);
    const pixel = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (gl.getError() === gl.NO_ERROR) result = pixel[0] > 40 && pixel[0] < 215;
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return result;
}

/** The graphics chip as the browser names it (Apple says no more than "Apple GPU"), and whether it compiles beside the page. */
export function chipFacts(gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    gpu: String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
    parallel: Boolean(gl.getExtension('KHR_parallel_shader_compile')),
  };
}
