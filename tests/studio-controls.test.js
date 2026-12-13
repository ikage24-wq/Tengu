// The controls driver (tools/studio/controls.cjs): its window can never reach the player's screen, every scenario it
// knows is real page code, and the sizes are the phone and tablet the touch layout is made for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { SIZE, sizeOf, WINDOW } = require('../tools/studio/controls.cjs');
const src = readFileSync(new URL('../tools/studio/controls.cjs', import.meta.url), 'utf8');
const dir = new URL('../tools/studio/controls/', import.meta.url);

test('the window is hidden, offscreen and never shown, focused or raised', () => {
  for (const P of Object.values(SIZE)) {
    const w = WINDOW(P);
    assert.equal(w.show, false);
    assert.equal(w.webPreferences.offscreen, true);
    assert.equal(w.webPreferences.backgroundThrottling, false);
  }
  assert.doesNotMatch(src, /show:\s*true|\.show\(|\.showInactive\(|\.focus\(|setFullScreen|moveTop|setAlwaysOnTop/);
  assert.match(src, /setAudioMuted\(true\)/);
});

test('sizes come from the scenario name', () => {
  assert.deepEqual([sizeOf('phone-moves').w, sizeOf('phone-moves').h], [844, 390]);
  assert.deepEqual([sizeOf('tablet-look').w, sizeOf('tablet-look').h], [1180, 820]);
  assert.equal(sizeOf('padtour').mobile, undefined);
  assert.ok(sizeOf('phone-look').mobile && sizeOf('tablet-look').mobile);
});

test('every scenario parses as page code with the helpers before it', () => {
  const helpers = readFileSync(new URL('helpers.js', dir), 'utf8');
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  const names = readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'helpers.js');
  assert.ok(names.length >= 4);
  for (const f of names) {
    const code = readFileSync(new URL(f, dir), 'utf8');
    assert.doesNotThrow(() => new AsyncFunction(`const PREFIX = 'x';\nconst OPTS = {};\n${helpers}\n${code}`), f);
  }
});
