/** Swaps `node:test` for a counter, for the files of the kit that are loaded in count.mjs. */
const COUNTER = `
  const test = () => { globalThis.__made = (globalThis.__made ?? 0) + 1; };
  export default test;
  export const before = () => {};
  export const after = () => {};
  export const afterEach = () => {};
`;

export async function resolve(specifier, context, next) {
  if (specifier === 'node:test' && context.parentURL?.includes('/testing/')) {
    return { url: `data:text/javascript,${encodeURIComponent(COUNTER)}`, shortCircuit: true };
  }
  return next(specifier, context);
}
