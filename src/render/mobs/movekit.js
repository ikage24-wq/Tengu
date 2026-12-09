// The move maker (2026-12-09, the player: helpers, so a monster or boss at the high standard doesn't take forever).
// The running machinery of a monster's acts, worked out on the Snow Girl: shared MECHANICS only. Every monster's
// poses, keys, faces, effects and timing stay its own (the player, 2026-12-08: "every monster's moves its own,
// heavily animated, lots of frames").
//
// Its act each frame (see render/snowgirl/moves.js):
//   keys        [[t, pose, flag]] through lamiakit/anim.js track (smooth curves through every key). flag 'h' holds
//               there; 'o' ARRIVES WITH AN OVERSHOOT and settles back (fluid(keys) expands them: write the pose once,
//               get the overshoot and settle; the fluid pass standard, 2026-12-04: many keys, overshoot/settle).
//   gear        layer(out, gear, keys, T, w, { map, rest, add }): '_' channels in the keys go to the painter's own
//               numbers (hat tilt, hem flare, squash...), the rest onto the pose; eased in by w.
//   attacks     attackClock(S, a, m, ATTACKS, POOL, { lead }): which attack and where in it (T: 0 is the hit, the
//               wind-up before). Wound up (the game gave it time), its keys run at an even pace through the game's
//               wind-up; in the field (no wind-up), its whole wind-up squeezed into `lead` seconds, every key kept,
//               and its own `field` beats, so it never snaps.
//   idles       idlePiece(S, now, { pieces, order, free, left }): an idle piece now and then while it's standing
//               free, in turn, only ones that fit the time it has; fades out over `fade` when it's interrupted.
//   blending    blendActs(S, mode, out, gear, dt): one act cut into by another eases in from where it was, carrying
//               on the way it was moving; a flinch or fall (`quick`) cuts in near at once.
import { clamp } from '../bossart/kit.js';
import { sm, hash, track, beatAt, chans } from '../lamiakit/anim.js';

export { sm, hash, track, beatAt };

// ---------- overshoot ----------
// Keys flagged 'o' become two: the pose pushed `over` past where it came from (each channel that changed), then the
// pose itself `settle` seconds later (at most half way to the next key), coming to rest there. Do it once, where
// the keys are made.
export function fluid(keys, { over = 0.15, settle = 0.12 } = {}) {
  const ch = chans(keys);
  const out = [];
  keys.forEach(([t, p, flag], i) => {
    if (flag !== 'o' || i === 0) {
      out.push(flag === 'o' ? [t, p] : keys[i]);
      return;
    }
    const past = {};
    for (const [k, vals] of Object.entries(ch)) {
      const v = vals[i];
      const v0 = vals[i - 1];
      if (typeof v === 'number' && typeof v0 === 'number' && k in p) past[k] = v + (v - v0) * over;
    }
    const next = keys[i + 1]?.[0] ?? t + settle * 2;
    out.push([t, { ...p, ...past }]);
    out.push([t + Math.min(settle, (next - t) / 2), p, 'h']);
  });
  return out;
}

// ---------- layering keys onto the pose ----------
// map: { _key: 'gearName' }; rest: { _key: its rest value }; add: gear names that add (a squash) instead of easing.
// Returns the beats due at T (face, hands...), for the caller to use.
export function layer(out, gear, keys, T, w, { map = {}, rest = {}, add = [] } = {}) {
  const P = track(keys, T, { ...out, ...rest });
  for (const [k, v] of Object.entries(P)) {
    const g = map[k];
    if (g && add.includes(g)) gear[g] = (gear[g] ?? 0) + v * w;
    else if (g) {
      const base = gear[g] ?? rest[k] ?? 0;
      gear[g] = base + (v - base) * w;
    } else out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  }
}

// ---------- attacks ----------
// Its attack this frame, or null when none (a.ph from the rig: antic 0..1 winding up, since >= 0 after the hit).
// Each attack: { antic: seconds of wind-up its keys have (keys before 0), keys, beats, field: beats for the
// squeezed field wind-up }.
export function attackClock(S, a, m, attacks, pool, { lead = 0.16 } = {}) {
  const ph = a.ph ?? { antic: 0, since: -1 };
  if (!(ph.antic > 0 || ph.since >= 0)) {
    S.inAtk = false;
    return null;
  }
  // (a new attack: none running, or a fresh wind-up starting while the last one's still recovering)
  const fresh = ph.since < 0 && ph.antic > 0 && (S.atkSince ?? -1) >= 0;
  S.atkSince = ph.since;
  if (!S.inAtk || fresh) {
    S.atkN = (S.atkN ?? (m?.uid ?? 0)) + 1;
    S.atk = attacks[m?.move] ? m.move : pool[S.atkN % pool.length];
    S.wound = ph.antic > 0 && ph.since < 0;
  }
  S.inAtk = true;
  const A = attacks[S.atk];
  // (its wind-up run at an even pace through the game's own wind-up time: the eased `antic` would play the keys
  // nearly twice as fast in the middle and crawl into the release)
  const total = Math.max(0.2, m?.def?.fight?.windup ?? 0.5);
  const T = ph.since >= 0 ? ph.since - (S.wound ? 0 : lead) : (m?.windup ?? 0) > 0 ? -clamp(m.windup / total, 0, 1) * A.antic : -(1 - ph.antic) * A.antic;
  const keys = S.wound ? A.keys : (A.fieldKeys ??= A.keys.map(([kt, p, hh]) => [kt < 0 ? (kt * lead) / A.antic : kt, p, hh]));
  const beats = S.wound ? A.beats : (A.fieldBeats ??= [...(A.field ?? []), ...A.beats.filter(([bt]) => bt >= 0)].sort((p, q) => p[0] - q[0]));
  return { name: S.atk, n: S.atkN, A, keys, beats, T };
}

// ---------- idle pieces ----------
// The idle piece playing now ({ name, P, T, w }), or null. free: standing about with time for one; left: seconds
// till it must move on (its rest's end); pick: force one (sheets). Pieces: { dur, keys, beats, ... }.
export function idlePiece(S, now, dt, { pieces, order, free, left = Infinity, uid = 0, pick = null, fade = 0.3 } = {}) {
  if (!S.piece && free && now >= (S.nextAt ?? 0)) {
    S.pn ??= uid % order.length;
    let got = null;
    for (let i = 0; i < order.length && !got; i++) {
      const n = order[(S.pn + i) % order.length];
      if (pieces[n].dur + 0.2 <= left) {
        got = n;
        S.pn = (S.pn + i + 1) % order.length;
      }
    }
    if (pick) got = pick;
    if (got) {
      S.piece = got;
      S.at = now;
      S.w = 1;
      S.going = true;
    }
  }
  if (!S.piece) return null;
  const P = pieces[S.piece];
  const T = now - S.at;
  if (!free) S.going = false;
  S.w = S.going ? 1 : Math.max(0, S.w - dt / fade);
  if (T >= P.dur || S.w <= 0) {
    endPiece(S, now);
    return null;
  }
  return { name: S.piece, P, T, w: sm(S.w) };
}
// (the idle piece stopped: the next not before a short, varied while)
export function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.8 + hash(now) * 1.4;
  S.piece = null;
}

// ---------- blending acts ----------
// mode: which act this frame (a name that changes when a new one starts). gear: the painter's own numbers, `names`
// those to blend, rest(name) their rest. The old act's last pose carries on the way it was moving, slowing, as the
// new one takes over over `blend` seconds; `quick` modes over `quickDur`.
export function blendActs(S, mode, out, gear, dt, { names = [], rest = () => 0, blend = 0.2, quick = /^(hurt|fall)/, quickDur = 0.06 } = {}) {
  if (S.mode !== undefined && mode !== S.mode && S.last) S.from = { pose: S.last, vel: S.vel ?? {}, u: 0, t: 0, dur: quick.test(mode) ? quickDur : blend };
  S.mode = mode;
  if (S.from) {
    S.from.u += dt / S.from.dur;
    S.from.t += dt;
    const k = sm(Math.min(1, S.from.u));
    const drift = 0.07 * (1 - Math.exp(-S.from.t / 0.07));
    const F = (c) => S.from.pose[c] + (S.from.vel[c] ?? 0) * drift;
    for (const c of Object.keys(out)) if (typeof S.from.pose[c] === 'number') out[c] = F(c) + (out[c] - F(c)) * k;
    for (const g of names) if (typeof S.from.pose['_' + g] === 'number') gear[g] = F('_' + g) + ((gear[g] ?? rest(g)) - F('_' + g)) * k;
    if (S.from.u >= 1) S.from = null;
  }
  // (each channel's speed as drawn, for the next cut)
  const N = { ...out };
  for (const g of names) N['_' + g] = gear[g] ?? rest(g);
  if (S.last && dt > 0) {
    S.vel = {};
    for (const [c, v] of Object.entries(N)) if (typeof v === 'number' && typeof S.last[c] === 'number') S.vel[c] = (v - S.last[c]) / dt;
  }
  S.last = N;
}
