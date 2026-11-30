// Rig 2's world toolkit, the core (docs/rigging.md sections 11 and 17): everything in the world that moves
// besides the characters runs here, on one fixed 120 Hz clock with the room's wind field. A prop is a few
// numbers (angles, offsets, points) stepped by physics; the drawing reads them eased between the last two
// steps, so it looks the same at 30, 60 or 144 frames a second, and never moves a cached picture's pixels.
//
//   const W = makeWorld({ seed: 7, wind: { base: 22, wander: 8, fine: 6, gusts: { every: [5, 9] } } });
//   const sign = W.add(makeHanger({ x: 40, y: -60, segs: [{ len: 12, period: 1.5 }] }));
//   each frame:
//     W.step(dt, { walkers: [{ id: 'kid', x, y, r: 7, h: 40 }], daylight: 1 });
//     sign.pose() -> where to draw it now
//
// The world:
//   wind      gusts travel across the screen (a front with a quick rise and a long tail), so neighbouring
//             things move one after another, never in step; a slow wander of the breeze; small swirls in
//             space and time; calmer near the ground; walkers push the air as they pass (candles lean).
//             W.gust({ strength, width, speed, x0, region }) sends one (a door's draft is a gust in a room).
//   walkers   people passing: { id, x, y (feet), r (body radius), h (height), weight, air (off the ground) },
//             eased across the steps between frames; a jump bigger than `teleport` px is a cut, not a fling.
//   clock     W.daylight (0 night .. 1 day), eased across the steps: flowers close, window lights come on.
//   events    W.schedule(at, fn) runs fn on the step that reaches world time `at` (the same at any frame
//             rate); W.shake(x, y, power, radius) kicks every prop near (a door slamming, a landing).
//   reset     W.reset() puts every prop back at rest (a scene cut, a teleport); W.preroll(s, input) settles
//             a scene before it's shown (gusts already blowing, smoke already rising).
// Deterministic: everything random comes from the seed (hash, rng, noise); no Math.random, no wall clock.
// A frame's time is clamped (at most 0.1 s of steps), so a lag spike never blows anything up.
//
// A prop is { save(), step(W), reset(), settled(eps), alive?, kick?(power, fromX, fromY), x, y }: save()
// copies its state for the easing, step() moves it one fixed step. Props step in the order they were added,
// so one riding another (a lantern on a branch) is added after it and reads its fresh state.

export const STEP = 1 / 120;
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// (a soft bump: 1 at 0, nothing from |s| >= 1, smooth at both ends)
export const bump = (s) => {
  const q = 1 - s * s;
  return q > 0 ? q * q : 0;
};
export const wrapAngle = (d) => {
  d %= TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
// (how fast a felt acceleration or speed catches up: a time constant of 1/30 s, so a frame's motion that
// arrives in one lump at 30 frames a second feels the same as when it's spread out at 144)
export const SMOOTH = 1 - Math.exp(-STEP * 30);

// ---------- Seeded randomness ----------
const fmix = (h) => {
  h |= 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
};
// A number in [0, 1) for (seed, i, j): the same every time.
export function hash(seed, i = 0, j = 0) {
  return fmix((fmix((fmix(seed) ^ Math.floor(i)) | 0) + Math.imul(Math.floor(j) | 0, 0x9e3779b1)) | 0) / 4294967296;
}
// A stream of numbers in [0, 1) from a seed (mulberry32).
export function rng(seed) {
  let a = fmix(seed) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const fade = (f) => f * f * f * (f * (f * 6 - 15) + 10);
// Smooth noise in -1..1 (value noise, two octaves at an odd ratio so it never settles into a rhythm).
export function noise1(seed, x) {
  const one = (s, v) => {
    const i = Math.floor(v);
    const a = hash(s, i) * 2 - 1;
    return a + (hash(s, i + 1) * 2 - 1 - a) * fade(v - i);
  };
  return one(seed, x) * 0.68 + one(seed + 977, x * 2.31 + 0.37) * 0.32;
}
export function noise2(seed, x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = fade(x - i);
  const fy = fade(y - j);
  const a = hash(seed, i, j);
  const b = hash(seed, i + 1, j);
  const c = hash(seed, i, j + 1);
  const d = hash(seed, i + 1, j + 1);
  return (a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy) * 2 - 1;
}

// A swinging thing's period kept away from a walk's step (docs/rigging.md 10b: never in time with the
// stride, or every step would pump it higher): away from half a step, a step and a stride (two steps).
export function safePeriod(p, stepT = 0.45, gap = 0.15) {
  for (const k of [0.5, 1, 2]) {
    const s = k * stepT;
    if (Math.abs(p - s) < gap * s) return p < s ? s * (1 - gap) : s * (1 + gap);
  }
  return p;
}

// A run of numbers kept for the easing: cur is stepped, prev is last step's, at(i, u) eases between.
export function track(n) {
  const cur = new Float64Array(n);
  const prev = new Float64Array(n);
  return {
    cur,
    prev,
    save() {
      prev.set(cur);
    },
    at(i, u) {
      return prev[i] + (cur[i] - prev[i]) * u;
    },
    zero() {
      cur.fill(0);
      prev.fill(0);
    },
  };
}
export const finite = (arr) => {
  for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i])) return false;
  return true;
};

// ---------- The wind field ----------
// A gust: its front starts at x0 (the upwind edge unless given) at time t0 and travels at c px/s; behind
// the front the wind rises over `rise` px and dies away over `tail` px; `region` [xa, xb] keeps it inside a
// room (a draft from a door). Its strength is lumpy along its length, so it never pushes as one block.
export function makeWind(o = {}) {
  const seed = o.seed ?? 1;
  const bounds = o.bounds ?? [-100, 1100];
  const auto = o.gusts ? { every: [5, 10], strength: [30, 70], width: [160, 320], speed: [110, 170], ...o.gusts } : null;
  const ground = o.ground ?? 0;
  const shelter = o.shelter ?? 0.3;
  const list = [];
  let made = 0;
  let nextAuto = Infinity;
  let nAuto = 0;
  const dirOf = (v) => (v < 0 ? -1 : 1);
  const F = {
    base: o.base ?? 0,
    wander: o.wander ?? 0,
    fine: o.fine ?? 0,
    list,
    // A gust on the way: { at (world time), strength (+ blows right), width, rise, speed, x0, region }.
    gust(g) {
      const d = dirOf(g.strength ?? 1);
      const tail = g.width ?? 220;
      const rise = g.rise ?? Math.max(16, tail * 0.22);
      const c = Math.abs(g.speed ?? 140) * d;
      list.push({ id: ++made, t0: g.at ?? 0, x0: g.x0 ?? (d > 0 ? bounds[0] : bounds[1]), c, A: g.strength ?? 50, rise, tail, region: g.region ?? null });
    },
    step(t) {
      if (auto && nextAuto === Infinity && nAuto === 0) nextAuto = lerp(auto.every[0], auto.every[1], hash(seed, 0, 11)) * 0.4;
      while (auto && t >= nextAuto) {
        const r = (k) => hash(seed, nAuto, k);
        const d = dirOf(F.base || 1);
        F.gust({ at: nextAuto, strength: d * lerp(auto.strength[0], auto.strength[1], r(2)), width: lerp(auto.width[0], auto.width[1], r(3)), speed: lerp(auto.speed[0], auto.speed[1], r(4)) });
        nAuto++;
        nextAuto += lerp(auto.every[0], auto.every[1], r(11));
      }
      // (gone once its tail has left the bounds)
      for (let i = list.length - 1; i >= 0; i--) {
        const g = list[i];
        const back = g.x0 + g.c * (t - g.t0) - dirOf(g.c) * (g.tail + 4);
        if (dirOf(g.c) > 0 ? back > bounds[1] : back < bounds[0]) list.splice(i, 1);
      }
    },
    // The gusts alone at (t, x): what ruffles water and lifts a fallen leaf.
    gustAt(t, x) {
      let w = 0;
      for (const g of list) {
        if (t < g.t0) continue;
        const d = dirOf(g.c);
        const s = (g.x0 + g.c * (t - g.t0) - x) * d;
        if (s < -g.rise || s > g.tail) continue;
        let e = s < 0 ? smooth(1 + s / g.rise) : 1 - smooth(s / g.tail);
        e *= 0.8 + 0.2 * noise1(seed + g.id * 31, s / 37);
        if (g.region) e *= smooth((x - g.region[0]) / 24) * smooth((g.region[1] - x) / 24);
        w += g.A * e;
      }
      return w;
    },
    at(t, x, y = ground) {
      let w = F.base + F.wander * noise1(seed + 3, t / 6.5) + F.fine * noise2(seed + 5, x / 90, t * 0.55) + F.gustAt(t, x);
      // (calmer down among the grass than up in the treetops)
      if (shelter) w *= 1 - shelter + shelter * smooth((ground - y) / 110);
      return w;
    },
    reset() {
      list.length = 0;
      made = 0;
      nAuto = 0;
      nextAuto = Infinity;
    },
  };
  return F;
}

// ---------- The world: clock, wind, walkers, events ----------
export function makeWorld(o = {}) {
  const seed = o.seed ?? 1;
  const wind = makeWind({ seed, ...(o.wind ?? {}) });
  const teleport = o.teleport ?? 80;
  let acc = 0;
  let lastIn = null;
  let lastDay = null;
  const hist = new Map();
  const queue = [];
  const W = {
    seed,
    STEP,
    t: 0,
    k: 0,
    u: 0,
    wind,
    props: [],
    walkers: [],
    daylight: o.daylight ?? 1,
    // (the walk's step, for keeping swinging things' periods away from it)
    stepT: o.stepT ?? 0.45,
    // (how strongly a walker pushes the air: candles lean and curtains stir as someone passes)
    wake: o.wake ?? 0.6,
    add(p) {
      p.W = W;
      W.props.push(p);
      return p;
    },
    windAt(x, y) {
      let w = wind.at(W.t, x, y);
      for (const k of W.walkers) {
        if (!k.vx) continue;
        const r = (k.r ?? 8) * 2.6;
        const h = k.h ?? 40;
        w += k.vx * W.wake * bump((x - k.x) / r) * bump((y - (k.y - h * 0.5)) / (h * 0.85));
      }
      return w;
    },
    gustAt(x) {
      return wind.gustAt(W.t, x);
    },
    gust(g) {
      wind.gust({ at: W.t, ...g });
    },
    // Kick everything near (x, y): a slam, a landing, a hit. Falls off softly to nothing at `radius`.
    shake(x, y, power, radius = 140) {
      for (const p of W.props) {
        if (!p.kick || p.x == null) continue;
        const d = Math.hypot(p.x - x, (p.y ?? y) - y);
        if (d < radius) p.kick(power * bump(d / radius), x, y);
      }
    },
    schedule(at, fn) {
      queue.push([at, fn]);
      queue.sort((a, b) => a[0] - b[0]);
    },
    step(dt, input = {}) {
      const dtc = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
      const a0 = acc;
      acc += dtc;
      const n = Math.floor(acc / STEP + 1e-9);
      acc = Math.max(0, acc - n * STEP);
      const now = input.walkers ?? [];
      const day = input.daylight ?? W.daylight;
      for (let s = 1; s <= n; s++) {
        // (each step's inputs where they were at that step's moment between the last frame and this one)
        const f = dtc > 0 ? clamp((s * STEP - a0) / dtc, 0, 1) : 1;
        W.walkers = now.map((k) => {
          const p = lastIn?.get(k.id);
          if (!p || Math.hypot(k.x - p.x, k.y - p.y) > teleport) return { ...k, cut: true };
          return { ...k, x: lerp(p.x, k.x, f), y: lerp(p.y, k.y, f), weight: lerp(p.weight ?? 1, k.weight ?? 1, f) };
        });
        W.daylight = lastDay == null ? day : lerp(lastDay, day, f);
        fixed();
      }
      lastIn = new Map(now.map((k) => [k.id, k]));
      lastDay = day;
      W.u = acc / STEP;
    },
    reset({ time = false } = {}) {
      for (const p of W.props) p.reset();
      acc = 0;
      W.u = 0;
      lastIn = null;
      lastDay = null;
      hist.clear();
      W.walkers = [];
      if (time) {
        W.k = 0;
        W.t = 0;
        queue.length = 0;
        wind.reset();
      }
    },
    // Settle a scene before it's shown: `s` seconds of steps on these inputs.
    preroll(s = 2, input = {}) {
      const now = input.walkers ?? [];
      W.daylight = input.daylight ?? W.daylight;
      for (let k = Math.round(s / STEP); k > 0; k--) {
        W.walkers = now.map((w) => ({ ...w }));
        fixed();
      }
      lastIn = new Map(now.map((k) => [k.id, k]));
      lastDay = W.daylight;
      acc = 0;
      W.u = 0;
      for (const p of W.props) p.save();
    },
    // Everything that should come to rest has? (steady movers, a clock or a windmill, are skipped)
    settled(eps = 0.01) {
      return W.props.every((p) => p.alive || p.settled(eps));
    },
    ok() {
      return W.props.every((p) => !p.finite || p.finite());
    },
  };
  function fixed() {
    W.k++;
    W.t = W.k * STEP;
    while (queue.length && queue[0][0] <= W.t + 1e-9) queue.shift()[1](W);
    wind.step(W.t);
    // (each walker's speed, from the steps, smoothed a little: a cut starts it at rest)
    for (const k of W.walkers) {
      const h = hist.get(k.id);
      if (!h || k.cut) {
        hist.set(k.id, { x: k.x, y: k.y, vx: 0, vy: 0 });
        k.vx = 0;
        k.vy = 0;
        continue;
      }
      h.vx += ((k.x - h.x) / STEP - h.vx) * SMOOTH;
      h.vy += ((k.y - h.y) / STEP - h.vy) * SMOOTH;
      h.x = k.x;
      h.y = k.y;
      k.vx = h.vx;
      k.vy = h.vy;
    }
    for (const p of W.props) p.save();
    for (const p of W.props) p.step(W);
  }
  return W;
}

// ---------- Hanging things: a pendulum chain ----------
// Each segment a pendulum hanging off the tip of the one before (a lantern's chain, then its body), angles
// in the world from straight down (+ swings toward +x). Per segment: len (px), period (s, the swing's own
// time: kept away from the walk's step), zeta (how quickly it calms: 0.05 rings a long time, 0.5 barely
// swings), sail (how much the wind pushes it), limit (how far it may swing, radians), follow (how stiffly it
// keeps in line with the segment above: a lantern body on its hook). The pivot may ride something else
// (`pivot: () => [x, y]`, read each step): its acceleration swings the chain, as a branch shaking a fruit.
export function makeHanger(o) {
  const segs = o.segs.map((s) => ({ period: 1.4, zeta: 0.12, sail: 1, limit: 1.25, follow: 0, ...s }));
  const n = segs.length;
  const th = track(n);
  const om = new Float64Array(n);
  const piv = track(2);
  let h1 = null;
  let h2 = null;
  const accS = Array.from({ length: n }, () => [0, 0]);
  const P = {
    kind: o.kind ?? 'hang',
    x: o.x,
    y: o.y,
    segs,
    th: th.cur,
    om,
    save() {
      th.save();
      piv.save();
    },
    period(i = 0) {
      return segs[i].period;
    },
    step(W) {
      for (const s of segs) s.w ??= TAU / safePeriod(s.period, W.stepT);
      const [px, py] = o.pivot ? o.pivot() : [o.x, o.y];
      piv.cur[0] = px;
      piv.cur[1] = py;
      if (P.x == null || o.pivot) {
        P.x = px;
        P.y = py;
      }
      // (each segment's base, and how it's accelerating: a pendulum on a moving base swings against it)
      const bases = [];
      let bx = px;
      let by = py;
      for (let i = 0; i < n; i++) {
        bases.push(bx, by);
        bx += Math.sin(th.cur[i]) * segs[i].len;
        by += Math.cos(th.cur[i]) * segs[i].len;
      }
      for (let i = 0; i < n; i++) {
        let ax = 0;
        let ay = 0;
        if (h2) {
          ax = (bases[2 * i] - 2 * h1[2 * i] + h2[2 * i]) / (STEP * STEP);
          ay = (bases[2 * i + 1] - 2 * h1[2 * i + 1] + h2[2 * i + 1]) / (STEP * STEP);
        }
        accS[i][0] += (ax - accS[i][0]) * SMOOTH;
        accS[i][1] += (ay - accS[i][1]) * SMOOTH;
      }
      h2 = h1;
      h1 = bases;
      for (let i = 0; i < n; i++) {
        const s = segs[i];
        const a = th.cur[i];
        const g = s.w * s.w * s.len;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const bobX = bases[2 * i] + sn * s.len;
        const bobY = bases[2 * i + 1] + c * s.len;
        let al = (-accS[i][0] * c - (g - accS[i][1]) * sn) / s.len;
        al += (s.sail * W.windAt(bobX, bobY) * c) / s.len;
        al -= 2 * s.zeta * s.w * om[i];
        if (s.follow && i > 0) al -= s.follow * s.w * s.w * wrapAngle(a - th.cur[i - 1]);
        om[i] += al * STEP;
        th.cur[i] += om[i] * STEP;
        if (th.cur[i] > s.limit) {
          th.cur[i] = s.limit;
          if (om[i] > 0) om[i] *= -0.3;
        } else if (th.cur[i] < -s.limit) {
          th.cur[i] = -s.limit;
          if (om[i] < 0) om[i] *= -0.3;
        }
      }
    },
    // A push: power in px/s at the bottom, away from where it came from (fromX), or + when unsaid.
    kick(power, fromX) {
      const d = fromX == null ? 1 : Math.sign(P.x - fromX) || 1;
      for (let i = 0; i < n; i++) om[i] += (d * power * (0.6 + (0.4 * (i + 1)) / n)) / Math.max(4, segs[i].len) / Math.sqrt(i + 1);
    },
    // Where to draw it now: the pivot, each segment's tip and angle (eased between steps).
    pose(u = P.W?.u ?? 0) {
      let x = piv.at(0, u);
      let y = piv.at(1, u);
      const pts = [[x, y]];
      const ang = [];
      for (let i = 0; i < n; i++) {
        const a = th.at(i, u);
        ang.push(a);
        x += Math.sin(a) * segs[i].len;
        y += Math.cos(a) * segs[i].len;
        pts.push([x, y]);
      }
      return { pts, ang };
    },
    reset() {
      th.zero();
      om.fill(0);
      h1 = h2 = null;
      for (const a of accS) a[0] = a[1] = 0;
    },
    settled(eps = 0.01) {
      for (let i = 0; i < n; i++) if (Math.abs(om[i]) > eps * 4 || Math.abs(th.cur[i]) > eps * 6) return false;
      return true;
    },
    finite() {
      return finite(th.cur) && finite(om);
    },
  };
  return P;
}

// ---------- Hinges: doors, gates, shutters, lids, levers ----------
// An angle on a hinge between limits [lo, hi], driven toward a goal by an eased motor (never a snap: the goal
// is reached along a smooth start and end in about `ease` seconds) through a spring that overshoots a little
// and settles (freq, zeta). Wind pushes it (sail, times its own side `windDir`), hits swing it, it bounces a
// little off its stops (`bounce`), and closing hard it slams (`slam`: shakes the world, so hanging things
// near swing). `latch`: held shut once closed (a door doesn't rattle in a breeze; shutters unlatched do).
//   auto doors: `sense` px; a walker that near opens it toward their side (`swing: 'toward'`, as the
//   standard says, or 'away'), and once nobody is near it closes again after `hold` s.
//   levers: `toggle()` flips between lo and hi, over the middle with a click.
export function makeHinge(o) {
  const H = {
    kind: o.kind ?? 'door',
    x: o.x,
    y: o.y,
    lo: o.lo ?? -1.6,
    hi: o.hi ?? 1.6,
    rest: o.rest ?? 0,
    openA: o.open ?? 1.45,
    goal: o.rest ?? 0,
    side: 1,
  };
  const freq = o.freq ?? 2.2;
  const zeta = o.zeta ?? 0.35;
  const ease = o.ease ?? 0.34;
  const sail = o.sail ?? 0;
  const bounce = o.bounce ?? 0.3;
  const latch = o.latch ?? false;
  const slam = o.slam ?? 0;
  const len = o.len ?? 20;
  const st = track(1);
  let v = 0;
  let tgt = H.rest;
  let tv = 0;
  let latched = latch;
  let lastNear = -9;
  let kickV = 0;
  st.cur[0] = H.rest;
  st.prev[0] = H.rest;
  Object.assign(H, {
    save() {
      st.save();
    },
    get a() {
      return st.cur[0];
    },
    open(side = 1) {
      H.side = side < 0 ? -1 : 1;
      H.goal = clamp(H.rest + H.side * H.openA, H.lo, H.hi);
      latched = false;
    },
    close() {
      H.goal = H.rest;
    },
    toggle() {
      H.goal = H.goal > (H.lo + H.hi) / 2 ? H.lo : H.hi;
      latched = false;
    },
    // A hit: power in rad/s (+ or -).
    hit(power) {
      kickV += power;
      if (Math.abs(power) > 0.5) latched = false;
    },
    kick(power, fromX) {
      if (latched) return;
      const d = fromX == null ? 1 : Math.sign(H.x - fromX) || 1;
      kickV += (d * power) / Math.max(6, len);
    },
    step(W) {
      // (an auto door: who's near, and on which side)
      if (o.sense) {
        let near = null;
        for (const k of W.walkers) if (Math.abs(k.x - H.x) < o.sense && Math.abs(k.y - H.y) < (o.senseY ?? 60) && (!near || Math.abs(k.x - H.x) < Math.abs(near.x - H.x))) near = k;
        if (near) {
          lastNear = W.t;
          if (H.goal === H.rest) {
            const s = Math.sign(near.x - H.x) || -1;
            H.open(o.swing === 'away' ? -s : s);
          }
        } else if (H.goal !== H.rest && W.t - lastNear > (o.hold ?? 0.6)) H.close();
      }
      // (the motor's target eases toward the goal: critically damped, a smooth start and end)
      const wm = 4.8 / ease;
      tv += (wm * wm * (H.goal - tgt) - 2 * wm * tv) * STEP;
      tgt += tv * STEP;
      const w = TAU * freq;
      let a = st.cur[0];
      if (latched && Math.abs(a - H.rest) < 0.02 && H.goal === H.rest && Math.abs(kickV) < 1e-9) {
        st.cur[0] = H.rest;
        v = 0;
        return;
      }
      let al = w * w * (tgt - a) - 2 * zeta * w * v;
      if (sail) al += sail * W.windAt(H.x + Math.cos(a) * len * 0.6, H.y) * (o.windDir ?? 1) * (0.35 + Math.abs(Math.sin(a)));
      v += al * STEP + kickV;
      kickV = 0;
      a += v * STEP;
      if (a < H.lo || a > H.hi) {
        const lim = a < H.lo ? H.lo : H.hi;
        const hard = Math.abs(v);
        a = lim;
        v = -v * bounce;
        if (slam && hard > 2.5 && Math.abs(lim - H.rest) < 0.05) W.shake(H.x, H.y, slam * Math.min(1, hard / 6), o.slamRadius ?? 160);
      }
      // (closing onto the frame: a soft bump on the rest stop when it shuts from one side)
      if (H.goal === H.rest && o.stop !== false && (st.cur[0] - H.rest) * (a - H.rest) < 0 && Math.abs(v) > 0.2) {
        const hard = Math.abs(v);
        a = H.rest;
        v = -v * bounce;
        if (slam && hard > 2.5) W.shake(H.x, H.y, slam * Math.min(1, hard / 6), o.slamRadius ?? 160);
        if (latch && hard < 4) latched = true;
      }
      st.cur[0] = a;
      if (latch && H.goal === H.rest && Math.abs(a - H.rest) < 0.004 && Math.abs(v) < 0.05) latched = true;
    },
    pose(u = H.W?.u ?? 0) {
      return { a: st.at(0, u) };
    },
    reset() {
      st.cur[0] = st.prev[0] = H.rest;
      v = tv = kickV = 0;
      tgt = H.goal = H.rest;
      latched = latch;
    },
    settled(eps = 0.01) {
      return Math.abs(v) < eps * 4 && Math.abs(tv) < eps * 4 && Math.abs(st.cur[0] - tgt) < eps * 3;
    },
    finite() {
      return Number.isFinite(st.cur[0]) && Number.isFinite(v);
    },
    speed() {
      return v;
    },
  });
  return H;
}
