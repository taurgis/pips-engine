/**
 * @file How it is going: what a grown-up sees of the playing. First one screen of tiles, to see in
 * one look; a tap on a tile opens its details. The game says what (`progress()`); the days come from the save.
 *
 * No score, no percentage, no comparison and no time per sum or level: docs/research/parents.md.
 */

import { getLocale, registerMessages, t } from '../../i18n/index.js';
import { LOG_DAYS, playedDays } from '../../platform/play-log.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { button, help, subheading } from './parts.js';
import messages from './progress-messages.js';

registerMessages('parents', messages);

/**
 * A road is drawn as small blocks. A row is a name with something at its end.
 * @typedef {('done'|'busy'|'open')[]} Road
 * @typedef {{ title?: string, rows?: { text: string, mark?: string, end?: string, tick?: boolean }[],
 *             chips?: string[], help?: string }} Detail
 *
 * `figure` is large: a number, or nothing. `text` is one to three words. `details` is what a tap
 * opens, with `title` above it (else `text`).
 * @typedef {{ id: string, drawing: import('../base/icons.js').IconName, figure?: string, text: string, title?: string,
 *             road?: Road, details: Detail[] }} Tile
 *
 * What a game says, every text already in the language of now.
 * @typedef {{ tiles: Tile[], ask?: { text: string, more: string } }} Progress
 */

const HOUR = 60;
const WEEK = 7;

/** @param {string} name @param {'short'|'long'} [unitDisplay] */
const unit = (name, unitDisplay = 'short') =>
  new Intl.NumberFormat(getLocale(), { style: 'unit', unit: name, unitDisplay });

/** "52 min", its number large and its unit small. @param {number} value @param {string} name @param {'short'|'long'} [display] */
const amount = (value, name, display) => el('span', { class: 'progress-amount' },
  unit(name, display).formatToParts(value).map(({ type, value: text }) => (type === 'integer' ? el('b', { text }) : text)));

const duration = (minutes) => {
  const hours = Math.floor(minutes / HOUR);
  const rest = minutes % HOUR;
  return [...(hours ? [amount(hours, 'hour')] : []), ...(rest || !hours ? [amount(rest, 'minute')] : [])];
};

const total = (days) => ({
  on: days.filter(({ minutes }) => minutes > 0).length,
  minutes: days.reduce((sum, { minutes }) => sum + minutes, 0),
});

const dayName = (day, weekday) => new Intl.DateTimeFormat(getLocale(), { weekday }).format(new Date(`${day}T12:00:00`));

/** The names under the bars: short, or one letter where short is a whole word, as in Arabic. */
function dayNames(days) {
  const short = days.map(({ day }) => dayName(day, 'short'));
  return short.some((name) => name.length > 4) ? days.map(({ day }) => dayName(day, 'narrow')) : short;
}

/** One bar a day with its name; `large` has the minutes too. */
function bars(days, large) {
  const names = dayNames(days);
  const most = Math.max(20, ...days.map(({ minutes }) => minutes));
  return el('ol', { class: `progress-week${large ? ' is-large' : ''}`, 'aria-hidden': String(!large) }, days.map(({ day, minutes }, i) => {
    const bar = el('span', { class: 'progress-bar' });
    bar.style.height = `${Math.round((minutes / most) * 100)}%`;
    return el('li', { 'aria-label': `${dayName(day, 'long')}: ${unit('minute', 'long').format(minutes)}` }, [
      el('span', { class: 'progress-room', 'aria-hidden': 'true' }, [
        ...(large && minutes ? [el('span', { class: 'progress-minutes', text: String(minutes) })] : []),
        ...(minutes ? [bar] : []),
      ]),
      el('span', { class: 'progress-day', 'aria-hidden': 'true', text: names[i] }),
    ]);
  }));
}

const road = (parts) => el('span', { class: 'progress-road', 'aria-hidden': 'true' }, parts.map((state) => el('span', { class: `is-${state}` })));

const arrow = () => icon('chevronNext', 'settings');

const tile = (screen, { id, drawing, figure, text, road: parts }, wide) => button({
  key: `progress-${id}`,
  className: `progress-tile is-${id}${wide ? ' is-wide' : ''}`,
  onClick: () => screen.openDetail(id),
  children: [
    el('span', { class: 'progress-top' }, [icon(drawing, 'settings'), ...(figure ? [el('b', { class: 'progress-figure', text: figure })] : []), arrow()]),
    el('span', { class: 'progress-word', dir: 'auto', text }),
    ...(parts ? [road(parts)] : []),
  ],
});

function weekTile(screen, days) {
  const { on, minutes } = total(days);
  return button({
    key: 'progress-week',
    className: 'progress-tile is-week is-wide',
    onClick: () => screen.openDetail('week'),
    children: [
      el('span', { class: 'progress-top' }, [
        el('span', { class: 'progress-word', text: t('parents.week') }),
        ...(on ? [el('span', { class: 'progress-sum' }, duration(minutes))] : []),
        arrow(),
      ]),
      on ? bars(days, false) : el('span', { class: 'progress-none', text: t('parents.noDays') }),
    ],
  });
}

const askTile = (screen, ask) => button({
  key: 'progress-ask',
  className: 'progress-tile is-ask is-wide',
  onClick: () => screen.openDetail('ask'),
  children: [
    icon('read', 'settings'),
    el('span', { class: 'progress-say' }, [el('small', { text: t('parents.ask') }), el('span', { dir: 'auto', text: ask.text })]),
    arrow(),
  ],
});

const privately = (key) => el('p', { class: 'progress-private' }, [icon('lock', 'settings'), el('span', { text: t(key) })]);

/** @param {any} screen */
const daysOf = (screen) => playedDays(screen.save(), LOG_DAYS, new Date(), screen.counts);

/** The tiles, all on one screen of a phone. @param {any} screen */
export function progressPart(screen) {
  const { tiles, ask } = screen.progress();
  return [
    el('div', { class: 'progress-tiles' }, [
      weekTile(screen, daysOf(screen).slice(-WEEK)),
      // Two in a row; the last of an odd number takes the whole row.
      ...tiles.map((one, i) => tile(screen, one, tiles.length % 2 === 1 && i === tiles.length - 1)),
      ...(ask ? [askTile(screen, ask)] : []),
    ]),
    privately('parents.here'),
  ];
}

const stretch = (name, days) => {
  const { on, minutes } = total(days);
  return el('li', { class: 'progress-row' }, [
    el('span', { class: 'progress-name', text: name }),
    el('span', { class: 'progress-end' }, [amount(on, 'day', 'long'), ...duration(minutes)]),
  ]);
};

const row = ({ text, mark, end, tick }) => el('li', { class: 'progress-row' }, [
  el('span', { class: 'progress-name', text }),
  ...(mark ? [el('span', { class: 'progress-mark', text: mark })] : []),
  ...(end ? [el('span', { class: 'progress-end', text: end })] : []),
  ...(tick ? [icon('check', 'settings')] : []),
]);

const detail = ({ title, rows, chips, help: about }) => [
  ...(title ? [subheading(title)] : []),
  ...(rows?.length ? [el('ul', { class: 'progress-rows' }, rows.map(row))] : []),
  ...(chips?.length ? [el('ul', { class: 'progress-chips' }, chips.map((text) => el('li', { dir: 'auto', text })))] : []),
  ...(about ? [help(about)] : []),
];

/** The name of the open tile, for the top of the dialog. @param {any} screen */
export function detailTitle(screen) {
  const id = screen.detail();
  if (id === 'week') return t('parents.played');
  if (id === 'ask') return t('parents.ask');
  const one = screen.progress().tiles.find((other) => other.id === id);
  return one?.title ?? one?.text ?? t('parents.title');
}

/** What a tap on a tile opens. @param {any} screen */
export function progressDetail(screen) {
  const id = screen.detail();
  const { tiles, ask } = screen.progress();
  if (id === 'week') {
    const all = daysOf(screen);
    const last = all.slice(-WEEK);
    return [
      ...(total(last).on ? [bars(last, true)] : []),
      el('ul', { class: 'progress-rows' }, [
        stretch(t('parents.week'), last),
        stretch(t('parents.month'), all),
      ]),
      privately('parents.private'),
    ];
  }
  if (id === 'ask') {
    return [
      el('p', { class: 'progress-question', dir: 'auto', text: ask.text }),
      help(ask.more),
      privately('parents.private'),
    ];
  }
  const one = tiles.find((other) => other.id === id);
  return one ? [...(one.road ? [road(one.road)] : []), ...one.details.flatMap(detail)] : [];
}
