// The new Snow Girl's moves (2026-12-11, the full remake; the player: "Yes, do her moves"): her three attacks, her two
// flinches and her fall, each acted out by her own rig. She's a little girl on a snow day who would rather be eating her
// shaved ice: everything she does is a child's, and she never lets go of her ice, even when she falls.
//   brainFreeze  one enormous greedy mouthful, then the brain freeze hits: she clutches her forehead, shudders, and the
//                cold bursts out of her in a ring of snowflakes
//   iceFling     her cup swung back over her shoulder and flicked forward: a clump of syrupy shaved ice arcs out at you
//   snowStomp    a tantrum: a little stomp of her boot, fists down, cross, a puff of snow bursting up round her feet
//
// Keys are [t, pose, flag] (render/mobs/movekit.js: smooth curves through every key; 'h' holds there, 'o' arrives
// with an overshoot and settles). Her arms are written by their jobs, not their sides, as her idle's are (index.js):
// T the hand holding her ice, R her other hand (sT eT wT, sR eR wR; this rig takes the same signs on both arms). Beats'
// hands: T or R. (Her body bends little at the waist: a padded coat doesn't fold there, so her leans are mostly
// her whole body, `tilt`, with only a little `chest`.) '_' keys are her gear: _tip her cup tipped in her hand (radians, + forward). Times from the strike
// (0); negative: the wind-up.
import { fluid, track, beatAt, sm, attackClock } from '../mobs/movekit.js';

const ROLE = { sT: ['sh', 'T'], eT: ['el', 'T'], wT: ['hw', 'T'], shrT: ['shrug', 'T'], sR: ['sh', 'R'], eR: ['el', 'R'], wR: ['hw', 'R'], shrR: ['shrug', 'R'] };
const other = (X) => (X === 'F' ? 'N' : 'F');
// (a pose by jobs into the rig's channels and her gear, her ice hand being T)
function chanPose(p, T) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    const r = ROLE[k];
    if (r) o[r[0] + (r[1] === 'T' ? T : other(T))] = v;
    else o[k] = v;
  }
  return o;
}
const cache = new Map();
function keysFor(keys, T) {
  let c = cache.get(keys);
  if (!c) cache.set(keys, (c = {}));
  return (c[T] ??= fluid(keys.map(([t, p, f]) => [t, chanPose(p, T), f])));
}
const GEAR_REST = { _tip: 0 };
// (keys at time Tt laid over her pose by w; her gear's values returned)
function layerKeys(out, keys, T, Tt, w) {
  const P = track(keys, Tt, { ...out, ...GEAR_REST });
  const gear = {};
  for (const [k, v] of Object.entries(P)) {
    if (k[0] === '_') gear[k] = v;
    else out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  }
  return gear;
}

// ---------- poses she comes back to ----------
// (her cup up at her mouth, her head bent to meet it)
export const EAT = { sT: -92, eT: 150, wT: -14, head: 7, chest: 1.5 };

// ---------- her attacks ----------
export const ATTACKS = {
  brainFreeze: {
    antic: 0.75,
    keys: [
      [-0.75, {}],
      // (the cup up at her mouth and a huge greedy mouthful: two quick bites, her head dipping into each)
      [-0.58, { ...EAT, head: 9, lift: 0.006 }, 'o'],
      [-0.46, { tilt: 0.3, ...EAT, head: 4, chest: 0.2 }],
      [-0.36, { tilt: 1.2, ...EAT, head: 10, chest: 0.8 }],
      // (and it hits: frozen stiff, her shoulders jumping up, her free hand slapped to her forehead)
      [-0.2, { tilt: -0.6, sT: -70, eT: 136, wT: -8, sR: -150, eR: 118, wR: -16, head: -4, chest: -0.4, shrugN: 3, shrugF: 3, drop: 0.02 }, 'o'],
      [-0.06, { sT: -68, eT: 134, sR: -152, eR: 120, head: -2, shrugN: 3.4, shrugF: 3.4, drop: 0.025 }],
      // (the cold bursting out of her: thrown up straight, her head back, up on her toes, her free arm flung out)
      [0.06, { sT: -64, eT: 128, wT: -10, sR: -40, eR: 20, wR: 10, head: -9, chest: -1.2, tilt: -3.8, lift: 0.024, shrugN: 0, shrugF: 0, drop: 0, toeN: 14, toeF: 14 }, 'o'],
      [0.36, { tilt: -1.44, sT: -62, eT: 128, sR: -36, eR: 24, head: -7, chest: -0.96, lift: 0.006, toeN: 0, toeF: 0 }, 'h'],
      // (a shake of her head to clear it)
      [0.52, { head: 2, neckR: -4 }],
      [0.66, { head: 1, neckR: 4 }],
      [0.85, {}],
    ],
    beats: [[-0.75, { face: 'grin' }], [-0.6, { face: 'slurp' }], [-0.24, { face: 'brainfreeze', hands: { R: 'flat' } }], [0.02, { face: 'shout', hands: { R: 'splay' } }], [0.4, { face: 'dizzy', hands: { R: 'relaxed' } }], [0.72, { face: 'pout' }]],
    fx: (T, fx) => {
      if (T > -0.02 && T < 0.8) fx.push({ k: 'freeze', T });
    },
  },
  iceFling: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      // (her cup swung back and up over her shoulder, her body winding away, her free arm out for balance)
      [-0.34, { sT: 40, eT: 120, wT: -20, sR: -40, eR: 30, chest: -1.36, head: -3, tilt: -7.04, _tip: -0.5 }, 'o'],
      [-0.1, { sT: 50, eT: 126, wT: -24, sR: -46, eR: 34, chest: -1.6, head: -4, tilt: -6.0, _tip: -0.6 }],
      // (flicked forward over the top: her arm out straight in front, the cup tipped right over, leaning into it)
      [0.05, { sT: -112, eT: 18, wT: 26, sR: 14, eR: 22, chest: 1.36, head: 2, tilt: 8.04, _tip: 0.9 }, 'o'],
      [0.32, { sT: -104, eT: 26, wT: 20, sR: 10, eR: 20, chest: 1.2, tilt: 5.4, _tip: 0.7 }, 'h'],
      // (and back upright to check how much is left)
      [0.5, { sT: -70, eT: 132, wT: -8, head: 6, _tip: 0 }],
      [0.8, {}],
    ],
    beats: [[-0.6, { face: 'grin' }], [-0.08, { face: 'shout' }], [0.3, { face: 'grin' }], [0.5, { face: 'surprised' }], [0.66, { face: 'cheery' }]],
    fx: (T, fx) => {
      if (T > -0.04 && T < 0.75) fx.push({ k: 'fling', T });
    },
  },
  snowStomp: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      // (a tantrum: her free fist pulled down tight, her ice held up out of harm's way, her near boot lifted high)
      [-0.3, { tilt: -1.2, sT: -86, eT: 120, wT: -6, sR: 12, eR: 30, wR: 8, chest: -0.8, head: 4, lift: 0.03, fxN: 0.08, fyN: 0.42, toeN: -18, shrR: 2 }, 'o'],
      [-0.08, { tilt: -1.56, sT: -88, eT: 122, sR: 14, eR: 32, chest: -1.04, head: 5, lift: 0.034, fxN: 0.1, fyN: 0.5, toeN: -20, shrR: 2.4 }],
      // (and down hard: her body thumping down into it, fists stiff at her sides)
      [0.04, { tilt: 1.44, sT: -80, eT: 116, wT: -4, sR: 8, eR: 16, wR: 4, chest: 0.96, head: 7, lift: 0, drop: 0.05, fxN: 0.06, fyN: 0, toeN: 0, shrR: 3, shrT: 2 }, 'o'],
      [0.3, { tilt: 1.2, sT: -80, eT: 118, sR: 8, eR: 16, chest: 0.8, head: 6, drop: 0.035, fxN: 0.05, shrR: 2.6, shrT: 1.6 }, 'h'],
      [0.75, {}],
    ],
    beats: [[-0.55, { face: 'pout', hands: { R: 'fist' } }], [-0.3, { face: 'cross' }], [0.02, { face: 'shout' }], [0.38, { face: 'cross' }], [0.6, { face: 'pout', hands: { R: 'relaxed' } }]],
    fx: (T, fx) => {
      if (T > -0.02 && T < 0.7) fx.push({ k: 'stomp', T });
    },
  },
};
export const POOL = ['brainFreeze', 'iceFling', 'snowStomp'];

// ---------- her flinches and her fall ----------
// (two flinches, taken in turn: knocked back with her ice snatched up high out of harm's way; or hunched up small round
// it, eyes squeezed shut)
const HURT = [
  {
    keys: [
      [0, {}],
      [0.07, { head: -10, chest: -1.6, tilt: -10.4, x: -0.03, sT: -150, eT: 60, wT: -10, sR: 20, eR: 40, toeN: 10, toeF: 10 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'surprised' }], [0.3, { face: 'pout' }]],
  },
  {
    keys: [
      [0, {}],
      [0.08, { head: 10, chest: 1.6, tilt: 6.4, x: -0.02, drop: 0.04, sT: -70, eT: 150, wT: -14, sR: -60, eR: 140, shrugN: 3, shrugF: 3 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'hurt', hands: { R: 'cup' } }], [0.38, { face: 'pout' }]],
  },
];
export const HURT_LEN = 0.5;
// (beaten: a start, then she plops down onto her bottom, legs out, dizzy, her ice still held up safe in the air)
const FALL = {
  keys: [
    [0, {}],
    [0.12, { head: -8, chest: -1.2, tilt: -5.8, x: -0.02, sT: -130, eT: 70 }, 'o'],
    [0.55, { head: 6, chest: -1.6, tilt: -10.4, drop: 0.36, fxN: 0.5, fyN: -0.1, fxF: 0.36, fyF: -0.06, toeN: -20, toeF: -16, sT: -150, eT: 50, wT: -10, sR: 30, eR: 20 }, 'o'],
    [1.6, { head: 8, neckR: 4, chest: -1.6, tilt: -10.4, drop: 0.36, fxN: 0.5, fyN: -0.1, fxF: 0.36, fyF: -0.06, toeN: -20, toeF: -16, sT: -146, eT: 54, sR: 30, eR: 20 }, 'h'],
  ],
  beats: [[0, { face: 'hurt' }], [0.5, { face: 'dizzy', hands: { R: 'limp' } }]],
};

// Her act this frame on top of her idle, if an attack, a flinch or her fall is on: { face, hands, gear, fx, w } or null.
// m.atkTest: a check asking for one of her attacks.
export function snowMoves(m, a, out, T) {
  const S = (a.mo.sgM ??= {});
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  // beaten
  if (m.hp <= 0) {
    S.deadAt ??= a.now ?? 0;
    const t = (a.now ?? 0) - S.deadAt;
    const w = sm(t / 0.08);
    const gear = layerKeys(out, keysFor(FALL.keys, T), T, t, w);
    return { ...beatAt(FALL.beats, t), gear, fx: [], w };
  }
  S.deadAt = undefined;
  // a flinch (a fresh hit picks the next of the two)
  const ha = a.hurtAgo ?? 9;
  if (ha < HURT_LEN) {
    if (S.hurtSeen == null || ha < S.hurtSeen) S.hurtN = (S.hurtN ?? -1) + 1;
    S.hurtSeen = ha;
    const H = HURT[S.hurtN % HURT.length];
    const w = sm(ha / 0.04) * (1 - sm((ha - (HURT_LEN - 0.15)) / 0.15));
    const gear = layerKeys(out, keysFor(H.keys, T), T, ha, w);
    return { ...beatAt(H.beats, ha), gear, fx: [], w };
  }
  S.hurtSeen = null;
  // an attack, on the game's own wind-up and strike
  const k = attackClock((S.atk ??= {}), a, m.atkTest ? { ...m, move: m.atkTest } : m, ATTACKS, POOL, { lead: 0.16 });
  if (k) {
    const end = k.keys[k.keys.length - 1][0];
    const w = sm((k.T - k.keys[0][0]) / 0.12) * (1 - sm((k.T - (end - 0.25)) / 0.25));
    const gear = layerKeys(out, keysFor(k.keys, T), T, k.T, w);
    const fx = [];
    k.A.fx?.(k.T, fx);
    S.held = { keys: k.keys, T: k.T, w };
    S.fade = 1;
    return { ...beatAt(k.beats, k.T), gear, fx, w };
  }
  // (one broken off: let go of over a third of a second from where it was, never snapping)
  S.fade = Math.max(0, (S.fade ?? 0) - dt / 0.35);
  if (S.fade > 0 && S.held) {
    const w = S.held.w * sm(S.fade);
    const gear = layerKeys(out, keysFor(S.held.keys, T), T, S.held.T, w);
    return { gear, fx: [], w };
  }
  S.held = null;
  return null;
}
