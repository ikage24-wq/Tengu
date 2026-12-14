// Moon Moth Bellringer's base: a copy of the bee base (render/mobs/blankbug.js), made 2026-12-14 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The round bug base (2026-11-25): blank chibi mascot insects to design little bug monsters on,
// made for bugs from the start, nothing carried over from another base; only the engine is shared
// (rig.js's springs and live parts). Cute, never gross (the player's rule): round soft shapes, no
// realistic bug detail, no stripes, spots, eyes or costume; a plain lilac mannequin with soft
// construction guides. Drawn live like the other blank bases: smooth shapes over its bones,
// outlined only on its outer edge (an outline pass, then a fill pass over it), in a soft ink.
// Every limb, wing and feeler grows out from inside the body it belongs to and is drawn under it,
// so no root ever shows.
//
// Three bodies, side on, facing right (units: game px at scale 1; x forward, y down):
//   bee          a round soft body, a rounder head on the front of it, a soft stinger nub; two small
//                round wings on the back that buzz (a smooth beat with a pale blur over its sweep,
//                each wing turning edge-on mid-stroke), folding back flat along the back when it
//                lands; two feelers with round tips, each two bones on springs that swing with the
//                head's travel and twitch on their own; four stubby legs tucked under, hanging and
//                trailing back in flight, standing when it lands. Always flying (`fly: true`): a
//                slow hover bob and drift, leaning into its travel and its speeding up.
//   ladybug      a round domed shell over a soft belly and a little chest, a small head tucked under
//                the shell's front; six stubby legs under the shell walking in two tripods (the
//                step's phase from the distance walked, so no foot slides); moving fast, the two
//                shell halves lift on their hinge and the folded wings under them open out (each
//                wing two panels, the tip folding over) and beat, and it flies, nose up.
//   caterpillar  a chain of five round segments and a bigger round head; it crawls by a hump rising
//                and travelling up the body from tail to head (each segment lifts and steps forward
//                only while the hump is under it, so nothing slides); moving fast it loops like an
//                inchworm (the tail drawn up to the head in a tall arch, then the front reaching on);
//                it curls round into a ball (`curl`) and rolls (its turn from the distance rolled),
//                rears its front up (`rear`), bunches into an arch (`arch`); little nub feet under
//                each segment, two small feelers.
// Moves (BUG_MOVES[kind]): bee: sting jab (reared back, swung under and in), dive bomb, buzz dash,
// pollen puff, waggle dance when pleased; ladybug: shell bash, shell spin (a hop and a rolling
// turn), hop slam (shell up, a short flight, down on its target), backflip knockdown (onto its
// shell, legs paddling, rocking, flipping back over), shell flutter when pleased; caterpillar:
// head bonk, roll up and roll in (bouncing off, rolling back), rear-up slam, happy wiggle; each
// with jump, dash, dodge, hurt, knockdown. Poses (m.pose): rest (landed, wings folded; lying
// flat), groom (rubbing its front legs over its face and feelers), sleep; a nap habit sleeps.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { drawHeadArt } from './head.js';

const D2R = Math.PI / 180;
// (the Moon Moth Bellringer's simple concept, 2026-12-14: moon-cream fluff, lavender moth wings with pale moon marks, a
// bronze handbell; the mannequin's guide lines gone)
const C = { lt: '#fffaf1', base: '#f3ead9', sh: '#dccbd6', deep: '#bda6c4', guide: '#f3ead9', nose: '#8f84ab', mouth: '#6b4a63', wing: '#cdc6f6', wingRim: '#8f86d6', wingFar: '#b4ace8', wingTip: '#a497e4', wingDeep: '#6f62b8', moon: '#fff3b0', eye: '#33264a', blush: '#ffadbd', bell: '#e8b452', bellLt: '#fbe3a0', bellDeep: '#a8702a', body: '#cdbfe6', bodyLt: '#e9e0f7', bodySh: '#a996cf', ant: '#f2d68e', antSh: '#d6b264' };

// ---------- Little helpers (this base's own) ----------
const ease = (u) => {
  const v = u < 0 ? 0 : u > 1 ? 1 : u;
  return v * v * (3 - 2 * v);
};
const mixN = (a, b, u) => a + (b - a) * u;
const mixP = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
const turn = ([x, y], r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
const polar = (p, ang, len) => [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
const frac = (x) => x - Math.floor(x);
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
// (the soft ink: the old outline lifted well toward the lilac, a deep soft plum, never near-black)
const LINE = '#7f6982'; // (the bases' shared soft ink, as the deertaur's)
const hash = (n, uid) => frac(Math.sin(n * 91.345 + (uid % 89) * 47.853) * 24634.6345);
// (a slow look about: held, then eased to the next, at its own pace)
const glance = (uid, t, per) => {
  const b = Math.floor(t / per);
  return mixN(hash(b - 1, uid), hash(b, uid), ease(frac(t / per) / 0.24)) * 2 - 1;
};

// A smooth closed curve through the points (Catmull-Rom), `steps` points per span.
function loopCurve(pts, steps = 4) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n];
    const b = pts[i];
    const c = pts[(i + 1) % n];
    const d = pts[(i + 2) % n];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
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
const addLoop = (ctx, pts) => {
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
const pathOf = (ctx, pts) => {
  ctx.beginPath();
  addLoop(ctx, pts);
};
const addDisc = (ctx, x, y, r) => {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, Math.max(0.05, r), 0, TAU);
};
const addOval = (ctx, x, y, rx, ry, rot) => {
  ctx.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
  ctx.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot, 0, TAU);
};
// A round-jointed limb: a disc at each joint and a band between each two, all wound the same way,
// so it fills as one shape.
function addLimb(ctx, pts, ws, grow = 0) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const r = Math.max(0.05, ws[i] / 2 + grow);
    addDisc(ctx, x, y, r);
    if (!i) continue;
    const [px, py] = pts[i - 1];
    const pr = Math.max(0.05, ws[i - 1] / 2 + grow);
    const d = Math.hypot(x - px, y - py) || 1;
    const nx = (py - y) / d;
    const ny = (x - px) / d;
    ctx.moveTo(px - nx * pr, py - ny * pr);
    ctx.lineTo(x - nx * r, y - ny * r);
    ctx.lineTo(x + nx * r, y + ny * r);
    ctx.lineTo(px + nx * pr, py + ny * pr);
    ctx.closePath();
  }
}
// (the hit flash lifts every colour toward white)
const flashRgb = (a, col) => {
  const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  return rgbOf(col).map((v) => Math.round(v + (255 - v) * k));
};
const tone = (a, col) => `rgb(${flashRgb(a, col).join(',')})`;
function bloom(ctx, a, p, r, col, k) {
  if (!(r > 0.05)) return;
  const [cr, cg, cb] = flashRgb(a, col);
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
  g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
}
function ink(ctx) {
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}
// A spring value kept in `F` under `key`: eases to its goal with a little overshoot, in small steps.
function chase(F, key, goal, k, c, dt) {
  const f = (F[key] ??= { x: goal, v: 0 });
  if (dt > 0) {
    const n = Math.max(1, Math.ceil(dt / 0.006));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      f.v += ((goal - f.x) * k - f.v * c) * h;
      f.x += f.v * h;
    }
  }
  if (!Number.isFinite(f.x)) Object.assign(f, { x: goal, v: 0 });
  return f.x;
}
// How a point is being pushed about in the world: its acceleration (smoothed over a few frames, so
// a landing is a firm push, never a one-frame kick), with the distance walked added, so travelling
// counts too. Starts again when the creature turns round.
function pushOf(F, key, p, dt, flip, odo) {
  const T = (F[key] ??= {});
  const wx = p[0] + odo;
  const wy = p[1];
  if (T.x !== undefined && dt > 0 && T.flip === flip && Math.abs(wx - T.x) < 30) {
    const vx = (wx - T.x) / dt;
    const vy = (wy - T.y) / dt;
    if (T.vx !== undefined) {
      const f = Math.min(1, dt * 18);
      T.ax = mixN(T.ax ?? 0, clamp((vx - T.vx) / dt, -900, 900), f);
      T.ay = mixN(T.ay ?? 0, clamp((vy - T.vy) / dt, -900, 900), f);
    }
    T.vx = vx;
    T.vy = vy;
  } else Object.assign(T, { vx: undefined, ax: 0, ay: 0 });
  Object.assign(T, { x: wx, y: wy, flip });
  return [T.ax ?? 0, T.ay ?? 0];
}
// How fast an angle is being turned about (its angular acceleration, smoothed).
function spinOf(F, key, ang, dt) {
  const T = (F[key] ??= { a: ang, w: 0, al: 0 });
  if (dt > 0) {
    const w = (ang - T.a) / dt;
    T.al = mixN(T.al, clamp((w - T.w) / dt, -400, 400), Math.min(1, dt * 18));
    T.w = w;
  }
  T.a = ang;
  return T.al;
}
// A feeler: two bones on springs, the base turning in the head, the tip in the base. Each lags the
// head's travel and turning (the push across it), overshoots and settles; never past its stops.
const ANT_K = [230, 18, 190, 13];
function feelerSim(F, key, g1, g2, ha, acc, spin, lens, dt) {
  const A = (F[key] ??= { a1: g1, v1: 0, a2: g2, v2: 0 });
  if (dt > 0) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / n;
    const across = (ang, len) => (-(Math.cos(ang) * acc[1] - Math.sin(ang) * acc[0]) * 0.55) / Math.max(1, len);
    for (let i = 0; i < n; i++) {
      const w1 = ha + A.a1;
      A.v1 += (ANT_K[0] * (g1 - A.a1) - ANT_K[1] * A.v1 + across(w1, lens[0] + lens[1] * 0.7) - spin * 0.6) * h;
      A.v2 += (ANT_K[2] * (g2 - A.a2) - ANT_K[3] * A.v2 + across(w1 + A.a2, lens[1]) * 1.2 - spin * 0.3) * h;
      A.a1 += A.v1 * h;
      A.a2 += A.v2 * h;
      if (Math.abs(A.a1 - g1) > 0.7) A.a1 = g1 + Math.sign(A.a1 - g1) * 0.7;
      if (Math.abs(A.a2 - g2) > 0.9) A.a2 = g2 + Math.sign(A.a2 - g2) * 0.9;
    }
    if (!Number.isFinite(A.a1 + A.a2)) Object.assign(A, { a1: g1, v1: 0, a2: g2, v2: 0 });
  }
  return [A.a1, A.a2];
}
// A loose angle on a spring (a hanging leg, a folded wing), swung by pushes across it.
function swingOf(F, key, rest, len, acc, dt, k = 110, c = 10, max = 0.6) {
  const A = (F[key] ??= { th: 0, w: 0 });
  if (dt > 0) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const ang = rest + A.th;
      const push = (-(Math.cos(ang) * acc[1] - Math.sin(ang) * acc[0]) * 0.5) / Math.max(1, len);
      A.w += (-k * A.th - c * A.w + push) * h;
      A.th += A.w * h;
      if (Math.abs(A.th) > max) {
        A.th = Math.sign(A.th) * max;
        A.w *= -0.3;
      }
    }
    if (!Number.isFinite(A.th)) Object.assign(A, { th: 0, w: 0 });
  }
  return A.th;
}
// Two bones from `A` to `B`, the knee to the side of `fwd` that `side` asks for (+1 ahead, -1
// behind); the foot pulled in if it can't reach. Returns [knee, foot].
function kneeOf(A, B, l1, l2, side, fwd) {
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const d = Math.hypot(dx, dy) || 1e-6;
  const dd = clamp(d, Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.998);
  const along = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux = dx / d;
  const uy = dy / d;
  let px = -uy;
  let py = ux;
  if ((px * fwd[0] + py * fwd[1]) * side < 0) {
    px = -px;
    py = -py;
  }
  return [[A[0] + ux * along + px * h, A[1] + uy * along + py * h], [A[0] + ux * dd, A[1] + uy * dd]];
}
// A sparkle: four soft curved points.
function twinkle(ctx, x, y, r, an, fill) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const q = an + (i * Math.PI) / 2;
    const tip = [x + Math.cos(q) * r, y + Math.sin(q) * r];
    const next = [x + Math.cos(q + Math.PI / 2) * r, y + Math.sin(q + Math.PI / 2) * r];
    if (!i) ctx.moveTo(...tip);
    ctx.quadraticCurveTo(x + Math.cos(q + Math.PI / 4) * r * 0.18, y + Math.sin(q + Math.PI / 4) * r * 0.18, ...next);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function softPuff(ctx, x, y, r, alpha, fill = '#f5f1fb', rim = '#dcd2ea') {
  if (alpha <= 0.01 || r <= 0.05) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(0.35, r * 0.14);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

// ---------- The bugs ----------
const BEE = {
  name: 'Bee',
  scale: 1.3,
  speed: 30,
  // body: a soft round oval behind the head, its rear full and round
  body: [[6.2, -1.2], [3.6, -5.2], [-0.8, -6.3], [-5.2, -5.4], [-8.3, -2.6], [-8.8, 1], [-6.8, 4.4], [-2.4, 5.9], [2.2, 5.6], [5.4, 3.2]],
  head: { joint: [4.6, -0.8], at: [9.2, -3.4], r: 6.4 },
  sting: { root: [-7.2, 1.1], ang: 168, len: 3.8, w: [2.9, 1.1] },
  // wings: two a side, rooted on top of the body just behind the head, a big fore wing over a
  // smaller hind one; folded (back along the body) and open (up and back) angles, degrees; the far
  // pair a little higher behind
  wing: {
    fore: { root: [1.4, -5.7], len: 16, w: 10.4, fold: 192, open: 224 },
    hind: { root: [-0.2, -5.2], len: 11, w: 8, fold: 180, open: 202 },
    far: [-1.1, -0.8],
    farUp: 14,
    hz: 4.2,
    amp: 30,
  },
  // feelers: roots in the head (about its middle), bone lengths, rest angles (from the head's
  // forward) of the base and of the tip on the base
  ant: { near: [1.8, -4.6], far: [-1.2, -4.7], len: [5.6, 5], w: 1.1, tip: 0.6, ang: -56, bend: 62 },
  legs: [{ root: [3.0, 4.2], foot: 4.0, knee: 1 }, { root: [-2.8, 4.8], foot: -3.4, knee: -1 }],
  far: [-1.5, -0.6],
  leg: { len: [2.3, 2.1], w: [2.4, 1.9], foot: 1.25 },
  stand: 8.2,
  hover: 7,
  moves: ['toll', 'dive', 'dust'],
};
const LADYBUG = {
  name: 'Ladybug',
  scale: 1.4,
  speed: 20,
  // shell: a round dome, its rim low and nearly flat underneath
  shell: [[7.4, 1.4], [7.2, -1.9], [5.4, -5.1], [2.2, -7.2], [-1.6, -7.8], [-5.4, -6.7], [-8, -4], [-9, -0.6], [-8.6, 2], [-6.6, 3.2], [-2, 3.5], [3, 3.4], [6.2, 2.8]],
  hinge: [5.8, -1.8],
  farShell: [-1.1, -0.7],
  belly: { c: [-0.8, 0.8], rx: 7.3, ry: 4.7 },
  chest: { c: [5.4, 0.6], r: 3.5 },
  head: { joint: [6.4, 1.6], at: [8.9, 2.4], r: 3.3 },
  ant: { near: [0.8, -2.5], far: [-0.5, -2.5], len: [1.9, 1.5], w: 0.85, tip: 0.95, ang: -46, bend: 34 },
  legX: [4.0, 0.3, -3.6],
  legY: 3.8,
  footOut: [1.3, 0.2, -1.1],
  far: [-1.2, -0.5],
  leg: { len: [2.2, 2.0], w: [1.9, 1.5], foot: 1.0 },
  // wings: root under the shell's front; the arm and hand panels' angles folded ([arm, hand on the
  // arm]: the hand folded right back over the arm) and open, degrees; widths root to tip
  wing: { root: [3.4, -2.8], far: [-1.0, -0.8], len: [6.2, 6.8], w: [1.0, 3.4, 4.2, 2.6], fold: [182, -188], open: [202, 6], hz: 8, amp: 26 },
  stand: 7.0,
  cycle: 5.6,
  flyH: 9,
  moves: ['bash', 'spin', 'slam'],
};
const CATERPILLAR = {
  name: 'Caterpillar',
  scale: 1.15,
  speed: 15,
  // segments, tail to front: their radii; spacing along the body; the head ahead of the front one
  segs: [3.3, 3.9, 4.3, 4.5, 4.6],
  gap: 5.2,
  headGap: 6.4,
  headR: 6.0,
  headUp: 1.8,
  ant: { near: [1.6, -5.3], far: [-0.4, -5.5], len: [1.7, 1.3], w: 1.05, tip: 1.05, ang: -76, bend: 26 },
  hump: { w: 11, h: 5.2 },
  loop: 0.42,
  nub: [1.9, 1.6],
  stance: 1.25,
  moves: ['bonk', 'roll', 'slam'],
};
export const BUG_PRESETS = { bee: BEE, ladybug: LADYBUG, caterpillar: CATERPILLAR };
export const BUG_KINDS = ['bee', 'ladybug', 'caterpillar'];

// ---------- The moves (x, hop in body heights; lift in px; angles in degrees, pitch + nose down;
// spin in degrees, played straight from the keys, never sprung, so a full turn ends where it began) ----------
export const BUG_MOVES = {
  bee: {
    // ---- The Moon Moth Bellringer's own moves (2026-12-14). `faces` [[from, face]] (head.js EXPR; before the first, as
    // it winds up); its effects: `rings` (each a toll of the bell), `moondust` [from, to], `trail` [from, to].
    // Bell Toll: the bell brought up before its chest, then rung three times, rings of sound going out ahead.
    toll: {
      anticT: 0.32,
      keys: [
        [0, { ring: 1, x: -0.05, pitch: -12, head: -8, ant: 0.8 }],
        [0.06, { ring: 1, x: 0.08, pitch: 5, head: 4, ant: 0.3 }, 'out'],
        [0.18, { ring: 1, x: 0.02, pitch: -6, head: -4, ant: 0.6 }, 'io'],
        [0.3, { ring: 1, x: 0.09, pitch: 5, head: 4, ant: 0.3 }, 'out'],
        [0.42, { ring: 1, x: 0.03, pitch: -5, head: -4, ant: 0.6 }, 'io'],
        [0.54, { ring: 1, x: 0.1, pitch: 6, head: 5, ant: 0.2 }, 'out'],
        [0.95, {}, 'io'],
      ],
      rings: [0.06, 0.3, 0.54],
      faces: [[0, 'ring'], [0.75, 'proud']],
      wind: 'focus',
    },
    // Dusk Dive: up and back, wings high, then swept back as it swoops down at you, flaring out at the bottom and up.
    dive: {
      anticT: 0.34,
      keys: [
        [0, { hop: 0.5, x: -0.16, pitch: -22, ant: 0.8, buzz: 1.4 }],
        [0.14, { hop: -0.22, x: 0.5, pitch: 38, head: -12, wings: 0.45, buzz: 0.4, ant: -1, tuck: 1 }, 'in'],
        [0.25, { hop: -0.12, x: 0.62, pitch: -12, head: 4, wings: 1, buzz: 1.7, ant: 0.4, tuck: 0.5 }, 'out'],
        [0.6, { x: 0.3, hop: 0.12 }, 'io'],
        [0.95, {}, 'io'],
      ],
      trail: [0.05, 0.3],
      spark: [0.15],
      sparkAt: 'front',
      faces: [[0, 'focus'], [0.3, 'proud']],
      wind: 'focus',
    },
    // Moon Dust: its wings drawn up high and still, then two big beats that shake a cloud of glittering moon dust out
    // ahead (the game slows you in it for a moment: data's `slick`).
    dust: {
      anticT: 0.3,
      keys: [
        [0, { x: -0.06, hop: 0.14, pitch: -10, ant: 0.7, buzz: 0.25 }],
        [0.1, { x: 0.06, pitch: 10, head: -6, buzz: 1.8, ant: 0.2 }, 'out'],
        [0.3, { x: 0.03, pitch: 2, buzz: 1.4, ant: 0.5 }, 'io'],
        [0.45, { x: 0.07, pitch: 10, head: -6, buzz: 1.8, ant: 0.2 }, 'out'],
        [0.9, {}, 'io'],
      ],
      moondust: [0.08, 0.6],
      faces: [[0, 'blow'], [0.7, 'proud']],
      wind: 'puff',
    },
    // Pleased with itself: a little jingle of its bell, eyes happy shut.
    proud: {
      anticT: 0.1,
      keys: [
        [0, { ring: 0.7, ant: 0.6 }],
        [0.2, { ring: 1, pitch: -4, head: -6, ant: 0.8 }, 'io'],
        [0.9, { ring: 1, pitch: -4, head: -6, ant: 0.8 }],
        [1.2, {}, 'io'],
      ],
      faces: [[0, 'proud']],
    },
    // Reared back, the stinger swung forward under the body, then a quick jab in and back out.
    sting: {
      anticT: 0.24,
      keys: [
        [0, { x: -0.1, hop: 0.12, pitch: -46, head: 24, ant: 0.7, buzz: 1.25, tuck: 0.4 }],
        [0.08, { x: 0.3, hop: -0.02, pitch: -88, head: 44, ant: -0.4, buzz: 1.5, tuck: 0.8 }, 'out'],
        [0.17, { x: 0.25, hop: 0, pitch: -76, head: 38, ant: -0.2, buzz: 1.3, tuck: 0.7 }, 'io'],
        [0.44, { x: 0.05, pitch: -10, head: 4, ant: 0.3 }, 'io'],
        [0.72, {}],
      ],
      spark: [0.08],
      sparkAt: 'sting',
    },
    // (the bee's own dive, sting, zip and pollen are gone from this copy's moves: the moth has its own above)
    // A zip forward, flat out, the wings a blur.
    buzz: {
      anticT: 0.14,
      keys: [
        [0, { x: -0.08, pitch: -12, buzz: 1.3, ant: 0.7, tuck: 0.6 }],
        [0.07, { x: 0.52, pitch: 18, head: -8, buzz: 1.7, ant: -0.9, tuck: 1 }, 'out'],
        [0.24, { x: 0.56, pitch: 9, head: -4, buzz: 1.4, ant: -0.6, tuck: 0.8 }, 'io'],
        [0.62, {}],
      ],
      lines: [0.03, 0.3],
      spark: [0.1],
      sparkAt: 'front',
    },
    // Gathered up, then a shake that sends a puff of pollen from its fluffy body.
    pollen: {
      anticT: 0.26,
      keys: [
        [0, { x: -0.05, hop: 0.08, pitch: -14, ant: 0.9, buzz: 1.1 }],
        [0.1, { x: 0.02, pitch: 6, ant: 0.4, buzz: 1.5, sway: 1 }, 'out'],
        [0.5, { x: 0.02, pitch: 4, ant: 0.3, buzz: 1.4, sway: 1 }],
        [0.82, {}, 'io'],
      ],
      pollen: [0.1, 0.55],
      spark: [0.3],
      sparkAt: 'ahead',
    },
    jump: {
      anticT: 0.14,
      keys: [
        [0, { hop: -0.05, pitch: 6, ant: -0.3 }],
        [0.14, { hop: 0.42, pitch: -14, buzz: 1.5, ant: 0.6, tuck: 0.5 }, 'out'],
        [0.4, { hop: 0.06, pitch: 6, ant: 0 }, 'io'],
        [0.64, {}],
      ],
    },
    dash: {
      anticT: 0.1,
      keys: [
        [0, { x: -0.05, pitch: -8, buzz: 1.2, tuck: 0.5 }],
        [0.08, { x: 0.36, pitch: 16, buzz: 1.6, ant: -0.8, tuck: 1 }, 'out'],
        [0.3, { x: 0.4, pitch: 8, buzz: 1.3, ant: -0.5, tuck: 0.7 }, 'io'],
        [0.6, {}],
      ],
      lines: [0.02, 0.3],
    },
    dodge: {
      anticT: 0.06,
      keys: [
        [0, { x: 0.02, pitch: 4 }],
        [0.1, { x: -0.32, hop: 0.18, pitch: -24, head: 10, buzz: 1.5, ant: -0.8, tuck: 0.7 }, 'out'],
        [0.32, { x: -0.3, hop: 0.06, pitch: -6 }, 'io'],
        [0.62, {}],
      ],
    },
    hurt: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.05, { x: -0.11, hop: 0.07, pitch: -30, head: -16, ant: -1, buzz: 1.5, tuck: 0.7 }, 'out'],
        [0.22, { x: -0.09, hop: 0.03, pitch: -16, head: -10, ant: -0.7, buzz: 1.2, tuck: 0.4 }],
        [0.55, {}],
      ],
    },
    // Knocked down: tumbling out of the air, a bump on the ground, sitting dazed, wings drooping,
    // then a shake and a buzz back up.
    knockdown: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.1, { x: -0.1, hop: 0.1, pitch: -30, head: -14, ant: -1, buzz: 1.2, tuck: 0.8 }, 'out'],
        [0.4, { x: -0.16, land: 1, pitch: 36, head: 22, ant: -1, wings: 0.55, buzz: 0, crouch: 1, tuck: 0, sleep: 0.6 }, 'in'],
        [0.48, { x: -0.16, land: 1, pitch: 26, head: 16, ant: -0.9, wings: 0.5, buzz: 0, crouch: 0.8, sleep: 0.6 }, 'out'],
        [0.7, { x: -0.16, land: 1, pitch: 34, head: 22, ant: -1, wings: 0.55, buzz: 0, crouch: 1, sleep: 0.6 }, 'io'],
        [0.88, { x: -0.16, land: 1, pitch: 28, head: 18, ant: -1, wings: 0.5, buzz: 0, crouch: 0.9, sleep: 0.6 }, 'io'],
        [1.05, { x: -0.16, land: 1, pitch: 33, head: 22, ant: -1, wings: 0.55, buzz: 0, crouch: 1, sleep: 0.6 }, 'io'],
        [1.25, { x: -0.12, land: 1, pitch: 0, head: 0, ant: 0.4, wings: 1, buzz: 1.2, crouch: 0.3 }, 'io'],
        [1.6, {}],
      ],
      dust: [[0.4, 'under']],
    },
    // Pleased: a waggle dance, its round rear wagging, wings humming.
    waggle: {
      anticT: 0.1,
      keys: [
        [0, { ant: 0.6 }],
        [0.2, { sway: 1, ant: 0.8, buzz: 1.3, head: -6 }, 'io'],
        [1.0, { sway: 1, ant: 0.8, buzz: 1.3, head: -6 }],
        [1.3, {}, 'io'],
      ],
    },
  },
  ladybug: {
    // Braced back, then a charge, the shell's front leading.
    bash: {
      anticT: 0.24,
      keys: [
        [0, { x: -0.13, crouch: 0.75, pitch: -14, head: -14, ant: 0.8 }],
        [0.08, { x: 0.32, crouch: 0.1, pitch: 22, head: 8, ant: -0.9 }, 'out'],
        [0.16, { x: 0.26, pitch: 8, ant: -0.5 }, 'io'],
        [0.46, { x: 0.06 }, 'io'],
        [0.72, {}],
      ],
      spark: [0.08],
      sparkAt: 'shellFront',
      dust: [[0.04, 'feet']],
    },
    // A hop and a rolling turn on its shell, legs in, landing ahead.
    spin: {
      anticT: 0.2,
      keys: [
        [0, { crouch: 0.8, tuck: 0.3, ant: 0.6 }],
        [0.1, { hop: 0.42, x: 0.1, tuck: 1, flip: 1, spin: 110, ant: -1 }, 'out'],
        [0.34, { hop: 0.16, x: 0.42, tuck: 1, flip: 1, spin: 320, ant: -1 }],
        [0.42, { hop: 0, x: 0.48, tuck: 0.6, flip: 1, spin: 360, crouch: 0.5 }, 'in'],
        [0.52, { x: 0.5, flip: 0, spin: 360, crouch: 0.6, tuck: 0 }, 'out'],
        [0.95, { spin: 360 }, 'io'],
      ],
      spark: [0.42],
      sparkAt: 'shellFront',
      dust: [[0.42, 'feet']],
    },
    // Shell up, wings out, a short flight up and over, and down on its target.
    slam: {
      anticT: 0.26,
      keys: [
        [0, { crouch: 0.9, shell: 0.6, ant: 0.6 }],
        [0.12, { hop: 0.7, x: 0.18, air: 1, buzz: 1.3, pitch: -18, tuck: 0.4 }, 'out'],
        [0.3, { hop: 0.74, x: 0.32, air: 1, buzz: 1.3, pitch: 6, tuck: 0.4 }, 'io'],
        [0.4, { hop: 0, x: 0.4, air: 0, shell: 0.2, buzz: 0, pitch: 10, crouch: 1 }, 'in'],
        [0.5, { x: 0.4, shell: 0, crouch: 0.4 }, 'out'],
        [0.9, {}, 'io'],
      ],
      spark: [0.4],
      sparkAt: 'under',
      dust: [[0.4, 'feet']],
    },
    jump: {
      anticT: 0.16,
      keys: [
        [0, { crouch: 0.8 }],
        [0.14, { hop: 0.6, crouch: 0, tuck: 0.7, shell: 0.3 }, 'out'],
        [0.32, { hop: 0.62, tuck: 0.6, shell: 0.3 }, 'out'],
        [0.5, { hop: 0, crouch: 0.7, shell: 0 }, 'in'],
        [0.8, {}],
      ],
      dust: [[0, 'feet'], [0.5, 'feet']],
    },
    dash: {
      anticT: 0.08,
      keys: [
        [0, { crouch: 0.5 }],
        [0.08, { x: 0.36, hop: 0.18, air: 1, buzz: 1.4, pitch: -10, tuck: 0.8 }, 'out'],
        [0.32, { x: 0.4, hop: 0.12, air: 1, buzz: 1.2 }, 'io'],
        [0.48, { x: 0.4, hop: 0, air: 0, shell: 0 }, 'in'],
        [0.8, {}],
      ],
      lines: [0.04, 0.34],
    },
    dodge: {
      anticT: 0.06,
      keys: [
        [0, { crouch: 0.5 }],
        [0.12, { x: -0.3, hop: 0.2, pitch: -14, shell: 0.5, tuck: 0.6 }, 'out'],
        [0.3, { x: -0.32, hop: 0, crouch: 0.6 }, 'in'],
        [0.62, {}],
      ],
      dust: [[0.3, 'feet']],
    },
    hurt: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.05, { x: -0.09, hop: 0.07, pitch: -16, head: -20, ant: -1, crouch: 0.2, shell: 0.45, tuck: 0.3 }, 'out'],
        [0.2, { x: -0.08, hop: 0, pitch: -6, head: -10, ant: -0.7, crouch: 0.4, shell: 0.15 }, 'in'],
        [0.55, {}],
      ],
    },
    // A backflip onto its shell, legs paddling, rocking, then flipping on over onto its feet.
    knockdown: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.1, { x: -0.06, hop: 0.32, flip: 1, spin: -110, tuck: 0.4, ant: -1 }, 'out'],
        [0.3, { x: -0.12, hop: 0, flip: 1, spin: -180, tuck: 0, paddle: 1, ant: -1 }, 'in'],
        [0.38, { x: -0.12, flip: 1, spin: -166, paddle: 1, ant: -0.8 }, 'out'],
        [0.62, { x: -0.12, flip: 1, spin: -192, paddle: 1, ant: -0.8 }, 'io'],
        [0.86, { x: -0.12, flip: 1, spin: -172, paddle: 1, ant: -0.8 }, 'io'],
        [1.05, { x: -0.1, flip: 1, spin: -198, paddle: 0.6, hop: 0.04 }, 'io'],
        [1.3, { x: -0.06, flip: 1, hop: 0.3, spin: -330, tuck: 0.4 }, 'out'],
        [1.44, { x: -0.04, flip: 0, hop: 0, spin: -360, crouch: 0.6 }, 'in'],
        [1.75, { spin: -360 }, 'io'],
      ],
      dust: [[0.3, 'body'], [1.44, 'feet']],
    },
    // Pleased: the shell lifts and the wings flutter, then fold away.
    flutter: {
      anticT: 0.1,
      keys: [
        [0, {}],
        [0.15, { shell: 0.8, wings: 1, buzz: 1, ant: 0.8, crouch: -0.2 }, 'io'],
        [0.7, { shell: 0.8, wings: 1, buzz: 1, ant: 0.8, crouch: -0.2 }],
        [0.95, { shell: 0, wings: 0, buzz: 0 }, 'io'],
        [1.15, {}],
      ],
    },
  },
  caterpillar: {
    // Reared back, then a bonk with its big round head.
    bonk: {
      anticT: 0.26,
      keys: [
        [0, { x: -0.06, rear: 0.55, head: -18, ant: 0.6, arch: 0.2 }],
        [0.08, { x: 0.16, rear: -0.08, head: 16, ant: -0.6, arch: 0 }, 'in'],
        [0.14, { x: 0.15, rear: 0, head: 8, ant: -0.3 }, 'out'],
        [0.45, { x: 0.04 }, 'io'],
        [0.72, {}],
      ],
      spark: [0.08],
      sparkAt: 'head',
      dust: [[0.08, 'head']],
    },
    // Curled up into a ball, rolled in, bounced off, rolled back and uncurled.
    roll: {
      anticT: 0.28,
      keys: [
        [0, { curl: 0.55, x: -0.04, head: 20, ant: -0.5 }],
        [0.1, { curl: 1, x: 0, hop: 0.06, head: 30, ant: -1 }, 'out'],
        [0.46, { curl: 1, x: 0.72, hop: 0, head: 30, ant: -1 }, 'io'],
        [0.56, { curl: 1, x: 0.62, hop: 0.12, head: 30, ant: -1 }, 'out'],
        [0.86, { curl: 1, x: 0.08, hop: 0, head: 30, ant: -1 }, 'io'],
        [1.08, { curl: 0.15, x: 0, head: 4, ant: 0.3 }, 'io'],
        [1.3, {}],
      ],
      spark: [0.46],
      sparkAt: 'ball',
      dust: [[0.1, 'under'], [0.86, 'under']],
    },
    // Up tall on its back end, a sway, then down flat onto its target.
    slam: {
      anticT: 0.3,
      keys: [
        [0, { rear: 1, head: -24, ant: 0.8, x: -0.04 }],
        [0.14, { rear: 0.9, head: -14, ant: 0.9, x: -0.03 }, 'io'],
        [0.28, { rear: -0.05, head: 22, ant: -0.8, x: 0.22 }, 'in'],
        [0.34, { rear: 0.08, head: 12, x: 0.21 }, 'out'],
        [0.7, { x: 0.05 }, 'io'],
        [0.95, {}],
      ],
      spark: [0.28],
      sparkAt: 'head',
      dust: [[0.28, 'head']],
    },
    jump: {
      anticT: 0.16,
      keys: [
        [0, { arch: 0.6 }],
        [0.14, { arch: 0, hop: 0.5, rear: 0.2, curl: 0.16 }, 'out'],
        [0.32, { hop: 0.52, rear: -0.1, curl: 0.12 }, 'out'],
        [0.48, { hop: 0, arch: 0.3, curl: 0 }, 'in'],
        [0.8, {}],
      ],
      dust: [[0, 'under'], [0.48, 'under']],
    },
    dash: {
      anticT: 0.12,
      keys: [
        [0, { arch: 0.9, x: -0.02 }],
        [0.1, { arch: 0, x: 0.36, rear: 0.1 }, 'out'],
        [0.3, { x: 0.38 }, 'io'],
        [0.66, {}],
      ],
      lines: [0.06, 0.32],
    },
    dodge: {
      anticT: 0.06,
      keys: [
        [0, { arch: 0.3 }],
        [0.12, { x: -0.26, arch: 0.8, head: -14, rear: 0.2 }, 'out'],
        [0.32, { x: -0.28, arch: 0.2 }, 'io'],
        [0.66, {}],
      ],
    },
    hurt: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.05, { x: -0.05, rear: 0.35, head: -22, ant: -1, arch: 0.25 }, 'out'],
        [0.2, { x: -0.05, rear: 0.25, head: -14, ant: -0.7, arch: 0.15 }],
        [0.56, {}],
      ],
    },
    // Tossed back, curled and tumbling onto its back, then rolling upright and uncurling.
    knockdown: {
      anticT: 0,
      keys: [
        [0, {}],
        [0.1, { x: -0.06, hop: 0.3, curl: 0.7, spin: -60, head: 20, ant: -1 }, 'out'],
        [0.36, { x: -0.12, hop: 0, curl: 0.85, spin: -150, head: 30, ant: -1 }, 'in'],
        [0.44, { x: -0.12, curl: 0.8, spin: -140, head: 28, ant: -0.9 }, 'out'],
        [1.0, { x: -0.12, curl: 0.82, spin: -146, head: 30, ant: -0.8 }, 'io'],
        [1.35, { x: -0.06, curl: 0.3, spin: -20, head: 6, ant: 0.2 }, 'io'],
        [1.65, {}],
      ],
      dust: [[0.36, 'body']],
    },
    // Pleased: a happy wiggle running down its back, its front up, its head bobbing.
    wiggle: {
      anticT: 0.1,
      keys: [
        [0, {}],
        [0.2, { sway: 1, rear: 0.3, head: -10, ant: 0.8 }, 'io'],
        [1.0, { sway: 1, rear: 0.3, head: -10, ant: 0.8 }],
        [1.3, {}, 'io'],
      ],
    },
  },
};
export const BUG_SHOW = {
  bee: ['sting', 'dive', 'buzz', 'pollen', 'jump', 'dash', 'dodge', 'hurt', 'knockdown', 'waggle'],
  ladybug: ['bash', 'spin', 'slam', 'jump', 'dash', 'dodge', 'hurt', 'knockdown', 'flutter'],
  caterpillar: ['bonk', 'roll', 'slam', 'jump', 'dash', 'dodge', 'hurt', 'knockdown', 'wiggle'],
};
const PLEASED = { bee: 'proud', ladybug: 'flutter', caterpillar: 'wiggle' };

// Channels: x, hop (body heights), lift (px), pitch, crouch, tuck (legs in), air (ladybug: flying),
// land (bee: landed), sleep, groom, head, ant (feelers up + / down -), wings (open), buzz (wing
// beat), shell (ladybug: shell open), flip (lying on its shell / rolling on it), paddle (legs
// paddling), curl, rear, arch (caterpillar), sway (a waggle or a wiggle).
// (ring: the Moon Moth's own, its bell held up and rung)
const CH = ['x', 'hop', 'lift', 'pitch', 'crouch', 'tuck', 'air', 'land', 'sleep', 'groom', 'head', 'ant', 'wings', 'buzz', 'shell', 'flip', 'paddle', 'curl', 'rear', 'arch', 'sway', 'ring'];
const ZERO = Object.fromEntries(CH.map((c) => [c, 0]));
const EASES = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: ease, lin: (u) => u };
const moveLen = (mv) => mv.keys[mv.keys.length - 1][0];
// A move's pose at time t (before 0: easing from the pose it was in into the first key).
function sampleMove(mv, t, antic, base) {
  const keyAt = (i) => ({ ...base, ...mv.keys[i][1] });
  if (t < 0) {
    const first = keyAt(0);
    const w = ease(antic);
    const out = {};
    for (const k of Object.keys(base)) out[k] = mixN(base[k], first[k], w);
    return out;
  }
  let i = 0;
  while (i < mv.keys.length - 1 && t >= mv.keys[i + 1][0]) i++;
  const A = keyAt(i);
  if (i >= mv.keys.length - 1) return A;
  const B = keyAt(i + 1);
  const t0 = mv.keys[i][0];
  const t1 = mv.keys[i + 1][0];
  const u = (EASES[mv.keys[i + 1][2]] ?? ease)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const k of Object.keys(A)) out[k] = mixN(A[k], B[k], u);
  return out;
}
// (0..1 through [at, at + len] of a move's clock, or -1)
const within = (t, at, len) => (t >= at && t <= at + len ? (t - at) / len : -1);
// Which move it is playing: one asked for (m.act), an attack (wind-up and blow, cycling through
// its pool), a hit taken, or a pleased moment.
function pickMove(kind, pool, m, a, st) {
  const MV = BUG_MOVES[kind];
  if (m.act && MV[m.act.name]) {
    const mv = MV[m.act.name];
    const T = a.now - m.act.at;
    if (T >= 0 && T < mv.anticT + moveLen(mv)) {
      const t = T - mv.anticT;
      return [mv, t, t < 0 ? (mv.anticT > 0 ? T / mv.anticT : 1) : 1];
    }
  }
  if (a.ph.antic > 0 || a.ph.since >= 0) {
    if (!st.bgAtk) {
      const list = m.def.moves ?? pool;
      st.bgN = (st.bgN ?? (m.uid ?? 0)) + 1;
      st.bgPick = m.move ?? list[st.bgN % list.length];
    }
    st.bgAtk = true;
    const mv = MV[st.bgPick];
    if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
  } else st.bgAtk = false;
  if (m.hp > 0 && (a.hurtAgo ?? 9) < moveLen(MV.hurt)) return [MV.hurt, a.hurtAgo, 1];
  const gl = a.now - (m.gloatAt ?? -9);
  const happy = MV[PLEASED[kind]];
  if (m.hp > 0 && gl >= 0 && gl < moveLen(happy)) return [happy, gl, 1];
  return [null, 0, 0];
}
// The distance it travels, as a speed (smoothed), and how fast that is changing.
function travelOf(st, m, a) {
  const dt = a.dt ?? 0;
  const odo = m.odo ?? 0;
  if (dt > 0) {
    const raw = Math.min(400, Math.abs(odo - (st.bgOdo ?? odo)) / dt);
    const v0 = st.bgV ?? 0;
    st.bgV = v0 + (raw - v0) * Math.min(1, dt * 5);
    st.bgAcc = mixN(st.bgAcc ?? 0, (st.bgV - v0) / dt, Math.min(1, dt * 4));
  }
  st.bgOdo = odo;
  return st.bgV ?? 0;
}
const napping = (m, a) => m.hp > 0 && m.habit?.kind === 'nap' && (m.habit.until == null || a.now < m.habit.until);
const EMPTY = () => sprite('rig|bugempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
// The live parts: every one drawn as its outline, then every one again filled, in the same order,
// so only the creature's outer edge keeps a line.
function liveParts(list) {
  const one = (name, draw, mode) => ({ name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => a.bk && draw(ctx, a, mode) });
  return [...list.map(([n, d]) => one(n, d, 'line')), ...list.map(([n, d]) => one(`${n}~b`, d, 'fill'))];
}
// The common springs: most channels a light overshoot; the head and the feelers softer.
const springsOf = () => Object.fromEntries(CH.map((c) => [c, c === 'head' || c === 'ant' ? [170, 22] : c === 'sway' ? [60, 14] : c === 'land' || c === 'curl' ? [150, 22] : [170, 21]]));
const LOOSE = ['head', 'ant', 'sway', 'sleep', 'groom'];

// A round head in its own frame (about its middle, the face to the right), with the soft guides
// where the face goes: a line for the eyes and the curve of the face's front.
function drawHead(ctx, a, mode, hc, ha, r, extra) {
  ctx.beginPath();
  addDisc(ctx, hc[0], hc[1], r);
  if (mode === 'line') return ink(ctx);
  ctx.fillStyle = tone(a, C.base);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  addDisc(ctx, hc[0], hc[1], r);
  ctx.clip();
  ctx.translate(hc[0], hc[1]);
  ctx.rotate(ha);
  // the crown lit, the back of the head and under the chin softly shaded
  bloom(ctx, a, [-r * 0.12, -r * 0.42], r * 0.95, C.lt, 0.95);
  bloom(ctx, a, [-r * 0.7, r * 0.55], r * 0.95, C.sh, 0.55);
  bloom(ctx, a, [r * 0.55, r * 0.05], r * 0.55, C.lt, 0.5);
  extra?.(ctx);
  ctx.strokeStyle = tone(a, C.guide);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.35, r * 0.075);
  ctx.beginPath();
  ctx.moveTo(r * 0.02, r * 0.06);
  ctx.quadraticCurveTo(r * 0.48, -r * 0.06, r * 0.9, r * 0.1);
  ctx.stroke();
  ctx.globalAlpha *= 0.55;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.66, r * 0.98, 0, -1.15, 1.15);
  ctx.stroke();
  ctx.restore();
}
// A feeler: a tapering stalk with a round nub on the tip.
function drawFeeler(ctx, a, mode, f, far) {
  // a moth's feathery feeler (the Moon Moth's own): a soft golden plume round the stalk, widest past its middle,
  // gently scalloped edges, a round tip; one shape, outlined on its outer edge like everything else
  const line = [f.root, f.mid, f.tip];
  const n = 16;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const seg = u < 0.5 ? 0 : 1;
    const v = u < 0.5 ? u * 2 : (u - 0.5) * 2;
    pts.push({ p: mixP(line[seg], line[seg + 1], v), u });
  }
  const L = [];
  const R = [];
  pts.forEach(({ p, u }, i) => {
    const a0 = pts[Math.max(0, i - 1)].p;
    const a1 = pts[Math.min(n, i + 1)].p;
    const d = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1;
    const nx = -(a1[1] - a0[1]) / d;
    const ny = (a1[0] - a0[0]) / d;
    const w = f.w * (0.38 + 0.78 * Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.6) * (1 + 0.16 * Math.cos(u * 50));
    L.push([p[0] + nx * w, p[1] + ny * w]);
    R.push([p[0] - nx * w, p[1] - ny * w]);
  });
  const loop = loopCurve([...L, ...R.slice().reverse()], 3);
  const plume = () => {
    ctx.beginPath();
    loop.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  plume();
  if (mode === 'line') return ink(ctx);
  ctx.fillStyle = tone(a, far ? C.antSh : C.ant);
  ctx.fill();
  ctx.save();
  plume();
  ctx.clip();
  bloom(ctx, a, mixP(f.root, f.mid, 0.8), f.w * 3.2, far ? C.ant : '#fff2c8', 0.75);
  // the stalk down its middle, a soft darker gold, and fine soft barb lines either side
  ctx.strokeStyle = tone(a, far ? '#b8914a' : C.antSh);
  ctx.lineCap = 'round';
  ctx.lineWidth = f.w * 0.45;
  ctx.beginPath();
  ctx.moveTo(...f.root);
  ctx.quadraticCurveTo(...f.mid, ...f.tip);
  ctx.stroke();
  ctx.globalAlpha *= 0.45;
  ctx.lineWidth = f.w * 0.25;
  for (let i = 2; i < n - 1; i += 2) {
    const c = pts[i].p;
    for (const q of [L[i], R[i]]) {
      ctx.beginPath();
      ctx.moveTo(...c);
      ctx.lineTo(c[0] + (q[0] - c[0]) * 0.8 + (pts[i + 1].p[0] - c[0]) * 0.6, c[1] + (q[1] - c[1]) * 0.8 + (pts[i + 1].p[1] - c[1]) * 0.6);
      ctx.stroke();
    }
  }
  ctx.restore();
}
// The outline round a chain of points with a width at each: one smooth loop (a soft root, a round tip).
function ribbon(pts, ws) {
  const n = pts.length;
  const L = [];
  const R = [];
  const dirAt = (i) => {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(n - 1, i + 1)];
    const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    return [(p1[0] - p0[0]) / d, (p1[1] - p0[1]) / d];
  };
  for (let i = 0; i < n; i++) {
    const [dx, dy] = dirAt(i);
    L.push([pts[i][0] - dy * ws[i] * 0.5, pts[i][1] + dx * ws[i] * 0.5]);
    R.push([pts[i][0] + dy * ws[i] * 0.5, pts[i][1] - dx * ws[i] * 0.5]);
  }
  const d0 = dirAt(0);
  const d1 = dirAt(n - 1);
  const root = [pts[0][0] - d0[0] * ws[0] * 0.45, pts[0][1] - d0[1] * ws[0] * 0.45];
  const tip = [pts[n - 1][0] + d1[0] * ws[n - 1] * 0.55, pts[n - 1][1] + d1[1] * ws[n - 1] * 0.55];
  return loopCurve([root, ...L, tip, ...R.reverse()], 3);
}
// A stubby leg: a soft round upper bone, a shorter lower one and a little round foot; shaded
// where it goes in under the body.
function drawStub(ctx, a, mode, L) {
  const shape = (g = 0) => {
    ctx.beginPath();
    addLimb(ctx, [L.R, L.K, L.P], [L.w[0], L.w[1], L.w[1] * 0.9], g);
    addDisc(ctx, L.P[0] + L.toe[0], L.P[1] + L.toe[1], L.foot + g);
  };
  shape();
  if (mode === 'line') return ink(ctx);
  ctx.fillStyle = tone(a, L.far ? C.sh : C.base);
  ctx.fill('nonzero');
  ctx.save();
  shape();
  ctx.clip('nonzero');
  bloom(ctx, a, L.R, Math.hypot(L.K[0] - L.R[0], L.K[1] - L.R[1]) * 1.35 + L.w[0] * 0.5, L.far ? C.deep : C.sh, 0.85);
  bloom(ctx, a, [L.P[0] + L.toe[0] - L.foot * 0.25, L.P[1] + L.toe[1] - L.foot * 0.4], L.foot * 1.2, L.far ? C.base : C.lt, 0.7);
  ctx.restore();
}

// A leg brought up in front (grooming): drawn only where it comes out of the body, the body itself
// left untouched; where it comes out, a band of its colour over the body's edge, so no line shows.
function drawStubOver(ctx, a, mode, L, cutters, head) {
  const outside = () => {
    for (const cut of cutters) {
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      cut(ctx);
      ctx.clip('evenodd');
    }
  };
  ctx.save();
  outside();
  drawStub(ctx, a, mode, L);
  ctx.restore();
  if (mode === 'line') return;
  ctx.save();
  ctx.beginPath();
  addLimb(ctx, [L.R, L.K, L.P], [L.w[0], L.w[1], L.w[1] * 0.9]);
  ctx.clip('nonzero');
  ctx.strokeStyle = tone(a, C.base);
  ctx.lineWidth = 2.6;
  for (const cut of cutters) {
    ctx.beginPath();
    cut(ctx);
    ctx.stroke();
  }
  ctx.restore();
  // (in front of the face it is its own shape, with its own edge)
  if (!head) return;
  ctx.save();
  ctx.beginPath();
  addDisc(ctx, head[0], head[1], head[2]);
  ctx.clip();
  outside();
  ctx.beginPath();
  addLimb(ctx, [L.R, L.K, L.P], [L.w[0], L.w[1], L.w[1] * 0.9]);
  addDisc(ctx, L.P[0] + L.toe[0], L.P[1] + L.toe[1], L.foot);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
  ctx.save();
  outside();
  drawStub(ctx, a, mode, L);
  ctx.restore();
}

// ---------- The bee ----------
function beeRig() {
  const P = BEE;
  const s = P.scale;
  const sc = (v) => v * s;
  const scP = (p) => [p[0] * s, p[1] * s];
  const curve = loopCurve(P.body, 4);
  // (the moth's fuzz: soft little bumps all round its outline, made once)
  const fuzzOf = (() => {
    let made = null;
    return (c) => {
      if (made) return made;
      const cx = c.reduce((t, p) => t + p[0], 0) / c.length;
      const cy = c.reduce((t, p) => t + p[1], 0) / c.length;
      const n = c.length;
      made = c.map(([x, y], i) => {
        const d = Math.hypot(x - cx, y - cy) || 1;
        const k = 0.32 * Math.max(0, Math.cos((i / n) * TAU * 13));
        return [x + ((x - cx) / d) * k, y + ((y - cy) / d) * k];
      });
      return made;
    };
  })();
  const xs = P.body.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const H = sc(P.stand - (P.head.at[1] - P.head.r) + 3);
  const headOff = [P.head.at[0] - P.head.joint[0], P.head.at[1] - P.head.joint[1]];
  const reach = sc(P.leg.len[0] + P.leg.len[1]);
  // (a teardrop: narrow at the root, full and round at the tip)
  const PETAL = [[-0.04, 0], [0.2, -0.3], [0.5, -0.62], [0.86, -0.72], [1.05, -0.46], [1.07, -0.06], [0.93, 0.3], [0.62, 0.44], [0.3, 0.32], [0.1, 0.12]];
  const petal = (ctx, W) => addLoop(ctx, loopCurve(PETAL.map(([u, v]) => plus(W.root, turn([u * W.len, v * W.wid * W.chord], W.ang))), 3));

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const F = (st.bgF ??= {});
    const t = a.t;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    const land = ease(clamp(S.land, 0, 1));
    const air = 1 - land;
    const v = st.bgV ?? 0;
    const fwd = clamp(v / P.speed, 0, 1.5) * air;
    // Hovering: a slow bob and a little drift (two slow waves, never in step), leaning into its
    // travel and into speeding up, a slow roll of its own; the waggle wags its rear.
    const bob = (Math.sin(t * 2.2) * 0.75 + Math.sin(t * 0.83 + 1.3) * 0.35) * air;
    const drift = Math.sin(t * 0.61 + 0.4) * 0.6 * air * (1 - Math.min(1, fwd));
    const lean = chase(F, 'lean', fwd * 12 + (st.bgLean ?? 0), 90, 16, dt);
    const wag = S.sway * Math.sin(t * 28);
    const th = (S.pitch + lean + Math.sin(t * 1.6) * 1.4 * air + wag * 8) * D2R;
    const standH = sc(P.stand) - sc(2.0) * clamp(S.crouch, 0, 1) * land;
    const pH = Math.max(sc(6.2), standH + (sc(P.hover) + sc(bob)) * air + S.hop + S.lift);
    const pivot = [S.x + sc(drift) + wag * sc(0.5), -pH];
    const at = (p) => plus(pivot, turn([sc(p[0]), sc(p[1])], th));
    const odo = m.odo ?? 0;
    const bodyAcc = pushOf(F, 'body', pivot, dt, a.flip, odo);
    // The head: on the front of the body, held steadier than it, nodding and glancing.
    const J = at(P.head.joint);
    const ha = chase(F, 'ha', th * 0.55 + (S.head + (a.bgLook ?? 0)) * D2R, 210, 22, dt);
    const hc = plus(J, turn(scP(headOff), ha));
    const r = sc(P.head.r);
    // The wings: folded back along the back, or up and beating; the beat's phase kept running, so a
    // change of speed never jumps it.
    const open = ease(clamp(S.wings, 0, 1));
    const buzz = clamp(S.buzz, 0, 1.8) * open;
    const ph = (st.bgBeat = frac((st.bgBeat ?? 0) + dt * P.wing.hz * (0.8 + 0.22 * Math.min(1.6, buzz))));
    const fold = swingOf(F, 'wfold', th + P.wing.fore.fold * D2R, sc(P.wing.fore.len), bodyAcc, dt, 160, 9, 0.35) * (1 - open);
    const wings = {};
    for (const far of [false, true]) {
      for (const which of ['fore', 'hind']) {
        const Wd = P.wing[which];
        // (the hind wing a beat behind the fore; the far pair a beat behind the near)
        const q = ph - (far ? 0.06 : 0) - (which === 'hind' ? 0.05 : 0);
        const amp = P.wing.amp * Math.min(1.4, buzz) * (which === 'hind' ? 0.85 : 1);
        const mid = mixN(Wd.fold, Wd.open - fwd * 14, open) + (far ? P.wing.farUp * open + 3 : 0);
        const osc = Math.sin(TAU * q);
        wings[`${far ? 'far' : 'near'}${which === 'fore' ? 'Fore' : 'Hind'}`] = {
          root: at(far ? plus(Wd.root, P.wing.far) : Wd.root),
          ang: th + (mid + amp * osc) * D2R + fold * (which === 'hind' ? 0.8 : 1),
          len: sc(Wd.len) * (far ? 0.95 : 1),
          wid: sc(Wd.w) * (far ? 0.95 : 1),
          // (edge-on mid-stroke, full at the top and the bottom of the beat)
          chord: 1 - 0.3 * Math.min(1, buzz) * (0.5 - 0.5 * Math.cos(TAU * 2 * q)),
          lo: th + (mid - amp) * D2R,
          hi: th + (mid + amp) * D2R,
          buzz: which === 'fore' ? buzz : 0,
          far,
        };
      }
    }
    // The legs: hanging under it in the air (back with its speed, swinging on a spring), drawn up
    // when it zips, standing when it lands; the front pair up at its face to groom.
    const fv = [Math.cos(th), Math.sin(th)];
    const legs = {};
    const groom = ease(clamp(S.groom, 0, 1));
    const tuck = ease(clamp(S.tuck + fwd * 0.25, 0, 1));
    for (const [i, L] of P.legs.entries()) {
      for (const far of [false, true]) {
        const rootB = far ? plus(L.root, P.far) : L.root;
        const R = at(rootB);
        const key = `l${i}${far ? 'f' : 'n'}`;
        const hangRest = th + (88 + (i ? 16 : 0) + Math.min(1, fwd) * 26 + (far ? 6 : 0)) * D2R;
        const dangle = swingOf(F, key, hangRest, reach, bodyAcc, dt, 90, 8, 0.7);
        const hang = polar(R, hangRest + dangle, reach * 0.86);
        // (drawn up: folded in close under the belly, never a point)
        const tucked = polar(R, hangRest + dangle + (i ? 0.25 : -0.2), reach * 0.5);
        let foot = mixP(hang, tucked, tuck);
        const ground = [S.x + sc(drift) + sc(L.foot + (far ? P.far[0] * 0.8 : 0)), 0];
        foot = mixP(foot, ground, land);
        if (i === 0 && groom > 0) {
          // (rubbing up over its face and the base of its feelers, the two legs in turn)
          const rub = t * 8 + (far ? Math.PI : 0);
          const face = plus(hc, turn([r * (0.22 + 0.12 * Math.cos(rub)), r * (0.9 + 0.08 * Math.sin(rub))], ha));
          foot = mixP(foot, face, groom);
        }
        if (i === 0 && !far && S.ring > 0) {
          // (its bell held up before its chest to be rung)
          foot = mixP(foot, plus(hc, turn([r * 0.55, r * 1.45], ha)), ease(clamp(S.ring, 0, 1)));
        }
        const [K, Pt] = kneeOf(R, foot, sc(P.leg.len[0]), sc(P.leg.len[1]), L.knee, fv);
        legs[key] = { R, K, P: Pt, far, w: [sc(P.leg.w[0]), sc(P.leg.w[1])], foot: sc(P.leg.foot), toe: [sc(0.3), 0] };
      }
    }
    // The feelers, from the top of the head.
    const headAcc = pushOf(F, 'head', hc, dt, a.flip, odo);
    const headSpin = spinOf(F, 'hspin', ha, dt);
    const tw = a.bgTw ?? [0, 0];
    const ant = {};
    for (const far of [false, true]) {
      const A0 = P.ant;
      const g = far ? 0.4 : 1;
      // (asleep, they lie back over the head, the tips drooping behind)
      const zz = ease(clamp(S.sleep, 0, 1));
      const g1 = mixN(A0.ang - 22 * S.ant - tw[far ? 1 : 0] * 14 + (far ? -14 : 0) + groom * 26 * g, far ? -132 : -118, zz) * D2R;
      const g2 = mixN(A0.bend - 26 * S.ant + tw[far ? 1 : 0] * 24 + groom * 30 * g, -42, zz) * D2R;
      const lens = [sc(A0.len[0]), sc(A0.len[1])];
      const [a1, a2] = feelerSim(F, far ? 'af' : 'an', g1, g2, ha, headAcc, headSpin, lens, dt);
      const root = plus(hc, turn(scP(far ? A0.far : A0.near), ha));
      const mid = polar(root, ha + a1, lens[0]);
      ant[far ? 'far' : 'near'] = { root, mid, tip: polar(mid, ha + a1 + a2, lens[1]), w: sc(A0.w), r: sc(A0.tip) };
    }
    const sb = at(P.sting.root);
    const sAng = th + P.sting.ang * D2R;
    const sting = { root: sb, tip: polar(sb, sAng, sc(P.sting.len)) };
    // the bell's swing: it hangs from the foot, pushed about by the body's moves, settling on a soft spring
    const bellAng = swingOf(F, 'bell', Math.PI / 2, sc(6), bodyAcc, dt, 70, 5, 0.9) + clamp(S.ring, 0, 1) * 0.42 * Math.sin(t * 24);
    const spots = {
      sting: sting.tip,
      front: plus(hc, turn([r * 1.02, r * 0.35], ha)),
      ahead: plus(hc, turn([r * 1.8, r * 0.2], ha)),
      under: [hc[0], 0],
      bell: plus(legs.l0n.P, [-Math.sin(bellAng) * sc(5) + sc(0.3), Math.cos(bellAng) * sc(5)]),
      body: pivot,
      feet: [pivot[0], 0],
    };
    return { pivot, th, at, hc, ha, r, wings, legs, ant, sting, bodyPts: fuzzOf(curve).map(at), spots, land, groom, bellAng };
  }

  // The body: one soft round shape; the back lit, the belly shaded, a pale rim.
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    pathOf(ctx, sk.bodyPts);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, C.body);
    ctx.fill();
    ctx.save();
    pathOf(ctx, sk.bodyPts);
    ctx.clip();
    bloom(ctx, a, sk.at([-0.8, -3.4]), sc(6.8), C.bodyLt, 0.9);
    bloom(ctx, a, sk.at([-0.4, 6.8]), sc(6.6), C.bodySh, 0.8);
    bloom(ctx, a, sk.at([-7.2, 1.4]), sc(3.6), C.bodySh, 0.35);
    // soft fuzzy bands round its middle
    for (const x of [-2.2, -5.2]) bloom(ctx, a, sk.at([x, 0.4]), sc(2.2), C.bodySh, 0.35);
    ctx.restore();
  }
  function drawSting(ctx, a, mode) {
    const sk = a.bk;
    ctx.beginPath();
    addLimb(ctx, [sk.sting.root, mixP(sk.sting.root, sk.sting.tip, 0.55), sk.sting.tip], [sc(P.sting.w[0]), sc(mixN(P.sting.w[0], P.sting.w[1], 0.6)), sc(P.sting.w[1])]);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    ctx.clip('nonzero');
    bloom(ctx, a, sk.sting.tip, sc(2.2), C.sh, 0.7);
    ctx.restore();
  }
  // A wing: a pale teardrop with a soft vein down it; while it beats, a see-through blur over its
  // sweep; where a near one lies over the body (or the fore over the hind) a soft edge, fading out
  // before its root.
  function drawWing(ctx, a, mode, side) {
    const sk = a.bk;
    const W = sk.wings[side];
    const far = W.far;
    const fore = side.endsWith('Fore');
    // (no blur fan: a moth's slow beat reads without one)
    ctx.beginPath();
    petal(ctx, W);
    if (mode === 'line') return ink(ctx);
    ctx.save();
    ctx.beginPath();
    petal(ctx, W);
    ctx.clip();
    // a soft lilac edge band all round, then a row of pale dots just inside it (a moth's fringe)
    ctx.beginPath();
    petal(ctx, W);
    ctx.fillStyle = tone(a, far ? C.wingFar : C.wing);
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tone(a, far ? C.wingRim : C.wingTip);
    ctx.lineWidth = sc(far ? 3.6 : 4.2);
    ctx.stroke();
    ctx.save();
    ctx.translate(...W.root);
    ctx.rotate(W.ang);
    ctx.scale(1, W.chord);
    const Lw = W.len;
    const Ww = W.wid;
    // the root fluffy and cream, fading out to lilac; one light from the upper right on the wing's middle
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Lw * 0.5);
    g.addColorStop(0, tone(a, C.base));
    g.addColorStop(0.55, tone(a, C.lt));
    g.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = g;
    ctx.globalAlpha *= 0.9;
    ctx.fillRect(-Lw * 0.5, -Lw * 0.5, Lw, Lw);
    ctx.globalAlpha /= 0.9;
    bloom(ctx, a, [Lw * 0.62, -Ww * 0.25], Lw * 0.36, '#f4f0ff', far ? 0.4 : 0.75);
    // soft curved veins fanning out from the root
    ctx.strokeStyle = tone(a, C.wingRim);
    ctx.lineCap = 'round';
    ctx.lineWidth = sc(0.5);
    ctx.globalAlpha *= 0.4;
    for (const v of fore ? [-0.46, -0.16, 0.14] : [-0.3, 0.06]) {
      ctx.beginPath();
      ctx.moveTo(Lw * 0.14, v * Ww * 0.2);
      ctx.quadraticCurveTo(Lw * 0.5, v * Ww * 0.7, Lw * 0.84, v * Ww * 1.05);
      ctx.stroke();
    }
    ctx.globalAlpha /= 0.4;
    // the marks: a glowing pale moon on the fore wing, a soft moon-eye spot on the hind
    const m = [Lw * (fore ? 0.6 : 0.58), -Ww * (fore ? 0.14 : 0.02)];
    const r0 = Ww * (fore ? 0.27 : 0.22);
    bloom(ctx, a, m, r0 * 2, C.moon, far ? 0.35 : 0.6);
    ctx.fillStyle = tone(a, C.moon);
    ctx.globalAlpha *= far ? 0.75 : 1;
    ctx.beginPath();
    if (fore) {
      // (a crescent: the disc, less a bite taken from its upper right)
      ctx.save();
      ctx.arc(m[0], m[1], r0, 0, TAU);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(m[0] - r0 * 2, m[1] - r0 * 2, r0 * 4, r0 * 4);
      ctx.arc(m[0] + r0 * 0.55, m[1] - r0 * 0.35, r0 * 0.82, 0, TAU);
      ctx.fill('evenodd');
      ctx.restore();
    } else {
      ctx.arc(m[0], m[1], r0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = tone(a, C.wingDeep);
      ctx.beginPath();
      ctx.arc(m[0] + r0 * 0.08, m[1] + r0 * 0.05, r0 * 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m[0] + r0 * 0.26, m[1] - r0 * 0.14, r0 * 0.16, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    // the fringe dots, just inside the edge
    ctx.beginPath();
    petal(ctx, W);
    ctx.setLineDash([0.01, sc(2.1)]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = tone(a, C.lt);
    ctx.lineWidth = sc(1.15);
    ctx.globalAlpha *= far ? 0.5 : 0.85;
    ctx.stroke();
    ctx.restore();
    // (its edge over what lies under it: the body, and for the fore wing its hind wing)
    const under = [];
    if (!far) under.push((c) => addLoop(c, sk.bodyPts));
    if (side.endsWith('Fore')) under.push((c) => petal(c, sk.wings[side.replace('Fore', 'Hind')]));
    for (const cut of under) {
      ctx.save();
      ctx.beginPath();
      cut(ctx);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      addDisc(ctx, W.root[0], W.root[1], sc(2.2));
      ctx.clip('evenodd');
      ctx.beginPath();
      petal(ctx, W);
      ctx.strokeStyle = tone(a, far ? C.sh : C.deep);
      ctx.lineWidth = sc(0.7);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Its fluffy ruff: a collar of soft round tufts round its neck, under its head.
  function drawRuff(ctx, a, mode) {
    const sk = a.bk;
    const r = sk.r;
    const tufts = [];
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const ang = sk.ha + Math.PI * (0.55 + u * 0.75);
      tufts.push([sk.hc[0] + Math.cos(ang) * r * 0.98, sk.hc[1] + Math.sin(ang) * r * 0.98, r * (0.42 + 0.14 * Math.sin(u * Math.PI))]);
    }
    ctx.beginPath();
    for (const [x, y, rr] of tufts) addDisc(ctx, x, y, rr);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, C.lt);
    ctx.fill('nonzero');
    ctx.save();
    ctx.clip('nonzero');
    for (const [x, y, rr] of tufts) bloom(ctx, a, [x - rr * 0.2, y - rr * 0.35], rr * 0.9, '#ffffff', 0.9);
    bloom(ctx, a, [sk.hc[0], sk.hc[1] + r * 1.3], r * 0.9, C.sh, 0.6);
    ctx.restore();
  }
  // Its face, in the head's frame: big round dark eyes (a moth's), two glints each, blush, a small smile.
  function mothFace(ctx, a, r) {
    const ex = [[r * 0.36, -r * 0.06, 1.25], [r * 0.82, -r * 0.1, 0.5]];
    for (const [x, y, k] of ex.slice().reverse()) {
      ctx.fillStyle = tone(a, C.eye);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.24 * k, r * 0.32 * Math.min(1.1, 0.6 + k * 0.4), 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.07 * k, y - r * 0.12, r * 0.09 * k, r * 0.1, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + r * 0.07 * k, y + r * 0.12, r * 0.04 * k, r * 0.045, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = tone(a, C.blush);
    ctx.globalAlpha *= 0.55;
    ctx.beginPath();
    ctx.ellipse(r * 0.5, r * 0.4, r * 0.2, r * 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha /= 0.55;
    ctx.strokeStyle = tone(a, C.mouth);
    ctx.lineWidth = Math.max(0.5, r * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.7, r * 0.44);
    ctx.quadraticCurveTo(r * 0.78, r * 0.54, r * 0.88, r * 0.42);
    ctx.stroke();
  }
  // Its handbell, held by the loop of its handle in its near front foot, hanging under it and swinging on its own
  // spring: bronze, a flared lip, a rim band, a little moon engraved on it, a clapper peeking under the lip.
  function drawBell(ctx, a, mode) {
    const L = a.bk.legs.l0n;
    if (!L || a.bk.groom > 0.05) return;
    const u = sc(1);
    const top = [L.P[0] + L.toe[0], L.P[1] + L.toe[1]];
    ctx.save();
    ctx.translate(...top);
    ctx.rotate(a.bk.bellAng ?? 0);
    const loop = (c) => {
      c.moveTo(u * 1.25, u * 0.2);
      c.arc(0, u * 0.2, u * 1.25, 0, TAU);
    };
    const body = (c) => {
      c.moveTo(-u * 0.55, u * 1.2);
      c.lineTo(u * 0.55, u * 1.2);
      c.lineTo(u * 0.55, u * 2.2);
      c.bezierCurveTo(u * 2.1, u * 2.2, u * 2.1, u * 4.6, u * 2.5, u * 6);
      c.quadraticCurveTo(u * 3.4, u * 6.6, u * 3.3, u * 7.1);
      c.quadraticCurveTo(0, u * 7.7, -u * 3.3, u * 7.1);
      c.quadraticCurveTo(-u * 3.4, u * 6.6, -u * 2.5, u * 6);
      c.bezierCurveTo(-u * 2.1, u * 4.6, -u * 2.1, u * 2.2, -u * 0.55, u * 2.2);
      c.closePath();
    };
    if (mode === 'line') {
      ctx.beginPath();
      body(ctx);
      addDisc(ctx, 0, u * 7.75, u * 0.85);
      ink(ctx);
      ctx.beginPath();
      loop(ctx);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = u * 0.7 + 2;
      ctx.stroke();
      ctx.restore();
      return;
    }
    // the handle's loop, the clapper
    ctx.beginPath();
    loop(ctx);
    ctx.strokeStyle = tone(a, C.bellDeep);
    ctx.lineWidth = u * 0.7;
    ctx.stroke();
    ctx.beginPath();
    addDisc(ctx, 0, u * 7.75, u * 0.85);
    ctx.fillStyle = tone(a, C.bellDeep);
    ctx.fill();
    ctx.beginPath();
    body(ctx);
    const g = ctx.createLinearGradient(-u * 3.3, 0, u * 3.3, 0);
    g.addColorStop(0, tone(a, C.bellDeep));
    g.addColorStop(0.3, tone(a, C.bell));
    g.addColorStop(0.62, tone(a, C.bellLt));
    g.addColorStop(1, tone(a, C.bell));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // the rim band round the lip, and a soft line above it
    ctx.fillStyle = tone(a, C.bellDeep);
    ctx.globalAlpha *= 0.55;
    ctx.beginPath();
    ctx.ellipse(0, u * 7.05, u * 3.6, u * 0.75, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha /= 0.55;
    ctx.strokeStyle = tone(a, C.bellDeep);
    ctx.lineWidth = u * 0.3;
    ctx.beginPath();
    ctx.ellipse(0, u * 5.9, u * 2.6, u * 0.5, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // the engraved moon
    ctx.fillStyle = tone(a, C.bellLt);
    ctx.beginPath();
    ctx.arc(-u * 0.2, u * 4.1, u * 0.95, 0, TAU);
    ctx.arc(u * 0.25, u * 3.85, u * 0.8, 0, TAU, true);
    ctx.fill('evenodd');
    // a bright shine down its lit side
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = u * 0.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(u * 0.9, u * 2.8);
    ctx.quadraticCurveTo(u * 1.5, u * 4.2, u * 1.9, u * 5.6);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  const drawLeg = (key) => (ctx, a, mode) => drawStub(ctx, a, mode, a.bk.legs[key]);
  const parts = liveParts([
    ['legF0', drawLeg('l0f')],
    ['legF1', drawLeg('l1f')],
    ['wingFH', (ctx, a, mode) => drawWing(ctx, a, mode, 'farHind')],
    ['wingFF', (ctx, a, mode) => drawWing(ctx, a, mode, 'farFore')],
    ['antF', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.far, true)],
    // (a moth has no sting: none drawn)
    ['sting', () => {}],
    ['legN1', drawLeg('l1n')],
    ['legN0', (ctx, a, mode) => a.bk.groom <= 0.05 && drawStub(ctx, a, mode, a.bk.legs.l0n)],
    ['body', drawBody],
    ['ruff', drawRuff],
    ['wingNH', (ctx, a, mode) => drawWing(ctx, a, mode, 'nearHind')],
    ['wingNF', (ctx, a, mode) => drawWing(ctx, a, mode, 'nearFore')],
    ['antN', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.near, false)],
    // (its head: painted in head.js, in the head's frame)
    ['head', (ctx, a, mode) => {
      ctx.save();
      ctx.translate(...a.bk.hc);
      ctx.rotate(a.bk.ha);
      drawHeadArt(ctx, mode, Math.min(0.85, (a.flash ?? 0) * 6), a.bmFace ?? 'calm', 0);
      ctx.restore();
    }],
    ['bell', drawBell],
    ['legN0o', (ctx, a, mode) => a.bk.groom > 0.05 && drawStubOver(ctx, a, mode, a.bk.legs.l0n, [(c) => addLoop(c, a.bk.bodyPts)], [...a.bk.hc, a.bk.r])],
  ]);
  const W = Math.ceil(bodyLen * 3 + sc(40));
  const Ht = Math.ceil(H * 1.7 + sc(P.hover));
  const rig = makeRig({
    w: W,
    h: Ht,
    soft: true,
    stride: sc(30),
    recover: 1.4,
    springs: springsOf(),
    fast: CH.filter((c) => !LOOSE.includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bgActive),
    kick: { pitch: -60, head: 50 },
    turnKick: { pitch: 30 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const uid = m.uid ?? 0;
      const t = a.t + (uid % 7) * 1.1;
      const v = travelOf(st, m, a);
      const fwd = clamp(v / P.speed, 0, 1.4);
      st.bgLean = clamp((st.bgAcc ?? 0) * 0.05, -7, 7);
      a.bgLook = glance(uid, t, 4.4) * 7;
      a.bgTw = [hold(t % 4.6, 1.6, 1.68, 1.76, 2.1), hold((t + 2.1) % 6.1, 2.2, 2.28, 2.36, 2.75)];
      // Hovering about: humming, a surge of buzzing now and then that lifts it a little, a rub of
      // its face with its front legs, a slow look about.
      const breath = Math.sin(t * 1.9);
      // (no face-rub: its front foot holds the bell)
      const rub = 0;
      const surge = hold(t % 7.3, 3, 3.35, 3.8, 4.5);
      const idle = { ...ZERO, wings: 1, buzz: 1 + surge * 0.35, lift: surge * sc(1.1), ant: 0.2 + breath * 0.06, head: rub * 26, groom: rub, pitch: -2 + rub * 3 };
      const travel = { ...idle, ant: -0.35, head: -4, buzz: 1.25, groom: 0, lift: 0, pitch: 0 };
      const k = ease(clamp(fwd, 0, 1));
      const base = {};
      for (const c of CH) base[c] = mixN(idle[c], travel[c], k);
      base.x /= H;
      base.hop /= H;
      const [mv, mt, anticW] = pickMove('bee', P.moves, m, a, st);
      const out = mv ? sampleMove(mv, mt, anticW, { ...base, spin: 0 }) : { ...base };
      // Landed poses: settled down on its legs, wings folded flat along the back (fluttered now
      // and then); grooming; asleep, the head drooping and the feelers down.
      const flutter = hold(t % 9.5, 4, 4.2, 4.8, 5.3);
      const sleep = m.pose === 'sleep' || napping(m, a);
      if (m.pose === 'rest') Object.assign(out, { land: 1, wings: 0.35 * flutter, buzz: 0.7 * flutter, crouch: 0.25, ant: 0.15 + breath * 0.05, head: 0, groom: 0, lift: 0, hop: 0, pitch: breath * 0.6 });
      else if (m.pose === 'groom') Object.assign(out, { land: 1, wings: 0, buzz: 0, crouch: 0.35, groom: 1, head: 30 + Math.sin(t * 4) * 4, ant: -0.15, lift: 0, hop: 0, pitch: 4 });
      else if (sleep) Object.assign(out, { land: 1, wings: 0, buzz: 0, crouch: 0.9, sleep: 1, head: 18 + breath * 1.5, ant: -1, groom: 0, lift: 0, hop: 0, pitch: 7 + breath * 0.8 });
      if (m.cine?.mood === 'sad') Object.assign(out, { ant: -0.9, head: 14 });
      if (m.hp <= 0) Object.assign(out, { land: 1, wings: 0.3, buzz: 0, crouch: 1, sleep: 1, head: 20, ant: -1, pitch: 18, tuck: 0, groom: 0 });
      st.bgActive = Boolean(mv);
      a.bgMove = mv ? { mv, t: mt } : null;
      // its face: the move's (winding up: its wind face), hurt, asleep, or calm with a blink now and then
      let face = 'calm';
      if (mv?.faces) {
        face = mt < 0 ? mv.wind ?? mv.faces[0][1] : mv.faces[0][1];
        for (const [at, f] of mv.faces) if (mt >= at) face = f;
      } else if (mv === BUG_MOVES.bee.hurt || mv === BUG_MOVES.bee.knockdown) face = 'ouch';
      else if (sleep || m.hp <= 0) face = 'blink';
      else {
        const bt = (t + (uid % 5) * 0.7) % 3.9;
        face = bt < 0.07 ? 'lid' : bt < 0.17 ? 'blink' : bt < 0.24 ? 'lid' : 'calm';
      }
      a.bmFace = face;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = (out.x ?? 0) * H;
      res.hop = (out.hop ?? 0) * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a, m);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, a, H, sc),
  });
  const still = () => ({ w: W, h: Ht, res: 3, shapes: [E(W / 2, Ht - sc(P.stand + P.hover), sc(7.2), sc(6.4), C.base), E(W / 2 + sc(8.9), Ht - sc(P.stand + P.hover + 2.9), sc(P.head.r), sc(P.head.r), C.base)] });
  return { rig, still, stride: sc(30), speed: P.speed, H, w: Math.round(bodyLen * 1.6), h: Math.round(H + sc(P.hover)), moves: P.moves, fly: true };
}

// ---------- The ladybug ----------
function ladybugRig() {
  const P = LADYBUG;
  const s = P.scale;
  const sc = (v) => v * s;
  const scP = (p) => [p[0] * s, p[1] * s];
  const shell = loopCurve(P.shell, 4);
  const shellS = shell.map(scP);
  const xs = P.shell.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const top = Math.min(...P.shell.map((p) => p[1]));
  const H = sc(P.stand - top + 2);
  const cyc = sc(P.cycle);
  const headOff = [P.head.at[0] - P.head.joint[0], P.head.at[1] - P.head.joint[1]];
  const reach = sc(P.leg.len[0] + P.leg.len[1]);
  // (the two tripods: near front, far middle, near back step together, then the other three)
  const TRIPOD = [[0, 0.5, 0], [0.5, 0, 0.5]];

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const F = (st.bgF ??= {});
    const t = a.t;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    const fly = ease(clamp(st.bgFly ?? 0, 0, 1));
    const air = clamp(Math.max(fly, S.air), 0, 1);
    // (the shell lifts first and closes last; the wings unfold once it's up, fold before it shuts)
    const want = Math.max(air, S.wings);
    const shellO = ease(clamp(Math.max(want * 1.6, S.shell), 0, 1.1));
    const unfold = ease(clamp((want - 0.25) / 0.75, 0, 1));
    const buzz = clamp(Math.max(air * 1.1, S.buzz), 0, 1.6) * unfold;
    const flip = ease(clamp(S.flip, 0, 1));
    const gw = (a.walkW ?? 0) * (1 - fly);
    const u = st.bgU ?? 0;
    // Walking: a little rise over each tripod's stance, a slight rock as the weight changes.
    const bob = (0.5 - 0.5 * Math.cos(TAU * 2 * u)) * sc(0.3) * gw;
    const rock = Math.sin(TAU * 2 * u + 0.6) * 1.4 * gw;
    const v = st.bgV ?? 0;
    const lean = chase(F, 'lean', clamp(v / P.speed - 1.3, 0, 1) * 10 * fly, 90, 16, dt);
    const spin = (a.bgSpin ?? 0) * D2R;
    const th = (S.pitch + rock - 22 * fly + lean + Math.sin(t * 1.5) * 1.2 * fly) * D2R + spin;
    // (lying on its shell or rolling on it: its lowest point on the ground)
    let low = -Infinity;
    for (const p of shellS) low = Math.max(low, turn(p, th)[1]);
    const standH = sc(P.stand) - sc(1.6) * clamp(S.crouch, -0.5, 1) + bob;
    const hover = fly * (sc(P.flyH) + sc(Math.sin(t * 2.4) * 0.7));
    const pH = mixN(standH, low, flip) + hover + S.hop + S.lift;
    const pivot = [S.x + sc(Math.sin(t * 0.7) * 0.5) * fly, -pH];
    const at = (p) => plus(pivot, turn([sc(p[0]), sc(p[1])], th));
    const odo = m.odo ?? 0;
    const bodyAcc = pushOf(F, 'body', pivot, dt, a.flip, odo);
    // The shell halves: lifting on their hinge at the front, the far one a little higher.
    const lid = (p, ang, off) => {
      const q = plus(P.hinge, turn([p[0] - P.hinge[0], p[1] - P.hinge[1]], ang));
      return at(plus(q, off));
    };
    const angN = -shellO * 34 * D2R;
    const angF = -shellO * 44 * D2R;
    const lidN = (p) => lid(p, angN, [0, -shellO * 1.4]);
    const shellN = shell.map(lidN);
    const shellF = shell.map((p) => lid(p, angF, [P.farShell[0] * shellO, P.farShell[1] * shellO - shellO * 1.2]));
    // The head: tucked under the shell's front, nodding, glancing; drawn in a little asleep.
    const J = at(P.head.joint);
    const ha = th + chase(F, 'ha', (S.head + (a.bgLook ?? 0)) * D2R, 200, 22, dt);
    const tuckIn = 1 - 0.32 * clamp(Math.max(S.sleep, S.groom * 0.8), 0, 1);
    const hc = plus(J, turn(scP(headOff).map((v2) => v2 * tuckIn), ha));
    const r = sc(P.head.r);
    // The wings: two panels each, the hand folded back over the arm under the shell; unfolding,
    // the hand swings out, and the whole wing beats.
    const ph = (st.bgBeat = frac((st.bgBeat ?? 0) + dt * P.wing.hz * (0.8 + 0.2 * Math.min(1.6, buzz))));
    const wings = {};
    for (const far of [false, true]) {
      const q = ph - (far ? 0.08 : 0);
      const amp = P.wing.amp * Math.min(1.3, buzz);
      const a1d = mixN(P.wing.fold[0], P.wing.open[0], unfold) + amp * Math.sin(TAU * q) + (far ? -6 : 0);
      const a2d = mixN(P.wing.fold[1], P.wing.open[1], unfold) - amp * 0.25 * Math.sin(TAU * q - 0.8);
      const root = at(far ? plus(P.wing.root, P.wing.far) : P.wing.root);
      const A1 = th + a1d * D2R;
      const knee = polar(root, A1, sc(P.wing.len[0]));
      const A2 = A1 + a2d * D2R;
      const sweep = mixN(P.wing.fold[0], P.wing.open[0], unfold) + (far ? -6 : 0);
      wings[far ? 'far' : 'near'] = {
        pts: [root, knee, polar(knee, A2, sc(P.wing.len[1]) * 0.55), polar(knee, A2, sc(P.wing.len[1]))],
        crease: [polar(knee, (A1 + A2) / 2 - Math.PI / 2, sc(P.wing.w[1]) * 0.42), polar(knee, (A1 + A2) / 2 + Math.PI / 2, sc(P.wing.w[1]) * 0.42)],
        w: P.wing.w.map((x) => sc(x) * (far ? 0.92 : 1)),
        root,
        reach: sc(P.wing.len[0] + P.wing.len[1] * 0.85),
        lo: th + (sweep - amp) * D2R,
        hi: th + (sweep + amp) * D2R,
        buzz,
        open: unfold,
      };
    }
    // The legs: stepping in tripods; hanging under it in flight; paddling on its back; drawn in for
    // a roll; the front pair up at its face to groom.
    const fv = [Math.cos(th), Math.sin(th)];
    const legs = {};
    const tuck = ease(clamp(S.tuck, 0, 1));
    const lifted = clamp(Math.max(fly, flip, clamp(S.air, 0, 1), clamp(S.hop / (H * 0.2), 0, 1) * 0.8), 0, 1);
    const groom = ease(clamp(S.groom, 0, 1));
    for (let j = 0; j < 3; j++) {
      for (const far of [false, true]) {
        const key = `l${j}${far ? 'f' : 'n'}`;
        const rootB = [P.legX[j] + (far ? P.far[0] : 0), P.legY + (far ? P.far[1] : 0)];
        const R = at(rootB);
        // on the ground
        const duty = 0.58;
        const q = frac(u - TRIPOD[far ? 1 : 0][j]);
        const half = (cyc * duty) / 2;
        let dx;
        let lift = 0;
        if (q < duty) dx = half - 2 * half * (q / duty);
        else {
          const w = (q - duty) / (1 - duty);
          dx = -half + 2 * half * ease(w);
          lift = sc(1.3) * Math.sin(Math.PI * w);
        }
        const gx = S.x * 0.5 + sc(P.legX[j] + P.footOut[j] + (far ? P.far[0] * 0.7 : 0));
        const ground = [gx + dx * gw, -lift * gw - S.hop];
        // off the ground: hanging in its own frame (paddling on its back)
        const pad = clamp(S.paddle, 0, 1) * Math.sin(t * 13 + j * 2.1 + (far ? 1.3 : 0)) * 0.55;
        const hangRest = th + (92 + [-16, 2, 20][j] + (far ? 6 : 0) + fly * 14) * D2R;
        const dangle = swingOf(F, key, hangRest, reach, bodyAcc, dt, 100, 9, 0.6) * (1 - flip);
        const hang = polar(R, hangRest + dangle + pad, reach * 0.84);
        let foot = mixP(ground, hang, lifted);
        foot = mixP(foot, polar(R, hangRest + (j === 2 ? -0.5 : 0.5), reach * 0.42), tuck);
        if (j === 0 && groom > 0) {
          const rub = t * 7 + (far ? Math.PI : 0);
          foot = mixP(foot, plus(hc, turn([r * (-0.1 + 0.14 * Math.cos(rub)), r * (0.8 + 0.1 * Math.sin(rub))], ha)), groom);
        }
        const [K, Pt] = kneeOf(R, foot, sc(P.leg.len[0]), sc(P.leg.len[1]), j === 2 ? -1 : 1, fv);
        legs[key] = { R, K, P: Pt, far, w: [sc(P.leg.w[0]), sc(P.leg.w[1])], foot: sc(P.leg.foot), toe: [0, 0] };
      }
    }
    // The feelers.
    const headAcc = pushOf(F, 'head', hc, dt, a.flip, odo);
    const headSpin = spinOf(F, 'hspin', ha, dt);
    const tw = a.bgTw ?? [0, 0];
    const ant = {};
    for (const far of [false, true]) {
      const A0 = P.ant;
      const g1 = (A0.ang - 20 * S.ant - tw[far ? 1 : 0] * 16 + (far ? -8 : 0) + groom * 18) * D2R;
      const g2 = (A0.bend - 24 * S.ant + tw[far ? 1 : 0] * 22) * D2R;
      const lens = [sc(A0.len[0]), sc(A0.len[1])];
      const [a1, a2] = feelerSim(F, far ? 'af' : 'an', g1, g2, ha, headAcc, headSpin, lens, dt);
      const root = plus(hc, turn(scP(far ? A0.far : A0.near), ha));
      const mid = polar(root, ha + a1, lens[0]);
      ant[far ? 'far' : 'near'] = { root, mid, tip: polar(mid, ha + a1 + a2, lens[1]), w: sc(A0.w), r: sc(A0.tip) };
    }
    const feetX = (legs.l0n.P[0] + legs.l2n.P[0]) / 2;
    const spots = {
      shellFront: at([7.6, -2.6]),
      front: plus(hc, turn([r, 0], ha)),
      under: [pivot[0] + sc(1), 0],
      feet: [feetX, 0],
      body: [pivot[0], 0],
      head: plus(hc, turn([r, r * 0.3], ha)),
    };
    return { pivot, th, at, hc, ha, r, shellN, shellF, shellO, lidN, wings, legs, ant, spots, groom };
  }

  // The belly and the little chest: one soft shape under the shell, the belly shaded.
  const coreInto = (ctx, sk) => {
    const c = sk.at(P.belly.c);
    addOval(ctx, c[0], c[1], sc(P.belly.rx), sc(P.belly.ry), sk.th);
    const ch = sk.at(P.chest.c);
    addDisc(ctx, ch[0], ch[1], sc(P.chest.r));
  };
  function drawCore(ctx, a, mode) {
    const sk = a.bk;
    ctx.beginPath();
    coreInto(ctx, sk);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    ctx.beginPath();
    coreInto(ctx, sk);
    ctx.clip('nonzero');
    bloom(ctx, a, sk.at([-0.6, 6.4]), sc(7.6), C.sh, 0.85);
    bloom(ctx, a, sk.at([-0.8, -3]), sc(6), C.lt, 0.6);
    bloom(ctx, a, sk.at([5.2, -2]), sc(3), C.lt, 0.8);
    ctx.restore();
  }
  // A shell half: a soft dome, a broad soft sheen; where its rim lies over the belly, the chest or
  // the head, a soft line (the shell's edge), never the outline's ink.
  function drawShell(ctx, a, mode, far) {
    const sk = a.bk;
    const pts = far ? sk.shellF : sk.shellN;
    if (far && sk.shellO < 0.02) return;
    pathOf(ctx, pts);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, far ? C.sh : C.base);
    ctx.fill();
    if (far) return;
    ctx.save();
    pathOf(ctx, pts);
    ctx.clip();
    const lidAt = sk.lidN;
    bloom(ctx, a, lidAt([-0.8, -5.2]), sc(8.4), C.lt, 0.95);
    bloom(ctx, a, lidAt([2.4, -5.6]), sc(2.6), '#ffffff', 0.55);
    bloom(ctx, a, lidAt([-1.4, 4.6]), sc(7.4), C.sh, 0.6);
    // the rim over the body
    ctx.beginPath();
    coreInto(ctx, sk);
    addDisc(ctx, sk.hc[0], sk.hc[1], sk.r);
    ctx.clip('nonzero');
    pathOf(ctx, pts);
    ctx.strokeStyle = tone(a, C.deep);
    ctx.lineWidth = sc(0.55);
    ctx.stroke();
    ctx.restore();
  }
  // A hind wing: arm and hand panels, one rounded pale shape; a blur over its sweep as it beats.
  function drawWing(ctx, a, mode, side) {
    const sk = a.bk;
    const W = sk.wings[side];
    const far = side === 'far';
    if (W.open < 0.05) return;
    if (mode === 'fill' && W.buzz > 0.05) {
      ctx.save();
      ctx.globalAlpha *= Math.min(1, W.buzz) * (far ? 0.18 : 0.25);
      ctx.beginPath();
      ctx.moveTo(...W.root);
      ctx.arc(W.root[0], W.root[1], W.reach, W.lo - 0.1, W.hi + 0.1);
      ctx.closePath();
      ctx.fillStyle = tone(a, C.wing);
      ctx.fill();
      ctx.restore();
    }
    const edge = ribbon(W.pts, W.w);
    pathOf(ctx, edge);
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, far ? C.wingFar : C.wing);
    ctx.fill('nonzero');
    ctx.save();
    pathOf(ctx, edge);
    ctx.clip('nonzero');
    bloom(ctx, a, W.pts[2], W.w[2] * 1.4, '#ffffff', 0.7);
    pathOf(ctx, edge);
    ctx.strokeStyle = tone(a, C.wingRim);
    ctx.lineWidth = sc(1.0);
    ctx.stroke();
    // (a soft line where it folds)
    const [k0, k1] = W.crease;
    ctx.beginPath();
    ctx.moveTo(...k0);
    ctx.lineTo(...k1);
    ctx.lineWidth = sc(0.5);
    ctx.stroke();
    ctx.restore();
  }
  const drawLeg = (key) => (ctx, a, mode) => drawStub(ctx, a, mode, a.bk.legs[key]);
  const parts = liveParts([
    ['legF2', drawLeg('l2f')],
    ['legF1', drawLeg('l1f')],
    ['legF0', drawLeg('l0f')],
    ['wingF', (ctx, a, mode) => drawWing(ctx, a, mode, 'far')],
    ['shellF', (ctx, a, mode) => drawShell(ctx, a, mode, true)],
    ['legN2', drawLeg('l2n')],
    ['legN1', drawLeg('l1n')],
    ['legN0', (ctx, a, mode) => a.bk.groom <= 0.05 && drawStub(ctx, a, mode, a.bk.legs.l0n)],
    ['core', drawCore],
    ['antF', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.far, true)],
    ['antN', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.near, false)],
    ['head', (ctx, a, mode) => drawHead(ctx, a, mode, a.bk.hc, a.bk.ha, a.bk.r)],
    ['wingN', (ctx, a, mode) => drawWing(ctx, a, mode, 'near')],
    ['shellN', (ctx, a, mode) => drawShell(ctx, a, mode, false)],
    ['legN0o', (ctx, a, mode) => a.bk.groom > 0.05 && drawStubOver(ctx, a, mode, a.bk.legs.l0n, [(c) => addLoop(c, a.bk.shellN), (c) => coreInto(c, a.bk)], [...a.bk.hc, a.bk.r])],
  ]);
  const Wd = Math.ceil(bodyLen * 3 + sc(30));
  const Ht = Math.ceil(H * 2 + sc(P.flyH));
  const rig = makeRig({
    w: Wd,
    h: Ht,
    soft: true,
    stride: cyc,
    recover: 1.4,
    springs: springsOf(),
    walkStiff: { x: [400, 36], pitch: [400, 38] },
    fast: CH.filter((c) => !LOOSE.includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bgActive),
    kick: { pitch: -40, head: 50 },
    turnKick: { pitch: 18 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const uid = m.uid ?? 0;
      const t = a.t + (uid % 7) * 1.1;
      const dt = a.dt ?? 0;
      const v = travelOf(st, m, a);
      // (moving fast it lifts its shell and flies; slowing, it lands; the step's phase from the
      // distance walked)
      const flyGoal = a.moving ? clamp((v - P.speed * 1.2) / (P.speed * 0.4), 0, 1) : 0;
      st.bgFly = mixN(st.bgFly ?? 0, flyGoal, Math.min(1, dt * 3));
      st.bgU = frac((st.bgU ?? 0) + ((v / cyc) * dt) * (1 - (st.bgFly ?? 0)));
      a.bgLook = glance(uid, t, 3.6) * 9;
      a.bgTw = [hold(t % 5.2, 1.4, 1.48, 1.56, 1.9), hold((t + 1.7) % 6.7, 2.6, 2.68, 2.76, 3.1)];
      // Standing about: a breath, a look about, a rub of its face now and then, and now and then
      // a flutter of its shell, the wings peeking out.
      const breath = Math.sin(t * 1.6);
      const rub = hold(t % 12.5, 7, 7.35, 8.9, 9.3);
      const peek = hold(t % 14.3, 3, 3.3, 3.9, 4.4);
      const idle = { ...ZERO, lift: breath * sc(0.12), groom: rub, head: rub * 14, ant: 0.15 + breath * 0.05 + peek * 0.4, shell: peek * 0.55, wings: peek * 0.7, buzz: peek * 0.7 };
      const walk = { ...idle, groom: 0, head: 3, ant: 0.25, shell: 0, wings: 0, buzz: 0, lift: 0 };
      const base = {};
      for (const c of CH) base[c] = mixN(idle[c], walk[c], a.walkW ?? 0);
      base.x /= H;
      base.hop /= H;
      const [mv, mt, anticW] = pickMove('ladybug', P.moves, m, a, st);
      const out = mv ? sampleMove(mv, mt, anticW, { ...base, spin: 0 }) : { ...base, spin: 0 };
      const sleep = m.pose === 'sleep' || napping(m, a);
      if (m.pose === 'rest') Object.assign(out, { crouch: 1, tuck: 0.3, head: 6, ant: 0.1, groom: 0, shell: 0, wings: 0, buzz: 0, lift: breath * sc(0.1) });
      else if (m.pose === 'groom') Object.assign(out, { crouch: 0.3, groom: 1, head: 16 + Math.sin(t * 4) * 3, ant: -0.1, shell: 0, wings: 0, buzz: 0 });
      else if (sleep) Object.assign(out, { crouch: 1, tuck: 0.6, sleep: 1, head: 14, ant: -1, groom: 0, shell: 0, wings: 0, buzz: 0, lift: breath * sc(0.12) });
      if (m.cine?.mood === 'sad') Object.assign(out, { ant: -0.9, head: 12 });
      if (m.hp <= 0) Object.assign(out, { crouch: 1, tuck: 0.4, sleep: 1, head: 16, ant: -1, shell: 0.15, wings: 0, buzz: 0, groom: 0 });
      st.bgActive = Boolean(mv);
      a.bgMove = mv ? { mv, t: mt } : null;
      a.bgSpin = out.spin ?? 0;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = (out.x ?? 0) * H;
      res.hop = (out.hop ?? 0) * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a, m);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, a, H, sc),
  });
  const still = () => ({ w: Wd, h: Ht, res: 3, shapes: [E(Wd / 2 + sc(8.9), Ht - sc(P.stand - 2.4), sc(3.3), sc(3.3), C.base), E(Wd / 2, Ht - sc(P.stand + 2), sc(8.2), sc(6), C.base)] });
  return { rig, still, stride: cyc, speed: P.speed, H, w: Math.round(bodyLen * 1.3), h: Math.round(H), moves: P.moves };
}

// ---------- The caterpillar ----------
function caterpillarRig() {
  const P = CATERPILLAR;
  const s = P.scale;
  const sc = (v) => v * s;
  const scP = (p) => [p[0] * s, p[1] * s];
  const n = P.segs.length;
  // Along the body (s from the tail): each segment's place, then the head's; its radius.
  const S0 = [...P.segs.map((_, k) => sc(k * P.gap)), sc((n - 1) * P.gap + P.headGap)];
  const RAD = [...P.segs.map(sc), sc(P.headR)];
  const L = S0[n];
  const UP = RAD.map((r, k) => r + sc(P.stance) + (k === n ? sc(P.headUp) : 0));
  const restX = S0.map((v) => v - L * 0.52);
  const restTan = Math.atan2(-UP[n] + UP[n - 1], S0[n] - S0[n - 1]);
  const H = UP[n] + RAD[n] + sc(P.ant.len[0] + P.ant.len[1]) * 0.8;
  // The crawl's hump: its width and height along the body, and how much shorter the body is with
  // it in (worked out once): the distance one wave carries it.
  const HW = sc(P.hump.w);
  const HH = sc(P.hump.h);
  const SHORT = (() => {
    let len = 0;
    const N = 80;
    for (let i = 0; i < N; i++) {
      const y0 = HH * (0.5 + 0.5 * Math.cos(TAU * (i / N - 0.5)));
      const y1 = HH * (0.5 + 0.5 * Math.cos(TAU * ((i + 1) / N - 0.5)));
      len += Math.hypot(HW / N, y1 - y0);
    }
    return len - HW;
  })();
  // The inchworm's loop: how far each loop carries it, and the arch's height for each length from
  // tail to head (so the body's length never changes).
  const LOOP = P.loop * L;
  const archLen = (D, A) => {
    let len = 0;
    let prev = [0, 0];
    for (let i = 1; i <= 32; i++) {
      const sg = i / 32;
      const p = [D * sg, A * Math.sin(Math.PI * sg) ** 1.6];
      len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      prev = p;
    }
    return len;
  };
  const ARCH = [];
  for (let i = 0; i <= 48; i++) {
    const D = L * (0.3 + (0.7 * i) / 48);
    let lo = 0;
    let hi = L;
    for (let it = 0; it < 24; it++) {
      const A = (lo + hi) / 2;
      if (archLen(D, A) > L) hi = A;
      else lo = A;
    }
    ARCH.push((lo + hi) / 2);
  }
  const archOf = (D) => {
    const f = clamp((D / L - 0.3) / 0.7, 0, 1) * 48;
    const i = Math.min(47, Math.floor(f));
    return mixN(ARCH[i], ARCH[i + 1], f - i);
  };
  // (points along an arch from tail to head D long, the head at hx: [x, lift] each)
  const archPts = (D, hx) => {
    const A = archOf(D);
    return S0.map((sv) => {
      const sg = sv / L;
      return [hx - D * (1 - sg), A * Math.sin(Math.PI * sg) ** 1.6];
    });
  };
  const RBALL = L / TAU;

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const F = (st.bgF ??= {});
    const t = a.t;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    const gw = a.walkW ?? 0;
    const run = ease(clamp(st.bgRun ?? 0, 0, 1));
    // The crawl: the hump travels from the tail to the head; a point lifts and steps forward only
    // while it's under the hump, everything else stays put on the ground.
    const q = frac(st.bgU ?? 0);
    const sh = -HW / 2 + q * (L + HW);
    const crawl = S0.map((sv, k) => {
      const vv = (sv - sh) / HW;
      const inside = Math.abs(vv) < 0.5;
      const lift = inside ? HH * (0.5 + 0.5 * Math.cos(TAU * vv)) : 0;
      const Fv = vv <= -0.5 ? 0 : vv >= 0.5 ? 1 : vv + 0.5 - Math.sin(4 * Math.PI * vv) / (4 * Math.PI);
      return [sv - SHORT * (q + Fv) + SHORT - (restX[k] + L * 0.52), lift];
    });
    // The loop: the tail drawn up to the head in an arch, then the head reaching on.
    const q2 = frac(st.bgU2 ?? 0);
    const stepped = q2 < 0.5 ? 0 : ease((q2 - 0.5) / 0.5);
    const D = q2 < 0.5 ? L - LOOP * ease(q2 / 0.5) : L - LOOP * (1 - stepped);
    const loop = archPts(D, restX[n] + LOOP * (stepped - q2 + 0.25));
    // A bunch into an arch (a move's), the head kept where it is.
    const arch = archPts(L - LOOP * clamp(S.arch, 0, 1.2), restX[n]);
    // Breathing: a faint slow wave; a happy wiggle: a quick one, head to tail.
    const pts = S0.map((sv, k) => {
      const cw = crawl[k];
      const lw = loop[k];
      let dx = (cw[0] * (1 - run) + (lw[0] - restX[k]) * run) * gw + (arch[k][0] - restX[k]);
      let lift = (cw[1] * (1 - run) + lw[1] * run) * gw + arch[k][1];
      lift += sc(0.22) * (0.5 + 0.5 * Math.sin(t * 1.7 - k * 0.6));
      lift += clamp(S.sway, 0, 1) * sc(1.8) * Math.max(0, Math.sin(t * 9 + (k - n) * 0.9));
      return [restX[k] + dx, -UP[k] - lift];
    });
    // Curled: the body bent round evenly, its back outside, closing into a ball.
    const curl = ease(clamp(S.curl, 0, 1));
    if (curl > 0) {
      const kap = (clamp(S.curl, 0, 1) * TAU * 0.97) / L;
      const mid = L * 0.5;
      const top = -RAD[2] * 2;
      for (let k = 0; k <= n; k++) {
        const sp = S0[k] - mid;
        const al = kap * sp;
        const c = kap > 1e-4 ? [Math.sin(al) / kap, (1 - Math.cos(al)) / kap] : [sp, 0];
        pts[k] = mixP(pts[k], [restX[0] + mid + c[0], top + c[1]], curl);
      }
    }
    // Rearing: the front half bending up from the middle, more toward the head.
    const rear = S.rear;
    if (Math.abs(rear) > 1e-3) {
      const piv = pts[1].slice();
      for (let k = 2; k <= n; k++) {
        const ang = -rear * 64 * D2R * ease(((S0[k] - S0[1]) / (L - S0[1])) * 1.4);
        pts[k] = plus(piv, turn([pts[k][0] - piv[0], pts[k][1] - piv[1]], ang));
      }
    }
    // Turning over: a roll's turn comes from the distance rolled (never sliding), a tumble's from
    // the move; about the middle of the curled body.
    // (a tumble turns it only as it curls up, never as a stiff stick)
    const spin = (a.bgSpin ?? 0) * D2R * ease(clamp((curl - 0.3) / 0.5, 0, 1)) + (curl * curl * S.x) / (RBALL + sc(4.2));
    if (Math.abs(spin) > 1e-4) {
      const cx = pts.reduce((acc, p) => acc + p[0], 0) / pts.length;
      const cy = pts.reduce((acc, p) => acc + p[1], 0) / pts.length;
      for (let k = 0; k <= n; k++) pts[k] = plus([cx, cy], turn([pts[k][0] - cx, pts[k][1] - cy], spin));
    }
    // On the ground: curled or tumbling, its lowest point rests on it; never sunk into it.
    const gnd = clamp(Math.max(curl * 3, Math.abs(spin) * 2), 0, 1);
    if (gnd > 0) {
      let low = -Infinity;
      for (let k = 0; k <= n; k++) low = Math.max(low, pts[k][1] + RAD[k] + (k < n ? sc(P.stance) * (1 - curl) : 0));
      for (let k = 0; k <= n; k++) pts[k][1] -= low * gnd;
    }
    for (let k = 0; k <= n; k++) pts[k] = [pts[k][0] + S.x, Math.min(pts[k][1], -RAD[k] * 0.96) - S.hop - S.lift];
    // Each segment's lie along the body (for its feet), the head's turn.
    const tan = pts.map((p, k) => {
      const p0 = pts[Math.max(0, k - 1)];
      const p1 = pts[Math.min(n, k + 1)];
      return Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    });
    const hc = pts[n];
    const neck = Math.atan2(hc[1] - pts[n - 1][1], hc[0] - pts[n - 1][0]);
    const ha = neck - restTan + chase(F, 'ha', (S.head + (a.bgLook ?? 0)) * D2R, 190, 22, dt);
    const r = RAD[n];
    // The little nub feet under each segment, near and far.
    const nubs = [];
    for (let k = 0; k < n; k++) {
      const down = tan[k] + Math.PI / 2;
      const c = polar(pts[k], down, RAD[k] * 0.92);
      nubs.push({ near: c, far: plus(c, turn([-sc(1.3), -sc(0.35)], tan[k])), ang: tan[k] });
    }
    // The feelers.
    const headAcc = pushOf(F, 'head', hc, dt, a.flip, m.odo ?? 0);
    const headSpin = spinOf(F, 'hspin', ha, dt);
    const tw = a.bgTw ?? [0, 0];
    const ant = {};
    for (const far of [false, true]) {
      const A0 = P.ant;
      // (curled up, they lie back flat along the head)
      const g1 = mixN(A0.ang - 18 * S.ant - tw[far ? 1 : 0] * 14 + (far ? -10 : 0), far ? 96 : 84, curl) * D2R;
      const g2 = mixN(A0.bend - 22 * S.ant + tw[far ? 1 : 0] * 20, 10, curl) * D2R;
      const lens = [sc(A0.len[0]), sc(A0.len[1])];
      const [a1, a2] = feelerSim(F, far ? 'af' : 'an', g1, g2, ha, headAcc, headSpin, lens, dt);
      const root = plus(hc, turn(scP(far ? A0.far : A0.near), ha));
      const mid = polar(root, ha + a1, lens[0]);
      ant[far ? 'far' : 'near'] = { root, mid, tip: polar(mid, ha + a1 + a2, lens[1]), w: sc(A0.w), r: sc(A0.tip) };
    }
    const cx = pts.reduce((acc, p) => acc + p[0], 0) / pts.length;
    const cy = pts.reduce((acc, p) => acc + p[1], 0) / pts.length;
    const spots = {
      head: plus(hc, turn([r * 1.02, r * 0.25], ha)),
      front: plus(hc, turn([r, 0], ha)),
      ball: [cx + RBALL + sc(4.6), cy],
      under: [cx, 0],
      body: [cx, 0],
      feet: [cx, 0],
    };
    return { pts, tan, hc, ha, r, nubs, ant, spots, pivot: [cx, cy], tucked: curl > 0.5 };
  }

  // The nub feet: little soft rounds under the segments.
  const NUB = P.nub.map(sc);
  function drawNubs(ctx, a, mode, far) {
    const sk = a.bk;
    ctx.beginPath();
    for (const nb of sk.nubs) {
      const c = far ? nb.far : nb.near;
      addOval(ctx, c[0], c[1], NUB[0], NUB[1], nb.ang);
    }
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, far ? C.sh : C.base);
    ctx.fill('nonzero');
    ctx.save();
    ctx.clip('nonzero');
    for (const nb of sk.nubs) {
      const c = far ? nb.far : nb.near;
      bloom(ctx, a, polar(c, nb.ang - Math.PI / 2, NUB[1] * 0.9), NUB[0] * 1.3, far ? C.deep : C.sh, 0.8);
    }
    ctx.restore();
  }
  // The segments, tail first, each over the one behind: lit on top, shaded underneath, with a
  // soft crease where it lies over the one before.
  function drawSegs(ctx, a, mode) {
    const sk = a.bk;
    if (mode === 'line') {
      ctx.beginPath();
      for (let k = 0; k < n; k++) addDisc(ctx, sk.pts[k][0], sk.pts[k][1], RAD[k]);
      return ink(ctx);
    }
    for (let k = 0; k < n; k++) {
      const [x, y] = sk.pts[k];
      const r = RAD[k];
      ctx.beginPath();
      addDisc(ctx, x, y, r);
      ctx.fillStyle = tone(a, C.base);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      addDisc(ctx, x, y, r);
      ctx.clip();
      bloom(ctx, a, [x - r * 0.15, y - r * 0.5], r * 1.05, C.lt, 0.95);
      bloom(ctx, a, [x + r * 0.1, y + r * 0.85], r * 1.0, C.sh, 0.7);
      ctx.restore();
      if (k > 0) crease(ctx, a, sk.pts[k - 1], RAD[k - 1], [x, y], r);
    }
  }
  // (the edge of a round where it lies over the round behind it: a soft line)
  function crease(ctx, a, back, rb, front, rf) {
    ctx.save();
    ctx.beginPath();
    addDisc(ctx, back[0], back[1], rb);
    ctx.clip();
    ctx.beginPath();
    addDisc(ctx, front[0], front[1], rf);
    ctx.strokeStyle = tone(a, C.sh);
    ctx.lineWidth = sc(0.7);
    ctx.stroke();
    ctx.restore();
  }
  const parts = liveParts([
    ['nubF', (ctx, a, mode) => drawNubs(ctx, a, mode, true)],
    ['nubN', (ctx, a, mode) => drawNubs(ctx, a, mode, false)],
    // (curled up, the feelers tuck in inside the ball, under the segments)
    ['antFin', (ctx, a, mode) => a.bk.tucked && drawFeeler(ctx, a, mode, a.bk.ant.far, true)],
    ['antNin', (ctx, a, mode) => a.bk.tucked && drawFeeler(ctx, a, mode, a.bk.ant.near, false)],
    ['segs', drawSegs],
    ['antF', (ctx, a, mode) => !a.bk.tucked && drawFeeler(ctx, a, mode, a.bk.ant.far, true)],
    ['antN', (ctx, a, mode) => !a.bk.tucked && drawFeeler(ctx, a, mode, a.bk.ant.near, false)],
    ['head', (ctx, a, mode) => {
      drawHead(ctx, a, mode, a.bk.hc, a.bk.ha, a.bk.r);
      if (mode === 'fill') crease(ctx, a, a.bk.pts[n - 1], RAD[n - 1], a.bk.hc, a.bk.r);
    }],
  ]);
  const Wd = Math.ceil(L * 2.6 + sc(30));
  const Ht = Math.ceil(H * 2.2);
  const rig = makeRig({
    w: Wd,
    h: Ht,
    soft: true,
    stride: SHORT,
    recover: 1.4,
    springs: springsOf(),
    fast: CH.filter((c) => !LOOSE.includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bgActive),
    kick: { rear: 3, head: 50 },
    turnKick: { rear: 2 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const uid = m.uid ?? 0;
      const t = a.t + (uid % 7) * 1.1;
      const dt = a.dt ?? 0;
      const v = travelOf(st, m, a);
      // (the waves' phases from the distance crawled; looping as it hurries)
      const runGoal = a.moving ? clamp((v - P.speed * 1.12) / (P.speed * 0.36), 0, 1) : 0;
      st.bgRun = mixN(st.bgRun ?? 0, runGoal, Math.min(1, dt * 3));
      st.bgU = (st.bgU ?? 0) + (v / SHORT) * dt;
      st.bgU2 = (st.bgU2 ?? 0) + (v / LOOP) * dt;
      a.bgLook = glance(uid, t, 4.8) * 9;
      a.bgTw = [hold(t % 5.6, 1.4, 1.48, 1.56, 1.9), hold((t + 2.4) % 7.1, 2.6, 2.68, 2.76, 3.1)];
      // Lying about: breathing, a slow look about, and now and then its front up for a look round.
      const peek = hold(t % 10.5, 5, 5.5, 7.2, 7.8);
      const idle = { ...ZERO, rear: peek * 0.42, head: -peek * 14, ant: 0.15 + peek * 0.4 };
      const walk = { ...idle, rear: 0, head: 4, ant: 0.2 };
      const base = {};
      for (const c of CH) base[c] = mixN(idle[c], walk[c], a.walkW ?? 0);
      base.x /= H;
      base.hop /= H;
      const [mv, mt, anticW] = pickMove('caterpillar', P.moves, m, a, st);
      const out = mv ? sampleMove(mv, mt, anticW, { ...base, spin: 0 }) : { ...base, spin: 0 };
      const sleep = m.pose === 'sleep' || napping(m, a);
      const breath = Math.sin(t * 1.5);
      if (m.pose === 'rest') Object.assign(out, { rear: 0, head: 12 + breath, ant: -0.1, curl: 0, arch: 0 });
      else if (m.pose === 'groom') Object.assign(out, { rear: 0.4, head: 58 + Math.sin(t * 5) * 10, ant: -0.5 + Math.sin(t * 5 + 1) * 0.25, curl: 0, groom: 1 });
      else if (sleep) Object.assign(out, { curl: 0.94 + breath * 0.012, head: 28, ant: -1, rear: 0, arch: 0, sleep: 1 });
      if (m.cine?.mood === 'sad') Object.assign(out, { ant: -0.9, head: 16, rear: 0 });
      if (m.hp <= 0) Object.assign(out, { curl: 0.6, head: 24, ant: -1, rear: 0, arch: 0, sleep: 1 });
      st.bgActive = Boolean(mv);
      a.bgMove = mv ? { mv, t: mt } : null;
      a.bgSpin = out.spin ?? 0;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = (out.x ?? 0) * H;
      res.hop = (out.hop ?? 0) * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a, m);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, a, H, sc),
  });
  const still = () => ({
    w: Wd,
    h: Ht,
    res: 3,
    shapes: [...P.segs.map((r, k) => E(Wd / 2 + restX[k], Ht - sc(r), sc(r), sc(r), C.base)), E(Wd / 2 + restX[n], Ht - UP[n], RAD[n], RAD[n], C.base)],
  });
  return { rig, still, stride: SHORT, speed: P.speed, H, w: Math.round(L + sc(10)), h: Math.round(H), moves: P.moves };
}

// ---------- Effects: sparkles on a hit, dust, speed lines, a pollen puff ----------
function drawFx(ctx, a, H, sc) {
  const sk = a.bk;
  const mv = a.bgMove?.mv;
  const t = a.bgMove?.t ?? 0;
  if (!mv || !sk) return;
  ctx.save();
  for (const s0 of mv.spark ?? []) {
    const k = within(t, s0, 0.24);
    if (k < 0) continue;
    const [x, y] = sk.spots[mv.sparkAt] ?? sk.spots.front;
    const e = 1 - (1 - k) ** 3;
    ctx.globalAlpha = 1 - k * k;
    twinkle(ctx, x, y, H * 0.16 * (0.45 + 0.7 * e), k * 0.6, '#ffffff');
    twinkle(ctx, x, y, H * 0.08 * (0.45 + 0.7 * e), k * 0.6 + 0.4, '#fff1a6');
    for (let i = 0; i < 4; i++) {
      const q = (i * TAU) / 4 + 0.4;
      twinkle(ctx, x + Math.cos(q) * H * 0.22 * e, y + Math.sin(q) * H * 0.22 * e, H * 0.045 * (1 - k * 0.5), q, i % 2 ? '#ffc9e0' : '#fff6c8');
    }
  }
  for (const [d0, where] of mv.dust ?? []) {
    const k = within(t, d0, 0.42);
    if (k < 0) continue;
    const gx = (sk.spots[where] ?? sk.spots.feet)[0];
    const e = 1 - (1 - k) ** 2;
    for (let i = 0; i < 4; i++) {
      const dir = i < 2 ? -1 : 1;
      softPuff(ctx, gx + dir * sc(2.4 + (i % 2) * 3.2) * (0.4 + e), -sc(1 + (i % 2)) - e * sc(2.6), sc(1.4 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - k) * 0.85);
    }
  }
  if (mv.lines && t >= mv.lines[0] && t <= mv.lines[1]) {
    const k = (t - mv.lines[0]) / (mv.lines[1] - mv.lines[0]);
    const c = sk.spots.body ?? sk.pivot;
    const cy = sk.pivot[1];
    ctx.globalAlpha = 0.7 * (1 - k) * Math.min(1, k * 6);
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = sc(0.9);
    for (let i = 0; i < 3; i++) {
      const y = cy + sc((i - 1) * 4);
      ctx.beginPath();
      ctx.moveTo(c[0] - sc(12) - sc(5) * k, y);
      ctx.lineTo(c[0] - sc(21) - sc(9) * k - (i === 1 ? sc(4) : 0), y);
      ctx.stroke();
    }
  }
  for (const r0 of mv.rings ?? []) {
    // (a toll: two rings of sound going out ahead from the bell, gold with a pale inside, a twinkle at the bell)
    const k = within(t, r0, 0.55);
    if (k < 0) continue;
    const [bx, by] = sk.spots.bell ?? sk.spots.front;
    for (let j = 0; j < 2; j++) {
      const kk = clamp(k * 1.25 - j * 0.25, 0, 1);
      if (kk <= 0 || kk >= 1) continue;
      const e = 1 - (1 - kk) ** 2;
      const rr = sc(3) + e * sc(15);
      ctx.globalAlpha = (1 - kk) * 0.9;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#f2c45a';
      ctx.lineWidth = sc(1.6) * (1 - kk * 0.6);
      ctx.beginPath();
      ctx.arc(bx, by, rr, -0.75, 0.75);
      ctx.stroke();
      ctx.strokeStyle = '#fff6d0';
      ctx.lineWidth = sc(0.7) * (1 - kk * 0.6);
      ctx.beginPath();
      ctx.arc(bx, by, rr - sc(0.6), -0.7, 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1 - k;
    twinkle(ctx, bx + sc(2.6), by - sc(1.6), H * 0.07 * (1 - k * 0.5), k * 2, '#fff1a6');
  }
  if (mv.moondust) {
    // (moon dust shaken off its wings: glittering motes drifting out ahead and down, twinkling, with soft lilac puffs)
    const [p0, p1] = mv.moondust;
    const W = sk.wings.nearFore;
    // (from just ahead of its face, where the beats send it)
    const src = plus(sk.spots.front, [sc(1), -sc(6)]);
    void W;
    for (let i = 0; i < 16; i++) {
      const born = p0 + ((p1 - p0) * i) / 16;
      const k = within(t, born, 0.7);
      if (k < 0) continue;
      const e = 1 - (1 - k) ** 2;
      const fx = ((i * 0.618) % 1);
      const x = src[0] + sc(6) + e * sc(18 + fx * 18);
      const y = src[1] + sc(4) + e * sc(2 + ((i * 0.37) % 1) * 16) + Math.sin(k * 6 + i) * sc(1.4);
      if (i % 2 === 0) softPuff(ctx, x - sc(2), y + sc(1), sc(2.4) * (0.6 + 0.9 * e), (1 - k) * 0.85, '#efe6ff', '#b9a8ec');
      ctx.globalAlpha = (1 - k * k);
      twinkle(ctx, x, y, H * (i % 2 ? 0.09 : 0.12) * (1 - k * 0.4), k * 3 + i, i % 3 === 0 ? '#ffffff' : '#ffe680');
    }
  }
  if (mv.trail && t >= mv.trail[0] && t <= mv.trail[1] + 0.3) {
    // (its swoop leaves a short trail of lilac dusk-dust behind it, fading)
    for (let i = 0; i < 5; i++) {
      const k = clamp((t - mv.trail[0] - i * 0.03) / 0.45, 0, 1);
      if (k <= 0 || k >= 1) continue;
      const c = sk.pivot;
      softPuff(ctx, c[0] - sc(8 + i * 4), c[1] - sc(i * 1.6) + sc(2), sc(1.8 - i * 0.2) * (0.8 + k * 0.6), (1 - k) * 0.7, '#e6dcfa', '#c4b6ee');
      ctx.globalAlpha = (1 - k) * 0.8;
      twinkle(ctx, c[0] - sc(10 + i * 5), c[1] - sc(i * 2), H * 0.04, i + k, '#fff3b0');
    }
  }
  if (mv.pollen) {
    // (a puff of soft pollen from its body, drifting out ahead and up, swelling and fading)
    const [p0, p1] = mv.pollen;
    for (let i = 0; i < 9; i++) {
      const born = p0 + ((p1 - p0) * i) / 9;
      const k = within(t, born, 0.55);
      if (k < 0) continue;
      const e = 1 - (1 - k) ** 2;
      const ang = -2.7 + ((i * 0.618) % 1) * 2.9;
      const d = sc(6.5) + e * sc(8 + (i % 3) * 3);
      const c = sk.pivot;
      softPuff(ctx, c[0] + Math.cos(ang) * d, c[1] + Math.sin(ang) * d - e * sc(2), sc(1 + (i % 3) * 0.45) * (0.6 + 0.6 * e), (1 - k) * 0.9, '#fff6cf', '#f0dea0');
    }
  }
  ctx.restore();
}

export const BUG_ARTS = {};
export const BUG_DEFS = {};
const BUILD = { bee: beeRig, ladybug: ladybugRig, caterpillar: caterpillarRig };
for (const kind of BUG_KINDS) {
  const r = BUILD[kind]();
  BUG_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  BUG_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves, ...(r.fly ? { fly: true } : {}) };
}
