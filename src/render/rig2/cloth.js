// Rig 2 (docs/rigging.md sections 10b, 11 and 11b): cloth (skirts, capes, aprons, scarves, flags, banners,
// curtains, awnings, laundry) as position-based dynamics on the fixed 120 Hz clock.
//
//   import { makeCloth, drawCloth } from '../rig2/cloth.js';
//   const cl = makeCloth({
//     rows: 5, cols: 7,                       // a grid, row by row from the top (2 columns or more to draw)
//     rest: (r, c) => [x, y],                 // each point's place at rest: the cloth's space, px, y down
//     bone: (r, c) => 'hips',                 // the bone it rides (default 'root': the space itself)
//     pin: (r, c) => (r === 0 ? 1 : 0),       // 1 pinned to its bone; 0 free; between: held to its place
//                                             // on the bone by a spring that stiffens with the weight
//     collide: (r, c) => ['legN', 'legF'],    // the colliders it's kept out of (default none); a point that
//                                             // gets inside a capsule goes back out the side it came from
//     fan: [-1.2, 0.35],                      // optional: how far each free point may turn about its pin off
//                                             // the way it hangs at rest (radians, + clockwise as drawn:
//                                             // a cape behind a body facing right swings out at +);
//                                             // fanLast: the fan wins over the colliders (a skirt drawn
//                                             // over the legs lifts with a knee only so far)
//     ...settings (below)
//   });
//   cl.bind(frame)                            // the rest pose's whole frame (as step takes, below): where the
//                                             // bones are while `rest` holds; the first steps ease from it
//                                             // (bind(bones, colliders) also works; else the first step binds);
//                                             // cl.restInside then lists any point drawn inside its colliders
//   each frame:
//     cl.step(dt, {
//       bones: { hips: [a, b, c, d, e, f] },  // each bone's matrix now, in the cloth's space (canvas order)
//       colliders: { legN: [x1, y1, x2, y2, r], head: [x, y, r] },  // capsules and circles, same space
//       origin: [x, y], sx: 1,                // where the space is in the world and its facing (a rig's own
//                                             // space: the creature's position, sx -1 facing left), so the
//                                             // cloth feels the body's real motion; leave out for a space
//                                             // fixed in the world (a flag on a pole in the ground)
//       wind: 0,                              // the room's wind, px/s^2 (a number blows along x, or [x, y])
//     });
//     cl.points() -> [[x, y], ...]            // where it is now, row by row: carried on from the last step to
//                                             // this moment, pinned points exactly on their bones, never inside
//                                             // a collider (unless a fanLast fan says so)
//   drawCloth(ctx, cl, look, { mode })        // one filled shape through its outline, shaded in bands, inked on
//                                             // its outer edge; mode 'line' | 'fill' | 'both' (the rigs' two
//                                             // passes: every outline first, then every fill)
//   cl.reset(), cl.preroll(frame, s), cl.record(), cl.bake() -> take, cl.play(take | null), cl.settled(eps)
//
// Settings (defaults in CLOTH_DEF): gravity (px/s^2); stretch, compress, shear, bend: XPBD compliances (s^2, 0 is
// rigid, bigger is softer; stretch 0 never stretches; compress and shear soft, so it bunches and folds as
// cloth seen flat does; bend is the wrinkle control); hold (how soft a weight-0.5 pin is); damping (speed
// damping against the body, 1/s); spring (damping of each edge's stretching speed, 1/s: Blender's spring
// damping); air (air damping against the still air, 1/s: a run makes it trail; also how much the wind
// catches it); wind, gust, flutter (0..1); inertia (0..1); maxAcc (px/s^2: the strongest yank of the body
// it feels) and maxSpeed (px/s against the body), so even a violent knockback never flings it apart;
// limitPass (a second pass pulling stretched edges back); contact (s^2: a soft contact, so a whacking knee
// pushes a hem out over a few substeps; 0 is hard); thick (px kept clear of colliders); friction
// (0..1); substeps (per 120 Hz step); teleport (px: a jump of the space or a bone further than this resets the
// cloth instead of flinging it); lra (how far a free point may get from its pin, as a share of its rest
// distance along the cloth: 1 never stretches); turn (px/s: the hem swirls in as the body turns round); seed
// (gusts); calibrate (passes that settle the held points so the drawn rest shape is where they hang).
//
// How it works (Jakobsen's Verlet cloth, Müller's position-based dynamics, XPBD by Macklin, Müller and
// Chentanez, run as "small steps": several substeps of one pass each, so stiffness doesn't change with the
// step): each substep moves the free points by their speed and the forces (gravity, the space's
// acceleration, the wind's ripples), then puts back every constraint in turn: the edges (structural: never
// stretching, soft to squash), across each cell (shear), across every other point (bending), the held
// points' springs, the long-range attachments (Kim, Tang and Bridson: every free point tied to its nearest
// pins by its rest distance along the cloth, so no rubbery capes), the fan, and last the collisions, so
// nothing ends a substep inside a collider (where a collider and a long-range limit disagree, the point goes
// where its reach meets the collider's outline). Speeds come from where the points went, then lose their
// edges' stretching speed, a little to the body and to the air. Deterministic: no randomness, the gusts
// are seeded. The output is in the cloth's own space and only drawCloth draws it, live (never a picture).
// A flag or curtain fixed in the world: no origin, bones { root: identity } or a pole bone of its own.
import { STEP, ID, clamp, wrap, apply, mul, invert, angleOf, capped, lerpM, lerpBones, lerpCols, lerpWind, pushOut, sideOf, meet, makeClock, makeMotion, makeGust } from './clothkit.js';

export const CLOTH_DEF = {
  gravity: 600,
  stretch: 0,
  compress: 0.003,
  shear: 0.003,
  bend: 0.0008,
  hold: 0.0006,
  damping: 0.6,
  spring: 12,
  air: 2.5,
  wind: 1,
  gust: 0.3,
  flutter: 0.15,
  inertia: 1,
  maxAcc: 3000,
  maxSpeed: 400,
  limitPass: true,
  contact: 0,
  thick: 0.35,
  friction: 0.35,
  substeps: 4,
  teleport: 160,
  lra: 1,
  turn: 0,
  fan: null,
  fanLast: false,
  seed: 1,
  calibrate: 3,
};
// (the air damping at which the room's wind pushes with exactly its own strength)
const AIR_REF = 2.5;

export function makeCloth(def) {
  const o = { ...CLOTH_DEF, ...def };
  const R = Math.max(1, def.rows | 0);
  const C = Math.max(1, def.cols | 0);
  const N = R * C;
  const S = Math.max(1, o.substeps | 0);
  const h = STEP / S;
  const at = (r, c) => r * C + c;

  // ---- the points at rest ----
  const rest = new Float64Array(2 * N);
  const bone = [];
  const pin = new Float64Array(N);
  const hits = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const i = at(r, c);
      const p = def.rest(r, c);
      rest[2 * i] = p[0];
      rest[2 * i + 1] = p[1];
      bone.push(def.bone?.(r, c) ?? 'root');
      pin[i] = clamp(def.pin?.(r, c) ?? 0, 0, 1);
      const cl = def.collide?.(r, c);
      hits.push(cl?.length ? cl : null);
    }
  }
  const fixed = (i) => pin[i] >= 0.999;
  // (inverse masses: a pinned point rides its bone and is moved by nothing else)
  const inv = Float64Array.from(pin, (w) => (w >= 0.999 ? 0 : 1));
  const pins = [];
  for (let i = 0; i < N; i++) if (fixed(i)) pins.push(i);
  const len0 = (i, j) => Math.hypot(rest[2 * j] - rest[2 * i], rest[2 * j + 1] - rest[2 * i + 1]);

  // ---- the constraints ----
  // Edges [i, j, rest length]: structural (along rows and columns), shear (across each cell), bending
  // (across every other point).
  const sPairs = [];
  const hPairs = [];
  const bPairs = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (c + 1 < C) sPairs.push([at(r, c), at(r, c + 1)]);
      if (r + 1 < R) sPairs.push([at(r, c), at(r + 1, c)]);
      if (r + 1 < R && c + 1 < C) hPairs.push([at(r, c), at(r + 1, c + 1)], [at(r, c + 1), at(r + 1, c)]);
      if (c + 2 < C) bPairs.push([at(r, c), at(r, c + 2)]);
      if (r + 2 < R) bPairs.push([at(r, c), at(r + 2, c)]);
    }
  }
  const edges = (pairs) => pairs.filter(([i, j]) => inv[i] + inv[j] > 0).map(([i, j]) => [i, j, len0(i, j)]);
  const ES = edges(sPairs);
  const EH = edges(hPairs);
  const EB = edges(bPairs);
  // Long-range attachments: each free point's rest distance along the cloth (the shortest way over its
  // edges) from each pin; tied to its nearest two. Its nearest pin is its anchor (the fan swings about it,
  // the drawing carries it with it), and how far along it is says how loose it is (the hem the loosest).
  const adj = Array.from({ length: N }, () => []);
  for (const [i, j] of [...sPairs, ...hPairs]) {
    const d = len0(i, j);
    adj[i].push([j, d]);
    adj[j].push([i, d]);
  }
  const geo = pins.map((p) => {
    const D = new Float64Array(N).fill(Infinity);
    const done = new Uint8Array(N);
    D[p] = 0;
    for (;;) {
      let u = -1;
      for (let q = 0; q < N; q++) if (!done[q] && D[q] < Infinity && (u < 0 || D[q] < D[u])) u = q;
      if (u < 0) break;
      done[u] = 1;
      for (const [w, d] of adj[u]) if (D[u] + d < D[w]) D[w] = D[u] + d;
    }
    return D;
  });
  const anchor = new Int32Array(N).fill(-1);
  const reach = new Float64Array(N);
  const tethers = [];
  for (let i = 0; i < N; i++) {
    if (fixed(i)) continue;
    const near = pins.map((p, k) => [geo[k][i], p]).filter(([d]) => d < Infinity).sort((a, b) => a[0] - b[0]);
    if (!near.length) continue;
    anchor[i] = near[0][1];
    reach[i] = near[0][0];
    for (const [d, p] of near.slice(0, 2)) tethers.push([i, p, d * o.lra]);
  }
  let reachMax = 1e-9;
  for (let i = 0; i < N; i++) reachMax = Math.max(reachMax, reach[i]);
  // (a held point's spring: XPBD compliance hold * ((1 - w) / w)^2, as a share moved each substep)
  const holdK = Float64Array.from(pin, (w) => (w > 0 && w < 0.999 ? 1 / (1 + (o.hold * ((1 - w) / w) ** 2) / (h * h)) : 0));

  // ---- state ----
  const x = new Float64Array(2 * N);
  const xp = new Float64Array(2 * N);
  const xs = new Float64Array(2 * N);
  const v = new Float64Array(2 * N);
  const tA = new Float64Array(2 * N);
  const tB = new Float64Array(2 * N);
  const touch = new Float64Array(2 * N);
  const local = new Float64Array(2 * N);
  const off = new Float64Array(2 * N);
  const eq = new Float64Array(2 * N);
  const fanRef = new Float64Array(N);
  const clock = makeClock();
  const motion = makeMotion();
  const gust = makeGust(o.seed);
  let B0 = {};
  let bound = false;
  let last = null;
  let colsPrev = null;
  let count = 0;
  let take = null;
  let playing = null;
  let kPlay = 0;
  let now = null;

  const boneOf = (bones, name) => bones?.[name] ?? B0[name] ?? ID;
  // (the pins' bones at the last step and the one before: the drawing is carried by their motion since)
  const anchorBones = [...new Set(pins.map((p) => bone[p]))];
  const bonesAt = (bones) => Object.fromEntries(anchorBones.map((b) => [b, boneOf(bones, b)]));
  let Ms = {};
  let Ms0 = {};
  // where point i's place on its bone is under these bones (its rest place, or a held point's calibrated one)
  const placeOn = (bones, i, src) => apply(boneOf(bones, bone[i]), src[2 * i] + (src === local ? off[2 * i] : 0), src[2 * i + 1] + (src === local ? off[2 * i + 1] : 0));
  const targets = (bones, out) => {
    for (let i = 0; i < N; i++) {
      if (!(pin[i] > 0)) continue;
      const [tx, ty] = placeOn(bones, i, local);
      out[2 * i] = tx;
      out[2 * i + 1] = ty;
    }
  };

  // Every point at its settled place on its bone under these bones, still (a reset, a teleport).
  function placeAt(frame) {
    const bones = frame?.bones ?? B0;
    for (let i = 0; i < N; i++) {
      const [px, py] = apply(boneOf(bones, bone[i]), eq[2 * i], eq[2 * i + 1]);
      x[2 * i] = px;
      x[2 * i + 1] = py;
    }
    targets(bones, tB);
    for (const i of pins) {
      x[2 * i] = tB[2 * i];
      x[2 * i + 1] = tB[2 * i + 1];
    }
    tA.set(tB);
    xp.set(x);
    v.fill(0);
    colsPrev = null;
    motion.reset();
    Ms = bonesAt(bones);
    Ms0 = Ms;
  }

  // ---- one fixed step ----
  const solve = (E, aPull, aPush, P = x) => {
    const kPull = aPull / (h * h);
    const kPush = aPush / (h * h);
    for (let e = 0; e < E.length; e++) {
      const [i, j, L] = E[e];
      const wi = inv[i];
      const wj = inv[j];
      const dx = P[2 * j] - P[2 * i];
      const dy = P[2 * j + 1] - P[2 * i + 1];
      const d = Math.hypot(dx, dy);
      if (d < 1e-9) continue;
      const Cv = d - L;
      const lam = -Cv / (wi + wj + (Cv > 0 ? kPull : kPush));
      const nx = (dx / d) * lam;
      const ny = (dy / d) * lam;
      P[2 * i] -= wi * nx;
      P[2 * i + 1] -= wi * ny;
      P[2 * j] += wj * nx;
      P[2 * j + 1] += wj * ny;
    }
  };
  // (no free point further from its pins than its reach; then each kept out of its colliders, telling
  // whether any was pushed; positions in `P`, flat x, y pairs)
  const tether = (P) => {
    for (let e = 0; e < tethers.length; e++) {
      const [i, p, L] = tethers[e];
      const dx = P[2 * i] - P[2 * p];
      const dy = P[2 * i + 1] - P[2 * p + 1];
      const d = Math.hypot(dx, dy);
      if (d > L) {
        P[2 * i] = P[2 * p] + (dx * L) / d;
        P[2 * i + 1] = P[2 * p + 1] + (dy * L) / d;
      }
    }
  };
  // (each point's side of each capsule it's kept out of, from the last step it was outside: a point that gets
  // inside is pushed back out the way it came, never through)
  const sides = hits.map((list) => (list ? {} : null));
  const sideFor = (i, name) => sides[i]?.[name] ?? 0;
  const collide = (P, cols, pad, contact = null, learn = false, k = 1) => {
    let any = false;
    for (let i = 0; i < N; i++) {
      const list = hits[i];
      if (!list || inv[i] === 0) continue;
      for (const name of list) {
        const col = cols[name];
        if (!col) continue;
        const q = pushOut(P[2 * i], P[2 * i + 1], col, pad, sideFor(i, name));
        if (!q) {
          if (learn && col.length > 3) sides[i][name] = sideOf(P[2 * i], P[2 * i + 1], col);
          continue;
        }
        P[2 * i] += (q[0] - P[2 * i]) * k;
        P[2 * i + 1] += (q[1] - P[2 * i + 1]) * k;
        any = true;
        if (contact) {
          contact[2 * i] = q[2];
          contact[2 * i + 1] = q[3];
        }
      }
    }
    return any;
  };
  // (a collider and a long-range limit can disagree on a point it pushed: the point goes where its reach
  // meets the collider's surface, the nearest such place; if none, the collider wins)
  const agree = (P, cols, pad) => {
    for (let e = 0; e < tethers.length; e++) {
      const [i, p, L] = tethers[e];
      const list = hits[i];
      if (!list) continue;
      if (Math.hypot(P[2 * i] - P[2 * p], P[2 * i + 1] - P[2 * p + 1]) <= L + 1e-9) continue;
      for (const name of list) {
        const col = cols[name];
        const q = col && meet(P[2 * i], P[2 * i + 1], P[2 * p], P[2 * p + 1], L, col, pad);
        if (!q) continue;
        if (list.some((n) => cols[n] && pushOut(q[0], q[1], cols[n], pad - 1e-7, sideFor(i, n)))) continue;
        P[2 * i] = q[0];
        P[2 * i + 1] = q[1];
        break;
      }
    }
  };
  // (each free point kept within its fan about its anchor; `turn`: each anchor bone's turn since the rest)
  const turnsOf = (bones) => {
    const t = {};
    for (const name of anchorBones) t[name] = angleOf(boneOf(bones, name)) - angleOf(boneOf(B0, name));
    return t;
  };
  const fanOut = (P, turn) => {
    const [lo, hi] = o.fan;
    for (let i = 0; i < N; i++) {
      const p = anchor[i];
      if (p < 0 || inv[i] === 0) continue;
      const dx = P[2 * i] - P[2 * p];
      const dy = P[2 * i + 1] - P[2 * p + 1];
      const d = Math.hypot(dx, dy);
      if (d < 1e-6) continue;
      const ref = fanRef[i] + turn[bone[p]];
      const ph = wrap(Math.atan2(dy, dx) - ref);
      if (ph <= hi && ph >= lo) continue;
      const a = ref + (ph > hi ? hi : lo);
      P[2 * i] = P[2 * p] + Math.cos(a) * d;
      P[2 * i + 1] = P[2 * p + 1] + Math.sin(a) * d;
    }
  };
  function fixedStep(f, calm = false) {
    xp.set(x);
    Ms0 = Ms;
    Ms = bonesAt(f.bones);
    const sx = f.sx ?? 1;
    motion.step(f.origin ?? null);
    const V0 = f.origin ? motion.vel(sx) : [0, 0];
    const A0 = f.origin ? capped(motion.acc(sx), o.maxAcc) : [0, 0];
    targets(f.bones, tB);
    const colsB = f.colliders ?? null;
    const colsA = colsPrev ?? colsB;
    const w = lerpWind(f.wind, f.wind, 0);
    const Wx = sx * w[0] * o.wind;
    const Wy = w[1] * o.wind;
    const wl = Math.hypot(Wx, Wy);
    const ux = wl > 0 ? Wx / wl : 1;
    const uy = wl > 0 ? Wy / wl : 0;
    // (the fan's ways: each anchor's bone turned since the rest)
    const turnOf = o.fan ? turnsOf(f.bones) : null;
    const keep = Math.exp(-(calm ? 14 : o.damping) * h);
    // (a soft contact: the share of the way out of a collider taken each substep, XPBD's for its compliance)
    const kContact = o.contact > 0 ? 1 / (1 + o.contact / (h * h)) : 1;
    const air = calm ? 0 : 1 - Math.exp(-o.air * h);
    const spr = 1 - Math.exp(-o.spring * h);
    for (let s = 1; s <= S; s++) {
      const u = s / S;
      const t = (count + u) * STEP;
      const cols = colsB && colsA !== colsB ? lerpCols(colsA, colsB, u) : colsB;
      // Move: the pinned points with their bones, the rest by their speed and the forces.
      for (let i = 0; i < N; i++) {
        const ix = 2 * i;
        xs[ix] = x[ix];
        xs[ix + 1] = x[ix + 1];
        touch[ix] = 0;
        touch[ix + 1] = 0;
        if (inv[i] === 0) {
          x[ix] = tA[ix] + (tB[ix] - tA[ix]) * u;
          x[ix + 1] = tA[ix + 1] + (tB[ix + 1] - tA[ix + 1]) * u;
          continue;
        }
        let ax = -A0[0] * o.inertia;
        let ay = o.gravity - A0[1] * o.inertia;
        if (wl > 0 && o.flutter > 0 && !calm) {
          const k = o.flutter * wl * gust.ripple(t, x[ix] * ux + x[ix + 1] * uy) * (reach[i] / reachMax);
          ax -= uy * k;
          ay += ux * k;
        }
        v[ix] += ax * h;
        v[ix + 1] += ay * h;
        x[ix] += v[ix] * h;
        x[ix + 1] += v[ix + 1] * h;
      }
      // Put the constraints back, the hard ones last.
      solve(ES, o.stretch, o.compress);
      solve(EH, o.shear, o.shear);
      solve(EB, o.bend, o.bend);
      for (let i = 0; i < N; i++) {
        const k = holdK[i];
        if (!k) continue;
        const ix = 2 * i;
        x[ix] += (tA[ix] + (tB[ix] - tA[ix]) * u - x[ix]) * k;
        x[ix + 1] += (tA[ix + 1] + (tB[ix + 1] - tA[ix + 1]) * u - x[ix + 1]) * k;
      }
      tether(x);
      if (turnOf) fanOut(x, turnOf);
      if (cols && collide(x, cols, o.thick, touch, true, kContact)) agree(x, cols, o.thick);
      // (strain limiting, Provot's: a second pass that only pulls stretched edges back, then the long-range
      // limits and the colliders again; only for cloth that never stretches, so a soft cloth keeps its XPBD
      // stiffness)
      if (o.limitPass && o.stretch === 0) {
        solve(ES, 0, Infinity);
        tether(x);
        if (cols && collide(x, cols, o.thick, touch, true, kContact)) agree(x, cols, o.thick);
      }
      // (a skirt's fan has the last word over the legs: it lifts with a knee only so far, then the knee
      // passes behind it, as a skirt drawn over the legs may)
      if (turnOf && o.fanLast) fanOut(x, turnOf);
      // Speeds from where they went; the edges' stretching speed damped; a little lost to the body and to
      // the air (the air moving with the wind, gusting); sliding slowed on whatever it touches.
      for (let i = 0; i < N; i++) {
        if (inv[i] === 0) continue;
        v[2 * i] = (x[2 * i] - xs[2 * i]) / h;
        v[2 * i + 1] = (x[2 * i + 1] - xs[2 * i + 1]) / h;
      }
      for (let e = 0; e < ES.length; e++) {
        const [i, j] = ES[e];
        const wi = inv[i];
        const wj = inv[j];
        const dx = x[2 * j] - x[2 * i];
        const dy = x[2 * j + 1] - x[2 * i + 1];
        const d = Math.hypot(dx, dy);
        if (d < 1e-9) continue;
        const nx = dx / d;
        const ny = dy / d;
        const dv = ((v[2 * j] - v[2 * i]) * nx + (v[2 * j + 1] - v[2 * i + 1]) * ny) * spr;
        const k = dv / (wi + wj);
        v[2 * i] += wi * k * nx;
        v[2 * i + 1] += wi * k * ny;
        v[2 * j] -= wj * k * nx;
        v[2 * j + 1] -= wj * k * ny;
      }
      for (let i = 0; i < N; i++) {
        if (inv[i] === 0) continue;
        const ix = 2 * i;
        let vx = v[ix] * keep;
        let vy = v[ix + 1] * keep;
        if (air > 0) {
          let gx = Wx / AIR_REF;
          let gy = Wy / AIR_REF;
          if (wl > 0 && o.gust > 0) {
            const g = 1 + o.gust * gust.gust(t, x[ix] * ux + x[ix + 1] * uy);
            gx *= g;
            gy *= g;
          }
          vx -= (vx + V0[0] - gx) * air;
          vy -= (vy + V0[1] - gy) * air;
        }
        const nx = touch[ix];
        const ny = touch[ix + 1];
        if (nx || ny) {
          const vn = vx * nx + vy * ny;
          const tx = vx - vn * nx;
          const ty = vy - vn * ny;
          const keepN = Math.max(0, vn);
          vx = keepN * nx + tx * (1 - o.friction);
          vy = keepN * ny + ty * (1 - o.friction);
        }
        const sp = Math.hypot(vx, vy);
        const k = sp > o.maxSpeed ? o.maxSpeed / sp : 1;
        v[ix] = vx * k;
        v[ix + 1] = vy * k;
      }
    }
    tA.set(tB);
    colsPrev = colsB;
    count++;
    if (take) take.push({ x: Float64Array.from(x), M: Ms });
  }

  // ---- binding: each point's place on its bone, the held points calibrated, everything settled ----
  // (bind(bones, colliders), or bind(frame) with the rest pose's whole frame: then the first steps ease
  // from it, the body's motion included)
  function bind(arg = {}, cols = null) {
    const bindFrame = arg.bones || arg.origin ? arg : { bones: arg, colliders: cols };
    const bones = bindFrame.bones ?? {};
    const colliders = bindFrame.colliders ?? null;
    B0 = { ...bones };
    bound = true;
    for (let i = 0; i < N; i++) {
      const [lx, ly] = apply(invert(boneOf(B0, bone[i])), rest[2 * i], rest[2 * i + 1]);
      local[2 * i] = lx;
      local[2 * i + 1] = ly;
    }
    off.fill(0);
    eq.set(local);
    for (let i = 0; i < N; i++) {
      const p = anchor[i];
      if (p >= 0) fanRef[i] = Math.atan2(rest[2 * i + 1] - rest[2 * p + 1], rest[2 * i] - rest[2 * p]) - angleOf(boneOf(B0, bone[p]));
      for (const name of hits[i] ?? []) if (colliders?.[name]) sides[i][name] = sideOf(rest[2 * i], rest[2 * i + 1], colliders[name]);
    }
    // (a designer's check: points drawn inside a collider they're kept out of, which the settling pushes out)
    cl.restInside = [];
    for (let i = 0; i < N; i++) for (const name of hits[i] ?? []) if (inv[i] > 0 && colliders?.[name] && pushOut(rest[2 * i], rest[2 * i + 1], colliders[name], 0)) cl.restInside.push([Math.floor(i / C), i % C, name]);
    // (settled at the rest pose: held points moved on their bones until where they hang is where they were
    // drawn; then where everything hangs is kept, so a reset lands on it and never swings)
    const frame = { bones: B0, colliders };
    const held = [];
    for (let i = 0; i < N; i++) if (pin[i] > 0 && !fixed(i)) held.push(i);
    // (each pass moves a held point's place by its miss over how much of a move it followed last time: a
    // secant step per coordinate, so a soft pin that follows only a third of its move still lands in a few)
    const passes = held.length ? Math.max(1, o.calibrate | 0) + 1 : 1;
    const miss0 = new Float64Array(2 * N);
    const move0 = new Float64Array(2 * N);
    for (let k = 0; k < passes; k++) {
      placeAt(frame);
      for (let n = 0; n < 240; n++) fixedStep(frame, true);
      if (k === passes - 1) break;
      for (const i of held) {
        const [lx, ly] = apply(invert(boneOf(B0, bone[i])), x[2 * i], x[2 * i + 1]);
        for (const [j, miss] of [[2 * i, lx - local[2 * i]], [2 * i + 1, ly - local[2 * i + 1]]]) {
          let follow = 1;
          if (k > 0 && Math.abs(move0[j]) > 1e-6) follow = clamp((miss - miss0[j]) / move0[j], 0.08, 1);
          const move = -miss / follow;
          off[j] += move;
          miss0[j] = miss;
          move0[j] = move;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const [lx, ly] = apply(invert(boneOf(B0, bone[i])), x[2 * i], x[2 * i + 1]);
      eq[2 * i] = lx;
      eq[2 * i + 1] = ly;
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
    for (const [k, M] of Object.entries(b.bones ?? {})) {
      const P = a.bones?.[k];
      if (P && Math.hypot(M[4] - P[4], M[5] - P[5]) > o.teleport) return true;
    }
    return false;
  };
  const keepNow = (frame) => {
    now = { bones: frame.bones ?? null, colliders: frame.colliders ?? null };
  };

  // (each strip's width at rest, between two columns: the drawing's folds are measured against it)
  const stripRest = Array.from({ length: Math.max(0, C - 1) }, (_, c) => {
    let s = 0;
    for (let r = 0; r < R; r++) s += len0(at(r, c), at(r, c + 1));
    return s / R;
  });
  const cl = {
    rows: R,
    cols: C,
    settings: o,
    stripRest,
    edges: ES,
    tethers,
    hits,
    anchor,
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
        // (a teleport, a respawn, a scene cut: it starts afresh where the body is now, never flung there)
        placeAt(frame);
        last = frame;
        clock.sync();
        keepNow(frame);
        return;
      }
      if (last && o.turn && (frame.sx ?? 1) !== (last.sx ?? 1)) {
        // (turning round: the loose part swirls in toward the body, then settles behind it)
        for (let i = 0; i < N; i++) if (inv[i] > 0) v[2 * i] += o.turn * (reach[i] / reachMax);
      }
      for (const u of us) fixedStep(lerpFrame(last, frame, u));
      last = frame;
      keepNow(frame);
    },
    // Where every point is now (see the top).
    points() {
      const a = clock.alpha;
      let P0 = xp;
      let P1 = x;
      let M0 = Ms0;
      let M1 = Ms;
      if (playing) {
        const end = playing.length - 1;
        const k1 = Math.min(end, kPlay);
        const k0 = kPlay > end ? end : Math.max(0, k1 - 1);
        ({ x: P0, M: M0 } = playing[k0]);
        ({ x: P1, M: M1 } = playing[k1]);
      }
      const Q = new Float64Array(2 * N);
      // (carried on from the last step by its own speed to now, so it's drawn at the moment the bones and
      // colliders are: a fast knee never pokes into a hem drawn a step behind)
      for (let k = 0; k < 2 * N; k++) Q[k] = P1[k] + (P1[k] - P0[k]) * a;
      if (now?.bones) {
        // (the drawing stands a step behind the bones: pinned points go exactly on their bones now, every
        // other point carried by its anchor's bone's turn and shift since)
        const D = {};
        for (const b of anchorBones) D[b] = mul(boneOf(now.bones, b), invert(lerpM(M0[b] ?? ID, M1[b] ?? ID, 1 + a)));
        for (let i = 0; i < N; i++) {
          const p = anchor[i];
          if (p < 0 || fixed(i)) continue;
          [Q[2 * i], Q[2 * i + 1]] = apply(D[bone[p]], Q[2 * i], Q[2 * i + 1]);
        }
        for (const p of pins) [Q[2 * p], Q[2 * p + 1]] = placeOn(now.bones, p, local);
      }
      // (as drawn too: no point further from its pins than its reach, and none inside a collider)
      tether(Q);
      // (the colliders as they are now have moved on since the last step: a point they push takes its
      // neighbours along, a few quick passes pulling stretched edges back, the colliders last)
      if (now?.colliders && collide(Q, now.colliders, o.thick * 0.5)) {
        agree(Q, now.colliders, o.thick * 0.5);
        for (let k = 0; k < 3; k++) {
          if (o.stretch === 0) solve(ES, 0, Infinity, Q);
          tether(Q);
          if (!collide(Q, now.colliders, o.thick * 0.5)) break;
          agree(Q, now.colliders, o.thick * 0.5);
        }
      }
      if (o.fan && o.fanLast) fanOut(Q, turnsOf(now?.bones));
      const out = new Array(N);
      for (let i = 0; i < N; i++) out[i] = [Q[2 * i], Q[2 * i + 1]];
      return out;
    },
    at(r, c) {
      return cl.points()[at(r, c)];
    },
    reset() {
      placeAt(last ?? { bones: B0 });
      clock.sync();
    },
    // Settle before a scene starts: `s` seconds of steps on this frame's inputs.
    preroll(frame = {}, s = 1.5) {
      if (!bound) bind(frame);
      const still = { ...frame, origin: frame.origin ? [...frame.origin] : undefined };
      for (let k = 0; k < Math.round(s / STEP); k++) fixedStep(still);
      last = still;
      clock.sync();
      keepNow(frame);
    },
    record() {
      take = [{ x: Float64Array.from(x), M: Ms }];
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
    // At rest? (every point slower than `eps` px/s)
    settled(eps = 0.05) {
      for (let i = 0; i < N; i++) if (inv[i] > 0 && Math.hypot(v[2 * i], v[2 * i + 1]) > eps) return false;
      return true;
    },
    // (for checks: each point's speed, the raw state)
    speed: (i) => Math.hypot(v[2 * i], v[2 * i + 1]),
    state: () => ({ x: Float64Array.from(x), v: Float64Array.from(v) }),
  };
  return cl;
}

// ---- drawing ----
// The cloth's outline: along the top row, down the last column, back along the bottom row, up the first.
export function outlineOf(cl, pts) {
  const { rows: R, cols: C } = cl;
  const P = (r, c) => pts[r * C + c];
  const loop = [];
  for (let c = 0; c < C; c++) loop.push(P(0, c));
  for (let r = 1; r < R; r++) loop.push(P(r, C - 1));
  for (let c = C - 2; c >= 0; c--) loop.push(P(R - 1, c));
  for (let r = R - 2; r >= 1; r--) loop.push(P(r, 0));
  return loop;
}
// A smooth path through points (Catmull-Rom as Béziers), closed or open.
export function smoothPath(g, pts, closed = true) {
  const n = pts.length;
  if (n < 2) return;
  const p = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  g.moveTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) g.closePath();
}
const smooth01 = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
// One filled shape through its outline, shaded in bands, inked on its outer edge.
//   look: { fill, shade, deep, light, ink, line (px of ink showing, default 1), fold (0..1: how strongly a
//          squashed strip shades as a fold turning away), pleats (0..1: every other strip shaded at rest),
//          far: 'first' | 'last' | null (the column side turned from the light, shaded), hem (0..1),
//          rim (0..1: a band of the deep colour inside the whole outline, for pieces lying over the body) }
//   mode: 'line' strokes the ink only (the first pass), 'fill' fills and shades (the second), 'both'.
export function drawCloth(g, cl, look, { mode = 'both', pts = cl.points() } = {}) {
  const { rows: R, cols: C } = cl;
  if (C < 2 || R < 2) return;
  const loop = outlineOf(cl, pts);
  const shape = () => {
    g.beginPath();
    smoothPath(g, loop, true);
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
  if (mode === 'line') {
    g.restore();
    return;
  }
  shape();
  g.fillStyle = look.fill;
  g.fill();
  g.clip();
  const P = (r, c) => pts[r * C + c];
  const col = (c) => Array.from({ length: R }, (_, r) => P(r, c));
  // (a strip between two columns, its sides smoothed like the outline)
  const strip = (c0, c1) => {
    g.beginPath();
    const a = col(c0);
    const b = col(c1).reverse();
    smoothPath(g, [...a, ...b], true);
  };
  // Folds: a strip squashed across (its columns drawn together) is a fold turning away: shaded, easing in
  // as it squashes, so no band ever pops on or off. Pleats: every other strip shaded a little at rest.
  const restW = cl.stripRest;
  for (let c = 0; c < C - 1; c++) {
    let s = 0;
    for (let r = 0; r < R; r++) s += Math.hypot(P(r, c + 1)[0] - P(r, c)[0], P(r, c + 1)[1] - P(r, c)[1]);
    const ratio = s / R / Math.max(1e-6, restW[c]);
    const fold = smooth01((0.94 - ratio) / 0.3) * (look.fold ?? 0.8);
    const pleat = c % 2 === 1 ? look.pleats ?? 0 : 0;
    const k = Math.min(1, fold + pleat);
    if (k < 0.02) continue;
    g.globalAlpha = k;
    g.fillStyle = look.shade;
    strip(c, c + 1);
    g.fill();
  }
  g.globalAlpha = 1;
  // The side turned from the light, and the light down the other.
  if (look.far) {
    const [c0, c1] = look.far === 'first' ? [0, 1] : [C - 2, C - 1];
    g.globalAlpha = 0.85;
    g.fillStyle = look.shade;
    strip(c0, c1);
    g.fill();
    g.globalAlpha = 1;
    const lit = look.far === 'first' ? C - 1 : 0;
    if (look.light) {
      g.strokeStyle = look.light;
      g.lineWidth = (look.line ?? 1) * 0.9;
      g.globalAlpha = 0.85;
      g.beginPath();
      smoothPath(g, col(lit).slice(0, Math.max(2, R - 1)), false);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  // The hem: a deep band just inside the bottom edge (its turned-under edge), so it reads over the legs.
  if (look.hem) {
    g.strokeStyle = look.deep;
    g.lineWidth = (look.line ?? 1) * 1.3 * look.hem;
    g.beginPath();
    smoothPath(g, Array.from({ length: C }, (_, c) => P(R - 1, c)), false);
    g.stroke();
  }
  // A rim: a thin band of its own deep colour just inside its whole outline (never ink), so a piece lying over
  // the body still reads where the rigs' outline (the figure's outer edge only) leaves it without one.
  if (look.rim) {
    shape();
    g.strokeStyle = look.deep;
    g.globalAlpha = look.rim;
    g.lineWidth = (look.line ?? 1) * 1.1;
    g.stroke();
    g.globalAlpha = 1;
  }
  g.restore();
}
