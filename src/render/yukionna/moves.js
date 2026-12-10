// The new Yuki-onna's moves (2026-12-10, the full remake): her three attacks, her two flinches and her fall, each
// acted out by her own rig, sleepy and unhurried even when she fights (she's on holiday; you're interrupting it).
//   fanGust    her fan wound back over her shoulder, then swept across in front of her: a cool curling breeze off it
//   sleeveSwat a drowsy backhand with her free arm, its long sleeve flung out after it like a whip of silk
//   bigYawn    she leans back into an enormous yawn and breathes it out at you: a cold puff full of snowflakes
//
// Keys are [t, pose, flag] (render/mobs/movekit.js: smooth curves through every key; 'h' holds there, 'o' arrives
// with an overshoot and settles). Her arms are written by their jobs, not their sides, as her idle's are (index.js):
// T her fan arm, R her other arm (sT eT wT, sR eR wR; this rig takes the same signs on both arms), or by the rig's own
// channels where it must be her near arm (shN elN hwN). Beats' hands: T, R, or free (her near hand, if it's free). '_' keys are her
// gear: _open the fan (0 shut .. 1 spread), _turn the fan's angle, _slT / _slR / _slN a sleeve flung out (+), _flare the
// skirt flared, _mist her mist swelling. Times from the strike (0); negative: the wind-up.
import { fluid, track, beatAt, sm, attackClock } from '../mobs/movekit.js';

const ROLE = { sT: ['sh', 'T'], eT: ['el', 'T'], wT: ['hw', 'T'], shrT: ['shrug', 'T'], sR: ['sh', 'R'], eR: ['el', 'R'], wR: ['hw', 'R'], shrR: ['shrug', 'R'] };
const other = (X) => (X === 'F' ? 'N' : 'F');
// (a pose by jobs into the rig's channels and her gear, her fan hand being T)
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
const GEAR = ['_open', '_turn', '_slT', '_slR', '_slN', '_flare', '_mist'];
const GEAR_REST = { _open: 1, _turn: 0, _slT: 0, _slR: 0, _slN: 0, _flare: 0, _mist: 0 };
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

// ---------- her attacks ----------
export const ATTACKS = {
  fanGust: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      // (a lazy draw back: her fan swung up behind her shoulder, folding a little, her body turning away)
      [-0.32, { sT: 34, eT: 128, wT: -26, chest: -3, waist: -2, head: -3, tilt: -3, _open: 0.7, _turn: -0.7, _slT: -0.4 }, 'o'],
      [-0.1, { sT: 40, eT: 134, wT: -30, chest: -3.6, head: -4, tilt: -3.6, _open: 0.75, _turn: -0.8 }],
      // (swept across in front of her, opening wide, her body leaning into it, her sleeve flung after it)
      [0.08, { sT: -96, eT: 24, wT: 22, chest: 3, waist: 2, head: 2, tilt: 4, _open: 1, _turn: 0.7, _slT: 1, _flare: 0.4 }, 'o'],
      [0.36, { sT: -104, eT: 18, wT: 18, chest: 3.4, tilt: 4.4, _turn: 0.6, _slT: 0.6, _flare: 0.2 }, 'h'],
      [0.85, {}],
    ],
    beats: [[-0.55, { face: 'annoyed' }], [-0.05, { face: 'cross' }], [0.4, { face: 'drowsy' }]],
    fx: (T, fx) => {
      if (T > -0.02 && T < 0.75) fx.push({ k: 'gust', T });
    },
  },
  // (always her near arm, whichever hand holds the fan, so the swat is seen, never hidden behind her; a fan in that
  // hand is snapped shut for it)
  sleeveSwat: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      // (her near hand drawn up and back by her shoulder, its sleeve hanging)
      [-0.28, { shN: 30, elN: 126, hwN: -20, chest: -2.4, head: -3, tilt: -2.4, _slN: -0.5, _open: 0.15 }, 'o'],
      [-0.08, { shN: 36, elN: 132, hwN: -24, chest: -3, tilt: -3, _open: 0.1 }],
      // (a backhand swat out in front of her, the sleeve's bag whipping round after it)
      [0.06, { shN: -92, elN: 14, hwN: 14, chest: 3, head: 3, tilt: 3.6, _slN: 1.4, _flare: 0.3 }, 'o'],
      [0.34, { shN: -96, elN: 12, hwN: 10, chest: 3.2, tilt: 3.8, _slN: 0.8 }, 'h'],
      [0.8, {}],
    ],
    beats: [[-0.5, { face: 'annoyed', hands: { free: 'flat' } }], [0, { face: 'cross', hands: { free: 'splay' } }], [0.45, { face: 'drowsy', hands: { free: 'relaxed' } }]],
    fx: (T, fx) => {
      if (T > -0.02 && T < 0.5) fx.push({ k: 'swat', T });
    },
  },
  bigYawn: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      // (a huge breath in: leaning back, rising a little, her arms spreading, her mist swelling under her)
      [-0.3, { head: -14, chest: -4, waist: -2, tilt: -4, lift: 0.012, sT: -20, eT: 80, sR: -10, eR: 40, _mist: 0.3 }, 'o'],
      [-0.06, { head: -16, chest: -4.6, tilt: -4.6, lift: 0.016, _mist: 0.35 }],
      // (and out at you: leaning in, her head pushed forward, a long cold breath)
      [0.08, { head: 6, chest: 3, waist: 2, tilt: 4, lift: 0, sT: -36, eT: 110, sR: -20, eR: 60, _mist: 0.1, _flare: 0.2 }, 'o'],
      [0.5, { head: 7, chest: 3.4, tilt: 4.4 }, 'h'],
      [0.95, {}],
    ],
    beats: [[-0.6, { face: 'drowsy' }], [-0.32, { face: 'yawn' }], [0.62, { face: 'content' }]],
    fx: (T, fx) => {
      if (T > -0.02 && T < 0.95) fx.push({ k: 'breath', T });
    },
  },
};
export const POOL = ['fanGust', 'sleeveSwat', 'bigYawn'];

// ---------- her flinches and her fall ----------
// (two flinches, taken in turn: knocked back with her sleeves flung; or curled in behind her fan, cross)
const HURT = [
  {
    keys: [
      [0, {}],
      [0.07, { head: -12, chest: -4, waist: -2, tilt: -7, x: -0.03, sT: 20, eT: 70, sR: 26, eR: 46, _slT: -0.9, _slR: -0.9, _flare: 0.5 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'hurt' }], [0.36, { face: 'annoyed' }]],
  },
  {
    keys: [
      [0, {}],
      [0.08, { head: 9, chest: 4, tilt: 5, x: -0.02, lift: -0.01, sT: -84, eT: 150, wT: -20, sR: -30, eR: 120, _open: 0.6, _flare: 0.3 }, 'o'],
      [0.5, {}],
    ],
    beats: [[0, { face: 'surprised' }], [0.1, { face: 'cross' }], [0.38, { face: 'annoyed' }]],
  },
];
export const HURT_LEN = 0.5;
// (beaten: a start, then she wilts sideways and sinks down into her mist, dizzy, her fan sliding shut)
const FALL = {
  keys: [
    [0, {}],
    [0.12, { head: -9, chest: -3, tilt: -4, x: -0.02, _slT: -0.6, _slR: -0.6 }, 'o'],
    [0.9, { head: 16, neckR: 4, chest: 6, waist: 3, tilt: 10, lift: -0.05, sT: 14, eT: 30, sR: 10, eR: 24, _open: 0.15, _mist: 0.5, _flare: 0.3 }],
    [1.6, { head: 18, neckR: 5, chest: 7, tilt: 11, lift: -0.06, _open: 0.1, _mist: 0.6 }, 'h'],
  ],
  beats: [[0, { face: 'hurt' }], [0.5, { face: 'dizzy' }]],
};

// Her act this frame on top of her idle, if an attack, a flinch or her fall is on: { face, hands, gear, fx, w } or null.
// m.atkTest: a check asking for one of her attacks.
export function yukiMoves(m, a, out, T) {
  const S = (a.mo.ykM ??= {});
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
export { GEAR, GEAR_REST };
