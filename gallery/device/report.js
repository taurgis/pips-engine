/** From the measured times to the text a parent sends back. No DOM and no Three.js, so tests can call it. */
import { NAMES, TEXT } from './messages.js';

/** The middle of the values, and the value that only the slowest 5% are above. */
export function stats(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const last = sorted.length - 1;
  const median = (sorted[Math.floor(last / 2)] + sorted[Math.ceil(last / 2)]) / 2;
  return { median, slow: sorted[Math.ceil(last * 0.95)] };
}

const ms = (value) => (value < 9.95 ? value.toFixed(1) : String(Math.round(value)));
const both = (s) => `${ms(s.median)}/${ms(s.slow)}`;

/** `+12%` or `-8%`: how much more `value` is than `base`. @internal */
export function percent(value, base) {
  const change = Math.round((value / base - 1) * 100);
  return `${change > 0 ? '+' : ''}${change}%`;
}

/** The name of the device and its system, from what the browser tells. No more than that. */
export function deviceName(userAgent, touchPoints) {
  const version = (pattern) => pattern.exec(userAgent)?.[1]?.replace(/_/g, '.');
  const safari = version(/Version\/([\d.]+)/);
  const chrome = version(/(?:Chrome|CriOS)\/(\d+)/);
  const firefox = version(/(?:Firefox|FxiOS)\/(\d+)/);
  let browser = String(TEXT.unknown);
  if (firefox) browser = `Firefox ${firefox}`;
  else if (chrome) browser = `Chrome ${chrome}`;
  else if (safari) browser = `Safari ${safari}`;
  const system = version(/(?:iPhone OS|CPU OS) (\d+[_.]\d+)/);
  if (/iPhone|iPod/.test(userAgent)) return `iPhone · iOS ${system ?? '?'} · ${browser}`;
  if (/iPad/.test(userAgent)) return `iPad · iOS ${system ?? '?'} · ${browser}`;
  // iPadOS 13 and later calls itself a Mac.
  if (/Macintosh/.test(userAgent) && touchPoints > 1) return `iPad · ${browser}`;
  if (/Android/.test(userAgent)) return `Android ${/Mobile/.test(userAgent) ? 'telefoon' : 'tablet'} · ${browser}`;
  return `computer · ${browser}`;
}

/** The ids whose line also says how much they differ from another. */
const AGAINST = {
  shadow4: 'busy', shadow1: 'busy', shadow0: 'busy', sharp89: 'busy', sharp79: 'busy', sharp63: 'busy',
  high: 'busy', low: 'busy', mediump: 'busy', mirror: 'water',
  held: 'busy', dense: 'busy', pieces: 'busy', pips: 'busy', near: 'busy', face: 'near', paper: 'busy', veil: 'busy', four: 'busy', kept: 'busy',
};

/** One line per measurement, and how much slower the second round was. */
function costLines(cost, drift) {
  /** @type {string[]} */
  const lines = [TEXT.cost];
  for (const [id, values] of Object.entries(cost)) {
    const s = stats(values);
    const base = stats(cost[AGAINST[id]] ?? []);
    const change = s && base ? ` ${percent(s.median, base.median)}` : '';
    lines.push(` ${NAMES[id]} ${s ? both(s) + change : TEXT.missing}`);
  }
  if (drift !== null) lines.push(TEXT.drift(percent(drift, 1)));
  return lines;
}

/** Which device it was, and what it draws. */
function headLines(head, { version, date, device, gpu, screen, drawn, hz }) {
  const [width, height, ratio] = screen;
  return [
    `${head} · ${version} · ${date}`, device, gpu,
    TEXT.screen(width, height, Math.round(ratio * 100) / 100), TEXT.drawn(drawn[0], drawn[1], hz),
  ];
}

/**
 * The result of the second test (second.js).
 * @param {{ version: string, date: string, device: string, gpu: string, screen: number[], drawn: number[], hz: number,
 *           work: { median: number, slow: number }, piles: number[][], again: number, turn: number, drift: number|null,
 *           cost: Record<string, number[]> }} result
 *   `work`: our own share of a picture. `piles`: so many pictures in one go, and the mean time they take. `again`: one
 *   picture, measured after the others. `turn`: the
 *   first picture after another sharpness, above a common one.
 */
export function reportSecond(result) {
  return [
    ...headLines(TEXT.second, result),
    TEXT.work(ms(result.work.median), ms(result.work.slow), ms(Math.max(0, result.turn))),
    TEXT.piles,
    ` ${result.piles.map(([pile, time]) => `${pile}x ${Math.round(time)}`).join(' · ')}`,
    TEXT.again(Math.round(result.again)),
    ...costLines(result.cost, result.drift),
  ].join('\n');
}

/**
 * @param {{ version: string, date: string, device: string, gpu: string, screen: number[],
 *           drawn: number[], hz: number, filter: boolean|null, parallel: boolean,
 *           first: number, shader: number, drift: number|null,
 *           real: Record<string, number[]>, cost: Record<string, number[]> }} result
 *   `real` holds the time from picture to picture, `cost` the time one picture takes.
 * @returns {string}
 */
export function reportText(result) {
  const yesNo = (value) => (value === null ? TEXT.unknown : value ? TEXT.yes : TEXT.no);
  const lines = [
    ...headLines(TEXT.head, result),
    TEXT.facts(yesNo(result.filter), yesNo(result.parallel)),
    TEXT.compile(Math.round(result.first), Math.round(result.shader)),
    TEXT.real,
  ];
  for (const [id, values] of Object.entries(result.real)) {
    const s = stats(values);
    lines.push(` ${NAMES[id]} ${s ? both(s) : TEXT.missing}`);
  }
  lines.push(...costLines(result.cost, result.drift));
  return lines.join('\n');
}
