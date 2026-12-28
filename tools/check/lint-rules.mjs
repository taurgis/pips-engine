// The lint rules of the games and the engine (oxlint JS plugin, ESLint-style API).
// Each rule is small on purpose: read `create(context)` top-down to see what it reports.
// A game with a rule of its own makes a plugin of these and its own:
//   export default { meta: shared.meta, rules: { ...shared.rules, 'my-rule': myRule } };

// Safari/iOS 15 does not ship these. Use a helper from src/polyfills.js or an older idiom.
const TOO_NEW_GLOBALS = new Set(['structuredClone']);
const TOO_NEW_METHODS = new Set([
  'findLast', 'findLastIndex', 'toSorted', 'toReversed', 'toSpliced', 'with', 'groupBy', 'hasOwn',
]);
// `with` and `hasOwn` would be noisy as plain method names; only flag the unambiguous call shapes.
const METHODS_NEEDING_OBJECT = { hasOwn: 'Object', groupBy: 'Object' };

const noModernApis = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow APIs that do not exist on Safari/iOS 15 (our minimum browser).' },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (callee.type === 'Identifier' && TOO_NEW_GLOBALS.has(callee.name)) {
          context.report({ node, message: `${callee.name}() is not available on Safari/iOS 15. Use a polyfill from src/polyfills.js.` });
          return;
        }
        if (callee.type !== 'MemberExpression' || callee.computed || callee.property.type !== 'Identifier') return;
        const name = callee.property.name;
        if (name === 'with') return; // too ambiguous (e.g. other APIs named "with")
        if (!TOO_NEW_METHODS.has(name)) return;
        const needed = METHODS_NEEDING_OBJECT[name];
        if (needed && !(callee.object.type === 'Identifier' && callee.object.name === needed)) return;
        context.report({ node, message: `.${name}() is not available on Safari/iOS 15. Use an older equivalent or add a polyfill.` });
      },
    };
  },
};

const STORE = /(^|[\\/])src[\\/]platform[\\/]store\.js$/;
const ownedBy = (path) => new RegExp(`(^|[\\\\/])${path.replace(/\./g, '\\.').replaceAll('/', '[\\\\/]')}$`);

const storageOnlyInStore = {
  meta: {
    type: 'problem',
    docs: { description: 'Browser storage may only be touched in src/platform/store.js (corruption-safe save layer).' },
    // `{ indexedDB: 'src/platform/pictures.js' }` gives one kind of storage a file of its own.
    schema: [{ type: 'object', additionalProperties: { type: 'string' } }],
  },
  create(context) {
    const file = context.filename ?? context.getFilename?.() ?? '';
    const given = context.options?.[0] ?? {};
    const banned = ['localStorage', 'sessionStorage', 'indexedDB'];
    const owners = new Map(banned.map((name) => [name, given[name] ? ownedBy(given[name]) : STORE]));
    return {
      Identifier(node) {
        const owner = owners.get(node.name);
        if (!owner || owner.test(file)) return;
        const parent = node.parent;
        // Ignore `obj.localStorage` property names and `{ localStorage: x }` keys.
        const isOwnerGlobal = parent && parent.type === 'MemberExpression' && parent.object && ['window', 'globalThis', 'self'].includes(parent.object.name);
        if (parent && parent.type === 'MemberExpression' && parent.property === node && !parent.computed && !isOwnerGlobal) return;
        if (parent && parent.type === 'Property' && parent.key === node && !parent.computed) return;
        const where = given[node.name] ?? 'src/platform/store.js';
        context.report({ node, message: `Do not use ${node.name} here. Go through ${where} so saves stay validated and recoverable.` });
      },
    };
  },
};

export default {
  meta: { name: 'pip' },
  rules: { 'no-modern-apis': noModernApis, 'storage-only-in-store': storageOnlyInStore },
};
