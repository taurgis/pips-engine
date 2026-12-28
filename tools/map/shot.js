/**
 * Runs in the game's page (run.mjs): draws one thing of the map twice, on black
 * and on white, works out what is see-through from the difference, and gives it
 * back as a WebP. It takes nothing from outside itself.
 */
export async function shot({ scenes, name, kind, wide, quality, fade }) {
  const game = await import(scenes);
  const canvas = document.querySelector('canvas');
  const made = await (kind === 'pip' ? game.pip(canvas) : game[kind](name, canvas));
  const { renderer, scene, camera } = made;
  scene.background = null;
  renderer.shadowMap.needsUpdate = true;

  const flat = document.createElement('canvas');
  [flat.width, flat.height] = [canvas.width, canvas.height];
  const pen = flat.getContext('2d', { willReadFrequently: true });
  const behind = (colour) => {
    renderer.setClearColor(colour, 1);
    renderer.render(scene, camera);
    pen.drawImage(canvas, 0, 0);
    return pen.getImageData(0, 0, flat.width, flat.height);
  };
  const black = behind(0x000000);
  const white = behind(0xffffff);

  const { width, height } = black;
  const rows = [];
  const columns = [];
  for (let i = 0; i < black.data.length; i += 4) {
    let through = 0;
    for (let c = 0; c < 3; c += 1) through += (white.data[i + c] - black.data[i + c]) / 3;
    let alpha = Math.min(1, Math.max(0, 1 - through / 255));
    if (alpha < 0.06) alpha = 0;
    for (let c = 0; c < 3; c += 1) black.data[i + c] = alpha ? Math.min(255, black.data[i + c] / alpha) : 0;
    black.data[i + 3] = Math.round(alpha * 255);
    if (alpha > 0.5) {
      rows[Math.floor(i / 4 / width)] = true;
      columns[(i / 4) % width] = true;
    }
  }
  pen.putImageData(black, 0, 0);

  // A place keeps its width: only the empty sky above it goes. Pip and a loose thing are cut to their outline.
  const top = Math.max(0, rows.indexOf(true) - 1);
  const cut = kind !== 'place';
  const left = cut ? Math.max(0, columns.indexOf(true) - 1) : 0;
  const across = cut ? columns.length - left + 1 : width;
  const down = (cut ? rows.length + 1 : height) - top;

  const out = document.createElement('canvas');
  out.width = Math.min(wide, across);
  out.height = Math.round((down * out.width) / across);
  const to = out.getContext('2d', { willReadFrequently: true });
  to.imageSmoothingQuality = 'high';
  if (made.edge) edged(to, made.edge);
  else to.drawImage(flat, left, top, across, down, 0, 0, out.width, out.height);

  /** A line round the outline of a thing, `wide` px in the picture: its own shape, laid under it all round. */
  function edged(pen2, { colour, wide: line }) {
    const [w, h] = [out.width - line * 2, out.height - line * 2];
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      pen2.drawImage(flat, left, top, across, down, line + Math.cos(a) * line, line + Math.sin(a) * line, w, h);
    }
    pen2.globalCompositeOperation = 'source-in';
    pen2.fillStyle = colour;
    pen2.fillRect(0, 0, out.width, out.height);
    pen2.globalCompositeOperation = 'source-over';
    pen2.drawImage(flat, left, top, across, down, line, line, w, h);
  }

  let ground = '';
  if (!cut) {
    // The colour under the foot of the picture, into which it fades: the one most of its grass has.
    const band = Math.round(out.height * fade);
    const seen = to.getImageData(0, out.height - band * 2, out.width, band).data;
    const parts = [0, 1, 2].map((c) => {
      const values = [];
      for (let i = 0; i < seen.length; i += 4) if (seen[i + 3] > 250) values.push(seen[i + c]);
      return values.sort((a, b) => a - b)[values.length >> 1] ?? 0;
    });
    ground = `#${parts.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    if (made.foot !== false) {
      const foot = to.createLinearGradient(0, out.height - band, 0, out.height);
      foot.addColorStop(0, 'rgba(0, 0, 0, 0)');
      foot.addColorStop(1, 'rgba(0, 0, 0, 1)');
      to.globalCompositeOperation = 'destination-out';
      to.fillStyle = foot;
      to.fillRect(0, out.height - band, out.width, band);
    }
  }
  return { data: out.toDataURL('image/webp', quality), width: out.width, height: out.height, ground: made.ground ?? ground, sky: made.sky ?? ground, behind: made.behind ?? made.sky ?? ground };
}
