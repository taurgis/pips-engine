/**
 * @file A graphics chip that refuses a shader: Three.js then leaves out whatever uses it, without a word. Here it is
 * said: `paintfailed` on the canvas, once (a game shows it to a grown-up).
 */
/** @param {import('three').WebGLRenderer} renderer @param {EventTarget} canvas */
export function watchShaders(renderer: any, canvas: EventTarget): void;
