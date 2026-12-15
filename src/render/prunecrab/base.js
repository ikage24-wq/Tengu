// The Pruning Crab's own body (2026-12-15): a copy of the crab base's fiddler (render/mobs/blankcrab.js), redesigned
// here: a painted shell, hat and face (./head.js) on its bones, six legs in little wellies, one small claw, and one big
// one that is a pair of garden shears (two blades on a gold rivet, opening by its lO). The body in 3D, projected, so the
// legs fan out in depth; a planted foot never slides (its step goes by the distance walked); one outline round the
// outer edge (every part's line first, then every part's fill). The berry and the eye stalks ride a spring of their own.
// Who it is: a fussy gardener. The busyness is in its claws, never its feet: it walks with a slow, careful step (the
// player, 2026-12-15: "he walks waaay to fast") and always finds some small job to do when it stops.
// Moves (CRAB_MOVES): snip, sweep, topiary. Habits (IDLES): inspect, hatfix, polish, measure.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { T, FK, HAT_AT, drawShell as paintShell, drawHat as paintHat, drawEyes as paintEyes } from './head.js';
import { sprite } from '../pixel.js';

const D2R = Math.PI / 180;
const C = { lt: '#f2eefa', base: '#e2dcee', sh: '#c8c0dc', deep: '#aea4c6', guide: '#cfc6e2', nose: '#8f84ab', mouth: '#7d7299' };
// (the soft ink round the outer edge, and the lighter seam where a part crosses in front of another)
const INK = T.out;
const SEAM = '#a84a80';
// (its legs, rose like the shell; its wellies; its shears)
const LEGC = { near: '#ef92a9', nearSh: '#cf6390', far: '#cf6390', farSh: '#a84a80' };
const BOOT = { lt: '#f9d37a', base: '#f2b64a', sh: '#cf8a34', far: '#d89a3e' };
const STEEL = { lt: '#ffffff', base: '#dfe6f4', sh: '#a9b4d2', deep: '#7f8ab0' };

const ease = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const mix = (a, b, u) => a + (b - a) * u;
const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
const times = (p, k) => [p[0] * k, p[1] * k];
const mix2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const turnBy = (p, r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
};
const add3 = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
const scale3 = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
const lerp3 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)];
const cycleOf = (x) => ((x % 1) + 1) % 1;
const wrapAngle = (a) => a - TAU * Math.round(a / TAU);
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
// (a soft limit: follows v, then leans into the limit instead of stopping dead at it)
const softLimit = (v, lim) => lim * Math.tanh(v / lim);

// A closed smooth curve through the points (Catmull-Rom), `n` steps between each two.
function smoothLoop(pts, n) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const a = pts[(i - 1 + N) % N];
    const b = pts[i];
    const c = pts[(i + 1) % N];
    const d = pts[(i + 2) % N];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const h1 = -0.5 * t3 + t2 - 0.5 * t;
      const h2 = 1.5 * t3 - 2.5 * t2 + 1;
      const h3 = -1.5 * t3 + 2 * t2 + 0.5 * t;
      const h4 = 0.5 * t3 - 0.5 * t2;
      out.push([a[0] * h1 + b[0] * h2 + c[0] * h3 + d[0] * h4, a[1] * h1 + b[1] * h2 + c[1] * h3 + d[1] * h4]);
    }
  }
  return out;
}
// Every outline turned the same way round, so any of them filled together (nonzero) make one union.
function sameWay(pts) {
  let area = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return area < 0 ? pts.slice().reverse() : pts;
}
// The outline round a set of points (its convex hull).
function hullOf(pts) {
  const p = pts.slice().sort((A, B) => A[0] - B[0] || A[1] - B[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  const hi = [];
  for (const q of p) {
    while (lo.length >= 2 && turn(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (hi.length >= 2 && turn(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop();
    hi.push(q);
  }
  lo.pop();
  hi.pop();
  return lo.concat(hi);
}
// A polygon cut to the part of it above a level (y < yCut).
function above(pts, yCut) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const pin = p[1] < yCut;
    const qin = q[1] < yCut;
    if (pin) out.push(p);
    if (pin !== qin) {
      const u = (yCut - p[1]) / (q[1] - p[1]);
      out.push([mix(p[0], q[0], u), yCut]);
    }
  }
  return out;
}
const ellipsePts = (c, rx, ry, r0, n = 24) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU;
    out.push(plus(c, turnBy([Math.cos(q) * rx, Math.sin(q) * ry], r0)));
  }
  return sameWay(out);
};
// One chunky limb segment from p0 to p1: round at both ends, a little fuller in the middle (so the
// joints read as soft waists between segments), r0/rm/r1 its half-widths at the start, middle, end.
function segment(p0, p1, r0, rm, r1) {
  const d = minus(p1, p0);
  const len = Math.hypot(d[0], d[1]) || 1e-3;
  const u = [d[0] / len, d[1] / len];
  const n = [-u[1], u[0]];
  const mid = mix2(p0, p1, 0.5);
  const at = (b, ku, kn) => [b[0] + u[0] * ku + n[0] * kn, b[1] + u[1] * ku + n[1] * kn];
  return sameWay(smoothLoop([at(p0, -r0, 0), at(p0, -r0 * 0.4, r0 * 0.92), at(mid, 0, rm), at(p1, r1 * 0.4, r1 * 0.92), at(p1, r1, 0), at(p1, r1 * 0.4, -r1 * 0.92), at(mid, 0, -rm), at(p0, -r0 * 0.4, -r0 * 0.92)], 5));
}
const addPoly = (ctx, pts) => {
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
const pathOf = (ctx, list) => {
  ctx.beginPath();
  for (const pts of list) addPoly(ctx, pts);
};

// ---------- The crabs (units: game px at scale 1; the model: x to its leading side, y up, z to its front) ----------
// cara: the carapace (rim half-width a, half-depth b, the dome's height, `fw` how much wider at the
// front, `under` its underside [a, b, y]); hb: the body's middle above the ground standing;
// legs.n: each leg on a side [z of its root, its angle out from straight sideways, + to the front];
// legs.root: [x as a share of a, y]; bones: the three segments; w: widths at the root, the two
// joints and the tip's base; reach: how far out its tip stands; claws: each arm's root, its wrist at
// rest, the arm's two bones, widths, the hand [length, width] and its angle at rest (degrees on the
// screen); reach: a lunge's [px along its path, z]; up: a raise; eyes: the stalks' roots [x, z as a
// share of b], length, width, caps, splay; mouth: [y, z as a share of b].
const FIDDLER = {
  name: 'Fiddler',
  scale: 0.8,
  yaw: 12,
  pitch: 20,
  hb: 9.4,
  cara: { a: 18, b: 9, dome: 8, fw: 0.1, under: [10, 7, -2.2] },
  legs: { n: [[5, 34, 0.9], [1.6, 8, 1.06], [-2.6, -24, 1.12]], root: [0.72, -0.4], bones: [8.4, 6.6, 4], w: [3.8, 3.4, 3.2, 3], reach: 9.6 },
  gait: { half: 3.8, lift: 2.4, duty: 0.6 },
  claws: {
    lead: { root: [13.4, -0.4, 5], rest: [18.6, 3.4, 7.5], arm: [4.2, 4], w: [4.4, 4, 4.8], hand: [19, 9.6], ang: -52 },
    trail: { root: [-12.4, -0.6, 5.6], rest: [-15.4, 3, 9], arm: [3.8, 3.6], w: [3.8, 3.4, 3.8], hand: [10, 7.2], ang: -112 },
    reach: [6.5, 1.5],
    up: [0, 6, -1.2],
  },
  eyes: { x: 2.3, z: 0.5, len: 7.4, w: 2.2, cap: 1.7, splay: 8 },
  mouth: [-0.5, 0.96],
  moves: ['snip', 'sweep', 'topiary'],
  happy: 'dance',
};
// (the hermit's shell, on the body's own screen frame about its middle: its outline round from the
// mouth of the shell, the spire up and back; the opening low at the front; the abdomen's curl)
export const CRAB_PRESETS = { fiddler: FIDDLER };
export const CRAB_KINDS = ['fiddler'];

// ---------- The crab moves (x, hop in body heights; lift in px; angles in degrees) ----------
// lR/tR: the leading/trailing claw's lunge (0 at rest, 1 out); lU/tU: raised (+) or lowered (-);
// lO/tO: open (0 shut, 1 wide); lA/tA: the hand's angle on the screen (0 pointing ahead, - up);
// crouch: the body down (1 on the ground); tilt: the body rolled (+ toward its front); flip: over
// onto its back; eyeF: stalks folded down; fold: legs drawn in on the ground; tuckL: legs tucked up
// in the air; wave: legs waving in the air; hide: (a hermit) into its shell; mouth: open.
export const CRAB_MOVES = {
  // Its own (2026-12-15). The wind-up is its 0.6 s before the blow (times below 0), the blow landing at 0.
  // snip: two practice snips up in the air, drawn back wide open, then the real one.
  snip: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.47, { lU: 0.8, lA: -82, lO: 1, tilt: -3, tU: 0.3 }, 'io'],
      [-0.41, { lU: 0.8, lA: -78, lO: 0, tilt: -2, tU: 0.3 }, 'out'],
      [-0.35, { lU: 0.85, lA: -84, lO: 1, tilt: -3, tU: 0.3 }, 'io'],
      [-0.29, { lU: 0.85, lA: -78, lO: 0, tilt: -2, tU: 0.3 }, 'out'],
      [-0.16, { x: -0.14, lR: -0.6, lU: 0.5, lA: -34, lO: 1.1, tilt: -8, crouch: 0.35, tU: 0.5 }, 'io'],
      [-0.08, { x: -0.15, lR: -0.6, lU: 0.5, lA: -34, lO: 1.15, tilt: -8, crouch: 0.38, tU: 0.5 }],
      [0, { x: 0.3, lR: 1.25, lU: 0.15, lA: -6, lO: 1, tilt: 7, tU: -0.2 }, 'out'],
      [0.04, { x: 0.33, lR: 1.3, lU: 0.12, lA: 0, lO: 0, tilt: 8, tU: -0.2 }, 'out'],
      [0.22, { x: 0.3, lR: 1.1, lU: 0.15, lA: -4, lO: 0, tilt: 4 }],
      [0.5, { x: 0.12, lR: 0.2, lU: 0.5, lA: -60, lO: 0.5, tilt: -3 }, 'io'],
      [0.9, {}, 'io'],
    ],
    snips: [-0.41, -0.29, 0.04],
    face: (t) => (t < 0.3 ? 'set' : 'proud'),
  },
  // sweep: rakes its clippings into a heap, then flings the lot at you.
  sweep: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.46, { x: 0.02, lR: 1, lU: -0.5, lA: 24, lO: 0.1, tilt: 4 }, 'io'],
      [-0.33, { x: -0.04, lR: 0.1, lU: -0.5, lA: 34, lO: 0.1, tilt: 1 }, 'io'],
      [-0.22, { x: 0.02, lR: 0.9, lU: -0.5, lA: 24, lO: 0.1, tilt: 4 }, 'io'],
      [-0.09, { x: -0.06, lR: 0.2, lU: -0.55, lA: 40, lO: 0.2, tilt: 7, crouch: 0.5 }, 'io'],
      [0.03, { x: 0.12, lR: 1, lU: 1.2, lA: -58, lO: 0.4, tilt: -10, lift: 2.4, tU: 0.9, tO: 0.9 }, 'out'],
      [0.24, { x: 0.1, lR: 0.8, lU: 1.1, lA: -66, lO: 0.5, tilt: -7, lift: 0.6, tU: 0.8, tO: 0.8 }],
      [0.75, {}, 'io'],
    ],
    face: (t) => (t < -0.08 ? 'peer' : t < 0.1 ? 'set' : 'happy'),
  },
  // topiary: a clump of leaves pops up, it snips like mad, and out of the cloud bounces a neat leaf heart, right into
  // you; then it stands back, very pleased, as the heart falls to bits.
  topiary: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.5, { lR: 0.4, lU: 0.5, lA: -30, lO: 1, tilt: 2, crouch: 0.15, tU: 0.4 }, 'io'],
      [-0.44, { lR: 0.8, lU: 0.6, lA: -24, lO: 0, tilt: 4 }, 'out'],
      [-0.38, { lR: 0.5, lU: 0.1, lA: -6, lO: 1, tilt: 2 }, 'io'],
      [-0.32, { lR: 0.9, lU: 0, lA: 0, lO: 0, tilt: 5 }, 'out'],
      [-0.26, { lR: 0.5, lU: 0.8, lA: -40, lO: 1, tilt: 1 }, 'io'],
      [-0.2, { lR: 0.9, lU: 0.8, lA: -30, lO: 0, tilt: 4 }, 'out'],
      [-0.14, { lR: 0.5, lU: 0.3, lA: -10, lO: 1, tilt: 2 }, 'io'],
      [-0.07, { lR: 0.9, lU: 0.3, lA: -8, lO: 0, tilt: 5 }, 'out'],
      [0.03, { x: -0.08, lR: -0.2, lU: 0.9, lA: -84, lO: 0.2, tilt: -7, lift: 1.4, tU: 1, tO: 0.9, tA: -84 }, 'out'],
      [0.6, { x: -0.08, lR: -0.2, lU: 1, lA: -88, lO: 0.3, tilt: -5, lift: 0.6, tU: 1, tO: 0.7, tA: -84 }],
      [1, {}, 'io'],
    ],
    snips: [-0.44, -0.32, -0.2, -0.07],
    face: (t) => (t < -0.02 ? 'set' : t < 0.62 ? 'happy' : 'proud'),
  },
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.05, { x: -0.04, tilt: -7, crouch: 0.3, eyeF: 1, lU: 0.6, tU: 0.6, lO: 0.85, tO: 0.85, lR: -0.2, tR: -0.2, mouth: 0.4, hide: 0.3 }, 'out'],
      [0.22, { x: -0.04, tilt: -4, crouch: 0.25, eyeF: 0.9, lU: 0.4, tU: 0.4, lO: 0.5, tO: 0.5, mouth: 0.2, hide: 0.25 }],
      [0.6, {}],
    ],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.12, { x: -0.05, tilt: -12, crouch: 0.2, eyeF: 1, lU: 0.8, tU: 0.8, lO: 1, tO: 1 }, 'out'],
      [0.4, { flip: 0.7, x: -0.12, hop: 0.3, eyeF: 1, wave: 0.4, lU: 0.5, tU: 0.5, lO: 0.8, tO: 0.8 }, 'io'],
      [0.56, { flip: 1, x: -0.14, hop: 0, eyeF: 1, wave: 1, lO: 0.6, tO: 0.6 }, 'in'],
      [0.64, { flip: 0.96, x: -0.14, eyeF: 1, wave: 1 }, 'out'],
      [1.3, { flip: 1, x: -0.14, eyeF: 1, wave: 1 }],
      [1.56, { flip: 0.45, x: -0.1, hop: 0.24, wave: 0.3, eyeF: 1 }, 'io'],
      [1.74, { flip: 0, x: -0.06, hop: 0, crouch: 0.5, eyeF: 0.5 }, 'in'],
      [2.05, {}],
    ],
    dust: [[0.56, 'body'], [1.74, 'feet']],
  },
  // Pleased: claws up high, clacking open and shut in time while it shuffles from side to side.
  dance: {
    anticT: 0.16,
    keys: [
      [0, { lU: 1.2, tU: 1.2, lA: -92, tA: -80, lO: 1, tO: 1, lR: 0.1, tR: 0.2, crouch: 0.15 }],
      [0.2, { x: 0.06, tilt: 5, lU: 1.3, tU: 1.15, lA: -92, tA: -80, lO: 0, tO: 0, lR: 0.1, tR: 0.2, lift: 1.2 }, 'io'],
      [0.4, { x: 0, tilt: 0, lU: 1.2, tU: 1.2, lA: -92, tA: -80, lO: 1, tO: 1, lR: 0.1, tR: 0.2, crouch: 0.15 }, 'io'],
      [0.6, { x: -0.06, tilt: -5, lU: 1.15, tU: 1.3, lA: -92, tA: -80, lO: 0, tO: 0, lR: 0.1, tR: 0.2, lift: 1.2 }, 'io'],
      [0.8, { x: 0, tilt: 0, lU: 1.2, tU: 1.2, lA: -92, tA: -80, lO: 1, tO: 1, lR: 0.1, tR: 0.2, crouch: 0.15 }, 'io'],
      [1, { x: 0.06, tilt: 5, lU: 1.3, tU: 1.15, lA: -92, tA: -80, lO: 0, tO: 0, lR: 0.1, tR: 0.2, lift: 1.2 }, 'io'],
      [1.22, { x: 0, tilt: 0, lU: 1.1, tU: 1.1, lA: -80, tA: -70, lO: 0.5, tO: 0.5, lR: 0.1, tR: 0.2 }, 'io'],
      [1.6, {}],
    ],
  },
};
const POOL = ['snip', 'sweep', 'topiary'];
// Its little habits while it rests: a fussy gardener's, each a small job done properly, with a pause after.
//   inspect  a shoot has dared to come up: it leans in, looks hard, snip, and nods
//   hatfix   pats its berry straight
//   polish   huffs on its blades till they shine
//   measure  one eye shut, the shears held up, lining up the next cut
const IDLES = {
  inspect: {
    keys: [[0, {}], [0.7, { x: 0.04, tilt: 4, crouch: 0.25, lR: 0.2, lU: 0.3, lA: -44, lO: 0.5 }, 'io'], [1.3, { x: 0.05, tilt: 5, crouch: 0.3, lR: 0.35, lU: 0, lA: 2, lO: 0.9 }, 'io'], [1.42, { x: 0.06, tilt: 6, crouch: 0.3, lR: 0.45, lU: 0, lA: 4, lO: 0 }, 'out'], [1.7, { tilt: -3, lU: 0.4, lA: -60, lO: 0.2 }, 'io'], [2, { tilt: 3, crouch: 0.2, lU: 0.3, lA: -56, lO: 0.2 }, 'io'], [2.6, {}, 'io']],
    snips: [1.42],
    face: (u) => (u < 0.35 ? 'calm' : u < 1.5 ? 'peer' : 'proud'),
  },
  hatfix: {
    keys: [[0, {}], [0.5, { tU: 1.7, tR: 0.5, tA: -62, tO: 0.5, tilt: 2 }, 'io'], [0.66, { tU: 1.4, tR: 0.5, tA: -56, tO: 0.3, tilt: 1 }, 'io'], [0.84, { tU: 1.75, tR: 0.5, tA: -64, tO: 0.5, tilt: 2 }, 'io'], [1, { tU: 1.4, tR: 0.5, tA: -56, tO: 0.3, tilt: 1 }, 'io'], [1.3, { tU: 0.8, tA: -90, tilt: -2 }, 'io'], [1.9, {}, 'io']],
    hat: [[0, 0], [0.45, -0.17], [0.66, 0.08], [0.84, -0.06], [1, 0.02], [1.2, 0]],
    face: (u) => (u < 1.05 ? 'up' : 'proud'),
  },
  polish: {
    keys: [[0, {}], [0.6, { lR: 0.35, lU: 0.1, lA: -74, lO: 0.25, tilt: -3 }, 'io'], [0.9, { lR: 0.35, lU: 0.1, lA: -76, lO: 0.25, tilt: -5 }, 'io'], [1.1, { lR: 0.35, lU: 0.1, lA: -72, lO: 0.25, tilt: 5, crouch: 0.1 }, 'io'], [1.4, { lR: 0.35, lU: 0.1, lA: -72, lO: 0.2, tilt: 3 }], [1.8, { lR: 0, lU: 0.9, lA: -70, lO: 0.5, tilt: -3 }, 'io'], [2.5, {}, 'io']],
    face: (u) => (u < 0.6 ? 'calm' : u < 0.92 ? 'up' : u < 1.4 ? 'blow' : 'happy'),
  },
  measure: {
    keys: [[0, {}], [0.5, { lR: 0.3, lU: 0.8, lA: -90, lO: 0, tilt: -3 }, 'io'], [1, { lR: 0.35, lU: 0.85, lA: -90, lO: 0, tilt: 5 }, 'io'], [1.5, { lR: 0.35, lU: 0.8, lA: -90, lO: 0, tilt: -4 }, 'io'], [1.8, { lU: 0.5, lA: -60, lO: 0.9 }, 'io'], [1.88, { lU: 0.5, lA: -56, lO: 0 }, 'out'], [2.5, {}, 'io']],
    snips: [1.88],
    face: (u) => (u < 0.35 ? 'calm' : u < 1.7 ? 'squint' : 'calm'),
  },
};
const IDLE_ORDER = ['inspect', 'hatfix', 'polish', 'measure'];
// (a value along [time, value] points, eased between them)
const along1 = (pts, t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return mix(pts[i - 1][1], pts[i][1], ease((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
};
const lastKey = (mv) => mv.keys[mv.keys.length - 1][0];
const EASES = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: ease };
// A move's pose at time t (before 0: the wind-up, easing from the rest pose into the first key).
function keyed(mv, t, windW, rest) {
  const keys = mv.keys;
  const full = (i) => ({ ...rest, ...keys[i][1] });
  if (t < 0 && keys[0][0] >= 0) {
    const k0 = full(0);
    const out = {};
    for (const c of Object.keys(rest)) out[c] = mix(rest[c], k0[c], ease(windW));
    return out;
  }
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return full(keys.length - 1);
  const p0 = full(i);
  const p1 = full(i + 1);
  const span = Math.max(1e-6, keys[i + 1][0] - keys[i][0]);
  const u = (EASES[keys[i + 1][2]] ?? ease)(clamp((t - keys[i][0]) / span, 0, 1));
  const out = {};
  for (const c of Object.keys(p0)) out[c] = mix(p0[c], p1[c], u);
  return out;
}

const CH = ['x', 'lift', 'hop', 'crouch', 'tilt', 'flip', 'turn', 'lR', 'lU', 'lO', 'lA', 'tR', 'tU', 'tO', 'tA', 'eyeF', 'eyeL', 'fold', 'tuckL', 'wave', 'hide', 'mouth'];
const NOTHING = () => sprite('rig|crabblank', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));

// ---------- One rig for a preset ----------
function crabRig(kind) {
  const P = CRAB_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  const v3 = (p) => p.map(sc);
  const CP = Math.cos(P.pitch * D2R);
  const SP = Math.sin(P.pitch * D2R);
  const K = P.cara;
  const A = sc(K.a);
  const B = sc(K.b);
  const DOME = sc(K.dome);
  // The view: the model turned (yaw) toward the way it faces, then seen from a little above.
  const viewOf = (yawDeg) => {
    const cy = Math.cos(yawDeg * D2R);
    const sy = Math.sin(yawDeg * D2R);
    // (a step along its path in the model: what moves a point straight along the screen)
    const along = [cy, 0, sy];
    const proj = (p) => {
      const x = p[0] * cy + p[2] * sy;
      const z = -p[0] * sy + p[2] * cy;
      return [x, -p[1] * CP + z * SP, z];
    };
    return { proj, along };
  };
  // The carapace, as rings of points round it: the rim, the dome's rings up to the top, the
  // underside; projected and wrapped each frame.
  const rimAt = (q, a, b, fw) => [a * Math.cos(q) * (1 + fw * Math.sin(q)), b * Math.sin(q)];
  const RIM = [];
  const SOLID = [];
  for (let i = 0; i < 40; i++) {
    const q = (i / 40) * TAU;
    const [x, z] = rimAt(q, A, B, K.fw);
    RIM.push([x, 0, z, q]);
    SOLID.push([x, 0, z]);
    for (const th of [18, 36, 54, 72]) {
      const k = Math.cos(th * D2R);
      SOLID.push([x * k, DOME * Math.sin(th * D2R), z * k]);
    }
    const [ux, uz] = rimAt(q, sc(K.under[0]), sc(K.under[1]), K.fw);
    SOLID.push([ux, sc(K.under[2]), uz]);
  }
  SOLID.push([0, DOME, 0]);
  // (a point on the dome above x, z)
  const domeY = (x, z) => DOME * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (z / B) ** 2));

  // The legs: each one's root under the rim, the way it points out, its rest tip, its step's phase
  // (the alternating pattern: 1 and 3 of one side with 2 and 4 of the other).
  const LG = P.legs;
  const [l1, l2, l3] = LG.bones.map(sc);
  const LW = LG.w.map(sc);
  const legs = [];
  for (const side of [1, -1]) {
    LG.n.forEach(([z, az, k = 1], i) => {
      const root = [side * A * LG.root[0], sc(LG.root[1]), sc(z)];
      const out = [side * Math.cos(az * D2R), 0, Math.sin(az * D2R)];
      const four = LG.n.length === 4 ? i : i + 1;
      legs.push({ side, i, root, out, k, reach: sc(LG.reach) * k, lens: [l1 * k, l2 * k, l3 * mix(1, k, 0.5)], tip: add3(root, scale3(out, sc(LG.reach) * k)), ph: ((four + (side > 0 ? 0 : 1)) % 2) * 0.5 + four * 0.035, key: `${side > 0 ? 'L' : 'T'}${i}` });
    });
  }
  const G = { half: sc(P.gait.half), lift: sc(P.gait.lift), duty: P.gait.duty };
  const cycle = (2 * G.half) / G.duty;
  const walkSpeed = cycle * 2.1;
  // A tip's place through its step at phase q: planted (sliding back under the body exactly as far
  // as the body goes), then lifted in an eased arc and set down ahead.
  const stepAt = (u, ph) => {
    const q = cycleOf(u + ph);
    if (q < G.duty) {
      const k = q / G.duty;
      return { dx: G.half - 2 * G.half * k, lift: 0, v: -1 };
    }
    const v = (q - G.duty) / (1 - G.duty);
    return { dx: -G.half + 2 * G.half * (0.5 - 0.5 * Math.cos(Math.PI * v)), lift: G.lift * Math.sin(Math.PI * v) ** 0.85, v };
  };
  // A leg's three segments reaching its tip (`foot`, model), the tip segment slanting `a3` out from
  // straight down: worked out in the upright plane through its root and its tip, the knee arching up.
  const legBones = (L, foot, a3) => {
    const R = L.root;
    const [l1, l2, l3] = L.lens;
    const hx = foot[0] - R[0];
    const hz = foot[2] - R[2];
    const hd = Math.hypot(hx, hz) || 1e-3;
    const e = [hx / hd, hz / hd];
    const fv = foot[1] - R[1];
    const jh = hd + Math.sin(a3) * l3;
    const jv = fv + Math.cos(a3) * l3;
    const d0 = Math.hypot(jh, jv) || 1e-3;
    const d = clamp(d0, 0.5, l1 + l2 - 0.01);
    const phi = Math.atan2(jv, jh);
    const bend = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const k = phi + bend;
    const J1 = [Math.cos(k) * l1, Math.sin(k) * l1];
    const J2 = [Math.cos(phi) * d, Math.sin(phi) * d];
    const T = [J2[0] - Math.sin(a3) * l3, J2[1] - Math.cos(a3) * l3];
    const to = ([h, v]) => [R[0] + e[0] * h, R[1] + v, R[2] + e[1] * h];
    return [R, to(J1), to(J2), to(T)];
  };
  // The claws, the eyes, the mouth in the model.
  const CL = P.claws;
  const CLAW = {};
  for (const k of ['lead', 'trail']) {
    const c = CL[k];
    CLAW[k] = { root: v3(c.root), rest: v3(c.rest), arm: c.arm.map(sc), w: c.w.map(sc), L: sc(c.hand[0]), W: sc(c.hand[1]), ang: c.ang, side: k === 'lead' ? 1 : -1 };
  }
  const EY = P.eyes;
  const eyeRoot = (side) => {
    const x = side * sc(EY.x);
    const z = B * EY.z;
    return [x, domeY(x, z) - sc(0.5), z];
  };
  const MOUTH = [0, sc(P.mouth[0]), B * P.mouth[1]];
  // The hermit's shell, in the body's own screen frame.
  const SH = P.shell
    ? (() => {
        const c = v3(P.shell.c);
        const [rx, ry, r0] = P.shell.r;
        const out = ellipsePts(c, sc(rx), sc(ry), r0, 44);
        const coil = plus(c, v3(P.shell.coil));
        const ap = P.shell.ap;
        const apC = plus(c, v3(ap.c));
        return { c, coil, R: sc(Math.min(rx, ry)), out, apC, ap: ellipsePts(apC, sc(ap.rx), sc(ap.ry), ap.rot, 28), apR: [sc(ap.rx), sc(ap.ry), ap.rot], top: Math.min(...out.map((p) => p[1])), bottom: Math.max(...out.map((p) => p[1])) };
      })()
    : null;

  // Sizes, from the rest pose.
  const V0 = viewOf(P.yaw);
  const hull0 = hullOf(SOLID.map((p) => V0.proj(p)));
  const hullTop = -Math.min(...hull0.map((p) => p[1]));
  const hullLow = Math.max(...hull0.map((p) => p[1]));
  const eyeTop = -V0.proj(add3(eyeRoot(1), [0, sc(EY.len), 0]))[1] + sc(EY.cap);
  const GY = sc(P.hb) * CP;
  const H = GY + Math.max(hullTop, eyeTop, SH ? -SH.top : 0);
  const span = (A * LG.root[0] + sc(LG.reach) + l3 * 0.4) * 2;
  // (resting: the underside down on the ground)
  const GY_LOW = hullLow + sc(0.3);

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const t = a.t + (m.uid % 7) * 1.3;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    const { proj, along } = viewOf(P.yaw + S.turn);
    // The step: its phase from the distance walked and from its own lunges, so planted tips stay put.
    const odo = m.odo ?? 0;
    const dO = odo - (st.crOdo ?? odo);
    st.crOdo = odo;
    const dX = S.x - (st.crX ?? S.x);
    st.crX = S.x;
    const went = (Math.abs(dO) < 40 ? dO : 0) + dX;
    st.crU = cycleOf((st.crU ?? 0) + went / cycle);
    const u = st.crU;
    const pace = dt > 0 ? Math.abs(went) / dt : 0;
    st.crPace = (st.crPace ?? 0) + (pace - (st.crPace ?? 0)) * Math.min(1, dt * 9);
    const wGoal = clamp(st.crPace / (walkSpeed * 0.3), 0, 1);
    st.crW = (st.crW ?? 0) + (wGoal - (st.crW ?? 0)) * Math.min(1, dt * 10);
    const w = st.crW;
    // (its real steps a second each foot, for the walk-pace check; its stride is its own, never stretched)
    a.gait = { run: clamp((pace / cycle - 2.2) / 1.5, 0, 1), cadence: pace / cycle, k: 1 };
    // The body: its height (crouched, rested, hidden in its shell), a tiny bob as each set of legs
    // takes the weight, a small sway; rolled (tilt, and right over onto its back); never into the
    // ground, however it rolls.
    const flip = clamp(S.flip, -0.2, 1.2);
    const hide = SH ? clamp(S.hide, 0, 1) : 0;
    const shift = SH ? times(minus(SH.apC, [sc(1.2), sc(-0.4)]), ease(hide)) : [0, 0];
    const bob = w * sc(0.3) * Math.cos(2 * TAU * (u - G.duty / 2));
    const sway = w * 1.1 * Math.sin(TAU * (u - G.duty / 2));
    const roll = (S.tilt + sway) * D2R - flip * Math.PI;
    let gy = mix(GY, GY_LOW, clamp(S.crouch, -0.3, 1.1)) + S.lift + bob;
    if (SH) gy = mix(gy, SH.bottom + sc(0.2), ease(hide));
    const hullB = hullOf(SOLID.map((p) => proj(p)));
    let low = 0;
    for (const p of hullB) low = Math.max(low, turnBy(plus(p, shift), roll)[1]);
    if (SH) for (const p of SH.out) low = Math.max(low, turnBy(p, roll)[1]);
    gy = Math.max(gy, low + sc(0.2) * Math.min(1, Math.abs(flip) * 3));
    const pivot = [S.x, -gy - S.hop];
    const world = (p) => plus(pivot, turnBy(p, roll));
    const body = (p3) => world(plus(proj(p3), shift));
    // (a planted tip is held where it is on the ground, whatever the body does above it)
    const groundY = -gy / CP;
    const plant = 1 - clamp(Math.abs(flip) * 2.5, 0, 1);
    const anchor = (F) => {
      const fs = proj(F);
      const want = minus(turnBy(fs, -roll), shift);
      const dx = (want[0] - fs[0]) * plant;
      const dy = (want[1] - fs[1]) * plant;
      return [F[0] + along[0] * dx, F[1] - dy / CP, F[2] + along[2] * dx];
    };
    // The legs.
    const fold = clamp(S.fold, 0, 1);
    const tuck = Math.max(clamp(S.tuckL, 0, 1), ease(hide) * 0.95);
    const wave = ease(S.wave);
    const tap = a.crTap ?? 0;
    const LEG = [];
    for (const L of legs) {
      const g = stepAt(u, L.ph);
      let F = [L.tip[0] + along[0] * g.dx * w, groundY + (g.lift * w) / CP, L.tip[2] + along[2] * g.dx * w];
      F = lerp3(F, [L.root[0] + L.out[0] * L.reach * 0.62, groundY, L.root[2] + L.out[2] * L.reach * 0.62], fold * (1 - w));
      if (L.side < 0 && L.i === 0) F[1] += (tap * sc(1.6)) / CP;
      F = anchor(F);
      F = lerp3(F, add3(L.root, [L.out[0] * L.reach * 0.55, -sc(2.4), L.out[2] * L.reach * 0.55]), tuck);
      const wv = Math.sin(t * 12 + L.i * 1.9 + (L.side > 0 ? 0.8 : 0));
      const waveTip = add3(L.root, [L.out[0] * L.reach * 0.72 + along[0] * wv * sc(1.6), -sc(8.6) + Math.cos(t * 12 + L.i * 1.9) * sc(2), L.out[2] * L.reach * 0.72 + along[2] * wv * sc(1.6)]);
      F = lerp3(F, waveTip, wave);
      const a3 = 0.28 + (g.v >= 0 ? 0.3 * Math.sin(Math.PI * g.v) * w : 0) - tuck * 0.6 - wave * 0.4 + fold * 0.15;
      const bones = legBones(L, F, a3);
      const pts = bones.map((p) => body(p));
      LEG.push({ L, pts, depth: proj(bones[1])[2] + proj(bones[3])[2] });
    }
    const legsOf = (side) => LEG.filter((g) => g.L.side === side).sort((p, q) => p.depth - q.depth);
    // The claws: each wrist where its pose puts it (never under the ground), the arm's two bones
    // reaching it (the elbow out and down), the hand turned as the pose turns it, but never bent back
    // too far against the forearm.
    const CLW = {};
    const flail = wave;
    for (const k of ['lead', 'trail']) {
      const c = CLAW[k];
      const R = k === 'lead' ? S.lR : S.tR;
      const U = k === 'lead' ? S.lU : S.tU;
      const Wm = add3(add3(c.rest, add3(scale3(along, sc(CL.reach[0]) * R), [0, 0, sc(CL.reach[1]) * R])), scale3(v3(CL.up), U));
      if (Math.abs(flip) < 0.3) Wm[1] = Math.max(Wm[1], groundY + (c.W * 0.5) / CP);
      const rs = plus(proj(c.root), shift);
      let ws = plus(proj(Wm), shift);
      // (a hermit hiding: the claws closing the shell's opening like a door, one over the other)
      const door = SH ? ease(hide) : 0;
      if (door > 0) ws = mix2(ws, plus(SH.apC, k === 'lead' ? [sc(2.4), sc(0.8)] : [-sc(2.8), sc(2.6)]), door);
      const [a1, a2] = c.arm;
      const dv = minus(ws, rs);
      const d0 = Math.hypot(dv[0], dv[1]) || 1e-3;
      const d = clamp(d0, Math.abs(a1 - a2) + 0.3, a1 + a2 - 0.02);
      const phi = Math.atan2(dv[1], dv[0]);
      const bend = Math.acos(clamp((a1 * a1 + d * d - a2 * a2) / (2 * a1 * d), -1, 1));
      // (the elbow on the side of a pole out and down from the shoulder)
      const pole = plus(rs, [c.side * sc(6), sc(8)]);
      const cand = [phi + bend, phi - bend].map((q) => plus(rs, [Math.cos(q) * a1, Math.sin(q) * a1]));
      const elbow = Math.hypot(...minus(cand[0], pole)) < Math.hypot(...minus(cand[1], pole)) ? cand[0] : cand[1];
      const wrist = plus(rs, [Math.cos(phi) * d, Math.sin(phi) * d]);
      const fore = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
      const want = (k === 'lead' ? S.lA : S.tA) * D2R;
      let ang = fore + softLimit(wrapAngle(want - fore), 1.9);
      if (door > 0) ang += wrapAngle((k === 'lead' ? Math.PI : 0) - ang) * door;
      let open = clamp(k === 'lead' ? S.lO : S.tO, 0, 1.15) * (1 - door);
      open = mix(open, 0.5 + 0.45 * Math.sin(t * 10 + (k === 'lead' ? 0 : 1.7)), flail * 0.8);
      CLW[k] = { c, S: world(rs), E: world(elbow), W: world(wrist), ang: ang + roll, open };
    }
    // The eye stalks: up from the front of the dome, splayed a little, each turning on its own,
    // folding out and down flat.
    const EYE = [];
    const look = a.crLook ?? [0, 0];
    for (const side of [1, -1]) {
      const r = eyeRoot(side);
      const f = clamp(S.eyeF, 0, 1);
      const sp = (EY.splay + f * 72) * D2R;
      const lean = (6 + f * 30) * D2R;
      const lk = (look[side > 0 ? 0 : 1] * 22 + S.eyeL * 18) * D2R;
      let dvec = [side * Math.sin(sp) * Math.cos(lean), Math.cos(sp) * Math.cos(lean), Math.sin(lean)];
      dvec = [dvec[0] * Math.cos(lk) + dvec[2] * Math.sin(lk), dvec[1], -dvec[0] * Math.sin(lk) + dvec[2] * Math.cos(lk)];
      const tip = add3(r, scale3(dvec, sc(EY.len)));
      EYE.push({ side, root: body(r), tip: body(tip), mid: body(lerp3(r, tip, 0.5)) });
    }
    // The carapace's outline, its rim, the shell.
    const hullW = hullB.map((p) => world(plus(p, shift)));
    const rimP = RIM.map((p) => proj(p));
    let i0 = rimP.findIndex((p, i) => p[2] > 0 && rimP[(i - 1 + rimP.length) % rimP.length][2] <= 0);
    if (i0 < 0) i0 = 0;
    const front = [];
    for (let k = 0; k < rimP.length; k++) {
      const p = rimP[(i0 + k) % rimP.length];
      if (p[2] <= 0) break;
      front.push(world(plus(p, shift)));
    }
    const rimW = sameWay(rimP.map((p) => world(plus(p, shift))));
    let shell = null;
    if (SH) {
      // (the shell sways a touch on the abdomen, a damped spring jolted as the body moves)
      const sw = (st.crShell ??= { x: 0, v: 0, px: pivot[0], vx: 0 });
      const vx = dt > 0 ? (pivot[0] - sw.px) / dt : 0;
      const ax = dt > 0 ? (vx - sw.vx) / dt : 0;
      sw.px = pivot[0];
      sw.vx = vx;
      sw.v += (-sw.x * 160 - sw.v * 17 - clamp(ax, -2000, 2000) * 0.00035) * dt;
      sw.x = clamp(sw.x + sw.v * dt, -0.12, 0.12);
      const sR = roll + sw.x;
      const sW = (p) => plus(pivot, turnBy(p, sR));
      // (the curtain: as it hides, whatever is above it and over the shell is inside the shell)
      const cut = mix(SH.top - sc(4), SH.bottom + sc(5), ease(hide));
      shell = {
        out: SH.out.map(sW),
        ap: SH.ap.map(sW),
        apC: sW(SH.apC),
        apR: SH.apR,
        rot: sR,
        sw: sW,
        hidden: hide > 0.002 ? [[[-1e3, -1e3], [1e3, -1e3], [1e3, cut], [-1e3, cut]].map(sW), above(SH.ap, cut).map(sW)] : null,
        belly: [plus(shift, [-sc(3.2), -sc(0.6)]), plus(SH.apC, [-sc(1.4), sc(0.2)]), plus(SH.apC, [-sc(2.6), -sc(2.2)])].map(sW),
      };
    }
    // (where things happen, for the effects)
    const tipOf = (k) => {
      const c = CLW[k];
      return plus(c.W, turnBy([c.c.L * 0.92, 0], c.ang));
    };
    // (the shell gives a little as it sinks and springs up; the hat rides on it on a spring of its own, a beat behind)
    const give = clamp((gy - GY) * 0.018, -0.06, 0.05);
    const sq = [1 - give, 1 + give];
    const hs = (st.pcHat ??= { x: 0, v: 0, px: pivot[0], py: pivot[1], vx: 0, vy: 0 });
    if (dt > 0) {
      const vx = (pivot[0] + (m.x ?? 0) * (a.flip ? -1 : 1) - hs.px) / dt;
      const ax = clamp((vx - hs.vx) / dt, -1500, 1500);
      hs.px = pivot[0] + (m.x ?? 0) * (a.flip ? -1 : 1);
      hs.vx = vx;
      hs.v += (-hs.x * 190 - hs.v * 13 - ax * 0.006 - (roll - (hs.r ?? roll)) * 26 / dt * 0.02) * dt;
      hs.r = roll;
      hs.x = clamp(hs.x + hs.v * dt, -0.24, 0.24);
    }
    return {
      sq, hat: hs.x + 0.06,
      pivot, roll, world, body, gy, flip, hide, shift,
      hull: hullW, rim: rimW, front,
      top: body([0, DOME * 0.82, -B * 0.12]), far: body([A * 0.9, 0, -B * 0.2]), under: body([0, sc(K.under[2]), sc(K.under[1]) * 0.9]),
      ridge: [0.95, 0.7, 0.4, 0, -0.45].map((k) => body([0, domeY(0, B * k) + sc(0.05), B * k])),
      mouth: body(MOUTH), mouthOpen: clamp(S.mouth, 0, 1),
      legsLead: legsOf(1), legsTrail: legsOf(-1),
      claws: CLW, eyes: EYE, eyeFold: clamp(S.eyeF, 0, 1), shell,
      spots: { lead: tipOf('lead'), trail: tipOf('trail'), mouth: body(MOUTH), feet: [pivot[0], 0], body: [pivot[0], -sc(3)] },
    };
  }

  // ---------- Drawing ----------
  const tone = (a, c, al = 1) => {
    const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
    const [r, g, b] = rgbOf(c);
    const f = (v) => Math.round(v + (255 - v) * k);
    return al >= 1 ? `rgb(${f(r)},${f(g)},${f(b)})` : `rgba(${f(r)},${f(g)},${f(b)},${al})`;
  };
  const outline = (ctx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  // A soft light (or shade) round a point.
  const glow = (ctx, c, r, col, k) => {
    const [cr, cg, cb] = rgbOf(col);
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  // A seam: where a part crosses in front of others (`over`: their outlines), a soft line just
  // outside its own edge, drawn before its fill so only the outer half shows; `except`: outlines
  // where it grows out of something and must show no line.
  const seam = (ctx, a, shapes, over, except = []) => {
    if (!over.length) return;
    ctx.save();
    pathOf(ctx, over);
    ctx.clip('nonzero');
    if (except.length) {
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      for (const e of except) addPoly(ctx, e);
      ctx.clip('evenodd');
    }
    pathOf(ctx, shapes);
    ctx.strokeStyle = tone(a, SEAM);
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  };
  // (keeps drawing outside a shape)
  const outside = (ctx, shape) => {
    ctx.beginPath();
    ctx.rect(-1e4, -1e4, 2e4, 2e4);
    addPoly(ctx, shape);
    ctx.clip('evenodd');
  };
  // (a hermit's parts: as it hides, wiped away from the top down, except in the shell's opening)
  const inShell = (ctx, sk) => {
    if (!sk.shell?.hidden) return;
    const [o, ap] = sk.shell.hidden;
    if (o.length < 3) return;
    ctx.beginPath();
    ctx.rect(-1e4, -1e4, 2e4, 2e4);
    addPoly(ctx, o);
    if (ap.length >= 3) addPoly(ctx, ap);
    ctx.clip('evenodd');
  };
  // A soft rim of shade along a shape's lower edge: the shape in shade, then in its own colour
  // nudged up and back, over it.
  const rimShade = (ctx, a, shapes, base, shade, nudge) => {
    pathOf(ctx, shapes);
    ctx.fillStyle = tone(a, shade);
    ctx.fill('nonzero');
    ctx.save();
    pathOf(ctx, shapes);
    ctx.clip('nonzero');
    ctx.translate(-nudge * 0.55, -nudge);
    pathOf(ctx, shapes);
    ctx.fillStyle = tone(a, base);
    ctx.fill('nonzero');
    ctx.restore();
  };

  // A leg's shape: its three segments, chunky, the tip a soft point.
  // (the foot: a little welly, its toe turned out the way the leg points)
  const toeOf = (g) => {
    const [, , J2, F] = g.pts;
    const d = Math.sign(F[0] - g.pts[0][0]) || 1;
    return [segment(J2, F, LW[2] / 2, LW[2] * 0.52, LW[3] / 2), ellipsePts([F[0] + d * sc(0.8), F[1] - sc(0.2)], sc(2.2), sc(1.5), 0, 16)];
  };
  const legShape = (g) => {
    const [R, J1, J2] = g.pts;
    return [segment(R, J1, LW[0] / 2, LW[0] * 0.54, LW[1] / 2), segment(J1, J2, LW[1] / 2, LW[1] * 0.52, LW[2] / 2), ...toeOf(g)];
  };
  const boot = (ctx, a, g, far) => {
    const sh = toeOf(g);
    rimShade(ctx, a, sh, far ? BOOT.far : BOOT.base, BOOT.sh, sc(0.5));
    // (its cuff)
    const [, J1, J2] = g.pts;
    const q = Math.atan2(J2[1] - J1[1], J2[0] - J1[0]);
    pathOf(ctx, [ellipsePts(J2, sc(0.8), sc(1.9), q, 14)]);
    ctx.fillStyle = tone(a, far ? BOOT.base : BOOT.lt);
    ctx.fill('nonzero');
  };
  // Where a leg crosses in front of the legs already drawn: no line, only a soft shade it casts on them.
  const contact = (ctx, a, shapes, over, col) => {
    if (!over.length) return;
    ctx.save();
    pathOf(ctx, over);
    ctx.clip('nonzero');
    ctx.translate(sc(0.5), sc(0.8));
    pathOf(ctx, shapes);
    ctx.fillStyle = tone(a, col, 0.6);
    ctx.fill('nonzero');
    ctx.restore();
  };
  // The far side's legs, behind the body, a shade darker.
  function drawLegsLead(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    inShell(ctx, sk);
    const done = [];
    for (const g of sk.legsLead) {
      const sh = legShape(g);
      pathOf(ctx, sh);
      if (mode === 'line') outline(ctx);
      else {
        contact(ctx, a, sh, done, LEGC.farSh);
        rimShade(ctx, a, sh, LEGC.far, LEGC.farSh, sc(0.7));
        boot(ctx, a, g, true);
        done.push(...sh);
      }
    }
    ctx.restore();
  }
  // The near side's legs: only where they come out from under the body, so no root ever shows; where
  // one crosses another, only a soft shade.
  function drawLegsTrail(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    inShell(ctx, sk);
    if (mode === 'line') {
      for (const g of sk.legsTrail) {
        pathOf(ctx, legShape(g));
        outline(ctx);
      }
      ctx.restore();
      return;
    }
    const done = [];
    for (const g of sk.legsTrail) {
      const sh = legShape(g);
      contact(ctx, a, sh, done, LEGC.nearSh);
      rimShade(ctx, a, sh, LEGC.near, LEGC.nearSh, sc(0.75));
      boot(ctx, a, g, false);
      done.push(...sh);
    }
    ctx.restore();
    a.bk.trailShapes = sk.legsTrail.flatMap(legShape).map((p) => p);
  }
  // The carapace: one silhouette; the dome lit, the far side turning away into shade, the underside
  // shaded below the front rim; guides along the front rim and the dome's middle; the mouth.
  // (painted, ./head.js: the shell, the hat wobbling on it, the eyes on their bumps)
  const inBody = (ctx, sk) => {
    ctx.translate(...sk.pivot);
    ctx.rotate(sk.roll);
    ctx.scale(sk.sq[0] * s, sk.sq[1] * s);
  };
  const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  function drawBody(ctx, a, mode) {
    ctx.save();
    inBody(ctx, a.bk);
    paintShell(ctx, mode, flashOf(a), a.pcFace);
    ctx.restore();
  }
  function drawHat(ctx, a, mode) {
    ctx.save();
    inBody(ctx, a.bk);
    ctx.translate(HAT_AT[0] * FK, HAT_AT[1] * FK);
    ctx.rotate(a.bk.hat + (a.pcHat ?? 0));
    paintHat(ctx, mode, flashOf(a));
    ctx.restore();
  }
  function drawEyes(ctx, a, mode) {
    ctx.save();
    inBody(ctx, a.bk);
    // (the stalks sway a little behind the body, from their feet)
    ctx.translate(10 * FK, -13 * FK);
    ctx.rotate((a.bk.hat - 0.06) * 0.45);
    ctx.translate(-10 * FK, 13 * FK);
    paintEyes(ctx, mode, flashOf(a), a.pcFace);
    ctx.restore();
  }
  // A claw: the arm's two bones out from under the front, the hand (a round palm with the fixed
  // finger below, the hinged finger above, opening up) in its own frame.
  const handShapes = (cw) => {
    const { L, W } = cw.c;
    const to = (p) => plus(cw.W, turnBy(p, cw.ang));
    // (the palm, round and chunky, running on into the fixed finger along its lower side; the notch\n    // between the fingers comes well back into the palm, so the pincer reads even shut)
    const palm = sameWay(smoothLoop([[-0.04 * L, 0.02 * W], [0.02 * L, -0.36 * W], [0.2 * L, -0.5 * W], [0.4 * L, -0.46 * W], [0.5 * L, -0.26 * W], [0.55 * L, -0.03 * W], [0.74 * L, 0.02 * W], [0.92 * L, 0.04 * W], [1.0 * L, 0.12 * W], [0.95 * L, 0.24 * W], [0.78 * L, 0.32 * W], [0.56 * L, 0.44 * W], [0.3 * L, 0.52 * W], [0.08 * L, 0.42 * W]], 4).map(to));
    const hinge = [0.47 * L, -0.24 * W];
    const op = -cw.open * 0.78;
    const fing = sameWay(smoothLoop([[0.36 * L, -0.42 * W], [0.6 * L, -0.42 * W], [0.82 * L, -0.32 * W], [0.98 * L, -0.15 * W], [1.02 * L, -0.05 * W], [0.93 * L, -0.03 * W], [0.74 * L, -0.08 * W], [0.56 * L, -0.12 * W], [0.42 * L, -0.18 * W]], 4).map((p) => to(plus(hinge, turnBy(minus(p, hinge), op)))));
    return { palm, fing, to };
  };
  const armShapes = (cw) => {
    const [w0, w1, w2] = cw.c.w;
    return [segment(cw.S, cw.E, w0 / 2, w0 * 0.52, w1 / 2), segment(cw.E, cw.W, w1 / 2, w1 * 0.55, w2 / 2)];
  };
  // (the shears: two long blades on a gold rivet, round-tipped, the lower one fixed in the palm)
  const shearShapes = (cw) => {
    const { L, W } = cw.c;
    const to = (p) => plus(cw.W, turnBy(p, cw.ang));
    const palm = sameWay(smoothLoop([[-0.04 * L, 0], [0.02 * L, -0.4 * W], [0.16 * L, -0.54 * W], [0.32 * L, -0.46 * W], [0.4 * L, -0.12 * W], [0.4 * L, 0.2 * W], [0.3 * L, 0.5 * W], [0.14 * L, 0.54 * W], [0.02 * L, 0.36 * W]], 5).map(to));
    const hinge = [0.33 * L, 0.02 * W];
    const blade = (sd, op) => {
      const pts = [[0.24 * L, sd * 0.3 * W], [0.4 * L, sd * 0.42 * W], [0.62 * L, sd * 0.44 * W], [0.84 * L, sd * 0.34 * W], [0.99 * L, sd * 0.16 * W], [1.02 * L, sd * 0.04 * W], [0.96 * L, -sd * 0.03 * W], [0.7 * L, -sd * 0.04 * W], [0.4 * L, -sd * 0.08 * W], [0.26 * L, -sd * 0.02 * W]];
      const f = (p) => to(plus(hinge, turnBy(minus(p, hinge), op)));
      return { sh: sameWay(smoothLoop(pts, 5).map(f)), edge: [[0.42 * L, sd * 0.06 * W], [0.7 * L, sd * 0.09 * W], [0.95 * L, sd * 0.07 * W]].map(f), back: [[0.42 * L, sd * 0.32 * W], [0.64 * L, sd * 0.34 * W], [0.86 * L, sd * 0.23 * W]].map(f) };
    };
    return { palm, up: blade(-1, -cw.open * 0.6), low: blade(1, cw.open * 0.22), hinge: to(hinge), to };
  };
  function drawShears(ctx, a, mode) {
    const sk = a.bk;
    const cw = sk.claws.lead;
    const arm = armShapes(cw);
    const X = shearShapes(cw);
    ctx.save();
    if (mode === 'line') {
      pathOf(ctx, [...arm, X.palm, X.up.sh, X.low.sh]);
      outline(ctx);
      ctx.restore();
      return;
    }
    const over = [sk.hull, ...(sk.trailShapes ?? []), ...sk.legsLead.flatMap(legShape)];
    seam(ctx, a, [...arm, X.palm, X.up.sh, X.low.sh], over);
    const { W } = cw.c;
    for (const b of [X.low, X.up]) {
      seam(ctx, a, [b.sh], [X.low.sh]);
      rimShade(ctx, a, [b.sh], STEEL.base, STEEL.sh, sc(0.7));
      ctx.lineCap = 'round';
      for (const [pts, col, w] of [[b.edge, STEEL.lt, 1], [b.back, STEEL.sh, 0.7]]) {
        ctx.beginPath();
        ctx.moveTo(...pts[0]);
        ctx.quadraticCurveTo(...pts[1], ...pts[2]);
        ctx.strokeStyle = tone(a, col);
        ctx.lineWidth = sc(w);
        ctx.stroke();
      }
    }
    rimShade(ctx, a, arm, LEGC.near, LEGC.nearSh, sc(0.7));
    seam(ctx, a, [X.palm], [X.up.sh, X.low.sh]);
    rimShade(ctx, a, [X.palm], LEGC.near, LEGC.nearSh, sc(0.9));
    ctx.save();
    pathOf(ctx, [X.palm]);
    ctx.clip('nonzero');
    glow(ctx, X.to([0.12 * cw.c.L, -0.24 * W]), W * 0.5, T.SHELL.hi, 0.95);
    ctx.restore();
    // (the rivet)
    const g = ctx.createRadialGradient(X.hinge[0] - 0.5, X.hinge[1] - 0.6, 0.2, ...X.hinge, sc(1.9));
    g.addColorStop(0, tone(a, T.GOLD.hi));
    g.addColorStop(0.55, tone(a, T.GOLD.mid));
    g.addColorStop(1, tone(a, T.GOLD.dk));
    ctx.beginPath();
    ctx.arc(...X.hinge, sc(1.7), 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  function drawClaw(ctx, a, mode, k) {
    const sk = a.bk;
    const cw = sk.claws[k];
    const arm = armShapes(cw);
    const { palm, fing, to } = handShapes(cw);
    ctx.save();
    if (mode === 'line') {
      pathOf(ctx, [...arm, palm, fing]);
      outline(ctx);
      ctx.restore();
      return;
    }
    const over = [sk.hull, ...(sk.trailShapes ?? []), ...sk.legsLead.flatMap(legShape)];
    seam(ctx, a, [...arm, palm, fing], over);
    rimShade(ctx, a, [...arm, palm], LEGC.near, LEGC.nearSh, sc(0.7));
    ctx.save();
    pathOf(ctx, [palm]);
    ctx.clip('nonzero');
    glow(ctx, to([0.3 * cw.c.L, -0.2 * cw.c.W]), cw.c.W * 0.62, T.SHELL.hi, 0.95);
    ctx.restore();
    seam(ctx, a, [fing], [palm]);
    rimShade(ctx, a, [fing], LEGC.near, LEGC.nearSh, sc(0.55));
    ctx.restore();
  }
  // ---------- Effects: leaves, clippings, its leaf heart, a shine on the blades ----------
  const LEAFC = ['#a6dc7a', '#7cc46a', '#5fae5a', '#c6e88c'];
  const rnd1 = (i, k) => cycleOf(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const leaf = (ctx, x, y, r, rot, al, i = 0) => {
    if (al <= 0 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, al);
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.85, r, 0);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.85, -r, 0);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#357a4c';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = LEAFC[i % LEAFC.length];
    ctx.fill();
    ctx.restore();
  };
  const shine = (ctx, x, y, r, al) => {
    if (al <= 0) return;
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const q = (i * Math.PI) / 2;
      const n = q + Math.PI / 2;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r);
      ctx.quadraticCurveTo(Math.cos(q + Math.PI / 4) * r * 0.14, Math.sin(q + Math.PI / 4) * r * 0.14, Math.cos(n) * r, Math.sin(n) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  };
  // A clump of leaves about a point: a soft round bush (0), or its neat heart (1).
  const heartAt = (q) => [Math.sin(q) ** 3 * 1.02, -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) / 15.5];
  const clump = (ctx, x, y, R, k, rot, al) => {
    if (al <= 0 || R <= 0.2) return;
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.translate(x, y);
    ctx.rotate(rot);
    const N = 22;
    const at = (i) => {
      const q = (i / N) * TAU;
      const h = heartAt(q);
      const w = 1.02 + 0.2 * rnd1(i, 3) * (1 - k);
      return [mix(Math.sin(q) * w, h[0], k) * R, mix(-Math.cos(q) * w, h[1], k) * R];
    };
    const pts = Array.from({ length: N }, (_, i) => at(i));
    pathOf(ctx, [smoothLoop(pts, 3)]);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2f6a44';
    ctx.lineWidth = 2;
    ctx.stroke();
    const g = ctx.createLinearGradient(0, -R, 0, R);
    g.addColorStop(0, '#a6dc7a');
    g.addColorStop(1, '#4f9c54');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    pathOf(ctx, [smoothLoop(pts, 3)]);
    ctx.clip();
    for (let i = 0; i < 16; i++) {
      const q = rnd1(i, 5) * TAU;
      const d = Math.sqrt(rnd1(i, 6)) * R * 0.85;
      ctx.beginPath();
      ctx.ellipse(Math.cos(q) * d, Math.sin(q) * d, R * 0.2, R * 0.11, rnd1(i, 7) * 3, 0, TAU);
      ctx.fillStyle = i % 2 ? 'rgba(198,232,140,0.75)' : 'rgba(53,122,76,0.4)';
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  };
  // Clippings thrown from a point: each on its own arc, turning, down to the floor, fading there.
  const scatter = (ctx, c, u, n, seed, vx, vy, spreadX, spreadY, life = 1, r0 = 5, heart = false) => {
    if (u < 0 || u > life) return;
    for (let i = 0; i < n; i++) {
      const q = rnd1(i, seed + 5) * TAU;
      const d = Math.sqrt((i + 0.6) / n);
      const o = heart ? times(heartAt((i / n) * TAU), r0 * (i % 3 ? 0.9 : 0.4)) : [Math.cos(q) * d * r0, Math.sin(q) * d * r0];
      const x = c[0] + o[0] + (vx + (rnd1(i, seed) - 0.5) * spreadX) * u;
      const y = c[1] + o[1] + (vy + (rnd1(i, seed + 1) - 0.5) * spreadY) * u + 150 * u * u;
      leaf(ctx, x, Math.min(-0.8, y), sc(2 + rnd1(i, seed + 2) * 1.6), rnd1(i, seed + 3) * 6 + (y < -0.8 ? u * (6 + i) : i), 1 - ease((u / life - 0.6) / 0.4), i);
    }
  };
  // The bush it clips, and the heart it makes of it: behind the crab, so its shears are seen at work in front.
  const BUSH = [sc(43), -sc(14)];
  function drawBush(ctx, a) {
    if (a.crMove?.mv !== CRAB_MOVES.topiary) return;
    const { t } = a.crMove;
    const [bx, by] = BUSH;
    if (t < 0) {
      const pop = ease((t + 0.6) / 0.14);
      // (a little neater at every snip)
      const done = CRAB_MOVES.topiary.snips.reduce((k, s0) => k + ease((t - s0) / 0.05) * 0.16, 0);
      clump(ctx, bx, by + sc(3) * (1 - pop), sc(12) * pop, done, Math.sin(t * 46) * 0.05, 1);
    } else if (t < 0.5) {
      // (out it bounces: a hop forward, giving a little as it lands)
      const u = t / 0.5;
      const hop = Math.abs(Math.sin(Math.min(1, u * 1.6) * Math.PI)) * sc(5);
      clump(ctx, bx + sc(9) * ease(u * 2.2), by - hop, sc(11) * (1 + 0.14 * Math.exp(-u * 7) * Math.cos(u * 26)), mix(0.64, 1, ease(t / 0.06)), 0.1 * Math.sin(u * 14) * (1 - u), 1);
    }
  }
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const st = a.mo.rig;
    const id = a.pcIdle;
    const mv = a.crMove?.mv ?? (id ? IDLES[id.name] : null);
    const t = a.crMove ? a.crMove.t : id?.u ?? 0;
    if (!mv) return;
    const k0 = id && !a.crMove ? id.k : 1;
    ctx.save();
    ctx.globalAlpha *= k0;
    const tip = sk.spots.lead;
    // each snip: two small clippings off the blades, a glint
    for (const s0 of mv.snips ?? []) {
      const u = t - s0;
      if (u < 0 || u > 0.45) continue;
      const P0 = ((st.pcTips ??= {})[`${s0}`] ??= [...tip]);
      if (u < 0.02) st.pcTips[`${s0}`] = [...tip];
      if (mv !== CRAB_MOVES.topiary) scatter(ctx, P0, u, 2, s0 * 10 + 4, a.crMove ? 62 : 14, -34, a.crMove ? 40 : 24, 30, 0.45, sc(1.5));
      shine(ctx, P0[0], P0[1] - 1, sc(5) * Math.sin(Math.min(1, u / 0.2) * Math.PI), 0.95);
    }
    if (mv === CRAB_MOVES.snip && t >= 0.02 && t < 0.8) scatter(ctx, [sc(44), -sc(13)], t - 0.02, 9, 21, 22, -62, 110, 70, 0.75, sc(7));
    if (mv === CRAB_MOVES.sweep) {
      // (the heap growing as it rakes, then all of it in the air)
      const grow = ease((t + 0.5) / 0.4);
      const px = sc(36) - sc(6) * ease((t + 0.46) / 0.36);
      if (t < 0.01) for (let i = 0; i < 12; i++) {
        const on = clamp(grow * 12 - i, 0, 1);
        leaf(ctx, px + (rnd1(i, 41) - 0.5) * sc(15 - (i / 12) * 8), -sc(0.8 + (i / 12) * 5.5), sc(2.9) * on, rnd1(i, 42) * 6, on, i);
      }
      else {
        for (let i = 0; i < 15; i++) {
          const j = i % 12;
          const x = px + (rnd1(j, 41) - 0.5) * sc(15 - (j / 12) * 8) + (52 + rnd1(i, 43) * 66) * t * (1 - 0.35 * t);
          const y = -sc(0.8 + (j / 12) * 5.5) - (50 + rnd1(i, 44) * 76) * t + 170 * t * t;
          leaf(ctx, x, Math.min(-0.8, y), sc(2.9 - 0.5 * rnd1(i, 45)), rnd1(i, 42) * 6 + (y < -0.8 ? t * (7 + (i % 5)) : 0), 1 - ease((t - 0.62) / 0.35), i);
        }
      }
    }
    if (mv === CRAB_MOVES.topiary) {
      if (t < 0.1) for (const s0 of mv.snips) scatter(ctx, [BUSH[0], BUSH[1]], t - s0, 4, s0 * 20, 8, -50, 130, 80, 0.45, sc(8));
      if (t >= 0 && t < 0.5) scatter(ctx, BUSH, t, 7, 71, 30, -60, 110, 80, 0.5, sc(10));
      else if (t >= 0.5 && t < 1.3) scatter(ctx, [BUSH[0] + sc(9), BUSH[1]], t - 0.5, 20, 77, 0, -26, 64, 60, 0.8, sc(10.5), true);
    }
    if (mv === IDLES.inspect) {
      // (the shoot: up it comes, two leaves and a bit; then the top of it flies off)
      const g = ease(t / 0.5);
      const x = sc(34);
      const gone = t >= 1.42;
      const h = sc(gone ? 3 : 12) * g;
      const bend = Math.sin(t * 3) * 0.6;
      const fade = 1 - ease((t - 2.1) / 0.4);
      ctx.globalAlpha *= fade;
      for (const [c, w] of [['#2f6a44', 2.6], ['#7cc46a', 1.3]]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + bend * 0.3, -h * 0.5, x + bend, -h);
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      if (!gone) for (const [sd, q] of [[-1, 0.96], [1, 0.8]]) leaf(ctx, x + bend + sd * sc(2.6) * g, -h * q - sc(1), sc(3.2) * g, sd > 0 ? -0.5 : Math.PI + 0.5, 1, 0);
      else scatter(ctx, [x, -sc(10)], t - 1.42, 3, 91, 4, -54, 34, 20, 0.8, sc(3));
    }
    if (mv === IDLES.polish) {
      // (a little huff, then the shine running up the blades)
      if (t > 0.98 && t < 1.5) {
        const u = (t - 0.98) / 0.52;
        const M0 = sk.body([sc(10), sc(3), sc(8)]);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(M0[0] + sc(3 + i * 2.4) * (0.6 + u), M0[1] - sc(1 + i * 1.8) * (0.5 + u), sc(1.2 + i * 0.5) * (0.5 + u * 0.7), 0, TAU);
          ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - u)})`;
          ctx.fill();
        }
      }
      for (const [s0, q, rr] of [[1.45, 0.55, 5], [1.62, 1, 7.5]]) {
        const u = (t - s0) / 0.42;
        const W0 = sk.claws.lead.W;
        if (u > 0 && u < 1) shine(ctx, mix(W0[0], tip[0], q), mix(W0[1], tip[1], q), sc(rr) * Math.sin(u * Math.PI), 1);
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && CRAB_MOVES[m.act.name]) {
      const mv = CRAB_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lastKey(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.crAtk) {
        const pool = m.def.moves ?? POOL;
        st.crN = (st.crN ?? m.uid) + 1;
        st.crPick = m.move ?? pool[st.crN % pool.length];
      }
      st.crAtk = true;
      const mv = CRAB_MOVES[st.crPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.crAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lastKey(CRAB_MOVES.hurt)) return [CRAB_MOVES.hurt, a.hurtAgo, 1];
    const happy = CRAB_MOVES[P.happy];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < happy.anticT + lastKey(happy)) return [happy, gl - happy.anticT, gl < happy.anticT ? gl / happy.anticT : 1];
    // (a happy beat in a cutscene: dancing on a loop)
    if (m.hp > 0 && m.cine?.mood === 'happy') {
      const len = happy.anticT + lastKey(happy) + 0.4;
      const T = (a.now % len) - happy.anticT;
      return [happy, T, T < 0 ? 1 + T / happy.anticT : 1];
    }
    return [null, 0, 0];
  }
  const seq = [
    ['legsLead', drawLegsLead],
    ['legsTrail', drawLegsTrail],
    ['body', drawBody],
    ['hat', drawHat],
    ['eyes', drawEyes],
    ['clawLead', drawShears],
    ['clawTrail', (ctx, a, mode) => drawClaw(ctx, a, mode, 'trail')],
  ];
  const parts = [
    ...seq.map(([name, draw]) => ({ name, parent: null, at: () => [0, 0], pivot: [0, 0], s: NOTHING, paint: (ctx, a) => draw(ctx, a, 'line') })),
    ...seq.map(([name, draw]) => ({ name: `${name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: NOTHING, paint: (ctx, a) => draw(ctx, a, 'fill') })),
  ];
  const RW = Math.ceil(span * 1.5 + sc(24));
  const RH = Math.ceil(H * 2.2 + sc(10));
  const REST = { lA: CL.lead.ang, tA: CL.trail.ang };
  const rig = makeRig({
    w: RW,
    h: RH,
    soft: true,
    stride: cycle,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, ['lO', 'tO'].includes(c) ? [420, 30] : c === 'eyeF' ? [300, 26] : c === 'eyeL' || c === 'turn' ? [90, 15] : c === 'mouth' ? [300, 28] : c === 'lA' || c === 'tA' ? [200, 23] : [170, 21]])),
    walkStiff: { lift: [600, 48], tilt: [300, 32] },
    fast: CH.filter((c) => !['eyeL', 'turn'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.crActive),
    kick: { tilt: -70, eyeF: 9, lU: 4, tU: 4 },
    turnKick: { turn: 240, lift: -20 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.3;
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      // Standing about: breathing; each claw flexing and now and then clicking; each eye stalk turning
      // on its own (held, then turning), both dipping now and then; a leg tapping; a little side
      // shuffle; a few bubbles.
      const breath = Math.sin(t * 1.25);
      const clickL = hold(t % 5.3, 1.9, 1.98, 2.04, 2.16) + hold(t % 5.3, 2.32, 2.4, 2.46, 2.6);
      const clickT = hold(t % 6.9, 4.1, 4.2, 4.26, 4.42);
      const lookOf = (per, off) => {
        const q = t / per + off;
        const blk = Math.floor(q);
        return mix(rnd(blk - 1 + off * 31), rnd(blk + off * 31), ease((q - blk) / 0.16)) * 2 - 1;
      };
      a.crLook = [lookOf(3.7, 0), lookOf(4.9, 0.37)];
      const dip = hold(t % 8.1, 5, 5.12, 5.3, 5.5);
      const calm = (1 - a.walkW) * (a.calm ?? 1);
      a.crTap = (hold(t % 9.3, 3, 3.1, 3.16, 3.3) + hold(t % 9.3, 3.42, 3.52, 3.58, 3.72)) * calm;
      const idle = {
        x: 0, lift: breath * 0.18, hop: 0, crouch: 0.04, tilt: Math.sin(t * 0.55) * 0.8, flip: 0, turn: 0,
        lR: 0.06 * Math.sin(t * 0.8), lU: 0.08 * Math.sin(t * 0.9 + 1), lO: (0.36 + 0.07 * Math.sin(t * 0.7)) * (1 - clickL * 0.95), lA: REST.lA + 4 * Math.sin(t * 0.6),
        tR: 0.06 * Math.sin(t * 0.7 + 2), tU: 0.08 * Math.sin(t * 0.85 + 2.4), tO: (0.34 + 0.07 * Math.sin(t * 0.75 + 1)) * (1 - clickT * 0.95), tA: REST.tA + 4 * Math.sin(t * 0.5 + 1),
        eyeF: dip * 0.4, eyeL: 0, fold: 0, tuckL: 0, wave: 0, hide: 0, mouth: 0,
      };
      const walk = { ...idle, x: 0, lift: 0, crouch: 0.02, tilt: 0, lR: 0.05, tR: 0.05, lU: 0.18, tU: 0.18, lO: 0.3, tO: 0.3, lA: REST.lA - 6, tA: REST.tA - 6, eyeF: 0 };
      const [mv, mt, windW] = moveNow(m, a, st);
      const base = {};
      for (const c of CH) base[c] = mix(idle[c], walk[c], a.walkW);
      base.x /= H;
      base.hop /= H;
      const out = mv ? keyed(mv, mt, windW, base) : { ...base };
      // Poses, and asleep (a nap), beaten.
      const nap = m.habit?.kind === 'nap' && a.now < (m.habit.until ?? 0) && m.hp > 0;
      const slow = Math.sin(t * 0.8);
      const pose = nap ? 'sleep' : m.pose;
      if (pose === 'rest') Object.assign(out, { crouch: 1, fold: 1, lR: -0.1, tR: -0.1, lU: -0.3, tU: -0.3, lO: 0.08, tO: 0.08, lA: -34, tA: -42, lift: breath * 0.12 });
      else if (pose === 'tuck') Object.assign(out, { crouch: 0.6, fold: 0.5, lR: -0.3, tR: 0.3, lU: 0.5, tU: 0.5, lO: 0, tO: 0, lA: -100, tA: -78, eyeF: 1, hide: 1 });
      else if (pose === 'sleep') Object.assign(out, { crouch: 1, fold: 1, lR: -0.15, tR: -0.1, lU: -0.3, tU: -0.3, lO: 0.02, tO: 0.02, lA: -30, tA: -40, eyeF: 1, hide: 1, lift: slow * 0.25, tilt: slow * 0.6, mouth: 0 });
      if (m.hp <= 0) Object.assign(out, { crouch: 1, fold: 0.7, tilt: 5, lR: 0.1, tR: 0, lU: -0.35, tU: -0.35, lA: -10, tA: -30, lO: 0.5, tO: 0.45, eyeF: 1, mouth: 0.3, hide: 0.5, wave: 0, flip: 0, tuckL: 0 });
      else if (!mv && m.cine?.mood === 'sad') Object.assign(out, { crouch: 0.5, lU: -0.4, tU: -0.4, lO: 0.05, tO: 0.05, eyeF: 0.55 });
      else if (!mv && m.cine?.mood === 'angry') Object.assign(out, { lU: 0.6, tU: 0.6, lO: 0.9, tO: 0.9, lA: -40, tA: -40, crouch: 0.2 });
      const now = a.now ?? t;
      const free = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && a.walkW < 0.08 ? 1 : 0;
      st.pcCalm = mix(st.pcCalm ?? 0, free, Math.min(1, (a.dt ?? 0) * (free ? 7 : 11)));
      let PC = st.pcPiece ?? null;
      if (PC && st.pcCalm < 0.03 && !free) PC = null;
      if (PC?.name && now - PC.t0 > lastKey(IDLES[PC.name])) PC = { name: null, until: now + 0.6 + 0.4 * ((st.pcOrd ?? 0) % 2) };
      if (PC && !PC.name && now >= PC.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.pcOrd ??= (m.uid ?? 0) % IDLE_ORDER.length;
        const n = IDLE_ORDER.findIndex((_, i) => lastKey(IDLES[IDLE_ORDER[(st.pcOrd + i) % IDLE_ORDER.length]]) + 0.15 <= left);
        if (free && n >= 0) {
          PC = { name: IDLE_ORDER[(st.pcOrd + n) % IDLE_ORDER.length], t0: now };
          st.pcOrd += n + 1;
        } else PC = { name: null, until: now + 0.4 };
      }
      if (!PC && free) PC = { name: null, until: now + 0.4 };
      st.pcPiece = PC;
      a.pcIdle = null;
      a.pcHat = 0;
      let idleFace = null;
      if (PC?.name && st.pcCalm > 0.01) {
        const u = now - PC.t0;
        const I = IDLES[PC.name];
        const act = keyed(I, u, 1, base);
        const k = st.pcCalm * ease(u / 0.15) * (1 - ease((u - lastKey(I) + 0.15) / 0.15));
        for (const c of CH) out[c] = mix(out[c] ?? 0, act[c] ?? 0, k);
        a.pcIdle = { name: PC.name, u, k };
        if (I.hat) a.pcHat = along1(I.hat, u) * k;
        if (k > 0.3) idleFace = I.face(u);
      }
      const bl = (t + (m.uid ?? 0) * 0.7) % 3.6;
      a.pcFace = m.hp <= 0 || (a.hurtAgo ?? 9) < 0.4 ? 'ouch' : mv === CRAB_MOVES.dance ? 'happy' : mv?.face ? mv.face(mt) : pose === 'sleep' ? 'blink' : idleFace ?? (bl < 0.13 ? 'blink' : 'calm');
      st.crActive = Boolean(mv) || Boolean(a.pcIdle && (IDLES[a.pcIdle.name].snips ?? []).some((q) => a.pcIdle.u > q - 0.1 && a.pcIdle.u < q + 0.15));
      a.crMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      a.mo.shadowDx = res.x * (a.flip ? -1 : 1);
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a, m);
      drawBush(ctx, a);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  // (a still for the Monster Book: the carapace and the claws at rest, plain)
  const still = () => ({ w: RW, h: RH, res: 3, shapes: [E(RW / 2, RH - GY, A, (hullTop + hullLow) / 2, C.base), E(RW / 2 + A * 0.9, RH - GY + sc(3), sc(CL.lead.hand[0]) * 0.5, sc(CL.lead.hand[1]) * 0.5, C.base), E(RW / 2 - A * 0.2, RH - GY + sc(4.5), sc(CL.trail.hand[0]) * 0.5, sc(CL.trail.hand[1]) * 0.5, C.base)] });
  return { rig, still, stride: cycle, speed: walkSpeed, H, w: Math.round(span * 0.85), h: Math.round(H * 1.1), moves: P.moves };
}

export const CRAB_ARTS = {};
export const CRAB_DEFS = {};
for (const kind of CRAB_KINDS) {
  const r = crabRig(kind);
  CRAB_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  CRAB_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
