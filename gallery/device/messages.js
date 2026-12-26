/** The words of the test page, in Dutch: a parent reads them. */

export const WORDS = Object.freeze({
  running: (step, steps) => `Bezig: ${step} van ${steps}. Blijf op deze pagina.`,
  stopped: 'Gestopt, omdat je van de pagina ging of het scherm uitging. Tik opnieuw op de knop.',
  lost: 'Het toestel nam het tekenvlak weg. Sluit andere apps en tik opnieuw op de knop.',
  noWebgl: 'Deze browser kan niet tekenen zoals de spellen dat doen (geen WebGL 2).',
  failed: (why) => `De test lukte niet. Stuur dit door: ${why}`,
  copied: 'Gekopieerd. Plak het in een bericht.',
  notCopied: 'Kopiëren lukte niet. Maak een schermfoto.',
});

export const TEXT = Object.freeze({
  head: 'PIPTEST 1',
  second: 'PIPTEST 2',
  unknown: 'onbekend',
  yes: 'ja',
  no: 'nee',
  screen: (width, height, ratio) => `scherm ${width}x${height} @${ratio}`,
  drawn: (width, height, hz) => `tekent ${width}x${height} · ${hz} Hz`,
  facts: (filter, parallel) => `schaduwfilter ${filter} · parallel ${parallel}`,
  compile: (first, one) => `eerste beeld ${first} ms · shader ${one} ms`,
  real: 'in het echt, ms (midden/traagste 5%)',
  cost: 'per beeld, ms (midden/traagste 5%)',
  drift: (percent) => `verschil ronde 2 tegen ronde 1: ${percent}`,
  work: (middle, slow, turn) => `rekenwerk ${middle}/${slow} ms · scherpte wisselen ${turn} ms`,
  piles: 'beelden na elkaar, zonder wachten: ms samen',
  missing: 'niet gemeten',
});

/** What each measurement is called in the result. */
export const NAMES = Object.freeze({
  basis: 'gewoon',
  saver: 'zuinig',
  empty: 'leeg',
  ground: 'grond',
  pip: 'met Pip',
  busy: 'druk (basis)',
  shadow4: 'schaduw 4 vast',
  shadow1: 'schaduw 1',
  shadow0: 'geen schaduw',
  sharp89: 'scherpte 89%',
  sharp79: 'scherpte 79%',
  sharp63: 'scherpte 63%',
  high: 'mooi',
  low: 'zuinig',
  mediump: 'mediump',
  water: 'water',
  mirror: 'water met spiegel',
  bare: 'leeg, geen schaduw',
  held: 'schaduw bewaard',
  dense: '4x driehoeken',
  pieces: '10x losse stukken',
  pips: '8x Pip',
  paper: 'grond met papier',
  veil: 'waas over alles',
  kept: 'grond bewaard',
});
