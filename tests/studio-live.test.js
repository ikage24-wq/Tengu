// The live speed kit (tools/studio/live.js): its three tools load, read the scene's own step times, and run without
// a profiler (frames and steps only). What they say about the real game is seen in the live pane, not here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 4);
const L = await import('../tools/studio/live.js');

test('the kit has its three tools', () => {
  for (const k of ['slow', 'ab', 'sweep', 'steps']) assert.equal(typeof L[k], 'function', k);
});

test("steps() reads the scene's own step times and adds them up", () => {
  const before = globalThis.__frameTimes;
  globalThis.__frameTimes = { reset() {}, summary: () => ({ 'draw:back': { avg: 1.5 }, 'draw:mobs': { avg: 2.25 }, logic: { avg: 9 } }) };
  try {
    assert.deepEqual(L.steps(), { back: 1.5, mobs: 2.25, all: 3.75 });
  } finally {
    globalThis.__frameTimes = before;
  }
});

test('slow() without a profiler still gives the frames, and says why there is no profile', async () => {
  const r = await L.slow(0.05);
  assert.ok(r.frames >= 1 && r.worstFrame >= 0);
  assert.match(String(r.profile), /^none: /);
});

test('before and after flips the switch off, on, and leaves it off', async () => {
  const r = await L.ab('try', { secs: 0.03, rounds: 1 });
  assert.equal(r.off.length, 1);
  assert.equal(r.on.length, 1);
  assert.equal(globalThis.__ab.try, false);
});

test('the studio server lets a page profile itself', () => {
  assert.match(readFileSync(new URL('../tools/studio/server.mjs', import.meta.url), 'utf8'), /'Document-Policy': 'js-profiling'/);
});
