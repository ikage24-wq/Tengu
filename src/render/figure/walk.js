// The figure on its feet (render/figure/): standing, setting off, walking, stopping and turning round,
// as a pose for every frame. `makeWalker(build)` keeps one figure's footing; each frame it is told where
// the game has the figure (`x`, game px along the floor) and which way it faces, and it answers with the
// pose and the side to draw it from.
//
// What a real walk always does, and how it is held to here:
//   1. A foot on the ground stays where it is. Each foot remembers its own place on the FLOOR; the body
//      travels over it and the leg reaches back to it. Nothing is keyed to a loop that could slip.
//   2. One foot is always down; the heel lands first and the toes leave last. A foot lifts only while
//      the other stands; it lands toes-up on its heel, rolls flat, and peels off the ball of the foot.
//   3. The body is lowest just after a foot lands and highest passing over it: two small bobs a stride.
//   4. Hips and shoulders turn against each other, the arms swing against the legs, each a beat behind
//      what drives it; the head stays level and keeps looking where it is going.
//   5. Steps cover the ground really travelled: the stride is counted in distance, not in time, so a
//      faster or slower figure takes quicker or slower steps and never skates.
// Starting, stopping and turning are the same feet: a foot that is out of place steps to its place, and
// a foot caught in the air is re-aimed from where it is, at the speed it has (it never jerks). A turn is
// a real turn through the front, the feet stepping round on the spot.
//
// Nothing here reads the clock or rolls dice: the same calls give the same walk.

import { D2R, TAU, clamp, smooth } from './vec.js';
import { restOf } from './skeleton.js';
import { idlePose } from './idle.js';

const PI = Math.PI;
const frac = (v) => v - Math.floor(v);
const mix = (a, b, k) => a + (b - a) * k;
// (the short way round from angle b to angle a, degrees)
const turnTo = (a, b) => {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
};
// (0 to 1, slow out of the start and slow into the end)
const ease = (u) => {
  const k = clamp(u, 0, 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
const swing = (u) => 0.5 - 0.5 * Math.cos(PI * clamp(u, 0, 1));
// (a speed carried into a new move: there at the start, spent by the end)
const carry = (r) => r * (1 - r) * (1 - r);
// (a step's height along the way: up a little sooner than down, leaving and meeting the ground with no jolt)
// (the smaller of two heights, rounded where they meet: exactly the smaller once they are `m` apart)
const smin = (a, b, m) => {
  const h = Math.max(m - Math.abs(a - b), 0) / m;
  return Math.min(a, b) - h * h * m * 0.25;
};
const arc = (r) => Math.pow(Math.sin(PI * (1 - Math.pow(1 - clamp(r, 0, 1), 1.5))), 2);

export const GAITS = {
  // A graceful young woman's walk: upright, unhurried steps a little over half her leg long.
  maiden: {
    stride: 30, // px of floor a whole stride (two steps) covers: long, unhurried steps for her long legs
    duty: 0.6, // the part of a stride each foot spends on the ground
    lift: 3.4, // how high the ankle clears the ground in mid-step
    yawIdle: 60, // the side she is seen from standing (0 facing us, 90 side on)
    yawWalk: 86, // and walking: the hips nearer side on, the chest and head turned back toward us
    stanceIdle: 2.3,
    stanceWalk: 0.45,
    toeOut: 9,
    heel: 19, // how far the heel lifts before the foot leaves the ground, degrees (it rolls a little further in the air)
    toeUp: 16, // how far the toes are up as the heel lands
    knee: 9, // the straightest a leg goes walking, degrees (never locked: a locked knee snaps)
    sink: 1.12, // her rise and fall against the least her legs would give her (1: no more than they must)
    soft: 0.3, // how gently a leg takes over where it must hold her lower, px
    turn: 0.5, // seconds a turn round takes
    twist: [-6, -7, -5, -6], // waist, chest, neck, head turned back toward the viewer while walking
  },
};

// The body above the feet through a stride: `phase` counts strides (the left heel lands on each whole
// number, the right half way between).
function upper(phase, g, face) {
  const c = (shift) => Math.cos(TAU * (phase - shift));
  const s = (shift) => Math.sin(TAU * (phase - shift));
  const c2 = (shift) => Math.cos(2 * TAU * (phase - shift));
  // (a sway that lingers at each end instead of swinging evenly through: the hip settles over the foot)
  const sway = (shift) => s(shift) + 0.16 * Math.sin(3 * TAU * (phase - shift));
  const tw = g.twist;
  // (drawn-animation timing: a swing that rests in its end poses and goes quickly between them)
  const hold = (shift) => {
    const a = TAU * (phase - shift);
    return (Math.cos(a) - 0.14 * Math.cos(3 * a)) / 0.86;
  };
  // (weight: she drops quickly onto each foot and rises slowly off it, never an even up-and-down)
  const drop = (shift) => {
    const a = 2 * TAU * (phase - shift);
    return Math.cos(a + 0.55 * Math.sin(a));
  };
  // (a swing that hurries through the middle and hangs at each end, like anything loose on a joint)
  const hang = (shift) => {
    const a = TAU * (phase - shift);
    return Math.cos(a - 0.3 * Math.sin(2 * a));
  };
  // The hips lead everything: they swing round with each leg, slide out over the standing foot and drop
  // on the side of the lifted one. The waist gives the other way, so the ribs and shoulders tip and turn
  // against the hips (the line of the body bends like an S), each part a beat after the one below.
  const pelvisYaw = -13 * c(0.01);
  const spineYaw = 7 * c(0.07);
  const chestYaw = 9.5 * c(0.13);
  const pelvisRoll = -5 * sway(0.06);
  const spineRoll = 3 * sway(0.12);
  const chestRoll = 2.4 * sway(0.18);
  const back = -(pelvisYaw + spineYaw + chestYaw) / 2;
  const tilt = -(pelvisRoll + spineRoll + chestRoll) / 2;
  // An arm: swung lightly from the shoulder, held a little off the hip, the forearm and then the hand
  // trailing behind it, the hand loose, its palm kept toward her.
  const arm = (shift) => ({
    fwd: 1 - 18 * c(0.06 + shift),
    elbow: 15 + 15 * (0.5 - 0.5 * c(0.1 + shift)),
    out: 10.5 + 2.2 * (0.5 - 0.5 * c2(0.07 + shift)),
    wrist: 2 + 4 * s(0.2 + shift),
    dev: 4 * c(0.27 + shift),
    pron: 8 - 4 * c(0.15 + shift),
    reach: -8 * c(0.07 + shift),
    shrug: 1.4 * s(0.1 + shift),
  });
  const L = arm(0);
  const R = arm(0.5);
  return {
    pelvisX: 0.35 * sway(0.06),
    pelvisRoll,
    pelvisYaw,
    pelvisPitch: 3.2,
    spineYaw: spineYaw + tw[0] * face,
    spineRoll,
    spinePitch: -2.4,
    chestYaw: chestYaw + tw[1] * face,
    chestRoll,
    chestPitch: -1.4 + 1.5 * drop(0.11),
    // (the head stays over her feet and looks where she goes, with a small tilt that trails the shoulders)
    neckYaw: back * 0.92 + tw[2] * face,
    headYaw: back * 0.92 + tw[3] * face,
    neckRoll: tilt + 0.9 * sway(0.24),
    headRoll: tilt + 1.3 * sway(0.28),
    neckPitch: 3,
    headPitch: -1.5 + 1.8 * drop(0.17),
    armFwdL: L.fwd, elbowL: L.elbow, armOutL: L.out, wristL: L.wrist, wristDevL: L.dev, pronL: L.pron, reachL: L.reach, shrugL: L.shrug,
    armFwdR: R.fwd, elbowR: R.elbow, armOutR: R.out, wristR: R.wrist, wristDevR: R.dev, pronR: R.pron, reachR: R.reach, shrugR: R.shrug,
    curlL: 0.3, curlR: 0.3, spreadL: 0.1, spreadR: 0.1,
  };
}

// Where the ankle is over a foot's flat place on the floor when the foot is pitched `p` degrees: heel up
// turns it about the root of the toes (which stay down), toes up about the back of the heel.
// [forward of its flat place, height]
function ankleOf(B, p) {
  const s = Math.sin(p * D2R);
  const c = Math.cos(p * D2R);
  const h = B.leg.ankle;
  const yp = p >= 0 ? B.foot.ball[1] : -h;
  const zp = p >= 0 ? B.foot.ball[2] : B.foot.heel[0][0] + 0.25;
  return [zp * (1 - c) - yp * s, h + yp * (1 - c) + zp * s];
}

// Her height through a stride. It is not made up: a trial walk of this build with this gait is taken
// once, noting how high the legs would let the hips ride at each moment of a stride (most over the
// standing foot, least with the feet at their widest as a heel lands). That is then widened at its
// low parts and rounded, so she starts down before a leg would have pulled her down and comes up
// after it lets her: one smooth rise and fall a step that her legs can always follow.
const RIDE_N = 120;
const rides = new WeakMap();
function rideOf(B, g) {
  let per = rides.get(g);
  if (!per) rides.set(g, (per = new Map()));
  if (per.has(B)) return per.get(B);
  const N = RIDE_N;
  const trial = makeWalker(B, g, true);
  const raw = new Float64Array(N).fill(Infinity);
  const pace = 32;
  let x = 0;
  for (let i = 0; i < N * 5; i++) {
    x += g.stride / N;
    trial.step(g.stride / N / pace, x, 1);
    if (i >= N * 4) {
      const k = Math.round(frac(trial.st.phase) * N) % N;
      raw[k] = Math.min(raw[k], trial.st.limit);
    }
  }
  for (let k = 0; k < N; k++) if (raw[k] === Infinity) raw[k] = raw[(k + N - 1) % N];
  // (the same for both steps of the stride: she does not limp)
  const both = Array.from(raw, (v, k) => Math.min(v, raw[(k + N / 2) % N]));
  const wide = both.map((_, k) => {
    let m = Infinity;
    for (let j = -4; j <= 4; j++) m = Math.min(m, both[(k + j + N) % N]);
    return m;
  });
  let curve = wide.map((_, k) => {
    let sum = 0;
    let wt = 0;
    for (let j = -9; j <= 9; j++) {
      const w = Math.exp((-j * j) / 14);
      sum += wide[(k + j + N) % N] * w;
      wt += w;
    }
    return sum / wt;
  });
  let over = 0;
  for (let k = 0; k < N; k++) over = Math.max(over, curve[k] - both[k]);
  const hi = Math.max(...curve) - over;
  curve = Float64Array.from(curve, (v) => hi - (hi - (v - over)) * g.sink);
  per.set(B, curve);
  return curve;
}

const FLOW = [['armFwd', 20], ['reach', 20], ['armOut', 16], ['elbow', 13], ['pron', 11], ['wrist', 9], ['wristDev', 9]];

export function makeWalker(B, g = GAITS[B.name] ?? GAITS.maiden, trial = false) {
  B.rest ??= restOf(B);
  const rest = B.rest;
  const D = g.duty;
  const reach = (D * g.stride) / 2; // how far ahead of its place a foot lands, and how far behind it leaves
  const OM = 13; // how quickly the body settles after the game starts or stops it
  const ride = trial ? null : rideOf(B, g);
  const rideAt = (ph) => {
    const u = frac(ph) * RIDE_N;
    const i = Math.floor(u);
    const t = u - i;
    const p0 = ride[(i + RIDE_N - 1) % RIDE_N];
    const p1 = ride[i % RIDE_N];
    const p2 = ride[(i + 1) % RIDE_N];
    const p3 = ride[(i + 2) % RIDE_N];
    return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  };
  const feet = [1, -1].map((s) => ({ s, X: 0, Z: 0, yaw: 0, h: 0, vx: 0, vz: 0, vh: 0, sw: null, since: 9, land: 0, pitch: 0, toe: 0 }));
  // (soft parts on the chest: each on its own spring, swung by how the chest is moved)
  const bust = [{ k: 12.5, y: 0, vy: 0, x: 0, vx: 0 }, { k: 13.6, y: 0, vy: 0, x: 0, vx: 0 }];
  let lastY = null;
  let lastVY = 0;
  const st = { t: 0, x: null, face: 1, yaw: g.yawIdle, yawV: 0, turn: null, w: 0, w1: 0, phase: 0.8, off: 0, moving: false, v: 0, lag: 0, lagV: 0, kick: null, feet, flow: {} };

  // A foot's own place on the floor for a body at x seen from `yaw`: [along the floor, toward the viewer, its turn]
  const home = (f, x, yaw, w, ahead = 0) => {
    const off = f.s * mix(g.stanceIdle, g.stanceWalk, w);
    return [x + Math.cos(yaw * D2R) * off + ahead, -Math.sin(yaw * D2R) * off, yaw + f.s * g.toeOut];
  };
  const yawOfTurn = (u) => st.turn.from + (st.turn.to - st.turn.from) * swing(u);
  // (how far behind its place a foot is, the way the figure faces)
  const behindOf = (f, x) => -(f.X - home(f, x, st.yaw, st.w)[0]) * st.face;
  // (where a foot belongs when she is not walking: under her as she stands, or as she faces mid-turn)
  const standing = (f, x) => home(f, x, st.turn ? st.yaw : st.face * g.yawIdle, 0);

  function reset(x, face = 1) {
    Object.assign(st, { t: 0, x, face, yaw: face * g.yawIdle, yawV: 0, turn: null, w: 0, w1: 0, off: 0, moving: false, v: 0, lag: 0, lagV: 0, kick: null, flow: {}, rideY: null, rideV: 0 });
    for (const f of feet) {
      const h = home(f, x, st.yaw, 0);
      Object.assign(f, { X: h[0], Z: h[1], yaw: h[2], h: 0, vx: 0, vz: 0, vh: 0, sw: null, since: 9, land: 0, pitch: 0, toe: 0 });
    }
  }

  // Where a foot in the air is headed: its place when it comes down.
  function target(f, x) {
    const sw = f.sw;
    if (sw.mode === 'gait') {
      // (ahead by the ground the body still covers before it lands, and the reach of a step: a fixed
      // spot on the floor)
      // (`at` runs on past 1 by whatever the body has covered since the landing was due, so the spot
      // stays put on the floor through the very frame the foot comes down)
      return home(f, x, st.face * g.yawWalk, 1, st.face * ((1 - sw.at) * (1 - D) * g.stride + reach));
    }
    if (st.turn) {
      // (in a turn: the way the body will face as the foot lands, and a little further round)
      const at = yawOfTurn(Math.min(1, st.turn.u + (1 - sw.r) / sw.rate / st.turn.T));
      return home(f, x, at + clamp(st.turn.to - at, -35, 35), 0);
    }
    return home(f, x, st.face * g.yawIdle, 0);
  }
  // A step begun (or re-aimed in the air) from wherever the foot is now, at the speed it has.
  function plan(f, mode, o) {
    const up = !!f.sw;
    f.sw = { mode, r: 0, s0: 0, rate: 0, T: 0.2, X0: f.X, Z0: f.Z, yaw0: f.yaw, VX: up ? f.vx : 0, VZ: up ? f.vz : 0, H0: up ? f.h : 0, VH: up ? f.vh : 0, pitch0: f.pitch, PV: up ? 0 : clamp(f.pv ?? 0, 0, 200), toe0: f.toe, at: o.s0 ?? 0, ka0: up ? f.ka : 1, kb0: up ? f.kb : f.pitch < 0 ? 1 : 0, share0: f.share ?? 1, L: g.lift, k: 1, ...o };
  }

  function step(dt, x, face = st.face) {
    if (st.x == null || Math.abs(x - st.x) > 12) reset(x, face);
    st.t += dt;
    const dx = x - st.x;
    st.x = x;
    const v = dt > 0 ? dx / dt : 0;
    // The body eases into and out of the game's speed: a start or stop of the game's is a push on a
    // damped spring, so the hips trail a moment and catch up (never a lasting lag).
    st.lagV -= v - st.v;
    st.v = v;
    st.lagV += (-2 * OM * st.lagV - OM * OM * st.lag) * dt;
    st.lag += st.lagV * dt;

    // Turning round: a real turn through the front, the inside foot stepping first.
    if (face !== st.face) {
      st.face = face;
      const to = face * g.yawIdle;
      st.turn = { from: st.yaw, to, u: 0, T: clamp((g.turn * Math.abs(to - st.yaw)) / 120, 0.25, 0.62) };
      st.kick = feet[to < st.yaw ? 1 : 0];
      st.yawV = 0;
    }
    const moving = !st.turn && Math.abs(v) > 0.5 && Math.sign(v) === st.face;
    if (st.turn) {
      st.turn.u += dt / st.turn.T;
      st.yaw = yawOfTurn(st.turn.u);
      if (st.turn.u >= 1) {
        st.yaw = st.turn.to;
        st.turn = null;
      }
    } else {
      // (walking she is seen more from the side than standing: eased over, no snap)
      const want = st.face * (moving ? g.yawWalk : g.yawIdle);
      st.yawV += (14 * 14 * (want - st.yaw) - 2 * 14 * st.yawV) * dt;
      st.yaw += st.yawV * dt;
    }
    const rate = 1 - Math.exp(-dt * (moving ? 14 : 9));
    st.w1 += ((moving ? 1 : 0) - st.w1) * rate;
    st.w += (st.w1 - st.w) * rate;

    // The stride counts the floor covered. Setting off, the foot further behind steps first (standing
    // square, the far one): half a step if it starts from under her, a whole one from behind.
    if (moving && !st.moving) {
      const old = st.phase;
      const up = feet.find((f) => f.sw);
      const b0 = behindOf(feet[0], x);
      const b1 = behindOf(feet[1], x);
      const first = up ?? (Math.abs(b0 - b1) < 0.8 ? feet[st.face > 0 ? 0 : 1] : b0 > b1 ? feet[0] : feet[1]);
      const s0 = up ? 0.5 : 0.5 * (1 - clamp(Math.max(0, first === feet[0] ? b0 : b1) / reach, 0, 1));
      st.phase = (first.s > 0 ? 0 : 0.5) + D + (1 - D) * s0;
      // (the arms and body pick the new count up over a moment instead of jumping to it)
      st.off += old - st.phase;
      st.off -= Math.round(st.off);
      if (up) plan(up, 'gait', { s0, k: 0, T: ((1 - s0) * (1 - D) * g.stride) / Math.max(8, Math.abs(v)) });
    }
    if (moving) st.phase += Math.abs(dx) / g.stride;
    st.off *= Math.exp(-dt * 8);
    st.moving = moving;

    // Standing or turning, a foot out of place steps to its place, one at a time: the one out in front
    // is drawn back first, then the one behind is brought up.
    let fix = null;
    if (!moving && !feet[0].sw && !feet[1].sw) {
      const tol = st.turn ? 18 : 7;
      let worst = 0;
      for (const f of feet) {
        const h = standing(f, x);
        const far = Math.hypot(f.X - h[0], f.Z - h[1]);
        const off = Math.abs(turnTo(h[2], f.yaw));
        if (far > 1.3 || off > tol) {
          const err = far / 1.3 + off / tol + ((f.X - h[0]) * st.face > 1.3 ? 9 : 0);
          if (err > worst) {
            worst = err;
            fix = f;
          }
        }
      }
      if (st.kick) fix = st.kick;
    }
    st.kick = null;

    for (const f of feet) {
      f.since += dt;
      let p = frac(st.phase - (f.s > 0 ? 0 : 0.5));
      const other = feet[f.s > 0 ? 1 : 0];
      if (!f.sw && !other.sw) {
        if (moving && p >= D) {
          let s0 = (p - D) / (1 - D);
          if (s0 > 0.7) {
            // (too late in its turn to make a step of it: the count waits for the foot)
            const back = (s0 - 0.7) * (1 - D);
            st.phase -= back;
            st.off += back;
            p -= back;
            s0 = 0.7;
          }
          // (begun from where the count stood a frame ago, so this frame already moves: no frame is held)
          s0 -= Math.abs(dx) / g.stride / (1 - D);
          plan(f, 'gait', { s0, k: 0, T: ((1 - s0) * (1 - D) * g.stride) / Math.max(8, Math.abs(v)) });
        } else if (!moving && f === fix) {
          const h = standing(f, x);
          const far = Math.hypot(f.X - h[0], f.Z - h[1]);
          const T = st.turn ? 0.16 : clamp(0.13 + 0.011 * far + 0.0011 * Math.abs(turnTo(h[2], f.yaw)), 0.15, 0.24);
          plan(f, 'timed', { rate: 1 / T, T, L: clamp(0.7 + far * 0.12, 0.8, 1.6), k: 0.3 });
        }
      }
      if (f.sw) {
        if (f.sw.mode === 'gait' && !moving) {
          // (the game stopped her mid-step: the foot is brought down beside the other, from where it is)
          const h = standing(f, x);
          const T = clamp(0.12 + 0.012 * Math.hypot(f.X - h[0], f.Z - h[1]), 0.13, 0.22);
          plan(f, 'timed', { rate: 1 / T, T, L: 0.5, k: 0.2 });
        }
        const sw = f.sw;
        if (sw.mode === 'gait') {
          sw.at = (p >= D ? p - D : p + 1 - D) / (1 - D);
          sw.r = clamp((sw.at - sw.s0) / (1 - sw.s0), sw.r, 1);
        } else sw.r = Math.min(1, sw.r + dt * sw.rate);
        const tg = target(f, x);
        const e = swing(sw.r);
        const c = carry(sw.r) * sw.T;
        const oX = f.X;
        const oZ = f.Z;
        const oH = f.h;
        f.X = sw.X0 + (tg[0] - sw.X0) * e + sw.VX * c;
        f.Z = sw.Z0 + (tg[1] - sw.Z0) * e + sw.VZ * c;
        f.yaw = sw.yaw0 + turnTo(tg[2], sw.yaw0) * e;
        f.h = Math.max(0, sw.H0 * (1 - e) + sw.VH * c + sw.L * arc(sw.r));
        if (dt > 0) {
          f.vx = (f.X - oX) / dt;
          f.vz = (f.Z - oZ) / dt;
          f.vh = (f.h - oH) / dt;
        }
        // (off the ball of the foot, then the toes come up for the heel to land first)
        f.pitch = mix(sw.pitch0 + 7 * sw.k * Math.sin(PI * clamp(sw.r / 0.3, 0, 1)) + sw.PV * sw.T * carry(sw.r), sw.mode === 'gait' ? -g.toeUp : 0, smooth((sw.r - 0.04) / 0.84));
        f.toe = sw.toe0 * (1 - smooth(sw.r / 0.3));
        if (sw.r >= 1) Object.assign(f, { sw: null, since: 0, land: f.pitch, h: 0, vx: 0, vz: 0, vh: 0 });
      } else {
        // (down: toes up as the heel lands, then flat; the heel lifting as the foot is left behind)
        // (the heel peels faster and faster and is still rising as the toes leave: the foot never
        // stalls on its toes, which would straighten the knee for a moment)
        const was = f.pitch;
        const u = clamp((behindOf(f, x) - 0.4) / (reach - 0.4), 0, 1);
        f.pitch = f.land * (1 - smooth(f.since / 0.16)) + g.heel * u * u;
        f.pv = dt > 0 ? (f.pitch - was) / dt : 0;
        f.toe = Math.max(0, f.pitch);
      }
    }

    // The pose: the body above, standing and walking blended by how much it is walking.
    const idle = idlePose(st.t);
    const walk = upper(st.phase + st.off, g, st.face);
    const pose = {};
    for (const k in idle) pose[k] = idle[k];
    for (const k in walk) pose[k] = mix(idle[k] ?? rest[k] ?? 0, walk[k], st.w);
    pose.pelvisZ = 0;
    let give = 0;
    if (st.turn) {
      // (in a turn the head goes first and the knees give a little)
      const k = Math.sin(PI * clamp(st.turn.u, 0, 1));
      const dir = Math.sign(st.turn.to - st.turn.from);
      pose.headYaw += dir * 9 * k;
      pose.neckYaw += dir * 7 * k;
      pose.chestYaw += dir * 4 * k;
      give = 0.55 * k;
    }
    // The arms flow: each joint follows its swing on a soft spring, the shoulder closely, the elbow
    // more loosely, the hand loosest, so the motion runs down the arm like a wave and nothing snaps.
    for (const S of ['L', 'R']) {
      for (const [key, om] of FLOW) {
        const k = key + S;
        const o = (st.flow[k] ??= { y: pose[k], v: 0 });
        o.v += (om * om * (pose[k] - o.y) - 2 * om * o.v) * dt;
        o.y += o.v * dt;
        pose[k] = o.y;
      }
    }
    const r = st.yaw * D2R;
    const along = st.lag;
    pose.pelvisX += Math.cos(r) * along;
    pose.pelvisZ += Math.sin(r) * along;

    // Her height as she walks: the smooth rise and fall measured for her (see rideOf), lowest as the
    // feet are at their widest, highest as she passes over the standing foot. The knees bend by
    // whatever that leaves, so they move as smoothly as she does.
    const want = mix(idle.pelvisY ?? rest.pelvisY, ride ? rideAt(st.phase) : 0, st.w) - give;

    // The feet: each from its place on the floor into the body's own space.
    let top = Infinity;
    let low = 0;
    const TH = B.leg.thigh;
    const SH = B.leg.shin;
    const reachOf = (deg) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(deg * D2R));
    const full = reachOf(4);
    const most = reachOf(mix(4, g.knee, st.w));
    const band = g.soft * st.w;
    st.limit = Infinity;
    for (const f of feet) {
      const S = f.s > 0 ? 'L' : 'R';
      let [fw, hgt] = ankleOf(B, f.pitch);
      if (f.sw) {
        // (in the air the foot turns about its ankle: what the heel-lift gave fades out after it leaves
        // the ground, and what the raised toes give fades in before it lands, so its path has no corner)
        const a = ankleOf(B, Math.max(f.pitch, 0));
        const b = ankleOf(B, Math.min(f.pitch, 0));
        f.ka = f.sw.ka0 * (1 - smooth(f.sw.r / 0.45));
        f.kb = f.sw.kb0 + (1 - f.sw.kb0) * smooth((f.sw.r - 0.55) / 0.45);
        fw = a[0] * f.ka + b[0] * f.kb;
        hgt = B.leg.ankle + (a[1] - B.leg.ankle) * f.ka + (b[1] - B.leg.ankle) * f.kb;
      }
      const th = f.yaw * D2R;
      const ax = f.X + Math.sin(th) * fw - x;
      const az = f.Z + Math.cos(th) * fw;
      const vx = Math.cos(r) * ax - Math.sin(r) * az;
      const vz = Math.sin(r) * ax + Math.cos(r) * az;
      let vy = hgt + f.h;
      // A leg is never pulled longer than it is, and walking it is never quite straight either (a knee
      // near dead straight snaps). Where the hips would ride too high for a leg to reach its foot, a
      // foot on the ground holds them lower; a foot in the air gives way instead, staying up off the
      // floor on its straightened leg and coming down with her as she sinks into the step, so her
      // body is not yanked down as the leg reaches out. Only in the last of its step do the hips
      // come to it, for the foot to land where it was going.
      const py = pose.pelvisYaw * D2R;
      const hx = pose.pelvisX + f.s * B.J.socket[0] * Math.cos(py);
      const hz = pose.pelvisZ - f.s * B.J.socket[0] * Math.sin(py);
      const flat = Math.hypot(vx - hx, vz - hz);
      const up = -B.J.socket[1] + f.s * B.J.socket[0] * Math.sin(pose.pelvisRoll * D2R);
      const lim = vy + up + Math.sqrt(Math.max(0, most * most - flat * flat));
      const short = want - (band > 0.001 ? smin(want, lim, band) : Math.min(want, lim));
      f.share = f.sw ? clamp(f.sw.share0 * (1 - smooth(f.sw.r / 0.2)) + smooth((f.sw.r - 0.72) / 0.28), 0, 1) : 1;
      vy += (1 - f.share) * short;
      low = Math.hypot(low, Math.pow(f.share * short, 2));
      st.limit = Math.min(st.limit, lim);
      top = Math.min(top, vy + up + Math.sqrt(Math.max(0, full * full - flat * flat)));
      pose[`footX${S}`] = vx;
      pose[`footY${S}`] = vy;
      pose[`footZ${S}`] = vz;
      pose[`footYaw${S}`] = f.s * turnTo(f.yaw, st.yaw);
      pose[`footPitch${S}`] = f.pitch;
      pose[`toe${S}`] = f.toe;
    }
    // (held lower by whichever leg asks the most, the two taken together with no corner between them)
    pose.pelvisY = want - Math.sqrt(low);
    if (pose.pelvisY > top) pose.pelvisY = top;
    // The chest's own rise and fall, and the game's starts and stops, push the soft parts; they trail,
    // swing past and settle, each a little differently.
    const cy = pose.pelvisY + 0.05 * (pose.chestPitch ?? 0);
    const vy = dt > 0 && lastY != null ? (cy - lastY) / dt : 0;
    const ay = dt > 0 ? clamp((vy - lastVY) / dt, -900, 900) : 0;
    const axs = dt > 0 ? clamp(-st.lagV * 0 + (st.v - (st.pv ?? st.v)) / dt, -1500, 1500) : 0;
    st.pv = st.v;
    lastY = cy;
    lastVY = vy;
    for (const b of bust) {
      // (heavy and well damped: they lag the step, drop a little further than they rise, and settle in
      // about one swing instead of ringing on)
      b.vy += (-b.k * b.k * b.y - 2 * 0.42 * b.k * b.vy - ay * 0.55) * dt;
      b.y = clamp(b.y + b.vy * dt, -0.95, 0.6);
      b.vx += (-b.k * b.k * b.x - 2 * 0.5 * b.k * b.vx - axs * 0.12) * dt;
      b.x = clamp(b.x + b.vx * dt, -0.6, 0.6);
    }
    const jig = bust.map((b) => [Math.cos(r) * b.x, b.y, Math.sin(r) * b.x]);
    return { pose, yaw: st.yaw, jiggle: jig };
  }
  return { st, step, reset };
}
