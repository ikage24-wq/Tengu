// The animation generators (docs/studio.md, "Generators"), as keys for the Animation tool to polish:
//   moveDraft     an attack from the rig's own idle and attack poses: anticipation (a wind-up the other way),
//                 the strike, the follow-through past it, the settle back; timed by the character (snappy, as
//                 made, lazy like Nightquill, heavy) and as exaggerated as asked ("waaay more expressive")
//   idleLife      a long loop of little life laid over the idle: glances, sighs, fidgets, at uneven, unrepeating
//                 times from the seed, so an idle never visibly loops
//   SPRING_PRESETS  how loose parts (hair, cloth, tails, ears) swing: bouncy, heavy, floaty, snappy
// Pure data: frames of channel values in, a move ({ len, loop, keys: [{ t, ease, ch }] }) out.
import { rngOf, spread } from './gen.js';

export const TIMINGS = {
  snappy: { name: 'Snappy', antic: 0.16, strike: 0.07, follow: 0.14, settle: 0.28 },
  normal: { name: 'As made', antic: 0.26, strike: 0.1, follow: 0.2, settle: 0.4 },
  lazy: { name: 'Slow and lazy', antic: 0.48, strike: 0.16, follow: 0.34, settle: 0.75 },
  heavy: { name: 'Heavy', antic: 0.4, strike: 0.12, follow: 0.28, settle: 0.6 },
};
// (squash channels kept small: volume kept, never a rubber stretch)
const SQUASHY = /squash|stretch|^sx$|^sy$|scale/i;
const r2 = (v) => Math.round(v * 1000) / 1000;

const avg = (frames) => {
  const out = {};
  const n = {};
  for (const f of frames) for (const [k, v] of Object.entries(f.ch)) {
    if (!Number.isFinite(v)) continue;
    out[k] = (out[k] ?? 0) + v;
    n[k] = (n[k] ?? 0) + 1;
  }
  for (const k of Object.keys(out)) out[k] /= n[k];
  return out;
};

// idle: frames of the rig standing; act: frames of it attacking. { exaggerate 0..1, timing, big }.
export function moveDraft(idleFrames, actFrames, { exaggerate = 0.5, timing = 'normal', big = false } = {}) {
  const rest = avg(idleFrames);
  const chans = Object.keys(rest);
  // (how far each channel ever goes in the attack, to weigh them against each other)
  const range = {};
  for (const k of chans) {
    const vs = actFrames.map((f) => f.ch[k]).filter(Number.isFinite);
    range[k] = vs.length ? Math.max(...vs) - Math.min(...vs) : 0;
  }
  const far = (f) => chans.reduce((a, k) => a + (range[k] > 1e-6 ? Math.abs((f.ch[k] ?? rest[k]) - rest[k]) / range[k] : 0), 0);
  const peak = actFrames.reduce((a, f) => (far(f) > far(a) ? f : a), actFrames[0]);
  const delta = {};
  const big1 = Math.max(1e-6, ...chans.map((k) => Math.abs((peak.ch[k] ?? rest[k]) - rest[k])));
  for (const k of chans) {
    const d = (peak.ch[k] ?? rest[k]) - rest[k];
    if (Math.abs(d) > big1 * 0.04) delta[k] = d;
  }
  const T = TIMINGS[timing] ?? TIMINGS.normal;
  const ex = 1 + exaggerate * (big ? 1.2 : 0.8);
  const at = (mult, k) => r2(rest[k] + delta[k] * (SQUASHY.test(k) ? Math.max(-1.1, Math.min(1.1, mult)) : mult));
  const keyOf = (mult) => Object.fromEntries(Object.keys(delta).map((k) => [k, at(mult, k)]));
  const t1 = T.antic * (big ? 1.35 : 1);
  const t2 = t1 + T.strike;
  const t3 = t2 + T.follow;
  const t4 = t3 + T.settle;
  const keys = [
    { t: 0, ease: 'smooth', ch: keyOf(0) },
    { t: r2(t1), ease: 'smooth', ch: keyOf(-0.35 * ex) },
    ...(big ? [{ t: r2(t1 + 0.12), ease: 'hold', ch: keyOf(-0.38 * ex) }] : []),
    { t: r2(t2 + (big ? 0.12 : 0)), ease: 'out', ch: keyOf(1.05 * ex) },
    { t: r2(t3 + (big ? 0.12 : 0)), ease: 'back', ch: keyOf(1.2 * ex) },
    { t: r2(t4 + (big ? 0.12 : 0)), ease: 'smooth', ch: keyOf(0) },
  ];
  return { len: r2(t4 + (big ? 0.12 : 0)), loop: false, keys, channels: Object.keys(delta) };
}

// The channels by what they move (by name): a glance turns these, a sigh these, a fidget these.
const LOOK = /head|look|eye|gaze|neck/i;
const BREATH = /lean|breath|chest|torso|body|tilt|lift/i;
const FIDGET = /arm|hand|fing|tail|ear|wing|foot|paw|wag|wrist|elbow|shoulder|shrug|^(sh|el|wr)[NFLR]?$/i;

// A long loop of little life over the idle: the rig's own resting values (idle frames) and how far each channel
// moves in its idle, glances, sighs and fidgets placed apart at uneven times. { len (s), amount 0..1 }.
export function idleLife(idleFrames, seed = 1, { len = 30, amount = 0.6 } = {}) {
  const r = rngOf(seed);
  const rest = avg(idleFrames);
  const span = {};
  for (const k of Object.keys(rest)) {
    const vs = idleFrames.map((f) => f.ch[k]).filter(Number.isFinite);
    span[k] = Math.max(0.04, (Math.max(...vs) - Math.min(...vs)) || 0.04);
  }
  const look = Object.keys(rest).filter((k) => LOOK.test(k) && !SQUASHY.test(k));
  const breath = Object.keys(rest).filter((k) => BREATH.test(k) && !SQUASHY.test(k));
  const fidget = Object.keys(rest).filter((k) => FIDGET.test(k) && !SQUASHY.test(k));
  const keys = [{ t: 0, ease: 'smooth', ch: {} }];
  const times = spread(r, { x0: 1.2, x1: len - 2.5, gap: 2.2, max: Math.round(len / (5.5 - amount * 2.5)) });
  const used = new Set();
  for (const t of times) {
    const kind = r.pick([look.length && 'glance', breath.length && 'sigh', fidget.length && 'fidget'].filter(Boolean));
    if (!kind) break;
    const pool = kind === 'glance' ? look : kind === 'sigh' ? breath : fidget;
    const picks = pool.filter(() => r() < 0.6);
    const chs = picks.length ? picks : [r.pick(pool)];
    const ch = {};
    for (const k of chs) {
      const side = r() < 0.5 ? -1 : 1;
      ch[k] = r2(rest[k] + side * span[k] * r.range(1.2, 2.6) * (0.6 + amount * 0.8));
      used.add(k);
    }
    // (in, a moment held, back out: a glance is quick, a sigh slow)
    const inT = kind === 'glance' ? 0.22 : kind === 'sigh' ? 0.9 : 0.35;
    const hold = kind === 'glance' ? r.range(0.5, 1.3) : kind === 'sigh' ? r.range(0.3, 0.6) : r.range(0.2, 0.5);
    const back = Object.fromEntries(Object.keys(ch).map((k) => [k, r2(rest[k])]));
    keys.push({ t: r2(t), ease: 'smooth', ch: back });
    keys.push({ t: r2(t + inT), ease: kind === 'glance' ? 'out' : 'smooth', ch });
    keys.push({ t: r2(t + inT + hold), ease: 'hold', ch });
    keys.push({ t: r2(t + inT + hold + (kind === 'sigh' ? 1.1 : 0.4)), ease: 'smooth', ch: back });
  }
  keys[0].ch = Object.fromEntries([...used].map((k) => [k, r2(rest[k])]));
  keys.push({ t: len, ease: 'smooth', ch: { ...keys[0].ch } });
  keys.sort((a, b) => a.t - b.t);
  return { len, loop: true, keys, channels: [...used] };
}

// How a loose part swings: [stiffness, damping] for its spring (the rig's own springs, render/mobs/rig.js).
export const SPRING_PRESETS = {
  bouncy: { name: 'Bouncy', k: 140, c: 7 },
  heavy: { name: 'Heavy', k: 60, c: 13 },
  floaty: { name: 'Floaty', k: 34, c: 5 },
  snappy: { name: 'Snappy', k: 260, c: 20 },
};
