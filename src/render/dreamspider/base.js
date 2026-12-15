// Dreamcatcher Spider's base: a copy of the orbweaver base (render/mobs/blankspider.js), made 2026-12-15 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// Who it is, as it moves: worn out and dreamy. Slow careful steps, heavy lids, and it keeps dropping off.
// The body: a round head in front, the big round back hung from a small waist behind it on a damped spring, four chunky
// legs a side worked out in 3D (the near ones in front of the back, under the head; the far ones behind, a shade darker),
// an alternating 4-4 walk whose steps come from the distance walked, so a planted foot never slides. Its fur is live
// (./fluff.js), its face and dreamcatcher painted (./head.js).
// Moves (SPIDER_MOVES): toss (a tiny dreamcatcher twirled on its raised far foot, then thrown), flick (one popped out of
// the web on its back, slung over its head), bonk (it drops off in the middle of the fight and its head lands on you; it
// wakes with a start), hurt, dance. Habits (IDLES): nod, ruffle, mend, yawn. Poses (m.pose): rest, curl, sleep; a nap
// habit sleeps.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { T, FK, HOOP, COAT, drawHead as paintHead, drawBack as paintBack, drawFeather } from './head.js';
import { stepCoat } from './fluff.js';
import { dreamHoop, dreamStar } from './shot.js';
import { sprite } from '../pixel.js';

const D2R = Math.PI / 180;
const C = { lt: '#e2f2ff', base: '#a9cef2', sh: '#7c9fda', deep: '#5f7cc2' };
// (its socks: cream, a rose band at the ankle)
const SOCK = { base: '#fff2de', sh: '#e8cdc4', far: '#e3d3d8', farSh: '#c2aec4', band: '#e88fb0' };
// (the bases' shared soft outline ink)
const INK = T.out;

const smooth = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const mix = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);
const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]];
// (turned on the screen, y down)
const spinS = ([x, y], q) => [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q)];
const add3 = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
const sub3 = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const mul3 = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
const mix3 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)];
// (turned about the z axis, the one pointing at us: + lifts the nose)
const spinZ = (p, r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};
const rgbOf = (h) => {
  const n = parseInt(h.slice(1, 7), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
// (0 -> 1 -> 0, smooth at both ends, over the window a..b)
const swell = (u, a, b) => (u <= a || u >= b ? 0 : Math.sin((Math.PI * (u - a)) / (b - a)) ** 2);

// ---------- Outlines (all turned the same way round, so filled together they make one union) ----------
function arcInto(out, c, r, a0, a1, n) {
  for (let i = 0; i <= n; i++) {
    const q = a0 + ((a1 - a0) * i) / n;
    out.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]);
  }
}
function disc(c, r, n = 18) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU;
    out.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]);
  }
  return out;
}
// A rounded tapering bone from p0 (half-width r0) to p1 (r1): two round ends joined by their
// tangents.
function pill(p0, r0, p1, r1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy);
  if (L <= Math.abs(r0 - r1) + 1e-3) return disc(r0 >= r1 ? p0 : p1, Math.max(r0, r1));
  const th = Math.atan2(dy, dx);
  const f = Math.PI / 2 - Math.asin((r0 - r1) / L);
  const out = [];
  arcInto(out, p1, r1, th - f, th + f, 7);
  arcInto(out, p0, r0, th + f, th + TAU - f, 11);
  return out;
}
const trace = (ctx, polys) => {
  ctx.beginPath();
  for (const p of polys) {
    if (p.length < 3) continue;
    p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }
};

// ---------- The view: turned a little toward us (yaw), seen a little from above (pitch) ----------
// Model space: x forward, y up, z toward us. Three orthonormal rows: screen x, screen y (down), and
// depth (toward us).
function viewOf(yawDeg, pitchDeg) {
  const cy = Math.cos(yawDeg * D2R);
  const sy = Math.sin(yawDeg * D2R);
  const cp = Math.cos(pitchDeg * D2R);
  const sp = Math.sin(pitchDeg * D2R);
  const RX = [cy, 0, -sy];
  const RY = [sy * sp, -cp, cy * sp];
  const RD = [sy * cp, sp, cy * cp];
  const dot = (r, p) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2];
  return { pt: (p) => [dot(RX, p), dot(RY, p)], depth: (p) => dot(RD, p), RX, RY, RD, dot };
}
// The outline of a round body (an ellipsoid: middle c, half-sizes r, turned th about z) as seen: an
// ellipse, worked out exactly (the shadow of the ellipsoid along the view).
function ellipsoidOutline(V, c, r, th, n = 40) {
  const axes = [[Math.cos(th), Math.sin(th), 0], [-Math.sin(th), Math.cos(th), 0], [0, 0, 1]];
  const B = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const rows = [V.RX, V.RY, V.RD];
  axes.forEach((e, i) => {
    const f = rows.map((row) => V.dot(row, e));
    const k = 1 / (r[i] * r[i]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) B[a][b] += f[a] * f[b] * k;
  });
  const m00 = B[0][0] - (B[0][2] * B[0][2]) / B[2][2];
  const m01 = B[0][1] - (B[0][2] * B[1][2]) / B[2][2];
  const m11 = B[1][1] - (B[1][2] * B[1][2]) / B[2][2];
  const ang = 0.5 * Math.atan2(2 * m01, m00 - m11);
  const l1 = (m00 + m11) / 2 + ((m00 - m11) / 2) * Math.cos(2 * ang) + m01 * Math.sin(2 * ang);
  const l2 = m00 + m11 - l1;
  const A = 1 / Math.sqrt(Math.max(1e-6, l1));
  const Bb = 1 / Math.sqrt(Math.max(1e-6, l2));
  const [cx, cy] = V.pt(c);
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const out = [];
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU;
    const x = Math.cos(q) * A;
    const y = Math.sin(q) * Bb;
    out.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
  }
  return out;
}

// ---------- The spiders (units: game px at scale 1) ----------
// hb: the head-body's middle above the ground, standing; ceph: its half length, height, width;
// abd: the abdomen's half-sizes, its waist (in the head-body's frame), its rest tilt (degrees, + up);
// legs: y of the roots (head-body frame), z of the roots (a share of its half width), and each pair
// front to back [x of its root, x and z of its tip at rest (fanned out ahead or behind, a little out
// to the side), the three bones (thigh, shin, tip), the widths at the root, the knee, the ankle and
// the tip, the angle the thigh is held up at (degrees)]; gait: half a stride,
// the lift, the share of the cycle a tip is down, cycles a second, the bob and the roll; front: how
// far the front legs are held up at rest; hop: little idle hops; soft: the soft body (the abdomen's
// spring [k, c], how hard a footfall jolts it, how hard the body's moves push it, and how much the
// whole body wobbles with it).
const ORBWEAVER = {
  name: 'Orb weaver',
  scale: 1.1,
  yaw: 12,
  pitch: 16,
  hb: 9,
  ceph: [8, 7.4, 6.8],
  abd: { r: [8.6, 8.6, 7.6], at: [-5.4, 1.4], tilt: 32 },
  legs: {
    y: -3.2,
    z: 0.6,
    n: [
      [3, 12.4, 4.4, [6.6, 8.6, 2.4], [2.7, 2.4, 2.4, 2.6], 34],
      [0.6, 5, 6, [5, 7, 2.4], [2.7, 2.4, 2.4, 2.6], 34],
      [-2.4, -6.4, 6, [5.4, 7.6, 2.4], [2.7, 2.4, 2.4, 2.6], 44],
      [-4.6, -13.6, 4.6, [7, 9.4, 2.4], [2.7, 2.4, 2.4, 2.6], 44],
    ],
  },
  gait: { half: 3.6, lift: 3.6, duty: 0.62, cadence: 1.1, bob: 0.35, roll: 0.9 },
  soft: { k: 90, c: 7, foot: 20, gain: 0.42, body: 0.3 },
  front: 0,
  hop: false,
  moves: ['toss', 'flick', 'bonk'],
};
export const SPIDER_PRESETS = { orbweaver: ORBWEAVER };
export const SPIDER_KINDS = ['orbweaver'];

// ---------- The moves (x, hop in body heights; lift in px; tip, abd in degrees) ----------
// Each move: anticT (its wind-up, played before its moment 0, the blow) and keys [time, pose, ease]
// from -anticT on (anything not in a key rests); the channels: x along its path, hop, lift (the
// body up), crouch (1 down on the ground), tip (the body turned, + nose up), flip (over onto its
// back), abd (the abdomen tilted, + up), fl (the front legs raised), fw (waving them), reach (front
// legs reaching ahead), fold (legs drawn in on the ground), tuck (legs tucked in the air), splay
// (legs spread).
// Effects: spark [times] at sparkAt (head), bubble [from, to], sling [pops out, thrown, gone], shake [from, to].
// Also: face (its face at a time), puff (moments its fur stands up), hoop (its tiny dreamcatcher on its foot: from, to).
export const SPIDER_MOVES = {
  toss: {
    anticT: 0.6,
    keys: [
      [-0.36, { fl: 0.9, tip: 3, abd: -2, crouch: 0.08 }, 'io'],
      [-0.12, { fl: 1.1, tip: 8, lift: 1.2, x: -0.06, abd: -8 }, 'io'],
      [0, { fl: 1.1, tip: 7, lift: 1, x: -0.06, abd: -8 }, 'io'],
      [0.1, { fl: 0.5, reach: 0.5, tip: -8, crouch: 0.15, x: 0.09, abd: 9 }, 'out'],
      [0.4, { fl: 0.3, reach: 0.3, tip: -6, crouch: 0.15, x: 0.07, abd: 4 }, 'io'],
      [1.1, {}, 'io'],
    ],
    hoop: [-0.5, 0],
    face: (t) => (t < -0.25 ? 'wonder' : t < 0.35 ? 'set' : 'sleepy'),
  },
  flick: {
    anticT: 0.6,
    keys: [
      [-0.34, { abd: -8, crouch: 0.3, tip: 4 }, 'io'],
      [-0.12, { abd: -15, crouch: 0.5, tip: 7, x: -0.05 }, 'io'],
      [0, { abd: 30, crouch: 0.05, tip: -9, x: 0.05 }, 'out'],
      [0.14, { abd: 35, crouch: 0.05, tip: -10, x: 0.06 }, 'io'],
      [0.5, { abd: -5, crouch: 0.15, tip: -2, x: 0.02 }, 'io'],
      [1.1, {}, 'io'],
    ],
    sling: [-0.5, -0.14, 0],
    puff: [0],
    face: (t) => (t < -0.3 ? 'sleepy' : t < 0.35 ? 'set' : 'sleepy'),
  },
  bonk: {
    anticT: 0.6,
    keys: [
      [-0.42, { tip: -5, crouch: 0.1 }, 'io'],
      [-0.14, { tip: 11, lift: 1.6, x: -0.08, abd: -7 }, 'io'],
      [0, { tip: -17, crouch: 0.3, x: 0.3, abd: 11 }, 'in'],
      [0.1, { tip: -20, crouch: 0.45, x: 0.3, abd: -4 }, 'out'],
      [0.62, { tip: -18, crouch: 0.46, x: 0.29 }, 'io'],
      [0.72, { tip: 9, lift: 1.6, crouch: 0, x: 0.2, abd: 8 }, 'out'],
      [1.05, { tip: 1, x: 0.12 }, 'io'],
      [1.6, {}, 'io'],
    ],
    spark: [0.01],
    sparkAt: 'head',
    bubble: [0.12, 0.66],
    puff: [0.68],
    face: (t) => (t < -0.4 ? 'sleepy' : t < 0.66 ? 'doze' : t < 1.15 ? 'startle' : 'calm'),
  },
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.05, { x: -0.05, tip: 12, crouch: 0.2, fl: 0.4, abd: -12, splay: 0.3 }, 'out'],
      [0.22, { x: -0.05, tip: 6, crouch: 0.15, fl: 0.2, abd: -5 }, 'io'],
      [0.6, {}, 'io'],
    ],
    puff: [0],
    face: () => 'ouch',
  },
  dance: {
    anticT: 0.3,
    keys: [
      [0, { tip: 5, lift: 0.6, fl: 1, abd: 4 }, 'io'],
      [0.35, { tip: 8, lift: 1.2, fl: 1.05, abd: 14, x: 0.04 }, 'io'],
      [0.7, { tip: 2, lift: 0.6, fl: 1, abd: -4, x: -0.04 }, 'io'],
      [1.05, { tip: 8, lift: 1.2, fl: 1.05, abd: 14, x: 0.04 }, 'io'],
      [1.4, { tip: 4, lift: 0.4, fl: 0.9, abd: 0 }, 'io'],
      [1.9, {}, 'io'],
    ],
    hoop: [-0.2, 1.6],
    face: () => 'happy',
  },
};
export const SPIDER_SHOW = Object.keys(SPIDER_MOVES);
// Its habits while it rests, all of them somebody trying to stay awake:
//   nod     drops off on its feet, a bubble growing at its nose; it pops, and it wakes with its fur on end
//   ruffle  shakes its coat out, a tuft or two floating off, and stands there twice as round
//   mend    spins a tiny dreamcatcher on its foot and watches the stars come off it
//   yawn    an enormous one, from its nose to the end of its back
const IDLES = {
  nod: {
    keys: [[0, {}], [0.9, { tip: -9, crouch: 0.16 }, 'io'], [1.06, { tip: -1, crouch: 0.04 }, 'out'], [1.4, { tip: -2, crouch: 0.06 }, 'io'], [2.2, { tip: -15, crouch: 0.32, abd: -3 }, 'io'], [3.4, { tip: -16, crouch: 0.35, abd: -3 }, 'io'], [3.52, { tip: 9, lift: 1.6, crouch: 0, abd: 8 }, 'out'], [3.9, { tip: 1 }, 'io'], [4.5, {}, 'io']],
    bubble: [2.05, 3.42],
    puff: [3.44],
    face: (u) => (u < 0.55 ? 'sleepy' : u < 1 ? 'doze' : u < 1.6 ? 'sleepy' : u < 3.42 ? 'doze' : u < 4 ? 'startle' : 'calm'),
  },
  ruffle: {
    keys: [[0, {}], [0.4, { crouch: 0.3, tip: -5, splay: 0.4 }, 'io'], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [0.49 + i * 0.09, { crouch: 0.22, tip: -2 + (i % 2 ? -4 : 4), abd: i % 2 ? 7 : -7, splay: 0.4 }, 'io']), [1.35, { lift: 0.8, tip: 3 }, 'out'], [2.2, {}, 'io']],
    shake: [0.36, 1.16],
    puff: [1.16, 0.6],
    face: (u) => (u < 0.3 ? 'calm' : u < 1.25 ? 'blink' : u < 2 ? 'happy' : 'calm'),
  },
  mend: {
    keys: [[0, {}], [0.6, { fl: 1, tip: 4 }, 'io'], [1.6, { fl: 1.05, tip: 6, abd: 3 }, 'io'], [2.7, { fl: 1, tip: 4 }, 'io'], [3.3, {}, 'io']],
    hoop: [0.55, 2.75],
    face: (u) => (u < 0.4 ? 'calm' : u < 1.9 ? 'wonder' : u < 2.7 ? 'happy' : 'sleepy'),
  },
  yawn: {
    keys: [[0, {}], [0.5, { tip: 3, crouch: 0.12 }, 'io'], [1.25, { tip: 13, lift: 1.7, abd: 15, splay: 0.3 }, 'io'], [1.8, { tip: 14, lift: 1.8, abd: 18, splay: 0.35 }, 'io'], [2.2, { tip: -4, crouch: 0.22, abd: -5 }, 'io'], [2.9, {}, 'io']],
    puff: [1.1, 0.6],
    face: (u) => (u < 0.5 ? 'sleepy' : u < 1.9 ? 'yawn' : u < 2.35 ? 'blink' : 'sleepy'),
  },
};
const IDLE_ORDER = ['nod', 'ruffle', 'mend', 'yawn'];
const CH = ['x', 'hop', 'lift', 'crouch', 'tip', 'flip', 'abd', 'fl', 'fw', 'reach', 'fold', 'tuck', 'splay'];
const EASE = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: smooth };
const endOf = (mv) => mv.keys[mv.keys.length - 1][0];
// A move's pose at time t: from rest at -anticT through its keys (x and hop turned into px).
function poseAt(mv, t, rest, H) {
  const keys = mv.keys[0][0] > -mv.anticT ? [[-mv.anticT, {}], ...mv.keys] : mv.keys;
  const full = (k) => {
    const o = { ...rest, ...k[1] };
    if ('x' in k[1]) o.x = k[1].x * H;
    if ('hop' in k[1]) o.hop = k[1].hop * H;
    return o;
  };
  if (t <= keys[0][0]) return full(keys[0]);
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return full(keys[keys.length - 1]);
  const p0 = full(keys[i]);
  const p1 = full(keys[i + 1]);
  const u = (EASE[keys[i + 1][2]] ?? smooth)(clamp((t - keys[i][0]) / Math.max(1e-6, keys[i + 1][0] - keys[i][0]), 0, 1));
  const out = {};
  for (const c of CH) out[c] = mix(p0[c] ?? 0, p1[c] ?? 0, u);
  return out;
}
// (0..1 through a short window after a moment, or -1)
const since = (at, t, len) => (t >= at && t <= at + len ? (t - at) / len : -1);
const EMPTY = () => sprite('rig|spiderblank', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));

// (a preset at its own size: every length in it times its scale)
function sized(P) {
  const k = P.scale ?? 1;
  const m = (v) => v * k;
  return {
    ...P,
    hb: m(P.hb),
    ceph: P.ceph.map(m),
    abd: { ...P.abd, r: P.abd.r.map(m), at: P.abd.at.map(m) },
    legs: { ...P.legs, y: m(P.legs.y), n: P.legs.n.map(([x, fx, fz, lens, w, up]) => [m(x), m(fx), m(fz), lens.map(m), w.map(m), up]) },
    gait: { ...P.gait, half: m(P.gait.half), lift: m(P.gait.lift), bob: m(P.gait.bob) },
  };
}

// ---------- One spider ----------
function spiderRig(kind) {
  const P = sized(SPIDER_PRESETS[kind]);
  const K = P.scale;
  const V = viewOf(P.yaw, P.pitch);
  const [RX, RY, RZ] = P.ceph;
  const AB = P.abd;
  const HB = P.hb;
  // The legs: roots in the head-body's frame, the way each points out, its step's phase.
  const legs = [];
  for (const side of [1, -1]) {
    P.legs.n.forEach(([x, fx, fz, lens, w, up], i) => {
      const root = [x, P.legs.y, side * RZ * P.legs.z];
      // (its tip at rest: fanned out ahead or behind, a little out to the side)
      const reach = Math.hypot(fx - x, fz - RZ * P.legs.z);
      const out = [(fx - x) / reach, 0, (side * (fz - RZ * P.legs.z)) / reach];
      // (the 4-4 pattern, with a small ripple from the back legs forward)
      const ph = ((i + (side > 0 ? 0 : 1)) % 2) * 0.5 + (3 - i) * 0.03;
      legs.push({ side, i, root, out, reach, lens, w, ph, up: up * D2R });
    });
  }
  const G = P.gait;
  const cycle = (2 * G.half) / G.duty;
  const speed = cycle * G.cadence;
  // A tip through its step: down (sliding back under the body exactly as far as the body goes),
  // then lifted in an eased arc and set down ahead.
  const stepAt = (u, ph) => {
    const q = frac(u + ph);
    if (q < G.duty) return { dx: G.half - (2 * G.half * q) / G.duty, lift: 0, v: -1 };
    const v = (q - G.duty) / (1 - G.duty);
    return { dx: -G.half + 2 * G.half * smooth(v), lift: G.lift * Math.sin(Math.PI * v) ** 0.8, v };
  };
  // The leg's three bones reaching the tip F (head-body frame), in the upright plane through the
  // root and the tip. A spider holds its thighs up: the thigh rises at its own angle (`up`, radians),
  // lowered only as far as it must be for the shin and the tip to reach F; the shin and the tip then
  // reach F with the ankle bowed outward, so the leg is one high soft arch.
  const legBones = (L, F, up) => {
    const R = L.root;
    const [l1, l2, l3] = L.lens;
    const dx = F[0] - R[0];
    const dz = F[2] - R[2];
    const hd = Math.hypot(dx, dz);
    // (right under its root the plane would be lost: it leans to the leg's own way out)
    const k = clamp(hd / 1.5, 0, 1);
    let ex = mix(L.out[0], hd > 1e-6 ? dx / hd : 0, k);
    let ez = mix(L.out[2], hd > 1e-6 ? dz / hd : 0, k);
    const el = Math.hypot(ex, ez) || 1;
    ex /= el;
    ez /= el;
    const fh = dx * ex + dz * ez;
    const fv = F[1] - R[1];
    const rho = Math.max(1e-3, Math.hypot(fh, fv));
    const phi = Math.atan2(fv, fh);
    // (the highest the thigh may stand with the rest still reaching: |F - knee| = the reach left)
    const reachOf = (D) => phi + Math.acos(clamp((rho * rho + l1 * l1 - D * D) / (2 * l1 * rho), -1, 1));
    const hi = reachOf((l2 + l3) * 0.985);
    const lo = reachOf(Math.abs(l2 - l3) + 0.4);
    // (a soft limit: eases into the highest it may go rather than stopping dead at it)
    const soft = 0.18;
    let a1 = up > hi - soft ? hi - soft * Math.exp(-(up - (hi - soft)) / soft) : up;
    a1 = Math.max(a1, Math.min(lo, hi - 0.05));
    const kn = [Math.cos(a1) * l1, Math.sin(a1) * l1];
    const kx = fh - kn[0];
    const ky = fv - kn[1];
    const dk = clamp(Math.hypot(kx, ky), Math.abs(l2 - l3) + 0.05, l2 + l3 - 0.005);
    const psi = Math.atan2(ky, kx);
    const g = Math.acos(clamp((l2 * l2 + dk * dk - l3 * l3) / (2 * l2 * dk), -1, 1));
    const an = [kn[0] + Math.cos(psi + g) * l2, kn[1] + Math.sin(psi + g) * l2];
    const tq = Math.atan2(fv - an[1], fh - an[0]);
    const tp = [an[0] + Math.cos(tq) * l3, an[1] + Math.sin(tq) * l3];
    const at = ([ph, pv]) => [R[0] + ex * ph, R[1] + pv, R[2] + ez * ph];
    return [R, at(kn), at(an), at(tp)];
  };
  // Sizes, from the rest pose.
  const abdRest = (() => {
    const th = AB.tilt * D2R;
    const c = [AB.at[0] - AB.r[0] * 0.84 * Math.cos(th), AB.at[1] + AB.r[0] * 0.84 * Math.sin(th)];
    return c;
  })();
  const H = HB + Math.max(RY, abdRest[1] + Math.hypot(AB.r[0] * Math.sin(AB.tilt * D2R), AB.r[1] * Math.cos(AB.tilt * D2R)));
  const SPAN = Math.max(...legs.map((L) => Math.abs(L.root[0] + L.out[0] * L.reach))) * 2 + 4;
  const REST_Y = RY + 0.25;

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const t = a.t + (m.uid % 7) * 1.3;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    // The step: its phase from the distance walked, and from its own moves along the ground.
    const odo = m.odo ?? 0;
    const dO = odo - (st.spOdo ?? odo);
    st.spOdo = odo;
    const dX = S.x - (st.spX ?? S.x);
    st.spX = S.x;
    const tipDeg = S.tip + 180 * clamp(S.flip, -0.2, 1.2);
    // (in the air, hanging head-down, or on its back: no tip is on the ground)
    const air = Math.max(smooth((S.hop - 0.6) / (HB * 0.7)), smooth((Math.abs(tipDeg) - 35) / 30));
    const went = (Math.abs(dO) < 40 ? dO : 0) + dX * (1 - air);
    st.spU = frac((st.spU ?? 0) + went / cycle);
    const u = st.spU;
    const pace = dt > 0 ? Math.abs(went) / dt : 0;
    st.spPace = (st.spPace ?? 0) + (pace - (st.spPace ?? 0)) * Math.min(1, dt * 9);
    st.spW = (st.spW ?? 0) + (clamp(st.spPace / (speed * 0.3), 0, 1) - (st.spW ?? 0)) * Math.min(1, dt * 10);
    const w = st.spW;
    // (its real steps a second each foot, for the walk-pace check; its stride is its own, never stretched)
    a.gait = { run: clamp((pace / cycle - 2.2) / 1.5, 0, 1), cadence: pace / cycle, k: 1 };
    // The body: its height (crouched down to the ground, lifted, hopping), a light bob as each set of
    // four takes the weight and a small roll; never into the ground, however it turns.
    const bob = w * G.bob * Math.cos(2 * TAU * u);
    const roll = w * G.roll * Math.sin(TAU * u);
    // The soft body (volume kept: parts only turn and shift about their roots, nothing is scaled).
    // The abdomen hangs on its waist on damped springs: it turns (th, degrees) and slides a little
    // fore and aft (sx, px), lagging the body, jolted by each footfall, thrown by hops, landings, hits
    // and sudden stops, then wobbling once or twice and settling; its tip lags its middle a little
    // more, so it bends rather than swinging stiffly. The whole body rocks a little with it (a heavy
    // spider most).
    const SB = P.soft;
    const ab = (st.spAb ??= { th: 0, w: 0, sx: 0, sv: 0, bt: 0, bw: 0, y: null, vy: 0, ay: 0, vx: 0, ax: 0, u: null, hit: a.mo.hitT });
    let by = mix(HB, REST_Y, clamp(S.crouch, -0.3, 1.1)) + S.lift * K + bob + S.hop;
    if (dt > 0) {
      const vx = went / dt;
      if (ab.y !== null) {
        const vy = (by - ab.y) / dt;
        const f = Math.min(1, dt * 20);
        ab.ay += (clamp((vy - ab.vy) / dt, -3000, 3000) - ab.ay) * f;
        ab.ax += (clamp((vx - ab.vx) / dt, -2500, 2500) - ab.ax) * f;
        ab.vy = vy;
      }
      ab.vx = vx;
      ab.y = by;
      // (a footfall: either set of four coming down)
      if (ab.u !== null && w > 0.05) {
        for (const ph of [0, 0.5]) {
          const q0 = frac(ab.u + ph);
          const q1 = frac(u + ph);
          if (Math.abs(went) < cycle * 0.5 && ((went > 0 && q1 < q0) || (went < 0 && q1 > q0))) {
            ab.w -= SB.foot * w;
            ab.bw -= SB.foot * 0.25 * w;
          }
        }
      }
      ab.u = u;
      // (a hit lands)
      if (a.mo.hitT !== ab.hit) {
        ab.hit = a.mo.hitT;
        if (m.hp > 0) {
          ab.w -= 90;
          ab.sv -= 14 * K;
          ab.bw += 30;
        }
      }
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / n;
      for (let k = 0; k < n; k++) {
        ab.w += (-SB.k * ab.th - SB.c * ab.w - SB.gain * ab.ay + 0.12 * ab.ax) * h;
        ab.th += ab.w * h;
        ab.sv += (-SB.k * 1.3 * ab.sx - SB.c * 1.2 * ab.sv - 0.0016 * K * ab.ax) * h;
        ab.sx += ab.sv * h;
        ab.bw += (-SB.k * 1.6 * ab.bt - SB.c * 1.3 * ab.bw - SB.gain * 0.25 * ab.ay - 0.03 * ab.ax) * h;
        ab.bt += ab.bw * h;
      }
      ab.th = clamp(ab.th, -16, 16);
      ab.sx = clamp(ab.sx, -0.9 * K, 0.9 * K);
      ab.bt = clamp(ab.bt, -6, 6);
      if (![ab.th, ab.w, ab.sx, ab.sv, ab.bt, ab.bw].every(Number.isFinite)) Object.assign(ab, { th: 0, w: 0, sx: 0, sv: 0, bt: 0, bw: 0 });
    }
    const wob = ab.bt * SB.body * D2R;
    const tip = (tipDeg + roll) * D2R + wob;
    const thA = (AB.tilt + S.abd + ab.th - ab.bt * SB.body) * D2R;
    // (the shape turns a little further than its middle swings: a soft bend at the waist)
    const thS = thA + ab.th * 0.35 * D2R;
    const abC = [AB.at[0] - AB.r[0] * 0.84 * Math.cos(thA) + ab.sx, AB.at[1] + AB.r[0] * 0.84 * Math.sin(thA), 0];
    const cephLow = Math.hypot(RX * Math.sin(tip), RY * Math.cos(tip));
    const abW = spinZ(abC, tip);
    const abLow = -abW[1] + Math.hypot(AB.r[0] * Math.sin(tip - thS), AB.r[1] * Math.cos(tip - thS));
    by = Math.max(by, Math.max(cephLow, abLow) + 0.2);
    const pos = [S.x, by, 0];
    const world = (p) => add3(pos, spinZ(p, tip));
    const toLocal = (p) => spinZ(sub3(p, pos), -tip);
    const scr = (p) => V.pt(world(p));
    // The legs: each tip where the step, the pose and the move put it.
    const tuck = clamp(S.tuck, 0, 1.1);
    const fold = clamp(S.fold, 0, 1);
    const splay = clamp(S.splay, 0, 1);
    const reachK = clamp(S.reach, 0, 1.2);
    const fl = clamp(S.fl + P.front, 0, 1.25);
    const onBack = smooth(clamp(S.flip, 0, 1) * 2 - 1);
    const taps = a.spTap ?? [];
    const LEG = [];
    for (const L of legs) {
      const g = stepAt(u, L.ph);
      const k = L.reach * (1 + 0.14 * splay - 0.42 * fold);
      // (standing about, a leg now and then lifts, shifts a touch ahead and sets down again)
      const tap = taps[L.i + (L.side > 0 ? 0 : 4)] ?? 0;
      const Fw = [S.x + L.root[0] + L.out[0] * k + g.dx * w + tap * 0.45 * K, g.lift * w + tap * 1.3 * K, L.root[2] + L.out[2] * k];
      let F = toLocal(Fw);
      // (in the air: hanging relaxed, spread a little)
      // (hanging: drooping the way the ground is, whichever way the body is turned)
      const Fa = add3(L.root, add3(mul3(L.out, L.reach * (0.82 + 0.22 * splay)), add3([0, -HB * 0.15, 0], spinZ([0, -HB * 0.22, 0], -tip))));
      F = mix3(F, Fa, air);
      // (tucked in close; on its back, wiggling)
      const wig = onBack * Math.sin(t * 9 + L.i * 1.7 + (L.side > 0 ? 0 : 2.2));
      const Ft = add3(L.root, add3(mul3(L.out, L.reach * 0.4), [wig * 0.5 * K, (-1.3 + Math.cos(t * 9 + L.i * 1.7) * onBack * 0.45) * K, 0]));
      F = mix3(F, Ft, tuck);
      // (the thigh's angle: its own, a little higher as the tip swings, folded up, tucked; lower
      // spread out or hanging in the air)
      // (the thigh's angle: its own; the knee lifting as the tip swings (and as it taps), dipping as
      // the weight comes onto a leg just set down, breathing a little standing about; higher folded
      // up or tucked, lower spread out or hanging in the air)
      const q = frac(u + L.ph);
      const swing = g.v >= 0 ? Math.sin(Math.PI * g.v) * w : 0;
      const press = g.v < 0 ? swell(q, 0, G.duty * 0.5) * w : 0;
      let up = L.up + 0.24 * swing + 0.2 * tap - 0.1 * press + 0.035 * Math.sin(t * 1.3 + L.i * 1.9 + L.side) * (1 - w) + 0.26 * fold - 0.14 * splay - 0.1 * air + 0.3 * Math.min(1, tuck);
      let curl = swing + 0.8 * tap + 0.5 * Math.min(1, tuck);
      if (L.i === 0) {
        // the front legs: the far one raised (never the near one: it would cross its face), both reaching ahead
        const up1 = L.side > 0 ? 0 : clamp(fl, 0, 1);
        const wv = S.fw * Math.sin(t * 6.5);
        const Fr = add3(L.root, [(11.6 + wv * 0.8) * K, (9.5 + Math.max(0, fl - 1) * 8) * K, 0]);
        F = mix3(F, Fr, up1);
        up = mix(up, 62 * D2R, up1);
        const Fre = add3(L.root, [L.reach * 1.05, -HB * 0.3, L.side * L.reach * 0.28]);
        F = mix3(F, Fre, Math.min(1, reachK));
        up = mix(up, 30 * D2R, Math.min(1, reachK));
      } else if (L.i === 1) {
        const Fr = add3(L.root, [L.reach * 0.5, HB * 0.15, L.side * L.reach * 0.5]);
        F = mix3(F, Fr, L.side > 0 ? 0 : clamp(fl, 0, 1) * 0.3);
        const Fre = add3(L.root, [L.reach * 0.9, -HB * 0.35, L.side * L.reach * 0.45]);
        F = mix3(F, Fre, Math.min(1, reachK) * 0.6);
      }
      // (the knee and the tip on their own damped springs: they lag the foot a little, and overshoot
      // and settle after a fast move)
      const sl = ((st.spLeg ??= {})[`${L.side}${L.i}`] ??= { up, uv: 0, cu: curl, cv: 0 });
      if (dt > 0) {
        const n = Math.max(1, Math.ceil(dt / (1 / 240)));
        for (let j = 0; j < n; j++) {
          sl.uv += (-340 * (sl.up - up) - 21 * sl.uv) * (dt / n);
          sl.up += sl.uv * (dt / n);
          sl.cv += (-260 * (sl.cu - curl) - 18 * sl.cv) * (dt / n);
          sl.cu += sl.cv * (dt / n);
        }
        if (!Number.isFinite(sl.up + sl.cu)) Object.assign(sl, { up, uv: 0, cu: curl, cv: 0 });
      } else Object.assign(sl, { up, cu: curl });
      // (a lifted tip curls in a little; on the ground it is exactly where it was set down)
      const offGround = smooth(Math.max((g.lift * w + tap * 1.3 * K) / (G.lift * 0.35), air, Math.min(1, tuck)));
      const cu = clamp(sl.cu, -0.3, 1.4) * offGround;
      F = add3(F, [-L.out[0] * L.lens[2] * 0.4 * cu, L.lens[2] * 0.3 * cu, -L.out[2] * L.lens[2] * 0.4 * cu]);
      const bones = legBones(L, F, sl.up);
      LEG.push({ L, pts: bones.map(scr), depth: V.depth(world(bones[1])), root: scr(L.root), foot: world(bones[3]), len: L.lens[0] + L.lens[1] });
    }
    const legsOf = (side) => LEG.filter((g) => g.L.side === side).sort((p, q) => p.depth - q.depth);
    // The body's two round parts, seen.
    const cephO = [0, 0, 0];
    const ceph = ellipsoidOutline(V, world(cephO), [RX, RY, RZ], tip);
    const abd = ellipsoidOutline(V, world(abC), AB.r, tip - thS);
    const spinLocal = add3(abC, spinZ([-AB.r[0] * 0.93, -AB.r[1] * 0.16, 0], -thS));
    const nub = ellipsoidOutline(V, world(spinLocal), [1.4 * K, 1.2 * K, 1.3 * K], tip - thS, 20);
    // Guides on the head-body: the eye line across its front, the middle line along the top (only
    // where they face us).
    const surf = (lat, lon) => {
      const q = [RX * Math.cos(lat) * Math.cos(lon), RY * Math.sin(lat), RZ * Math.cos(lat) * Math.sin(lon)];
      const nrm = spinZ([q[0] / (RX * RX), q[1] / (RY * RY), q[2] / (RZ * RZ)], tip);
      return { p: scr(q), vis: V.dot(V.RD, nrm) / Math.hypot(...nrm) };
    };
    const eyeLine = [];
    for (let k = 0; k <= 24; k++) eyeLine.push(surf(20 * D2R, mix(-40, 85, k / 24) * D2R));
    const midLine = [];
    for (let k = 0; k <= 16; k++) midLine.push(surf(mix(64, 150, k / 16) * D2R, 0));
    // (where things happen, for the effects)
    const fronts = LEG.filter((g) => g.L.i === 0).map((g) => V.pt(g.foot));
    return {
      pos, tip, by,
      ceph, abd, nub,
      cephAt: scr([0, 0, 0]), nose: add2(scr([0, 0, 0]), spinS([3.4, 4.4], -tip)), abdAt: scr(abC), abdTurn: -tip + (thS - AB.tilt * D2R),
      cephLit: scr([RX * 0.15, RY * 0.6, RZ * 0.45]), cephShade: scr([-RX * 0.5, -RY * 0.7, RZ * 0.2]),
      abdLit: scr(add3(abC, spinZ([AB.r[0] * 0.1, AB.r[1] * 0.62, 0], -thS))), abdShade: scr(add3(abC, spinZ([-AB.r[0] * 0.3, -AB.r[1] * 0.8, 0], -thS))),
      eyeLine, midLine,
      far: legsOf(-1), near: legsOf(1),
      hold: V.pt(LEG.find((g) => g.L.i === 0 && g.L.side < 0).foot),
      spots: {
        head: scr([RX * 1.02, -RY * 0.1, 0]),
        front: [(fronts[0][0] + fronts[1][0]) / 2, Math.max(fronts[0][1], fronts[1][1])],
        feet: [S.x, 0],
        body: [S.x, -RY],
      },
    };
  }

  // ---------- Drawing ----------
  const toneRgb = (a, col) => {
    const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 7));
    return rgbOf(col).map((v) => Math.round(v + (255 - v) * k));
  };
  const tone = (a, col, al = 1) => {
    const [r, g, b] = toneRgb(a, col);
    return al >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${al})`;
  };
  // (a colour fading out round a point: where a near limb grows out of the body)
  const fade = (ctx, a, col, at, r0, r1, al = 1) => {
    const [r, g, b] = toneRgb(a, col);
    const gr = ctx.createRadialGradient(at[0], at[1], r0, at[0], at[1], r1);
    gr.addColorStop(0, `rgba(${r},${g},${b},0)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},${al})`);
    return gr;
  };
  // (a soft light or shade round a point)
  const glow = (ctx, a, at, r, col, k) => {
    const [cr, cg, cb] = toneRgb(a, col);
    const gr = ctx.createRadialGradient(at[0], at[1], 0, at[0], at[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(at[0] - r, at[1] - r, r * 2, r * 2);
  };
  const ink = (ctx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const legPolys = (g) => {
    const [R, K, A, T] = g.pts;
    const [w0, w1, w2, w3] = g.L.w;
    return [pill(R, w0 / 2, K, w1 / 2), pill(K, w1 / 2, A, w2 / 2), pill(A, w2 / 2, T, w3 / 2), disc(K, w1 * 0.53)];
  };
  // A limb's fill: where it crosses limbs already drawn, the soft shade it casts on them (`shadeOn`);
  // where it crosses them or the body (`seamOn`), a faint seam just outside its edge (drawn before
  // its fill, so only the outer half shows; never a full line); its own colour, with a soft rim of
  // shade along its lower edge. A near limb fades into the body over its root, so no root ever shows.
  function limbFill(ctx, a, polys, shadeOn, seamOn, col, shade, root, r0 = 0, r1 = 0) {
    const paint = (c, al = 1) => (root ? fade(ctx, a, c, root, r0, r1, al) : tone(a, c, al));
    if (shadeOn.length) {
      ctx.save();
      trace(ctx, shadeOn);
      ctx.clip('nonzero');
      ctx.translate(0.4, 0.7);
      trace(ctx, polys);
      ctx.fillStyle = paint(shade, 0.45);
      ctx.fill('nonzero');
      ctx.restore();
    }
    if (seamOn.length) {
      ctx.save();
      trace(ctx, seamOn);
      ctx.clip('nonzero');
      trace(ctx, polys);
      ctx.strokeStyle = root ? fade(ctx, a, C.deep, root, r1, r1 + (r1 - r0) * 1.4, 0.85) : tone(a, C.deep, 0.85);
      ctx.lineWidth = 1.3;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
    trace(ctx, polys);
    ctx.fillStyle = paint(shade);
    ctx.fill('nonzero');
    ctx.save();
    trace(ctx, polys);
    ctx.clip('nonzero');
    ctx.translate(-0.3, -0.75);
    trace(ctx, polys);
    ctx.fillStyle = paint(col);
    ctx.fill('nonzero');
    ctx.restore();
  }
  // The legs. The far side's behind the body, a shade darker. The near side's in front: they come
  // out from under the head-body (its round side bulges over their roots, so no root ever shows) and
  // pass in front of the abdomen.
  // (its sock: the foot and the end of the shin in cream, a rose band round the top)
  function sock(ctx, a, g, far) {
    const [, K1, A1, F1] = g.pts;
    const [, w1, w2, w3] = g.L.w;
    const top = [mix(K1[0], A1[0], 0.62), mix(K1[1], A1[1], 0.62)];
    const w0 = mix(w1, w2, 0.62) / 2;
    limbFill(ctx, a, [pill(top, w0, A1, w2 / 2), pill(A1, w2 / 2, F1, w3 / 2)], [], [], far ? SOCK.far : SOCK.base, far ? SOCK.farSh : SOCK.sh, null);
    const q = Math.atan2(A1[1] - K1[1], A1[0] - K1[0]) + Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(top[0] - Math.cos(q) * w0 * 0.9, top[1] - Math.sin(q) * w0 * 0.9);
    ctx.lineTo(top[0] + Math.cos(q) * w0 * 0.9, top[1] + Math.sin(q) * w0 * 0.9);
    ctx.strokeStyle = tone(a, SOCK.band, far ? 0.75 : 1);
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'butt';
    ctx.stroke();
  }
  function drawLegs(ctx, a, mode, near) {
    const sk = a.sp;
    const list = near ? sk.near : sk.far;
    if (mode === 'line') {
      trace(ctx, list.flatMap(legPolys));
      return ink(ctx);
    }
    const done = [];
    for (const g of list) {
      const polys = legPolys(g);
      if (near) {
        limbFill(ctx, a, polys, done, [sk.abd, sk.nub, ...done], C.base, C.sh, null, 0);
        sock(ctx, a, g, false);
      } else {
        limbFill(ctx, a, polys, done, done, C.sh, C.deep, null, 0);
        sock(ctx, a, g, true);
      }
      done.push(...polys);
    }
  }
  // (painted, ./head.js: the back with its dreamcatcher, the feathers hanging straight down off it, the head)
  const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 7));
  function drawAbdomen(ctx, a, mode) {
    const sk = a.sp;
    ctx.save();
    ctx.translate(...sk.abdAt);
    ctx.rotate(sk.abdTurn);
    paintBack(ctx, mode, flashOf(a), a.mo.rig.dsCoat, a.dsBreath);
    ctx.restore();
  }
  function drawFeathers(ctx, a, mode) {
    const sk = a.sp;
    sk.feathers.forEach(({ at, q }, i) => {
      ctx.save();
      ctx.translate(...at);
      ctx.rotate(q);
      drawFeather(ctx, mode, flashOf(a), i);
      ctx.restore();
    });
  }
  function drawCeph(ctx, a, mode) {
    const sk = a.sp;
    ctx.save();
    ctx.translate(...sk.cephAt);
    ctx.rotate(-sk.tip);
    paintHead(ctx, mode, flashOf(a), a.dsFace, a.mo.rig.dsCoat, a.dsBreath);
    ctx.restore();
  }

  // ---------- Effects: the tiny dreamcatcher, the sleepy bubble, stars on a bonk, floating tufts ----------
  // (a soft little bubble, its light up on one side; `pop` 0..1 once it goes)
  const bubble = (ctx, x, y, rr, pop) => {
    ctx.save();
    if (pop > 0) {
      ctx.globalAlpha = 1 - pop;
      ctx.strokeStyle = '#8fa6e0';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1;
      for (let j = 0; j < 6; j++) {
        const q = (j / 6) * TAU + 0.3;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(q) * rr * (0.9 + pop * 0.5), y + Math.sin(q) * rr * (0.9 + pop * 0.5));
        ctx.lineTo(x + Math.cos(q) * rr * (1.15 + pop * 0.7), y + Math.sin(q) * rr * (1.15 + pop * 0.7));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (rr > 0.2) {
      const g = ctx.createRadialGradient(x - rr * 0.2, y - rr * 0.2, rr * 0.1, x, y, rr);
      g.addColorStop(0, 'rgba(236,246,255,0.35)');
      g.addColorStop(0.75, 'rgba(190,218,255,0.55)');
      g.addColorStop(1, 'rgba(160,190,245,0.85)');
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = '#6f7fc0';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - rr * 0.36, y - rr * 0.42, rr * 0.26, rr * 0.17, -0.7, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.restore();
  };
  function drawFx(ctx, m, a) {
    const sk = a.sp;
    const mv = a.spMove?.mv ?? (a.dsIdle ? IDLES[a.dsIdle.name] : null);
    const t = a.spMove?.t ?? a.dsIdle?.u ?? 0;
    const al = a.spMove ? 1 : (a.dsIdle?.k ?? 0);
    const now = a.t;
    ctx.save();
    if (mv?.hoop && t >= mv.hoop[0] && t < mv.hoop[1]) {
      // twirled on its raised foot: pops out, spins up, sheds a star now and then
      const [h0, h1] = mv.hoop;
      const thrown = mv === SPIDER_MOVES.toss;
      const k = smooth((t - h0) / 0.22);
      const out = thrown ? 1 : 1 - smooth((t - h1 + 0.2) / 0.2);
      const rr = 4.6 * (k + 0.18 * swell((t - h0) / 0.3, 0.4, 1)) * out * al;
      const [x, y] = [sk.hold[0], sk.hold[1] - 4.4 * k];
      dreamHoop(ctx, x, y, rr, (t - h0) * 3 + (thrown ? (t - h0) ** 2 * 26 : 0), 1, 0.18 * Math.sin(now * 3));
      if (!thrown) {
        for (let j = 0; j < 3; j++) {
          const u = frac((t - h0) * 0.55 + j / 3);
          if (t - h0 < u / 0.55) continue;
          const q = j * 2.1 + 0.4;
          dreamStar(ctx, x + Math.cos(q) * 5 + Math.sin(u * 5 + j) * 1.4, y - 2 - u * 8, 1.5, u * 2 + j, Math.sin(Math.PI * u) * out * al, j % 2 ? '#ffd0e0' : '#fff0b0');
        }
      }
    }
    if (mv?.sling && t >= mv.sling[0] && t < mv.sling[2]) {
      // popped out of the web on its back, then slung over its head
      const [s0, s1, s2] = mv.sling;
      const k = smooth((t - s0) / 0.25);
      const c = Math.cos(sk.abdTurn);
      const n = Math.sin(sk.abdTurn);
      const from = [sk.abdAt[0] + (HOOP.x * c - HOOP.y * n) * FK, sk.abdAt[1] + (HOOP.x * n + HOOP.y * c) * FK];
      const to = [m.def.w * 0.3, -m.def.h * 0.6];
      const u = clamp((t - s1) / (s2 - s1), 0, 1);
      const x = mix(from[0], to[0], u);
      const y = mix(from[1], to[1], u) - Math.sin(Math.PI * u) * 17;
      dreamHoop(ctx, x, y, 4.6 * k * (1 + 0.15 * swell((t - s0) / 0.3, 0.5, 1)), (t - s0) * 4 + u * 5, 1, u * 1.1);
    }
    if (mv?.bubble && al > 0.3) {
      const [b0, b1] = mv.bubble;
      const len = b1 - b0;
      const [x, y] = sk.nose;
      const rr = (q) => 4.2 * smooth((q - b0) / (len * 0.75)) * (1 + 0.12 * Math.sin((q - b0) * 5));
      if (t >= b0 && t < b1) bubble(ctx, x + rr(t) * 0.8, y + rr(t) * 0.45, rr(t), 0);
      else if (t >= b1 && t < b1 + 0.2) bubble(ctx, x + rr(b1) * 0.8, y + rr(b1) * 0.45, rr(b1), (t - b1) / 0.2 + 0.01);
    } else if (a.dsNap) {
      const rr = 3.4 + 1.3 * Math.sin(now * 0.8);
      bubble(ctx, sk.nose[0] + rr * 0.8, sk.nose[1] + rr * 0.45, rr, 0);
    }
    if (mv?.shake) {
      // (a few tufts shaken loose, drifting down)
      for (let j = 0; j < 4; j++) {
        const u = (t - mv.shake[0] - 0.15 - j * 0.16) / 1.1;
        if (u <= 0 || u >= 1) continue;
        const side = j % 2 ? 1 : -1;
        const x = sk.abdAt[0] + 9 + side * (7 + u * 7) + Math.sin(u * 7 + j) * 1.5;
        const y = sk.abdAt[1] - 8 - Math.sin(u * 2.4) * 5 + u * u * 6;
        ctx.globalAlpha = Math.min(1, (1 - u) * 2.2) * al;
        for (const [grow, col] of [[0.6, '#7f96d6'], [0, '#dcedfd']]) {
          ctx.fillStyle = col;
          for (const [dx, dy, q] of [[-1.1, 0.2, 1.1], [1, 0.3, 1], [0, -0.6, 1.4]]) {
            ctx.beginPath();
            ctx.arc(x + dx, y + dy, q + grow, 0, TAU);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    for (const s0 of mv?.spark ?? []) {
      // soft round stars, popping out in a ring where its head lands
      const k = since(s0, t, 0.5);
      if (k < 0) continue;
      const [x, y] = sk.spots[mv.sparkAt] ?? sk.spots.head;
      const e = 1 - (1 - k) ** 3;
      for (let j = 0; j < 5; j++) {
        const q = -1.75 + j * 0.62;
        dreamStar(ctx, x + 4 + Math.cos(q) * (3 + 9 * e), y - 3 + Math.sin(q) * (4 + 9 * e) + k * k * 4, 2.3 - (j % 2) * 0.6, k * 2 + j, 1 - k * k, j % 2 ? '#ffd0e0' : '#fff0b0');
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && SPIDER_MOVES[m.act.name]) {
      const mv = SPIDER_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + endOf(mv)) return [mv, T - mv.anticT];
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.spAtk) {
        const pool = m.def.moves ?? P.moves;
        // (close enough to touch, it bonks; from afar, one of the two that throw: world/dungeon.js m.swingFar)
        const own = m.swingFar === undefined ? pool : pool.filter((n) => Boolean(m.def.fight?.close?.includes(n)) !== m.swingFar);
        const from = own.length ? own : pool;
        st.spN = (st.spN ?? m.uid) + 1;
        st.spPick = m.move ?? from[st.spN % from.length];
      }
      st.spAtk = true;
      const mv = SPIDER_MOVES[st.spPick];
      if (mv) return [mv, a.ph.since >= 0 ? a.ph.since : -(1 - a.ph.antic) * mv.anticT];
    } else st.spAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < endOf(SPIDER_MOVES.hurt)) return [SPIDER_MOVES.hurt, a.hurtAgo];
    const happy = SPIDER_MOVES.dance;
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < happy.anticT + endOf(happy)) return [happy, gl - happy.anticT];
    // (a happy beat in a cutscene: dancing on a loop)
    if (m.hp > 0 && m.cine?.mood === 'happy') {
      const len = happy.anticT + endOf(happy) + 0.4;
      return [happy, (a.now % len) - happy.anticT];
    }
    return [null, 0];
  }
  const seq = [
    ['legsFar', (ctx, a, mode) => drawLegs(ctx, a, mode, false)],
    ['abdomen', drawAbdomen],
    ['feathers', drawFeathers],
    ['legsNear', (ctx, a, mode) => drawLegs(ctx, a, mode, true)],
    ['ceph', drawCeph],
  ];
  const parts = [
    ...seq.map(([name, draw]) => ({ name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => draw(ctx, a, 'line') })),
    ...seq.map(([name, draw]) => ({ name: `${name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => draw(ctx, a, 'fill') })),
  ];
  const RW = Math.ceil(SPAN * 1.6 + 20);
  const RH = Math.ceil(H * 2.4 + 10);
  const rig = makeRig({
    w: RW,
    h: RH,
    soft: true,
    stride: cycle,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'tip' || c === 'flip' ? [190, 23] : [170, 21]])),
    walkStiff: { lift: [500, 44], tip: [300, 32] },
    fast: CH.filter((c) => c !== 'fw'),
    fastNow: (m, a) => Boolean(a.mo.rig?.spActive),
    kick: { tip: 90, abd: -120 },
    turnKick: { tip: 50, lift: -14 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.3;
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      // Standing about: the back breathing, a slow glance now and then, a leg shifting.
      const calm = (1 - a.walkW) * (a.calm ?? 1);
      const breath = Math.sin(t * 1.3);
      const blk = Math.floor(t / 4.3);
      const look = mix(rnd(blk - 1), rnd(blk), smooth(((t / 4.3) % 1) / 0.18)) * 2 - 1;
      const tt = t % 7.7;
      const order = [3, 7, 2, 6, 1, 5, 0, 4];
      const tap = new Array(8).fill(0);
      order.forEach((li, k) => {
        tap[li] = hold(tt, 3 + k * 0.16, 3.09 + k * 0.16, 3.14 + k * 0.16, 3.28 + k * 0.16) * calm;
      });
      a.spTap = tap;
      const idle = {
        x: 0, hop: 0, lift: breath * 0.12, crouch: 0.04, tip: look * 2 - 1 + Math.sin(t * 0.9) * 1.2, flip: 0, abd: breath * 1.8,
        fl: 0, fw: 0, reach: 0, fold: 0, tuck: 0, splay: 0,
      };
      const walk = { ...idle, hop: 0, lift: 0, crouch: 0.02, tip: -1.5, abd: 2 };
      const [mv, mt] = moveNow(m, a, st);
      const base = {};
      for (const c of CH) base[c] = mix(idle[c], walk[c], a.walkW);
      const out = mv ? poseAt(mv, mt, base, H) : { ...base };
      // Poses, asleep (a nap), beaten, a mood in a cutscene.
      const nap = m.habit?.kind === 'nap' && a.now < (m.habit.until ?? 0) && m.hp > 0;
      const pose = nap ? 'sleep' : m.pose;
      const slow = Math.sin(t * 0.8);
      if (pose === 'rest') Object.assign(out, { crouch: 0.92, fold: 1, abd: -3 + breath * 1.2, lift: breath * 0.1, fl: 0 });
      else if (pose === 'curl') Object.assign(out, { crouch: 1, tuck: 0.85, fold: 0.6, abd: -5, tip: -3, fl: 0 });
      else if (pose === 'sleep') Object.assign(out, { crouch: 1, fold: 1, tuck: 0.35, abd: -5 + slow * 2, tip: -4, lift: slow * 0.18, fl: 0, hop: 0 });
      if (m.hp <= 0) Object.assign(out, { crouch: 1, tuck: 0.7, fold: 0.6, tip: -5, abd: -6, fl: 0, fw: 0, flip: 0, hop: 0, reach: 0 });
      else if (!mv && m.cine?.mood === 'sad') Object.assign(out, { crouch: 0.55, tip: -6, abd: -6, fl: 0 });
      else if (!mv && m.cine?.mood === 'angry') Object.assign(out, { tip: 8, lift: 1.2, fl: 0.7, abd: -8 });
      // The habits: one at a time, a pause between, only while it truly stands about, and only one its rest is long
      // enough for.
      const now = a.now ?? t;
      const free = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && a.walkW < 0.08 ? 1 : 0;
      st.dsCalm = mix(st.dsCalm ?? 0, free, Math.min(1, (a.dt ?? 0) * (free ? 7 : 11)));
      let I = st.dsIdle ?? null;
      if (I && st.dsCalm < 0.03 && !free) I = null;
      if (I?.name && now - I.t0 > endOf(IDLES[I.name])) I = { name: null, until: now + 1 + 0.6 * ((st.dsOrd ?? 0) % 2) };
      if (I && !I.name && now >= I.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.dsOrd ??= (m.uid ?? 0) % IDLE_ORDER.length;
        const n = IDLE_ORDER.findIndex((_, i) => endOf(IDLES[IDLE_ORDER[(st.dsOrd + i) % IDLE_ORDER.length]]) + 0.15 <= left);
        if (free && n >= 0) {
          I = { name: IDLE_ORDER[(st.dsOrd + n) % IDLE_ORDER.length], t0: now };
          st.dsOrd += n + 1;
        } else I = { name: null, until: now + 0.4 };
      }
      if (!I && free) I = { name: null, until: now + 0.5 };
      st.dsIdle = I;
      a.dsIdle = null;
      let idleFace = null;
      if (I?.name && st.dsCalm > 0.01) {
        const u = now - I.t0;
        const D = IDLES[I.name];
        const act = poseAt(D, u, base, H);
        const k = st.dsCalm * smooth(u / 0.15) * (1 - smooth((u - endOf(D) + 0.15) / 0.15));
        for (const c of CH) out[c] = mix(out[c] ?? 0, act[c] ?? 0, k);
        a.dsIdle = { name: I.name, u, k };
        if (k > 0.3) idleFace = D.face(u);
      }
      // (a slow, heavy blink: half shut, shut, half shut)
      const bl = (t + (m.uid ?? 0) * 0.7) % 4.4;
      const lids = bl < 0.1 || (bl > 0.28 && bl < 0.4) ? 'sleepy' : bl <= 0.28 ? 'blink' : 'calm';
      a.dsNap = pose === 'sleep' && m.hp > 0;
      a.dsFace = m.hp <= 0 || (a.hurtAgo ?? 9) < 0.4 ? 'ouch' : mv ? mv.face(mt) : a.dsNap ? 'doze' : idleFace ?? lids;
      // (its coat: what its fur is doing)
      const D = mv ?? (a.dsIdle ? IDLES[a.dsIdle.name] : null);
      const at = mv ? mt : (a.dsIdle?.u ?? 0);
      const pu = D?.puff;
      a.dsFur = { puff: pu && at >= pu[0] && at < pu[0] + (pu[1] ?? 0.3) ? 1 : 0, shake: D?.shake ? hold(at, D.shake[0], D.shake[0] + 0.1, D.shake[1] - 0.1, D.shake[1]) : 0 };
      a.dsBreath = breath;
      st.spActive = Boolean(mv) || Boolean(a.dsIdle && (a.dsFur.shake || a.dsFur.puff));
      a.spMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.sp = skeleton(S, a, m);
      // (the feathers: each a small pendulum hung on the hoop, swinging as the hoop moves)
      const st = a.mo.rig;
      const dt = clamp(a.dt ?? 0, 0, 0.05);
      const c = Math.cos(a.sp.abdTurn);
      const n = Math.sin(a.sp.abdTurn);
      const wx = (m.odo ?? 0);
      a.sp.feathers = [1.75, 2.3, 2.85].map((q, i) => {
        const x = (HOOP.x + Math.cos(q) * (HOOP.r + 1)) * FK;
        const y = (HOOP.y + Math.sin(q) * (HOOP.r + 1)) * FK;
        const at = [a.sp.abdAt[0] + x * c - y * n, a.sp.abdAt[1] + x * n + y * c];
        const f = ((st.dsFea ??= [])[i] ??= { q: 0, w: 0, x: at[0] + wx, v: 0 });
        if (dt > 0) {
          const v = (at[0] + wx - f.x) / dt;
          const ax = clamp((v - f.v) / dt, -900, 900);
          f.x = at[0] + wx;
          f.v = v;
          f.w += (-f.q * (70 + i * 12) - f.w * 5 + ax * 0.02 + clamp(v, -40, 40) * 0.35) * dt;
          f.q = clamp(f.q + f.w * dt, -0.7, 0.7);
        }
        return { at, q: f.q + 0.05 * Math.sin(a.t * 1.1 + i * 1.3) };
      });
      // (the coats: thrown over as it turns round)
      const kick = st.dsDir != null && st.dsDir !== a.flip ? 1500 : 0;
      st.dsDir = a.flip;
      const CO = (st.dsCoat ??= { head: {}, back: {} });
      const K1 = { ...a.dsFur, kick };
      stepCoat(COAT.head, CO.head, [a.sp.cephAt[0] + wx, a.sp.cephAt[1]], -a.sp.tip, FK, dt, a.t, K1);
      stepCoat(COAT.back, CO.back, [a.sp.abdAt[0] + wx, a.sp.abdAt[1]], a.sp.abdTurn, FK, dt, a.t + 0.6, K1);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  // (a still for the Monster Book: the abdomen and the head-body, plain)
  const still = () => {
    const cx = RW / 2;
    const gy = RH - HB;
    return { w: RW, h: RH, res: 3, shapes: [E(cx + abdRest[0], gy - abdRest[1], AB.r[0], AB.r[1], C.base), E(cx, gy, RX, RY, C.base)] };
  };
  return { rig, still, stride: cycle, speed, H, w: Math.round(SPAN * 0.8), h: Math.round(H * 1.1), moves: P.moves };
}

export const SPIDER_ARTS = {};
export const SPIDER_DEFS = {};
for (const kind of SPIDER_KINDS) {
  const r = spiderRig(kind);
  SPIDER_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  SPIDER_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
