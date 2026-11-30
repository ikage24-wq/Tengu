// Rig 2's long hair (docs/rigging.md sections 8 and 11b, 2026-11-30): ponytails and braids as strands on the
// fixed clock (rig2/strand.js), kept inextensible by Dynamic Follow-the-Leader and in their styled shape by
// shape matching. A strand must be deterministic; look the same at 30, 60 and 144 frames a second (each
// point within half a pixel); never stretch; never pass into the head, back or shoulders; never turn past
// its drawn range (it stirs, it never flops); hold its drawn shape standing; settle; survive a lag spike;
// start afresh on a teleport; replay a baked take exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeStrands } from '../src/render/rig2/strand.js';
import { clearance } from '../src/render/rig2/clothkit.js';

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));

// A kid-sized head (radius 7 about its middle, turning about the neck) with a long ponytail tied at the
// back of the crown: out behind, then falling down the back; three guides (its middle and its two sides).
const C = [0.5, -28.7];
const NECK = [0.48, -21];
const polar = (deg, r) => [C[0] + Math.cos((deg * Math.PI) / 180) * r, C[1] + Math.sin((deg * Math.PI) / 180) * r];
const MID = [[232, 6.2], [222, 8.8], [205, 9.8], [188, 10.4], [172, 10.6], [158, 10.8], [146, 11.4], [136, 12.4]].map(([a, r]) => polar(a, r));
const sideOf = (s) =>
  MID.map((p, i) => {
    const q = MID[Math.min(MID.length - 1, i + 1)];
    const b = MID[Math.max(0, i - 1)];
    const d = Math.hypot(q[0] - b[0], q[1] - b[1]);
    const w = i === 0 ? 0.5 : 0.8 * (1 - 0.6 * (i / (MID.length - 1)) ** 2);
    return [p[0] - ((q[1] - b[1]) / d) * w * s, p[1] + ((q[0] - b[0]) / d) * w * s];
  });
const TAIL = { guides: [sideOf(1), MID, sideOf(-1)], bone: 'head', fixed: 1, collide: ['head', 'back', 'shoulders'], thick: 0.6 };
// The head nodding and turning about the neck while the body walks 40 px (eased), bobbing, then still.
const env = (t) => (t < 1.2 ? Math.sin((Math.PI * t) / 1.2) ** 2 : 0);
function headM(a, dy) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  // (turned by `a` about the neck, lifted by dy)
  return [c, s, -s, c, NECK[0] - c * NECK[0] + s * NECK[1], NECK[1] - s * NECK[0] - c * NECK[1] + dy];
}
const ap = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
function frameAt(t, { tip = 0 } = {}) {
  const e = env(t);
  const dy = 0.5 * e * Math.sin(t * 9);
  const M = headM(0.25 * e * Math.sin(t * 6) + tip, dy);
  return {
    bones: { head: M },
    colliders: { head: [...ap(M, C), 7], back: [0.17, -20 + dy, 0.18, -15.8 + dy, 3.6], shoulders: [-4.2, -18.3 + dy, 4.6, -18.4 + dy, 1.2] },
    origin: [40 * smooth(t / 1.2), 0],
    sx: 1,
  };
}
function run(fps, secs, frame = frameAt, def = TAIL) {
  const s = makeStrands(def);
  s.bind(frame(0));
  const out = [];
  const dt = 1 / fps;
  const n = Math.round(secs * fps);
  for (let k = 1; k <= n; k++) {
    const f = frame(k * dt);
    s.step(dt, f);
    out.push({ t: k * dt, g: s.guides(), f });
  }
  return { s, out };
}
const sampleAt = (ref, t) => {
  const j = ref.findIndex((r) => r.t >= t - 1e-9);
  if (j <= 0) return ref[Math.max(0, j)].g;
  const a = ref[j - 1];
  const b = ref[j];
  const u = (t - a.t) / (b.t - a.t);
  return a.g.map((gd, k) => gd.map((p, i) => [p[0] + (b.g[k][i][0] - p[0]) * u, p[1] + (b.g[k][i][1] - p[1]) * u]));
};
// Every check that must hold on every frame drawn.
function checkFrame(s, gs, f, label, { lenTol = 0.02, squash = lenTol, range = true } = {}) {
  const a = Math.atan2(f.bones.head[1], f.bones.head[0]);
  gs.forEach((pts, k) => {
    const rest = s.restGuides[k];
    for (let i = 0; i < pts.length; i++) {
      assert.ok(Number.isFinite(pts[i][0]) && Number.isFinite(pts[i][1]), `${label}: finite`);
      if (i === 0) continue;
      const L = s.lengths[k][i];
      const len = dist(pts[i], pts[i - 1]);
      assert.ok(len <= L * (1 + lenTol) && len >= L * (1 - squash), `${label}: guide ${k} segment ${i} keeps its length (${len.toFixed(3)} vs ${L.toFixed(3)})`);
      for (const name of TAIL.collide) assert.ok(clearance(pts[i][0], pts[i][1], f.colliders[name]) >= 0, `${label}: guide ${k} point ${i} outside ${name}`);
      const way0 = Math.atan2(rest[i][1] - rest[i - 1][1], rest[i][0] - rest[i - 1][0]);
      const way = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      const lim = s.settings.limit + (s.settings.limitTip - s.settings.limit) * (i / (pts.length - 1));
      if (range) assert.ok(Math.abs(wrap(way - way0 - a)) <= lim + 0.03, `${label}: guide ${k} segment ${i} within its range (${wrap(way - way0 - a).toFixed(3)} > ${lim.toFixed(3)})`);
    }
  });
}

test('the ponytail rests where it is drawn', () => {
  for (const [k, gd] of TAIL.guides.entries()) {
    for (let i = 1; i < gd.length; i++) {
      for (const name of TAIL.collide) assert.ok(clearance(gd[i][0], gd[i][1], frameAt(0).colliders[name]) >= TAIL.thick, `drawn clear of ${name}: guide ${k} point ${i}`);
    }
  }
  const s = makeStrands(TAIL);
  s.bind(frameAt(0));
  for (let k = 0; k < 90; k++) s.step(1 / 60, frameAt(0));
  s.guides().forEach((pts, k) => pts.forEach((p, i) => assert.ok(dist(p, TAIL.guides[k][i]) < 0.05, `guide ${k} point ${i}`)));
  assert.ok(s.settled(0.05));
});

test('strands are deterministic', () => {
  assert.deepEqual(run(60, 2).out.map((r) => r.g), run(60, 2).out.map((r) => r.g));
});

test('strands look the same at 30, 60 and 144 frames a second (each point within half a pixel)', () => {
  const ref = run(144, 2.5).out;
  for (const fps of [30, 60]) {
    let worst = 0;
    for (const { t, g } of run(fps, 2.5).out) {
      if (t > ref.at(-1).t) break;
      const r = sampleAt(ref, t);
      g.forEach((pts, k) => pts.forEach((p, i) => (worst = Math.max(worst, dist(p, r[k][i])))));
    }
    assert.ok(worst <= 0.5, `${fps} fps: worst ${worst.toFixed(3)} px`);
  }
});

test('it stirs with the walk and the nods, never stretching, never into the head, back or shoulders, never past its range', () => {
  const { s, out } = run(60, 3);
  let stir = 0;
  for (const { t, g, f } of out) {
    checkFrame(s, g, f, `t ${t.toFixed(3)}`);
    // (how far the tip strays from where the drawn shape on the head would put it)
    const tip = ap(f.bones.head, TAIL.guides[1].at(-1));
    stir = Math.max(stir, dist(g[1].at(-1), tip));
  }
  assert.ok(stir > 0.4, `it stirs (${stir.toFixed(2)} px)`);
});

test('shaken hard, it never passes into the body or comes apart', () => {
  // (thrown about 30 px at 6 Hz in a gusting wind, the head jolting up and down and nodding fast through
  // the rig's whole range: flung into the corner of the back and a shoulder it may be pinched there for a
  // frame or two, the body winning: a touch short, never through it)
  const shake = (t) => {
    const dy = Math.sin(t * 23) * 1.5;
    const M = headM(0.25 * Math.sin(t * 9), dy);
    return {
      bones: { head: M },
      colliders: { head: [...ap(M, C), 7], back: [0.17, -20 + dy, 0.18, -15.8 + dy, 3.6], shoulders: [-4.2, -18.3 + dy, 4.6, -18.4 + dy, 1.2] },
      origin: [Math.sin(t * 38) * 30, Math.cos(t * 31) * 20],
      sx: 1,
      wind: 600 * Math.sin(t * 2),
    };
  };
  const { s, out } = run(60, 3, shake);
  for (const { t, g, f } of out) checkFrame(s, g, f, `t ${t.toFixed(3)}`, { lenTol: 0.02, squash: 0.25, range: false });
});

test('pinched with no room at all, the body wins; freed, it is whole again', () => {
  // (the head thrown back 0.6 rad and down onto the shoulders: no room left between them for the hair)
  const pinch = (t) => {
    const k = t < 1 ? Math.sin((Math.PI * t) / 2) ** 2 : t < 2 ? 1 : Math.max(0, 1 - (t - 2));
    const dy = 2.5 * k;
    const M = headM(-0.6 * k, dy);
    return { bones: { head: M }, colliders: { head: [...ap(M, C), 7], back: [0.17, -20, 0.18, -15.8, 3.6], shoulders: [-4.2, -18.3, 4.6, -18.4, 1.2] }, origin: [0, 0], sx: 1 };
  };
  const { s, out } = run(60, 4.5, pinch);
  for (const { t, g, f } of out) {
    for (const pts of g) for (let i = 1; i < pts.length; i++) for (const name of TAIL.collide) assert.ok(clearance(pts[i][0], pts[i][1], f.colliders[name]) >= 0, `t ${t.toFixed(2)}: outside ${name}`);
  }
  const end = out.at(-1);
  checkFrame(s, end.g, end.f, 'freed');
});

test('the head tipped, the hair falls back toward world-down, within its range', () => {
  const s = makeStrands(TAIL);
  s.bind(frameAt(0));
  const tipped = frameAt(0, { tip: 0.4 });
  for (let k = 0; k < 240; k++) s.step(1 / 60, tipped);
  const g = s.guides();
  checkFrame(s, g, tipped, 'tipped');
  // (styled, the tip would turn with the head; it hangs back from there toward world-down)
  const styled = ap(tipped.bones.head, TAIL.guides[1].at(-1));
  const root = g[1][0];
  const turned = Math.atan2(g[1].at(-1)[1] - root[1], g[1].at(-1)[0] - root[0]) - Math.atan2(styled[1] - root[1], styled[0] - root[0]);
  assert.ok(wrap(turned) < -0.05, `it hangs back (${wrap(turned).toFixed(3)} rad)`);
});

test('strands settle once the body stops', () => {
  const { s } = run(60, 1.2 + 2.5);
  assert.ok(s.settled(0.05));
});

test('strands survive a lag spike', () => {
  const s = makeStrands(TAIL);
  s.bind(frameAt(0));
  let t = 0;
  for (let k = 0; k < 200; k++) {
    const dt = k === 60 ? 0.6 : k === 61 ? 0.35 : 1 / 60;
    t += dt;
    const f = frameAt(t % 1.2);
    s.step(dt, f);
    checkFrame(s, s.guides(), f, `frame ${k}`, { lenTol: 0.05 });
  }
});

test('a teleport starts the strands afresh, never flung', () => {
  const s = makeStrands(TAIL);
  s.bind(frameAt(0));
  const still = s.guides();
  for (let k = 1; k <= 50; k++) s.step(1 / 60, frameAt(k / 60));
  s.step(1 / 60, { ...frameAt(0), origin: [900, 0] });
  s.guides().forEach((pts, k) => pts.forEach((p, i) => assert.ok(dist(p, still[k][i]) < 1e-9, `guide ${k} point ${i}`)));
  assert.ok(s.settled(1e-9));
});

test('a baked take of the strands plays back exactly', () => {
  const s = makeStrands(TAIL);
  s.bind(frameAt(0));
  s.record();
  const live = [];
  for (let k = 1; k <= 150; k++) {
    s.step(1 / 60, frameAt(k / 60));
    live.push(s.guides());
  }
  const take = s.bake();
  const s2 = makeStrands(TAIL);
  s2.bind(frameAt(0));
  s2.play(take);
  for (let k = 1; k <= 150; k++) {
    s2.step(1 / 60, frameAt(k / 60));
    s2.guides().forEach((pts, j) => pts.forEach((p, i) => assert.ok(dist(p, live[k - 1][j][i]) < 1e-9, `frame ${k} guide ${j} point ${i}`)));
  }
});

test('a braid on one guide with a tie: its tied points ride the head exactly', () => {
  const s = makeStrands({ ...TAIL, guides: [MID], fixed: 2 });
  s.bind(frameAt(0));
  for (let k = 1; k <= 90; k++) {
    const f = frameAt(k / 60);
    s.step(1 / 60, f);
    const g = s.guide(0);
    for (let i = 0; i < 2; i++) assert.ok(dist(g[i], ap(f.bones.head, MID[i])) < 1e-9, `tied point ${i} on the head`);
  }
});
