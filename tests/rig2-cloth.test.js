// Rig 2's cloth (docs/rigging.md section 11b, 2026-11-30): position-based cloth on the fixed 120 Hz clock
// (rig2/cloth.js). It must be deterministic; look the same at 30, 60 and 144 frames a second (each point
// within half a pixel); never stretch past its long-range limits; never pass through a collider; settle once
// the body stops; survive a lag spike; start afresh on a teleport instead of being flung; replay a baked take
// exactly; keep its stiffness whatever the step (XPBD); hold its drawn rest shape when standing; and a cape's
// fan keeps it from flying out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCloth } from '../src/render/rig2/cloth.js';
import { STEP, clearance } from '../src/render/rig2/clothkit.js';

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// A panel like a cape or a skirt's side: 4 columns of 8 points hanging from a bar on the body's chest bone;
// its front column kept out of a swinging leg, its back column out of the body.
const PANEL = {
  rows: 8,
  cols: 4,
  rest: (r, c) => [-3 + c * 2, -20 + r * 1.75],
  bone: () => 'chest',
  pin: (r) => (r === 0 ? 1 : 0),
  collide: (r, c) => (c === 3 ? ['leg'] : c === 0 ? ['body'] : null),
};
// The body walks right 40 px in 1.2 s (eased), bobbing and swinging its leg as it goes, then stands still.
const env = (t) => (t < 1.2 ? Math.sin((Math.PI * t) / 1.2) ** 2 : 0);
function frameAt(t, extra = {}) {
  const e = env(t);
  const a = 0.6 * e * Math.sin(t * 5.2);
  return {
    bones: { chest: [1, 0, 0, 1, 0, 0.4 * e * Math.sin(t * 9)] },
    colliders: { leg: [1, -12, 1 + Math.sin(a) * 8, -12 + Math.cos(a) * 8, 1.6], body: [-6, -14, 2] },
    origin: [40 * smooth(t / 1.2), 0],
    sx: 1,
    ...extra,
  };
}
function run(fps, secs, def = PANEL, frame = frameAt) {
  const cl = makeCloth(def);
  cl.bind(frame(0));
  const out = [];
  const dt = 1 / fps;
  const n = Math.round(secs * fps);
  for (let k = 1; k <= n; k++) {
    const f = frame(k * dt);
    cl.step(dt, f);
    out.push({ t: k * dt, pts: cl.points(), f });
  }
  return { cl, out };
}
// (the 144 run's points at time t, eased between its frames)
const sampleAt = (ref, t) => {
  let j = ref.findIndex((r) => r.t >= t - 1e-9);
  if (j <= 0) return ref[Math.max(0, j)].pts;
  const a = ref[j - 1];
  const b = ref[j];
  const u = (t - a.t) / (b.t - a.t);
  return a.pts.map((p, i) => [p[0] + (b.pts[i][0] - p[0]) * u, p[1] + (b.pts[i][1] - p[1]) * u]);
};

test('cloth is deterministic', () => {
  const a = run(60, 2).out.map((r) => r.pts);
  const b = run(60, 2).out.map((r) => r.pts);
  assert.deepEqual(a, b);
});

test('cloth looks the same at 30, 60 and 144 frames a second (each point within half a pixel)', () => {
  const ref = run(144, 2.5).out;
  for (const fps of [30, 60]) {
    let worst = 0;
    for (const { t, pts } of run(fps, 2.5).out) {
      if (t > ref.at(-1).t) break;
      const r = sampleAt(ref, t);
      for (let i = 0; i < pts.length; i++) worst = Math.max(worst, dist(pts[i], r[i]));
    }
    assert.ok(worst <= 0.5, `${fps} fps: worst ${worst.toFixed(3)} px`);
  }
});

test('cloth moves: the walk swings it and the leg lifts its front edge', () => {
  const { out } = run(60, 2.5);
  const rest = out[0].pts;
  let swing = 0;
  let lift = 0;
  for (const { pts } of out) {
    swing = Math.max(swing, dist(pts[7 * 4], rest[7 * 4]));
    lift = Math.max(lift, rest[7 * 4 + 3][1] - pts[7 * 4 + 3][1]);
  }
  assert.ok(swing > 0.5, `the hem swings (${swing.toFixed(2)} px)`);
  assert.ok(lift > 0.3, `the front edge is lifted by the leg (${lift.toFixed(2)} px)`);
});

// Every check that must hold on every frame drawn: tethers (no stretch past the long-range limit), the
// edges' stretch, every collider kept out.
function checkFrame(cl, pts, f, label) {
  for (const p of pts) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${label}: finite`);
  for (const [i, p, L] of cl.tethers) assert.ok(dist(pts[i], pts[p]) <= L + 0.02, `${label}: point ${i} within its reach of pin ${p} (${dist(pts[i], pts[p]).toFixed(3)} > ${L.toFixed(3)})`);
  let stretch = 0;
  for (const [i, j, L] of cl.edges) stretch = Math.max(stretch, dist(pts[i], pts[j]) / L);
  for (let i = 0; i < pts.length; i++) {
    for (const name of cl.hits[i] ?? []) {
      const col = f.colliders?.[name];
      if (col) assert.ok(clearance(pts[i][0], pts[i][1], col) >= 0, `${label}: point ${i} outside ${name} (${clearance(pts[i][0], pts[i][1], col).toFixed(3)})`);
    }
  }
  return stretch;
}

test('cloth never stretches past its limits or passes through a collider, even shaken hard', () => {
  // (the body shaken hard: the space thrown about 30 px at 6 Hz, the chest jerking and turning, the leg
  // kicking from its hip; the leg and the body ride the chest, as a rig's colliders ride its bones)
  const shake = (t) => {
    const a = 1.1 * Math.sin(t * 11);
    const r = 0.3 * Math.sin(t * 7);
    const M = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), Math.sin(t * 13) * 2, Math.cos(t * 17) * 2];
    const P = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
    return {
      bones: { chest: M },
      colliders: { leg: [...P(1, -12), ...P(1 + Math.sin(a) * 8, -12 + Math.cos(a) * 8), 1.6], body: [...P(-6, -14), 2] },
      origin: [Math.sin(t * 38) * 30, Math.cos(t * 31) * 20],
      sx: 1,
      wind: 300 * Math.sin(t * 3),
    };
  };
  const { cl, out } = run(60, 3, PANEL, shake);
  let stretch = 0;
  for (const { t, pts, f } of out) stretch = Math.max(stretch, checkFrame(cl, pts, f, `t ${t.toFixed(3)}`));
  // (thrown about at 70 times gravity an edge may give a little; the long-range limits never do)
  assert.ok(stretch < 1.35, `edges stretch at most 35% even shaken this hard (${stretch.toFixed(3)})`);
});

test('walking with a swinging leg, the edges barely stretch', () => {
  const { cl, out } = run(60, 2.5);
  let stretch = 0;
  for (const { t, pts, f } of out) stretch = Math.max(stretch, checkFrame(cl, pts, f, `t ${t.toFixed(3)}`));
  assert.ok(stretch < 1.05, `at most 5% (${stretch.toFixed(3)})`);
});

test('cloth survives a lag spike', () => {
  const cl = makeCloth(PANEL);
  cl.bind(frameAt(0));
  let t = 0;
  for (let k = 0; k < 200; k++) {
    const dt = k === 60 ? 0.6 : k === 61 ? 0.35 : 1 / 60;
    t += dt;
    const f = frameAt(t % 1.2);
    cl.step(dt, f);
    checkFrame(cl, cl.points(), f, `frame ${k}`);
  }
});

test('cloth settles once the body stops', () => {
  const { cl } = run(60, 1.2 + 2.5);
  assert.ok(cl.settled(0.05), 'every point still (under 0.05 px a second) within 2.5 s of stopping');
});

test('a teleport starts it afresh where the body is, never flung', () => {
  const cl = makeCloth(PANEL);
  cl.bind(frameAt(0));
  const still = cl.points();
  for (let k = 1; k <= 50; k++) cl.step(1 / 60, frameAt(k / 60));
  const far = { ...frameAt(0), origin: [900, 0] };
  cl.step(1 / 60, far);
  const pts = cl.points();
  for (let i = 0; i < pts.length; i++) assert.ok(dist(pts[i], still[i]) < 1e-9, `point ${i} back at its settled place`);
  for (let i = 0; i < pts.length; i++) assert.ok(cl.speed(i) < 1e-9, 'and still');
  cl.step(1 / 60, far);
  for (const p of cl.points()) assert.ok(Number.isFinite(p[0]));
});

test('a baked take plays back exactly', () => {
  const cl = makeCloth(PANEL);
  cl.bind(frameAt(0));
  cl.record();
  const live = [];
  for (let k = 1; k <= 150; k++) {
    cl.step(1 / 60, frameAt(k / 60));
    live.push(cl.points());
  }
  const take = cl.bake();
  const cl2 = makeCloth(PANEL);
  cl2.bind(frameAt(0));
  cl2.play(take);
  for (let k = 1; k <= 150; k++) {
    cl2.step(1 / 60, frameAt(k / 60));
    const pts = cl2.points();
    for (let i = 0; i < pts.length; i++) assert.ok(dist(pts[i], live[k - 1][i]) < 1e-9, `frame ${k} point ${i}`);
  }
});

test("XPBD: a soft cloth's stiffness doesn't change with the step", () => {
  // (a strip of soft stretch hanging under gravity: its sag is the same with 2 or 8 substeps)
  const strip = (substeps) => {
    const cl = makeCloth({ rows: 10, cols: 2, rest: (r, c) => [c * 2, r * 1.5], pin: (r) => (r === 0 ? 1 : 0), stretch: 0.0004, compress: 0.0004, lra: 3, substeps, calibrate: 0 });
    cl.bind({});
    for (let k = 0; k < 300; k++) cl.step(1 / 60, {});
    return cl.points()[19][1];
  };
  const a = strip(2);
  const b = strip(8);
  assert.ok(a > 13.5 + 0.3, `it does sag (${a.toFixed(3)})`);
  assert.ok(Math.abs(a - b) < 0.02 * (a - 13.5), `sag with 2 substeps ${(a - 13.5).toFixed(3)} vs 8 ${(b - 13.5).toFixed(3)}`);
});

test('held points are calibrated: the drawn rest shape is where the cloth rests', () => {
  // (a flared skirt: its top pinned, the next rows held by softer and softer pins, the hem free)
  const def = {
    rows: 5,
    cols: 5,
    rest: (r, c) => [(c - 2) * (2 + r * 0.25), r * 1.4],
    pin: (r) => [1, 0.7, 0.45, 0.3, 0][r],
  };
  const cl = makeCloth(def);
  cl.bind({});
  const pts = cl.points();
  for (let r = 1; r < 4; r++) for (let c = 0; c < 5; c++) assert.ok(dist(pts[r * 5 + c], def.rest(r, c)) < 0.05, `held point ${r},${c} rests where drawn`);
  for (let k = 0; k < 120; k++) cl.step(1 / 60, {});
  assert.ok(cl.settled(0.05), 'and stays put standing');
});

test("a cape's fan keeps it from flying out, however hard the wind", () => {
  // (a cape behind a body facing right: it may swing in toward the body (-), but out (+) only 0.35 rad)
  const fan = [-1.2, 0.35];
  const def = { rows: 7, cols: 3, rest: (r, c) => [-1 - c * 1.5 - r * 0.25, -18 + r * 2], bone: () => 'chest', pin: (r) => (r === 0 ? 1 : 0), fan };
  const cl = makeCloth(def);
  cl.bind({ chest: [1, 0, 0, 1, 0, 0] });
  for (let k = 1; k <= 300; k++) {
    cl.step(1 / 60, { bones: { chest: [1, 0, 0, 1, 0, 0] }, wind: -2400, origin: [k * 0.9, 0], sx: 1 });
    const pts = cl.points();
    for (let i = 3; i < pts.length; i++) {
      const p = cl.anchor[i];
      const r0 = def.rest(Math.floor(i / 3), i % 3);
      const a0 = def.rest(Math.floor(p / 3), p % 3);
      const ref = Math.atan2(r0[1] - a0[1], r0[0] - a0[0]);
      const ph = Math.atan2(pts[i][1] - pts[p][1], pts[i][0] - pts[p][0]) - ref;
      const w = Math.atan2(Math.sin(ph), Math.cos(ph));
      assert.ok(w <= fan[1] + 0.01, `point ${i} swings out ${w.toFixed(3)} rad at most ${fan[1]}`);
    }
  }
});

test('turning round never jumps the cloth', () => {
  const cl = makeCloth({ ...PANEL, turn: 25 });
  cl.bind(frameAt(0));
  let prev = cl.points();
  for (let k = 1; k <= 120; k++) {
    const f = { ...frameAt(0), sx: k > 40 ? -1 : 1 };
    cl.step(1 / 60, f);
    const pts = cl.points();
    for (let i = 0; i < pts.length; i++) assert.ok(dist(pts[i], prev[i]) < 0.6, `frame ${k} point ${i} moved ${dist(pts[i], prev[i]).toFixed(3)}`);
    prev = pts;
  }
});

test('the clock: steps are fixed, a frame of no time takes none, a long one is clamped', () => {
  const cl = makeCloth({ rows: 3, cols: 2, rest: (r, c) => [c, r], pin: (r) => (r === 0 ? 1 : 0) });
  cl.bind({});
  cl.record();
  cl.step(0, {});
  cl.step(STEP * 3, {});
  cl.step(5, {});
  assert.equal(cl.bake().length, 1 + 3 + 12);
});
