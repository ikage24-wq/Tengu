// The clothes kit (src/render/bossart/cloth.js): one light across a garment's pieces however they turn, hems that
// ripple from the middle and are never flung off, and sleeve puffs that only squash a little.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, putM, gradIn, rippleK, hemWeight, sleevePuff } from '../src/render/bossart/cloth.js';

// (where along a gradient (its two ends) a point falls, 0..1)
const along = ([a, b], p) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);

test('gradIn: a point is lit the same in a turned, squashed piece as on screen', () => {
  const G = [[14, -62], [-10, -12]];
  const F = putM([0.33, 0.05, -0.05, 0.33, 40, 80], { dx: 3, about: [2, -50], rot: 0.6, sx: 1.2, sy: 0.8 });
  const g = gradIn(F, G);
  for (const p of [[0, 0], [10, -30], [-7, 12]]) {
    const onScreen = apply(F, p);
    assert.ok(Math.abs(along(g, p) - along(G, onScreen)) < 1e-9, `point ${p}`);
  }
});

test('rippleK: stiffest in the middle, looser at the corners', () => {
  const K = rippleK(7, 95, 57);
  assert.equal(K[3], 95);
  assert.equal(K[0], 57);
  assert.equal(K[6], 57);
});

test('a hem weight yanked far away is caught softly within its leash', () => {
  const s = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let i = 0; i < 30; i++) {
    hemWeight(s, 200, 0, 1 / 60, 90);
    assert.ok(Math.hypot(s.x - 200, s.y) <= 7.001, `${Math.hypot(s.x - 200, s.y)} from where it hangs`);
  }
});

test('a sleeve puff squashes a little as the arm whips, and never past its reach', () => {
  const st = {};
  for (let i = 0; i < 120; i++) {
    const P = sleevePuff(st, 'pN', Math.sin(i / 3) * 2, Math.cos(i / 3), 0, 1 / 60);
    assert.ok(P.up.sx >= 0.88 && P.up.sx <= 1.12 && Math.abs(P.up.rot) <= 0.2 && P.fore.sx <= 1.12);
  }
});
