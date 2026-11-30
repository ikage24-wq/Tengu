// Rig 2's feet in the world (docs/rigging.md sections 5 and 9b, 2026-11-30): a planted foot never slides,
// walking, lunging, stopping or turning round; slow walking lifts one leg at a time in a wave and quick
// walking steps in sets; stopped, the feet settle home; held up by a pose, a foot is carried and set down
// on its home; the same at 30 and 144 frames a second; a teleport starts afresh.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFeet, gait8, gait6, gait4, boneParts, chainFrames, chainList } from '../src/render/rig2/legs.js';

// An eight-legged body: four a side, fanned out ahead and behind.
const LEGS = [];
for (const side of [1, -1]) for (let i = 0; i < 4; i++) LEGS.push({ side, i });
const homes = LEGS.map(({ side, i }) => [[11, 5, -3, -10][i], side * [3.4, 5.2, 5.2, 3.6][i]]);
const make = (extra = {}) => makeFeet({ homes, ...gait8(LEGS), waveDuty: 0.84, fastDuty: 0.55, pace: [10, 24], stance: 7, reach: 7.5, lift: 3, swing: [0.11, 0.32], settle: 0.6, ...extra });

// Runs a script of the body's travel at a frame rate; every frame, each foot's state.
function run(feet, fps, script, T) {
  const out = [];
  const dt = 1 / fps;
  let t = 0;
  let x = 0;
  let dir = 1;
  while (t < T - 1e-9) {
    t += dt;
    const s = script(t, dt, x, dir);
    x = s.x ?? x;
    dir = s.dir ?? dir;
    feet.step(dt, { x, dir, ahead: s.ahead ?? 0, free: s.free, hold: s.hold });
    out.push({ t, x, dir, feet: LEGS.map((_, i) => feet.foot(i)) });
  }
  return out;
}
const walkAt = (v, from = 0, to = 99) => (t, dt, x) => ({ x: t > from && t < to ? x + v * dt : x });

test('a planted foot never moves in the world: walking, quick, and stopping', () => {
  for (const v of [6, 18, 40]) {
    const f = run(make(), 60, walkAt(v, 0.3, 2.6), 4);
    let planted = 0;
    for (let k = 1; k < f.length; k++) {
      for (let i = 0; i < LEGS.length; i++) {
        const a = f[k - 1].feet[i];
        const b = f[k].feet[i];
        if (!(a.planted && b.planted)) continue;
        planted++;
        assert.ok(Math.abs(b.x - a.x) < 1e-9 && Math.abs(b.b - a.b) < 1e-9, `foot ${i} slid at ${v} px/s, t ${f[k].t.toFixed(2)}`);
      }
    }
    assert.ok(planted > 200, 'feet were down most of the time');
  }
});

test('every foot keeps up: never left further than its reach from its home', () => {
  for (const v of [6, 18, 40, 70]) {
    const feet = make();
    const f = run(feet, 60, walkAt(v, 0.2, 3), 4);
    for (const fr of f) {
      fr.feet.forEach((p, i) => {
        const hx = fr.x + homes[i][0];
        assert.ok(Math.abs(p.x - hx) < 7.5 * 1.45, `foot ${i} ${Math.abs(p.x - hx).toFixed(2)} px from home at ${v} px/s`);
      });
    }
  }
});

test('slow walking lifts one leg at a time in a wave; quick walking steps in sets of four', () => {
  const most = (v) => {
    const f = run(make(), 120, walkAt(v), 4);
    let top = 0;
    const counts = [];
    for (const fr of f.filter((q) => q.t > 2.2)) {
      const up = fr.feet.filter((p) => p.swing > 0.15 && p.swing < 0.85).length;
      top = Math.max(top, up);
      counts.push(up);
    }
    return { top, mean: counts.reduce((s, c) => s + c, 0) / counts.length };
  };
  const slow = most(5);
  const quick = most(40);
  assert.ok(slow.top <= 1, `slow: at most one leg well up at a time (${slow.top})`);
  assert.ok(quick.top >= 3, `quick: sets of legs up together (${quick.top})`);
  assert.ok(quick.mean > slow.mean * 2, 'more legs up at once, quick');
});

test('stopping: the feet settle home, one at a time, and then stay still', () => {
  const feet = make();
  const f = run(feet, 60, walkAt(30, 0, 1.3), 4);
  const end = f[f.length - 1];
  end.feet.forEach((p, i) => {
    assert.ok(Math.abs(p.x - (end.x + homes[i][0])) <= 0.6 + 1e-6, `foot ${i} settled home`);
    assert.ok(p.planted, `foot ${i} down`);
  });
  for (const fr of f.filter((q) => q.t > 1.75)) assert.ok(fr.feet.filter((p) => p.swing >= 0).length <= 1, 'settle steps one at a time');
});

test('turning round mirrors the feet about the body and they patter in place, never sliding', () => {
  const feet = make();
  const f = run(feet, 60, (t, dt, x, dir) => ({ x: t < 1 ? x + 20 * dt : x, dir: t > 3 ? -1 : 1 }), 5);
  const before = f.filter((q) => q.t <= 3).pop();
  const after = f.find((q) => q.t > 3);
  for (let i = 0; i < LEGS.length; i++) {
    const relB = before.feet[i].x - before.x;
    const relA = after.feet[i].x - after.x;
    assert.ok(Math.abs(relA + relB) < 0.2, `foot ${i} mirrored (${relB.toFixed(2)} -> ${relA.toFixed(2)})`);
  }
  // the patter: every foot lifted once after the turn
  const lifted = new Set();
  for (const fr of f.filter((q) => q.t > 3)) fr.feet.forEach((p, i) => p.swing >= 0 && lifted.add(i));
  assert.equal(lifted.size, LEGS.length);
  const end = f[f.length - 1];
  end.feet.forEach((p, i) => assert.ok(Math.abs(-(p.x - end.x) - homes[i][0]) < 0.7, `foot ${i} home after the turn`));
});

test('a foot held up by a pose is carried, then set down on its home', () => {
  const feet = make();
  const free = (t) => LEGS.map((_, i) => (i === 0 && t > 0.5 && t < 1.2 ? 1 : 0));
  const f = run(feet, 60, (t, dt, x) => ({ x: x + 12 * dt, free: free(t) }), 1.6);
  const held = f.filter((q) => q.t > 0.6 && q.t < 1.1);
  for (const fr of held) {
    assert.ok(fr.feet[0].free, 'carried');
    assert.ok(Math.abs(fr.feet[0].x - (fr.x + homes[0][0])) < 1e-6, 'on its home as it is carried');
  }
  const let_ = f.find((q) => q.t > 1.21);
  assert.ok(let_.feet[0].planted || let_.feet[0].swing >= 0, 'down again');
});

test('a lunge (the body darting ahead on its own) makes the feet step, never slide', () => {
  const feet = make();
  let ahead = 0;
  const f = run(feet, 60, (t) => {
    ahead = t > 0.5 && t < 0.8 ? ((t - 0.5) / 0.3) * 14 : t >= 0.8 ? 14 : 0;
    return { x: 0, ahead };
  }, 2.5);
  for (let k = 1; k < f.length; k++) {
    for (let i = 0; i < LEGS.length; i++) {
      const a = f[k - 1].feet[i];
      const b = f[k].feet[i];
      if (a.planted && b.planted) assert.ok(Math.abs(b.x - a.x) < 1e-9, 'no slide on a lunge');
    }
  }
  const end = f[f.length - 1];
  end.feet.forEach((p, i) => assert.ok(Math.abs(p.x - (14 + homes[i][0])) < 0.7, `foot ${i} caught up with the body`));
});

test('the same steps at 30 and 144 frames a second', () => {
  // (the travel a smooth function of the time, so both see the same body at the same moment)
  const at = (t) => 20 * Math.max(0, Math.min(t - 0.3, 1.7)) - 20 * (0.5 / Math.PI) * Math.sin(Math.PI * Math.min(1, Math.max(0, t - 0.3) / 0.5)) * (t < 0.8 ? 1 : 0);
  const script = (t) => ({ x: at(t) });
  const a = run(make(), 30, script, 3);
  const b = run(make(), 144, script, 3);
  let worst = 0;
  for (const fa of a) {
    const fb = b.reduce((best, q) => (Math.abs(q.t - fa.t) < Math.abs(best.t - fa.t) ? q : best));
    fa.feet.forEach((p, i) => (worst = Math.max(worst, Math.hypot(p.x - fb.feet[i].x, p.y - fb.feet[i].y))));
  }
  assert.ok(worst < 1.2, `feet within a pixel or so (${worst.toFixed(2)})`);
});

test('a teleport and the rest pose put every foot on its home', () => {
  const feet = make();
  run(feet, 60, walkAt(25), 1);
  feet.step(1 / 60, { x: 500, dir: 1 });
  for (let i = 0; i < LEGS.length; i++) assert.ok(Math.abs(feet.foot(i).x - (500 + homes[i][0])) < 1e-6);
  feet.step(1 / 60, { x: 503, dir: 1, hold: true });
  for (let i = 0; i < LEGS.length; i++) assert.ok(Math.abs(feet.foot(i).x - (503 + homes[i][0])) < 1e-6 && feet.foot(i).planted);
});

test('the gaits: six legs in tripods, four in diagonal pairs', () => {
  const six = [];
  for (const side of [1, -1]) for (let i = 0; i < 3; i++) six.push({ side, i });
  const g6 = gait6(six);
  const setOf = (o) => Math.round(o * 2) % 2;
  assert.deepEqual(six.map((_, k) => setOf(g6.fast[k])), [0, 1, 0, 1, 0, 1]);
  assert.equal(new Set(g6.wave.map((o) => o.toFixed(3))).size, 6, 'one at a time');
  const four = [];
  for (const side of [1, -1]) for (let i = 0; i < 2; i++) four.push({ side, i });
  const g4 = gait4(four);
  assert.deepEqual(four.map((_, k) => setOf(g4.fast[k])), [0, 1, 1, 0]);
});

test('bones: a chain of frames turns into parts whose matrices give the frames back', () => {
  const pts = [[2, 3], [6, 1], [9, 4], [10, 9]];
  const frames = chainFrames({ body: [1, 1, 0.3] }, 'leg', pts);
  const parts = boneParts([['body', null], ...chainList('leg', 4, 'body')], () => frames);
  const by = Object.fromEntries(parts.map((p) => [p.name, p]));
  const mats = {};
  const matOf = (name) => {
    if (mats[name]) return mats[name];
    const p = by[name];
    const base = p.parent ? matOf(p.parent) : [1, 0, 0, 1, 0, 0];
    const [x, y] = p.at({}, {});
    const r = p.rot({}, {});
    const [A, B, C, D, E, F] = base;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return (mats[name] = [A * c + C * s, B * c + D * s, -A * s + C * c, -B * s + D * c, A * x + C * y + E, B * x + D * y + F]);
  };
  for (const [name, fr] of Object.entries(frames)) {
    const M = matOf(name);
    assert.ok(Math.hypot(M[4] - fr[0], M[5] - fr[1]) < 1e-9, `${name} joint`);
    assert.ok(Math.abs(Math.atan2(M[1], M[0]) - fr[2]) < 1e-9, `${name} turn`);
  }
});
