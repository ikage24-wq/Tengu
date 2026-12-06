// The pack's sleeping wolves on Moonlit Ridge (render/moonlitridge/index.js), live puppets on the creature rig
// (render/mobs/rig.js) like the island's farm animals (render/farmrigs.js): every part drawn once as its own crisp
// cel-shaded sprite and placed each frame, the loose bits (ears, tail, ruff) on springs, only the outer edge outlined.
// Nothing squashed or stretched: all motion is parts turning and moving, smooth with a light bounce.
//
//   a round lavender wolf with a cream muzzle and chest, a fluffy ruff and a big plume of a tail, curled up asleep
//   with its chin on its paws. Its side rises and falls; an ear flicks now and then; the tail tip sweeps. When you come
//   near it lifts its head, peeks at you with one sleepy eye, and settles back down. One of them (the sulky one left in
//   the den) hugs a pink hot-water bottle and frowns in its sleep.
//
// `drawWolf(ctx, wolf, x, y, time)` draws one with its belly on the floor at (x, y); wolf = { seed, dir, near (0 .. 1,
// how near you are), bottle }.
import { E, T, F, stroke } from '../mobs/kit.js';
import { ramp, crescent, shine } from '../mobs/meadow.js';
import { part, partBare, outerOutline, makeRig, spring, smooth, clamp, TAU } from '../mobs/rig.js';
import { sprite } from '../pixel.js';

const D2R = Math.PI / 180;
const INK = '#3e3668';
const FUR = ramp('#c4c0ea', { step: 9, turn: 14 });
const CREAM = ramp('#f8f4ff', { step: 6, turn: 16 });
const EARIN = '#f6b8cc';
const line = (pts, w, c) => stroke(pts, w, c);
const arcPts = (cx, cy, rx, ry, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * D2R;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const hold = (u, a, b, c, d) => (u < a || u > d ? 0 : u < b ? smooth((u - a) / (b - a)) : u < c ? 1 : 1 - smooth((u - c) / (d - c)));

// ---------- the parts (facing right: the head at the front, the tail at the back) ----------
const bodyShapes = () => [
  // the curled body lying on its side, its back arched in the curl
  E(17, 9.8, 15, 7.2, FUR.base),
  // the haunch rounding high at the back, the ruff at the shoulders
  E(8.4, 7.6, 8.2, 7.4, FUR.base),
  E(25.6, 7.8, 6.6, 6.2, FUR.base),
  crescent(8.4, 7.6, 8.2, 7.4, FUR.sh, { k: 0.2, a0: 40, a1: 140 }),
  crescent(17, 9.4, 16.4, 7.6, FUR.sh, { k: 0.24, a0: 30, a1: 150 }),
  shine(15, 8.4, 14, 6.6, '#ffffff', 0, 0.9),
  // the cream chest and a soft belly line
  E(27.4, 11, 4.6, 4.4, CREAM.base),
  F(E(27, 9.6, 2.4, 1.4, '#ffffff')),
  // ruff fluff in two soft tufts
  F(crescent(25.4, 6.2, 5, 4.4, FUR.hi, { k: 0.34, a0: 200, a1: 320 })),
];
const tailShapes = () => [
  // a big plume lying forward along the belly, its tip cream
  E(9, 4.6, 9.4, 4.2, FUR.base),
  E(17.4, 4.4, 6.4, 3.8, FUR.base),
  E(22.4, 4.4, 3.8, 3.2, CREAM.base),
  crescent(12, 4.6, 11, 4.2, FUR.sh, { k: 0.3, a0: 40, a1: 150 }),
  F(E(10, 2.6, 5, 1.1, FUR.hi)),
];
const headShapes = () => [
  // the skull, the cheek fluff, the muzzle with its nose
  E(7.4, 7, 6.8, 6, FUR.base),
  T([[1.4, 9], [0.4, 12.2], [3.6, 11.4], [5, 12.8], [6.6, 11]], FUR.base),
  E(13.6, 9.4, 5.6, 3.3, CREAM.base),
  E(12.4, 8.4, 4.4, 2.6, FUR.base),
  F(E(18.6, 8.8, 1.6, 1.2, '#5a4a7a')),
  F(E(18.2, 8.3, 0.6, 0.4, '#ffffff')),
  crescent(7.4, 7, 6.8, 6, FUR.sh, { k: 0.22, a0: 50, a1: 150 }),
  shine(7, 6, 6, 5, '#ffffff', 0, 0.8),
];
const earShapes = (far) => [T([[0.4, 7], [1.2, 4], [2.6, 2.2], [3.4, 2], [4.8, 4], [5.6, 7]], far ? FUR.sh : FUR.base), F(T([[1.8, 6.6], [2.6, 4], [3, 3.4], [3.6, 4], [4.2, 6.6]], EARIN))];
const pawShapes = () => [E(3, 2, 3, 1.9, CREAM.base), E(8.4, 2.2, 3, 1.9, CREAM.base), F(E(2.4, 1.3, 1.4, 0.5, '#ffffff'))];
const bottleShapes = () => [
  T([[1, 2], [9, 1.4], [10, 3], [10, 9], [9, 10.6], [1, 10.8], [0, 9], [0, 3.4]], '#f490b0'),
  F(T([[2, 3.6], [8, 3.2], [8.6, 4.4], [2.2, 4.8]], '#ffc4d4')),
  T([[9.6, 4.8], [12.2, 4.6], [12.4, 7.4], [9.8, 7.6]], '#f0e4ec'),
  F(E(5, 7, 1.6, 1.4, '#ffd8e4')),
];
// The face: eyes and mouth drawn over the head. sleep: shut crescents and a tiny smile; peek: one eye half open;
// frown (the sulky one): shut, its brows tipped in, a wobbly little pout.
const faceShapes = (mood) => {
  const out = [F(E(1.6, 4.4, 1.4, 0.9, '#ffb4c8'))];
  if (mood === 'peek') {
    out.push(F(E(3.2, 2.2, 1.2, 1.3, INK)), F(E(2.9, 1.8, 0.5, 0.45, '#ffffff')), ...line(arcPts(3.2, 1.8, 1.5, 0.9, 190, 350, 6), 0.55, INK));
    out.push(...line(arcPts(6.6, 2.4, 1.1, 0.7, 200, 340, 5), 0.5, INK));
  } else {
    out.push(...line(arcPts(3.2, 2, 1.3, 0.8, 20, 160, 6), 0.55, INK), ...line(arcPts(6.6, 2.4, 1.1, 0.7, 20, 160, 5), 0.5, INK));
    if (mood === 'frown') out.push(...line([[2, 0], [4.2, 0.6]], 0.45, INK), ...line([[5.6, 0.8], [7.4, 0.4]], 0.45, INK));
  }
  if (mood === 'frown') out.push(...line([[4.4, 5.6], [5.2, 5.1], [6, 5.6]], 0.45, INK));
  else out.push(...line([[4.2, 5], [4.8, 5.5], [5.4, 5], [6, 5.5], [6.6, 5]], 0.4, INK));
  return out;
};
// (drawn sharp enough for their size on the ridge, about twice a field monster's)
const RES = 6;
const wPart = (k, w, h, f, pad = 3) => part(`ridgewolf|${k}`, w, h, f, pad, RES);
const wBare = (k, w, h, f, pad = 3) => partBare(`ridgewolf|${k}`, w, h, f, pad, RES);
const wolfFace = (mood) => sprite(`rig|ridgewolf|face|${mood}`, () => ({ w: 9, h: 7, res: RES, soft: 'cel', crisp: true, bare: true, pad: 3, shapes: faceShapes(mood) }));
const LOOP = 9;

const wolfRig = makeRig({
  w: 44,
  h: 24,
  soft: true,
  springs: { breath: [60, 9], head: [70, 11], lift: [70, 11], tail: [60, 7], earN: [120, 5], earF: [120, 5], ruff: [90, 6] },
  pose(m, a) {
    const t = a.t + (m.uid % 13) * 0.71;
    const lu = t % LOOP;
    const near = a.wolf?.near ?? 0;
    // (a peek when you come near: it lifts its head, looks, and settles back down while you stay)
    const st = (a.mo.rig ??= {});
    st.peekT ??= -99;
    if (near > 0.6 && !st.wasNear) st.peekT = a.t;
    st.wasNear = near > 0.6;
    const pk = hold(a.t - st.peekT, 0, 0.5, 2.6, 3.4);
    a.wFace = a.wolf?.bottle ? 'frown' : pk > 0.4 ? 'peek' : 'sleep';
    const breath = Math.sin(t * 1.25);
    // a snuffle now and then: the head nudges deeper into the paws
    const snuffle = hold(lu, 4, 4.3, 4.6, 5.1);
    return {
      breath,
      head: 12 + snuffle * 6 - pk * 34,
      lift: pk,
      tail: Math.sin(t * 0.6) * 4 + hold(lu, 6.5, 6.8, 7, 7.4) * 10,
      ruff: 0,
    };
  },
  follow(S, a) {
    const t = a.t + (a.wolf?.seed ?? 0);
    const flick = (t * 0.7) % 5.3 < 0.16 ? 30 : 0;
    return {
      earN: -S.lift * 20 - flick + S.breath * 2,
      earF: -S.lift * 20 + S.breath * 2,
      ruff: S.breath,
    };
  },
  parts: outerOutline([
    { name: 'core', parent: null, at: (S) => [0, -9.4 - S.breath * 0.35], rot: () => 0 },
    { name: 'neck', parent: 'core', at: (S) => [12, -2 - S.lift * 4], rot: (S) => S.head * D2R },
    { name: 'earF', parent: 'neck', s: () => wPart('ear1', 6, 8, () => earShapes(true)), b: () => wBare('ear1', 6, 8, () => earShapes(true)), pivot: [3, 7], at: () => [8.4, -10], rot: (S) => (14 + S.earF) * D2R },
    { name: 'body', parent: 'core', s: () => wPart('body', 34, 17, bodyShapes, 4), b: () => wBare('body', 34, 17, bodyShapes, 4), pivot: [17, 10], at: () => [0, 0] },
    { name: 'paws', parent: 'core', s: () => wPart('paws', 12, 4, pawShapes), b: () => wBare('paws', 12, 4, pawShapes), pivot: [1, 2], at: () => [14, 6.6] },
    { name: 'tail', parent: 'core', s: () => wPart('tail', 26, 9, tailShapes), b: () => wBare('tail', 26, 9, tailShapes), pivot: [1, 4.4], at: () => [-15, 4.4], rot: (S) => clamp(S.tail, -20, 20) * D2R },
    { name: 'bottle', parent: 'core', when: (a) => Boolean(a.wolf?.bottle), s: () => wPart('bottle', 13, 11, bottleShapes), b: () => wBare('bottle', 13, 11, bottleShapes), pivot: [6, 6], at: (S) => [18, 1 + S.breath * 0.2], rot: () => -0.2 },
    { name: 'head', parent: 'neck', s: () => wPart('head', 21, 13, headShapes), b: () => wBare('head', 21, 13, headShapes), pivot: [3, 10], at: () => [2, -1] },
    { name: 'face', parent: 'neck', top: true, s: (a) => wolfFace(a.wFace ?? 'sleep'), pivot: [2, 3], at: () => [7, -5] },
    { name: 'earN', parent: 'neck', s: () => wPart('ear0', 6, 8, () => earShapes(false)), b: () => wBare('ear0', 6, 8, () => earShapes(false)), pivot: [3, 7], at: () => [4.6, -9.6], rot: (S) => (-6 + S.earN) * D2R },
  ]),
});

// Draws one wolf with its belly on the floor at (x, y) on screen. Its puppet's springs live on the wolf, so it moves
// on smoothly.
export function drawWolf(ctx, wolf, x, y, time, scale = 1) {
  const r = (wolf.rig ??= { m: { uid: wolf.seed ?? 0, hp: 1, def: {}, attackAt: -99, odo: 0 }, a: { mo: {} }, at: time });
  const dt = Math.min(0.05, Math.max(0, time - r.at));
  r.at = time;
  Object.assign(r.a, { t: time, now: time, dt, moving: false, mood: 'idle', flip: (wolf.dir ?? 1) < 0, flash: 0, alpha: 1, hurtAgo: 99, wolf });
  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) ctx.scale(scale, scale);
  wolfRig.draw(ctx, r.m, r.a);
  ctx.restore();
}
export const WOLF_TAU = TAU;
