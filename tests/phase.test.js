// Carried phases (render/phase.js), the clock-speed rule's fix: at a steady speed exactly `time * speed`, so a drawing
// looks the same as before; when the speed changes, no jump.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phase, resetPhases } from '../src/render/phase.js';

test('at a steady speed it is exactly time * speed, frame after frame', () => {
  resetPhases();
  const owner = {};
  let worst = 0;
  for (let f = 0; f < 20000; f++) {
    const time = 1234.5 + f / 60;
    for (const v of [0.5, 2.6, 14]) worst = Math.max(worst, Math.abs(phase(owner, `s${v}`, time, v) - time * v));
  }
  // (a millionth of a turn after over five minutes of frames: the same picture)
  assert.ok(worst < 1e-6, `drift ${worst}`);
});

test('when the speed changes the phase moves on smoothly instead of jumping', () => {
  resetPhases();
  const owner = {};
  let prev = null;
  let oldJump = 0;
  let newJump = 0;
  let prevOld = null;
  for (let f = 0; f < 600; f++) {
    const time = 5000 + f / 60;
    const speed = f % 120 < 60 ? 4 : 16; // (a boolean flipping, like `wind ? 3.1 : 2.2`)
    const p = phase(owner, 'flip', time, speed);
    const o = time * speed;
    if (prev != null) newJump = Math.max(newJump, Math.abs(p - prev));
    if (prevOld != null) oldJump = Math.max(oldJump, Math.abs(o - prevOld));
    prev = p;
    prevOld = o;
  }
  assert.ok(newJump <= 16 / 60 + 1e-9, `a frame never moves more than its speed allows (${newJump})`);
  assert.ok(oldJump > 1000, `the old way jumped thousands of radians (${oldJump})`);
});

test('owners and sites keep their own phases; the clock going back starts again', () => {
  resetPhases();
  const a = {};
  const b = {};
  phase(a, 'x', 10, 1);
  phase(b, 'x', 10, 1);
  phase(a, 'x', 10.2, 5);
  assert.ok(Math.abs(phase(b, 'x', 10.2, 1) - 10.2) < 1e-12);
  assert.ok(Math.abs(phase(a, 'x', 10.2, 5) - (10 + 0.2 * 5)) < 1e-12);
  assert.equal(phase(null, 'loose:1', 3, 2), 6);
  assert.equal(phase('town', 'x', 3, 2), 6);
  // (a new run: the clock starts lower)
  assert.equal(phase(a, 'x', 2, 5), 10);
  // (a long pause carries on at most a quarter second)
  assert.equal(phase(a, 'x', 100, 4), 10 + 0.25 * 4);
  // (several calls in one frame move it once)
  assert.equal(phase(a, 'x', 100, 4), 11);
});
