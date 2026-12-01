// Rig 2 (docs/rigging.md sections 5, 9b and 11, 2026-11-30): feet placed in the world, for the many-legged
// bases (spiders, crabs, bugs, scorpions, the arachne's and the scorptaur's lower halves). Pure maths and
// state, no drawing. Rain World's and the procedural-spider way: every foot is set down on the ground and
// stays exactly there, whatever the body does above it, until the body has carried it too far from its
// home (or its turn in the gait comes round); then it lifts and steps along an arc onto where its home will
// be when it lands (the body's travel predicted), so nothing ever slides: walking, lunging, turning round
// or stopping. Stopped, any foot left out of place takes a settle step home, one at a time; turned round,
// the feet patter in place.
//
//   const feet = makeFeet({
//     homes:  [[a, b], ...]  each foot's rest place on the ground: a ahead (+) of the body's middle along
//                            its path, b across it (toward us +), px
//     wave:   [o, ...]       the slow gait: each foot's moment in the cycle (0..1), one leg up at a time,
//     waveDuty               rippling from the back to the front; the share of the cycle a foot is down
//     fast:   [o, ...]       the quick gait: alternating tripods (insects) or sets of four (spiders,
//     fastDuty               crabs), each set together
//     pace:   [v0, v1]       slower than v0 (px/s) all wave, faster than v1 all quick, eased between
//     stance                 how far a planted foot travels under the walking body (it lands half ahead)
//     reach                  the farthest a planted foot may get from its home before it must step
//     lift, swing: [t0, t1]  a step's height; its shortest and longest time (s)
//     settle                 stopped, a foot further than this from its home steps home
//     order: [i, ...]        the order settle steps (and the patter after a turn) go in
//   });
//   each frame:
//     feet.step(dt, { x, dir, ahead, homes, free, hold })
//         x      the rig's origin in the world, along the path (the monster's own x)
//         dir    the way it faces (+1, -1); turning round mirrors every foot about x, so the legs keep
//                their shape (the whole drawing mirrors that moment anyway)
//         ahead  the body's own lunge along its facing (rig px), so a dash or a pounce steps too
//         homes  this frame's homes, if a pose moves them (folded in, splayed): a planted foot left too
//                far from its home steps to it
//         free   each foot's share held up by a pose (a raised front leg, a hop, a tuck: 0..1); held up,
//                a foot is carried with the body and is set down on its home when it's let go
//         strain how far each leg was stretched last frame (its reach to the foot over its length): a
//                leg near straight steps at once, before it can't reach its foot
//         hold   the rest pose: every foot on its home at once (the bind pose, a sheet)
//     feet.foot(i) -> { x, b, y, planted, swing, h }  world x along the path, across, height above the
//                    ground; swing 0..1 through a step (-1 down or carried); h that step's height
//     feet.rel(i, x, dir) -> [a, b, y]   the foot in the rig's own space (a ahead of the rig's origin)
//     feet.speed (px/s, smoothed), feet.walk (0..1 how much it walks), feet.quick (0..1 how quick a gait)
//     feet.bob(groups) -> 0..1 how much of a set is up (smooth; a body rises a touch as a set lifts)
//     feet.sway(sides) -> -1..1 which side's legs are up (a body rolls a touch away from them)
// A fixed 120 Hz clock (as rig2/sway.js): the body's travel eased across the steps, the feet drawn eased
// between the last two steps, so 30 and 144 frames a second step alike; a lag spike never skips a step.

export const STEP = 1 / 120;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const frac = (v) => v - Math.floor(v);
const smooth = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
// (the short way round on a cycle of 1)
const wrapHalf = (d) => d - Math.round(d);
// (a step's way along the ground: eased in and out, a touch quicker to leave than to land, so it reaches
// out and settles down; and its rise and fall, round on top, coming down firm but never with a snap)
const along = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * v * (10 + v * (6 * v - 15)) * 0.35 + smooth(v) * 0.65;
};
const arc = (u) => {
  const v = clamp(u, 0, 1);
  return Math.sin(Math.PI * v) * (1 - 0.18 * v);
};

const DEFAULTS = { waveDuty: 0.8, fastDuty: 0.55, lift: 2.5, swing: [0.11, 0.34], settle: 0.6, minStep: 0.35, teleport: 80 };

export function makeFeet(spec) {
  const P = { ...DEFAULTS, ...spec };
  const n = P.homes.length;
  // (the wave's own order: a larger moment in the cycle comes round first)
  const order = P.order ?? P.wave.map((o, i) => [o, i]).sort((p, q) => q[0] - p[0]).map(([, i]) => i);
  const F = Array.from({ length: n }, () => ({ st: 'new', pst: 'new', x: 0, b: 0, y: 0, px: 0, pb: 0, py: 0, fx: 0, fb: 0, u: 0, pu: -1, T: 0.2, h: 0, kind: 'walk', cyc: null }));
  let homes = P.homes.map((h) => h.slice());
  let acc = 0;
  let last = null;
  // (the body's place at the clock's last step: a frame with no step in it still counts its travel)
  let tickX = 0;
  let v = 0;
  let speed = 0;
  let phase = 0;
  let still = 0;
  let queue = [];
  const out = {
    STEP,
    speed: 0,
    walk: 0,
    quick: 0,
    phase: 0,
    order,
    feet: F,
  };
  // (where foot i's home is in the world, for a body at X facing dir)
  const homeX = (i, X, dir) => X + dir * homes[i][0];
  const gaitNow = () => {
    const q = smooth((speed - P.pace[0]) / Math.max(1e-6, P.pace[1] - P.pace[0]));
    const duty = P.waveDuty + (P.fastDuty - P.waveDuty) * q;
    return { q, duty, cycle: P.stance / duty };
  };
  const offsetOf = (i, q) => frac(P.wave[i] + wrapHalf(P.fast[i] - P.wave[i]) * q);
  // A step begins: from where the foot is, onto the target `aim` works out every tick until it lands.
  const begin = (f, kind, T, h, i, g) => {
    f.st = 'swing';
    f.kind = kind;
    f.fx = f.x;
    f.fb = f.b;
    f.u = 0;
    f.T = T;
    f.h = h;
    // (a step out of the gait's turn, its turn coming round soon after: that turn is this step, so the
    // foot never steps twice running)
    if (kind !== 'walk' && g) {
      const k = phase + offsetOf(i, g.q) - g.duty;
      f.cyc = Math.max(f.cyc ?? Math.floor(k), Math.floor(k));
      if (frac(k) > 0.45) f.cyc = Math.floor(k) + 1;
    }
  };
  // Where a stepping foot is to land: on its home as it will be when the foot comes down (the body's travel
  // over the rest of the step, predicted), half a stance ahead along the way the body goes while it walks.
  const aim = (i, f, X, dir) => {
    const hx = homeX(i, X, dir);
    if (f.kind === 'settle' || f.kind === 'patter') return [hx, homes[i][1]];
    const lead = (P.stance / 2) * clamp(speed / Math.max(1, P.pace[0] * 0.6), 0, 1) * Math.sign(v);
    const rest = Math.max(0, 1 - f.u) * f.T;
    // (never so far that the leg can't reach it on landing)
    const ahead = clamp(lead + v * rest, -P.reach * 0.9, P.reach * 0.9);
    return [hx + ahead, homes[i][1]];
  };
  const tick = (X, dir, free, strain) => {
    const g = gaitNow();
    for (const f of F) {
      f.px = f.x;
      f.pb = f.b;
      f.py = f.y;
      f.pu = f.st === 'swing' ? f.u : -1;
      f.pst = f.st;
    }
    let up = 0;
    for (let i = 0; i < n; i++) {
      const f = F[i];
      // held up by a pose: carried along with the body, set down on its home when it's let go
      if ((free?.[i] ?? 0) > 0.02) {
        f.st = 'free';
        f.x = homeX(i, X, dir);
        f.b = homes[i][1];
        f.y = 0;
        continue;
      }
      // (let go: set down where it was carried, on its home)
      if (f.st === 'free' || f.st === 'new') {
        f.x = homeX(i, X, dir);
        f.b = homes[i][1];
        f.st = 'plant';
        f.y = 0;
      }
      if (f.st === 'swing') {
        f.u += STEP / f.T;
        const [tx, tb] = aim(i, f, X, dir);
        if (f.u >= 1) {
          f.st = 'plant';
          f.x = tx;
          f.b = tb;
          f.y = 0;
        } else {
          const e = along(f.u);
          f.x = f.fx + (tx - f.fx) * e;
          f.b = f.fb + (tb - f.fb) * e;
          f.y = f.h * arc(f.u);
          up++;
        }
      }
    }
    // The gait: each foot's turn comes round as the body covers the ground (the cycle's length set by the
    // gait: the slow wave or the quick sets), so its steps keep time with the travel.
    for (let i = 0; i < n; i++) {
      const f = F[i];
      if (f.st !== 'plant') {
        if (f.st === 'free') f.cyc = null;
        continue;
      }
      const k = Math.floor(phase + offsetOf(i, g.q) - g.duty);
      if (f.cyc === null || k < f.cyc) f.cyc = k;
      // (its turn has come round; it stays due until it steps, so a turn that comes while a step wouldn't
      // be worth taking yet, as the body sets off, isn't lost)
      const due = k > f.cyc;
      const hx = homeX(i, X, dir);
      const off = Math.hypot(f.x - hx, f.b - homes[i][1]);
      if (due && speed > 2) {
        f.kind = 'walk';
        f.u = 0;
        f.T = clamp(((1 - g.duty) * g.cycle) / Math.max(speed, 1), P.swing[0], P.swing[1]);
        const [tx, tb] = aim(i, f, X, dir);
        if (Math.hypot(tx - f.x, tb - f.b) > P.minStep) {
          f.cyc = k;
          begin(f, 'walk', f.T, P.lift * (0.75 + 0.25 * g.q));
          up++;
          continue;
        }
      }
      // left too far from its home (a lunge, a fold, a quick start), or its leg stretched near straight to
      // keep it there (the body turning or rearing above it): it steps now, if not too many are up
      // (or folded up tight, the body having carried its root out over its tip, while its home is elsewhere)
      const taut = (strain?.[i] ?? 0.5) > 0.97 || ((strain?.[i] ?? 0.5) < 0.3 && off > P.reach * 0.5);
      if ((off > P.reach && (up < Math.max(2, Math.ceil(n * (0.25 + 0.3 * g.q))) || off > P.reach * 1.3)) || (taut && off > P.minStep)) {
        begin(f, 'reach', P.swing[0] * 1.25, P.lift * 0.8, i, g);
        up++;
      }
    }
    // Stopped: the feet settle home one at a time (and patter in place after a turn).
    still = speed < 1.5 ? still + STEP : 0;
    if (still > 0.1 && up === 0) {
      let next = -1;
      while (queue.length && next < 0) {
        const i = queue.shift();
        if (F[i].st === 'plant') next = i;
      }
      if (next >= 0) begin(F[next], 'patter', (P.swing[0] + P.swing[1]) * 0.42, P.lift * 0.45, next, g);
      else {
        for (const i of order) {
          const f = F[i];
          if (f.st !== 'plant') continue;
          const hx = homeX(i, X, dir);
          if (Math.hypot(f.x - hx, f.b - homes[i][1]) > P.settle) {
            begin(f, 'settle', (P.swing[0] + P.swing[1]) * 0.45, P.lift * 0.55, i, g);
            break;
          }
        }
      }
    }
  };
  out.step = (dt, frame) => {
    const dir = frame.dir < 0 ? -1 : 1;
    const X = frame.x + dir * (frame.ahead ?? 0);
    if (frame.homes) homes = frame.homes.map((h) => h.slice());
    // the rest pose: every foot on its home, the gait at its start
    if (frame.hold || !last) {
      for (let i = 0; i < n; i++) Object.assign(F[i], { st: 'plant', pst: 'plant', x: homeX(i, X, dir), b: homes[i][1], y: 0, px: homeX(i, X, dir), pb: homes[i][1], py: 0, u: 0, pu: -1, cyc: null });
      Object.assign(out, { speed: 0, walk: 0, quick: 0 });
      v = 0;
      speed = 0;
      still = frame.hold ? 1 : 0;
      queue = [];
      acc = 0;
      last = { X, x: frame.x, dir };
      tickX = X;
      if (frame.hold) phase = 0;
      return out;
    }
    // turned round: every foot mirrored about the rig's origin (the turn's axis), and a patter in place
    if (dir !== last.dir) {
      const ax = frame.x;
      for (const f of F) {
        f.x = 2 * ax - f.x;
        f.px = 2 * ax - f.px;
        f.fx = 2 * ax - f.fx;
      }
      last = { X: 2 * ax - last.X, x: frame.x, dir };
      tickX = 2 * ax - tickX;
      if (speed < 4) queue = order.slice();
    }
    // a teleport (a respawn, a scene cut): the feet start afresh on their homes
    if (Math.abs(X - last.X) > P.teleport) {
      last = null;
      return out.step(0, frame);
    }
    // (each step of the clock at its own moment in the frame: the body's place there, eased between the
    // last frame's and this one's)
    const span = clamp(dt, 0, 0.1);
    const acc0 = acc;
    acc += span;
    const steps = Math.floor(acc / STEP + 1e-9);
    acc -= steps * STEP;
    for (let k = 1; k <= steps; k++) {
      const s = span > 0 ? clamp((STEP * k - acc0) / span, 0, 1) : 1;
      const Xk = last.X + (X - last.X) * s;
      const vk = (Xk - tickX) / STEP;
      v += (vk - v) * (1 - Math.exp(-STEP / 0.07));
      speed = Math.abs(v);
      const g = gaitNow();
      phase += Math.abs(Xk - tickX) / g.cycle;
      tickX = Xk;
      tick(Xk, dir, frame.free, frame.strain);
    }
    last = { X, x: frame.x, dir };
    const g = gaitNow();
    out.speed = speed;
    out.walk = smooth(speed / Math.max(1, P.pace[0] * 0.6));
    out.quick = g.q;
    out.phase = phase;
    return out;
  };
  // A foot now: eased between the last two steps of the clock.
  out.foot = (i) => {
    const f = F[i];
    // (carried: on its home under the body as it is this frame)
    if (f.st === 'free' && last) return { x: homeX(i, last.X, last.dir), b: homes[i][1], y: 0, planted: false, free: true, swing: -1, h: 0 };
    const s = clamp(acc / STEP, 0, 1);
    const swing = f.st === 'swing' ? (f.pu < 0 ? f.u * s : f.pu + (f.u - f.pu) * s) : -1;
    return {
      x: f.px + (f.x - f.px) * s,
      b: f.pb + (f.b - f.pb) * s,
      y: f.py + (f.y - f.py) * s,
      // (down, and down the step before too: a foot just landing is still easing onto its place)
      planted: f.st === 'plant' && f.pst === 'plant',
      free: f.st === 'free',
      swing,
      h: f.h,
    };
  };
  // (in the rig's own space: a ahead of the rig's origin, along its facing)
  out.rel = (i, x, dir) => {
    const p = out.foot(i);
    return [(dir < 0 ? -1 : 1) * (p.x - x), p.b, p.y];
  };
  out.bob = (groups) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const p = out.foot(i);
      if (p.swing >= 0) s += Math.sin(Math.PI * p.swing) ** 2;
    }
    return clamp(s / Math.max(1, groups), 0, 1);
  };
  out.sway = (sides) => {
    let s = 0;
    let c = 0;
    for (let i = 0; i < n; i++) {
      const p = out.foot(i);
      if (p.swing >= 0) s += sides[i] * Math.sin(Math.PI * p.swing) ** 2;
      c++;
    }
    return clamp((s * 2) / Math.max(1, c), -1, 1);
  };
  out.homes = () => homes;
  return out;
}

// ---------- Gaits for the usual layouts ----------
// (legs numbered front to back on each side; `side` +1 near, -1 far)
// Eight legs, four a side (spiders, scorpions, crabs, the arachne): slow, one leg at a time, each side
// rippling from the back to the front, the far side half a step out of time with the near; quick, the
// alternating sets of four (near 1, far 2, near 3, far 4 with far 1, near 2, far 3, near 4), the back
// legs a hair ahead of the front ones.
// (a larger moment comes round sooner, so the back legs, with the larger ones, lead each ripple)
export function gait8(legs) {
  const wave = legs.map(({ side, i }) => frac(i * 0.25 + (side > 0 ? 0 : 0.625)));
  const fast = legs.map(({ side, i }) => frac(((i + (side > 0 ? 0 : 1)) % 2) * 0.5 + (3 - i) * 0.03));
  return { wave, fast };
}
// Six legs, three a side (insects, the scorptaur): slow, one at a time, rippling back to front; quick, the
// alternating tripods (near front, far middle, near back with the other three).
export function gait6(legs) {
  const wave = legs.map(({ side, i }) => frac(i / 3 + (side > 0 ? 0 : 0.5)));
  const fast = legs.map(({ side, i }) => frac(((i + (side > 0 ? 0 : 1)) % 2) * 0.5 + (2 - i) * 0.03));
  return { wave, fast };
}
// Four legs, two a side (the hermit crab): one at a time slow; diagonal pairs quick.
export function gait4(legs) {
  const wave = legs.map(({ side, i }) => frac(i * 0.5 + (side > 0 ? 0 : 0.25)));
  const fast = legs.map(({ side, i }) => frac(((i + (side > 0 ? 0 : 1)) % 2) * 0.5 + (1 - i) * 0.03));
  return { wave, fast };
}

// ---------- Bones ----------
// The rig's bones as makeRig parts: each one a joint with no picture of its own, its place and turn worked
// out each frame from where the skeleton puts it in the rig's space (`frames(a)` -> { name: [x, y, angle] }),
// as `at` in its parent's space and `rot` on its parent's turn, so the rig's own hierarchy carries it (a
// dev page reads it, a monster built on the base hangs things on it). A bone named in `soft` is a loose
// part: makeRig's fixed-clock physics swings it on top (its `soft` settings, rig2/makerig.js).
export function boneParts(list, frames, soft = {}) {
  const local = (a, name, parent) => {
    const fr = frames(a);
    const me = fr?.[name];
    if (!me) return [0, 0, 0];
    const pa = parent ? fr[parent] : null;
    if (!pa) return me;
    const dx = me[0] - pa[0];
    const dy = me[1] - pa[1];
    const c = Math.cos(-pa[2]);
    const s = Math.sin(-pa[2]);
    return [dx * c - dy * s, dx * s + dy * c, me[2] - pa[2]];
  };
  return list.map(([name, parent]) => ({
    name,
    parent: parent ?? null,
    at: (S, a) => {
      const l = local(a, name, parent);
      return [l[0], l[1]];
    },
    rot: (S, a) => local(a, name, parent)[2],
    ...(soft[name] ? { soft: soft[name] } : {}),
  }));
}
// A bone's frame from two joints: at p, pointing at q.
export const frameOf = (p, q) => [p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])];
// A chain's frames from its joints (each bone at a joint, pointing at the next; the last one keeps the turn
// of the one before), named name0, name1, ...
export function chainFrames(out, name, pts) {
  for (let i = 0; i < pts.length; i++) {
    const q = pts[i + 1];
    const ang = q ? Math.atan2(q[1] - pts[i][1], q[0] - pts[i][0]) : out[`${name}${i - 1}`]?.[2] ?? 0;
    out[`${name}${i}`] = [pts[i][0], pts[i][1], ang];
  }
  return out;
}
// The bone list of such a chain, each hung from the one before (the first from `parent`).
export const chainList = (name, count, parent) => Array.from({ length: count }, (_, i) => [`${name}${i}`, i ? `${name}${i - 1}` : parent]);
// Where a bone's joint is now and which way it points, from the rig's own matrices (a loose part's swing
// included): [x, y, angle].
export const jointOf = (matOf, name) => {
  const M = matOf(name);
  return M ? [M[4], M[5], Math.atan2(M[1], M[0])] : null;
};

// ---------- Control rigs (opt-in, the studio's many-legged control rig, tools/studio/core/ctrlmany.js) ----------
// A control rig holding a many-legged base (a.r2ctrlW, 0..1, set by rig2/makerig.js) moves each foot from where
// the feet put it, by channels the game's moves can bake: qdx<i> along the ground (+ ahead, px) and qdy<i> up
// (px); applied to the foot read from feet.rel, so a pose on top (a raised leg, a tuck) still works. Nothing
// changes while nothing holds the base.
export function heldRel(rel, i, S, a, bind) {
  const cw = bind ? 0 : clamp(a?.r2ctrlW ?? 0, 0, 1);
  if (cw <= 0) return rel;
  const dx = Number.isFinite(S[`qdx${i}`]) ? S[`qdx${i}`] : 0;
  const dy = Number.isFinite(S[`qdy${i}`]) ? S[`qdy${i}`] : 0;
  if (!dx && !dy) return rel;
  return [rel[0] + dx * cw, rel[1], rel[2] + dy * cw];
}
// What a many-legged family hands the control rig (its art's r2 info): its channels, its legs (in the feet's
// order, with their names), its size.
export const manyCtrlInfo = ({ family, CH, H, legs }) => ({ many: { family, CH, H, legs } });
