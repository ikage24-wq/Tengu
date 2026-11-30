// Rig 2's animation layers (docs/rigging.md section 12): a stack of layers over a rig's own pose, each with a
// body-part mask, so a move can play on the arms while the walk keeps the legs (carrying something in both
// hands while walking, a wave while running, a shiver over anything). Pure maths on channel values (a pose
// is { channel: number }); no drawing. Rigs opt in: nothing here runs unless a rig asks for it.
//
//   const L = makeLayers({ groups: { arms: ['shN', 'elN', ...], legs: [...] }, angles: ['wa'] });
//   L.play('carry', { pose: { shN: -40, elN: -70 }, mask: 'arms', slot: 'action' });   // or clip: (t, base) => pose
//   L.play('shiver', { clip: (t) => ({ chest: Math.sin(t * 40) }), mode: 'additive', slot: 'additive', weight: 0.5 });
//   L.stop('carry');
//   each frame:  pose = L.apply(base, now, dt)      // base: the rig's own pose (its idle, walk or move)
//   or, declared on a monster each frame:  L.sync([{ name, pose | clip, mask, mode, slot, weight, at }], now)
//
// The stack, in order (section 12): locomotion (the rig's own pose, the base) -> action (arms, chest) -> look
// -> face -> additive (breath, shiver, flinch) -> ik -> physics. Within a slot, layers apply in the order they
// started. Each layer is:
//   mask    which channels it touches, and how much: a group name, a channel, a list of either, or
//           { channel or group: weight 0..1 }; omitted, every channel its pose names
//   mode    'override' (default): its pose replaces what's below by its weight; 'additive': its pose is
//           added on top (offsets, e.g. a breath or a flinch)
//   weight  0..1, eased (smoothstep over `fade` seconds) whenever it changes; never snapped
//   blend   how it comes in, goes out or swaps its pose: 'inertia' (default) or 'fade'.
//           'inertia' (dead blending, Holden 2023; the idea of Bollo's inertialization, GDC 2018): at the
//           change, every channel it touches carries on from where it was at the speed it had, that speed
//           fading (half-life `halflife`), while the new pose blends in over `blend` seconds, eased; so the
//           old motion's speed flows into the new one and nothing snaps, and the new move keeps its own
//           timing from its first frame (a cross-fade would start it slow). 'fade': the weight ramps instead.
// Angle channels named in `angles` (degrees) blend the short way round.

export const SLOTS = ['locomotion', 'action', 'look', 'face', 'additive', 'ik', 'physics'];

const smooth = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const near = (v, ref) => v + 360 * Math.round((ref - v) / 360);

export function makeLayers({ groups = {}, angles = [], halflife = 0.07, blend = 0.2, fade = 0.25 } = {}) {
  const ANG = new Set(angles);
  const layers = new Map();
  let order = 0;
  // (per channel: a dead blend in progress { x, v, t, T }, the last output and its speed)
  const dead = {};
  let prev = null;
  let prevV = {};
  let lastNow = null;
  // Channels a mask touches, each with its weight.
  function maskOf(mask, pose) {
    const out = new Map();
    const add = (name, w) => {
      const list = groups[name];
      if (list) for (const ch of list) out.set(ch, Math.max(out.get(ch) ?? 0, w));
      else out.set(name, Math.max(out.get(name) ?? 0, w));
    };
    if (mask == null) {
      for (const ch of Object.keys(pose ?? {})) out.set(ch, 1);
      return { map: out, all: true };
    }
    if (typeof mask === 'string') add(mask, 1);
    else if (Array.isArray(mask)) for (const n of mask) add(n, 1);
    else for (const [n, w] of Object.entries(mask)) add(n, Math.min(1, Math.max(0, w)));
    return { map: out, all: false };
  }
  // A layer's channels this moment (a mask left open takes whatever its pose names).
  const touched = (L, pose) => (L.mask.all ? maskOf(null, pose).map : L.mask.map);
  // Start a dead blend on these channels: each carries on from its last output at its last speed.
  function inertia(chs, T) {
    if (!prev) return;
    for (const ch of chs) {
      if (prev[ch] == null) continue;
      // (a blend already running restarts from where it is shown now, at the speed it has: continuous)
      dead[ch] = { x: prev[ch], v: prevV[ch] ?? 0, t: 0, T: Math.max(1e-3, T) };
    }
  }
  const weightAt = (L, now) => {
    const r = L.ramp;
    if (!r) return L.w;
    const u = r.dur > 0 ? smooth((now - r.t0) / r.dur) : 1;
    L.w = r.w0 + (r.goal - r.w0) * u;
    if (u >= 1) L.ramp = null;
    return L.w;
  };
  const clipOf = (o) => {
    if (typeof o.clip === 'function') return o.clip;
    if (o.pose) {
      const p = o.pose;
      return () => p;
    }
    return () => ({});
  };

  const api = {
    SLOTS,
    layers,
    // Start (or swap) a layer's pose. `at`: when it started (its clip's time 0), default now.
    play(name, o = {}, now = lastNow ?? 0) {
      const old = layers.get(name);
      const slot = o.slot ?? old?.slot ?? 'action';
      const L = {
        name,
        slot,
        rank: SLOTS.indexOf(slot) >= 0 ? SLOTS.indexOf(slot) : 1,
        n: old?.n ?? order++,
        clip: clipOf(o),
        mode: o.mode ?? 'override',
        mask: maskOf(o.mask, o.pose),
        at: o.at ?? now,
        w: old ? weightAt(old, now) : 0,
        ramp: null,
        blend: o.blend ?? 'inertia',
        T: o.blendT ?? blend,
        fadeT: o.fade ?? fade,
        stopping: false,
        src: o,
      };
      const goal = Math.min(1, Math.max(0, o.weight ?? 1));
      if (L.blend === 'fade') L.ramp = { w0: L.w, goal, t0: now, dur: L.fadeT };
      else {
        L.w = goal;
        // (every channel the old pose or the new one touches carries on and flows into the new pose)
        const chs = new Set([...(old ? touched(old, old.lastPose).keys() : []), ...touched(L, L.clip(0, prev ?? {}, now)).keys()]);
        inertia(chs, L.T);
      }
      layers.set(name, L);
      return L;
    },
    // Take a layer off: by inertia (default) or a fade; gone once its weight reaches 0.
    stop(name, o = {}, now = lastNow ?? 0) {
      const L = layers.get(name);
      if (!L || L.stopping) return;
      L.stopping = true;
      if ((o.blend ?? L.blend) === 'fade') L.ramp = { w0: weightAt(L, now), goal: 0, t0: now, dur: o.fade ?? L.fadeT };
      else {
        inertia(touched(L, L.lastPose).keys(), o.blendT ?? L.T);
        layers.delete(name);
      }
    },
    // Ease a layer's weight to `w` over `dur` seconds (smoothstep).
    weight(name, w, dur = fade, now = lastNow ?? 0) {
      const L = layers.get(name);
      if (!L) return;
      L.ramp = { w0: weightAt(L, now), goal: Math.min(1, Math.max(0, w)), t0: now, dur };
    },
    active: (name) => layers.has(name) && !layers.get(name).stopping,
    // Declared each frame (a monster's m.r2layers): new names start, missing ones stop, a changed `at` restarts
    // its clip, a changed weight eases there; a pose or clip that's merely rebuilt each frame is just updated.
    sync(list, now) {
      const seen = new Set();
      for (const o of list ?? []) {
        if (!o?.name) continue;
        seen.add(o.name);
        const L = layers.get(o.name);
        if (!L || L.stopping || (o.at != null && o.at !== L.src.at)) api.play(o.name, o, now);
        else {
          if (o.mask !== L.src.mask) L.mask = maskOf(o.mask, o.pose);
          L.clip = clipOf(o);
          L.src = o;
          const goal = Math.min(1, Math.max(0, o.weight ?? 1));
          if (Math.abs(goal - (L.ramp ? L.ramp.goal : L.w)) > 1e-9) api.weight(o.name, goal, o.fade ?? L.fadeT, now);
        }
      }
      for (const name of [...layers.keys()]) if (!seen.has(name)) api.stop(name, {}, now);
    },
    // The stack over `base` at `now` (seconds), `dt` this frame's time.
    apply(base, now, dt) {
      lastNow = now;
      const out = { ...base };
      const list = [...layers.values()].sort((p, q) => p.rank - q.rank || p.n - q.n);
      for (const L of list) {
        const w = weightAt(L, now);
        if (L.stopping && !L.ramp && w <= 1e-4) {
          layers.delete(L.name);
          continue;
        }
        const pose = L.clip(now - L.at, out, now) ?? {};
        L.lastPose = pose;
        if (w <= 1e-6) continue;
        const map = touched(L, pose);
        for (const [ch, mw] of map) {
          const v = pose[ch];
          if (v == null || !Number.isFinite(v)) continue;
          const k = w * mw;
          if (L.mode === 'additive') out[ch] = (out[ch] ?? 0) + v * k;
          else {
            const from = out[ch] ?? 0;
            const to = ANG.has(ch) ? near(v, from) : v;
            out[ch] = from + (to - from) * k;
          }
        }
      }
      // The dead blends: each channel's old motion carried on at its fading speed, the live pose eased in.
      const step = Math.max(0, dt ?? 0);
      const decay = Math.exp((-step * Math.LN2) / halflife);
      for (const [ch, d] of Object.entries(dead)) {
        d.v *= decay;
        d.x += d.v * step;
        d.t += step;
        const u = smooth(d.t / d.T);
        const live = out[ch] ?? d.x;
        const to = ANG.has(ch) ? near(live, d.x) : live;
        out[ch] = d.x + (to - d.x) * u;
        if (d.t >= d.T) delete dead[ch];
      }
      // (the output and its speed, for the next blend to carry on from)
      if (prev && step > 0) {
        const v = {};
        for (const [ch, x] of Object.entries(out)) if (prev[ch] != null) v[ch] = (x - prev[ch]) / step;
        prevV = v;
      }
      if (step > 0 || !prev) prev = out;
      return out;
    },
    // Blending right now? (a channel still carrying the old motion)
    blending: (ch) => (ch ? Boolean(dead[ch]) : Object.keys(dead).length > 0),
    reset() {
      layers.clear();
      for (const k of Object.keys(dead)) delete dead[k];
      prev = null;
      prevV = {};
    },
  };
  return api;
}
