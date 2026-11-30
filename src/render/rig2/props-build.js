// Rig 2's world toolkit: buildings and things that turn or drift (docs/rigging.md section 17): windmills,
// water wheels and ceiling fans (steady turns with a little wobble), weather vanes (turning into the wind
// on a spring), chimney smoke and steam (puffs drifting with the wind). On the world's fixed clock
// (props.js); nothing loops on a bare sine: turns follow the wind or a motor, wobbles are knocked by each
// blade passing, puffs ride the wind field.
import { STEP, TAU, clamp, lerp, hash, noise1, noise2, track, finite } from './props.js';

// ---------- Turning things ----------
// A wheel with `blades` blades on a hub at (x, y). drive: 'wind' (a windmill: faster in a gust, the sails'
// weight easing it up and down; it turns the same way whichever way the wind blows, its cap faces the wind),
// 'flow' (a water wheel in a stream: `speed`, a little uneven), 'motor' (a ceiling fan: `speed` while
// `on`, spun up and down gently). Each blade passing its low point (the tower, the water) catches a little:
// the speed dips and the hub wobbles (a damped spring), so the turn is steady but alive. A fan also wobbles
// on its rod from its own slight imbalance.
//   pose() -> { a (turn, radians, always growing), wob (hub wobble, radians), spin (rad/s now) }
export function makeTurner(o) {
  const seed = o.seed ?? 5;
  const blades = o.blades ?? 4;
  const lag = o.lag ?? (o.drive === 'motor' ? 1.4 : 2.2);
  const S = track(2); // turn, wobble
  let w = o.drive === 'flow' ? o.speed ?? 1 : 0;
  let wv = 0;
  let on = o.on ?? 1;
  let onE = on;
  const T = {
    kind: o.kind ?? 'turner',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      S.save();
    },
    set on(v) {
      on = v ? 1 : 0;
    },
    get on() {
      return on;
    },
    step(W) {
      let target;
      if (o.drive === 'wind') target = Math.min(o.max ?? 6, (o.gain ?? 0.05) * Math.abs(W.windAt(o.x, o.y)));
      else if (o.drive === 'flow') target = (o.speed ?? 1) * (1 + 0.1 * noise1(seed, W.t * 0.35));
      else {
        onE += (on - onE) * (1 - Math.exp(-STEP / 0.5));
        target = (o.speed ?? 6) * onE;
      }
      w += (target - w) * (1 - Math.exp(-STEP / lag));
      const seg = TAU / blades;
      const a0 = S.cur[0];
      const a1 = a0 + w * STEP * (o.dir ?? 1);
      // (a blade past its low point: a small catch and a knock to the wobble)
      if (Math.floor((a1 + (o.phase ?? 0)) / seg) !== Math.floor((a0 + (o.phase ?? 0)) / seg)) {
        w *= 1 - (o.catch ?? 0.012);
        wv += (o.knock ?? 0.05) * Math.min(1, Math.abs(w) / 3) * (hash(seed, Math.floor(a1 / seg)) > 0.5 ? 1 : -1);
      }
      S.cur[0] = a1;
      const ww = TAU * (o.wobFreq ?? 2.4);
      let al = -ww * ww * S.cur[1] - 2 * 0.18 * ww * wv;
      if (o.drive === 'motor') al += (o.imbalance ?? 0.004) * w * w * Math.cos(a1);
      wv += al * STEP;
      S.cur[1] = clamp(S.cur[1] + wv * STEP, -0.2, 0.2);
      // (keep the turn small enough for float maths, both copies together so the easing never jumps)
      if (S.cur[0] > 1e4 || S.cur[0] < -1e4) {
        const k = Math.round(S.cur[0] / TAU) * TAU;
        S.cur[0] -= k;
        S.prev[0] -= k;
      }
    },
    kick(power) {
      wv += power * 0.002;
    },
    pose(u = T.W?.u ?? 0) {
      return { a: S.at(0, u), wob: S.at(1, u), spin: w };
    },
    reset() {
      S.zero();
      w = o.drive === 'flow' ? o.speed ?? 1 : 0;
      wv = 0;
      onE = on;
    },
    settled() {
      return true;
    },
    finite() {
      return finite(S.cur) && Number.isFinite(w);
    },
  };
  return T;
}
export const makeWindmill = (o) => makeTurner({ kind: 'windmill', drive: 'wind', blades: 4, gain: 0.055, max: 5, ...o });
export const makeWaterWheel = (o) => makeTurner({ kind: 'waterwheel', drive: 'flow', blades: 8, speed: 0.9, catch: 0.02, knock: 0.04, wobFreq: 3.2, ...o });
export const makeFan = (o) => makeTurner({ kind: 'fan', drive: 'motor', blades: 4, speed: 7, wobFreq: 1.4, catch: 0, knock: 0, ...o });

// ---------- Weather vane ----------
// Turns about its pole to point into the wind, pulled harder the stronger the wind (and not at all in
// still air), overshooting a little and settling: a damped spring whose strength is the wind's. The wind
// also has a little sideways swirl (toward or away from the viewer), so it hunts gently and a wind from
// straight behind still turns it. `yaw`: 0 pointing right (+x), pi left, pi/2 toward the viewer.
//   pose() -> { yaw, ax: cos(yaw) (how far it shows across), az: sin(yaw) (toward the viewer) }
export function makeVane(o) {
  const seed = o.seed ?? 8;
  const S = track(1);
  S.cur[0] = S.prev[0] = o.yaw ?? Math.PI / 2;
  let v = 0;
  const V = {
    kind: 'vane',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      S.save();
    },
    step(W) {
      const wx = W.windAt(o.x, o.y);
      const wz = noise1(seed, W.t * 0.45) * (3 + Math.abs(wx) * 0.25);
      const m2 = wx * wx + wz * wz;
      const from = Math.atan2(-wz, -wx);
      let d = from - S.cur[0];
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = o.pull ?? 0.04;
      const al = k * m2 * Math.sin(d) * (1 + 0.6 * Math.abs(d) / Math.PI) - (o.damping ?? 2.2) * v;
      v = clamp(v + al * STEP, -9, 9);
      S.cur[0] += v * STEP;
      if (S.cur[0] > Math.PI * 8 || S.cur[0] < -Math.PI * 8) {
        const kk = Math.round(S.cur[0] / TAU) * TAU;
        S.cur[0] -= kk;
        S.prev[0] -= kk;
      }
    },
    kick(power, fromX) {
      v += (power * 0.01 * (Math.sign(o.x - (fromX ?? o.x - 1)) || 1));
    },
    pose(u = V.W?.u ?? 0) {
      const yaw = S.at(0, u);
      return { yaw, ax: Math.cos(yaw), az: Math.sin(yaw) };
    },
    reset() {
      S.cur[0] = S.prev[0] = o.yaw ?? Math.PI / 2;
      v = 0;
    },
    settled() {
      return true;
    },
    finite() {
      return Number.isFinite(S.cur[0]) && Number.isFinite(v);
    },
  };
  return V;
}

// ---------- Smoke and steam ----------
// Puffs let out at a steady beat from (x, y) (a chimney, a kettle's spout, a pot): each rises, slows,
// swells and fades, carried by the wind where it is now (so a gust bends the whole column, from the
// chimney outward, as it passes) and curled by a slow swirl. `on` (0..1) turns it down and up gently.
//   o: { x, y, rate (puffs a s), life (s), rise (px/s), size, grow (px/s), drift (how much the wind takes
//        it), curl, spread, vx (it leaves sideways: a spout), max, seed }
//   pose() -> [{ x, y, r, alpha, age (0..1 of its life), k }]
export function makePuffs(o) {
  const seed = o.seed ?? 4;
  const max = o.max ?? 28;
  const life = o.life ?? 3.2;
  const every = 1 / (o.rate ?? 3);
  const S = track(max * 3); // x, y, r
  const vx = new Float64Array(max);
  const vy = new Float64Array(max);
  const age = new Float64Array(max);
  const live = new Uint8Array(max);
  const keys = new Int32Array(max);
  let clock = 0;
  let made = 0;
  let on = o.on ?? 1;
  let onE = on;
  const P = {
    kind: o.kind ?? 'smoke',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      S.save();
    },
    set on(v) {
      on = clamp(v, 0, 1);
    },
    get on() {
      return on;
    },
    step(W) {
      onE += (on - onE) * (1 - Math.exp(-STEP / 0.6));
      clock += STEP * (o.rateBy ? o.rateBy(W) : 1);
      while (clock >= every) {
        clock -= every;
        made++;
        if (onE < 0.05) continue;
        let i = live.indexOf(0);
        if (i < 0) {
          // (the oldest makes way, already faded at the end of its life)
          i = 0;
          for (let k = 1; k < max; k++) if (age[k] > age[i]) i = k;
        }
        const q = i * 3;
        const jx = (hash(seed, made, 1) - 0.5) * (o.spread ?? 2);
        S.cur[q] = S.prev[q] = o.x + jx;
        S.cur[q + 1] = S.prev[q + 1] = o.y;
        S.cur[q + 2] = S.prev[q + 2] = (o.size ?? 3) * (0.75 + 0.5 * hash(seed, made, 2)) * (0.5 + 0.5 * onE);
        vx[i] = (o.vx ?? 0) + jx * 2;
        vy[i] = -(o.rise ?? 14) * (0.8 + 0.4 * hash(seed, made, 3));
        age[i] = 0;
        live[i] = 1;
        keys[i] = made;
      }
      const drag = 1 - Math.exp(-STEP / 0.55);
      for (let i = 0; i < max; i++) {
        if (!live[i]) continue;
        const q = i * 3;
        age[i] += STEP;
        if (age[i] >= life) {
          live[i] = 0;
          continue;
        }
        const x = S.cur[q];
        const y = S.cur[q + 1];
        const k = age[i] / life;
        const wx = W.windAt(x, y) * (o.drift ?? 0.6) + (o.curl ?? 6) * noise2(seed + 3, x / 26, W.t * 0.4 + keys[i] * 0.37);
        vx[i] += (wx - vx[i]) * drag;
        vy[i] += (-(o.rise ?? 14) * (1 - 0.55 * k) - vy[i]) * drag * 0.6;
        S.cur[q] = x + vx[i] * STEP;
        S.cur[q + 1] = y + vy[i] * STEP;
        S.cur[q + 2] += (o.grow ?? 3.2) * STEP * (1 - k * 0.5);
      }
    },
    pose(u = P.W?.u ?? 0) {
      const out = [];
      for (let i = 0; i < max; i++) {
        if (!live[i]) continue;
        const q = i * 3;
        const k = age[i] / life;
        out.push({ x: S.at(q, u), y: S.at(q + 1, u), r: S.at(q + 2, u), age: k, alpha: clamp(age[i] / 0.35, 0, 1) * clamp((1 - k) / 0.45, 0, 1), k: keys[i] });
      }
      return out;
    },
    reset() {
      live.fill(0);
      S.zero();
      clock = 0;
      onE = on;
    },
    settled() {
      return true;
    },
    finite() {
      return finite(S.cur);
    },
  };
  return P;
}
export const makeSmoke = (o) => makePuffs({ kind: 'smoke', rate: 2.6, life: 3.6, rise: 13, size: 3.2, grow: 3.4, drift: 0.55, curl: 5, ...o });
export const makeSteam = (o) => makePuffs({ kind: 'steam', rate: 5, life: 1.5, rise: 16, size: 1.4, grow: 3.2, drift: 0.35, curl: 7, spread: 1, max: 14, ...o });
