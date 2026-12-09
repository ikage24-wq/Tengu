// The move maker (src/render/mobs/movekit.js): 'o' keys arrive with an overshoot and settle; the field wind-up keeps
// every key, squeezed; idle pieces take turns and only start when there's time; a cut between acts never snaps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fluid, track, attackClock, idlePiece, blendActs } from '../src/render/mobs/movekit.js';

test("fluid: an 'o' key passes its pose, then settles on it before the next key", () => {
  const K = fluid([[0, { arm: 0 }], [0.3, { arm: 100 }, 'o'], [1, { arm: 100 }]]);
  assert.equal(K.length, 4);
  const peak = Math.max(...Array.from({ length: 100 }, (_, i) => track(K, i / 100, {}).arm));
  assert.ok(peak > 105 && peak < 125, `peaked at ${peak}`);
  assert.ok(Math.abs(track(K, 0.6, {}).arm - 100) < 1, 'not settled');
});

test('attackClock: the field wind-up keeps every key, squeezed into `lead`; wound up runs through its own', () => {
  const A = { antic: 0.6, keys: [[-0.6, { a: 1 }], [-0.3, { a: 2 }], [0, { a: 3 }], [0.4, {}]], beats: [[-0.6, { face: 'x' }], [0, { face: 'y' }]], field: [[-0.16, { face: 'f' }]] };
  const S = {};
  const m = { uid: 0, def: { fight: { windup: 0.5 } } };
  const r = attackClock(S, { ph: { antic: 0, since: 0 } }, m, { hit: A }, ['hit'], { lead: 0.16 });
  assert.equal(r.keys.length, 4);
  assert.ok(Math.abs(r.keys[0][0] + 0.16) < 1e-9 && Math.abs(r.keys[1][0] + 0.08) < 1e-9);
  assert.deepEqual(r.beats.map(([t]) => t), [-0.16, 0]);
  assert.equal(r.T, -0.16);
  const S2 = {};
  const w = attackClock(S2, { ph: { antic: 0.5, since: -1 } }, m, { hit: A }, ['hit']);
  assert.equal(w.keys, A.keys);
  assert.ok(w.T < 0);
  assert.equal(attackClock(S2, { ph: { antic: 0, since: -1 } }, m, { hit: A }, ['hit']), null);
});

test('idlePiece: takes turns, skips ones too long for the time left, fades when interrupted', () => {
  const pieces = { a: { dur: 2 }, b: { dur: 6 } };
  const S = {};
  let r = idlePiece(S, 0, 1 / 60, { pieces, order: ['b', 'a'], free: true, left: 3 });
  assert.equal(r.name, 'a');
  r = idlePiece(S, 0.5, 1 / 60, { pieces, order: ['b', 'a'], free: false, left: 3 });
  assert.ok(r.w < 1 && r.w > 0.8);
  for (let i = 0; i < 30; i++) r = idlePiece(S, 0.5 + i / 60, 1 / 60, { pieces, order: ['b', 'a'], free: false });
  assert.equal(r, null);
});

test('blendActs: a cut eases from the old pose, carrying on, no jump in the first frame', () => {
  const S = {};
  let out = { arm: 0 };
  for (let i = 0; i < 5; i++) blendActs(S, 'idle', (out = { arm: i * 2 }), {}, 1 / 60);
  const was = out.arm;
  out = { arm: 90 };
  blendActs(S, 'atk', out, {}, 1 / 60);
  assert.ok(Math.abs(out.arm - was) < 5, `jumped from ${was} to ${out.arm}`);
});
