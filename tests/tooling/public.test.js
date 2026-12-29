/** The repository is public: no links to conversations or private files. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readlinkSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/files.mjs';

// Written in two halves, so that this file does not find itself.
const PRIVATE = new RegExp([`claude\\.ai/${'(code|artifact)'}`, `\\bcmsg_${'0'}`, `/mnt/${'project'}`].join('|'));

/** Of a link, the address it points to: that is what git keeps of it. */
const textOf = (path) => (lstatSync(path).isSymbolicLink() ? readlinkSync(path) : readFileSync(path, 'utf8'));

test('no tracked file links to a conversation or a private file', () => {
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const wrong = files.filter((file) => !/\.(png|jpg|woff2)$/.test(file))
    .filter((file) => PRIVATE.test(textOf(join(root, file))));
  assert.deepEqual(wrong, []);
});
