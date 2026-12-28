/** Balanced drawn sharper on a device that holds the screen's own pace (LK6). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutoQuality, CRISP, pixelRatioFor, QUALITY } from '../../src/look/quality.js';

const IPAD_AIR_2 = {
  userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X) AppleWebKit/605.1.15 Version/15.6 Mobile/15E148 Safari/604.1',
  platform: 'iPad', maxTouchPoints: 5, cores: 2,
};
const IPAD_AS_MAC = {
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
  platform: 'MacIntel', maxTouchPoints: 5, cores: 8, modern: true,
};

const at60 = 1000 / 60;
/** The screen of an iPad on its side: CSS pixels and screen pixels to one of them. */
const TABLET = /** @type {[number, number, number]} */ ([2, 1024, 768]);

/** An "auto" with a pace, its first picture sized, and moving pictures for it. */
function visit(device, screen = TABLET) {
  const auto = createAutoQuality(device, 'auto', QUALITY, { pace: 'auto' });
  let now = 1000;
  const sharp = () => auto.pixelRatio(...screen);
  sharp();
  /** `seconds` of pictures `gap` ms apart. */
  const play = (seconds, gap = at60) => {
    for (const end = now + seconds * 1000; now < end;) {
      now += gap;
      auto.frame(now, true);
    }
  };
  return { auto, sharp, play };
}

const PLAIN = pixelRatioFor('balanced', ...TABLET);

test('a device that holds 60 draws Balanced sharper before it tries High', () => {
  const { auto, sharp, play } = visit(IPAD_AS_MAC);
  assert.equal(sharp(), PLAIN);
  play(10);
  assert.equal(auto.nextLevel(), true);
  assert.equal(auto.preset, 'balanced');
  assert.equal(sharp(), PLAIN * CRISP);
  play(10);
  assert.equal(auto.nextLevel(), true);
  assert.equal(auto.preset, 'high');
  assert.equal(sharp(), 2);
});

test('when High does not hold, the sharper Balanced stays', () => {
  const { auto, sharp, play } = visit(IPAD_AS_MAC);
  play(10);
  auto.nextLevel();
  play(10);
  auto.nextLevel();
  play(3, 25);
  assert.equal(auto.preset, 'balanced');
  assert.equal(sharp(), PLAIN * CRISP);
});

test('sharper that does not hold is taken back, and not tried again', () => {
  const { auto, sharp, play } = visit(IPAD_AS_MAC);
  play(10);
  auto.nextLevel();
  play(3, 25);
  assert.equal(sharp(), PLAIN);
  assert.equal(auto.beat, 0, 'no need to draw at 30');
  play(30);
  assert.equal(auto.nextLevel(), false);
  assert.equal(sharp(), PLAIN);
});

test('pictures that get slow later cost the extra sharpness first, and nothing else', () => {
  const { auto, sharp, play } = visit(IPAD_AS_MAC);
  play(10);
  auto.nextLevel();
  play(10);
  play(2.2, 25);
  assert.equal(sharp(), PLAIN);
  assert.equal(auto.beat, 0);
  play(2.2, 25);
  assert.equal(auto.beat, 1000 / 30);
  assert.equal(sharp(), PLAIN, 'a steady 30 is as sharp as Balanced always was');
  play(30, 1000 / 30);
  auto.nextLevel();
  assert.equal(sharp(), PLAIN);
});

test('an old iPad is never drawn sharper, even when it is fast', () => {
  const { auto, sharp, play } = visit(IPAD_AIR_2);
  const before = sharp();
  play(30);
  assert.equal(auto.nextLevel(), false);
  assert.equal(sharp(), before);
});

test('a screen that has no more pixels to give is left as it is', () => {
  // A small phone: Balanced already draws all it has.
  const { auto, sharp, play } = visit(IPAD_AS_MAC, [2, 375, 667]);
  assert.equal(sharp(), 2);
  play(10);
  assert.equal(auto.nextLevel(), true);
  assert.equal(auto.preset, 'high', 'straight to High, as before');
});

test('a chosen quality, and a game without a pace, stay as they were', () => {
  const { auto, sharp, play } = visit(IPAD_AS_MAC);
  play(10);
  auto.nextLevel();
  auto.choose('balanced');
  assert.equal(sharp(), PLAIN);
  auto.choose('auto');
  assert.equal(sharp(), PLAIN, 'what was tried counts anew');

  const free = createAutoQuality(IPAD_AS_MAC, 'auto');
  free.pixelRatio(...TABLET);
  let now = 1000;
  for (let i = 0; i < 1200; i += 1) free.frame(now += at60, true);
  assert.equal(free.nextLevel(), true);
  assert.equal(free.preset, 'high');
});
