// The studio's start-up check and effect pixel check (tools/start-check.cjs, tools/fx-check.cjs; engine upgrade 10,
// 2026-12-13): their own sums and lists, and that the finder lists them. (The checks themselves run the real game in
// Electron; they are run by hand, never in the test suite.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FX_SHEETS } from '../src/render/fx-sheets.js';
import { FX_GROUPS } from '../src/render/fx-groups.js';
import { tools } from '../tools/studio/find.mjs';

const require = createRequire(import.meta.url);
const { parseArgs, median, summary, byKind } = require('../tools/start-check.cjs');
const { SAMPLES, diffPixels } = require('../tools/fx-check.cjs');
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

test("the start-up check reads its options, and a before/after names the files to take from the commit", () => {
  const o = parseArgs(['--only', 'phone', '--runs', '5', '--old', 'HEAD~2', '--swap', 'src\\render\\fx-sprites.js', '--film', 'a.mp4']);
  assert.equal(o.only, 'phone');
  assert.equal(o.runs, 5);
  assert.deepEqual(o.swap, ['src/render/fx-sprites.js']);
  assert.equal(o.film, 'a.mp4');
  assert.deepEqual(parseArgs([]).swap, []);
  assert.equal(parseArgs([]).runs, 3);
  assert.throws(() => parseArgs(['--old', 'HEAD']), /--swap/);
});

test('the start-up check keeps the middle run, so one busy moment on the PC never decides it', () => {
  assert.equal(median([9000, 30000, 10000]), 10000);
  assert.equal(median([4, 2]), 2);
  assert.equal(median([null, 7]), 7);
  assert.equal(median([]), null);
  const run = (titleMs, total) => ({ titleMs, lastFxMs: 100, read: { totalMB: 85, fxMB: 34, codeMB: 38 }, mem: { title: { total, page: 500 }, fight: { total: total + 600, page: 1000 } } });
  const s = summary([run(3000, 1000), run(9000, 1100), run(2800, 990)]);
  assert.equal(s.runs, 3);
  assert.equal(s.titleMs, 3000);
  assert.equal(s.titleMemMB, 1000);
  assert.equal(s.fightMemMB, 1600);
});

test("the start-up check adds the app's processes up by kind", () => {
  const m = byKind([{ type: 'Browser', memory: { workingSetSize: 200 * 1024 } }, { type: 'Tab', memory: { workingSetSize: 500 * 1024 } }, { type: 'GPU', memory: { workingSetSize: 100 * 1024 } }, { type: 'Utility', memory: { workingSetSize: 50 * 1024 } }]);
  assert.deepEqual(m, { total: 850, page: 500, gpu: 100, app: 200, other: 50 });
});

test("the effect pixel check's sample covers every job's, three bosses' and the widest strips, all ones the game loads", () => {
  const loaded = new Set(Object.values(FX_GROUPS).flat());
  const all = SAMPLES.flatMap(([, n]) => n);
  for (const n of all) {
    assert.ok(FX_SHEETS[n], `${n} is a strip`);
    assert.ok(loaded.has(FX_SHEETS[n].of ?? n), `${n} is one the game loads`);
  }
  for (const who of ['Warrior', 'Queen Bee', 'Old MacGoblin', 'Gnarlroot']) assert.ok(SAMPLES.some(([w]) => w === who), who);
  assert.ok(all.some((n) => FX_SHEETS[n].w * FX_SHEETS[n].n > 16383), 'a strip wider than a picture usually goes');
  assert.equal(new Set(all).size, all.length, 'no strip twice');
});

test('the effect pixel check counts the pixels that differ', () => {
  const a = Buffer.from([1, 2, 3, 255, 0, 0, 0, 0]);
  assert.deepEqual(diffPixels(a, Buffer.from(a)), { pixels: 0, most: 0 });
  assert.deepEqual(diffPixels(a, Buffer.from([1, 2, 6, 255, 0, 0, 0, 1])), { pixels: 2, most: 3 });
  assert.equal(diffPixels(a, Buffer.from([1])).pixels, Infinity);
});

test('the finder lists both checks', () => {
  const all = tools(ROOT);
  for (const f of ['start-check.cjs', 'fx-check.cjs', 'fx-groups.mjs']) {
    const t = all.find((x) => x.run.includes(f));
    assert.ok(t, `${f} is found`);
    assert.ok(t.what.length > 40, `${f} says what it is`);
  }
});
