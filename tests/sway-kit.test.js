// The sway kit (src/render/bossart/sway.js): springs settle, a teleport never flings, a hanging bit stays inside
// its range (hair never swings across the eyes), and a chain's tip lags its root (bends, not one stiff piece).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spring, feel, hang, chain } from '../src/render/bossart/sway.js';

test('a spring overshoots a touch and settles on its goal, even at a slow frame rate', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 20]) {
    const st = {};
    let peak = 0;
    let x = 0;
    for (let i = 0; i < 3 / dt; i++) peak = Math.max(peak, (x = spring(st, 'a', 1, dt, 90, 9)));
    assert.ok(Math.abs(x - 1) < 0.01, `dt ${dt}: ended at ${x}`);
    assert.ok(peak > 1 && peak < 1.6, `dt ${dt}: peaked at ${peak}`);
  }
});

test('a teleport reads as standing still; walking reads forward the way it faces', () => {
  const st = {};
  feel(st, 1 / 60, { x: 0 });
  assert.equal(feel(st, 1 / 60, { x: 500, scale: 3 }).fwd, 0);
  const st2 = {};
  feel(st2, 1 / 60, { x: 0, facing: -1 });
  assert.ok(feel(st2, 1 / 60, { x: -1, facing: -1 }).fwd > 0);
});

test('a hanging bit stays inside its range, however hard the head whips', () => {
  const st = {};
  for (let i = 0; i < 200; i++) {
    const M = { hV: (i % 20 < 10 ? 1 : -1) * 40, hy: 30, hyA: 900, cy: 5, fwd: 300 };
    const r = hang(st, 'lock', M, 1 / 60, { turn: -0.05, walk: -0.0022, bob: 0.002, range: [-0.3, 0.1], lim: 0.45 });
    assert.ok(r >= -0.45 && r <= 0.45, `swung to ${r}`);
  }
});

test("a chain's tip lags its root, then they all settle straight on the goal", () => {
  const st = {};
  let A = chain(st, 'tail', 0.5, 1 / 60, { n: 3 });
  for (let i = 0; i < 6; i++) A = chain(st, 'tail', 0.5, 1 / 60, { n: 3 });
  assert.ok(A[1] < 0 || A[2] < 0, `no joint lagging behind: ${A.map((v) => v.toFixed(3))}`);
  for (let i = 0; i < 600; i++) A = chain(st, 'tail', 0.5, 1 / 60, { n: 3 });
  assert.ok(Math.abs(A[0] - 0.5) < 0.01 && Math.abs(A[1]) < 0.01 && Math.abs(A[2]) < 0.01, `settled at ${A}`);
});
