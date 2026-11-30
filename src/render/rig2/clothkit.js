// Rig 2 (docs/rigging.md section 11b): what the cloth (rig2/cloth.js) and the hair strands (rig2/strand.js)
// share.
// - The fixed clock: rig2/sway.js's 120 Hz step. Each frame runs the steps it is due (its time clamped to
//   0.1 s, so a lag spike never blows anything up), and each step is fed the inputs eased to the moment it
//   stands for, between the last frame's and this one's, so a run at 30 frames a second steps through the
//   same inputs as one at 144. What's drawn is eased between the last two steps (`alpha`).
// - The space a simulation lives in: a rig's own space (feet at 0, 0, facing right, y down), carried
//   through the world. The space's own motion is felt as it is in the world: its velocity for the air
//   (a cape trails a run), its acceleration for inertia (a skirt swings as the walk starts and stops). A
//   creature facing left is the same space mirrored, so turning round needs nothing but `sx`.
// - Bones as 2D matrices [a, b, c, d, e, f] (canvas order: x' = a x + c y + e, y' = b x + d y + f), eased
//   by their turn and place.
// - Circles [x, y, r] and capsules [x1, y1, x2, y2, r] to keep points out of.
// - A seeded wobble for gusts (never random per frame).
import { STEP } from './sway.js';

export { STEP };
export const ID = [1, 0, 0, 1, 0, 0];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
export const wrap = (d) => {
  d %= TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
// (how fast a felt acceleration catches up: a time constant of 1/30 s, as rig2/sway.js)
const SMOOTH = 1 - Math.exp(-STEP * 30);

// (a vector no longer than `max`: a yank too violent for cloth or hair is felt at this strength)
export const capped = (v, max) => {
  const l = Math.hypot(v[0], v[1]);
  return l > max ? [(v[0] * max) / l, (v[1] * max) / l] : v;
};
export const apply = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
// (A then B: the matrix that does B after A... as canvas transforms compose, A * B applies B first)
export const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
export function invert(M) {
  const [a, b, c, d, e, f] = M;
  const det = a * d - b * c || 1;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
}
export const angleOf = (M) => Math.atan2(M[1], M[0]);
// Eased between two bone matrices: the turn the short way round, the size and the place each eased (a
// bone's motion over one frame is a small turn; easing the entries would shrink it in between).
export function lerpM(A, B, u) {
  if (!A || A === B) return B;
  const dA = A[0] * A[3] - A[1] * A[2];
  const dB = B[0] * B[3] - B[1] * B[2];
  if (dA <= 0 || dB <= 0) return B.map((v, i) => A[i] + (v - A[i]) * u);
  const a0 = Math.atan2(A[1], A[0]);
  const t = a0 + wrap(Math.atan2(B[1], B[0]) - a0) * u;
  const s0 = Math.hypot(A[0], A[1]);
  const s = s0 + (Math.hypot(B[0], B[1]) - s0) * u;
  const c = Math.cos(t) * s;
  const n = Math.sin(t) * s;
  return [c, n, -n, c, A[4] + (B[4] - A[4]) * u, A[5] + (B[5] - A[5]) * u];
}
export function lerpBones(A, B, u) {
  if (!A) return B;
  const out = {};
  for (const [k, m] of Object.entries(B ?? {})) out[k] = lerpM(A[k], m, u);
  return out;
}
export function lerpCols(A, B, u) {
  if (!A) return B;
  const out = {};
  for (const [k, b] of Object.entries(B ?? {})) {
    const a = A[k];
    out[k] = a && a.length === b.length ? b.map((v, i) => a[i] + (v - a[i]) * u) : b;
  }
  return out;
}
export const lerpWind = (a, b, u) => {
  const A = Array.isArray(a) ? a : [a ?? 0, 0];
  const B = Array.isArray(b) ? b : [b ?? 0, 0];
  return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
};

// The point (x, y) kept out of a circle [x, y, r] or a capsule [x1, y1, x2, y2, r] grown by `pad`: where it
// goes and the way it was pushed [x, y, nx, ny], or null when it is outside already.
// `side` (capsules, -1 or 1): the side of the capsule's line the point came in from. Along the capsule a
// point inside is pushed back out on that side, however deep it got, so it never passes through (a rising
// knee lifts the hem in front of it instead of dragging it underneath); past the ends, round caps. The
// caller keeps each point's side from the last step it was outside (see sideOf).
export function pushOut(x, y, col, pad = 0, side = 0) {
  let qx;
  let qy;
  let r;
  if (col.length === 3) {
    [qx, qy, r] = col;
  } else {
    const [x1, y1, x2, y2] = col;
    r = col[4];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const t0 = l2 > 1e-12 ? ((x - x1) * dx + (y - y1) * dy) / l2 : 0;
    if (side && t0 > 0 && t0 < 1) {
      const l = Math.sqrt(l2);
      const nx = -dy / l;
      const ny = dx / l;
      const s = (x - x1) * nx + (y - y1) * ny;
      const R = r + pad;
      if (Math.abs(s) >= R) return null;
      const k = side * R - s;
      return [x + nx * k, y + ny * k, nx * side, ny * side];
    }
    const t = clamp(t0, 0, 1);
    qx = x1 + dx * t;
    qy = y1 + dy * t;
  }
  const R = r + pad;
  let ex = x - qx;
  let ey = y - qy;
  const d = Math.hypot(ex, ey);
  if (d >= R) return null;
  if (d < 1e-9) {
    ex = 0;
    ey = -1;
  } else {
    ex /= d;
    ey /= d;
  }
  return [qx + ex * R, qy + ey * R, ex, ey];
}
// A point that must stay within L of (px, py) and outside a collider (grown by `pad`), as near (x, y) as it
// can be: where the reach's circle crosses the collider's outline (a circle's, or a capsule's two sides and
// two round ends). Null when the two can't both hold.
// (where the circle round (px, py) of radius L crosses another circle, kept to the side `keep` allows)
function circleCross(px, py, L, cx, cy, R, keep, out) {
  const ex = cx - px;
  const ey = cy - py;
  const d = Math.hypot(ex, ey);
  if (d < 1e-9 || d > L + R || d < Math.abs(L - R)) return;
  const a = (L * L - R * R + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L * L - a * a));
  const bx = px + (ex / d) * a;
  const by = py + (ey / d) * a;
  for (const s of [1, -1]) {
    const q = [bx - (ey / d) * h * s, by + (ex / d) * h * s];
    if (!keep || keep(q)) out.push(q);
  }
}
// (where the circle round (px, py) of radius L crosses the segment from (ax, ay) to (bx, by))
function lineCross(px, py, L, ax, ay, bx, by, out) {
  const dx = bx - ax;
  const dy = by - ay;
  const fx = ax - px;
  const fy = ay - py;
  const A = dx * dx + dy * dy;
  if (A < 1e-12) return;
  const B = 2 * (fx * dx + fy * dy);
  const Cq = fx * fx + fy * fy - L * L;
  const disc = B * B - 4 * A * Cq;
  if (disc < 0) return;
  for (const s of [1, -1]) {
    const t = (-B + s * Math.sqrt(disc)) / (2 * A);
    if (t >= 0 && t <= 1) out.push([ax + dx * t, ay + dy * t]);
  }
}
// (`all`: every such place, nearest or not)
export function meet(x, y, px, py, L, col, pad = 0, all = false) {
  const cand = [];
  if (col.length === 3) circleCross(px, py, L, col[0], col[1], col[2] + pad, null, cand);
  else {
    const [x1, y1, x2, y2] = col;
    const R = col[4] + pad;
    const l = Math.hypot(x2 - x1, y2 - y1);
    if (l < 1e-9) circleCross(px, py, L, x1, y1, R, null, cand);
    else {
      const ux = (x2 - x1) / l;
      const uy = (y2 - y1) / l;
      const nx = -uy * R;
      const ny = ux * R;
      lineCross(px, py, L, x1 + nx, y1 + ny, x2 + nx, y2 + ny, cand);
      lineCross(px, py, L, x1 - nx, y1 - ny, x2 - nx, y2 - ny, cand);
      circleCross(px, py, L, x1, y1, R, (q) => (q[0] - x1) * ux + (q[1] - y1) * uy <= 0, cand);
      circleCross(px, py, L, x2, y2, R, (q) => (q[0] - x2) * ux + (q[1] - y2) * uy >= 0, cand);
    }
  }
  if (all) return cand;
  let best = null;
  let bd = Infinity;
  for (const q of cand) {
    const d = Math.hypot(q[0] - x, q[1] - y);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}
// (which side of a capsule's line a point is on: -1 or 1; 0 for a circle)
export function sideOf(x, y, col) {
  if (col.length === 3) return 0;
  const [x1, y1, x2, y2] = col;
  return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) >= 0 ? 1 : -1;
}
// How far (x, y) is outside a circle or capsule (negative: inside), for checks.
export function clearance(x, y, col) {
  const p = pushOut(x, y, col, 1e6);
  if (!p) return Infinity;
  return 1e6 - Math.hypot(p[0] - x, p[1] - y);
}

// The fixed clock. `advance(dt)` lists the steps this frame is due: for each, where it sits between the last
// frame's inputs (0) and this frame's (1). `alpha`: how far the drawing is past the last step (0..1).
export function makeClock() {
  let simT = 0;
  let lastT = 0;
  return {
    advance(dt) {
      const d = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
      const t1 = lastT + d;
      const us = [];
      while (simT + STEP <= t1 + 1e-7) {
        simT += STEP;
        us.push(d > 0 ? clamp((simT - lastT) / d, 0, 1) : 1);
      }
      lastT = t1;
      return us;
    },
    get alpha() {
      return clamp((lastT - simT) / STEP, 0, 1);
    },
    // (start afresh: the drawing sits on the last step)
    sync() {
      simT = lastT;
    },
  };
}

// The space's motion through the world, step by step: `step(origin)` with the space's origin (world px) at
// that step; `vel(sx)` and `acc(sx)` in the space's own axes (sx -1: mirrored, facing left). The velocity is
// smoothed over 1/30 s, so a frame's motion arriving in one lump at 30 frames a second is felt as at 144.
export function makeMotion() {
  let O = null;
  let V = [0, 0];
  let A = [0, 0];
  let fresh = true;
  return {
    reset() {
      O = null;
      V = [0, 0];
      A = [0, 0];
      fresh = true;
    },
    step(o) {
      if (!o) {
        A = [0, 0];
        return;
      }
      if (O) {
        const raw = [(o[0] - O[0]) / STEP, (o[1] - O[1]) / STEP];
        if (fresh) {
          // (the first measured motion is taken as it is: a cloth reset mid-run isn't kicked by it)
          V = raw;
          A = [0, 0];
          fresh = false;
        } else {
          const nV = [V[0] + (raw[0] - V[0]) * SMOOTH, V[1] + (raw[1] - V[1]) * SMOOTH];
          A = [(nV[0] - V[0]) / STEP, (nV[1] - V[1]) / STEP];
          V = nV;
        }
      }
      O = [o[0], o[1]];
    },
    vel: (sx = 1) => [sx * V[0], V[1]],
    acc: (sx = 1) => [sx * A[0], A[1]],
  };
}

// A seeded number generator (mulberry32) and a gust: a smooth wobble in time and along the wind (a few slow
// waves with seeded phases, about -1..1), so a breezy room stirs things one after another, never in step.
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function makeGust(seed = 1) {
  const r = seeded(seed * 7919 + 13);
  const ph = Array.from({ length: 6 }, () => r() * TAU);
  return {
    // the gust's strength at time t, a distance s along the wind (about -1..1)
    gust: (t, s) => 0.55 * Math.sin(ph[0] + 0.9 * t - 0.12 * s) + 0.3 * Math.sin(ph[1] + 2.3 * t - 0.35 * s) + 0.15 * Math.sin(ph[2] + 4.1 * t - 0.2 * s),
    // the ripple across it (flags, ribbons), travelling downwind
    ripple: (t, s) => Math.sin(ph[3] + 7.2 * t - 0.85 * s) * (0.7 + 0.3 * Math.sin(ph[4] + 1.6 * t)) + 0.25 * Math.sin(ph[5] + 11.5 * t - 1.6 * s),
  };
}
