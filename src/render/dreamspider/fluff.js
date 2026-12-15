// The Dreamcatcher Spider's live fluff (the player, 2026-12-15: "would be nice if you could animate the fluff"): the soft
// edge of its head, its face and its back, drawn fresh each frame. Every tuft is a small spring of its own: it stirs
// gently as it breathes, trails behind as it moves, is thrown by a stop or a knock, and the whole coat can puff up
// (a fright) or be shaken out. Only the tips move; the roots stay on the round body, so the painted parts over it
// (./head.js) always lie on fur. Design units, y down, in the part's own frame.
import { cr, clamp, TAU } from '../bossart/kit.js';

export function coat(rx, ry, n, d, seed, cx = 0, cy = 0) {
  const tufts = [];
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU + seed;
    tufts.push({ q, q1: q + (TAU / n) * 0.2, q2: q + (TAU / n) * 0.5, q3: q + (TAU / n) * 0.8, len: d * (0.75 + 0.25 * Math.sin(i * 2.7 + seed * 5)), ph: Math.sin(i * 5.3 + seed) * 0.9, k: 115 + 45 * Math.sin(i * 3.7) });
  }
  return { rx, ry, cx, cy, tufts };
}
// One step of a coat's springs. `at` where the part is in the world (game px), `turn` how far it is turned, `k` game px
// to a design unit; `shake` 0..1 (shaking itself out), `puff` 0..1 (how puffed up it wants to be).
export function stepCoat(F, st, at, turn, k, dt, t, { shake = 0, puff = 0, kick = 0 } = {}) {
  st.o ??= F.tufts.map(() => [0, 0, 0, 0]);
  st.p ??= 0;
  st.pv ??= 0;
  if (!(dt > 0)) return st;
  let vx = 0;
  let vy = 0;
  let ax = 0;
  let ay = 0;
  if (st.at) {
    vx = clamp((at[0] - st.at[0]) / dt, -160, 160);
    vy = clamp((at[1] - st.at[1]) / dt, -160, 160);
    ax = clamp((vx - st.v[0]) / dt, -1100, 1100);
    ay = clamp((vy - st.v[1]) / dt, -1100, 1100);
  }
  st.at = [at[0], at[1]];
  st.v = [vx, vy];
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const fx = -(vx * 9 + ax * 0.55) * (0.4 / k) + kick;
  const fy = -(vy * 7 + ay * 0.55) * (0.4 / k);
  const lx = fx * c + fy * s;
  const ly = -fx * s + fy * c;
  const n = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / n;
  for (let j = 0; j < n; j++) {
    F.tufts.forEach((u, i) => {
      const o = st.o[i];
      // (stirring: a slow breeze running round it; shaken: each tuft whipping against the next)
      const w = 1.5 * Math.sin(t * 1.9 - u.q * 2 + u.ph) + shake * 4.2 * Math.sin(t * 34 + i * 2.2);
      const tx = -Math.sin(u.q2) * w;
      const ty = Math.cos(u.q2) * w;
      o[2] += (-u.k * (o[0] - tx) - 9 * o[2] + lx) * h;
      o[3] += (-u.k * (o[1] - ty) - 9 * o[3] + ly) * h;
      o[0] = clamp(o[0] + o[2] * h, -5, 5);
      o[1] = clamp(o[1] + o[3] * h, -5, 5);
    });
    st.pv += (-170 * (st.p - puff) - 11 * st.pv) * h;
    st.p += st.pv * h;
  }
  if (!Number.isFinite(st.p + st.o[0][0])) Object.assign(st, { o: null, p: 0, pv: 0, at: null });
  return st;
}
// A coat only stirring, with no springs to keep (asleep in its hiding spot): `puff` as above.
export const stirred = (F, t, puff = 0) => ({ p: puff, o: F.tufts.map((u) => [-Math.sin(u.q2) * 1.5 * Math.sin(t * 1.9 - u.q * 2 + u.ph), Math.cos(u.q2) * 1.5 * Math.sin(t * 1.9 - u.q * 2 + u.ph)]) });
// Its edge now, as points (`soft`: how much of the tufts' swing it shows; the face's shorter fur swings less).
export function edgeOf(F, st, breath = 0, soft = 1, from = null) {
  const pts = [];
  const N = F.tufts.length;
  const p = clamp(st?.p ?? 0, -0.3, 1.5);
  F.tufts.forEach((u, i) => {
    const o = st?.o?.[Math.round((i * (from ?? N)) / N) % (from ?? N)] ?? [0, 0];
    // (puffed, the whole coat swells and its tufts only lengthen a little: always round soft lobes, never spikes)
    const k0 = 1 + 0.15 * Math.max(0, p) + 0.014 * breath;
    const len = u.len * (1 + 0.3 * p);
    const at = (q, e, w) => [F.cx + Math.cos(q) * F.rx * (k0 + len * e) + o[0] * soft * w, F.cy + Math.sin(q) * F.ry * (k0 + len * e) + o[1] * soft * w];
    pts.push(at(u.q, 0, 0.15), at(u.q1, 0.78, 0.65), at(u.q2, 1, 0.85), at(u.q3, 0.78, 0.65));
  });
  return cr(pts, true, 3);
}
export function path(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
