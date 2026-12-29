---
name: changing-pips-engine
description: Takes a change to pips-engine from branch to every game - where code goes, types, version and CHANGELOG, the checks and before-and-after proofs, the pull request and the roll-out. Use when adding, moving or fixing code in this repository, releasing a version, or rolling one out to the Pip games.
metadata:
  internal: true
---

# Changing the engine

The rules are in `AGENTS.md`, the files and the steps for a game in `docs/how-to.md`, the traps in `docs/plan.md` section 6 (paths from the root of the repository). Read them; this is the order of work.

## Checklist
Copy this and keep it up to date:

```
- [ ] 1. It belongs here
- [ ] 2. Branch from origin/main
- [ ] 3. Code and tests
- [ ] 4. Types, side effects
- [ ] 5. Version and CHANGELOG
- [ ] 6. Documents and skills
- [ ] 7. Checks and proofs
- [ ] 8. Pull request, merge when green
- [ ] 9. Roll out
```

1. **It belongs here** when two games use it. What differs is an argument, never a game's name.
2. `git fetch origin main`, then a branch from `origin/main`.
3. Code in `src/` (or `testing/`, `tools/`) with a test beside it in `tests/`. Files stay under 400 lines.
4. After a change in `src/`: `npm run types`, and commit `types/`. A module imported only for what it does goes in `sideEffects` of `package.json`.
5. When `src/` or the types change: raise `version` in `package.json` (`0.x.0` when a game has to do something or a look changes, `0.x.y` when not), add to `CHANGELOG.md` ("looks" in the heading for a change of look), run `npm install`.
6. Update what the change makes wrong: `docs/how-to.md`, a report in `docs/progress/` for a package, and `skills/` (below).
7. Run the checks, and the proof that fits: [reference/proofs.md](reference/proofs.md).
8. Push the branch and open a pull request to `main`. Never force-push `main`.
9. After the merge: `npm run roll-out`, see `docs/how-to.md`, "A new version". A game that must wait stays on its commit.

## The skills of this repository
- `skills/using-pips-engine/` is what games install: it explains the engine to an agent working in a game. It must stay true for a game on an older commit, so it names folders and ways of working, not single files or version numbers.
- `skills/changing-pips-engine/` is this one, for this repository only.
- Edit under `skills/`, never under `.agents/` or `.claude/`. Then `npx forward-nexus@3 update -y`, which copies the change to `.agents/skills/` (Antigravity and Mistral Vibe; `.claude/skills/` links there for Claude Code). Commit all of it with `skills-lock.json`. `tests/tooling/skills.test.js` fails when a copy is behind.
- A new skill: `npx forward-nexus@3 init skills/<name>`, write it, then `npx forward-nexus@3 add ./ --skill <name> --agent claude-code,antigravity,mistral-vibe -y`.
- A game takes the new text with `npx forward-nexus@3 update -y` in the game, after the engine's pull request is merged.
