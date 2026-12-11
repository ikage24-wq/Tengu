// Nimbelle's moves (2026-12-12): her fight's casts (world/nimbelle.js, "Under the Weather") and her two close swipes,
// each acted out by her own rig over her act (act.js): held through its cast, wound up in its last half second, let fly
// as it lands. Everything she does is hers: a sulky rain cloud with a comically big umbrella, never hurried, every move
// done with the umbrella or her rain.
//
// Keys are [t, pose, flag] (render/mobs/movekit.js: smooth curves through every key; 'h' holds there, 'o' arrives with
// an overshoot and settles). Every value is an OFFSET onto her act's pose (an empty key {} is her act as it is). Her arms
// are written by their jobs, not their sides, as her act's are: T her umbrella arm, R her other arm (sT, eT, wT, shrT;
// sR, eR, wR, shrR): + sh swings the arm forward (the way she faces), + el bends the forearm forward and up, + hw
// turns the wrist the same way on either side (her rig's own: sh is forward when negative on both her arms, el is
// mirrored between them, hw isn't; read off her act's HOLD and REST, checked on the close-ups both ways). Her umbrella:
//   ua  its lean (radians from straight up) toward the way she faces (− back), taken over her act's by uw (0..1)
//   uo  how shut it is (0 open .. 1 furled)
//   us  how fast she spins it (turns a second)
// Beats change what she shows: her face, her hands' shapes ({ T, R }), and `shed` (drops shaken off her umbrella).
import { fluid, track, beatAt, sm, attackClock } from '../mobs/movekit.js';

const ROLE = { sT: ['sh', 'T'], eT: ['el', 'T'], wT: ['hw', 'T'], shrT: ['shrug', 'T'], sR: ['sh', 'R'], eR: ['el', 'R'], wR: ['hw', 'R'], shrR: ['shrug', 'R'] };
// (how each channel turns a job's value into its side's: sh flipped on both, el flipped on her near arm)
const SIGN = { sh: () => -1, el: (X) => (X === 'N' ? -1 : 1), hw: () => 1, shrug: () => 1 };
const UMB = new Set(['ua', 'uw', 'uo', 'us']);
// (a pose by jobs into the rig's channels for umbrella hand T)
function chanPose(p, T) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    const r = ROLE[k];
    if (!r) {
      o[k] = v;
      continue;
    }
    const X = r[1] === 'T' ? T : T === 'F' ? 'N' : 'F';
    o[r[0] + X] = v * SIGN[r[0]](X);
  }
  return o;
}
const cache = new Map();
function keysFor(keys, T) {
  let c = cache.get(keys);
  if (!c) cache.set(keys, (c = {}));
  return (c[T] ??= fluid(keys.map(([t, p, f]) => [t, chanPose(p, T), f])));
}
function poseFor(p, T) {
  let c = cache.get(p);
  if (!c) cache.set(p, (c = {}));
  return (c[T] ??= chanPose(p, T));
}
// (offsets added on, weighted; her umbrella's own numbers kept apart in `u`)
function layer(out, u, keys, T, w) {
  const P = track(keys, T, {});
  for (const [k, v] of Object.entries(P)) {
    if (UMB.has(k)) u[k] = (u[k] ?? 0) + v * w;
    else out[k] = (out[k] ?? 0) + v * w;
  }
}
function addPose(out, u, P, w) {
  for (const [k, v] of Object.entries(P)) {
    if (UMB.has(k)) u[k] = (u[k] ?? 0) + v * w;
    else out[k] = (out[k] ?? 0) + v * w;
  }
}
// (a run of quick alternating keys: n beats from t, dt apart, a and b in turn)
const alt = (t, n, dt, a, b) => Array.from({ length: n }, (_, i) => [t + i * dt, i % 2 ? b : a]);

// ---------- her casts ----------
export const CASTS = {
  // Do Not Disturb: hidden under her umbrella, tipped down over her face; she lifts it to peek out at you, looks you over,
  // sighs; snaps it shut and open again with a whump that shakes the drops off it. "Can't you see I'm sulking?"
  entrance: {
    hold: [
      [0, {}],
      [0.45, { ua: 0.12, uw: 1, sT: -16, eT: -48, head: 8, chest: 1.5, shrT: 2.5, shrR: 2.5, lift: -0.008 }, 'o'],
      ...alt(0.7, 4, 0.18, { head: 8.5, ua: 0.14, uw: 1, sT: -16, eT: -48 }, { head: 7.5, ua: 0.1, uw: 1, sT: -16, eT: -48 }),
      [1.5, { ua: 0.16, uw: 1, sT: -14, eT: -44, head: 3 }],
      [1.85, { ua: 0.3, uw: 1, head: -2, chest: 0, shrT: 0, shrR: 0, lift: 0 }, 'o'],
      [2.3, { ua: 0.25, uw: 1, head: -1, neckR: 2 }],
      [2.55, { ua: 0.25, uw: 1, head: 4, neckR: 1, shrT: -2.5, shrR: -2.5, lift: -0.006 }],
      [2.95, { ua: 0.2, uw: 1, head: 3, shrT: -1, shrR: -1, lift: -0.003 }],
      [3.15, { ua: 0.05, uw: 1, uo: 1, sT: 6, head: 1 }],
      [3.32, { ua: 0.05, uw: 1, uo: 0, sT: 0, head: -2, chest: 1, lift: 0.004 }, 'o'],
      [3.8, { ua: 0, uw: 0, head: 0, chest: 0, lift: 0 }],
      [4.2, {}],
    ],
    beats: [
      [0, { face: 'glum' }],
      [1.4, { face: 'skyward' }],
      [1.75, { face: 'sulky' }],
      [2.5, { face: 'sigh' }],
      [3.05, { face: 'sulky', hands: { R: 'grip' } }],
      [3.32, { shed: 1 }],
      [3.7, { hands: { R: 'rest' } }],
    ],
    wind: {},
    release: [[0, {}], [0.4, {}]],
    relBeats: [[0, { face: 'sulky' }]],
    relDur: 0.4,
  },
  // Rain Check: chin up at the sky, her free hand held out palm up to feel it; her umbrella tipped back out of the way;
  // then her palm turned down and pressed: the rain comes down in stripes.
  rain: {
    hold: [
      [0, {}],
      [0.4, { sR: 78, eR: 14, wR: -14, head: -8, chest: -1.5, ua: -0.35, uw: 0.6 }, 'o'],
      ...alt(0.9, 5, 0.26, { wR: -10, head: -9 }, { wR: -16, head: -7.5 }),
    ],
    loop: [0.9, 2.2],
    beats: [[0, { face: 'skyward', hands: { R: 'flat' } }]],
    wind: { sR: 84, eR: 6, wR: 8, head: -3, chest: 1 },
    release: [
      [0, { sR: 84, eR: 6, wR: 8, head: -3, chest: 1 }],
      [0.12, { sR: 60, eR: -6, wR: 22, head: 2, chest: 2, lift: -0.003 }, 'o'],
      [0.5, { sR: 30, eR: 0, wR: 6, head: 1 }],
      [1.0, {}],
    ],
    relBeats: [[0, { face: 'stormy', hands: { R: 'flat' } }], [0.6, { face: 'sulky', hands: { R: 'rest' } }]],
    relDur: 1.0,
  },
  // Puddle Stomp: she draws herself up, her cloud puffed, her umbrella upright; then bounces her cloud down hard.
  stomp: {
    hold: [
      [0, {}],
      [0.45, { lift: 0.016, chest: -1.5, head: -3, ua: 0, uw: 0.8, shrT: 1, shrR: 1, sR: -10, eR: 30 }, 'o'],
      ...alt(0.9, 4, 0.28, { lift: 0.018 }, { lift: 0.014 }),
    ],
    loop: [0.9, 2.0],
    beats: [[0, { face: 'stormy', hands: { R: 'grip' } }]],
    wind: { lift: 0.03, chest: -2.5, head: -4, ua: 0, uw: 0.8 },
    release: [
      [0, { lift: 0.03, chest: -2.5, head: -4, ua: 0, uw: 0.8 }],
      [0.09, { lift: -0.022, chest: 2.5, head: 4, shrT: 3, shrR: 3, ua: 0.1, uw: 0.8 }, 'o'],
      [0.35, { lift: -0.008, chest: 1, head: 2 }],
      [0.9, {}],
    ],
    relBeats: [[0, { face: 'shout' }], [0.5, { face: 'stormy' }]],
    relDur: 0.9,
  },
  // Brolly Bonk: her umbrella snapped shut and hoisted back over her shoulder; then bonked down in front of her.
  bonk: {
    hold: [
      [0, {}],
      [0.3, { uo: 1, ua: -0.2, uw: 0.7 }],
      [0.75, { uo: 1, ua: -0.12, uw: 1, sT: 10, eT: 30, head: -3, chest: -1.5, tilt: -2, lift: 0.006 }, 'o'],
      ...alt(1.0, 3, 0.2, { ua: -0.16, uw: 1, uo: 1 }, { ua: -0.08, uw: 1, uo: 1 }),
    ],
    loop: [1.0, 1.4],
    beats: [[0, { face: 'stormy', hands: { R: 'grip' } }]],
    wind: { uo: 1, ua: -0.22, uw: 1, sT: 16, eT: 40, head: -4, chest: -2.5, tilt: -3, lift: 0.01 },
    release: [
      [0, { uo: 1, ua: -0.22, uw: 1, sT: 16, eT: 40, head: -4, chest: -2.5, tilt: -3, lift: 0.01 }],
      [0.1, { uo: 1, ua: 2.05, uw: 1, sT: 18, eT: -10, head: 4, chest: 2.5, tilt: 4 }, 'o'],
      [0.45, { uo: 1, ua: 1.95, uw: 1, sT: 14, head: 3, chest: 1.5, tilt: 3 }, 'h'],
      [0.8, { uo: 0.4, ua: 0.6, uw: 0.7, head: 1 }],
      [1.2, {}],
    ],
    relBeats: [[0, { face: 'shout' }], [0.6, { face: 'stormy' }]],
    relDur: 1.2,
  },
  // Spin Cycle: her umbrella brought upright over her and twirled, faster and faster, drops flying off its rim; a little
  // dizzy after.
  spin: {
    hold: [
      [0, {}],
      [0.5, { ua: 0, uw: 1, us: 0.8, head: -2, neckR: -2 }, 'o'],
      [1.4, { ua: 0, uw: 1, us: 2.2, head: -3, neckR: 2 }],
      [2.4, { ua: 0, uw: 1, us: 3, head: -3, neckR: -2 }],
      [3.6, { ua: 0, uw: 1, us: 3.2, head: -3, neckR: 0 }],
    ],
    beats: [[0, { face: 'glum' }], [1.2, { face: 'stormy' }]],
    wind: { ua: 0, uw: 1, us: 3.4 },
    release: [
      [0, { ua: 0, uw: 1, us: 3.4, head: -3 }],
      [0.3, { ua: 0.05, uw: 1, us: 1, head: 2, neckR: 6 }],
      [0.6, { ua: -0.05, uw: 0.8, us: 0.3, head: 1, neckR: -5 }],
      [0.95, { ua: 0, uw: 0.5, us: 0, neckR: 3 }],
      [1.4, {}],
    ],
    relBeats: [[0, { face: 'shout' }], [0.3, { face: 'surprised' }], [1.0, { face: 'sulky' }]],
    relDur: 1.4,
  },
  // Bead Curtain: her free hand lifted to her hair, flicking the raindrop beads up out of it one after another; then
  // thrown out toward you.
  beads: {
    hold: [
      [0, {}],
      [0.45, { sR: 58, eR: 96, wR: 10, head: 3, neckR: -3 }, 'o'],
      ...alt(0.8, 5, 0.25, { wR: 22, eR: 100 }, { wR: 0, eR: 92 }),
    ],
    loop: [0.8, 2.05],
    beats: [[0, { face: 'sulky', hands: { R: 'cup' } }], [0.7, { face: 'glum', hands: { R: 'splay' } }]],
    wind: { sR: 60, eR: 70, wR: -10, head: 1 },
    release: [
      [0, { sR: 60, eR: 70, wR: -10, head: 1 }],
      [0.12, { sR: 62, eR: -6, wR: 16, head: -2, chest: 1.5 }, 'o'],
      [0.55, { sR: 44, eR: -4, wR: 6 }],
      [1.1, {}],
    ],
    relBeats: [[0, { face: 'stormy', hands: { R: 'splay' } }], [0.7, { face: 'sulky', hands: { R: 'rest' } }]],
    relDur: 1.1,
  },
  // Grumble: hunched up under her umbrella, glaring, trembling with it; then a grumble out loud, her thundercloud
  // flickering, rain on everyone.
  grumble: {
    hold: [
      [0, {}],
      [0.4, { shrT: 3, shrR: 3, head: 5, chest: 2, lift: -0.006, sR: 8, eR: 40 }, 'o'],
      ...alt(0.75, 8, 0.12, { x: 0.004, head: 5.5 }, { x: -0.004, head: 4.5 }),
    ],
    loop: [0.75, 1.71],
    beats: [[0, { face: 'stormy', hands: { R: 'grip' } }]],
    wind: { shrT: 4, shrR: 4, head: 6, chest: 2.5, lift: -0.01 },
    release: [
      [0, { shrT: 4, shrR: 4, head: 6, chest: 2.5, lift: -0.01 }],
      [0.12, { shrT: 2, shrR: 2, head: -6, chest: -2, lift: 0.012, sR: -16, eR: 20 }, 'o'],
      [0.7, { head: -3, lift: 0.004 }],
      [1.3, {}],
    ],
    relBeats: [[0, { face: 'shout', flash: 1 }], [0.9, { face: 'stormy' }]],
    relDur: 1.3,
  },
  // Cloudburst: her umbrella thrust up at the sky, her chin up after it, her free hand flung out; then everything pours.
  burst: {
    hold: [
      [0, {}],
      [0.5, { ua: 0.08, uw: 1, sT: 22, eT: 30, head: -9, chest: -2, lift: 0.01, sR: -30, eR: -20, wR: -10 }, 'o'],
      ...alt(1.0, 5, 0.4, { lift: 0.012, head: -10 }, { lift: 0.009, head: -8.5 }),
    ],
    loop: [1.0, 2.6],
    beats: [[0, { face: 'shout', hands: { R: 'splay' } }]],
    wind: { ua: 0, uw: 1, sT: 28, eT: 36, head: -11, lift: 0.016 },
    release: [
      [0, { ua: 0, uw: 1, sT: 28, eT: 36, head: -11, lift: 0.016 }],
      [0.15, { ua: 0.12, uw: 1, sT: 20, eT: 24, head: -6, lift: 0.004, shrT: 2, shrR: 2 }, 'o'],
      [0.9, { ua: 0.1, uw: 0.6, head: -2 }],
      [1.5, {}],
    ],
    relBeats: [[0, { face: 'shout', flash: 1 }], [1.0, { face: 'stormy', hands: { R: 'grip' } }]],
    relDur: 1.5,
  },
  // Keep UPRIGHT: wobbling, the way the bottle did; tipped right over your way, her rain slopping out; righted with a
  // start; tipped over the other way; righted again, very cross about it.
  tip: {
    hold: [
      [0, {}],
      ...alt(0.3, 8, 0.23, { tilt: 5, x: 0.004, ua: 0.12, uw: 0.4 }, { tilt: -5, x: -0.004, ua: -0.12, uw: 0.4 }),
      [2.2, { tilt: 7, x: 0.006, ua: 0.15, uw: 0.4 }],
    ],
    beats: [[0, { face: 'stormy', hands: { R: 'grip' } }], [1.2, { face: 'surprised' }]],
    wind: { tilt: 12, x: 0.01, ua: 0.3, uw: 0.6, head: -3 },
    release: [
      [0, { tilt: 12, x: 0.01, ua: 0.3, uw: 0.6, head: -3 }],
      [0.15, { tilt: 26, x: 0.03, ua: 0.65, uw: 0.8, head: -4, sR: 30, eR: -20 }, 'o'],
      [0.6, { tilt: 24, x: 0.028, ua: 0.6, uw: 0.8 }, 'h'],
      [0.95, { tilt: -4, x: -0.004, ua: -0.1, uw: 0.6, head: 2 }, 'o'],
      [1.4, { tilt: 3, x: 0.003, ua: 0, uw: 0.4 }],
      [1.75, { tilt: -6, x: -0.006, ua: -0.15, uw: 0.5 }],
      [2.2, { tilt: -12, x: -0.012, ua: -0.05, uw: 0.6, head: 3 }],
      [2.6, { tilt: -26, x: -0.03, ua: -0.2, uw: 0.8, head: 4, sR: -24, eR: 30 }, 'o'],
      [3.0, { tilt: -24, x: -0.028, ua: -0.18, uw: 0.8 }, 'h'],
      [3.35, { tilt: 3, x: 0.003, ua: 0.05, uw: 0.5, head: -2 }, 'o'],
      [3.9, {}],
    ],
    relBeats: [[0, { face: 'surprised' }], [0.9, { face: 'stormy' }], [2.45, { face: 'surprised' }], [3.3, { face: 'shout' }], [3.7, { face: 'stormy' }]],
    relDur: 3.9,
  },
};

// ---------- her close swipes ----------
// Times from the strike (0); negative: the wind-up.
export const ATTACKS = {
  // A jab with her umbrella's tip, furled: drawn back, then poked out at whoever's in front of her.
  brollyPoke: {
    antic: 0.42,
    keys: [
      [-0.42, {}],
      [-0.2, { uo: 1, ua: 1.2, uw: 0.8, sT: -16, eT: 20, head: -2, chest: -1 }, 'o'],
      [0, { uo: 1, ua: 1.45, uw: 1, sT: 22, eT: -24, head: 2, chest: 1.5, tilt: 3 }, 'o'],
      [0.3, { uo: 1, ua: 1.4, uw: 1, sT: 18, eT: -18 }, 'h'],
      [0.6, { uo: 0.3, ua: 0.4, uw: 0.5 }],
      [0.85, {}],
    ],
    beats: [[-0.42, { face: 'stormy' }], [0, { face: 'shout' }], [0.5, { face: 'stormy' }]],
  },
  // A flick of the rain off her fingers: her free hand brought in to her chest, then flicked out at you.
  dripFlick: {
    antic: 0.38,
    keys: [
      [-0.38, {}],
      [-0.2, { sR: -14, eR: 70, wR: -14, neckR: -3, head: 1 }],
      [0, { sR: 56, eR: -8, wR: 18, neckR: 3, head: -2, chest: 1 }, 'o'],
      [0.35, { sR: 50, eR: -4, wR: 10 }, 'h'],
      [0.7, {}],
    ],
    beats: [[-0.38, { face: 'sulky', hands: { R: 'cup' } }], [0, { face: 'stormy', hands: { R: 'splay' }, shed: 0.5 }], [0.5, { hands: { R: 'rest' } }]],
  },
};
export const POOL = ['brollyPoke', 'dripFlick'];

// Her move this frame on top of her act, if a cast or a swipe is on: returns { face, hands, u (her umbrella's numbers),
// shed, flash, w } or null. m.castTest ('<id>@<t>', or '<id>@rel:<t>' into a cast's release, '<id>@-<t>' before a
// swipe's strike) shows one, for the studio's sheets.
export function nimbelleMoves(m, a, out, T) {
  const S = (a.mo.nbM ??= {});
  const now = a.now ?? 0;
  if (typeof m.castTest === 'string') {
    const [id, at] = m.castTest.split('@');
    if (S.test !== m.castTest) (S.test = m.castTest), (S.tf = 0);
    S.tf = (S.tf ?? 0) + Math.max(0, Math.min(0.05, a.dt ?? 0));
    if (at == null) {
      if (ATTACKS[id]) return swipe(ATTACKS[id], S.tf - ATTACKS[id].antic, out, T, 1);
      if (CASTS[id]) return run(CASTS[id], S.tf, false, 0, out, T, 1);
      return null;
    }
    const ramp = sm(S.tf / 0.4);
    if (ATTACKS[id]) return swipe(ATTACKS[id], Number(at) || 0, out, T, ramp);
    if (!CASTS[id]) return null;
    const rel = at.startsWith('rel:');
    return run(CASTS[id], Number(rel ? at.slice(4) : at) || 0, rel, 0, out, T, ramp);
  }
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const got = act(m, a, out, T, S, now);
  if (got) {
    S.fade = 1;
    return got;
  }
  // (one cut short: let go of over half a second from where it was, never snapping)
  S.fade = Math.max(0, (S.fade ?? 0) - dt / 0.5);
  if (S.fade > 0 && S.held) return S.held(sm(S.fade), out, T);
  S.held = null;
  return null;
}
function act(m, a, out, T, S, now) {
  if (m.cast && CASTS[m.castPose]) {
    S.last = m.castPose;
    S.relAt = null;
    const C = CASTS[m.castPose];
    const t = now - m.cast.t0;
    const ww = m.windup > 0 ? sm(1 - m.windup / 0.5) : 0;
    S.held = (f, o, X) => run(C, t, false, ww, o, X, f);
    return run(C, t, false, ww, out, T, 1);
  }
  if (S.last && (m.attackAt ?? -9) > now - (CASTS[S.last].relDur ?? 2)) {
    S.relAt = m.attackAt;
    const C = CASTS[S.last];
    const t = now - m.attackAt;
    S.held = (f, o, X) => run(C, t, true, 0, o, X, f);
    return run(C, t, true, 0, out, T, 1);
  }
  S.last = null;
  if (S.relAt != null && m.attackAt === S.relAt) return null;
  const k = attackClock((S.atk ??= {}), a, m.atkTest ? { ...m, move: m.atkTest } : m, ATTACKS, POOL, { lead: 0.16 });
  if (!k) return null;
  S.held = (f, o, X) => swipe(k.A, k.T, o, X, f, k.keys, k.beats);
  return swipe(k.A, k.T, out, T, 1, k.keys, k.beats);
}
function swipe(A, Tt, out, T, ramp, keys = A.keys, beats = A.beats) {
  const end = keys[keys.length - 1][0];
  const w = ramp * sm((Tt - keys[0][0]) / 0.12) * (1 - sm((Tt - (end - 0.25)) / 0.25));
  const u = {};
  layer(out, u, keysFor(keys, T), Tt, w);
  return { face: null, hands: null, ...beatAt(beats, Tt), shedAt: shedTime(beats, Tt), u, w };
}
function run(C, t, rel, windW, out, T, ramp) {
  const w = ramp * (rel ? 1 - sm((t - ((C.relDur ?? 2) - 0.35)) / 0.35) : sm(t / 0.2));
  const u = {};
  const got = { face: null, hands: null };
  if (!rel) {
    let Tt = t;
    if (C.loop && Tt > C.loop[1]) Tt = C.loop[0] + ((Tt - C.loop[0]) % (C.loop[1] - C.loop[0]));
    layer(out, u, keysFor(C.hold, T), Tt, w);
    if (windW > 0) {
      // (wound up: toward its wind pose, from where its hold has it)
      const P = poseFor(C.wind, T);
      const H = track(keysFor(C.hold, T), Tt, {});
      const d = {};
      for (const [k, v] of Object.entries(P)) d[k] = v - (H[k] ?? 0);
      addPose(out, u, d, windW * w);
    }
    Object.assign(got, beatAt(C.beats ?? [], Tt));
    got.shedAt = shedTime(C.beats ?? [], Tt);
  } else {
    layer(out, u, keysFor(C.release, T), t, w);
    Object.assign(got, beatAt(C.relBeats ?? [], t));
    got.shedAt = shedTime(C.relBeats ?? [], t);
    got.flashAt = flashTime(C.relBeats ?? [], t);
  }
  got.u = u;
  got.w = w;
  return got;
}
// (how long ago its last `shed` beat came, or null: her umbrella's drops flying off from then)
function shedTime(beats, T) {
  let at = null;
  for (const [t, v] of beats) if (t <= T && v.shed) at = T - t;
  return at;
}
function flashTime(beats, T) {
  let at = null;
  for (const [t, v] of beats) if (t <= T && v.flash) at = T - t;
  return at;
}
