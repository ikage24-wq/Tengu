// Rig 2's world toolkit: breakables and loose things (docs/rigging.md sections 10b, 11 and 17). A pot (or
// a crate, a barrel: any outline) stands and wobbles when nudged; hit hard it breaks into a few rigid
// pieces cut from its own outline (so the first frame of the break is exactly the pot), which fly off,
// spin, bounce on the ground with friction, tip onto a flat side and settle, never fading. A little puff
// of dust where it broke. Light rigid bodies on the world's fixed clock (props.js); deterministic (the
// cuts and the pieces' kicks come from the seed).
//   const pot = W.add(makeBreakable({ x, y, w, h, seed, ground: (x) => y, walls: [xa, xb] }));
//   pot.nudge(power, fromX)   pot.hit(power, fromX) (breaks when power >= breakAt)
//   pot.pose() -> { whole: { a (wobble), pivot: [x, y] } | null, outline (local, the pot's own),
//                   pieces: [{ x, y, a, poly (its outline about its middle), cx, cy (its middle in pot
//                   space, to place the pot's art clipped to it) }], dust: [{ x, y, r, alpha }] }
import { STEP, TAU, clamp, lerp, hash, track, finite } from './props.js';

// A round pot's outline about its foot (y up is negative): convex, so it cuts cleanly.
export function potOutline(w, h, m = 14) {
  const pts = [];
  for (let k = 0; k <= m; k++) {
    const t = k / m;
    pts.push([(w / 2) * (0.6 + 0.4 * Math.sin(Math.PI * t)), -h * t]);
  }
  for (let k = m; k >= 0; k--) {
    const t = k / m;
    pts.push([(-w / 2) * (0.6 + 0.4 * Math.sin(Math.PI * t)), -h * t]);
  }
  return pts;
}
// (a polygon's half on one side of a line: through p, keeping the points where (q - p) . nrm >= 0)
function clip(poly, p, nrm, keep) {
  const out = [];
  const side = (q) => ((q[0] - p[0]) * nrm[0] + (q[1] - p[1]) * nrm[1]) * keep;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
function areaOf(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}
function centroid(poly) {
  let cx = 0;
  let cy = 0;
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const c = a[0] * b[1] - b[0] * a[1];
    s += c;
    cx += (a[0] + b[0]) * c;
    cy += (a[1] + b[1]) * c;
  }
  return [cx / (3 * s), cy / (3 * s)];
}
// Cut an outline into pieces: two cuts across its middle, then the biggest piece cut once more.
export function cutPieces(outline, seed, cuts = 2) {
  let pieces = [outline];
  const [mx, my] = centroid(outline);
  let ext = 0;
  for (const [x, y] of outline) ext = Math.max(ext, Math.hypot(x - mx, y - my));
  const cutOnce = (list, k) => {
    const a = (k / cuts) * Math.PI + (hash(seed, k, 1) - 0.5) * 0.9 + 0.35;
    const p = [mx + (hash(seed, k, 2) - 0.5) * ext * 0.5, my + (hash(seed, k, 3) - 0.5) * ext * 0.5];
    const nrm = [Math.cos(a), Math.sin(a)];
    const out = [];
    for (const q of list) {
      const A = clip(q, p, nrm, 1);
      const B = clip(q, p, nrm, -1);
      if (A.length >= 3 && Math.abs(areaOf(A)) > 1e-6) out.push(A);
      if (B.length >= 3 && Math.abs(areaOf(B)) > 1e-6) out.push(B);
    }
    return out;
  };
  for (let k = 0; k < cuts; k++) pieces = cutOnce(pieces, k);
  pieces.sort((a, b) => Math.abs(areaOf(b)) - Math.abs(areaOf(a)));
  const big = cutOnce([pieces[0]], cuts);
  pieces = [...big, ...pieces.slice(1)];
  // (no crumbs: a sliver too small to read joins nothing and is dropped into its neighbour's art)
  const total = Math.abs(areaOf(outline));
  return pieces.filter((q) => Math.abs(areaOf(q)) > total * 0.035);
}

export function makeBreakable(o) {
  const seed = o.seed ?? 71;
  const w = o.w ?? 14;
  const h = o.h ?? 16;
  const ground = o.ground ?? (() => o.y);
  const walls = o.walls ?? [-1e9, 1e9];
  const outline = o.outline ?? potOutline(w, h);
  const cut = cutPieces(outline, seed, o.cuts ?? 2).map((poly) => {
    const [cx, cy] = centroid(poly);
    const local = poly.map(([x, y]) => [x - cx, y - cy]);
    const m = Math.abs(areaOf(poly));
    let I = 0;
    for (const [x, y] of local) I += x * x + y * y;
    I = (m * I) / local.length / 2;
    return { cx, cy, local, m, I };
  });
  const np = cut.length;
  const S = track(np * 3 + 1); // x, y, angle per piece; the whole pot's wobble last
  const v = new Float64Array(np * 3);
  const sleep = new Float64Array(np);
  let broken = false;
  let wv = 0;
  const maxDust = 5;
  const dust = track(maxDust * 3);
  const dAge = new Float64Array(maxDust).fill(9);
  const B = {
    kind: 'breakable',
    x: o.x,
    y: o.y - h / 2,
    outline,
    get broken() {
      return broken;
    },
    save() {
      S.save();
      dust.save();
    },
    // A push that doesn't break it: it rocks on its foot and settles.
    nudge(power, fromX) {
      if (broken) return;
      wv += power * 0.05 * (Math.sign(o.x - (fromX ?? o.x - 1)) || 1);
    },
    hit(power, fromX, fromY) {
      if (broken) return;
      if (power < (o.breakAt ?? 60)) return B.nudge(power, fromX);
      broken = true;
      const dir = Math.sign(o.x - (fromX ?? o.x - 1)) || 1;
      const wob = S.cur[np * 3];
      const hx = fromX ?? o.x - dir * w;
      const hy = fromY ?? o.y - h * 0.5;
      cut.forEach((c, i) => {
        // (each piece where it was in the pot, flung away from the blow, up, and spinning)
        // (about the same foot corner it was drawn rocking on, so nothing jumps)
        const ca = Math.cos(wob);
        const sa = Math.sin(wob);
        const pvx = (wob >= 0 ? 1 : -1) * w * 0.3;
        const px = o.x + pvx + (c.cx - pvx) * ca - c.cy * sa;
        const py = o.y + (c.cx - pvx) * sa + c.cy * ca;
        S.cur[i * 3] = S.prev[i * 3] = px;
        S.cur[i * 3 + 1] = S.prev[i * 3 + 1] = py;
        S.cur[i * 3 + 2] = S.prev[i * 3 + 2] = wob;
        const away = Math.atan2(py - hy, px - hx);
        const sp = power * lerp(0.2, 0.42, hash(seed, i, 7));
        v[i * 3] = Math.cos(away) * sp * 0.7 + dir * power * 0.12;
        v[i * 3 + 1] = Math.min(-25, Math.sin(away) * sp * 0.4 - power * lerp(0.4, 0.75, hash(seed, i, 8)));
        v[i * 3 + 2] = (hash(seed, i, 9) - 0.5) * 14;
        sleep[i] = 0;
      });
      for (let k = 0; k < maxDust; k++) {
        dAge[k] = -k * 0.04;
        dust.cur[k * 3] = dust.prev[k * 3] = o.x + (hash(seed, k, 20) - 0.5) * w;
        dust.cur[k * 3 + 1] = dust.prev[k * 3 + 1] = o.y - h * (0.15 + 0.5 * hash(seed, k, 21));
        dust.cur[k * 3 + 2] = dust.prev[k * 3 + 2] = 2;
      }
    },
    step(W) {
      if (!broken) {
        // (rocking on its foot: a stiff spring, tipping about the edge it leans on)
        const wo = TAU * 2.6;
        wv += (-wo * wo * S.cur[np * 3] - 2 * 0.22 * wo * wv) * STEP;
        S.cur[np * 3] = clamp(S.cur[np * 3] + wv * STEP, -0.35, 0.35);
      }
      for (let k = 0; k < maxDust; k++) {
        if (dAge[k] > 1) continue;
        dAge[k] += STEP;
        if (dAge[k] < 0) continue;
        dust.cur[k * 3] += (W.windAt(dust.cur[k * 3], dust.cur[k * 3 + 1]) * 0.05 + (k - 2) * 4) * STEP;
        dust.cur[k * 3 + 1] -= 7 * STEP;
        dust.cur[k * 3 + 2] += 9 * STEP * (1 - dAge[k]);
      }
      if (!broken) return;
      const g = o.gravity ?? 520;
      for (let i = 0; i < np; i++) {
        if (sleep[i] > 0.4) continue;
        const c = cut[i];
        v[i * 3 + 1] += g * STEP;
        v[i * 3] *= Math.exp(-0.15 * STEP);
        v[i * 3 + 2] *= Math.exp(-0.4 * STEP);
        S.cur[i * 3] += v[i * 3] * STEP;
        S.cur[i * 3 + 1] += v[i * 3 + 1] * STEP;
        S.cur[i * 3 + 2] += v[i * 3 + 2] * STEP;
        // (contacts: every corner under the ground or past a wall gets an impulse, with friction)
        for (let pass = 0; pass < 2; pass++) {
          const a = S.cur[i * 3 + 2];
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          let deepest = 0;
          for (const [lx, ly] of c.local) {
            const rx = lx * ca - ly * sa;
            const ry = lx * sa + ly * ca;
            const x = S.cur[i * 3] + rx;
            const y = S.cur[i * 3 + 1] + ry;
            const gy = ground(x);
            if (y > gy) {
              deepest = Math.max(deepest, y - gy);
              const vpx = v[i * 3] - v[i * 3 + 2] * ry;
              const vpy = v[i * 3 + 1] + v[i * 3 + 2] * rx;
              if (vpy > 0) {
                const e = vpy > 40 ? 0.3 : 0;
                const jn = ((1 + e) * vpy) / (1 / c.m + (rx * rx) / c.I);
                v[i * 3 + 1] -= jn / c.m;
                v[i * 3 + 2] -= (jn * rx) / c.I;
                const vt = v[i * 3] - v[i * 3 + 2] * ry;
                let jt = -vt / (1 / c.m + (ry * ry) / c.I);
                jt = clamp(jt, -0.5 * jn, 0.5 * jn);
                v[i * 3] += jt / c.m;
                v[i * 3 + 2] -= (jt * ry) / c.I;
              }
            }
            if (x < walls[0] || x > walls[1]) {
              const vpx = v[i * 3] - v[i * 3 + 2] * ry;
              if ((x < walls[0] && vpx < 0) || (x > walls[1] && vpx > 0)) {
                v[i * 3] = -v[i * 3] * 0.3;
                v[i * 3 + 2] *= 0.6;
              }
              S.cur[i * 3] += x < walls[0] ? walls[0] - x : walls[1] - x;
            }
          }
          if (deepest > 0) {
            S.cur[i * 3 + 1] -= deepest;
            // (on the ground it scrapes and stops rolling: a shard isn't a wheel)
            v[i * 3] *= Math.exp(-2.5 * STEP);
            v[i * 3 + 2] *= Math.exp(-7 * STEP);
          }
        }
        // (resting: once it has barely moved for a moment it sleeps where it lies)
        // (a resting piece still gains a step's fall each step before the ground stops it: allow for that)
        const slow = Math.hypot(v[i * 3], v[i * 3 + 1]) < 9 && Math.abs(v[i * 3 + 2]) < 0.9;
        sleep[i] = slow ? sleep[i] + STEP : 0;
        if (sleep[i] > 0.4) v[i * 3] = v[i * 3 + 1] = v[i * 3 + 2] = 0;
      }
    },
    kick(p, fx) {
      if (!broken) B.nudge(p, fx);
    },
    pose(u = B.W?.u ?? 0) {
      const d = [];
      for (let k = 0; k < maxDust; k++) if (dAge[k] >= 0 && dAge[k] <= 1) d.push({ x: dust.at(k * 3, u), y: dust.at(k * 3 + 1, u), r: dust.at(k * 3 + 2, u), alpha: clamp(dAge[k] / 0.08, 0, 1) * (1 - dAge[k]) * 0.8 });
      if (!broken) {
        const a = S.at(np * 3, u);
        return { whole: { a, pivot: [o.x + (a >= 0 ? 1 : -1) * w * 0.3, o.y] }, outline, pieces: [], dust: d };
      }
      return { whole: null, outline, pieces: cut.map((c, i) => ({ x: S.at(i * 3, u), y: S.at(i * 3 + 1, u), a: S.at(i * 3 + 2, u), poly: c.local, cx: c.cx, cy: c.cy })), dust: d };
    },
    reset() {
      broken = false;
      S.zero();
      v.fill(0);
      sleep.fill(0);
      wv = 0;
      dAge.fill(9);
    },
    settled(eps = 0.01) {
      if (!broken) return Math.abs(wv) < eps * 4 && Math.abs(S.cur[np * 3]) < eps;
      for (let i = 0; i < np; i++) if (sleep[i] <= 0.4) return false;
      return true;
    },
    finite() {
      return finite(S.cur) && finite(v);
    },
    // (the lowest point of each piece, for the checks: never under the ground)
    lowest() {
      return cut.map((c, i) => {
        const a = S.cur[i * 3 + 2];
        let lo = -Infinity;
        for (const [lx, ly] of c.local) lo = Math.max(lo, S.cur[i * 3 + 1] + lx * Math.sin(a) + ly * Math.cos(a));
        return lo;
      });
    },
    count: np,
  };
  return B;
}
