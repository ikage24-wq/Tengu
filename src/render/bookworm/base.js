// Bedtime Bookworm's base: a copy of the caterpillar base (render/mobs/blankbug.js), made 2026-12-15 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
//
// The Bedtime Bookworm (render/bookworm/index.js): the caterpillar base made over. Its back end inches along (the tail
// drawn up in an arch, then the front reaching on, nothing sliding: the loop's phase from the distance walked) while its
// front half sits up, its nose in a book it never puts down. Its nightcap's tail, its feelers and the quilt over its back
// are live. Painted parts: ./head.js.
// Channels: x, hop (body heights), lift (px), head, ant (feelers up + / down -), curl, rear (its front thrown up), arch
// (bunched), sway (a happy wiggle), book, reach (px the book is held up, out), btilt (its tilt), open (how open it is),
// slip (its glasses down its nose, units), hand (its near mitten from the book to its glasses).

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { T, FK, SIZE, SHUT, drawFace, drawBrim, drawPom, drawGlasses, drawBook, drawSeg, drawLetter } from './head.js';

const D2R = Math.PI / 180;
const C = { lt: '#f2eefa', base: '#e2dcee', sh: '#c8c0dc', deep: '#aea4c6', guide: '#cfc6e2', nose: '#8f84ab', mouth: '#7d7299', wing: '#f8f6fd', wingRim: '#e2dbee', wingFar: '#ece7f5' };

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
const LINE = T.out;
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

// ---------- Its build (px at scale 1; x forward, y down, the ground at 0) ----------
const CATERPILLAR = {
  name: 'Bedtime Bookworm',
  scale: SIZE,
  speed: 11,
  // tail, its three rounds on the ground, its chest, its head (x, y, r)
  at: [[-17.6, -4.5, 3.4], [-12.2, -5.7, 4.6], [-6.2, -6.4, 5.3], [0.2, -6.8, 5.7], [2.6, -13.2, 5.3], [5.2, -22.4, 8.3]],
  step: 9,
  ant: { near: [4.6, -15.4], far: [9.6, -13.4], len: [3.4, 2.6], w: 1.1, tip: 1.35, ang: -78, bend: 34 },
  nub: [1.8, 1.55],
  book: [12.4, 8.3],
  moves: ['letters', 'sneeze', 'snap'],
};
export const BUG_KINDS = ['caterpillar'];

// ---------- The moves (x, hop in body heights; lift, reach, book in px; angles in degrees; slip in units;
// spin in degrees, played straight from the keys) ----------
// Each: anticT (its wind-up, played before its moment 0, the blow) and keys [time, pose, ease] from -anticT on (anything
// not in a key rests); face [[from, name]]; pages (its book's pages riffling from .. to); puff (letters squeezed out).
export const BUG_MOVES = {
  caterpillar: {
    // Loose Letters, from afar: the book drawn back, its pages riffling faster and faster, then held out with a push: one
    // of the letters jumps off the page at you.
    letters: {
      anticT: 0.6,
      keys: [
        [-0.28, { rear: 0.34, head: -8, ant: 0.7, reach: -2.6, book: 2, btilt: -16, arch: 0.35 }, 'io'],
        [-0.08, { rear: 0.42, head: -12, ant: 0.9, reach: -3.2, book: 2.6, btilt: -20, arch: 0.45 }, 'io'],
        [0.02, { x: 0.05, rear: -0.16, head: 12, ant: -0.5, reach: 5, book: 1.6, btilt: 14, open: 1.14 }, 'out'],
        [0.2, { x: 0.05, rear: -0.1, head: 8, ant: -0.1, reach: 4, book: 1.2, btilt: 10, open: 1.1 }, 'io'],
        [0.62, {}, 'io'],
      ],
      face: [[-0.6, 'set'], [0, 'wow'], [0.42, 'read0']],
      pages: [-0.5, 0],
      pop: [0],
    },
    // Dusty Sneeze, from afar: such an old book. The dust gets up its nose, it fights it, and sneezes the words clean off
    // the page.
    sneeze: {
      anticT: 0.6,
      keys: [
        [-0.42, { rear: 0.16, head: -8, ant: 0.5, book: 0.6 }, 'io'],
        [-0.34, { rear: 0.12, head: -4, ant: 0.4, book: 0.6 }, 'io'],
        [-0.1, { rear: 0.5, head: -22, ant: 1, book: -1, btilt: 6, arch: 0.4 }, 'io'],
        [0.02, { x: 0.04, rear: -0.28, head: 24, ant: -1, reach: 3, book: -1.6, btilt: 22, slip: 2.1, hop: 0.03 }, 'out'],
        [0.14, { x: 0.03, rear: -0.14, head: 16, ant: -0.6, reach: 2, book: -1, btilt: 14, slip: 2.6 }, 'io'],
        [0.4, { head: 8, slip: 2.6 }, 'io'],
        [0.85, {}, 'io'],
      ],
      face: [[-0.6, 'half'], [-0.36, 'yawn'], [-0.02, 'ouch'], [0.26, 'over'], [0.66, 'read0']],
      pop: [0.01],
      dust: [[0.01, 'book']],
    },
    // Storytime's Over, close up: reared up tall, the book wide open over you like a mouth, then snapped shut on your
    // nose; a peep inside, to see what it caught.
    snap: {
      anticT: 0.6,
      keys: [
        [-0.3, { x: -0.05, rear: 0.62, head: -12, ant: 0.9, reach: 0, book: 4.5, btilt: -24, open: 1.2, arch: 0.6 }, 'io'],
        [-0.12, { x: -0.06, rear: 0.7, head: -16, ant: 1, reach: 0.5, book: 5.4, btilt: -28, open: 1.26, arch: 0.7 }, 'io'],
        [0, { x: 0.2, rear: -0.3, head: 14, ant: -0.8, reach: 4, book: 1, btilt: 24, open: 0.3, arch: 0 }, 'in'],
        [0.07, { x: 0.19, rear: -0.2, head: 8, ant: -0.4, reach: 3.4, book: 1.6, btilt: 16, open: 0.42 }, 'out'],
        [0.15, { x: 0.19, rear: -0.22, head: 8, reach: 3.4, book: 1.2, btilt: 18, open: 0.3 }, 'io'],
        [0.42, { x: 0.08, rear: 0, head: 10, ant: 0.6, reach: 2, book: 1.6, btilt: -4, open: 0.34 }, 'io'],
        [0.62, { x: 0.05, rear: 0.02, head: 15, ant: 0.8, reach: 1, book: 2.6, btilt: -6, open: 0.75 }, 'io'],
        [0.82, { x: 0.03, head: 13, ant: 0.5, book: 2, open: 0.8 }, 'io'],
        [1.15, {}, 'io'],
      ],
      face: [[-0.6, 'set'], [-0.04, 'happy'], [0.36, 'calm'], [0.6, 'wow'], [0.95, 'read0']],
      puff: [0],
    },
    jump: {
      anticT: 0.16,
      keys: [[-0.02, { arch: 0.7, head: 10 }, 'io'], [0.14, { hop: 0.5, rear: 0.2, ant: -0.6 }, 'out'], [0.32, { hop: 0.52, rear: -0.1, ant: 0.6, book: 2 }, 'io'], [0.48, { hop: 0, arch: 0.4, head: 14, slip: 1.5 }, 'in'], [0.85, {}, 'io']],
      dust: [[0, 'under'], [0.48, 'under']],
    },
    dash: {
      anticT: 0.12,
      keys: [[0, { arch: 1, x: -0.02 }, 'io'], [0.1, { x: 0.36, rear: -0.15, ant: -0.8 }, 'out'], [0.3, { x: 0.38, ant: -0.3 }, 'io'], [0.66, {}, 'io']],
      lines: [0.06, 0.32],
    },
    dodge: {
      anticT: 0.06,
      keys: [[0, { arch: 0.3 }, 'io'], [0.12, { x: -0.26, arch: 0.9, head: -10, rear: 0.25, ant: 0.8 }, 'out'], [0.32, { x: -0.28, arch: 0.3 }, 'io'], [0.66, {}, 'io']],
      face: [[0, 'wow'], [0.4, 'read0']],
    },
    // Bumped in the middle of a sentence: its glasses knocked down its nose, its book nearly dropped.
    hurt: {
      anticT: 0,
      keys: [[0, {}], [0.05, { x: -0.05, rear: 0.4, head: -16, ant: -1, arch: 0.3, book: -2, btilt: 16, reach: 2 }, 'out'], [0.18, { x: -0.05, rear: 0.24, head: -8, ant: -0.7, arch: 0.2, book: -2.4, btilt: 18, reach: 1.6, slip: 2.7 }, 'io'], [0.36, { head: 4, slip: 2.7, book: 0.6 }, 'io'], [0.62, {}, 'io']],
      face: [[0, 'ouch'], [0.36, 'over'], [0.56, 'read0']],
    },
    knockdown: {
      anticT: 0,
      keys: [[0, {}], [0.1, { x: -0.06, hop: 0.3, curl: 0.5, spin: -50, head: 14, ant: -1 }, 'out'], [0.36, { x: -0.12, hop: 0, curl: 0.62, spin: -110, head: 20, ant: -1 }, 'in'], [1.0, { x: -0.12, curl: 0.6, spin: -104, head: 20, ant: -0.8 }, 'io'], [1.35, { x: -0.06, curl: 0.2, spin: -12, head: 6 }, 'io'], [1.65, {}, 'io']],
      face: [[0, 'ouch'], [1.3, 'calm']],
      dust: [[0.36, 'body']],
    },
    // Pleased: a happy wiggle running down its back, the book hugged up under its chin.
    wiggle: {
      anticT: 0.1,
      keys: [[0.12, { sway: 1, rear: 0.2, head: -4, ant: 0.9, reach: -2.4, book: 1.6 }, 'io'], [1.0, { sway: 1, rear: 0.2, head: -4, ant: 0.9, reach: -2.4, book: 1.6 }], [1.35, {}, 'io']],
      face: [[0, 'happy'], [1.2, 'read0']],
    },
  },
};
// Its habits while it rests and reads. `hand`: its near mitten from the book (0) to its glasses (1); `zz`: the letters that
// come up are all Z's.
const IDLES = {
  // its glasses creep down its nose; it tries to read under them, over them, and pushes them up
  specs: {
    keys: [[0, {}], [0.9, { slip: 3.3, head: 12 }, 'io'], [1.3, { slip: 3.5, head: 2, rear: 0.06, book: 1 }, 'io'], [1.7, { slip: 3.5, head: 16 }, 'io'], [2.05, { slip: 3.5, head: 8, hand: 1 }, 'io'], [2.25, { slip: -0.8, head: -3, hand: 1, ant: 0.5 }, 'out'], [2.5, { slip: 0, head: 0, hand: 1, ant: 0.5 }, 'io'], [2.95, {}, 'io']],
    face: [[0, 'read1'], [1.1, 'over'], [1.5, 'read1'], [2.0, 'calm'], [2.7, 'read0']],
  },
  // a big yawn, its feelers stretching, a shake of the head: one more chapter
  yawn: {
    keys: [[0, {}], [0.5, { rear: 0.14, head: -6, ant: 0.6, book: -0.8 }, 'io'], [1.0, { rear: 0.32, head: -15, ant: 1.3, book: -2.2, btilt: 8, arch: 0.15 }, 'io'], [1.65, { rear: 0.34, head: -16, ant: 1.4, book: -2.4, btilt: 9, arch: 0.15 }, 'io'], [2.1, { head: 8, ant: -0.6 }, 'io'], [2.25, { head: -1, ant: 0.2 }, 'io'], [2.4, { head: 8 }, 'io'], [2.55, { head: 1 }, 'io'], [2.9, {}, 'io']],
    face: [[0, 'half'], [0.5, 'yawn'], [1.85, 'half'], [2.1, 'blink'], [2.6, 'calm'], [2.8, 'read0']],
  },
  // the funny bit
  giggle: {
    keys: [[0, {}], [0.3, { rear: 0.1, head: 2, ant: 0.8, book: 1.4 }, 'io'], [0.5, { sway: 0.5, rear: 0.14, head: -4, ant: 1, book: 2, reach: -1.4 }, 'io'], [1.6, { sway: 0.5, rear: 0.14, head: -4, ant: 1, book: 2, reach: -1.4 }], [2.1, {}, 'io']],
    face: [[0, 'wow'], [0.36, 'happy'], [1.8, 'read1']],
  },
  // and off it nods, over its own bedtime story; its nose touches the page: it was awake all along
  nod: {
    keys: [[0, {}], [0.8, { head: 14, ant: -0.4, book: -0.8, btilt: 6 }, 'io'], [1.0, { head: 8, ant: -0.1 }, 'io'], [1.9, { head: 24, ant: -1, book: -2.4, btilt: 14, rear: -0.14, slip: 1.6 }, 'io'], [2.9, { head: 26, ant: -1, book: -2.6, btilt: 15, rear: -0.16, slip: 1.9 }, 'io'], [3.02, { head: -12, ant: 1.3, book: 2.6, btilt: -8, rear: 0.4, slip: 0, arch: 0.3, hop: 0.04 }, 'out'], [3.4, { head: -4, ant: 0.9, book: 1.4, rear: 0.16 }, 'io'], [3.9, {}, 'io']],
    face: [[0, 'half'], [0.9, 'read1'], [1.15, 'half'], [1.6, 'blink'], [2.98, 'wow'], [3.6, 'read0']],
    zz: [1.6, 2.95],
  },
};
const IDLE_ORDER = ['specs', 'giggle', 'yawn', 'nod'];

const CH = ['x', 'hop', 'lift', 'head', 'ant', 'curl', 'rear', 'arch', 'sway', 'book', 'reach', 'btilt', 'open', 'slip', 'hand'];
const ZERO = Object.fromEntries(CH.map((c) => [c, c === 'open' ? 1 : 0]));
const EASES = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: ease };
const moveLen = (mv) => mv.keys[mv.keys.length - 1][0];
// A move's pose at time t: from rest at -anticT through its keys.
function sampleMove(mv, t, base) {
  const keys = mv.keys;
  let i = -1;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return { ...base, ...keys[keys.length - 1][1] };
  const [t0, p0] = i < 0 ? [Math.min(keys[0][0] - 1e-3, -(mv.anticT ?? 0)), {}] : keys[i];
  const [t1, p1, how] = keys[i + 1];
  const u = (EASES[how] ?? ease)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const k of Object.keys(base)) out[k] = mixN(p0[k] ?? base[k], p1[k] ?? base[k], u);
  return out;
}
const faceAt = (mv, t) => {
  let f = null;
  for (const [from, name] of mv.face ?? []) if (t >= from) f = name;
  return f;
};
// (0..1 through [at, at + len] of a move's clock, or -1)
const within = (t, at, len) => (t >= at && t <= at + len ? (t - at) / len : -1);
// Which move it is playing, and when in it: one asked for (m.act), an attack, a hit taken, or a pleased moment.
function pickMove(pool, m, a, st) {
  const MV = BUG_MOVES.caterpillar;
  if (m.act && MV[m.act.name]) {
    const mv = MV[m.act.name];
    const T = a.now - m.act.at;
    if (T >= 0 && T < mv.anticT + moveLen(mv)) return [mv, T - mv.anticT];
  }
  if (a.ph.antic > 0 || a.ph.since >= 0) {
    if (!st.bgAtk) {
      // (close enough to touch, the snap; from afar, one of the two that throw: world/dungeon.js m.swingFar)
      const list = m.def.moves ?? pool;
      const own = m.swingFar === undefined ? list : list.filter((k) => Boolean(m.def.fight?.close?.includes(k)) !== m.swingFar);
      const from = own.length ? own : list;
      st.bgN = (st.bgN ?? (m.uid ?? 0)) + 1;
      st.bgPick = m.move && from.includes(m.move) ? m.move : from[st.bgN % from.length];
    }
    st.bgAtk = true;
    const mv = MV[st.bgPick];
    if (mv) return [mv, a.ph.since >= 0 ? a.ph.since : -(1 - a.ph.antic) * mv.anticT];
  } else st.bgAtk = false;
  if (m.hp > 0 && (a.hurtAgo ?? 9) < moveLen(MV.hurt)) return [MV.hurt, a.hurtAgo];
  const gl = a.now - (m.gloatAt ?? -9);
  if (m.hp > 0 && gl >= 0 && gl < MV.wiggle.anticT + moveLen(MV.wiggle)) return [MV.wiggle, gl - MV.wiggle.anticT];
  return [null, 0];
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
  const one = (name, draw, mode) => ({ name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => {
    if (!a.bk) return;
    if (!a.bgBack) return draw(ctx, a, mode);
    ctx.save();
    ctx.scale(-1, 1);
    draw(ctx, a, mode);
    ctx.restore();
  } });
  return [...list.map(([n, d]) => one(n, d, 'line')), ...list.map(([n, d]) => one(`${n}~b`, d, 'fill'))];
}
// The common springs: most channels a light overshoot; the head and the feelers softer.
const springsOf = () => Object.fromEntries(CH.map((c) => [c, c === 'head' || c === 'ant' ? [170, 22] : c === 'sway' ? [60, 14] : c === 'slip' ? [120, 20] : c === 'open' ? [420, 30] : c === 'curl' ? [150, 22] : [170, 21]]));
const LOOSE = ['ant', 'sway', 'slip', 'hand'];

// A feeler: a tapering stalk with a round nub on the tip.
function drawFeeler(ctx, a, mode, f, far) {
  ctx.beginPath();
  const bow = (u) => mixP(mixP(f.root, f.mid, u), mixP(f.mid, f.tip, u), u);
  addLimb(ctx, [0, 0.2, 0.4, 0.6, 0.8, 1].map(bow), [1, 0.96, 0.92, 0.88, 0.84, 0.8].map((v) => v * f.w));
  addDisc(ctx, f.tip[0], f.tip[1], f.r);
  if (mode === 'line') return ink(ctx);
  ctx.fillStyle = tone(a, far ? T.G.sh : T.G.base);
  ctx.fill('nonzero');
  ctx.beginPath();
  addDisc(ctx, f.tip[0], f.tip[1], f.r);
  ctx.fillStyle = tone(a, far ? T.SOCK.sh : T.SOCK.base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  bloom(ctx, a, [f.tip[0] - f.r * 0.3, f.tip[1] - f.r * 0.35], f.r * 1.1, T.SOCK.lt, 0.9);
  ctx.restore();
}
// The outline round a chain of points with a width at each: one smooth loop (a soft root, a round tip).
function ribbon(pts, ws, rootK = 0.45, steps = 3) {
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
  const root = [pts[0][0] - d0[0] * ws[0] * rootK, pts[0][1] - d0[1] * ws[0] * rootK];
  const tip = [pts[n - 1][0] + d1[0] * ws[n - 1] * 0.55, pts[n - 1][1] + d1[1] * ws[n - 1] * 0.55];
  return loopCurve([root, ...L, tip, ...R.reverse()], steps);
}

// ---------- The rig ----------
function caterpillarRig() {
  const P = CATERPILLAR;
  const s = P.scale;
  const sc = (v) => v * s;
  const n = P.at.length - 1; // (the head)
  const FOOT = 3; // (the last round on the ground: its front foot)
  const REST = P.at.map(([x, y]) => [sc(x), sc(y)]);
  const RAD = P.at.map((p) => sc(p[2]));
  const S0 = [0];
  for (let k = 1; k <= n; k++) S0.push(S0[k - 1] + Math.hypot(REST[k][0] - REST[k - 1][0], REST[k][1] - REST[k - 1][1]));
  const G = REST[FOOT][0] - REST[0][0];
  const L = S0[n];
  const H = sc(36);
  const STEP = sc(P.step);
  // The arch's height for each length from its tail to its front foot (so its back never stretches).
  const archLen = (D, A) => {
    let len = 0;
    let prev = [0, 0];
    for (let i = 1; i <= 32; i++) {
      const u = i / 32;
      const p = [D * u, A * Math.sin(Math.PI * u) ** 1.5];
      len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      prev = p;
    }
    return len;
  };
  const ARCH = [];
  for (let i = 0; i <= 48; i++) {
    const D = G * (0.3 + (0.7 * i) / 48);
    let lo = 0;
    let hi = G;
    for (let it = 0; it < 24; it++) {
      const A = (lo + hi) / 2;
      if (archLen(D, A) > G) hi = A;
      else lo = A;
    }
    ARCH.push((lo + hi) / 2);
  }
  const archOf = (D) => {
    const f = clamp((D / G - 0.3) / 0.7, 0, 1) * 48;
    const i = Math.min(47, Math.floor(f));
    return mixN(ARCH[i], ARCH[i + 1], f - i);
  };
  // (the rounds on the ground, its tail at tx, its front foot at fx: how far each has moved, and its lift)
  const archPts = (tx, fx) => {
    const D = fx - tx;
    const A = archOf(D);
    return REST.slice(0, FOOT + 1).map((p) => {
      const u = (p[0] - REST[0][0]) / G;
      return [tx + D * u - p[0], A * Math.sin(Math.PI * u) ** 1.5];
    });
  };
  const RBALL = L / TAU;

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const F = (st.bgF ??= {});
    const t = a.t;
    const dt = clamp(a.dt ?? 0, 0, 0.05);
    const gw = a.walkW ?? 0;
    // Its inching: the tail scoots up, its back rising in an arch; then its front reaches on and its back lies down.
    const q = frac(st.bgU ?? 0);
    const tail = ease(q / 0.54);
    const front = ease((q - 0.46) / 0.54);
    const walk = archPts(REST[0][0] + STEP * (tail - q - 0.25), REST[FOOT][0] + STEP * (front - q + 0.25));
    const bunch = archPts(REST[0][0] + STEP * clamp(S.arch, 0, 1.2) * 0.9, REST[FOOT][0]);
    // (lost in the story: its tail end lifts and taps, two or three times, then lies still a while)
    const tt = (t + (m.uid ?? 0) * 0.9) % 5.2;
    const tap = tt < 2.4 ? Math.sin(Math.PI * (tt % 0.8) / 0.8) ** 1.3 * (1 - gw) * (1 - clamp(S.curl * 3, 0, 1)) : 0;
    const pts = [];
    for (let k = 0; k <= FOOT; k++) {
      const breath = sc(0.3) * (0.5 + 0.5 * Math.sin(t * 1.7 - k * 0.7)) + sc(tap * [4.4, 1.5, 0, 0][k]);
      const wig = clamp(S.sway, 0, 1) * sc(2) * Math.max(0, Math.sin(t * 8 + k * 0.9));
      pts.push([REST[k][0] + walk[k][0] * gw + bunch[k][0], REST[k][1] - walk[k][1] * gw - bunch[k][1] - breath - wig]);
    }
    // (leaning back from a blow, render/monsters.js mo.lean: its tail stays on the floor, never under it)
    const lean = Math.sin(a.mo.lean ?? 0) * (st.bgShown ?? a.flip ? -1 : 1);
    if (lean) for (let k = 0; k <= FOOT; k++) pts[k][1] -= Math.max(0, pts[k][0] * lean);
    // Its front half, sat up on its front foot: it leans on as the foot stays put, sits back as the foot goes ahead; up a
    // touch as its back bunches behind it, down as it reaches. Chest and head follow on soft springs, each a beat later.
    const footDx = walk[FOOT][0] * gw;
    const up = gw * sc(2.6) * (0.5 - 0.5 * Math.cos(TAU * (q + 0.03)));
    const br = Math.sin(t * 1.7) * sc(0.55);
    const cdx = chase(F, 'cdx', footDx * 0.5, 150, 17, dt);
    const cdy = chase(F, 'cdy', up * 0.6, 260, 15, dt);
    const hdx = chase(F, 'hdx', footDx * 0.22, 120, 15, dt);
    const hdy = chase(F, 'hdy', up, 230, 12, dt);
    const sway = clamp(S.sway, 0, 1) * Math.sin(t * 8 - 1) * sc(1.6);
    pts.push([REST[4][0] + cdx + bunch[FOOT][0] + sway * 0.5, REST[4][1] - cdy - br * 0.6 - bunch[2][1] * 0.2]);
    pts.push([REST[5][0] + hdx + bunch[FOOT][0] + sway, REST[5][1] - hdy - br - bunch[2][1] * 0.35]);
    // Rearing: its front thrown up and back over its second round (or, under 0, down onto its target).
    if (Math.abs(S.rear) > 1e-3) {
      const piv = pts[2].slice();
      for (let k = 3; k <= n; k++) {
        const ang = -S.rear * 34 * D2R * [0, 0, 0, 0.7, 1, 1.15][k];
        pts[k] = plus(piv, turn([pts[k][0] - piv[0], pts[k][1] - piv[1]], ang));
      }
    }
    // Curled: bent round evenly, its back outside, into a ball (tumbling, or asleep).
    const curl = ease(clamp(S.curl, 0, 1));
    const spin = (a.bgSpin ?? 0) * D2R * ease(clamp((curl - 0.3) / 0.5, 0, 1));
    if (curl > 0) {
      const kap = (clamp(S.curl, 0, 1) * TAU * 0.8) / L;
      for (let k = 0; k <= n; k++) {
        const sp = S0[k] - L * 0.5;
        const al = kap * sp;
        const c = kap > 1e-4 ? [Math.sin(al) / kap, (1 - Math.cos(al)) / kap] : [sp, 0];
        pts[k] = mixP(pts[k], [sc(-4) + c[0], -RAD[2] * 2 + c[1]], curl);
      }
      const c = [0, 1].map((i) => pts.reduce((v, p) => v + p[i], 0) / pts.length);
      for (let k = 0; k <= n; k++) pts[k] = plus(c, turn([pts[k][0] - c[0], pts[k][1] - c[1]], spin));
      let low = -Infinity;
      for (let k = 0; k <= n; k++) low = Math.max(low, pts[k][1] + RAD[k]);
      for (let k = 0; k <= n; k++) pts[k][1] -= low * clamp(curl * 3, 0, 1);
    }
    for (let k = 0; k <= n; k++) pts[k] = [pts[k][0] + S.x, Math.min(pts[k][1], -RAD[k] * 0.96) - S.hop - S.lift];
    const tan = pts.map((p, k) => {
      const p0 = pts[Math.max(0, k - 1)];
      const p1 = pts[Math.min(n, k + 1)];
      return Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    });
    const hc = pts[n];
    const neck = Math.atan2(hc[1] - pts[n - 1][1], hc[0] - pts[n - 1][0]) - Math.atan2(REST[n][1] - REST[n - 1][1], REST[n][0] - REST[n - 1][0]);
    const ha = wrap(neck) * 0.45 + spin * 0.55 + chase(F, 'ha', (S.head + (a.bgLook ?? 0) + gw * 4 * Math.sin(TAU * (q + 0.12))) * D2R, 170, 17, dt);
    // Its little feet, near and far.
    const nubs = [];
    for (let k = 0; k <= FOOT; k++) {
      const lie = k === FOOT ? tan[k] * 0.35 : tan[k];
      const c = polar(pts[k], lie + Math.PI / 2, RAD[k] * 0.9);
      nubs.push({ near: plus(c, turn([sc(0.6), 0], lie)), far: plus(c, turn([-sc(1.7), -sc(0.5)], lie)), ang: lie });
    }
    const headAcc = pushOf(F, 'head', hc, dt, st.bgShown ?? a.flip, m.odo ?? 0);
    const headSpin = spinOf(F, 'hspin', ha, dt);
    const tw = a.bgTw ?? [0, 0];
    const ant = {};
    for (const far of [false, true]) {
      const A0 = P.ant;
      const g1 = (A0.ang - 20 * S.ant - tw[far ? 1 : 0] * 16 + (far ? 24 : 0)) * D2R;
      const g2 = (A0.bend - 24 * S.ant + tw[far ? 1 : 0] * 22) * D2R;
      const lens = [sc(A0.len[0]), sc(A0.len[1])];
      const [a1, a2] = feelerSim(F, far ? 'af' : 'an', g1, g2, ha, headAcc, headSpin, lens, dt);
      const root = plus(hc, turn((far ? A0.far : A0.near).map((v) => v * FK), ha));
      const mid = polar(root, ha + a1, lens[0]);
      ant[far ? 'far' : 'near'] = { root, mid, tip: polar(mid, ha + a1 + a2, lens[1]), w: sc(A0.w), r: sc(A0.tip) };
    }
    // Its nightcap's tail: up out of the brim, folding over and hanging down its back to the pompom, swung by its head.
    const hp = (x, y) => plus(hc, turn([x * FK, y * FK], ha));
    const cap = [hp(-1.6, -13), hp(-3.4, -20.8)];
    const ca = [];
    [[186, 6, 120, 10], [140, 5.4, 80, 7], [101, 5.2, 60, 5.5]].forEach(([deg, len, k, c], i) => {
      const rest = deg * D2R + ha * [0.6, 0.35, 0.2][i];
      const an = rest + swingOf(F, `cap${i}`, rest, sc(len) * (1 - i * 0.1), headAcc, dt, k, c, 0.75) * (0.6 + i * 0.25) + Math.sin(t * 1.3 - i) * 0.03 * (i + 1);
      ca.push(an);
      cap.push(polar(cap[cap.length - 1], an, sc(len)));
    });
    // The book, held out in front of its chest, a beat behind it.
    const cp = pts[n - 1];
    const tiltGoal = ((S.head - 7) * 0.3 - S.rear * 10 + S.btilt) * D2R + wrap(neck) * 0.3;
    const bt = chase(F, 'bt', tiltGoal, a.mo.rig.bgActive ? 420 : 150, a.mo.rig.bgActive ? 32 : 17, dt);
    const by = chase(F, 'by', S.book + (cp[1] - REST[4][1]) * -0.25, 130, 12, dt);
    const bk = plus(cp, turn([sc(P.book[0]) + S.reach, sc(P.book[1]) - by], bt * 0.6));
    const bo = clamp(S.open ?? 1, 0.26, 1.3);
    // (never through the floor: its lowest corner rests on it)
    const low = Math.max(...[-13.5, 13.5].map((x) => bk[1] + turn([sc(x * 0.52 * bo), sc(2.6)], bt)[1])) - Math.max(0, S.hop ?? 0);
    if (low > 0) bk[1] -= low;
    const onBook = (x, y) => plus(bk, turn([sc(x * 0.52 * bo), sc(y * 0.52)], bt));
    const cen = [0, 1].map((i) => pts.reduce((v, p) => v + p[i], 0) / pts.length);
    const spots = {
      head: hp(15, 4),
      front: hp(16, 0),
      ball: [cen[0] + RBALL + sc(4.6), cen[1]],
      under: [cen[0], 0],
      body: [cen[0], 0],
      feet: [cen[0], 0],
      page: onBook(0, -19),
      book: onBook(0, -8),
    };
    return { pts, tan, hc, ha, nubs, ant, cap, ca, bk, bt, bo, onBook, hp, spots, pivot: cen, curl };
  }
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));

  // Its feet: little rosy bed socks.
  const NUB = P.nub.map(sc);
  function drawNubs(ctx, a, mode, far) {
    const sk = a.bk;
    ctx.beginPath();
    for (const nb of sk.nubs) {
      const c = far ? nb.far : nb.near;
      addOval(ctx, c[0], c[1], NUB[0], NUB[1], nb.ang);
    }
    if (mode === 'line') return ink(ctx);
    ctx.fillStyle = tone(a, far ? T.SOCK.sh : T.SOCK.base);
    ctx.fill('nonzero');
    if (far) return;
    ctx.save();
    ctx.clip('nonzero');
    for (const nb of sk.nubs) bloom(ctx, a, polar(nb.near, nb.ang, NUB[0] * 0.5), NUB[0] * 1.1, T.SOCK.lt, 0.9);
    ctx.restore();
  }
  // (the edge of a round where it lies over the one behind it: a soft line)
  function crease(ctx, a, back, rb, front, rf, al = 0.55) {
    ctx.save();
    ctx.beginPath();
    addDisc(ctx, back[0], back[1], rb);
    ctx.clip();
    ctx.beginPath();
    addDisc(ctx, front[0], front[1], rf);
    ctx.globalAlpha *= al;
    ctx.strokeStyle = tone(a, T.G.deep);
    ctx.lineWidth = sc(0.9);
    ctx.stroke();
    ctx.restore();
  }
  const seg = (ctx, a, mode, k) => {
    const sk = a.bk;
    drawSeg(ctx, mode, flashOf(a), k, sk.pts[k][0], sk.pts[k][1], k === FOOT ? sk.tan[k] * 0.8 : sk.tan[k], RAD[k]);
    if (mode === 'fill' && k > 0) crease(ctx, a, sk.pts[k - 1], RAD[k - 1], sk.pts[k], RAD[k]);
  };

  // The quilt over its back: patches sewn together, laid along its rounds and riding over the arch with them.
  const COLS = 5;
  const ROWS = 3;
  function quiltGrid(sk) {
    const line = loopless(sk.pts.slice(0, FOOT + 1));
    const at = (u) => {
      const f = clamp(u / FOOT, 0, 1) * (line.length - 1);
      const i = Math.min(line.length - 2, Math.floor(f));
      const p = mixP(line[i], line[i + 1], f - i);
      const d = [line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]];
      const l = Math.hypot(...d) || 1;
      const k = Math.min(FOOT - 1, Math.floor(u));
      return { p, n: [d[1] / l, -d[0] / l], r: mixN(RAD[k], RAD[k + 1], u - k) };
    };
    const grid = [];
    for (let j = 0; j <= ROWS; j++) {
      const row = [];
      for (let i = 0; i <= COLS; i++) {
        const { p, n: nn, r } = at(0.62 + (2.16 * i) / COLS);
        const hem = j === ROWS ? (i % 2 ? -0.1 : 0.05) : 0;
        const off = r * [1.12, 0.62, 0.08, -0.46][j] + hem * r;
        row.push([p[0] + nn[0] * off, p[1] + nn[1] * off]);
      }
      grid.push(row);
    }
    return grid;
  }
  // (an open smooth line through points)
  const loopless = (pts) => {
    const out = [];
    const g = (i) => pts[clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) {
      const [A, B, D, E2] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      for (let j = 0; j < 6; j++) {
        const u = j / 6;
        out.push([0, 1].map((k) => 0.5 * (2 * B[k] + (D[k] - A[k]) * u + (2 * A[k] - 5 * B[k] + 4 * D[k] - E2[k]) * u * u + (3 * B[k] - A[k] - 3 * D[k] + E2[k]) * u ** 3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  function drawQuilt(ctx, a, mode) {
    const Q = quiltGrid(a.bk);
    const edge = loopless([...Q[0]]).concat(Q.slice(1, ROWS).map((r) => r[COLS]), loopless([...Q[ROWS]].reverse()), Q.slice(1, ROWS).reverse().map((r) => r[0]));
    pathOf(ctx, edge);
    ctx.lineJoin = 'round';
    ctx.lineWidth = mode === 'line' ? 2 : 1.3;
    ctx.strokeStyle = mode === 'line' ? LINE : T.QLINE;
    ctx.stroke();
    if (mode === 'line') return;
    ctx.save();
    pathOf(ctx, edge);
    ctx.clip();
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const c = [Q[j][i], Q[j][i + 1], Q[j + 1][i + 1], Q[j + 1][i]];
        pathOf(ctx, c);
        ctx.fillStyle = tone(a, T.QUILT[(i + j * 2) % T.QUILT.length]);
        ctx.fill();
        ctx.strokeStyle = tone(a, '#fffaf0');
        ctx.lineWidth = sc(0.4);
        ctx.stroke();
      }
    }
    // (lit along its back, shaded at the hem)
    const strip = (r0, w, col, al) => {
      ctx.beginPath();
      loopless(r0).forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      ctx.globalAlpha = al;
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    for (const w of [3.4, 2.4, 1.4]) {
      strip(Q[0], sc(w), '#ffffff', 0.11);
      strip(Q[ROWS], sc(w), '#6a4a8a', 0.08);
    }
    ctx.restore();
  }

  // Its short arms, each a mitten on the book.
  const ARM = [sc(2.4), sc(2.2), sc(2.5)];
  function arm(ctx, a, mode, far) {
    const sk = a.bk;
    const c = sk.pts[n - 1];
    const A = plus(c, [sc(far ? 3 : 1.6), sc(far ? 0.2 : 1.4)]);
    const h = far ? 0 : clamp(a.bgHand ?? 0, 0, 1);
    const B = far ? sk.onBook(8.4, -4) : mixP(sk.onBook(-11.2, -5.4), sk.hp(-0.6, 8.2 + (a.bgSlip ?? 0)), h);
    const mid = plus(mixP(A, B, 0.55), [sc(h * 2.4), sc(far ? 0.6 : 1.6)]);
    ctx.beginPath();
    addLimb(ctx, [A, mid, B], ARM);
    if (mode === 'line') return ink(ctx);
    if (!far) {
      ctx.lineWidth = sc(1.3);
      ctx.strokeStyle = tone(a, T.G.deep);
      ctx.lineJoin = 'round';
      ctx.stroke();
      // (its root grows out of its chest: no line there)
      ctx.beginPath();
      addDisc(ctx, A[0] - sc(0.5), A[1] - sc(0.3), sc(1.9));
      ctx.fillStyle = tone(a, T.G.base);
      ctx.fill();
      ctx.beginPath();
      addLimb(ctx, [A, mid, B], ARM);
    }
    ctx.fillStyle = tone(a, far ? T.G.sh : T.G.base);
    ctx.fill('nonzero');
    if (far) return;
    ctx.save();
    ctx.clip('nonzero');
    bloom(ctx, a, plus(B, [-sc(0.3), -sc(0.7)]), sc(2.2), T.G.lt, 0.9);
    ctx.restore();
  }

  function drawCap(ctx, a, mode) {
    const sk = a.bk;
    const { CAP, GOLD } = T;
    const shape = ribbon(sk.cap, [20, 15.5, 10, 6.4, 3.6].map((v) => v * FK), 0.06, 7);
    pathOf(ctx, shape);
    if (mode === 'line') return ink(ctx);
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = CAP.deep;
    ctx.lineJoin = 'round';
    ctx.stroke();
    const [p0, p1] = [sk.cap[1], sk.cap[4]];
    const g = ctx.createLinearGradient(p0[0] + sc(3), p0[1] - sc(3), p1[0], p1[1]);
    g.addColorStop(0, tone(a, CAP.lt));
    g.addColorStop(0.55, tone(a, CAP.base));
    g.addColorStop(1, tone(a, CAP.sh));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    bloom(ctx, a, plus(sk.cap[1], [-sc(0.6), -sc(2.6)]), sc(4.4), CAP.hi, 0.8);
    // (the fold where it turns over)
    bloom(ctx, a, plus(sk.cap[2], [sc(1), sc(2.6)]), sc(3.4), CAP.deep, 0.55);
    // little gold stars
    for (const [i, u, off, r, q] of [[0, 0.75, 1.9, 1.15, 0.2], [0, 0.95, -1.8, 0.9, 0.5], [1, 0.72, -0.1, 1.15, 0.1], [2, 0.72, 0, 0.8, 0.7]]) {
      const A = sk.cap[i];
      const B = sk.cap[i + 1];
      const d = Math.atan2(B[1] - A[1], B[0] - A[0]);
      const c = plus(mixP(A, B, u), turn([0, sc(off)], d));
      ctx.beginPath();
      const pts = [...Array(10)].map((_, j) => polar(c, d + q + (j * Math.PI) / 5, sc(r) * (j % 2 ? 0.5 : 1)));
      addLoop(ctx, loopCurve(pts, 2));
      ctx.fillStyle = tone(a, GOLD.lt);
      ctx.fill();
    }
    ctx.restore();
  }
  const inHead = (ctx, a, fn) => {
    ctx.save();
    ctx.translate(...a.bk.hc);
    ctx.rotate(a.bk.ha);
    fn();
    ctx.restore();
  };
  // Turning round: it bunches up, its nose still in its book, swings over, and stretches out the new way: the way it's
  // drawn lags the way it faces until it's bunched (`bgShown`, drawn mirrored back meanwhile), then its back lets go.
  const PRE = 0.17;
  const POST = 0.4;
  function turning(st, a, m, dt) {
    if (st.bgShown === undefined || m.hp <= 0) {
      st.bgShown = a.flip;
      st.bgTt = null;
    }
    if (st.bgTt == null && a.flip !== st.bgShown) st.bgTt = 0;
    if (st.bgTt == null) return 0;
    if (dt > 0) st.bgTt += dt;
    if (st.bgTt >= PRE) {
      if (st.bgShown !== a.flip && st.bgTt < PRE + POST * 0.5) st.bgShown = a.flip;
      else if (st.bgShown !== a.flip) st.bgTt = 0;
    }
    const k = st.bgTt < PRE ? ease(st.bgTt / PRE) : 1 - ease((st.bgTt - PRE) / POST);
    if (st.bgTt >= PRE + POST) st.bgTt = null;
    return k;
  }
  const mirrored = (a) => a.mo.rig?.bgShown !== undefined && a.mo.rig.bgShown !== a.flip;
  const parts = liveParts([
    ['nubF', (ctx, a, mode) => drawNubs(ctx, a, mode, true)],
    ['nubN', (ctx, a, mode) => drawNubs(ctx, a, mode, false)],
    ['armF', (ctx, a, mode) => arm(ctx, a, mode, true)],
    ['segs', (ctx, a, mode) => {
      for (let k = 0; k <= FOOT; k++) seg(ctx, a, mode, k);
    }],
    ['quilt', drawQuilt],
    ['chest', (ctx, a, mode) => seg(ctx, a, mode, n - 1)],
    ['head', (ctx, a, mode) => {
      inHead(ctx, a, () => drawFace(ctx, mode, flashOf(a), a.bgFace ?? 'calm'));
      if (mode === 'fill') crease(ctx, a, a.bk.pts[n - 1], RAD[n - 1], a.bk.hc, sc(7.9));
    }],
    ['antF', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.far, true)],
    ['cap', drawCap],
    ['antN', (ctx, a, mode) => drawFeeler(ctx, a, mode, a.bk.ant.near, false)],
    ['brim', (ctx, a, mode) => inHead(ctx, a, () => {
      drawBrim(ctx, mode, flashOf(a));
    })],
    ['pom', (ctx, a, mode) => {
      const p = a.bk.cap[4];
      drawPom(ctx, mode, flashOf(a), p[0], p[1], a.bk.ca[2]);
    }],
    ['glasses', (ctx, a, mode) => inHead(ctx, a, () => drawGlasses(ctx, mode, flashOf(a), a.bgSlip ?? 0))],
    ['book', (ctx, a, mode) => {
      ctx.save();
      ctx.translate(...a.bk.bk);
      ctx.rotate(a.bk.bt);
      drawBook(ctx, mode, flashOf(a), a.bgPage ?? -1, a.bk.bo);
      ctx.restore();
    }],
    ['armN', (ctx, a, mode) => arm(ctx, a, mode, false)],
  ]);
  const Wd = Math.ceil(sc(120));
  const Ht = Math.ceil(H * 2.3);
  const rig = makeRig({
    w: Wd,
    h: Ht,
    soft: true,
    stride: STEP,
    recover: 1.4,
    springs: springsOf(),
    fast: CH.filter((c) => !LOOSE.includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bgActive),
    kick: { rear: 3, head: 50 },
    turnKick: {},
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const uid = m.uid ?? 0;
      const t = a.t + (uid % 7) * 1.1;
      const dt = a.dt ?? 0;
      const v = travelOf(st, m, a);
      a.gait = { run: 0, cadence: v / STEP, k: 1 };
      st.bgU = ((st.bgU ?? 0) + (v / STEP) * dt) % 1;
      a.bgTw = [hold(t % 5.6, 1.4, 1.48, 1.56, 1.9), hold((t + 2.4) % 7.1, 2.6, 2.68, 2.76, 3.1)];
      // Reading: its eyes hop along the line and back, its nose following a little; every so often it turns the page,
      // and whatever's on the next one is very good.
      const PER = 6.4;
      const c = t % PER;
      a.bgPage = c > 4.3 && c < 4.85 ? ease((c - 4.3) / 0.55) : -1;
      const line = (c % 2.1) / 2.1;
      const wow = c > 4.95 && c < 6.1;
      a.bgLook = wow ? 0 : (line - 0.45) * 5;
      const turnUp = hold(c, 4.05, 4.3, 4.8, 5.2);
      const idle = { ...ZERO, head: 7 - (wow ? 9 : 0) + turnUp * 3, ant: wow ? 1.1 : 0.1, book: turnUp * sc(1.2) + (wow ? sc(0.8) : 0), rear: wow ? 0.14 : -turnUp * 0.03 };
      const walk = { ...idle, head: 6, ant: 0.15 };
      const base = {};
      for (const k of CH) base[k] = mixN(idle[k], walk[k], a.walkW ?? 0);
      base.x /= H;
      base.hop /= H;
      const [mv, mt] = pickMove(P.moves, m, a, st);
      const out = mv ? sampleMove(mv, mt, { ...base, spin: 0 }) : { ...base, spin: 0 };
      const now = a.now ?? a.t;
      const sleep = m.pose === 'sleep' || napping(m, a);
      // The habits: one at a time, a little reading between, only while it truly stands about, and only one its rest is
      // long enough for.
      const free = !mv && m.hp > 0 && !m.pose && !sleep && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && (a.walkW ?? 0) < 0.08;
      st.bgCalm = mixN(st.bgCalm ?? 0, free ? 1 : 0, Math.min(1, dt * (free ? 8 : 14)));
      let I = st.bgIdle ?? null;
      if (I && Math.abs(now - (st.bgNow ?? now)) > 1) I = null;
      st.bgNow = now;
      if (I?.name && now - I.t0 > moveLen(IDLES[I.name])) I = { name: null, until: now + 1.6 };
      if (I && !free && st.bgCalm < 0.02) I = null;
      if (I && !I.name && now >= I.until && free) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.bgOrd ??= uid % IDLE_ORDER.length;
        const i = IDLE_ORDER.findIndex((_, o) => moveLen(IDLES[IDLE_ORDER[(st.bgOrd + o) % IDLE_ORDER.length]]) + 0.15 <= left);
        if (i >= 0) {
          I = { name: IDLE_ORDER[(st.bgOrd + i) % IDLE_ORDER.length], t0: now };
          st.bgOrd += i + 1;
        } else I = { name: null, until: now + 0.4 };
      }
      if (!I && free) I = { name: null, until: now + 1.2 };
      st.bgIdle = I;
      const D = I?.name && !mv ? IDLES[I.name] : null;
      const dtm = D ? now - I.t0 : 0;
      if (D) {
        const act = sampleMove({ ...D, anticT: 0 }, dtm, { ...base, spin: 0 });
        for (const k of Object.keys(out)) out[k] = mixN(out[k], act[k], st.bgCalm);
      }
      if (sleep) Object.assign(out, { head: 22 + Math.sin(t * 1.3) * 2, ant: -1, rear: -0.12, book: -sc(1.6), btilt: 12, slip: 1.6 });
      if (m.cine?.mood === 'sad') Object.assign(out, { ant: -0.9, head: 14, rear: 0 });
      if (m.hp <= 0) Object.assign(out, { rear: -0.34, head: 24, ant: -1, arch: 0.1, book: -sc(3), btilt: 26, slip: 3.1 });
      const tk = turning(st, a, m, dt);
      a.bgBack = mirrored(a);
      if (tk > 0 && m.hp > 0) {
        out.arch = Math.max(out.arch, tk * 0.95);
        out.rear += tk * 0.22;
        out.head += tk * 8;
        out.reach -= tk * sc(5);
        out.ant -= tk * 0.6;
      }
      st.bgActive = Boolean(mv);
      a.bgMove = mv ? { mv, t: mt } : null;
      a.bgSpin = out.spin ?? 0;
      // (the pages: turned one at a time reading, riffling as it winds up; none while a habit plays)
      if (mv?.pages && mt > mv.pages[0] && mt < mv.pages[1]) a.bgPage = frac(((mt - mv.pages[0]) / 0.125) * 1);
      else if (mv || D || sleep || m.hp <= 0) a.bgPage = -1;
      a.bgZz = sleep || Boolean(D?.zz && dtm > D.zz[0] && dtm < D.zz[1]);
      if (mv || D) a.bgLook = 0;
      // Its face now; a blink every few seconds; to or from a shut eye by way of its lids half down.
      let want = m.hp <= 0 ? 'ouch' : mv ? faceAt(mv, mt) ?? 'set' : D && st.bgCalm > 0.5 ? faceAt(D, dtm) : sleep ? 'blink' : m.cine ? 'calm' : wow ? 'wow' : ['read0', 'read1', 'read2'][Math.min(2, Math.floor(line * 3))];
      if (!mv && !D && !wow && m.hp > 0 && !sleep && t % 4.1 < 0.1) want = 'blink';
      const V = (st.bgFace ??= { name: want, via: 0 });
      if (want !== V.name) {
        if (SHUT.includes(want) !== SHUT.includes(V.name) && want !== 'ouch') V.via = a.t + 0.06;
        V.name = want;
      }
      a.bgFace = a.t < V.via && V.via - a.t < 1 ? 'half' : want;
      const res = {};
      for (const k of CH) res[k] = out[k] ?? 0;
      res.x = (out.x ?? 0) * H;
      res.hop = (out.hop ?? 0) * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a, m);
      a.bgSlip = S.slip ?? 0;
      a.bgHand = S.hand ?? 0;
    },
    parts,
    fx: (ctx, m, a) => {
      if (a.bgBack) ctx.scale(-1, 1);
      pageLight(ctx, m, a);
      drawFx(ctx, a, H, sc);
    },
  });
  // The lit page: a warm glow over the top of the book, and now and then a letter coming loose and floating off.
  function pageLight(ctx, m, a) {
    const sk = a.bk;
    if (!sk || m.hp <= 0) return;
    const [x, y] = sk.spots.page;
    const k = 0.26 + 0.04 * Math.sin(a.t * 2.1);
    const g = ctx.createRadialGradient(x - sc(1), y, 0, x - sc(1), y, sc(9));
    g.addColorStop(0, `rgba(255,236,160,${k})`);
    g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(x - sc(10), y - sc(9), sc(18), sc(18));
    ctx.restore();
    const T0 = a.t + (m.uid ?? 0) * 0.7;
    for (let i = 0; i < 1; i++) {
      const c = T0 / 2.7;
      const u = frac(c);
      const id = Math.floor(c);
      const e = 1 - (1 - u) ** 1.6;
      ctx.save();
      ctx.translate(x + sc(3 + e * 4) + Math.sin(u * 7) * sc(1.4), y - sc(1 + e * 14));
      ctx.scale(a.mo.rig.bgShown ? -1 : 1, 1);
      drawLetter(ctx, a.bgZz ? 0 : id, 0, 0, sc(0.46 + 0.16 * Math.min(1, u * 4)), Math.sin(u * 5 + id) * 0.4, Math.min(1, u * 6) * (1 - ease((u - 0.66) / 0.34)));
      ctx.restore();
    }
  }
  const still = () => ({
    w: Wd,
    h: Ht,
    res: 3,
    shapes: P.at.map(([, , r], k) => E(Wd / 2 + REST[k][0], Ht + REST[k][1], sc(r), sc(r), T.G.base)),
  });
  return { rig, still, stride: STEP, speed: P.speed, H, w: Math.round(sc(32)), h: Math.round(H), moves: P.moves };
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
  // (the book shut with a clap: letters squeezed out of it every way)
  for (const p0 of mv.puff ?? []) {
    const k = within(t, p0, 0.55);
    if (k < 0) continue;
    const [x, y] = sk.spots.page;
    const e = 1 - (1 - k) ** 2.4;
    for (let i = 0; i < 5; i++) {
      const q = -1.95 + i * 0.5;
      ctx.save();
      ctx.translate(x + Math.cos(q) * sc(6 + 11 * e), y + sc(2) + Math.sin(q) * sc(5 + 11 * e) + k * k * sc(6));
      ctx.scale(a.mo.rig.bgShown ? -1 : 1, 1);
      drawLetter(ctx, i * 3 + 1, 0, 0, sc(0.4 + 0.3 * e), (i - 2) * 0.5 * e, 1 - ease((k - 0.55) / 0.45));
      ctx.restore();
    }
  }
  // (a letter off and away: a ring of warm light at the page)
  for (const p0 of mv.pop ?? []) {
    const k = within(t, p0, 0.26);
    if (k < 0) continue;
    const [x, y] = sk.spots.page;
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = sc(1.6) * (1 - k * 0.7);
    ctx.beginPath();
    ctx.arc(x + sc(2), y, sc(3 + 8 * (1 - (1 - k) ** 3)), 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const [d0, where] of mv.dust ?? []) {
    const k = within(t, d0, 0.42);
    if (k < 0) continue;
    const gx = (sk.spots[where] ?? sk.spots.feet)[0];
    const e = 1 - (1 - k) ** 2;
    for (let i = 0; i < 4; i++) {
      const dir = i < 2 ? -1 : 1;
      softPuff(ctx, gx + dir * sc(2.4 + (i % 2) * 3.2) * (0.4 + e), (where === 'book' ? sk.spots.page[1] : 0) - sc(1 + (i % 2)) - e * sc(2.6), sc(1.4 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - k) * 0.85);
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
  ctx.restore();
}

export const BUG_ARTS = {};
export const BUG_DEFS = {};
const BUILD = { caterpillar: caterpillarRig };
for (const kind of BUG_KINDS) {
  const r = BUILD[kind]();
  BUG_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  BUG_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves, ...(r.fly ? { fly: true } : {}) };
}
