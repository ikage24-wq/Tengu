// The physics under the cloth, hair and loose parts (src/render/rig2/sway.js, docs/rigging.md): deterministic, the
// same at 30, 60 and 144 frames a second, settles, never swings past its limits or through what it may not pass,
// never blows up on a lag spike, resets on a teleport, and plays back a baked take exactly. (The limb IK and the
// rig builder that were tested here were removed with the IK/FK rigs, 2026-12-01.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSway, STEP } from '../src/render/rig2/sway.js';

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} ${a} vs ${b}`);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// A hanging lock of three segments on a root that walks right, stops, and waits.
const LOCK = { segs: [6, 6, 5], strength: 150, damping: 11, inertia: 1, limit: 0.55, react: [1, 1.15, 1.3] };
const DOWN = Math.PI / 2;
function run(fps, secs, rootAt, defs = { lock: LOCK }, extra = () => ({})) {
  const sw = makeSway(defs);
  const out = [];
  const dt = 1 / fps;
  for (let t = dt; t <= secs + 1e-9; t += dt) {
    sw.step(dt, { lock: { root: rootAt(t), pose: [DOWN, DOWN, DOWN], hold: [DOWN, DOWN, DOWN] }, ...extra(t) });
    out.push([t, sw.out('lock')]);
  }
  return { sw, out };
}
// (eased start and stop: 0..1 s walking right 40 px, then still)
const walk = (t) => [40 * (t < 1 ? t * t * (3 - 2 * t) : 1), 0];

test('physics is deterministic', () => {
  const a = run(60, 2, walk).out;
  const b = run(60, 2, walk).out;
  assert.deepEqual(a, b);
});

test('a lock trails the walk (swings back), then settles once the body stops', () => {
  const { sw, out } = run(60, 3, walk);
  const at = (t) => out.find(([tt]) => tt >= t - 1e-9)[1];
  assert.ok(at(0.25)[2] > 0.01, 'speeding up to the right, the tip swings back (clockwise from hanging)');
  assert.ok(at(0.85)[2] < -0.01, 'slowing down, it swings forward past the pose');
  assert.ok(sw.settled(), 'settled within 2 s of stopping');
});

test('the same at 30, 60 and 144 frames a second (each joint within half a pixel)', () => {
  const ref = run(144, 1.5, walk).out;
  const joints = (v) => {
    let p = [0, 0];
    return v.map((th, i) => (p = [p[0] + Math.cos(DOWN + th) * LOCK.segs[i], p[1] + Math.sin(DOWN + th) * LOCK.segs[i]]));
  };
  for (const fps of [30, 60]) {
    const o = run(fps, 1.5, walk).out;
    for (const [t, v] of o) {
      const r = ref.reduce((best, x) => (Math.abs(x[0] - t) < Math.abs(best[0] - t) ? x : best));
      const a = joints(v);
      const b = joints(r[1]);
      for (let i = 0; i < 3; i++) assert.ok(dist(a[i], b[i]) <= 0.5, `${fps} fps at ${t.toFixed(3)} joint ${i}: ${dist(a[i], b[i]).toFixed(3)} px`);
    }
  }
});

test('never past its limits, never blows up on a lag spike', () => {
  const sw = makeSway({ lock: LOCK });
  let t = 0;
  const shake = (tt) => [Math.sin(tt * 40) * 30, Math.cos(tt * 37) * 20];
  for (let k = 0; k < 400; k++) {
    const dt = k === 200 ? 0.6 : 1 / 60;
    t += dt;
    sw.step(dt, { lock: { root: shake(t), pose: [DOWN, DOWN, DOWN] } });
    for (const v of sw.out('lock')) {
      assert.ok(Number.isFinite(v));
      assert.ok(Math.abs(v) <= 0.55 + 1e-9, 'in its limit');
    }
  }
});

test('a teleport resets the chain instead of flinging it', () => {
  const sw = makeSway({ lock: LOCK });
  for (let k = 0; k < 60; k++) sw.step(1 / 60, { lock: { root: [0, 0], pose: [DOWN, DOWN, DOWN] } });
  sw.step(1 / 60, { lock: { root: [900, 0], pose: [DOWN, DOWN, DOWN] } });
  sw.step(1 / 60, { lock: { root: [900, 0], pose: [DOWN, DOWN, DOWN] } });
  for (const v of sw.out('lock')) assert.ok(Math.abs(v) < 1e-6);
});

test('a lock never passes through a circle it collides with', () => {
  // (hanging down beside a head circle, the body jerking left so the lock swings right into it)
  const defs = { lock: { ...LOCK, collide: ['head'], hit: 1, limit: 1.2, strength: 40 } };
  const head = [10, 9, 6];
  const sw = makeSway(defs);
  for (let k = 0; k < 240; k++) {
    const t = k / 60;
    const x = t < 0.3 ? -60 * t * t : -5.4;
    sw.step(1 / 60, { lock: { root: [x, 0], pose: [DOWN, DOWN, DOWN] }, colliders: { head: [head[0] + x, head[1], head[2]] } });
    const th = sw.chains.lock.th;
    let p = [x, 0];
    for (let i = 0; i < 3; i++) {
      p = [p[0] + Math.cos(DOWN + th[i]) * LOCK.segs[i], p[1] + Math.sin(DOWN + th[i]) * LOCK.segs[i]];
      assert.ok(dist(p, [head[0] + x, head[1]]) >= head[2] + 1 - 0.05, `tip ${i} outside at step ${k}`);
    }
  }
});

test('a baked take plays back exactly', () => {
  const sw = makeSway({ lock: LOCK });
  sw.record();
  const live = [];
  for (let k = 1; k <= 120; k++) {
    sw.step(STEP, { lock: { root: walk(k * STEP), pose: [DOWN, DOWN, DOWN] } });
    live.push(sw.out('lock'));
  }
  const take = sw.bake();
  sw.play(take);
  for (let k = 1; k <= 120; k++) {
    sw.step(STEP, {});
    const v = sw.out('lock');
    for (let i = 0; i < 3; i++) near(v[i], live[k - 1][i], 1e-9, `step ${k}`);
  }
});

test('a soft mass jiggles against a bump, stays in its range, and settles', () => {
  const sw = makeSway({ belly: { kind: 'jiggle', strength: 260, damping: 16, inertia: 0.6, limit: 1.4 } });
  let peak = 0;
  for (let k = 1; k <= 240; k++) {
    const t = k / 60;
    // (a footfall: the body dips 1.5 px and comes back in a tenth of a second)
    const y = t > 0.2 && t < 0.3 ? 1.5 * Math.sin(((t - 0.2) / 0.1) * Math.PI) : 0;
    sw.step(1 / 60, { belly: { root: [0, y] } });
    const [dx, dy] = sw.out('belly');
    peak = Math.max(peak, Math.hypot(dx, dy));
    assert.ok(Math.hypot(dx, dy) <= 1.4 + 1e-9);
  }
  assert.ok(peak > 0.05, 'it felt the footfall');
  assert.ok(sw.settled());
});
