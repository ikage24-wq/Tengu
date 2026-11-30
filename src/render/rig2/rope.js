// Rig 2's world toolkit: ropes (docs/rigging.md sections 11, 11b and 17). Verlet points joined by distance
// constraints (Jakobsen), solved a few times a step with XPBD's compliance so a rope's stretch doesn't
// change with the step or the number of passes; pinned ends (a pin may ride something that moves); gravity,
// the room's wind, people pushing through, loads (whoever stands on a bridge) and kicks. After the solve a
// last pass makes sure no segment is ever longer than its rest length times (1 + stretch): a rope never
// stretches past its limit, whatever the load or a lag spike does. On the world's fixed clock (props.js),
// eased between steps for drawing.
//
//   makeRopes()      the solver: strands (chains of points) and links between any two points
//   makeRope         one strand: chains, vines, a hanging rope (pinned at one end or both)
//   makeBridge       a rope bridge: a deck of planks riding its rope, a handrail, hangers between; the
//                    planks dip under whoever stands on them; bridge.surfaceAt(x) to stand on it
//   makeLine         a washing line, with clothes pegged on it (their weight sags the line)
//   makeCurtain      curtains (strands hung from a rod, held side by side) that stir in drafts and part
//                    as someone walks through; flags with makeFlag (two edges held apart)
// (Curtains and flags are chains for now; the cloth simulation, rig2/cloth.js, takes them over later.)
import { STEP, clamp, lerp, track, finite, noise1 } from './props.js';

export function makeRopes(o = {}) {
  const gravity = o.gravity ?? 420;
  const iters = o.iters ?? 10;
  const stretch = o.stretch ?? 0.06;
  const maxN = o.max ?? 256;
  const X = track(maxN * 2);
  const old = new Float64Array(maxN * 2);
  const wInv = new Float64Array(maxN);
  const sail = new Float64Array(maxN);
  const damp = new Float64Array(maxN);
  const push = new Float64Array(maxN);
  const lx = new Float64Array(maxN);
  const ly = new Float64Array(maxN);
  const pins = [];
  const strands = [];
  // (each point's strand and place in it, for the pushes that must keep within the rope's limit)
  const sOf = new Int32Array(maxN);
  const kOf = new Int32Array(maxN);
  let pushing = false;
  let quiet = 0;
  // constraints: i, j, rest length, kind (0 both ways, 1 only pulls: a hanger, 2 joined: a peg), compliance
  const C = { i: [], j: [], len: [], kind: [], comp: [], lam: [] };
  let n = 0;
  // People pushing through: a walker's body is a rounded capsule from their feet to the top of their head;
  // points inside go out of it the shortest way (so a curtain parts round them and slides over their
  // head and shoulders as they pass, never caught in front of them). The last push only goes as far as
  // the rope can reach without passing its limit.
  function pushOut(W, last) {
    const P = X.cur;
    for (const wk of W.walkers) {
      const r = wk.r ?? 8;
      const h = wk.h ?? 40;
      for (let k = 0; k < n; k++) {
        if (!push[k] || !wInv[k]) continue;
        const q = k * 2;
        const rr = r * push[k];
        const x = P[q];
        const y = P[q + 1];
        if (y > wk.y || y < wk.y - h - rr) continue;
        // (nearest point on the capsule's spine, from just above the feet to the crown)
        const cy = clamp(y, wk.y - h + rr, wk.y - rr * 0.5);
        let dx = x - wk.x;
        let dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rr) continue;
        if (d < 1e-6) {
          dx = (kOf[k] & 1) * 2 - 1;
          dy = 0;
        }
        const s = rr / Math.max(1e-6, Math.hypot(dx, dy));
        const wx = wk.x + dx * s;
        const wy = cy + dy * s;
        if (!last) {
          P[q] = wx;
          P[q + 1] = wy;
          continue;
        }
        const st = strands[sOf[k]];
        const j = kOf[k];
        const okAt = (ax, ay) => {
          for (const [a, sg] of [[k - 1, j - 1], [k + 1, j]]) {
            if (sg < 0 || sg >= st.n - 1) continue;
            if (Math.hypot(P[a * 2] - ax, P[a * 2 + 1] - ay) > st.rest[sg] * (1 + stretch)) return false;
          }
          return true;
        };
        if (okAt(wx, wy)) {
          P[q] = wx;
          P[q + 1] = wy;
        } else {
          let lo = 0;
          let hi = 1;
          for (let it = 0; it < 10; it++) {
            const m = (lo + hi) / 2;
            if (okAt(lerp(x, wx, m), lerp(y, wy, m))) lo = m;
            else hi = m;
          }
          P[q] = lerp(x, wx, lo);
          P[q + 1] = lerp(y, wy, lo);
        }
      }
    }
  }
  const S = {
    X,
    wInv,
    strands,
    get count() {
      return n;
    },
    // A strand of points from `pts` (or a line from `from` to `to` in `n` points, sagging `sag` px in the
    // middle); pins: { index: [x, y] or () => [x, y] } ('last' for the end); per strand: mass, compliance,
    // sail (wind), damping (1/s), push (how far a walker's body shoves it aside, 0: not at all).
    strand(p) {
      let pts = p.pts;
      if (!pts) {
        const [x0, y0] = p.from;
        const [x1, y1] = p.to;
        const m = p.n ?? 10;
        pts = [];
        for (let k = 0; k < m; k++) {
          const t = k / (m - 1);
          pts.push([lerp(x0, x1, t), lerp(y0, y1, t) + 4 * (p.sag ?? 0) * t * (1 - t)]);
        }
      }
      const i0 = n;
      const m = pts.length;
      if (n + m > maxN) throw new Error('rope: too many points');
      for (let k = 0; k < m; k++) {
        const q = (n + k) * 2;
        X.cur[q] = X.prev[q] = old[q] = pts[k][0];
        X.cur[q + 1] = X.prev[q + 1] = old[q + 1] = pts[k][1];
        wInv[n + k] = 1 / (p.mass ?? 1);
        sail[n + k] = p.sail ?? 0.3;
        damp[n + k] = Math.exp(-(p.damping ?? 0.9) * STEP);
        push[n + k] = p.push ?? 0;
        sOf[n + k] = strands.length;
        kOf[n + k] = k;
      }
      if (p.push) pushing = true;
      n += m;
      // (rest lengths: as placed, or the strand's whole `length` shared out)
      const rest = new Float64Array(m - 1);
      for (let k = 0; k < m - 1; k++) rest[k] = p.length ? p.length / (m - 1) : Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
      for (let k = 0; k < m - 1; k++) S.link(i0 + k, i0 + k + 1, rest[k], 0, p.compliance ?? 0);
      const st = { i0, n: m, rest, start: pts.map((q) => [...q]) };
      strands.push(st);
      for (const [key, target] of Object.entries(p.pins ?? {})) S.pin(key === 'last' ? i0 + m - 1 : i0 + Number(key), target);
      return st;
    },
    link(i, j, len, kind = 0, comp = 0) {
      C.i.push(i);
      C.j.push(j);
      C.len.push(len);
      C.kind.push(kind);
      C.comp.push(comp);
      C.lam.push(0);
    },
    pin(i, target) {
      pins.push({ i, target, w: wInv[i] || 1 });
      wInv[i] = 0;
      const [x, y] = typeof target === 'function' ? target() : target;
      X.cur[i * 2] = X.prev[i * 2] = old[i * 2] = x;
      X.cur[i * 2 + 1] = X.prev[i * 2 + 1] = old[i * 2 + 1] = y;
    },
    unpin(i) {
      const k = pins.findIndex((p) => p.i === i);
      if (k >= 0) {
        wInv[i] = pins[k].w;
        pins.splice(k, 1);
      }
    },
    // A force on a point this step (as a weight: a mass of 1 under ay px/s^2), e.g. someone standing there.
    load(i, fx, fy) {
      lx[i] += fx * wInv[i];
      ly[i] += fy * wInv[i];
    },
    // A kick: a sudden speed (px/s) on a point.
    kick(i, vx, vy) {
      if (!wInv[i]) return;
      old[i * 2] -= vx * STEP;
      old[i * 2 + 1] -= vy * STEP;
    },
    save() {
      X.save();
    },
    step(W) {
      const P = X.cur;
      for (const p of pins) {
        const [x, y] = typeof p.target === 'function' ? p.target() : p.target;
        P[p.i * 2] = old[p.i * 2] = x;
        P[p.i * 2 + 1] = old[p.i * 2 + 1] = y;
      }
      // Verlet: on at its own speed (damped), plus gravity, wind and loads.
      for (let k = 0; k < n; k++) {
        if (!wInv[k]) continue;
        const q = k * 2;
        const x = P[q];
        const y = P[q + 1];
        const vx = (x - old[q]) * damp[k];
        const vy = (y - old[q + 1]) * damp[k];
        old[q] = x;
        old[q + 1] = y;
        const ax = (sail[k] ? sail[k] * W.windAt(x, y) : 0) + lx[k];
        const ay = gravity + ly[k];
        P[q] = x + vx + ax * STEP * STEP;
        P[q + 1] = y + vy + ay * STEP * STEP;
      }
      lx.fill(0, 0, n);
      ly.fill(0, 0, n);
      // The constraints, a few passes (XPBD: each one's push builds up over the passes, with compliance).
      const m = C.i.length;
      for (let c = 0; c < m; c++) C.lam[c] = 0;
      for (let it = 0; it < iters; it++) {
        for (let c = 0; c < m; c++) {
          const i = C.i[c];
          const j = C.j[c];
          const wi = wInv[i];
          const wj = wInv[j];
          if (wi + wj === 0) continue;
          const dx = P[j * 2] - P[i * 2];
          const dy = P[j * 2 + 1] - P[i * 2 + 1];
          if (C.kind[c] === 2) {
            // (joined: both to their weighted middle)
            P[i * 2] += (dx * wi) / (wi + wj);
            P[i * 2 + 1] += (dy * wi) / (wi + wj);
            P[j * 2] -= (dx * wj) / (wi + wj);
            P[j * 2 + 1] -= (dy * wj) / (wi + wj);
            continue;
          }
          const d = Math.hypot(dx, dy);
          if (d < 1e-9) continue;
          const err = d - C.len[c];
          if (C.kind[c] === 1 && err <= 0) continue;
          const at = C.comp[c] / (STEP * STEP);
          const dl = (-err - at * C.lam[c]) / (wi + wj + at);
          C.lam[c] += dl;
          const nx = dx / d;
          const ny = dy / d;
          P[i * 2] -= wi * dl * nx;
          P[i * 2 + 1] -= wi * dl * ny;
          P[j * 2] += wj * dl * nx;
          P[j * 2 + 1] += wj * dl * ny;
        }
        // (people pushing through, inside the passes so the rope finds its way round them)
        if (pushing) pushOut(W, false);
      }
      S.cap();
      // (and last: out of their bodies as far as the rope's limit allows)
      if (pushing) pushOut(W, true);
      let fast = 0;
      for (let k = 0; k < n; k++) if (wInv[k]) fast = Math.max(fast, Math.hypot(P[k * 2] - old[k * 2], P[k * 2 + 1] - old[k * 2 + 1]) / STEP);
      quiet = fast < 0.6 ? quiet + STEP : 0;
    },
    // No segment longer than its limit: swept along each strand from both ends until all are within.
    cap() {
      const P = X.cur;
      for (const st of strands) {
        for (let pass = 0; pass < 8; pass++) {
          let moved = false;
          for (let k = 0; k < st.n - 1; k++) moved = fix(st, k, true) || moved;
          for (let k = st.n - 2; k >= 0; k--) moved = fix(st, k, false) || moved;
          if (!moved) break;
        }
        if (fits(st)) continue;
        // (still too long somewhere after the sweeps, only ever after something absurd: one sweep from
        // the free end's far side always settles a strand held at one end or none; one held at both ends
        // is eased toward the straight line between its pins until every segment fits)
        const pinA = !wInv[st.i0];
        const pinB = !wInv[st.i0 + st.n - 1];
        if (!pinB) for (let k = 0; k < st.n - 1; k++) fix(st, k, true);
        else if (!pinA) for (let k = st.n - 2; k >= 0; k--) fix(st, k, false);
        else straighten(st);
      }
      function fits(st) {
        for (let k = 0; k < st.n - 1; k++) {
          const a = (st.i0 + k) * 2;
          if (Math.hypot(P[a + 2] - P[a], P[a + 3] - P[a + 1]) > st.rest[k] * (1 + stretch) * (1 + 1e-12)) return false;
        }
        return true;
      }
      function straighten(st) {
        const a = st.i0 * 2;
        const b = (st.i0 + st.n - 1) * 2;
        const from = Array.from({ length: st.n * 2 }, (_, k) => P[a + k]);
        let lo = 0;
        let hi = 1;
        const put = (s) => {
          for (let k = 1; k < st.n - 1; k++) {
            const t = k / (st.n - 1);
            P[a + k * 2] = lerp(from[k * 2], lerp(P[a], P[b], t), s);
            P[a + k * 2 + 1] = lerp(from[k * 2 + 1], lerp(P[a + 1], P[b + 1], t), s);
          }
        };
        for (let it = 0; it < 14; it++) {
          const s = (lo + hi) / 2;
          put(s);
          if (fits(st)) hi = s;
          else lo = s;
        }
        put(hi);
      }
      function fix(st, k, fwd) {
        const a = st.i0 + k;
        const b = a + 1;
        const L = st.rest[k] * (1 + stretch);
        const dx = P[b * 2] - P[a * 2];
        const dy = P[b * 2 + 1] - P[a * 2 + 1];
        const d = Math.hypot(dx, dy);
        if (d <= L * (1 + 1e-12)) return false;
        let mover = fwd ? b : a;
        let still = fwd ? a : b;
        if (!wInv[mover]) {
          if (!wInv[still]) return false;
          [mover, still] = [still, mover];
        }
        const ux = (P[mover * 2] - P[still * 2]) / d;
        const uy = (P[mover * 2 + 1] - P[still * 2 + 1]) / d;
        P[mover * 2] = P[still * 2] + ux * L;
        P[mover * 2 + 1] = P[still * 2 + 1] + uy * L;
        return true;
      }
    },
    // The worst stretch now (1.0: at rest length), for the checks.
    worst() {
      let w = 0;
      for (const st of strands)
        for (let k = 0; k < st.n - 1; k++) {
          const a = (st.i0 + k) * 2;
          w = Math.max(w, Math.hypot(X.cur[a + 2] - X.cur[a], X.cur[a + 3] - X.cur[a + 1]) / st.rest[k]);
        }
      return w;
    },
    stretchLimit: stretch,
    point(i, u = 0) {
      return [X.at(i * 2, u), X.at(i * 2 + 1, u)];
    },
    pts(st, u = 0) {
      const out = [];
      for (let k = 0; k < st.n; k++) out.push(S.point(st.i0 + k, u));
      return out;
    },
    reset() {
      for (const st of strands)
        for (let k = 0; k < st.n; k++) {
          const q = (st.i0 + k) * 2;
          X.cur[q] = X.prev[q] = old[q] = st.start[k][0];
          X.cur[q + 1] = X.prev[q + 1] = old[q + 1] = st.start[k][1];
        }
      for (const p of pins) {
        const [x, y] = typeof p.target === 'function' ? p.target() : p.target;
        X.cur[p.i * 2] = X.prev[p.i * 2] = old[p.i * 2] = x;
        X.cur[p.i * 2 + 1] = X.prev[p.i * 2 + 1] = old[p.i * 2 + 1] = y;
      }
      lx.fill(0);
      ly.fill(0);
      quiet = 1;
    },
    // At rest: every point's speed under a hair's breadth a step.
    // (and has been for a moment: the top of a swing is still for an instant too)
    settled(eps = 0.01) {
      if (quiet < 0.25) return false;
      for (let k = 0; k < n; k++) {
        if (!wInv[k]) continue;
        if (Math.hypot(X.cur[k * 2] - old[k * 2], X.cur[k * 2 + 1] - old[k * 2 + 1]) / STEP > eps * 60) return false;
      }
      return true;
    },
    finite() {
      return finite(X.cur.subarray(0, n * 2));
    },
  };
  return S;
}

// A world prop around a solver: steps it, eases it, and lets a world shake kick it.
function ropeProp(kind, S, extra = {}) {
  const P = {
    kind,
    S,
    save() {
      S.save();
    },
    step(W) {
      extra.before?.(W);
      S.step(W);
      extra.after?.(W);
    },
    reset() {
      S.reset();
      extra.reset?.();
    },
    settled(eps) {
      return S.settled(eps);
    },
    finite() {
      return S.finite();
    },
    kick(power, fromX) {
      for (let k = 0; k < S.count; k++) S.kick(k, (Math.sign(S.X.cur[k * 2] - (fromX ?? -1e9)) || 1) * power * 0.3, -power * 0.15);
    },
    ...extra.api,
  };
  return P;
}

// One strand: a chain (heavy, stiff), a vine (light, pushed aside by passers-by), a hanging rope.
//   o: { from, to | pts, n, sag, pins (default: the first point), mass, sail, damping, push, length }
export function makeRope(o) {
  const S = makeRopes({ gravity: o.gravity, iters: o.iters ?? 8, stretch: o.stretch, max: (o.n ?? o.pts?.length ?? 10) + 2 });
  const st = S.strand({ pins: { 0: o.from ?? o.pts[0] }, ...o });
  const P = ropeProp(o.kind ?? 'rope', S, {
    api: {
      pts: (u = P.W?.u ?? 0) => S.pts(st, u),
      worst: () => S.worst(),
    },
  });
  P.x = (o.from ?? o.pts[0])[0];
  P.y = (o.from ?? o.pts[0])[1];
  P.strand = st;
  return P;
}

// A rope bridge from (x0, y0) to (x1, y1): `planks` planks on a deck rope sagging `sag` px, a handrail `rail`
// px above it (sagging `railSag`), hangers between them that only pull (so a dipping deck drags the rail
// down with it). Walkers standing on it press its planks down by their weight (`weight` in their input,
// unless `air`); bridge.stomp(x, power) is a landing. bridge.surfaceAt(x) is where to stand.
export function makeBridge(o) {
  const n = (o.planks ?? 12) + 1;
  const span = Math.hypot(o.x1 - o.x0, o.y1 - o.y0);
  const sag = o.sag ?? 9;
  const railH = o.rail ?? 22;
  const railSag = o.railSag ?? 6;
  const S = makeRopes({ gravity: o.gravity ?? 420, iters: o.iters ?? 12, stretch: o.stretch ?? 0.06, max: n * 2 + 4 });
  const deckLen = span + (8 * sag * sag) / (3 * span);
  const plank = o.plankMass ?? 0.35;
  const deck = S.strand({ from: [o.x0, o.y0], to: [o.x1, o.y1], n, sag, length: deckLen, mass: plank, compliance: o.give ?? 0.00012, sail: 0.04, damping: 1.6, pins: { 0: [o.x0, o.y0], last: [o.x1, o.y1] } });
  const railLen = span + (8 * railSag * railSag) / (3 * span);
  const rail = S.strand({ from: [o.x0, o.y0 - railH], to: [o.x1, o.y1 - railH], n, sag: railSag, length: railLen, mass: 0.25, compliance: 0.00002, sail: 0.12, damping: 1.2, pins: { 0: [o.x0, o.y0 - railH], last: [o.x1, o.y1 - railH] } });
  // (hangers: as long as the gap between rail and deck at rest)
  for (let k = 1; k < n - 1; k++) {
    const t = k / (n - 1);
    const gap = railH + 4 * (sag - railSag) * t * (1 - t);
    S.link(rail.i0 + k, deck.i0 + k, gap, 1, 0);
  }
  const loadG = o.loadG ?? 3500;
  const deckAt = (x, P = S.X.cur) => {
    // (the segment under x, and how far along it)
    for (let k = 0; k < n - 1; k++) {
      const a = (deck.i0 + k) * 2;
      const xa = P[a];
      const xb = P[a + 2];
      if (x >= xa && x <= xb) return [k, (x - xa) / Math.max(1e-6, xb - xa)];
    }
    return null;
  };
  const B = ropeProp('bridge', S, {
    before(W) {
      for (const k of W.walkers) {
        if (k.air) continue;
        const hit = deckAt(k.x);
        if (!hit) continue;
        const [s, t] = hit;
        const a = deck.i0 + s;
        const ys = lerp(S.X.cur[a * 2 + 1], S.X.cur[a * 2 + 3], t);
        if (Math.abs(k.y - ys) > (o.standGap ?? 12)) continue;
        const wt = (k.weight ?? 1) * loadG;
        S.load(a, 0, wt * (1 - t));
        S.load(a + 1, 0, wt * t);
      }
    },
    api: {
      deck,
      rail,
      // Where the planks' tops are under x now (eased for drawing; u = 1: the newest step).
      surfaceAt(x, u = B.W?.u ?? 0) {
        if (x <= o.x0) return o.y0;
        if (x >= o.x1) return o.y1;
        const pts = S.pts(deck, u);
        for (let k = 0; k < n - 1; k++) if (x >= pts[k][0] && x <= pts[k + 1][0]) return lerp(pts[k][1], pts[k + 1][1], (x - pts[k][0]) / Math.max(1e-6, pts[k + 1][0] - pts[k][0]));
        return lerp(o.y0, o.y1, (x - o.x0) / (o.x1 - o.x0));
      },
      // A landing at x: a blow (as a speed given to a mass of 1, px/s) on the planks there.
      stomp(x, power) {
        const hit = deckAt(x);
        if (!hit) return;
        const [s, t] = hit;
        const a = deck.i0 + s;
        S.kick(a, 0, (power * (1 - t)) / plank / 2);
        S.kick(a + 1, 0, (power * t) / plank / 2);
      },
      deckPts: (u = B.W?.u ?? 0) => S.pts(deck, u),
      railPts: (u = B.W?.u ?? 0) => S.pts(rail, u),
      worst: () => S.worst(),
    },
  });
  B.x = (o.x0 + o.x1) / 2;
  B.y = o.y0;
  B.x0 = o.x0;
  B.x1 = o.x1;
  return B;
}

// A washing line from `from` to `to` with clothes pegged on it: each cloth two short strands hanging from
// its pegs, joined at the hem; their weight sags the line where they hang, and the wind lifts them.
//   o: { from, to, n, sag, clothes: [{ at (0..1 along), w, h }] }
export function makeLine(o) {
  const n = o.n ?? 14;
  const clothes = o.clothes ?? [];
  const S = makeRopes({ gravity: o.gravity ?? 380, iters: o.iters ?? 10, stretch: o.stretch ?? 0.05, max: n + clothes.length * 8 + 4 });
  const line = S.strand({ from: o.from, to: o.to, n, sag: o.sag ?? 6, mass: 0.6, compliance: 0.00003, sail: 0.25, damping: 1.1, pins: { 0: o.from, last: o.to } });
  const out = [];
  for (const c of clothes) {
    const k0 = clamp(Math.round(c.at * (n - 1)), 1, n - 2);
    const k1 = clamp(k0 + Math.max(1, Math.round((c.w ?? 10) / (Math.hypot(o.to[0] - o.from[0], o.to[1] - o.from[1]) / (n - 1)))), 1, n - 2);
    const [ax, ay] = S.point(line.i0 + k0);
    const [bx, by] = S.point(line.i0 + k1);
    const h = c.h ?? 12;
    const L = S.strand({ from: [ax, ay], to: [ax, ay + h], n: 4, mass: 0.35, sail: c.sail ?? 2.4, damping: 1.4 });
    const R = S.strand({ from: [bx, by], to: [bx, by + h], n: 4, mass: 0.35, sail: c.sail ?? 2.4, damping: 1.4 });
    S.link(L.i0, line.i0 + k0, 0, 2);
    S.link(R.i0, line.i0 + k1, 0, 2);
    // (held apart across, hem to hem, so it hangs as a piece of cloth; corner to corner only loosely, so it
    // can lean and swing as a piece but never fold flat)
    for (let k = 0; k < 4; k++) S.link(L.i0 + k, R.i0 + k, Math.hypot(bx - ax, by - ay), 0, 0.0002);
    S.link(L.i0, R.i0 + 3, Math.hypot(bx - ax, h) * 1.3, 1);
    S.link(R.i0, L.i0 + 3, Math.hypot(bx - ax, h) * 1.3, 1);
    out.push({ L, R, c });
  }
  const P = ropeProp('line', S, {
    api: {
      line,
      clothes: out,
      linePts: (u = P.W?.u ?? 0) => S.pts(line, u),
      clothPts: (u = P.W?.u ?? 0) => out.map((q) => ({ left: S.pts(q.L, u), right: S.pts(q.R, u), c: q.c })),
      worst: () => S.worst(),
    },
  });
  P.x = (o.from[0] + o.to[0]) / 2;
  P.y = (o.from[1] + o.to[1]) / 2;
  return P;
}

// Curtains: `strands` chains hung from a rod between x0 and x1 at y, `h` long, held side by side (they may
// bunch, never spread apart); drafts lift them, someone walking through parts them (push), they settle.
export function makeCurtain(o) {
  const ns = o.strands ?? 6;
  const np = o.pts ?? 7;
  const S = makeRopes({ gravity: o.gravity ?? 360, iters: o.iters ?? 8, stretch: o.stretch ?? 0.05, max: ns * np + 4 });
  const gap = (o.x1 - o.x0) / (ns - 1);
  const list = [];
  for (let s = 0; s < ns; s++) {
    const x = o.x0 + gap * s;
    list.push(S.strand({ from: [x, o.y], to: [x, o.y + o.h], n: np, mass: 0.4, sail: o.sail ?? 1.4, damping: o.damping ?? 2.2, push: o.push ?? 1.1, pins: { 0: [x, o.y] } }));
  }
  for (let s = 0; s < ns - 1; s++) for (let k = 1; k < np; k++) S.link(list[s].i0 + k, list[s + 1].i0 + k, gap * 1.08, 1);
  const P = ropeProp('curtain', S, {
    api: {
      strands: list,
      pts: (u = P.W?.u ?? 0) => list.map((st) => S.pts(st, u)),
      worst: () => S.worst(),
    },
  });
  P.x = (o.x0 + o.x1) / 2;
  P.y = o.y + o.h / 2;
  return P;
}

// A flag on a pole at (x, y): two edges (top and bottom, `h` apart) of `pts` points flying `w` px out, held
// apart by cross links; light cloth that catches the wind, so a breeze holds it out and it droops down the
// pole when the air is still (free to lean: only its width is held, not its shape).
export function makeFlag(o) {
  const np = o.pts ?? 7;
  const S = makeRopes({ gravity: o.gravity ?? 130, iters: o.iters ?? 8, stretch: 0.04, max: np * 2 + 4 });
  const dir = o.dir ?? 1;
  const top = S.strand({ from: [o.x, o.y], to: [o.x + dir * o.w, o.y], n: np, mass: 0.3, sail: o.sail ?? 5, damping: 1.4, pins: { 0: [o.x, o.y] } });
  const bot = S.strand({ from: [o.x, o.y + o.h], to: [o.x + dir * o.w * (o.pennant ? 0.4 : 1), o.y + (o.pennant ? o.h * 0.5 : o.h)], n: np, mass: 0.3, sail: o.sail ?? 5, damping: 1.4, pins: { 0: [o.x, o.y + o.h] } });
  for (let k = 1; k < np; k++) {
    const a = S.point(top.i0 + k);
    const b = S.point(bot.i0 + k);
    S.link(top.i0 + k, bot.i0 + k, Math.hypot(a[0] - b[0], a[1] - b[1]), 0, 0.0004);
  }
  const P = ropeProp('flag', S, {
    api: {
      top,
      bot,
      edges: (u = P.W?.u ?? 0) => [S.pts(top, u), S.pts(bot, u)],
      worst: () => S.worst(),
    },
  });
  P.x = o.x;
  P.y = o.y;
  return P;
}

// (a tiny helper the drawing may use: a strand's points rippled by its own noise, for vines' leaves)
export const leafWobble = (seed, k, t) => noise1(seed + k * 13, t * 1.3) * 0.4;
