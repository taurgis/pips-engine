/** The licence check of the engine itself. Run: npm run lint:licenses */
import { licenseCli } from './check/licenses.mjs';

licenseCli({ root: new URL('..', import.meta.url), notices: 'gallery/public', build: 'npm run pages' });
