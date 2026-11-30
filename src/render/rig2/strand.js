// Rig 2 (docs/rigging.md sections 8 and 11b): long hair (ponytails, twin tails, braids, long back hair) as
// strands of points on the fixed 120 Hz clock. A few guide strands are simulated and the lock's drawn
// ribbon follows them (games simulate guides and fill in the rest). Bangs and short locks stay on rig2/
// hair.js's pendulum chains (they only stir).
//
//   import { makeStrands, drawLock, drawBraid } from '../rig2/strand.js';
//   const tail = makeStrands({
//     guides: [[[x, y], ...], ...],   // each guide's points at rest, root first (the strands' space, px, y
//                                     // down): a lock's middle and its two sides, or one for a braid
//     bone: 'head',                   // the bone the roots ride (default 'root')
//     fixed: 2,                       // how many points from the root ride the bone exactly (a tie)
//     collide: ['head', 'back'],      // the colliders it's kept out of; thick: its half-width there (px)
//     ...settings (below)
//   });
//   tail.bind(frame)                  // the rest pose's whole frame (or bind(bones, colliders); else the
//                                     // first step's); tail.restInside lists points drawn inside a collider
//   each frame:
//     tail.step(dt, { bones, colliders, origin, sx, wind })   // the same frame as rig2/cloth.js takes
//     tail.guide(k) -> [[x, y], ...]  // guide k now: carried on from the last step to this moment, its root
//                                     // exactly on the bone, never inside a collider
//   drawLock(ctx, tail, look, { width, profile, mode })   // the lock's ribbon from its guides
//   drawBraid(ctx, tail, look, { width, mode })            // a braid along its guide
//   tail.reset(), tail.preroll(frame, s), tail.record(), tail.bake(), tail.play(take | null), tail.settled(eps)
//
// The player's rule: hair is stiff and pinned; it stirs and never flops. So:
// - Inextensible by Dynamic Follow-the-Leader (Müller, Chentanez and Kim 2012): each point put back at its
//   segment's length from the one before, root first, and the correction fed back into the speeds (`follow`).
// - Held in its styled shape by shape matching (Han and Harada's local and global shape constraints, as
//   XPBD constraints so their stiffness doesn't change with the step): each joint's turn pulled toward its
//   drawn turn by an angle constraint over its three points, every point pushing back on the others (a pull
//   on the child alone is a follower force, and those flutter) (`style`, softening toward the tip,
//   `styleTip`), each point toward its drawn place on the bone
//   (`whole`, fading toward the tip, `wholeTip`); and no segment ever turns further than `limit` off its
//   styled way (`limitTip` at the tip): it never swings out past its drawn range.
// - The drawn shape is where it hangs: gravity is felt only as the head tips away from upright (`hang`:
//   it falls back toward world-down, as rig2/sway.js's hang), never as a sag. The head's real motion
//   through the world swings it (`inertia`), the air drags it (a run makes it trail), the room's wind
//   blows it (`wind`, gusting, seeded).
// - Kept outside the head and shoulders (circles and capsules, `thick` its own half-width; a point that gets
//   inside a capsule goes back out the side it came from). Pinched with no room at all, the body wins and
//   the tip is a touch short for a frame; it never jumps.
// Settings: gravity, hang, style, styleTip, whole, wholeTip (stiffness, 1/s^2), limit, limitTip (radians),
// damping (1/s against the body), air (1/s against the air), wind, gust, inertia (0..1), maxAcc (px/s^2:
// the strongest yank felt), maxSpeed (px/s, against the body), follow (DFTL's speed correction, 0..1),
// thick, substeps, teleport (px), seed. Deterministic; the output is in the strands' own space and only
// the drawers draw it, live.
import { STEP, ID, clamp, wrap, apply, mul, invert, angleOf, capped, lerpM, lerpBones, lerpCols, lerpWind, pushOut, sideOf, meet, makeClock, makeMotion, makeGust } from './clothkit.js';

export const STRAND_DEF = {
  gravity: 600,
  hang: 0.5,
  style: 900,
  styleTip: 500,
  whole: 220,
  wholeTip: 150,
  limit: 0.32,
  limitTip: 0.6,
  damping: 3.5,
  air: 1.6,
  wind: 1,
  gust: 0.35,
  inertia: 1,
  maxAcc: 3000,
  maxSpeed: 400,
  follow: 0.9,
  thick: 0.8,
  substeps: 2,
  teleport: 160,
  fixed: 1,
  seed: 1,
};
const AIR_REF = 2.5;

// A point put back at length L from the one before (px, py), out of the colliders it may not pass: pushed out
// and put back at its length a few times; if a pinch between two colliders still leaves it short, the
// nearest place close by on a collider's outline at its length that's clear of them all (within its range,
// `styled` way and `lim`, if there's such a place; hair never squashes, so in a pinch it bends past its
// range rather than shrink), never a jump; if there's none, the colliders win (a touch short until freed).
function keepOut(x, y, px, py, L, names, cols, pad, styled = null, lim = Math.PI, sd = null) {
  for (let k = 0; k < 3; k++) {
    let pushed = false;
    for (const cn of names) {
      const q = cols[cn] && pushOut(x, y, cols[cn], pad, sd?.[cn] ?? 0);
      if (!q) continue;
      x = q[0];
      y = q[1];
      pushed = true;
    }
    if (!pushed) return [x, y];
    if (k === 2) break;
    const ex = x - px;
    const ey = y - py;
    const e = Math.hypot(ex, ey) || 1;
    x = px + (ex / e) * L;
    y = py + (ey / e) * L;
  }
  if (Math.abs(Math.hypot(x - px, y - py) - L) < 1e-3) return [x, y];
  let best = null;
  let bd = Infinity;
  for (const cn of names) {
    if (!cols[cn]) continue;
    for (const q of meet(x, y, px, py, L, cols[cn], pad, true)) {
      const d = Math.hypot(q[0] - x, q[1] - y);
      if (d >= L * 0.6 || names.some((n) => cols[n] && pushOut(q[0], q[1], cols[n], pad - 1e-7, sd?.[n] ?? 0))) continue;
      // (out of its range counts as further away, so a place in range wins when there is one)
      const out = styled != null && Math.abs(wrap(Math.atan2(q[1] - py, q[0] - px) - styled)) > lim;
      if (d + (out ? L : 0) < bd) {
        bd = d + (out ? L : 0);
        best = q;
      }
    }
  }
  return best ?? [x, y];
}

// Follow the leader, one point: where it goes at its length L from the one before (px, py), within `lim` of
// its styled way, then out of the colliders (`names`). The range gives way to the body: if keeping to its
// range would put it inside a collider, it keeps the way it already has. `d` (and its index): the follow
// correction is written there, before the colliders, for the speeds.
function follow(x, y, px, py, L, styled, lim, names, cols, pad, sd = null, d = null, ix = 0) {
  const way = Math.atan2(y - py, x - px);
  const kept = styled + clamp(wrap(way - styled), -lim, lim);
  let q = [px + Math.cos(kept) * L, py + Math.sin(kept) * L];
  if (names && kept !== way && names.some((n) => cols[n] && pushOut(q[0], q[1], cols[n], pad, sd?.[n] ?? 0))) {
    const free = [px + Math.cos(way) * L, py + Math.sin(way) * L];
    if (!names.some((n) => cols[n] && pushOut(free[0], free[1], cols[n], pad, sd?.[n] ?? 0))) q = free;
  }
  if (d) {
    d[ix] = q[0] - x;
    d[ix + 1] = q[1] - y;
  }
  return names ? keepOut(q[0], q[1], px, py, L, names, cols, pad, styled, lim, sd) : q;
}

export function makeStrands(def) {
  const o = { ...STRAND_DEF, ...def };
  const S = Math.max(1, o.substeps | 0);
  const h = STEP / S;
  const name = o.bone ?? 'root';
  const F = Math.max(1, o.fixed | 0);
  const kOf = (K) => (K > 0 ? (h * h * K) / (1 + h * h * K) : 0);
  const G = def.guides.map((pts) => {
    const n = pts.length;
    const rest = new Float64Array(2 * n);
    pts.forEach(([px, py], i) => {
      rest[2 * i] = px;
      rest[2 * i + 1] = py;
    });
    const L = new Float64Array(n);
    for (let i = 1; i < n; i++) L[i] = Math.hypot(rest[2 * i] - rest[2 * i - 2], rest[2 * i + 1] - rest[2 * i - 1]);
    const u = (i) => (n > 1 ? i / (n - 1) : 0);
    const mix = (a, b, i) => a + (b - a) * u(i);
    return {
      n,
      rest,
      L,
      x: new Float64Array(2 * n),
      xp: new Float64Array(2 * n),
      xs: new Float64Array(2 * n),
      v: new Float64Array(2 * n),
      d: new Float64Array(2 * n),
      tA: new Float64Array(2 * n),
      tB: new Float64Array(2 * n),
      local: new Float64Array(2 * n),
      eq: new Float64Array(2 * n),
      way0: new Float64Array(n),
      // (each joint's XPBD compliance over h^2: its turn held like a spring of this stiffness on its segment's tip)
      aStyle: Float64Array.from({ length: n }, (_, i) => (i ? 1 / (Math.max(1e-6, mix(o.style, o.styleTip, i)) * L[i] * L[i] * h * h) : 0)),
      kW: Float64Array.from({ length: n }, (_, i) => kOf(mix(o.whole, o.wholeTip, i))),
      lim: Float64Array.from({ length: n }, (_, i) => mix(o.limit, o.limitTip, i)),
      thick: Float64Array.from({ length: n }, (_, i) => (typeof o.thick === 'function' ? o.thick(u(i)) : o.thick)),
      // (each point's side of each capsule it's kept out of, as it was at rest: its backstop)
      sides: Array.from({ length: n }, () => ({})),
    };
  });
  const clock = makeClock();
  const motion = makeMotion();
  const gust = makeGust(o.seed);
  let B0 = ID;
  let bound = false;
  let last = null;
  let colsPrev = null;
  let angPrev = null;
  // (the bone at the last step and the one before: the drawing is carried by its motion since)
  let Ms = ID;
  let Ms0 = ID;
  let count = 0;
  let take = null;
  let playing = null;
  let kPlay = 0;
  let now = null;
  const boneOf = (bones) => bones?.[name] ?? B0;

  const targets = (M, out, g) => {
    for (let i = 0; i < g.n; i++) {
      const [tx, ty] = apply(M, g.local[2 * i], g.local[2 * i + 1]);
      out[2 * i] = tx;
      out[2 * i + 1] = ty;
    }
  };
  function placeAt(frame) {
    const M = boneOf(frame?.bones);
    for (const g of G) {
      for (let i = 0; i < g.n; i++) {
        const [px, py] = apply(M, g.eq[2 * i], g.eq[2 * i + 1]);
        g.x[2 * i] = px;
        g.x[2 * i + 1] = py;
      }
      targets(M, g.tB, g);
      for (let i = 0; i < Math.min(F, g.n); i++) {
        g.x[2 * i] = g.tB[2 * i];
        g.x[2 * i + 1] = g.tB[2 * i + 1];
      }
      g.tA.set(g.tB);
      g.xp.set(g.x);
      g.v.fill(0);
    }
    angPrev = null;
    colsPrev = null;
    motion.reset();
    Ms = M;
    Ms0 = M;
  }

  function fixedStep(f, calm = false) {
    const sx = f.sx ?? 1;
    motion.step(f.origin ?? null);
    const V0 = f.origin ? motion.vel(sx) : [0, 0];
    const A0 = f.origin ? capped(motion.acc(sx), o.maxAcc) : [0, 0];
    const M = boneOf(f.bones);
    Ms0 = Ms;
    Ms = M;
    const angB = angleOf(M);
    const angA = angPrev ?? angB;
    const tip = wrap(angB - angleOf(B0));
    // (gravity only past the drawn shape: the head tipped by `tip`, the hair falls back toward world-down)
    const gx = o.gravity * o.hang * Math.sin(tip);
    const gy = o.gravity * o.hang * (1 - Math.cos(tip));
    const colsB = f.colliders ?? null;
    const colsA = colsPrev ?? colsB;
    const w = lerpWind(f.wind, f.wind, 0);
    const Wx = sx * w[0] * o.wind;
    const Wy = w[1] * o.wind;
    const wl = Math.hypot(Wx, Wy);
    const ux = wl > 0 ? Wx / wl : 1;
    const uy = wl > 0 ? Wy / wl : 0;
    const keep = Math.exp(-(calm ? 14 : o.damping) * h);
    const air = calm ? 0 : 1 - Math.exp(-o.air * h);
    for (const g of G) {
      g.xp.set(g.x);
      targets(M, g.tB, g);
    }
    for (let s = 1; s <= S; s++) {
      const u = s / S;
      const t = (count + u) * STEP;
      const ang = angA + wrap(angB - angA) * u;
      const cols = colsB && colsA !== colsB ? lerpCols(colsA, colsB, u) : colsB;
      for (const g of G) {
        const { n, x, xs, v, d, tA, tB, L, way0, aStyle, kW, lim, thick } = g;
        // Move: the root points with the bone, the rest by their speed and the forces.
        for (let i = 0; i < n; i++) {
          const ix = 2 * i;
          xs[ix] = x[ix];
          xs[ix + 1] = x[ix + 1];
          d[ix] = 0;
          d[ix + 1] = 0;
          if (i < F) {
            x[ix] = tA[ix] + (tB[ix] - tA[ix]) * u;
            x[ix + 1] = tA[ix + 1] + (tB[ix + 1] - tA[ix + 1]) * u;
            continue;
          }
          v[ix] += (gx - A0[0] * o.inertia) * h;
          v[ix + 1] += (gy - A0[1] * o.inertia) * h;
          x[ix] += v[ix] * h;
          x[ix + 1] += v[ix + 1] * h;
        }
        // The whole shape: each point toward its drawn place on the bone (strong at the root, fading).
        for (let i = F; i < n; i++) {
          const k = kW[i];
          if (!k) continue;
          const ix = 2 * i;
          x[ix] += (tA[ix] + (tB[ix] - tA[ix]) * u - x[ix]) * k;
          x[ix + 1] += (tA[ix + 1] + (tB[ix + 1] - tA[ix + 1]) * u - x[ix + 1]) * k;
        }
        // Each joint's turn toward its drawn turn, root first: an XPBD angle constraint over the joint's
        // three points (the first joint's parent is the bone itself). Every point it moves pushes back on the
        // others, so it never feeds energy into a flutter (a pull on the child alone, toward its parent's way,
        // is a follower force, and those flutter).
        for (let i = Math.max(1, F); i < n; i++) {
          const ix = 2 * i;
          const wx = x[ix] - x[ix - 2];
          const wy = x[ix + 1] - x[ix - 1];
          const w2 = wx * wx + wy * wy;
          if (w2 < 1e-12) continue;
          const gcx = -wy / w2;
          const gcy = wx / w2;
          const aS = aStyle[i];
          if (i === 1) {
            const Cv = wrap(Math.atan2(wy, wx) - (ang + way0[1]));
            const lam = -Cv / (gcx * gcx + gcy * gcy + aS);
            x[ix] += gcx * lam;
            x[ix + 1] += gcy * lam;
            continue;
          }
          const ux = x[ix - 2] - x[ix - 4];
          const uy = x[ix - 1] - x[ix - 3];
          const u2 = ux * ux + uy * uy;
          if (u2 < 1e-12) continue;
          const gax = -uy / u2;
          const gay = ux / u2;
          const gbx = -gax - gcx;
          const gby = -gay - gcy;
          const wa = i - 2 >= F ? 1 : 0;
          const wb = i - 1 >= F ? 1 : 0;
          const Cv = wrap(Math.atan2(ux * wy - uy * wx, ux * wx + uy * wy) - (way0[i] - way0[i - 1]));
          const lam = -Cv / (wa * (gax * gax + gay * gay) + wb * (gbx * gbx + gby * gby) + gcx * gcx + gcy * gcy + aS);
          x[ix - 4] += wa * gax * lam;
          x[ix - 3] += wa * gay * lam;
          x[ix - 2] += wb * gbx * lam;
          x[ix - 1] += wb * gby * lam;
          x[ix] += gcx * lam;
          x[ix + 1] += gcy * lam;
        }
        // Follow the leader, root first: each point within its limit of its styled way and back at its
        // length from the one before (that correction remembered for the speeds), then out of anything
        // it may not pass (and back to its length, a few times; the collision has the last word).
        for (let i = Math.max(1, F); i < n; i++) {
          const ix = 2 * i;
          const bx = x[ix];
          const by = x[ix + 1];
          const q = follow(bx, by, x[ix - 2], x[ix - 1], L[i], ang + way0[i], lim[i], cols && o.collide, cols, thick[i], g.sides[i], d, ix);
          x[ix] = q[0];
          x[ix + 1] = q[1];
          // (its side of each capsule, learnt while it's outside: if it gets inside, it goes back out that way)
          if (cols && o.collide) for (const cn of o.collide) if (cols[cn]?.length > 3 && !pushOut(q[0], q[1], cols[cn], thick[i], g.sides[i][cn] ?? 0)) g.sides[i][cn] = sideOf(q[0], q[1], cols[cn]);
        }
        // Speeds (DFTL: less the next point's correction), a little lost to the body and the air.
        for (let i = F; i < n; i++) {
          const ix = 2 * i;
          let vx = (x[ix] - xs[ix]) / h;
          let vy = (x[ix + 1] - xs[ix + 1]) / h;
          if (i + 1 < n) {
            vx -= (o.follow * d[ix + 2]) / h;
            vy -= (o.follow * d[ix + 3]) / h;
          }
          vx *= keep;
          vy *= keep;
          if (air > 0) {
            let ax = Wx / AIR_REF;
            let ay = Wy / AIR_REF;
            if (wl > 0 && o.gust > 0) {
              const gk = 1 + o.gust * gust.gust(t, x[ix] * ux + x[ix + 1] * uy);
              ax *= gk;
              ay *= gk;
            }
            vx -= (vx + V0[0] - ax) * air;
            vy -= (vy + V0[1] - ay) * air;
          }
          const sp = Math.hypot(vx, vy);
          const k = sp > o.maxSpeed ? o.maxSpeed / sp : 1;
          v[ix] = vx * k;
          v[ix + 1] = vy * k;
        }
      }
    }
    for (const g of G) g.tA.set(g.tB);
    angPrev = angB;
    colsPrev = colsB;
    count++;
    if (take) take.push(snapshot());
  }
  const snapshot = () => ({ x: G.map((g) => Float64Array.from(g.x)), M: Ms });

  // (bind(bones, colliders), or bind(frame) with the rest pose's whole frame: then the first steps ease
  // from it, the body's motion included)
  function bind(arg = {}, cols = null) {
    const bindFrame = arg.bones || arg.origin ? arg : { bones: arg, colliders: cols };
    const bones = bindFrame.bones ?? {};
    const colliders = bindFrame.colliders ?? null;
    B0 = bones?.[name] ?? ID;
    bound = true;
    lock.restInside = [];
    const Mi = invert(B0);
    const a0 = angleOf(B0);
    for (const g of G) {
      for (let i = 0; i < g.n; i++) {
        const [lx, ly] = apply(Mi, g.rest[2 * i], g.rest[2 * i + 1]);
        g.local[2 * i] = lx;
        g.local[2 * i + 1] = ly;
        if (i) g.way0[i] = Math.atan2(g.rest[2 * i + 1] - g.rest[2 * i - 1], g.rest[2 * i] - g.rest[2 * i - 2]) - a0;
      }
      g.eq.set(g.local);
      for (let i = 0; i < g.n; i++) for (const cn of o.collide ?? []) if (colliders?.[cn]) g.sides[i][cn] = sideOf(g.rest[2 * i], g.rest[2 * i + 1], colliders[cn]);
      // (a designer's check: points drawn inside a collider, which the settling pushes out)
      for (let i = F; i < g.n; i++) for (const cn of o.collide ?? []) if (colliders?.[cn] && pushOut(g.rest[2 * i], g.rest[2 * i + 1], colliders[cn], 0)) lock.restInside.push([G.indexOf(g), i, cn]);
    }
    // (settled once at the rest pose, so a reset lands where it rests and never swings)
    const frame = { bones: { [name]: B0 }, colliders };
    placeAt(frame);
    for (let k = 0; k < 120; k++) fixedStep(frame, true);
    for (const g of G) {
      for (let i = 0; i < g.n; i++) {
        const [lx, ly] = apply(Mi, g.x[2 * i], g.x[2 * i + 1]);
        g.eq[2 * i] = lx;
        g.eq[2 * i + 1] = ly;
      }
    }
    placeAt(frame);
    count = 0;
    last = bindFrame;
  }

  const lerpFrame = (a, b, u) => ({
    bones: lerpBones(a?.bones, b.bones, u),
    colliders: lerpCols(a?.colliders, b.colliders, u),
    origin: a?.origin && b.origin ? [a.origin[0] + (b.origin[0] - a.origin[0]) * u, a.origin[1] + (b.origin[1] - a.origin[1]) * u] : b.origin,
    sx: b.sx,
    wind: lerpWind(a?.wind, b.wind, u),
  });
  const jumped = (a, b) => {
    if (a.origin && b.origin && Math.hypot(b.origin[0] - a.origin[0], b.origin[1] - a.origin[1]) > o.teleport) return true;
    const P = a.bones?.[name];
    const M = b.bones?.[name];
    return Boolean(P && M && Math.hypot(M[4] - P[4], M[5] - P[5]) > o.teleport);
  };
  const keepNow = (frame) => {
    now = { bones: frame.bones ?? null, colliders: frame.colliders ?? null };
  };

  const lock = {
    settings: o,
    count: G.length,
    lengths: G.map((g) => Array.from(g.L)),
    restGuides: G.map((g) => Array.from({ length: g.n }, (_, i) => [g.rest[2 * i], g.rest[2 * i + 1]])),
    bind,
    step(dt, frame = {}) {
      if (!bound) bind(frame);
      const us = clock.advance(dt);
      if (playing) {
        kPlay += us.length;
        last = frame;
        keepNow(frame);
        return;
      }
      if (last && jumped(last, frame)) {
        placeAt(frame);
        last = frame;
        clock.sync();
        keepNow(frame);
        return;
      }
      for (const u of us) fixedStep(lerpFrame(last, frame, u));
      last = frame;
      keepNow(frame);
    },
    // Guide k now (see the top).
    guide(k) {
      const g = G[k];
      const a = clock.alpha;
      let P0 = g.xp;
      let P1 = g.x;
      let M0 = Ms0;
      let M1 = Ms;
      if (playing) {
        const end = playing.length - 1;
        const k1 = Math.min(end, kPlay);
        const k0 = kPlay > end ? end : Math.max(0, k1 - 1);
        P0 = playing[k0].x[k];
        P1 = playing[k1].x[k];
        M0 = playing[k0].M;
        M1 = playing[k1].M;
      }
      // (carried on from the last step by its own speed to now, the moment the bones are drawn at)
      const out = Array.from({ length: g.n }, (_, i) => [P1[2 * i] + (P1[2 * i] - P0[2 * i]) * a, P1[2 * i + 1] + (P1[2 * i + 1] - P0[2 * i + 1]) * a]);
      if (now?.bones?.[name]) {
        // (the drawing stands a step behind the bone: the roots go exactly on it now, the rest carried by
        // its turn and shift since)
        const M = now.bones[name];
        const D = mul(M, invert(lerpM(M0, M1, 1 + a)));
        for (let i = 0; i < g.n; i++) out[i] = i < F ? apply(M, g.local[2 * i], g.local[2 * i + 1]) : apply(D, out[i][0], out[i][1]);
      }
      // (as drawn too, root first as the steps go: each point within its range of its styled way, at its
      // length from the one before, and out of whatever it may not pass, the collider having the last word)
      const ang = angleOf(now?.bones?.[name] ?? lerpM(M0, M1, 1 + a));
      const cols = o.collide && now?.colliders;
      for (let i = Math.max(1, F); i < g.n; i++) out[i] = follow(out[i][0], out[i][1], out[i - 1][0], out[i - 1][1], g.L[i], ang + g.way0[i], g.lim[i], cols && o.collide, cols, g.thick[i] * 0.5, g.sides[i]);
      return out;
    },
    guides() {
      return G.map((_, k) => lock.guide(k));
    },
    reset() {
      placeAt(last ?? { bones: { [name]: B0 } });
      clock.sync();
    },
    preroll(frame = {}, s = 1.5) {
      if (!bound) bind(frame);
      const still = { ...frame, origin: frame.origin ? [...frame.origin] : undefined };
      for (let k = 0; k < Math.round(s / STEP); k++) fixedStep(still);
      last = still;
      clock.sync();
      keepNow(frame);
    },
    record() {
      take = [snapshot()];
    },
    bake() {
      const t = take;
      take = null;
      return t;
    },
    play(t) {
      playing = t;
      kPlay = 0;
      clock.sync();
    },
    settled(eps = 0.05) {
      for (const g of G) for (let i = F; i < g.n; i++) if (Math.hypot(g.v[2 * i], g.v[2 * i + 1]) > eps) return false;
      return true;
    },
  };
  return lock;
}

// ---- drawing ----
// (a polyline smoothed (Catmull-Rom), `per` samples a segment, with each sample's way and its share along)
function sampled(pts, per = 5) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const s = k / per;
      const s2 = s * s;
      const s3 = s2 * s;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3)));
    }
  }
  out.push(pts[n - 1]);
  return out.map((p, i) => {
    const q = out[Math.min(out.length - 1, i + 1)];
    const b = out[Math.max(0, i - 1)];
    const d = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1;
    return { p, tx: (q[0] - b[0]) / d, ty: (q[1] - b[1]) / d, u: i / (out.length - 1) };
  });
}
// How wide a long lock is along it (0 root .. 1 tip), as a share of its width: a little gathered at the tie,
// swelling below it, then tapering to a soft comma tip (rounded, never a spike).
export const LOCK_PROFILE = (u) => (0.62 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.35))) * Math.sqrt(Math.max(0, 1 - u ** 1.9));
// The lock's ribbon, from its guides: its middle (the middle guide, or the pair's mean) smoothed, its width
// from the profile, each side breathing in and out with its side guide (eased, never crossing).
//   look: { fill, shade, light, ink, line }, width (px), profile (u -> share), curl (the tip's comma, -1..1)
export function drawLock(g, lock, look, { width = 4, profile = LOCK_PROFILE, mode = 'both', curl = 0.35 } = {}) {
  const gs = lock.guides();
  const n = gs.length;
  const mid = n % 2 ? gs[(n - 1) / 2] : gs[0].map((p, i) => [(p[0] + gs[1][i][0]) / 2, (p[1] + gs[1][i][1]) / 2]);
  const restMid = n % 2 ? lock.restGuides[(n - 1) / 2] : lock.restGuides[0].map((p, i) => [(p[0] + lock.restGuides[1][i][0]) / 2, (p[1] + lock.restGuides[1][i][1]) / 2]);
  // (each side's breathing: its guide's offset from the middle now over at rest, per point, eased along)
  const side = (k) => {
    if (n < 3) return mid.map(() => 1);
    return mid.map((p, i) => {
      const q = gs[k][i];
      const r0 = lock.restGuides[k][i];
      const rest = Math.hypot(r0[0] - restMid[i][0], r0[1] - restMid[i][1]);
      if (rest < 1e-3) return 1;
      return clamp(Math.hypot(q[0] - p[0], q[1] - p[1]) / rest, 0.7, 1.3);
    });
  };
  const sL = side(0);
  const sR = side(n - 1);
  const S = sampled(mid, 5);
  const seg = (u) => Math.min(mid.length - 1, u * (mid.length - 1));
  const at = (arr, u) => {
    const f = seg(u);
    const i = Math.floor(f);
    const j = Math.min(arr.length - 1, i + 1);
    return arr[i] + (arr[j] - arr[i]) * (f - i);
  };
  const L = [];
  const Rt = [];
  for (const { p, tx, ty, u } of S) {
    const w = (width * profile(u)) / 2;
    // (the comma: the tip's last stretch bends a little to one side)
    const bend = curl * Math.max(0, u - 0.75) * 4 * width * 0.25;
    L.push([p[0] - ty * (w * at(sL, u) + bend * 0.3), p[1] + tx * (w * at(sL, u) + bend * 0.3)]);
    Rt.push([p[0] + ty * (w * at(sR, u) - bend), p[1] - tx * (w * at(sR, u) - bend)]);
  }
  const shape = () => {
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (const q of L.slice(1)) g.lineTo(q[0], q[1]);
    for (let i = Rt.length - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
    // (round at the root, tucked under the tie)
    const a = S[0];
    const back = width * profile(0) * 0.6;
    g.quadraticCurveTo(a.p[0] - a.tx * back, a.p[1] - a.ty * back, L[0][0], L[0][1]);
    g.closePath();
  };
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (mode !== 'fill') {
    shape();
    g.lineWidth = (look.line ?? 1) * 2;
    g.strokeStyle = look.ink;
    g.stroke();
  }
  if (mode !== 'line') {
    shape();
    g.fillStyle = look.fill;
    g.fill();
    g.clip();
    // (a soft shade mass down the far side, a light streak down the near one, both following the lock)
    const line = (pts, off, w, colour, alpha, from = 0, to = 1) => {
      g.globalAlpha = alpha;
      g.strokeStyle = colour;
      g.lineWidth = w;
      g.beginPath();
      let first = true;
      for (const { p, tx, ty, u } of S) {
        if (u < from || u > to) continue;
        const k = off * width * profile(u);
        const q = [p[0] + ty * k, p[1] - tx * k];
        if (first) g.moveTo(q[0], q[1]);
        else g.lineTo(q[0], q[1]);
        first = false;
      }
      g.stroke();
    };
    line(S, 0.42, width * 0.45, look.shade, 0.85);
    if (look.light) line(S, -0.2, width * 0.12, look.light, 0.75, 0.08, 0.55);
    g.globalAlpha = 1;
  }
  g.restore();
}
// A braid along its guide: lobes crossing down it (each overlapping the one below), a tie, a tuft.
//   look: { fill, shade, light, ink, tie, line }, width (px)
export function drawBraid(g, lock, look, { width = 3.4, mode = 'both', tuft = 0.22 } = {}) {
  const pts = lock.guide(0);
  const S = sampled(pts, 6);
  // (its length, and where along it each lobe sits)
  const lens = [0];
  for (let i = 1; i < S.length; i++) lens.push(lens[i - 1] + Math.hypot(S[i].p[0] - S[i - 1].p[0], S[i].p[1] - S[i - 1].p[1]));
  const total = lens[lens.length - 1];
  const along = (d) => {
    let i = 1;
    while (i < lens.length - 1 && lens[i] < d) i++;
    const f = (d - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
    const a = S[i - 1];
    const b = S[i];
    return { p: [a.p[0] + (b.p[0] - a.p[0]) * f, a.p[1] + (b.p[1] - a.p[1]) * f], tx: a.tx + (b.tx - a.tx) * f, ty: a.ty + (b.ty - a.ty) * f };
  };
  const tieAt = total * (1 - tuft);
  const step = width * 0.62;
  const lobes = [];
  for (let d = step * 0.5, k = 0; d < tieAt - step * 0.25; d += step, k++) {
    const { p, tx, ty } = along(d);
    const taper = 1 - 0.28 * (d / tieAt);
    const side = k % 2 ? 1 : -1;
    lobes.push({ x: p[0] - ty * side * width * 0.13, y: p[1] + tx * side * width * 0.13, a: Math.atan2(ty, tx) + side * 0.42, rx: step * 0.78, ry: (width * 0.5 * taper) / Math.cos(0.42) * 0.82, side });
  }
  const tie = along(tieAt);
  const tipPts = [0.35, 0.7, 1].map((f) => along(tieAt + (total - tieAt) * f));
  const lobe = (l) => {
    g.beginPath();
    g.ellipse(l.x, l.y, l.rx, l.ry, l.a, 0, Math.PI * 2);
  };
  const tuftShape = () => {
    // (a little fan below the tie: two soft commas)
    g.beginPath();
    const w = width * 0.42;
    const [a, b, c] = tipPts;
    g.moveTo(tie.p[0] - tie.ty * w, tie.p[1] + tie.tx * w);
    g.quadraticCurveTo(a.p[0] - a.ty * w * 1.3, a.p[1] + a.tx * w * 1.3, c.p[0] - c.ty * w * 0.4, c.p[1] + c.tx * w * 0.4);
    g.quadraticCurveTo(b.p[0], b.p[1], c.p[0] + c.ty * w * 0.7, c.p[1] - c.tx * w * 0.7);
    g.quadraticCurveTo(a.p[0] + a.ty * w * 1.2, a.p[1] - a.tx * w * 1.2, tie.p[0] + tie.ty * w, tie.p[1] - tie.tx * w);
    g.closePath();
  };
  const tieShape = () => {
    g.beginPath();
    g.ellipse(tie.p[0], tie.p[1], width * 0.18, width * 0.36, Math.atan2(tie.ty, tie.tx), 0, Math.PI * 2);
  };
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (mode !== 'fill') {
    g.lineWidth = (look.line ?? 1) * 2;
    g.strokeStyle = look.ink;
    tuftShape();
    g.stroke();
    for (const l of lobes) {
      lobe(l);
      g.stroke();
    }
    tieShape();
    g.stroke();
  }
  if (mode !== 'line') {
    g.fillStyle = look.fill;
    tuftShape();
    g.fill();
    // (from the tie up, so each lobe lies over the one below it; a shade crescent on its far side, the
    // crossing line between lobes soft, never inked)
    for (let k = lobes.length - 1; k >= 0; k--) {
      const l = lobes[k];
      g.fillStyle = look.fill;
      lobe(l);
      g.fill();
      g.save();
      lobe(l);
      g.clip();
      g.globalAlpha = 0.8;
      g.fillStyle = look.shade;
      g.beginPath();
      g.ellipse(l.x + Math.cos(l.a + Math.PI / 2) * l.ry * 0.55 * l.side, l.y + Math.sin(l.a + Math.PI / 2) * l.ry * 0.55 * l.side, l.rx * 1.1, l.ry * 0.7, l.a, 0, Math.PI * 2);
      g.fill();
      if (look.light) {
        g.globalAlpha = 0.7;
        g.fillStyle = look.light;
        g.beginPath();
        g.ellipse(l.x - Math.cos(l.a + Math.PI / 2) * l.ry * 0.3 * l.side, l.y - Math.sin(l.a + Math.PI / 2) * l.ry * 0.3 * l.side, l.rx * 0.45, l.ry * 0.18, l.a, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    g.fillStyle = look.tie ?? look.shade;
    tieShape();
    g.fill();
  }
  g.restore();
}
