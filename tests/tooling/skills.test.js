/** The agent skills: written in skills/, installed by forward-nexus for the agents. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';

const read = (file) => readFileSync(join(root, file), 'utf8');
const names = readdirSync(join(root, 'skills'));
const filesOf = (dir) => filesIn(dir, ['.md', '.js', '.mjs', '.json']).map((file) => file.slice(dir.length + 1)).sort();

test('every skill has a name and a description that agents accept', () => {
  for (const name of names) {
    const [, head] = read(`skills/${name}/SKILL.md`).match(/^---\n([\s\S]*?)\n---\n/) ?? [];
    assert.ok(head, `${name}: no frontmatter`);
    assert.equal(head.match(/^name: (.*)$/m)?.[1], name);
    assert.match(name, /^[a-z0-9-]{1,64}$/);
    const description = head.match(/^description: (.*)$/m)?.[1] ?? '';
    assert.ok(description.length > 0 && description.length <= 1024, `${name}: description of ${description.length} characters`);
    assert.ok(!/[<>]|: /.test(description), `${name}: the description would break the YAML or a prompt`);
    assert.ok(read(`skills/${name}/SKILL.md`).split('\n').length <= 500, `${name}: longer than 500 lines`);
  }
});

test('every file a skill links to is there', () => {
  for (const name of names) {
    for (const file of filesOf(`skills/${name}`)) {
      for (const [, target] of read(`skills/${name}/${file}`).matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
        assert.ok(existsSync(join(root, 'skills', name, dirname(file), target)), `${name}/${file} links to ${target}`);
      }
    }
  }
});

test('the installed skills are the written ones (npx forward-nexus@3 update -y)', () => {
  assert.deepEqual(readdirSync(join(root, '.agents/skills')).sort(), [...names].sort());
  for (const name of names) {
    assert.deepEqual(filesOf(`.agents/skills/${name}`), filesOf(`skills/${name}`), name);
    for (const file of filesOf(`skills/${name}`)) {
      assert.equal(read(`.agents/skills/${name}/${file}`), read(`skills/${name}/${file}`), `${name}/${file} is behind`);
    }
    assert.equal(realpathSync(join(root, '.claude/skills', name)), realpathSync(join(root, '.agents/skills', name)), name);
  }
});
