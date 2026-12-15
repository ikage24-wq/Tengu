// The Mushroom Jelly's own body (2026-12-15): a copy of the tentacle base's jellyfish (render/mobs/blanktentacle.js),
// redesigned here: a painted mushroom cap for a bell (./head.js), gills under its brim, four lace legs, six threads each
// with a golden spore light at the tip. One smooth shape, outlined only on its outer edge (every part's line first, then
// every part's fill). It floats: the cap pulses (a quick squeeze that lifts it, a slow relax), everything under it trails,
// each thread a chain of damped springs. Who it is: a dreamy drifter. It swims slowly, rests long, and every habit is soft;
// only its sneeze is sudden, which is the joke.
// Moves (JELLY_MOVES): sneeze, lightToss, capPop (each throws its baby mushroom, ./shot.js), capBonk (up close).
// Habits (IDLES): boop, hum, yawn, doze.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { E } from '../mobs/kit.js';
import { drawCap } from './head.js';
import { babyMushroom, spore } from './shot.js';
import { sprite } from '../pixel.js';

const D2R = Math.PI / 180;
const C = { lt: '#f2eefa', base: '#e2dcee', sh: '#c8c0dc', deep: '#aea4c6', guide: '#cfc6e2', nose: '#8f84ab', mouth: '#7d7299' };
// (the outline: a soft deeper lilac, never near-black)
const INK = '#694a80'; // (its own plum ink, as ./head.js)
// (its lace: the ruffled legs, cream at the root, rose toward the hem; its gills; its threads and their spore lights)
const LACE = { lt: '#fffaf2', base: '#ffe6dc', sh: '#f5bccd', deep: '#d795c6', far: '#f0c3d6', farSh: '#cf92c8' };
const GILL = { base: '#ffdcc0', sh: '#e79ac0', line: '#c9729f' };
const THREAD = { near: '#d9a0e4', far: '#b184d2' };
const GOLD = { core: '#fffbe0', base: '#ffdf7a', halo: '#ffcf5a' };
const ease = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const easeOut = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const mix = (a, b, u) => a + (b - a) * u;
const turn = ([x, y], r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
const less = (p, q) => [p[0] - q[0], p[1] - q[1]];
const times = (p, k) => [p[0] * k, p[1] * k];
const mixP = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const unit = (an) => [Math.cos(an), Math.sin(an)];
const wrapPi = (v) => Math.atan2(Math.sin(v), Math.cos(v));
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rand = (n, seed) => {
  const q = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return q - Math.floor(q);
};

// ---------- Curves ----------
// (one point of a smooth curve through p1..p2, p0 and p3 steering it)
function spline(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3);
  return [f(0), f(1)];
}
// A closed smooth loop through points, `per` points to each span.
function loopCurve(pts, per) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) out.push(spline(pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n], j / per));
  return out;
}
// An open smooth line through points (its ends carried straight on).
function lineCurve(pts, per) {
  const n = pts.length;
  if (n < 2) return pts.slice();
  const P = [less(times(pts[0], 2), pts[1]), ...pts, less(times(pts[n - 1], 2), pts[n - 2])];
  const out = [];
  for (let i = 1; i < n; i++) for (let j = 0; j < per; j++) out.push(spline(P[i - 1], P[i], P[i + 1], P[i + 2], j / per));
  out.push(pts[n - 1]);
  return out;
}
function bezPts(p0, p1, p2, p3, n) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
  }
  return out;
}

// ---------- Chains ----------
// n + 1 joints a segment apart, laid along a guide line by its length (carried straight on past
// its end): the arm keeps its length whatever shape the guide takes.
function layAlong(guide, n, seg) {
  const out = [guide[0]];
  let at = guide[0];
  let i = 1;
  let left = seg;
  while (out.length <= n) {
    if (i >= guide.length) {
      const a = guide[guide.length - 2] ?? guide[0];
      const b = guide[guide.length - 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      at = plus(at, times(less(b, a), left / l));
      out.push(at);
      left = seg;
      continue;
    }
    const q = guide[i];
    const d = Math.hypot(q[0] - at[0], q[1] - at[1]);
    if (d >= left && d > 0) {
      at = mixP(at, q, left / d);
      out.push(at);
      left = seg;
    } else {
      left -= d;
      at = q;
      i++;
    }
  }
  return out;
}
// Each segment's angle (kept continuous: a curl can turn more than once).
function anglesOf(J) {
  const out = [];
  for (let i = 0; i < J.length - 1; i++) {
    let an = Math.atan2(J[i + 1][1] - J[i][1], J[i + 1][0] - J[i][0]);
    if (i) an = out[i - 1] + wrapPi(an - out[i - 1]);
    out.push(an);
  }
  return out;
}
function jointsOf(root, angs, seg) {
  const J = [root];
  for (const an of angs) J.push(plus(J[J.length - 1], [Math.cos(an) * seg, Math.sin(an) * seg]));
  return J;
}
// A list of angles turned whole turns so its root is near `ref`.
const alignTo = (list, ref) => {
  const k = Math.round((ref - list[0]) / TAU);
  return k ? list.map((v) => v + k * TAU) : list;
};
// Several shapes for one arm blended by weight, angle by angle (so the arm keeps its length).
function blendShapes(entries) {
  let tot = 0;
  let ref = null;
  const out = [];
  for (const [L, w] of entries) {
    if (!(w > 1e-4)) continue;
    const A = ref === null ? L : alignTo(L, ref);
    if (ref === null) ref = L[0];
    for (let i = 0; i < A.length; i++) out[i] = (out[i] ?? 0) + A[i] * w;
    tot += w;
  }
  return out.map((v) => v / tot);
}
// The springs along an arm: segment 0 follows its goal, every other one the segment before it plus
// its own bend, softer toward the tip, so a turn runs down the arm as a wave; the body's speeding up
// and slowing down pushes each one. `pin` holds segments exactly on their goal (an arm on the floor).
function chainOf(mem, goal, dt, o) {
  const n = goal.length;
  if (mem.length !== n || !(dt > 0) || !Number.isFinite(mem[0].x)) {
    mem.length = 0;
    for (const g of goal) mem.push({ x: g, v: 0 });
    return goal.slice();
  }
  const k0 = Math.round((goal[0] - mem[0].x) / TAU);
  if (k0) for (const s of mem) s.x += k0 * TAU;
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  const [ax, ay] = o.push ?? [0, 0];
  const mx = o.max ?? 1.4;
  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < n; i++) {
      const f = n > 1 ? i / (n - 1) : 0;
      // (each follows the one before it, held partly to its own goal so a long arm still arrives)
      const tgt = i ? mix(mem[i - 1].x + (goal[i] - goal[i - 1]), goal[i], o.anchor ?? 0.3) : goal[0];
      const sp = mem[i];
      const kk = mix(o.k[0], o.k[1], f);
      const cc = mix(o.c[0], o.c[1], f);
      const push = (o.gain ?? 0) * (Math.sin(sp.x) * ax - Math.cos(sp.x) * ay) * (0.5 + f);
      sp.v += ((tgt - sp.x) * kk - sp.v * cc + push) * h;
      sp.x += sp.v * h;
      const pin = o.pin ? o.pin[i] : 0;
      if (pin > 0) {
        sp.x = mix(sp.x, goal[i], pin);
        sp.v *= 1 - pin;
      }
      const dev = sp.x - tgt;
      if (Math.abs(dev) > mx) {
        sp.x = tgt + Math.sign(dev) * mx;
        sp.v *= 0.5;
      }
    }
  }
  return mem.map((s) => s.x);
}
// Nothing goes through the floor.
const onFloor = (J, W, floor = 0) => {
  for (let i = 0; i < J.length; i++) if (J[i][1] > floor - W[i] / 2) J[i] = [J[i][0], floor - W[i] / 2];
  return J;
};
// How a point of the body moves in the world (smoothed), in the rig's own (maybe mirrored) frame.
function motionAt(st, key, p, m, a) {
  const s = (st[key] ??= {});
  const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
  const sx = a.flip ? -1 : 1;
  const wx = sx * p[0] + (m.x ?? 0);
  const wy = p[1] + (m.y ?? 0);
  if (dt > 0 && s.wx !== undefined && s.flip === a.flip && Math.hypot(wx - s.wx, wy - s.wy) < 30) {
    const f = Math.min(1, dt * 16);
    const vx = mix(s.vx, (wx - s.wx) / dt, f);
    const vy = mix(s.vy, (wy - s.wy) / dt, f);
    s.ax = mix(s.ax, clamp((vx - s.vx) / dt, -1500, 1500), f);
    s.ay = mix(s.ay, clamp((vy - s.vy) / dt, -1500, 1500), f);
    s.vx = vx;
    s.vy = vy;
  } else if (dt > 0 || s.wx === undefined) Object.assign(s, { vx: 0, vy: 0, ax: 0, ay: 0 });
  Object.assign(s, { wx, wy, flip: a.flip });
  return { vx: s.vx * sx, vy: s.vy, ax: s.ax * sx, ay: s.ay };
}

// ---------- Drawing ----------
const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
const tone = (a, hex, al = 1) => {
  const k = flashOf(a);
  if (k <= 0 && al >= 1) return hex;
  const [r, g, b] = rgbOf(hex);
  const f = (v) => Math.round(v + (255 - v) * k);
  return `rgba(${f(r)},${f(g)},${f(b)},${al})`;
};
const glowAt = (ctx, a, c, r, hex, al) => {
  const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
  gr.addColorStop(0, tone(a, hex, al));
  gr.addColorStop(1, tone(a, hex, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
};
const edge = (ctx) => {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
};
const polyPath = (ctx, pts) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
// A soft strand: a disc at every point, joined side to side (one shape, round at the tip).
function strandInto(ctx, pts, ws) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const r = Math.max(0.12, ws[i] / 2);
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
    if (!i) continue;
    const [x0, y0] = pts[i - 1];
    const r0 = Math.max(0.12, ws[i - 1] / 2);
    const l = Math.hypot(x - x0, y - y0) || 1;
    const nx = -(y - y0) / l;
    const ny = (x - x0) / l;
    ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
    ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
    ctx.lineTo(x - nx * r, y - ny * r);
    ctx.lineTo(x + nx * r, y + ny * r);
    ctx.closePath();
  }
}
// The joints smoothed into a dense line, each point's width eased between its joints'.
function strandPts(J, W, per = 3, wob = null) {
  const pts = lineCurve(J, per);
  const ws = pts.map((_, i) => {
    const f = i / per;
    const j = Math.min(W.length - 2, Math.floor(f));
    const w = mix(W[j], W[j + 1], f - j);
    return wob ? w * wob(f / (W.length - 1)) : w;
  });
  return [pts, ws];
}
// An arm: outlined, then filled, with a soft shade along its underside and a soft light along its top.
// (its edge: one clean line round it, out along one side, round the tip, back along the other)
function strandEdge(pts, ws) {
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const q0 = pts[Math.max(0, i - 1)];
    const q1 = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
    const nx = -(q1[1] - q0[1]) / l;
    const ny = (q1[0] - q0[0]) / l;
    const h = ws[i] / 2;
    L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
    R.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
  }
  const e = pts.length - 1;
  const an = Math.atan2(pts[e][1] - pts[e - 1][1], pts[e][0] - pts[e - 1][0]);
  const cap = [];
  for (let k = 1; k < 6; k++) {
    const q = an + Math.PI / 2 - (k * Math.PI) / 6;
    cap.push([pts[e][0] + Math.cos(q) * ws[e] / 2, pts[e][1] + Math.sin(q) * ws[e] / 2]);
  }
  return [...L, ...cap, ...R.reverse()];
}
// An arm: outlined, then filled, with a soft shade along its side away from the light and a soft
// rim just inside its edge where it lies over another arm, so the two still read apart.
function drawStrand(ctx, a, mode, pts, ws, look, beneath = null) {
  ctx.beginPath();
  strandInto(ctx, pts, ws);
  if (mode === 'line') return edge(ctx);
  ctx.fillStyle = tone(a, look.fill);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  strandInto(ctx, pts, ws);
  ctx.clip();
  // (each point's side away from the light, up and to the left)
  const away = pts.map((p, i) => {
    const q0 = pts[Math.max(0, i - 1)];
    const q1 = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
    let nx = -(q1[1] - q0[1]) / l;
    let ny = (q1[0] - q0[0]) / l;
    if (nx * 0.45 + ny * 0.9 < 0) [nx, ny] = [-nx, -ny];
    return [nx, ny];
  });
  // (the shade eased in from the root, so where it grows out of the body there's no band)
  if (look.shade) {
    ctx.beginPath();
    strandInto(ctx, pts.map(([x, y], i) => [x + away[i][0] * ws[i] * 0.36, y + away[i][1] * ws[i] * 0.36]), ws.map((v, i) => v * 0.5 * ease(i / (pts.length * 0.3))));
    ctx.fillStyle = tone(a, look.shade, look.shadeA ?? 0.6);
    ctx.fill();
  }
  // (only where it lies over something drawn before it)
  if (look.rim && beneath?.length) {
    ctx.beginPath();
    for (const [p2, w2] of beneath) strandInto(ctx, p2, w2);
    ctx.clip();
    polyPath(ctx, strandEdge(pts, ws));
    ctx.strokeStyle = tone(a, look.rim);
    ctx.lineWidth = 0.9;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}
const BLANK = () => sprite('rig|tentblank', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
// A soft guide line (where the eyes go, the middle of the face): faint, never a feature.
const guide = (ctx, a, p0, c, p1, w = 0.45) => {
  ctx.beginPath();
  ctx.moveTo(...p0);
  ctx.quadraticCurveTo(...c, ...p1);
  ctx.strokeStyle = tone(a, C.guide);
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
};
// A wandering glance: held, then turning to the next, every few seconds.
const glance = (t, seed) => {
  const blk = Math.floor(t / 5);
  const k = ease(((t / 5) % 1) / 0.18);
  return mix(rand(blk - 1, seed), rand(blk, seed), k) * 2 - 1;
};
// Round an arm into a coil about a point: out from the root to its near side, then round it
// (over the top clockwise, or under it the other way), tightening.
function coilGuide(R, a0, Pc, r, over) {
  const E0 = [Pc[0], Pc[1] + (over ? -r : r)];
  const d = Math.max(1, Math.hypot(E0[0] - R[0], E0[1] - R[1]));
  const pts = bezPts(R, plus(R, times(unit(a0), d * 0.45)), [E0[0] - d * 0.4, E0[1]], E0, 10);
  const a1 = over ? -Math.PI / 2 : Math.PI / 2;
  const sg = over ? 1 : -1;
  for (let k = 1; k <= 26; k++) {
    const f = k / 26;
    const an = a1 + sg * f * 1.7 * TAU;
    const rr = r * (1 - 0.32 * f);
    pts.push([Pc[0] + Math.cos(an) * rr, Pc[1] + Math.sin(an) * rr]);
  }
  return pts;
}

// ---------- The critters ----------
const JELLYFISH = {
  name: 'Jellyfish',
  speed: 14,
  // the rim's height (floating), how far it sinks settling; the bell's half width and height
  rim: 26.5,
  sink: 8.5,
  bell: { w: 15, h: 17.4 },
  fringe: 8,
  // the four oral arms: [x under the bell, spread (deg), far?]
  oral: { L: 15.5, n: 8, w0: 4.6, w1: 3.1, at: [[-7, 15, true], [6.4, -15, true], [-3.2, 6, false], [2.8, -7, false]] },
  // the six fine tentacles: [place along the rim (-1..1), spread (deg), far?]
  fine: { L: 18, n: 10, w0: 1, w1: 0.45, at: [[-0.86, 12, true], [-0.48, 6, false], [-0.14, 2, true], [0.2, -3, false], [0.54, -7, true], [0.88, -12, false]] },
  // the swim: pulses a second floating, px swum per pulse
  hz: 0.55,
  cycle: 20,
  moves: ['sneeze', 'lightToss', 'capPop', 'capBonk'],
};
export const TENTACLE_PRESETS = { jellyfish: JELLYFISH };
export const TENTACLE_KINDS = ['jellyfish'];

// ---------- The moves (keys: [seconds, pose, ease into it]; x, hop in body heights, angles in degrees) ----------
// Channels: pitch (+ leans forward), tilt (octopus: the mantle's own lean; starfish: its lean),
// pump (+ the mantle or bell squeezes, - fills), crouch, raise (up tall, arms up), stream (arms
// trailing in a bundle), splay (arms flung out), slap + whip (an arm cocked at whip 0, struck through
// at 1), grab + squeeze (coiled round a point in front), zap (jellyfish tentacles flicked forward),
// roll (starfish turns, a fifth of a turn is the same star), free (starfish arms loose and straight),
// flat (settled), curl, sleep.
const JELLY_MOVES = {
  // Its own (2026-12-15). The wind-up is its 0.6 s before the blow (times below 0): the shot leaves at 0 (world/dungeon.js
  // swing), from about its mouth.
  // sneeze: a spore tickles it, "ah... ah...", and CHOO: a baby mushroom flies out and it shoots backward.
  sneeze: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.44, { pitch: -13, pump: -0.28, lift: 1.5 }, 'io'],
      [-0.34, { pitch: -7, pump: -0.1, lift: 1 }, 'io'],
      [-0.12, { pitch: -27, pump: -0.6, lift: 4, splay: 0.35 }, 'io'],
      [-0.05, { pitch: -28, pump: -0.6, lift: 4, splay: 0.35 }],
      [0.03, { pitch: 24, pump: 1.1, x: 0.05, stream: 0.4 }, 'out'],
      [0.2, { pitch: 4, pump: 0.2, x: -0.26, hop: 0.05, splay: 0.6 }, 'out'],
      [0.5, { pitch: -7, pump: -0.25, x: -0.24, hop: 0.03, splay: 0.2 }, 'io'],
      [0.85, { pitch: 4, x: -0.12 }, 'io'],
      [1.2, {}, 'io'],
    ],
    face: (t) => (t < -0.45 ? 'tickle' : t < -0.33 ? 'ahh' : t < -0.26 ? 'tickle' : t < -0.02 ? 'ahh' : t < 0.28 ? 'choo' : t < 0.62 ? 'up' : t < 0.72 ? 'blink' : 'shy'),
  },
  // lightToss: its threads swing back, then flick the lights off their tips at you; new ones light one by one.
  lightToss: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.2, { pitch: -19, zap: -1, pump: -0.4, x: -0.06, lift: 1 }, 'io'],
      [-0.1, { pitch: -20, zap: -1, pump: -0.45, x: -0.07, lift: 1 }],
      [0.02, { pitch: 20, zap: 1, pump: 1, x: 0.1 }, 'out'],
      [0.2, { pitch: 14, zap: 0.9, pump: 0.4, x: 0.09 }],
      [0.55, { pitch: -4, zap: 0.1, x: 0.02, pump: -0.2 }, 'io'],
      [1, {}, 'io'],
    ],
    face: (t) => (t < -0.1 ? 'set' : t < 0.3 ? 'blow' : t < 0.95 ? 'down' : 'happy'),
  },
  // capPop: sinks and holds its breath, cheeks full, then pops: spores fall out all round its brim, one hops at you.
  capPop: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.2, { flat: 0.62, pump: -0.6, splay: 0.3, pitch: 5 }, 'io'],
      [-0.06, { flat: 0.7, pump: -0.6, splay: 0.35, pitch: 6 }],
      [0.04, { pump: 1.15, hop: 0.12, stream: 0.7, pitch: -6 }, 'out'],
      [0.26, { pump: 0.1, hop: 0.24, splay: 0.6, pitch: -4 }, 'out'],
      [0.62, { pump: -0.35, hop: 0.1, splay: 0.35, pitch: 3 }, 'io'],
      [1.1, {}, 'io'],
    ],
    face: (t) => (t < -0.45 ? 'set' : t < 0 ? 'puff' : t < 0.3 ? 'up' : 'happy'),
  },
  // capBonk (you're close): leans right back, then bops you with its squashy cap, which boings.
  capBonk: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.2, { pitch: -32, x: -0.14, pump: 0.3, lift: 2 }, 'io'],
      [-0.1, { pitch: -34, x: -0.15, pump: 0.3, lift: 2 }],
      [0.02, { pitch: 50, x: 0.3, pump: 0.7, stream: 0.6, hop: 0.02 }, 'out'],
      [0.1, { pitch: 40, x: 0.24, pump: -0.6, stream: 0.2, hop: 0.02 }, 'out'],
      [0.22, { pitch: 14, x: 0.1, pump: 0.6, splay: 0.5, hop: 0.04 }, 'io'],
      [0.36, { pitch: -8, x: 0, pump: -0.35, splay: 0.2 }, 'io'],
      [0.52, { pitch: 5, pump: 0.18 }, 'io'],
      [0.8, {}, 'io'],
    ],
    face: (t) => (t < -0.06 ? 'set' : t < 0.2 ? 'ouch' : t < 0.5 ? 'up' : 'shy'),
  },
  jump: {
    anticT: 0.2,
    keys: [
      [0, { pump: -0.45, hop: -0.04 }],
      [0.12, { hop: 0.42, pump: 1, stream: 1 }, 'out'],
      [0.42, { hop: 0.52, pump: -0.35, splay: 0.45, stream: 0 }, 'out'],
      [0.85, { hop: 0.05, pump: 0 }, 'io'],
      [1.05, {}],
    ],
  },
  dash: {
    anticT: 0.12,
    keys: [
      [0, { pitch: -10, pump: -0.35 }],
      [0.06, { x: 0.16, pitch: 68, pump: 1, stream: 1 }, 'out'],
      [0.2, { x: 0.22, pitch: 68, pump: -0.25, stream: 1 }, 'io'],
      [0.27, { x: 0.33, pitch: 68, pump: 1, stream: 1 }, 'out'],
      [0.46, { x: 0.37, pitch: 36, pump: 0, stream: 0.4 }, 'io'],
      [0.78, {}],
    ],
    bubbles: [0.04, 0.5],
  },
  dodge: {
    anticT: 0.06,
    keys: [
      [0, { pitch: 8, pump: -0.3 }],
      [0.1, { x: -0.22, hop: 0.08, pitch: -40, pump: 1, stream: 1 }, 'out'],
      [0.36, { x: -0.26, pitch: -10, pump: 0, stream: 0.2 }, 'io'],
      [0.64, {}],
    ],
  },
  hurt: {
    anticT: 0,
    keys: [[0, {}], [0.05, { x: -0.05, pitch: -24, pump: 0.8, splay: 0.8 }, 'out'], [0.24, { x: -0.05, pitch: -14, pump: 0.3, splay: 0.4 }], [0.6, {}]],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.12, { x: -0.08, pitch: -100, pump: 0.7, splay: 0.6 }, 'out'],
      [0.5, { x: -0.1, pitch: -140, hop: -0.18, pump: -0.2, splay: 0.2 }, 'io'],
      [1.0, { x: -0.1, pitch: -140, hop: -0.18, pump: -0.15 }],
      [1.42, { x: -0.05, pitch: -16, hop: -0.06, pump: 0.6 }, 'io'],
      [1.75, {}],
    ],
  },
  // Pleased: the bell opens slowly, wide, the arms and tentacles fanning out, then it settles.
  bloom: {
    anticT: 0.15,
    keys: [
      [0, { pump: 0.4 }],
      [0.45, { pump: -0.5, splay: 0.8, lift: 2.4 }, 'io'],
      [0.9, { pump: -0.5, splay: 0.8, lift: 2.4 }],
      [1.35, {}, 'io'],
    ],
  },
};
export const TENTACLE_MOVES = { jellyfish: JELLY_MOVES };
const PLEASED = { jellyfish: 'bloom' };

const CH = ['x', 'hop', 'lift', 'pitch', 'tilt', 'look', 'pump', 'crouch', 'raise', 'stream', 'flat', 'curl', 'sleep', 'splay', 'slap', 'whip', 'grab', 'squeeze', 'roll', 'free', 'zap'];
const zero = () => Object.fromEntries(CH.map((c) => [c, 0]));
const EASES = { out: easeOut, in: (u) => clamp(u, 0, 1) ** 3, io: ease };
// Its little habits while it rests (nothing to do with a fight): a dreamy creature's, each slow, with a pause after.
//   boop  a spore drifts down past its face; it watches it, and boops it back up with its brim
//   hum   hums itself a tune: sways to it, and its lights play along, one after another
//   yawn  a huge stretch and yawn, everything fanned out, then a little shiver
//   doze  nods off and sinks... wakes with a start, and pretends it didn't
const IDLES = {
  boop: {
    keys: [[0, {}], [0.5, { pitch: -9, lift: 1 }, 'io'], [1.15, { pitch: 9, pump: -0.4, lift: -1.5 }, 'io'], [1.3, { pitch: -20, pump: 1, hop: 0.05 }, 'out'], [1.65, { pitch: -14, pump: -0.2, hop: 0.06, splay: 0.4 }, 'io'], [2.3, { pitch: -6, lift: 1 }, 'io'], [3, {}, 'io']],
    face: (u) => (u < 0.55 ? 'up' : u < 1.22 ? 'down' : u < 1.5 ? 'blow' : u < 2 ? 'up' : 'happy'),
  },
  hum: {
    keys: [[0, {}], [0.5, { pitch: 10, pump: 0.35 }, 'io'], [1.1, { pitch: -10, pump: -0.2, lift: 1 }, 'io'], [1.7, { pitch: 10, pump: 0.35 }, 'io'], [2.3, { pitch: -10, pump: -0.2, lift: 1 }, 'io'], [2.9, { pitch: 5, pump: 0.3 }, 'io'], [3.4, {}, 'io']],
    face: (u) => (u < 0.25 || u > 3.2 ? 'calm' : 'happy'),
  },
  yawn: {
    keys: [[0, {}], [0.7, { pitch: -14, pump: -0.6, splay: 0.8, lift: 3 }, 'io'], [1.35, { pitch: -17, pump: -0.6, splay: 1, lift: 3.6 }], [1.65, { pitch: 5, pump: 0.9, lift: -0.5 }, 'io'], [1.8, { pitch: -3, pump: 0.4 }, 'io'], [1.95, { pitch: 3, pump: 0.5 }, 'io'], [2.1, { pitch: -2, pump: 0.1 }, 'io'], [2.7, {}, 'io']],
    face: (u) => (u < 0.3 ? 'drowsy' : u < 1.45 ? 'yawn' : u < 2.05 ? 'sleep' : u < 2.4 ? 'drowsy' : 'calm'),
  },
  doze: {
    keys: [[0, {}], [0.9, { flat: 0.4, pitch: 9, pump: -0.15, sleep: 0.6 }, 'io'], [1.15, { flat: 0.34, pitch: 4, pump: -0.15, sleep: 0.6 }, 'io'], [2.1, { flat: 0.85, pitch: 19, pump: -0.2, sleep: 1 }, 'io'], [2.9, { flat: 0.9, pitch: 21, pump: -0.15, sleep: 1 }], [3.05, { flat: 0.1, pitch: -15, pump: 1, hop: 0.07, splay: 0.6 }, 'out'], [3.4, { pitch: -5, pump: -0.3, hop: 0.04, splay: 0.2 }, 'io'], [4.2, {}, 'io']],
    face: (u) => (u < 0.7 ? 'drowsy' : u < 1.1 ? 'sleep' : u < 1.4 ? 'drowsy' : u < 2.95 ? 'sleep' : u < 3.5 ? 'up' : u < 3.62 ? 'blink' : 'shy'),
  },
};
const IDLE_ORDER = ['boop', 'hum', 'yawn', 'doze'];
const moveLen = (mv) => mv.keys[mv.keys.length - 1][0];
// A move's pose at t (before 0: easing in from the base through its wind-up).
function posed(mv, t, antic, base) {
  if (t < 0 && mv.keys[0][0] >= 0) {
    const first = { ...base, ...mv.keys[0][1] };
    const o = {};
    for (const k of Object.keys(base)) o[k] = mix(base[k], first[k], ease(antic));
    return o;
  }
  let i = 0;
  while (i < mv.keys.length - 1 && t >= mv.keys[i + 1][0]) i++;
  const A0 = { ...base, ...mv.keys[i][1] };
  if (i >= mv.keys.length - 1) return A0;
  const [t1, k1, how] = mv.keys[i + 1];
  const B0 = { ...base, ...k1 };
  const u = (EASES[how] ?? ease)((t - mv.keys[i][0]) / Math.max(1e-6, t1 - mv.keys[i][0]));
  const o = {};
  for (const k of Object.keys(A0)) o[k] = mix(A0[k], B0[k], u);
  return o;
}

// ---------- The jellyfish ----------
// How bright its j-th thread light is (1 as ever): gathering then tossed off in lightToss, in turn when it hums, low asleep.
function lightAt(a, j) {
  const mv = a.tnMove;
  if (mv?.mv === JELLY_MOVES.lightToss) {
    if (mv.t < 0) return 1 + ease((mv.t + 0.55) / 0.45) * 0.9;
    return ease((mv.t - 0.42 - j * 0.09) / 0.22) * (1 + 0.6 * Math.max(0, 1 - Math.abs(mv.t - 0.68 - j * 0.09) / 0.18));
  }
  if (a.mjIdle?.name === 'hum') return 1 + a.mjIdle.k * 1.5 * Math.max(0, Math.cos(a.mjIdle.u * 5.2 - j * 1.05)) ** 6 - 0.25 * a.mjIdle.k;
  if (a.mjIdle?.name === 'doze') return 1 - 0.55 * a.mjIdle.k * ease((a.mjIdle.u - 0.8) / 1.2) * (1 - ease((a.mjIdle.u - 2.95) / 0.2));
  return 1;
}
function jellyRig(P) {
  const B0 = P.bell;
  const OA = P.oral;
  const FT = P.fine;
  const oSeg = OA.L / OA.n;
  const fSeg = FT.L / FT.n;
  const oW = Array.from({ length: OA.n + 1 }, (_, i) => mix(OA.w0, OA.w1, (i / OA.n) ** 0.8));
  const fW = Array.from({ length: FT.n + 1 }, (_, i) => mix(FT.w0, FT.w1, i / FT.n));
  const H = P.rim + B0.h + 1;
  // One pulse: the quick squeeze (the rim sweeping in and down), a slow relax a little past round,
  // back to rest; the lift it gives (up through the squeeze, drifting back down as it relaxes).
  const pulseAt = (ph) => (ph < 0.28 ? easeOut(ph / 0.28) : ph < 0.7 ? mix(1, -0.14, ease((ph - 0.28) / 0.42)) : mix(-0.14, 0, ease((ph - 0.7) / 0.3)));
  const riseAt = (ph) => (ph < 0.06 ? 0 : ph < 0.46 ? easeOut((ph - 0.06) / 0.4) : 1 - ease((ph - 0.46) / 0.54));
  const prof = (nn, a0, bend, tip) => Array.from({ length: nn }, (_, i) => {
    const f = i / (nn - 1);
    return a0 + bend * f + tip * f * f * f;
  });

  function skeleton(S, a, m) {
    const st = a.mo.rig;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const t = a.t + (m.uid % 7) * 1.1;
    const alive = m.hp > 0 ? 1 : 0;
    const flat = clamp(S.flat, 0, 1);
    const sleep = clamp(S.sleep, 0, 1);
    const curl = clamp(S.curl, 0, 1);
    const go = st.tnGo ?? 0;
    // The pulse: its own slow beat floating, quicker the farther it swims.
    const rate = (P.hz * (1 - 0.6 * Math.max(sleep, flat * 0.5)) + ((st.tnV ?? 0) / P.cycle) * go) * alive;
    st.jp = ((st.jp ?? ((m.uid ?? 0) * 0.37) % 1) + rate * dt) % 1;
    const ph = st.jp;
    st.jBusy = mix(st.jBusy ?? 0, st.tnActive ? 1 : 0, Math.min(1, dt * 6));
    const amp = (1 - 0.75 * st.jBusy) * (1 - 0.5 * flat) * alive;
    const p = clamp(S.pump + pulseAt(ph) * amp * 0.9, -0.6, 1.15);
    const rise = riseAt(ph);
    const bob = rise * 2.6 * amp * (1 + go * 0.4);
    const surge = (rise - 0.45) * 2 * go * amp;
    const B = [S.x + surge, -(P.rim - flat * P.sink + S.lift + S.hop + bob)];
    const beta = (S.pitch + go * 14) * D2R;
    const toW = (q) => plus(B, turn(q, beta));
    // The bell from its bones: the rim tips sweep in and down as it squeezes, the dome rising to
    // keep its volume; relaxed, wide and low.
    const wr = B0.w * (1 - 0.15 * p);
    const ws = B0.w * (1.01 - 0.07 * p);
    const hh = B0.h * (1 + 0.09 * p);
    const drop = 2.2 * Math.max(0, p) - 0.6 * Math.max(0, -p);
    const bell = [
      [wr, drop], [ws, -0.42 * hh], [0.62 * ws, -0.86 * hh], [0, -hh], [-0.62 * ws, -0.86 * hh], [-ws, -0.42 * hh], [-wr, drop],
      [-0.74 * wr, -0.03 * hh + drop * 0.5], [0, -0.1 * hh], [0.74 * wr, -0.03 * hh + drop * 0.5],
    ].map(toW);
    const outline = loopCurve(bell, 5);
    const mo = motionAt(st, 'tnB', B, m, a);
    // The fringe: a soft scalloped frill under the rim, trailing a beat behind the bell.
    const fr = (st.jFr ??= { x: 0, v: 0 });
    if (dt > 0) {
      fr.v += (-fr.x * 120 - fr.v * 10 + clamp(mo.ay, -900, 900) * 0.004) * dt;
      fr.x = clamp(fr.x + fr.v * dt, -1.2, 1.6);
    }
    // (one soft band: its top tucked up under the rim, its hem in shallow scallops, a ripple
    // running along it with each pulse)
    const frill = [];
    const lean = clamp(mo.vx * 0.004, -0.8, 0.8);
    const M = 40;
    for (let k = 0; k <= M; k++) {
      const f = k / M;
      const x = mix(-wr, wr, f) * 0.86;
      const sag = Math.sin(Math.PI * f) * 0.45;
      const scal = Math.abs(Math.sin(Math.PI * P.fringe * f)) ** 0.7;
      frill.push(toW([x - lean * f, drop + 2.6 + sag * 4.2 + scal * 1.5 + fr.x * (0.5 + sag) + 0.28 * Math.sin(TAU * ph - f * 7)]));
    }
    for (let k = M; k >= 0; k--) {
      const f = k / M;
      frill.push(toW([mix(-wr, wr, f) * 0.84, drop - 0.9 + Math.sin(Math.PI * f) * 0.3]));
    }
    // Everything hanging under it: down, trailing behind as it swims, tighter as it rises,
    // fanning a little as it relaxes; each pulse sends a ripple down them.
    const trail = clamp(mo.vx * 0.014, -0.9, 0.9);
    const rising = clamp(-mo.vy * 0.02, -1, 1);
    const fan = 1 + 0.6 * Math.max(0, -p) - 0.3 * Math.max(0, p) - 0.3 * Math.max(0, rising);
    const hang = Math.PI / 2;
    const splay = clamp(S.splay, 0, 1);
    const stream = clamp(S.stream, 0, 1);
    const zap = clamp(S.zap, -1, 1);
    const grab = clamp(S.grab, 0, 1);
    const slap = clamp(S.slap, 0, 1);
    const whip = clamp(S.whip, 0, 1);
    const grabP = toW([12, 13]);
    const chainSet = (key, roots, nn, sg, Wl, spreadOf, opts) => roots.map((R, j) => {
      const spread = spreadOf(j) * D2R;
      const a0 = hang + 0.55 * beta + spread * fan;
      const hangL = Array.from({ length: nn }, (_, i) => {
        const f = i / (nn - 1);
        return mix(a0, hang + trail + spread * 0.4, ease(f) * 0.85) + (0.16 * amp * Math.sin(TAU * ph - i * 0.7 + j) + 0.07 * Math.sin(t * 0.7 + j * 1.9 - i * 0.4) * (1 - sleep * 0.5)) * f;
      });
      const streamL = prof(nn, hang + beta + spread * 0.25, 0, 0).map((v, i) => v + 0.1 * Math.sin(t * 8 - i) * (i / nn));
      const splayL = prof(nn, hang + spread * 4 + Math.sign(spread || 1) * 0.3, Math.sign(spread || 1) * 0.6, 0);
      const sgC = spread >= 0 ? 1 : -1;
      const curlL = prof(nn, hang + spread * 2, sgC * 2.4, sgC * 3);
      const extra = opts(R, j, nn, sg);
      let others = stream + splay * (1 - stream * 0.5) + curl + extra.reduce((s, e) => s + e[1], 0);
      const norm = others > 1 ? 1 / others : 1;
      const goal = blendShapes([[hangL, Math.max(0, 1 - others)], [streamL, stream * norm], [splayL, splay * norm * (1 - stream * 0.5)], [curlL, curl * norm], ...extra.map(([L, ww]) => [L, ww * norm])]);
      const mem = ((st[key] ??= [])[j] ??= []);
      // (quicker through a move, so a flick lands on its beat; loose and trailing otherwise)
      const q = st.tnActive ? 3 : 1;
      const angs = chainOf(mem, goal, dt, { k: [opts.k[0] * q, opts.k[1] * q], c: [opts.c[0] * Math.sqrt(q), opts.c[1] * Math.sqrt(q)], gain: opts.gain, push: [mo.ax, mo.ay], max: 1.6, anchor: st.tnActive ? 0.45 : 0.2 });
      return onFloor(jointsOf(R, angs, sg), Wl);
    });
    const oralRoots = OA.at.map(([x]) => toW([x, -0.12 * hh]));
    const oralOpts = (R, j, nn, sg) => {
      const out = [];
      if (slap > 0) out.push([blendShapes([[prof(nn, hang + 1.0, 0.5, 0.3), 1 - whip], [prof(nn, 0.45, -0.5, -0.6), whip]]), slap]);
      if (grab > 0) out.push([anglesOf(layAlong(coilGuide(R, hang - 0.4, plus(grabP, [0, j * 0.4 - 0.6]), 2.6 + j * 0.45, j % 2 === 0), nn, sg)), grab]);
      return out;
    };
    Object.assign(oralOpts, { k: [150, 70], c: [14, 8], gain: 0.05 });
    const oral = chainSet('jOral', oralRoots, OA.n, oSeg, oW, (j) => OA.at[j][1], oralOpts);
    const fineRoots = FT.at.map(([f]) => toW([f * wr * 0.84, drop + 1]));
    const fineOpts = (R, j, nn, sg) => {
      const out = [];
      if (zap > 0) out.push([prof(nn, 0.55, -0.7, -0.3), zap]);
      else if (zap < 0) out.push([prof(nn, hang + 0.75, 0.25, 0), -zap]);
      if (grab > 0 && FT.at[j][0] > 0) out.push([anglesOf(layAlong(coilGuide(R, hang - 0.3, grabP, 3.6 + j * 0.3, j % 2 === 1), nn, sg)), grab * 0.8]);
      return out;
    };
    Object.assign(fineOpts, { k: [110, 40], c: [11, 5], gain: 0.07 });
    const fine = chainSet('jFine', fineRoots, FT.n, fSeg, fW, (j) => FT.at[j][1], fineOpts);
    const tips = fine.filter((_, j) => FT.at[j][0] > 0).map((J) => J[J.length - 1]);
    return { B, beta, toW, wr, ws, hh, drop, outline, frill, oral, fine, grabP, tips, look: S.look, slapTip: oral[3][oral[3].length - 1] };
  }

  function drawFine(ctx, a, mode, far) {
    const sk = a.tk;
    for (const [j, J] of sk.fine.entries()) {
      if (FT.at[j][2] !== far) continue;
      const [pts, ws] = strandPts(J, fW, 2);
      ctx.beginPath();
      strandInto(ctx, pts, ws);
      ctx.fillStyle = tone(a, far ? THREAD.far : THREAD.near);
      ctx.fill();
      // (a golden spore light at its tip, each breathing on its own)
      const e = J[J.length - 1];
      const k = 0.7 + 0.3 * Math.sin(a.t * 1.7 + j * 2.1);
      const L = lightAt(a, j);
      if (L <= 0.02) continue;
      glowAt(ctx, a, e, 4.2 * (0.5 + 0.5 * L), GOLD.halo, Math.min(0.95, (far ? 0.35 : 0.5) * k * L));
      ctx.beginPath();
      ctx.arc(e[0], e[1], (far ? 0.95 : 1.15) * Math.min(1.5, 0.4 + 0.6 * L), 0, TAU);
      ctx.fillStyle = tone(a, far ? GOLD.base : GOLD.core);
      ctx.fill();
    }
  }
  function drawOral(ctx, a, mode, far) {
    const sk = a.tk;
    const t = a.t;
    for (const [j, J] of sk.oral.entries()) {
      if (OA.at[j][2] !== far) continue;
      // (a soft ruffled edge along its length, more toward the end)
      // (a lace ribbon: soft ruffles down both its edges, wider toward the hem, a pale rib down the middle)
      const [pts, ws] = strandPts(J, oW, 4, (f) => 1 + (0.1 + 0.34 * f) * Math.sin(f * 21 + t * 1.3 + j * 1.7));
      drawStrand(ctx, a, mode, pts, ws, far ? { fill: LACE.far, shade: LACE.farSh, shadeA: 0.5, rim: LACE.farSh } : { fill: LACE.base, shade: LACE.sh, shadeA: 0.6, rim: LACE.deep });
      if (mode === 'line') continue;
      ctx.beginPath();
      strandInto(ctx, pts, ws.map((v, i) => Math.min(0.9, v * 0.2) * (1 - 0.7 * (i / pts.length))));
      ctx.fillStyle = tone(a, far ? LACE.sh : LACE.lt, 0.9);
      ctx.fill();
    }
  }
  function drawFringe(ctx, a, mode) {
    const sk = a.tk;
    polyPath(ctx, sk.frill);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = tone(a, GILL.base);
    ctx.fill();
    // (the gills: fine lines fanning out from the middle, deep up under the brim, glowing at the hem)
    ctx.save();
    ctx.clip();
    const top = sk.toW([0, sk.drop - 0.4]);
    glowAt(ctx, a, top, sk.wr * 1.1, GILL.sh, 0.75);
    ctx.strokeStyle = tone(a, GILL.line, 0.7);
    ctx.lineWidth = 0.5;
    for (let k = 1; k < 18; k++) {
      const f = (k / 18) * 2 - 1;
      ctx.beginPath();
      ctx.moveTo(...sk.toW([f * sk.wr * 0.66, sk.drop - 2]));
      ctx.lineTo(...sk.toW([f * sk.wr * 0.96, sk.drop + 9]));
      ctx.stroke();
    }
    ctx.restore();
  }
  // (the cap: painted (./head.js), squeezed and stretched with the pulse)
  function drawBell(ctx, a, mode) {
    const sk = a.tk;
    ctx.save();
    ctx.translate(...sk.toW([0, sk.drop * 0.55]));
    ctx.rotate(sk.beta);
    ctx.scale(mix(sk.wr, sk.ws, 0.5) / B0.w, (sk.hh + sk.drop * 0.5) / B0.h);
    drawCap(ctx, mode, flashOf(a), a.mjFace ?? 'calm');
    ctx.restore();
  }
  function spot(sk, what) {
    if (what === 'tips') return sk.tips.reduce((s, p) => plus(s, times(p, 1 / sk.tips.length)), [0, 0]);
    if (what === 'mouth') return sk.toW([6.8, sk.drop * 0.55 - 0.5]);
    if (what === 'grab') return sk.grabP;
    if (what === 'slap') return sk.slapTip;
    return [sk.B[0], sk.B[1] + 20];
  }
  const still = (wB, hB) => [E(wB / 2, hB - 30, 13, 10, C.base), E(wB / 2, hB - 16, 3, 9, C.sh)];
  return {
    H,
    speed: P.speed,
    cycle: P.cycle,
    fly: true,
    w: 26,
    h: Math.round(H * 1.02),
    boxW: 90,
    boxH: Math.ceil(H * 1.6),
    skeleton,
    spot,
    still,
    seq: [['fineFar', (c, a, md) => drawFine(c, a, md, true), true], ['oralFar', (c, a, md) => drawOral(c, a, md, true)], ['oralNear', (c, a, md) => drawOral(c, a, md, false)], ['fineNear', (c, a, md) => drawFine(c, a, md, false), true], ['fringe', drawFringe], ['bell', drawBell]],
    base(t, m, a, w) {
      const o = zero();
      o.look = glance(t, m.uid ?? 0) * (1 - w);
      o.pitch = 4 * Math.sin(t * 0.5) * (1 - w);
      o.lift = 1.4 * Math.sin(t * 0.37);
      return o;
    },
    poses(o, name, t) {
      if (name === 'rest') Object.assign(o, { flat: 1, pump: -0.2, pitch: 2 * Math.sin(t * 0.4) });
      else if (name === 'curl') Object.assign(o, { curl: 1, pump: 0.65, pitch: 4 });
      else if (name === 'sleep') Object.assign(o, { flat: 1, sleep: 1, pump: -0.15, pitch: 6 + 2 * Math.sin(t * 0.3), look: 0 });
      else if (name === 'dead') Object.assign(o, { flat: 1, sleep: 1, pump: -0.25, pitch: 34, look: 0 });
    },
  };
}

// ---------- Effects: its spores ----------
// A soft cloud of spore dust: rounds swelling and thinning out.
const cloud = (ctx, x, y, r, al, fill = '#ffe9a6') => {
  if (al <= 0) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r);
  g.addColorStop(0, '#fffbe6');
  g.addColorStop(0.62, fill);
  g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
};
function drawFx(ctx, K, m, a) {
  const sk = a.tk;
  if (!sk) return;
  const st = a.mo.rig;
  const face = a.flip ? -1 : 1;
  const now = a.now ?? a.t;
  // The spores that fall off it wherever it goes: let go of by the brim, left behind on the air, sinking, fading out.
  const L = (st.mjDust ??= []);
  if (m.hp > 0 && now >= (st.mjNext ?? 0)) {
    const n = (st.mjN = (st.mjN ?? 0) + 1);
    // (from the brim's two ends, so none crosses its face)
    const p = sk.toW([(n % 2 ? 1 : -1) * sk.wr * (0.98 + rand(n, 3) * 0.14), 2 + rand(n, 5) * 2]);
    L.push({ at: now, wx: (m.x ?? 0) + p[0] * face, y: p[1], n });
    st.mjNext = now + 0.45 + rand(n, 8) * 0.5;
  }
  while (L.length && (now - L[0].at > 2 || now < L[0].at)) L.shift();
  for (const q of L) {
    const u = (now - q.at) / 2;
    spore(ctx, (q.wx - (m.x ?? 0)) * face + Math.sin(u * 7 + q.n) * 1.6, Math.min(-1, q.y + u * 17), 0.85, Math.min(1, u * 6) * (1 - u) * 0.9);
  }
  // boop: the spore it plays with, down past its face and back up off its brim
  if (a.mjIdle?.name === 'boop') {
    const u = a.mjIdle.u;
    if (u < 1.24) {
      const k = u / 1.24;
      spore(ctx, 17 + Math.sin(k * 8) * 3 * (1 - k), mix(-56, -29, k), 1.5, a.mjIdle.k * Math.min(1, u * 4));
    } else {
      const k = clamp((u - 1.24) / 1.3, 0, 1);
      spore(ctx, 17 + k * 9 + Math.sin(k * 7) * 2 * k, -29 - 34 * easeOut(k), 1.5, a.mjIdle.k * (1 - ease((k - 0.55) / 0.45)));
    }
  }
  const mv = a.tnMove?.mv;
  const t = a.tnMove?.t ?? 0;
  if (!mv) return;
  const M = K.spot(sk, 'mouth');
  if (mv === JELLY_MOVES.sneeze) {
    // (the spore that tickles it, dancing at its nose, breathed in at the last moment)
    if (t < -0.06) {
      const k = clamp((t + 0.62) / 0.56, 0, 1);
      spore(ctx, M[0] + mix(13, 2, k * k) + Math.sin(t * 19) * 1.6 * (1 - k), M[1] - 3 + Math.cos(t * 16) * 2.4 * (1 - k), 1.2, Math.min(1, k * 5));
    }
    const u = t / 0.6;
    if (u >= 0 && u < 1) {
      const F = (st.mjBurst ??= [M[0], M[1]]);
      for (let i = 0; i < 7; i++) {
        // (a plume: small near its mouth, big and loose at the front)
        const f = i / 6;
        const an = (rand(i, 4) - 0.5) * 0.5;
        const d = easeOut(u) * (7 + f * 19);
        cloud(ctx, F[0] + 5 + Math.cos(an) * d, F[1] + Math.sin(an) * d - u * 3, (2.4 + f * 4.6) * (0.35 + 0.65 * easeOut(u)), (1 - u) ** 1.3 * 0.85);
      }
      for (let i = 0; i < 6; i++) {
        const an = (rand(i, 11) - 0.5) * 1.3;
        const d = easeOut(u) * (16 + rand(i, 12) * 16);
        spore(ctx, F[0] + Math.cos(an) * d, F[1] + Math.sin(an) * d + u * u * 8, 0.9, 1 - u);
      }
    }
  }
  if (t < 0) st.mjBurst = null;
  // lightToss: the lights let go of the tips and run together into the one that flies
  if (mv === JELLY_MOVES.lightToss && t >= 0 && t < 0.16) {
    const u = t / 0.16;
    sk.fine.forEach((J, j) => {
      const e = J[J.length - 1];
      const q = mixP(e, [M[0] + 12, M[1] + 2], ease(u));
      spore(ctx, q[0], q[1] - Math.sin(u * Math.PI) * 3, 1.4, 1 - u * u * 0.6);
    });
  }
  // capPop: spores thrown out all round the brim, falling softly; two baby mushrooms among them
  if (mv === JELLY_MOVES.capPop && t >= 0 && t < 1.1) {
    const u = t / 1.1;
    const F = (st.mjBurst ??= [...sk.B]);
    for (let i = 0; i < 14; i++) {
      const an = ((i + rand(i, 23) * 0.9) / 14) * TAU;
      const d = 10 + easeOut(Math.min(1, u * 1.5)) * (9 + rand(i, 21) * 19);
      const px = F[0] + Math.cos(an) * d + Math.sin(u * 6 + i) * 1.4;
      const py = Math.min(-1.2, F[1] + Math.sin(an) * d * 0.3 - Math.sin(Math.min(1, u * 1.6) * Math.PI) * 7 + u * u * 26);
      // (the ones behind its cap stay behind it)
      const hid = Math.abs(px - sk.B[0]) < sk.ws * 1.02 && py < sk.B[1] + 4;
      const al = hid ? 0 : Math.min(1, u * 12) * (1 - ease((u - 0.5) / 0.5));
      if (i === 3 || i === 9) babyMushroom(ctx, px, py, 1.9, Math.sin(u * 8 + i) * 0.6, al);
      else spore(ctx, px, py, 0.8 + rand(i, 22) * 0.5, al);
    }
  }
  // capBonk: a soft puff where the cap lands
  if (mv === JELLY_MOVES.capBonk && t >= 0 && t < 0.45) {
    const u = t / 0.45;
    const F = (st.mjBurst ??= sk.toW([15, -11]));
    for (let i = 0; i < 7; i++) {
      const an = -1.7 + i * 0.55 + rand(i, 31) * 0.4;
      const d = easeOut(u) * (4 + rand(i, 32) * 9);
      cloud(ctx, F[0] + Math.cos(an) * d, F[1] + Math.sin(an) * d, (2.6 + rand(i, 33) * 3.6) * (0.4 + 0.6 * easeOut(u)), (1 - u) * 0.9);
    }
  }
}

// ---------- One rig for a preset ----------
const BUILD = { jellyfish: jellyRig };
function tentacleRig(kind) {
  const P = TENTACLE_PRESETS[kind];
  const K = BUILD[kind](P);
  const table = TENTACLE_MOVES[kind];
  const pleased = PLEASED[kind];
  function moveNow(m, a, st) {
    if (m.act && table[m.act.name]) {
      const mv = table[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + moveLen(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.tnAtk) {
        const pool = m.def.moves ?? P.moves;
        st.tnN = (st.tnN ?? m.uid ?? 0) + 1;
        // (close enough to touch, it bonks; from afar, one of the three that throw: world/dungeon.js m.swingFar)
        const own = m.swingFar === undefined ? pool : pool.filter((n) => Boolean(m.def.fight?.close?.includes(n)) !== m.swingFar);
        st.tnPick = typeof m.move === 'string' ? m.move : own[st.tnN % own.length];
      }
      st.tnAtk = true;
      const mv = table[st.tnPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.tnAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < moveLen(table.hurt)) return [table.hurt, a.hurtAgo, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < moveLen(table[pleased])) return [table[pleased], gl, 1];
    return [null, 0, 0];
  }
  const parts = [];
  for (const mode of ['line', 'fill']) {
    for (const [name, fn, fillOnly] of K.seq) {
      if (fillOnly && mode === 'line') continue;
      parts.push({ name: `${name}~${mode}`, parent: null, at: () => [0, 0], pivot: [0, 0], s: BLANK, paint: (ctx, a) => fn(ctx, a, mode) });
    }
  }
  const soft = ['look', 'tilt'];
  const rig = makeRig({
    w: K.boxW,
    h: K.boxH,
    soft: true,
    stride: K.cycle,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'look' ? [60, 14] : c === 'roll' ? [260, 30] : c === 'pump' ? [220, 22] : c === 'tilt' ? [150, 17] : [170, 21]])),
    walkStiff: { pitch: [300, 32], tilt: [200, 24] },
    fast: CH.filter((c) => !soft.includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.tnActive),
    kick: { pitch: -40, tilt: -60 },
    turnKick: { tilt: 18 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      // How far it has gone: the crawl's (or the pulse's, or the cartwheel's) phase comes from this.
      const dt = Math.max(1e-3, a.dt ?? 0);
      const odo = m.odo ?? 0;
      const raw = Math.min(400, Math.abs(odo - (st.tnOdo ?? odo)) / dt);
      st.tnOdo = odo;
      st.tnV = mix(st.tnV ?? 0, raw, Math.min(1, dt * 5));
      st.tnU = ((st.tnU ?? 0) + (st.tnV / K.cycle) * (a.dt ?? 0)) % 1;
      // (a floater is always "moving" to the game: how much it is swimming comes from its speed)
      st.tnGo = mix(st.tnGo ?? 0, clamp(st.tnV / (K.speed * 0.5), 0, 1), Math.min(1, dt * 4));
      const w = K.fly ? st.tnGo : (a.walkW ?? 0);
      const base = K.base(t, m, a, w);
      const [mv, mt, anticW] = moveNow(m, a, st);
      base.x /= K.H;
      base.hop /= K.H;
      const out = mv ? posed(mv, mt, anticW, base) : { ...base };
      const napping = m.habit?.kind === 'nap' && a.now < (m.habit.until ?? 0);
      if (m.pose && !mv) K.poses(out, m.pose === 'sleep' ? 'sleep' : m.pose, t);
      if (napping && !mv && m.hp > 0) K.poses(out, 'sleep', t);
      const now = a.now ?? t;
      const calm = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && st.tnGo < 0.15 ? 1 : 0;
      st.mjCalm = mix(st.mjCalm ?? 0, calm, Math.min(1, dt * (calm ? 5 : 9)));
      let PC = st.mjPiece ?? null;
      if (PC && st.mjCalm < 0.03 && !calm) PC = null;
      if (PC?.name && now - PC.t0 > moveLen(IDLES[PC.name])) PC = { name: null, until: now + 1 + 0.5 * ((st.mjOrd ?? 0) % 3) };
      if (PC && !PC.name && now >= PC.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.mjOrd ??= (m.uid ?? 0) % IDLE_ORDER.length;
        // (the next one that fits in what's left of its rest)
        const n = IDLE_ORDER.findIndex((_, i) => moveLen(IDLES[IDLE_ORDER[(st.mjOrd + i) % IDLE_ORDER.length]]) + 0.2 <= left);
        if (calm && n >= 0) {
          PC = { name: IDLE_ORDER[(st.mjOrd + n) % IDLE_ORDER.length], t0: now };
          st.mjOrd += n + 1;
        } else PC = { name: null, until: now + 0.5 };
      }
      if (!PC && calm) PC = { name: null, until: now + 0.7 };
      st.mjPiece = PC;
      a.mjIdle = null;
      let idleFace = null;
      if (PC?.name && st.mjCalm > 0.01) {
        const u = now - PC.t0;
        const act = posed(IDLES[PC.name], u, 1, { ...base, pitch: 0, look: 0 });
        const k = st.mjCalm * ease(u / 0.25) * (1 - ease((u - moveLen(IDLES[PC.name]) + 0.25) / 0.25));
        for (const c of CH) out[c] = mix(out[c] ?? 0, act[c] ?? 0, k);
        a.mjIdle = { name: PC.name, u, k };
        if (k > 0.3) idleFace = IDLES[PC.name].face(u);
      }
      const bl = (t + (m.uid ?? 0) * 0.7) % 4.6;
      a.mjFace = m.hp <= 0 || (a.hurtAgo ?? 9) < 0.45 ? 'ouch' : mv?.face ? mv.face(mt) : idleFace ?? (napping ? 'sleep' : bl < 0.16 ? 'blink' : bl > 4.44 ? 'drowsy' : 'calm');
      const mood = m.cine?.mood;
      if (mood === 'happy' && m.hp > 0 && !mv) Object.assign(out, { raise: Math.max(out.raise, 0.5), lift: out.lift + 1 + Math.sin(t * 5) * 0.8 });
      else if (mood === 'sad' && m.hp > 0 && !mv) Object.assign(out, { flat: Math.max(out.flat, 0.35), pitch: out.pitch + 8, look: 0 });
      if (m.hp <= 0) K.poses(out, 'dead', t);
      st.tnActive = Boolean(mv) || Boolean(a.mjIdle && ((a.mjIdle.name === 'boop' && a.mjIdle.u > 1.1 && a.mjIdle.u < 1.5) || (a.mjIdle.name === 'doze' && a.mjIdle.u > 2.85 && a.mjIdle.u < 3.2)));
      // (a whole turn of the starfish is the same star: between moves its turn is taken back to
      // the nearest fifth, which changes nothing on screen)
      if (!mv && st.roll && Math.abs(st.roll.x) > 0.1) {
        const nW = Math.round(st.roll.x / 0.2);
        st.roll.x -= nW * 0.2;
        st.sWrap = (st.sWrap ?? 0) - nW;
      }
      st.tnRoll = st.roll;
      a.tnMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * K.H;
      res.hop = out.hop * K.H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.mo.rig ??= {};
      a.tk = K.skeleton(S, a, m);
      // (its night-light glow on the air behind it, breathing with the pulse)
      if (m.hp > 0) {
        const k = clamp(0.5 + 0.5 * (a.tk.hh / 17.4 - 1) * 5, 0, 1);
        glowAt(ctx, a, a.tk.toW([0, -6]), 30, '#ffd9c8', 0.2 + 0.12 * k);
      }
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, K, m, a),
  });
  // (a still for the Monster Book: the body plain)
  const still = () => ({ w: K.boxW, h: K.boxH, res: 3, shapes: K.still(K.boxW, K.boxH) });
  return { rig, still, K };
}

export const TENTACLE_ARTS = {};
export const TENTACLE_DEFS = {};
for (const kind of TENTACLE_KINDS) {
  const { rig, still, K } = tentacleRig(kind);
  TENTACLE_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: K.cycle, atkMs: [110, 180, 340, 240], draw: still, rig };
  TENTACLE_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: K.w, h: K.h, speed: K.speed, hp: 100, fight: { windup: 0.5 }, bodyH: K.H, beast: true, moves: TENTACLE_PRESETS[kind].moves, ...(K.fly ? { fly: true } : {}) };
}
