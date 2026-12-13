// The timed speed check's sums (tools/studio/core/speedtime.cjs): where the time went, and a run against the
// baseline. The timing itself needs the game window, so it's run by hand (docs/studio.md, "Timed speed check").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { breakdown, compare } = require('../tools/studio/core/speedtime.cjs');

const frame = (id, functionName, url = '') => ({ id, callFrame: { functionName, url } });

test('the breakdown groups time by the part of the game, and leaves waiting out', () => {
  const profile = {
    nodes: [
      frame(1, '(idle)'),
      frame(2, 'drawMob', 'app://tengu/src/render/monsters.js'),
      frame(3, 'paintPetal', 'app://tengu/src/render/petalmeadow/pieces.js'),
      frame(4, '(garbage collector)'),
      frame(5, '(program)'),
      frame(6, 'drawHud', 'app://tengu/src/ui/hud.js'),
      frame(7, 'petalBack', 'app://tengu/src/render/petalmeadow/back.js'),
    ],
    samples: [1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 7, 4, 5, 5, 6],
  };
  const parts = Object.fromEntries(breakdown(profile));
  assert.equal(parts['(idle)'], undefined);
  // 10 busy samples: monsters 3, the meadow's two files together 3, browser 2, clean-up 1, HUD 1.
  assert.equal(parts['render/monsters'], 30);
  assert.equal(parts['render/petalmeadow'], 30);
  assert.equal(parts['(browser: painting and the rest)'], 20);
  assert.equal(parts['(memory clean-up)'], 10);
  assert.equal(parts['ui/hud'], 10);
  assert.deepEqual(breakdown(profile).map(([n]) => n).slice(0, 2).sort(), ['render/monsters', 'render/petalmeadow']);
});

test('a run is set against the baseline place by place, only where both have it', () => {
  const place = (fps, p99, draw, first) => ({ fps, p99, parts: { draw: { avg: draw } }, arrived: { firstSecondWorstMs: first } });
  const base = { machines: { pc: { places: { field: place(60, 30, 12, 700), boss: place(50, 40, 15, 200) } } } };
  const now = { machines: { pc: { places: { field: place(90, 20, 8, 300), garden: place(70, 25, 9, 100) } }, phone: { places: { field: place(20, 80, 30, 900) } } } };
  assert.deepEqual(compare(now, base), ['pc field: frames/s 60 -> 90, slowest 1% 30 -> 20 ms, drawing 12 -> 8 ms, first second worst 700 -> 300 ms']);
});

test('a run on a busier PC says so, so it is not taken for the game getting slower', () => {
  const place = (fps, ref) => ({ fps, p99: 20, referenceMs: ref, parts: { draw: { avg: 8 } }, arrived: { firstSecondWorstMs: 100 } });
  const base = { machines: { pc: { places: { field: place(90, 40) } } } };
  assert.match(compare({ machines: { pc: { places: { field: place(60, 60) } } } }, base)[0], /PC busier than at the baseline: reference 40 -> 60 ms/);
  assert.doesNotMatch(compare({ machines: { pc: { places: { field: place(88, 44) } } } }, base)[0], /busier|freer/);
});

test('the tool never shows a window on the screen', () => {
  const src = readFileSync(new URL('../tools/studio/speedtime.cjs', import.meta.url), 'utf8');
  const windows = src.match(/new BrowserWindow\(\{[^}]*/g) ?? [];
  assert.ok(windows.length > 0);
  for (const w of windows) assert.match(w, /show: false/);
  assert.doesNotMatch(src, /\.(show|showInactive|focus|moveTop|setFullScreen)\(/);
});
