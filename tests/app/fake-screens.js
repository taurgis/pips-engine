/** Screens that only note what they are asked, and a state that holds a save: for `around.js` and `menus.js`. */

export function fakeScreens(save = {}, deps = {}) {
  const seen = { played: [], tired: 0, opened: [], forgot: [], home: [], sounds: [], crash: null, stored: 0, order: [] };
  let settings = null;
  let cards = null;
  let data = {
    solved: [], feats: [], newest: null, muted: true, soundChosen: false, quality: 'auto', parental: {},
    crashReports: false, ...save,
  };
  const state = {
    get save() { return data; },
    change: (patch) => { data = { ...data, ...patch }; },
    keep: (patch) => { data = { ...data, ...patch }; },
    store: () => { seen.stored += 1; },
    replace: (next) => {
      seen.order.push('replace');
      data = next;
    },
  };
  const options = {
    back: { push: (name) => {
      seen.order.push(`back ${name}`);
      return () => seen.order.push(`left ${name}`);
    } },
    reader: { speak() {}, canSpeak: () => false, hasVoice: () => false, onVoices() {} },
    install: { way: () => 'none' },
    state: () => state,
    playing: () => false,
    sfx: (name, detail) => seen.sounds.push([name, detail]),
    createPrompts: (callbacks) => {
      cards = callbacks;
      return {
        askGrownUp: (onPass) => onPass(),
        tired: ({ onMoreTime }) => {
          seen.tired += 1;
          seen.moreTime = onMoreTime;
        },
        added: ({ onPlay }) => { seen.again = onPlay; },
        crash: (answers) => { seen.crash = answers; },
      };
    },
    createSettings: (callbacks) => {
      settings = callbacks;
      seen.order.push('settings');
      return { open: (name) => seen.opened.push(name), close() {} };
    },
    limits: { more: (now) => ({ ...now.playToday, bonus: 15 }) },
    store: {
      exportSave: () => 'copy',
      importSave: (text) => (text === 'copy' ? { status: 'ok', save: { ...data, solved: [9] } } : { status: 'damaged' }),
      resetProgress: (now) => ({ ...now, solved: [] }),
      storageWorks: () => true,
    },
    crashAvailable: () => true,
    onForget: () => seen.order.push('forget'),
    onForgotten: () => seen.order.push('forgotten'),
    ...deps,
  };
  return { options, seen, state, settings: () => settings, cards: () => cards };
}
