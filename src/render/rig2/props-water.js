// Rig 2's world toolkit: water (docs/rigging.md section 17). A surface as a row of springs, each held to
// its neighbours, so a ripple spreads both ways from wherever something lands and dies away; gusts ruffle
// it where they pass; floats bob on it (pushed up by how deep they sit, tipped by its slope, and pushing
// back so their bobbing rings out); a big splash throws a few drops that fall back in. On the world's
// fixed clock (props.js), eased between steps for drawing.
//   const water = W.add(makeWater({ x0, x1, y, cols, speed, stir, flow }));
//   water.splash(x, power, width)    water.addFloat({ x, r, line })    water.surfaceAt(x)  water.slopeAt(x)
//   water.pose() -> { pts: [[x, y] ...] the surface, floats: [{ x, y, a, r }], drops: [{ x, y, vx, vy }] }
import { STEP, TAU, clamp, lerp, hash, noise2, track, finite, bump } from './props.js';

export function makeWater(o) {
  const seed = o.seed ?? 61;
  const x0 = o.x0;
  const x1 = o.x1;
  const n = o.cols ?? Math.max(8, Math.round((x1 - x0) / 3) + 1);
  const dx = (x1 - x0) / (n - 1);
  const k = ((o.speed ?? 46) / dx) ** 2;
  const hold = o.hold ?? 4;
  const damp = o.damp ?? 1.6;
  const H = track(n);
  const V = new Float64Array(n);
  const floats = [];
  const maxD = 14;
  const D = track(maxD * 2);
  const dv = new Float64Array(maxD * 2);
  const dLive = new Uint8Array(maxD);
  let splashes = 0;
  const hAt = (x, arr) => {
    const f = clamp((x - x0) / dx, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(f));
    return lerp(arr(i), arr(i + 1), f - i);
  };
  const Wt = {
    kind: 'water',
    x: (x0 + x1) / 2,
    y: o.y,
    flow: o.flow ?? 0,
    save() {
      H.save();
      D.save();
      for (const f of floats) f.S.save();
    },
    spans(x) {
      return x > x0 && x < x1;
    },
    surfaceAt(x, u = Wt.W?.u ?? 0) {
      return o.y + hAt(x, (i) => H.at(i, u));
    },
    slopeAt(x, u = Wt.W?.u ?? 0) {
      return Math.atan2(hAt(x + dx, (i) => H.at(i, u)) - hAt(x - dx, (i) => H.at(i, u)), 2 * dx);
    },
    // Something landing at x: the surface there pushed down (power px/s), spreading as a ripple; a hard
    // one throws a few drops up.
    splash(x, power, width = 8) {
      for (let i = 0; i < n; i++) V[i] += power * bump((x0 + i * dx - x) / Math.max(dx * 1.5, width));
      if (power > 40) {
        splashes++;
        const m = 2 + Math.floor(hash(seed, splashes, 1) * 3);
        for (let j = 0; j < m; j++) {
          const s = dLive.indexOf(0);
          if (s < 0) break;
          dLive[s] = 1;
          const sx = x + (hash(seed, splashes, 2 + j) - 0.5) * width;
          D.cur[s * 2] = D.prev[s * 2] = sx;
          D.cur[s * 2 + 1] = D.prev[s * 2 + 1] = o.y - 1;
          dv[s * 2] = (sx - x) * 3 + (hash(seed, splashes, 9 + j) - 0.5) * 20;
          dv[s * 2 + 1] = -power * (0.45 + 0.4 * hash(seed, splashes, 15 + j));
        }
      }
    },
    // A float at x (a fishing float on its line, a toy boat, a leaf...): r its size; line: how far it may
    // drift from x (0: not tied).
    addFloat(f) {
      const S = track(3); // x, y (its middle), tilt
      S.cur[0] = S.prev[0] = f.x;
      S.cur[1] = S.prev[1] = o.y + (f.r ?? 3) * 0.15;
      const fl = { x: f.x, r: f.r ?? 3, line: f.line ?? 6, S, vx: 0, vy: 0, va: 0 };
      floats.push(fl);
      return fl;
    },
    step(W) {
      const t = W.t;
      const stir = o.stir ?? 0.5;
      for (let i = 0; i < n; i++) {
        const l = H.cur[i > 0 ? i - 1 : 0];
        const r = H.cur[i < n - 1 ? i + 1 : n - 1];
        const x = x0 + i * dx;
        let a = k * (l + r - 2 * H.cur[i]) - hold * H.cur[i] - damp * V[i];
        // (the wind ruffles it where it blows, harder in a gust)
        if (stir) a += stir * Math.abs(W.windAt(x, o.y - 2)) * noise2(seed, x / 15 - t * 0.8, t * 1.4);
        V[i] += a * STEP;
      }
      for (let i = 0; i < n; i++) H.cur[i] += V[i] * STEP;
      // Floats: lifted by how deep they sit, tipped by the slope, drifting on their line in the wind.
      for (const f of floats) {
        const [fx, fy] = [f.S.cur[0], f.S.cur[1]];
        const ys = o.y + hAt(fx, (i) => H.cur[i]);
        const sink = fy - (ys + f.r * 0.15);
        const ay = -sink * (o.buoy ?? 170) - f.vy * 5.5;
        f.vy += ay * STEP;
        f.S.cur[1] = fy + f.vy * STEP;
        // (it pushes back: its bob rings out as a little ripple)
        const push = -sink * 0.6 * STEP * 60;
        for (let i = 0; i < n; i++) V[i] += push * 0.05 * bump((x0 + i * dx - fx) / (f.r * 2.2));
        const slope = Math.atan2(hAt(fx + dx, (i) => H.cur[i]) - hAt(fx - dx, (i) => H.cur[i]), 2 * dx);
        const wa = TAU * 1.6;
        f.va += (-wa * wa * (f.S.cur[2] - slope * 0.8) - 2 * 0.35 * wa * f.va) * STEP;
        f.S.cur[2] += f.va * STEP;
        const wx = W.windAt(fx, o.y - 3) * 0.015 + (Wt.flow ?? 0) * 0.3;
        f.vx += (wx - (fx - f.x) * (f.line ? 9 / f.line : 0) - f.vx * 1.8) * STEP;
        f.S.cur[0] = clamp(fx + f.vx * STEP, x0 + f.r, x1 - f.r);
      }
      // Drops: thrown up, falling back in with a tiny splash of their own.
      for (let s = 0; s < maxD; s++) {
        if (!dLive[s]) continue;
        dv[s * 2 + 1] += 420 * STEP;
        D.cur[s * 2] += dv[s * 2] * STEP;
        D.cur[s * 2 + 1] += dv[s * 2 + 1] * STEP;
        const xs = D.cur[s * 2];
        if (dv[s * 2 + 1] > 0 && D.cur[s * 2 + 1] >= o.y + hAt(xs, (i) => H.cur[i])) {
          dLive[s] = 0;
          if (xs > x0 && xs < x1) for (let i = 0; i < n; i++) V[i] += 9 * bump((x0 + i * dx - xs) / (dx * 1.5));
        }
      }
    },
    kick(p, fx) {
      Wt.splash(clamp(fx ?? Wt.x, x0, x1), p * 0.4, 14);
    },
    pose(u = Wt.W?.u ?? 0) {
      const pts = [];
      for (let i = 0; i < n; i++) pts.push([x0 + i * dx, o.y + H.at(i, u)]);
      const drops = [];
      for (let s = 0; s < maxD; s++) if (dLive[s]) drops.push({ x: D.at(s * 2, u), y: D.at(s * 2 + 1, u), vx: dv[s * 2], vy: dv[s * 2 + 1] });
      return { pts, floats: floats.map((f) => ({ x: f.S.at(0, u), y: f.S.at(1, u), a: f.S.at(2, u), r: f.r, anchor: f.x })), drops, y: o.y, x0, x1 };
    },
    reset() {
      H.zero();
      V.fill(0);
      dLive.fill(0);
      for (const f of floats) {
        f.S.cur[0] = f.S.prev[0] = f.x;
        f.S.cur[1] = f.S.prev[1] = o.y + f.r * 0.15;
        f.S.cur[2] = f.S.prev[2] = 0;
        f.vx = f.vy = f.va = 0;
      }
    },
    settled(eps = 0.01) {
      for (let i = 0; i < n; i++) if (Math.abs(V[i]) > eps * 20 || Math.abs(H.cur[i]) > eps * 5) return false;
      return floats.every((f) => Math.abs(f.vy) < eps * 20 && Math.abs(f.va) < eps * 4) && !dLive.some((v) => v);
    },
    finite() {
      return finite(H.cur) && finite(V) && floats.every((f) => finite(f.S.cur));
    },
    energy() {
      let e = 0;
      for (let i = 0; i < n; i++) e += V[i] * V[i] + hold * H.cur[i] * H.cur[i];
      return e;
    },
  };
  return Wt;
}
