/**
 * @file A graphics chip that refuses a shader: Three.js then leaves out whatever uses it, without a word. Here it is
 * said: `paintfailed` on the canvas, once (a game shows it to a grown-up).
 *
 * Safari now and then refuses a sound shader when it links it. So first each one gets one more try, with other text.
 */
/** @param {import('three').WebGLRenderer} renderer @param {EventTarget} canvas */
export function watchShaders(renderer: any, canvas: EventTarget): void;
