/** The buttons over a board (ui/board-buttons), on a board of three drawn balls. Press Tab. */
import { createBoardButtons } from '../src/ui/board-buttons/board-buttons.js';
import '../src/ui/board-buttons/board-buttons.css';

const BALLS = [{ id: 'red', fill: '#e0604f' }, { id: 'yellow', fill: '#f2bd3d' }, { id: 'blue', fill: '#4f8fc0' }];

export function boardDemo() {
  const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
  const canvas = /** @type {HTMLCanvasElement} */ (byId('board'));
  const ring = byId('ring');
  const taps = new Map(BALLS.map((ball) => [ball.id, 0]));
  /** Where each ball is, in CSS px of the window. */
  const places = () => {
    const box = canvas.getBoundingClientRect();
    return BALLS.map((ball, i) => ({ ...ball, x: box.left + (box.width * (i + 0.5)) / BALLS.length, y: box.top + box.height / 2 }));
  };

  function draw() {
    const box = canvas.getBoundingClientRect();
    canvas.width = box.width;
    canvas.height = box.height;
    const paint = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    for (const ball of places()) {
      paint.fillStyle = ball.fill;
      paint.beginPath();
      paint.arc(ball.x - box.left, ball.y - box.top, 28, 0, Math.PI * 2);
      paint.fill();
      paint.fillStyle = '#173f45';
      paint.textAlign = 'center';
      paint.fillText(String(taps.get(ball.id)), ball.x - box.left, ball.y - box.top + 4);
    }
  }

  function tap(id) {
    taps.set(id, /** @type {number} */ (taps.get(id)) + 1);
    draw();
  }
  canvas.addEventListener('pointerup', (event) => {
    const near = places().find((ball) => Math.hypot(ball.x - event.clientX, ball.y - event.clientY) < 32);
    if (near) tap(near.id);
  });

  const buttons = createBoardButtons({
    root: byId('board-root'),
    surface: canvas,
    label: () => 'Board',
    press: tap,
    say: (id) => `${id}: ${taps.get(id)}`,
    ring(stop) {
      ring.hidden = !stop;
      if (!stop) return;
      ring.style.left = `${stop.x}px`;
      ring.style.top = `${stop.y}px`;
    },
  });
  const update = () => buttons.update(places().map((ball) => ({ id: ball.id, x: ball.x, y: ball.y, size: 64, name: `${ball.id} ball, tapped ${taps.get(ball.id)} times` })));
  draw();
  window.addEventListener('resize', draw);
  const frame = () => {
    update();
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}
