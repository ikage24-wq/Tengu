// Rig 2's world toolkit: interiors (docs/rigging.md section 17): a clock's pendulum and hands, flickering
// candles and a fireplace, a steaming kettle with a rattling lid, a hanging lamp, a rocking chair and a
// cushion dipping under whoever steps or sits on it. Ceiling fans are props-build.js makeFan; curtains are
// rope.js makeCurtain. On the world's fixed clock (props.js); the room's air is the world's wind field (a
// door's draft is a gust in the room, passers-by push the air), so flames lean one after another.
import { STEP, TAU, clamp, lerp, hash, noise1, track, finite, makeHanger, makeHinge, bump } from './props.js';
import { makeSteam } from './props-build.js';

// ---------- A clock ----------
// A pendulum from (x, y), kept swinging by its escapement: as it passes the bottom it gets a small push the
// way it's going, just enough to make up what the swing lost, so from any start it settles into its own
// steady swing (`amp`). Each pass lets the wheel on a tick: the second hand springs on to its next mark
// with a little bounce, and the minute and hour hands creep on with it. period: a full swing (2 s: a tick
// a second). hour: the time it starts at.
//   pose() -> { pivot, a (pendulum), bob: [x, y], sec, min, hour (hand angles, 0 = up, clockwise), ticks }
export function makeClock(o) {
  const len = o.len ?? 22;
  const period = o.period ?? 2;
  const amp = o.amp ?? 0.2;
  const zeta = 0.015;
  const w0 = TAU / period;
  const S = track(2); // pendulum, second hand
  let om = 0;
  let ticks = 0;
  let sv = 0;
  S.cur[0] = S.prev[0] = amp;
  const start = ((o.hour ?? 10.2) % 12) * 3600;
  const kickBy = (1 - Math.exp(-zeta * Math.PI)) * amp * w0 * 1.02;
  const C = {
    kind: 'clock',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      S.save();
    },
    step(W) {
      const a0 = S.cur[0];
      om += (-w0 * w0 * Math.sin(a0) - 2 * zeta * w0 * om) * STEP;
      const a1 = a0 + om * STEP;
      S.cur[0] = a1;
      if ((a0 < 0 && a1 >= 0) || (a0 > 0 && a1 <= 0)) {
        om += Math.sign(om) * kickBy;
        ticks++;
      }
      const ws = TAU * 6.5;
      sv += (-ws * ws * (S.cur[1] - (ticks * TAU) / 60) - 2 * 0.32 * ws * sv) * STEP;
      S.cur[1] += sv * STEP;
    },
    kick(p) {
      om += p * 0.002;
    },
    pose(u = C.W?.u ?? 0) {
      const a = S.at(0, u);
      const sec = S.at(1, u);
      const secs = start + (sec / TAU) * 60;
      return { pivot: [o.x, o.y], a, bob: [o.x + Math.sin(a) * len, o.y + Math.cos(a) * len], len, sec, min: ((secs / 3600) % 1) * TAU, hour: ((secs / 43200) % 1) * TAU, ticks };
    },
    reset() {
      S.cur[0] = S.prev[0] = amp;
      S.cur[1] = S.prev[1] = 0;
      om = sv = 0;
      ticks = 0;
    },
    settled() {
      return true;
    },
    finite() {
      return finite(S.cur) && Number.isFinite(om);
    },
  };
  return C;
}

// ---------- Flames ----------
// A candle flame on its wick at (x, y), `h` tall: its tip leans with the air where it is (a draft, someone
// walking by) on a quick spring, it flickers (its height wanders on two noises, faster when the air moves)
// and a strong draft flattens it low. pose() -> { x, y, dx (the tip's lean, px), h, glow (0..1) }
export function makeFlame(o) {
  const seed = o.seed ?? 31;
  const h0 = o.h ?? 6;
  const S = track(2); // lean, height
  S.cur[1] = S.prev[1] = h0;
  let v = 0;
  let hv = 0;
  const F = {
    kind: o.kind ?? 'candle',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      S.save();
    },
    step(W) {
      const t = W.t;
      const air = W.windAt(o.x, o.y - h0);
      const g = Math.abs(air);
      const target = clamp(air * (o.lean ?? 0.09) * h0 * 0.2, -h0 * 0.85, h0 * 0.85) + noise1(seed, t * (2.2 + g * 0.08)) * (0.35 + g * 0.03) * h0 * 0.12;
      const w = TAU * 3.4;
      v += (-w * w * (S.cur[0] - target) - 2 * 0.38 * w * v) * STEP;
      S.cur[0] += v * STEP;
      const ht = h0 * (1 + 0.1 * noise1(seed + 7, t * 3.1) + 0.05 * noise1(seed + 9, t * 8.3)) * (1 - 0.3 * Math.min(1, g / 45));
      const wh = TAU * 5;
      hv += (-wh * wh * (S.cur[1] - ht) - 2 * 0.5 * wh * hv) * STEP;
      S.cur[1] += hv * STEP;
    },
    kick(p, fx) {
      v += p * 0.05 * (Math.sign(o.x - (fx ?? o.x - 1)) || 1);
    },
    pose(u = F.W?.u ?? 0) {
      const h = S.at(1, u);
      return { x: o.x, y: o.y, dx: S.at(0, u), h, glow: clamp(0.55 + (0.45 * h) / (h0 * 1.15), 0, 1) };
    },
    reset() {
      S.cur[0] = S.prev[0] = 0;
      S.cur[1] = S.prev[1] = h0;
      v = hv = 0;
    },
    settled() {
      return true;
    },
    finite() {
      return finite(S.cur);
    },
  };
  return F;
}

// A fireplace's fire: a row of flames of different sizes over the logs (each its own flicker), and now and
// then a sparkle drifting up off it (soft four-pointed sparkles, few, fading: never specks).
//   pose() -> { flames: [flame poses], sparks: [{ x, y, s (size), alpha }] }
export function makeFire(o) {
  const seed = o.seed ?? 41;
  const n = o.n ?? 5;
  const flames = [];
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0.5 : k / (n - 1);
    flames.push(makeFlame({ x: o.x + (t - 0.5) * (o.w ?? 24), y: o.y, h: (o.h ?? 14) * (0.55 + 0.45 * Math.sin(Math.PI * t)) * lerp(0.85, 1.1, hash(seed, k)), seed: seed + k * 11, lean: 0.05, kind: 'fire' }));
  }
  const maxS = 6;
  const sp = track(maxS * 2);
  const age = new Float64Array(maxS);
  const live = new Uint8Array(maxS);
  const sv = new Float64Array(maxS * 2);
  let made = 0;
  let clock = 0;
  const F = {
    kind: 'fire',
    x: o.x,
    y: o.y,
    alive: true,
    save() {
      for (const f of flames) f.save();
      sp.save();
    },
    step(W) {
      for (const f of flames) f.step(W);
      clock += STEP;
      const every = o.sparkEvery ?? 0.9;
      while (clock >= every) {
        clock -= every;
        made++;
        if (hash(seed, made, 1) < 0.4) continue;
        const i = live.indexOf(0);
        if (i < 0) continue;
        live[i] = 1;
        age[i] = 0;
        sp.cur[i * 2] = sp.prev[i * 2] = o.x + (hash(seed, made, 2) - 0.5) * (o.w ?? 24) * 0.6;
        sp.cur[i * 2 + 1] = sp.prev[i * 2 + 1] = o.y - (o.h ?? 14) * 0.6;
        sv[i * 2] = (hash(seed, made, 3) - 0.5) * 8;
        sv[i * 2 + 1] = -18 - 10 * hash(seed, made, 4);
      }
      for (let i = 0; i < maxS; i++) {
        if (!live[i]) continue;
        age[i] += STEP;
        if (age[i] > 1.6) {
          live[i] = 0;
          continue;
        }
        sv[i * 2] += (W.windAt(sp.cur[i * 2], sp.cur[i * 2 + 1]) * 0.3 + noise1(seed + i, W.t * 1.5) * 6 - sv[i * 2]) * STEP * 2;
        sv[i * 2 + 1] *= Math.exp(-STEP * 0.6);
        sp.cur[i * 2] += sv[i * 2] * STEP;
        sp.cur[i * 2 + 1] += sv[i * 2 + 1] * STEP;
      }
    },
    kick(p, fx) {
      for (const f of flames) f.kick(p, fx);
    },
    pose(u = F.W?.u ?? 0) {
      const sparks = [];
      for (let i = 0; i < maxS; i++) if (live[i]) sparks.push({ x: sp.at(i * 2, u), y: sp.at(i * 2 + 1, u), s: 1.6 * (1 - age[i] / 2), alpha: clamp(age[i] / 0.2, 0, 1) * clamp((1.6 - age[i]) / 0.6, 0, 1) });
      return { flames: flames.map((f) => f.pose(u)), sparks };
    },
    reset() {
      for (const f of flames) f.reset();
      live.fill(0);
      clock = 0;
    },
    settled() {
      return true;
    },
    finite() {
      return flames.every((f) => f.finite()) && finite(sp.cur);
    },
  };
  return F;
}

// ---------- A steaming kettle ----------
// Steam from its spout (`spout`: [x, y], leaving sideways `dir`), more as it boils (`boil` 0..1, eased), and
// its lid on a hinge (`lid`: [x, y]) lifted and dropped by the bubbles: a clink and a little rattle.
//   pose() -> { steam: [puffs], lid: angle }
export function makeKettle(o) {
  const seed = o.seed ?? 51;
  const steam = makeSteam({ x: o.spout[0], y: o.spout[1], vx: 10 * (o.dir ?? 1), seed, on: o.boil ?? 1 });
  const lid = makeHinge({ kind: 'lid', x: o.lid[0], y: o.lid[1], lo: 0, hi: 0.4, rest: 0, freq: 7, zeta: 0.3, bounce: 0.35, len: 6 });
  let boil = o.boil ?? 1;
  const K = {
    kind: 'kettle',
    x: o.spout[0],
    y: o.spout[1],
    alive: true,
    steam,
    lid,
    set boil(v) {
      boil = clamp(v, 0, 1);
      steam.on = boil;
    },
    get boil() {
      return boil;
    },
    save() {
      steam.save();
      lid.save();
    },
    step(W) {
      steam.step(W);
      // (a bubble big enough to lift the lid now and then; more often the harder it boils)
      if (boil > 0.3 && hash(seed, W.k, 3) < boil * 0.012) lid.hit((1.5 + 2.5 * hash(seed, W.k, 4)) * (o.dir ?? 1) * -1);
      lid.step(W);
    },
    kick(p, fx) {
      lid.hit(-p * 0.02);
      void fx;
    },
    pose(u = K.W?.u ?? 0) {
      return { steam: steam.pose(u), lid: lid.pose(u).a };
    },
    reset() {
      steam.reset();
      lid.reset();
    },
    settled() {
      return true;
    },
    finite() {
      return steam.finite() && lid.finite();
    },
  };
  return K;
}

// A lamp hanging from the ceiling at (x, y) on a long cord: a slow pendulum (its shade following below),
// nudged by drafts and set swinging by a door slamming or a bump. pose() as makeHanger's: pts and angles.
export const makeLamp = (o) =>
  makeHanger({ kind: 'lamp', ...o, segs: [{ len: o.cord ?? 26, period: o.period ?? 2.35, zeta: 0.05, sail: 0.35, limit: 0.7 }, { len: o.shade ?? 6, period: 0.75, zeta: 0.3, sail: 0.2, follow: 2.2, limit: 1 }] });

// ---------- A rocking chair ----------
// Its rockers are an arc of radius R touching the floor at (x, y): it rocks about its contact like a
// pendulum, rolling as it goes (the arc's middle moves R per radian), calming slowly. Someone brushing
// past pushes it the way they're walking; a shake rocks it. pose() -> { a (tilt), cx, cy (the arc's middle) }
export function makeRocker(o) {
  const R = o.R ?? 30;
  const w = TAU / (o.period ?? 1.45);
  const zeta = o.zeta ?? 0.07;
  const S = track(1);
  let v = 0;
  const C = {
    kind: 'rocker',
    x: o.x,
    y: o.y,
    save() {
      S.save();
    },
    step(W) {
      let al = -w * w * Math.sin(S.cur[0]) - 2 * zeta * w * v;
      const cx = o.x + R * S.cur[0];
      for (const k of W.walkers) {
        const reach = (o.reach ?? 14) + (k.r ?? 8);
        const dx = k.x - cx;
        if (Math.abs(dx) < reach && Math.abs(k.y - o.y) < 20 && k.vx) al += k.vx * (o.push ?? 0.09) * (1 - Math.abs(dx) / reach);
      }
      v += al * STEP;
      S.cur[0] = clamp(S.cur[0] + v * STEP, -0.4, 0.4);
    },
    rock(p) {
      v += p;
    },
    kick(p, fx) {
      v += p * 0.003 * (Math.sign(o.x - (fx ?? o.x - 1)) || 1);
    },
    pose(u = C.W?.u ?? 0) {
      const a = S.at(0, u);
      return { a, cx: o.x + R * a, cy: o.y - R, R };
    },
    reset() {
      S.zero();
      v = 0;
    },
    settled(eps = 0.01) {
      return Math.abs(v) < eps * 3 && Math.abs(S.cur[0]) < eps;
    },
    finite() {
      return Number.isFinite(S.cur[0]) && Number.isFinite(v);
    },
  };
  return C;
}

// ---------- A cushion ----------
// A soft cushion on the floor at (x, y), `w` wide and `h` tall: its top is a row of springs held together, so
// whoever steps or sits on it presses a dip that spreads softly and puffs back up with a little bounce when
// they get off. cushion.surfaceAt(x) is where their feet go; cushion.sit(on) for someone sitting.
//   pose() -> { top: [[x, y] ...] (its upper edge, left to right), x0, x1, y }
export function makeCushion(o) {
  const n = o.cols ?? 11;
  const wd = o.w ?? 30;
  const h = o.h ?? 9;
  const x0 = o.x - wd / 2;
  const D = track(n);
  const v = new Float64Array(n);
  const press = new Float64Array(n);
  let sitter = 0;
  const xs = Array.from({ length: n }, (_, i) => x0 + (wd * i) / (n - 1));
  const shape = xs.map((x) => h * Math.pow(Math.max(0, 1 - ((2 * (x - o.x)) / wd) ** 2), 0.42));
  const C = {
    kind: 'cushion',
    x: o.x,
    y: o.y,
    save() {
      D.save();
    },
    sit(on = 1) {
      sitter = on;
    },
    step(W) {
      press.fill(0);
      const deep = h * (o.give ?? 0.5);
      for (const k of W.walkers) {
        if (k.air || k.x < x0 - 6 || k.x > x0 + wd + 6 || k.y < o.y - h - 8) continue;
        for (let i = 0; i < n; i++) press[i] = Math.max(press[i], deep * (k.weight ?? 1) * bump((xs[i] - k.x) / ((k.r ?? 8) * 1.6)));
      }
      if (sitter) for (let i = 0; i < n; i++) press[i] = Math.max(press[i], deep * 1.1 * sitter * bump((xs[i] - o.x) / (wd * 0.45)));
      const w = TAU * (o.freq ?? 3.2);
      for (let i = 0; i < n; i++) {
        const l = D.cur[Math.max(0, i - 1)];
        const r = D.cur[Math.min(n - 1, i + 1)];
        const al = -w * w * (D.cur[i] - press[i]) - 2 * 0.3 * w * v[i] + (l + r - 2 * D.cur[i]) * w * w * 0.6;
        v[i] += al * STEP;
      }
      for (let i = 0; i < n; i++) D.cur[i] = clamp(D.cur[i] + v[i] * STEP, -h * 0.25, shape[i] * 0.85);
    },
    kick(p) {
      for (let i = 0; i < n; i++) v[i] -= p * 0.05 * bump((i - (n - 1) / 2) / (n / 2));
    },
    surfaceAt(x, u = C.W?.u ?? 0) {
      if (x <= x0 || x >= x0 + wd) return o.y;
      const f = ((x - x0) / wd) * (n - 1);
      const i = Math.min(n - 2, Math.floor(f));
      const t = f - i;
      return o.y - lerp(shape[i] - D.at(i, u), shape[i + 1] - D.at(i + 1, u), t);
    },
    pose(u = C.W?.u ?? 0) {
      return { top: xs.map((x, i) => [x, o.y - shape[i] + D.at(i, u)]), x0, x1: x0 + wd, y: o.y };
    },
    reset() {
      D.zero();
      v.fill(0);
      sitter = 0;
    },
    settled(eps = 0.01) {
      for (let i = 0; i < n; i++) if (Math.abs(v[i]) > eps * 30 || Math.abs(D.cur[i] - press[i]) > eps * 10) return false;
      return true;
    },
    finite() {
      return finite(D.cur) && finite(v);
    },
  };
  return C;
}
