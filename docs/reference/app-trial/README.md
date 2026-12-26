# Trial: the games in an app

What came out is in [docs/research/app-stores.md](../../research/app-stores.md). This is a trial, not the start of the app.

- `assemble.mjs <games> <www>`: the built games side by side, without what only the web needs, with a plain start page.
- `probe.js`: measures a page from inside. `index.html#tour` opens every game twice, one after the other.
- `browser.cjs <www> <out>`: the same in Chromium.
- `ios/`: the shell in one Swift file; `run.sh` builds it and takes a picture of every game in a simulator.
- `android/`: the shell in one Java file; `build.sh` makes the APK with the plain tools of the Android SDK, `run.sh` does the emulator.
- `app-trial.yml`: the workflow that ran it all. To use it, copy it to `.github/workflows/` on a branch and put that branch in it.
