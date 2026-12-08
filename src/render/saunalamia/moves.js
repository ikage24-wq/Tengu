// The Sauna Lamia's moves and acts (2026-12-08). Everything she does is her own, made for the sauna floor's regular,
// half melted, blissed out, never without her birch whisk (the player: "dont reuse, needs to be unique and fits the
// character", "heavily animated, many frames"): her idle pieces (a long blissful "ahhh" with steam off her shoulders,
// fanning herself with the whisk when it gets too hot, whisking her own tail, taking her hat off to fan herself and
// shake out her hat hair, nodding off until a snore bubble pops), her lazy sway of a walk, her three attacks (Whisk
// Swat, forehand and backhand; Heat Wave, the whisk waved round her head and swept out in a slow rolling wave of heat;
// Hat Steam, her hat whipped off at you and the steam trapped under it bursting out), her two flinches and her swoon.
// None of the base's shared moves play (the rig is `solo`).
//
// Each is a track of key poses (lamiakit/anim.js), with overshoots and settles written in, on top of the rig's
// springs, and beats that change her face, hands and hat. They tell the painter what she holds and shows (a.lamFace,
// a.lamHands, a.lamPail: her hat, a.lamProp: her whisk, a.lamFan: its leaves spread, a.lamLock: her long waves swung,
// a.lamHatTip: her hat tipped) and her effects what to draw (a.lamFx).
//
// Channels: arms in degrees (sh 0 hangs down, -90 forward, +90 back, 180 up; the forearm's own direction is sh + el),
// tilt, waist, chest and head in degrees (positive leans back), x and lift in body heights, tailA/B/C bends down her
// tail (radians), tailW the base's curl; '_' channels are the painter's: _paN her whisk's angle (radians in her space,
// 0 up, + forward, pi down), _pbN how far it's held at that angle rather than turning with her hand, _fan its leaves
// spread, _lock her long waves swung, _tip her hat tipped (+ forward), _lift her hat raised off her head (face units).
import { clamp, drawPiece } from '../bossart/kit.js';
import { TAU, sm, hash, track, beatAt, shake, curve } from '../lamiakit/anim.js';
import { glideState } from '../lamiakit/glide.js';
import { leafPiece } from './art.js';

export const MOVES = {};
export const POOL = ['whiskSwat', 'heatWave', 'hatSteam'];
// (out in the field she gets no wind-up from the game (the blow lands as it starts): her own wind-up is played quickly
// over the first FIELD_W seconds instead, so it always reads)
const FIELD_W = 0.3;
// her whisk at rest: hanging from her hand, its leaves down by her hem
const WHISK_REST = 2.85;
const PAINTER = { _paN: WHISK_REST, _pbN: 1, _fan: 0, _lock: 0, _tip: 0, _lift: 0 };

// ---------- idle pieces ----------
const PIECES = {
  // Ahhh: a slow breath in, leaning back, held (cheeks full), then let out in one long blissful sigh, shoulders
  // dropping, melting from side to side, steam curling off her shoulders; a little shiver of happiness at the end.
  ahh: {
    dur: 5.6,
    keys: [
      [0, {}],
      [0.5, { head: 10, chest: 5, tilt: 3, shF: 6, lift: 0.006, tailC: 0.15 }],
      [1.1, { head: 16, chest: 8, tilt: 5, waist: 2, lift: 0.012, shrugN: 4, shrugF: 4, tailC: 0.3 }],
      [1.6, { head: 15, chest: 7.4, lift: 0.011 }, 'h'],
      [2.3, { head: 4, chest: -6, tilt: -1, waist: -2, lift: -0.012, shrugN: -3, shrugF: -3, shN: 4, elN: 8, shF: 14, elF: -8, tailB: 0.15, tailC: 0.6, _paN: 3.0 }],
      [3.0, { head: 8, chest: -4, tilt: 3, lift: -0.014, neckR: 9, x: 0.002, tailC: 0.8 }],
      [3.7, { head: 6, tilt: -3, neckR: -8, x: -0.004, tailC: 0.5 }],
      [4.3, { head: 4, tilt: 2, neckR: 4, x: 0.002, tailC: 0.4 }],
      [4.6, { shrugN: 6, shrugF: 6, chest: 3, head: 8, lift: 0.004 }],
      [4.72, { shrugN: -2, shrugF: -2, chest: -2, head: 2 }],
      [4.84, { shrugN: 3, shrugF: 3, chest: 1, head: 5 }],
      [5.0, { shrugN: 0, shrugF: 0, chest: 0, head: 2, neckR: 0, tilt: 0, lift: 0, x: 0, tailB: 0, tailC: 0.1, _paN: WHISK_REST }],
      [5.6, {}],
    ],
    beats: [[0, { face: 'dreamy' }], [1.0, { face: 'puff' }], [2.1, { face: 'ahh' }], [4.5, { face: 'happy' }], [5.2, { face: null }]],
    fx: (T, fx) => {
      if (T > 2.1 && T < 3.6) fx.push({ k: 'exhale', T: T - 2.1 });
      if (T > 1.9 && T < 4.8) fx.push({ k: 'steam', T: T - 1.9, at: 'shoulders' });
    },
  },
  // Too hot: she slumps, tongue out, hat pushed back, and fans her face with the whisk, faster and faster; then lets
  // it drop with a sigh of relief.
  fan: {
    dur: 5.4,
    keys: [
      [0, {}],
      [0.4, { head: -4, chest: -3, tilt: -1, shrugN: -2, shrugF: -2, lift: -0.006 }],
      [0.8, { head: 8, chest: -2, shN: -30, elN: -110, hwN: -10, _paN: 0.4, _fan: 0.2, _tip: -0.25, _lift: 1.5 }],
      ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => {
        const t = 1.0 + i * (0.34 - i * 0.02);
        return [
          [t, { shN: -34, elN: -98, hwN: -26, _paN: 0.9, _fan: 0.5, head: 10, neckR: -2 }],
          [t + (0.17 - i * 0.01), { shN: -28, elN: -122, hwN: 8, _paN: -0.05, _fan: 0.15, head: 9, neckR: 2 }],
        ];
      }),
      [3.4, { shN: -16, elN: -60, hwN: 0, _paN: 2.0, _fan: 0.1, head: 4, neckR: 0 }],
      [3.8, { shN: -4, elN: 12, _paN: WHISK_REST, _fan: 0, head: 8, chest: 4, tilt: 2, lift: 0.006, _tip: 0, _lift: 0 }],
      [4.3, { head: 2, chest: 0, tilt: 0, lift: 0, shrugN: 0, shrugF: 0 }],
      [5.4, {}],
    ],
    beats: [[0, { face: 'hot' }], [3.6, { face: 'ahh' }], [4.6, { face: 'idle' }], [5.0, { face: null }]],
    fx: (T, fx) => {
      if (T < 1.2) fx.push({ k: 'sweat', T });
      for (let i = 0; i < 7; i++) {
        const t0 = 1.0 + i * (0.34 - i * 0.02) + 0.06;
        if (T > t0 && T < t0 + 0.4) fx.push({ k: 'breeze', T: T - t0, id: i });
      }
    },
  },
  // Whisking her tail: she leans over her coils, whisk up, and swats them, three times, the tail curling up to meet
  // it, leaves flying, eyes shut in bliss; then up over her shoulder for two pats there, and a happy shoulder roll.
  whisk: {
    dur: 6,
    keys: [
      [0, {}],
      [0.4, { tilt: -10, waist: -4, head: -10, shN: -40, elN: -40, _paN: 1.6, x: 0.004 }],
      [0.8, { tilt: -18, waist: -8, chest: -4, head: -16, shN: -100, elN: -50, _paN: 0.6, _fan: 0.2, tailC: 0.1 }],
      ...[0, 1, 2].flatMap((i) => {
        const t = 1.0 + i * 0.6;
        return [
          [t, { shN: -30, elN: 20, hwN: 20, _paN: 2.6, _fan: 0.8, tilt: -22 - i * 2, tailB: -0.2 - i * 0.05, tailC: 0.6 + i * 0.15, head: -18 }],
          [t + 0.14, { shN: -46, elN: -6, hwN: 4, _paN: 2.1, _fan: 0.4, tilt: -20, tailC: 0.4 }],
          ...(i < 2 ? [[t + 0.42, { shN: -100, elN: -50, hwN: -10, _paN: 0.6, _fan: 0.2, tailB: 0, tailC: 0.15, head: -15 }]] : []),
        ];
      }),
      [2.6, { tilt: 0, waist: 0, head: 6, chest: 4, shN: -20, elN: -120, hwN: 0, _paN: -0.5, _fan: 0.3, tailB: 0, tailC: 0.2 }],
      [2.9, { shN: -10, elN: -132, hwN: -20, _paN: -0.95, head: 10, neckR: -6 }],
      [3.1, { shN: -20, elN: -118, _paN: -0.4 }],
      [3.3, { shN: -10, elN: -134, _paN: -1.0, neckR: -8 }],
      [3.6, { shN: -20, elN: -118, _paN: -0.4 }, 'h'],
      [4.2, { shN: -6, elN: 14, hwN: 10, _paN: WHISK_REST, _fan: 0, head: 4, chest: 2, neckR: 0, shrugN: 4, shrugF: 4 }],
      [4.5, { shrugN: -2, shrugF: -2, chest: -1 }],
      [4.8, { shrugN: 0, shrugF: 0, head: 1, chest: 0, tailC: 0 }],
      [6, {}],
    ],
    beats: [[0, { face: 'focus' }], [1.0, { face: 'ahh' }], [2.5, { face: 'smug' }], [2.9, { face: 'ahh' }], [4.4, { face: 'happy' }], [5.4, { face: null }]],
    fx: (T, fx) => {
      for (const t0 of [1.0, 1.6, 2.2]) if (T > t0 && T < t0 + 0.7) fx.push({ k: 'leaves', T: T - t0, id: t0, n: 4 });
      for (const t0 of [2.9, 3.3]) if (T > t0 && T < t0 + 0.6) fx.push({ k: 'leaves', T: T - t0, id: t0, n: 2 });
    },
  },
  // Hat off: her far hand lifts the hat off, steam curling up off her damp crown; she fans herself with it, shakes out
  // her flattened hat hair, then sets it back on and wiggles it till it sits just right.
  hat: {
    dur: 7,
    keys: [
      [0, {}],
      [0.4, { shF: -150, elF: -40, hwF: 0, head: -4, chest: -2 }],
      [0.7, { shF: -160, elF: -36, head: -6 }, 'h'],
      [1.1, { shF: -120, elF: -50, head: 6, chest: 3 }],
      [1.4, { shF: -76, elF: -10, hwF: 0, head: 8, chest: 4 }],
      ...[0, 1, 2, 3, 4].flatMap((i) => {
        const t = 1.6 + i * 0.32;
        return [
          [t, { shF: -70, elF: 4, hwF: 24, head: 9, neckR: 3 }],
          [t + 0.16, { shF: -82, elF: -26, hwF: -20, head: 8, neckR: -2 }],
        ];
      }),
      [3.3, { shF: -40, elF: -60, hwF: 0, head: 4, neckR: 0 }],
      [3.45, { neckR: -14, head: 2, _lock: -0.35 }],
      [3.6, { neckR: 13, _lock: 0.35 }],
      [3.75, { neckR: -11, _lock: -0.3 }],
      [3.9, { neckR: 8, _lock: 0.25 }],
      [4.05, { neckR: -3, _lock: -0.1 }],
      [4.2, { neckR: 0, _lock: 0, head: 4 }],
      [4.5, { shF: -160, elF: -36, head: -2 }],
      [4.8, { shF: -168, elF: -48, _tip: 0.2, head: -4 }],
      [4.95, { _tip: -0.15 }],
      [5.1, { shF: -164, elF: -40, _tip: 0.1 }],
      [5.3, { _tip: 0, head: 0 }],
      [5.7, { shF: 10, elF: -16, head: 5, chest: 3 }],
      [6.1, { head: 2, chest: 0 }],
      [7, {}],
    ],
    beats: [
      [0, { face: 'hot', hands: { N: 'grip', F: 'pinch' } }],
      [0.7, { pail: { from: 'head', on: 'F' } }],
      [1.1, { face: 'ahh' }],
      [1.6, { face: 'hot' }],
      [3.3, { face: 'squint' }],
      [4.2, { face: 'focus', pail: { from: 'F', on: 'head' } }],
      [5.3, { face: 'smug' }],
      [5.7, { hands: { N: 'grip', F: 'rest' } }],
      [6.4, { face: null }],
    ],
    pk: [[0, 0], [0.7, 0], [1.1, 1], [4.1999, 1], [4.2, 0], [4.7, 1]],
    fx: (T, fx) => {
      if (T > 1.1 && T < 4.3) fx.push({ k: 'steam', T: T - 1.1, at: 'crown' });
      for (let i = 0; i < 5; i++) {
        const t0 = 1.6 + i * 0.32 + 0.08;
        if (T > t0 && T < t0 + 0.4) fx.push({ k: 'breeze', T: T - t0, id: i, far: true });
      }
      if (T > 3.4 && T < 4.2) fx.push({ k: 'sweat', T: T - 3.4 });
    },
  },
  // Dozing off: her eyes droop, a nod, a jerk back up, a deeper nod; asleep, the hat sliding down over her eyes, a
  // snore bubble growing and shrinking at her nose... pop! Awake with a start, hat pushed back up, a sheepish look round.
  doze: {
    dur: 6.4,
    keys: [
      [0, {}],
      [0.5, { head: -6, chest: -2, tilt: -1, lift: -0.004 }],
      [1.1, { head: -16, chest: -5, tilt: -3, lift: -0.01, neckR: 6, _tip: 0.12, _lift: -1 }],
      [1.3, { head: -8, chest: -3, lift: -0.006, _tip: 0.06 }],
      [1.9, { head: -22, chest: -7, tilt: -4, lift: -0.016, neckR: 10, shN: 4, elN: 6, _paN: 3.0, _tip: 0.35, _lift: -4, tailC: -0.1 }],
      [2.6, { head: -24, chest: -8, _tip: 0.4, _lift: -6 }, 'h'],
      [3.0, { head: -23, chest: -7, lift: -0.014 }],
      [3.4, { head: -25, chest: -8, lift: -0.017 }],
      [3.8, { head: -24, chest: -7.6 }, 'h'],
      [3.95, { head: 10, chest: 6, tilt: 4, lift: 0.03, neckR: 0, shN: -30, elN: 40, shF: -20, elF: -40, tailB: 0.3, tailC: 1.0, _tip: 0.5, _lift: -5 }],
      [4.1, { head: 6, chest: 3, lift: 0.01, tailC: 0.6 }],
      [4.35, { shN: -30, elN: -150, hwN: 10, _paN: 0.2, head: 4, _tip: 0.2, _lift: -2, shF: 6, elF: -14 }],
      [4.6, { shN: -20, elN: -132, head: 6, _tip: -0.08, _lift: 0.5 }],
      [4.8, { _tip: 0, _lift: 0 }],
      [5.0, { shN: -6, elN: 14, _paN: WHISK_REST, neckR: -9, head: 2, tilt: 0, chest: 0, lift: 0, tailB: 0, tailC: 0.2 }],
      [5.4, { neckR: 7 }],
      [5.8, { neckR: 0, tailC: 0 }],
      [6.4, {}],
    ],
    beats: [[0, { face: 'lid2' }], [1.05, { face: 'blink' }], [1.3, { face: 'lid2' }], [1.85, { face: 'blink' }], [2.4, { face: 'ahh' }], [3.95, { face: 'startle' }], [4.6, { face: 'sheepish' }], [5.7, { face: null }]],
    fx: (T, fx) => {
      if (T > 2.4 && T < 3.95) fx.push({ k: 'snore', T: T - 2.4 });
      if (T > 3.95 && T < 4.35) fx.push({ k: 'pop', T: T - 3.95 });
      if (T > 4.0 && T < 4.6) fx.push({ k: 'sweat', T: T - 4.0 });
    },
  },
};
const IDLE_ORDER = ['ahh', 'whisk', 'doze', 'fan', 'hat'];

// ---------- her attacks ----------
// Times from the strike (0); negative: the wind-up. `antic` is how long the wind-up is when there is one.
const ATTACKS = {
  // Whisk Swat: the whisk drawn up and back over her head, then down at you, forehand (the leaves fanned wide), and
  // straight back up, backhand; a flourish down and she lets it hang, pleased.
  whiskSwat: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.3, { shN: -140, elN: -60, hwN: -10, _paN: -0.6, _fan: 0.2, tilt: 6, waist: 3, chest: 4, head: 4, x: -0.01, turnC: 0.1 }],
      [-0.12, { shN: -170, elN: -40, _paN: -1.2, _fan: 0.3, tilt: 9, waist: 4, chest: 5, x: -0.018, turnC: 0.16, tailC: 0.5 }, 'h'],
      [0.04, { shN: -60, elN: 10, hwN: 20, _paN: 2.2, _fan: 1, tilt: -12, waist: -5, chest: -4, head: -4, x: 0.03, turnC: -0.12, tailC: -0.2 }],
      [0.12, { shN: -40, elN: 20, _paN: 2.6, _fan: 0.8, tilt: -10, x: 0.032 }],
      [0.22, { shN: -30, elN: 30, _paN: 2.9, _fan: 0.5, tilt: -8 }],
      [0.3, { shN: -22, elN: 40, hwN: 26, _paN: 3.1, _fan: 0.4, tilt: -7 }],
      [0.42, { shN: -120, elN: -20, hwN: -20, _paN: 0.9, _fan: 1, tilt: -4, x: 0.04, head: 6, turnC: 0.06, tailC: 0.4 }],
      [0.52, { shN: -140, elN: -30, _paN: 0.3, _fan: 0.7, tilt: -2 }],
      [0.7, { shN: -60, elN: -40, hwN: 0, _paN: 1.6, _fan: 0.3, tilt: -2, x: 0.02, head: 2, turnC: 0 }],
      [0.95, { shN: -10, elN: 10, _paN: WHISK_REST, _fan: 0, tilt: 1, x: 0.008, chest: 2, tailC: 0.1 }],
      [1.3, {}],
    ],
    beats: [[-0.5, { face: 'focus' }], [-0.3, { face: 'swat' }], [0.6, { face: 'smug' }], [1.1, { face: null }]],
    fx: (T, fx) => {
      for (const t0 of [0.04, 0.42]) if (T > t0 - 0.06 && T < t0 + 0.6) fx.push({ k: 'leaves', T: T - t0 + 0.06, id: t0, n: 6 });
      if (T > -0.04 && T < 0.24) fx.push({ k: 'swish', T: T + 0.04, from: -1.2, to: 2.6 });
      if (T > 0.32 && T < 0.6) fx.push({ k: 'swish', T: T - 0.32, from: 3.1, to: 0.3 });
    },
  },
  // Heat Wave: the whisk up over her head, waved round it, back and forth, gathering the heat (steam swirling in to
  // her); then swept out low and long: a slow rolling wave of heat goes out across the floor at you, and she watches
  // it go, smug.
  heatWave: {
    antic: 0.75,
    keys: [
      [-0.75, {}],
      [-0.6, { shN: -150, elN: -20, hwN: 0, _paN: 0.2, _fan: 0.4, head: 8, chest: 4, tilt: 3, x: -0.006, tailC: 0.3 }],
      [-0.45, { shN: -165, elN: 10, _paN: -1.0, _fan: 0.7, turnC: 0.08, tilt: 5 }],
      [-0.32, { shN: -140, elN: -30, _paN: 0.9, _fan: 0.7, turnC: -0.04 }],
      [-0.18, { shN: -165, elN: 10, _paN: -0.9, _fan: 0.8, tilt: 7, x: -0.014, waist: 4, chest: 5, turnC: 0.12, tailB: 0.2, tailC: 0.8 }, 'h'],
      [0.06, { shN: -80, elN: 0, hwN: 10, _paN: 1.7, _fan: 1, tilt: -14, waist: -6, chest: -6, head: -2, x: 0.035, lift: 0.006, turnC: -0.14, tailB: -0.15, tailC: -0.2 }],
      [0.2, { shN: -60, elN: 10, _paN: 2.0, _fan: 0.8, tilt: -12, x: 0.04 }],
      [0.5, { shN: -64, elN: 6, _paN: 1.9, _fan: 0.5, tilt: -8, head: 4, x: 0.03, lift: 0, turnC: -0.06 }, 'h'],
      [0.9, { shN: -30, elN: 20, _paN: 2.5, _fan: 0.2, tilt: -2, head: 6, chest: 3, x: 0.012, turnC: 0, tailB: 0, tailC: 0.2 }],
      [1.2, { shN: -8, elN: 14, _paN: WHISK_REST, _fan: 0, tilt: 1, x: 0.004, chest: 1 }],
      [1.5, {}],
    ],
    beats: [[-0.75, { face: 'focus' }], [-0.6, { face: 'swat' }], [0.5, { face: 'smug' }], [1.3, { face: null }]],
    fx: (T, fx) => {
      if (T < 0.06 && T > -0.75) fx.push({ k: 'gather', T: T + 0.75 });
      if (T > 0.04) fx.push({ k: 'heatwave', T: T - 0.04 });
      if (T > -0.04 && T < 0.3) fx.push({ k: 'swish', T: T + 0.04, from: -0.9, to: 2.0 });
    },
  },
  // Hat Steam: her far hand on her hat, head bowed at you, cheeks full; whip! the hat comes off and all the steam
  // trapped under it bursts out at you in a great puff; back on it goes, a wiggle, a smug look.
  hatSteam: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      [-0.38, { shF: -150, elF: -40, head: -6, chest: -3, tilt: -2 }],
      [-0.2, { shF: -160, elF: -36, head: -14, chest: -6, tilt: -8, waist: -3, x: 0.008, _lift: 1, tailC: 0.3 }],
      [-0.06, { head: -18, tilt: -10, _lift: 2 }, 'h'],
      [0.04, { shF: -84, elF: -14, head: -24, tilt: -14, chest: -8, x: 0.03, lift: 0.006, tailB: -0.1, tailC: -0.2 }],
      [0.2, { shF: -72, elF: -4, head: -20, tilt: -12, x: 0.03, lift: 0 }],
      [0.5, { head: -14, tilt: -8, shF: -80, elF: -16 }, 'h'],
      [0.8, { shF: -160, elF: -36, head: -4, tilt: -2, chest: -2, x: 0.01, tailB: 0, tailC: 0.1, _lift: 0 }],
      [1.0, { shF: -168, elF: -48, _tip: 0.2, head: 2 }],
      [1.15, { _tip: -0.12 }],
      [1.3, { shF: 10, elF: -16, _tip: 0, head: 4, chest: 2, tilt: 0, x: 0 }],
      [1.6, {}],
    ],
    beats: [
      [-0.55, { face: 'focus', hands: { N: 'grip', F: 'pinch' } }],
      [-0.2, { face: 'puff' }],
      [0.0, { face: 'ahh', pail: { from: 'head', on: 'F' } }],
      [0.6, { face: 'smug' }],
      [0.7, { pail: { from: 'F', on: 'head' } }],
      [1.3, { hands: { N: 'grip', F: 'rest' } }],
      [1.4, { face: null }],
    ],
    pk: [[-0.6, 0], [0.0, 0], [0.12, 1], [0.6999, 1], [0.7, 0], [1.0, 1]],
    fx: (T, fx) => {
      if (T > 0.02 && T < 1.0) fx.push({ k: 'burst', T: T - 0.02 });
      if (T > 0.1 && T < 1.4) fx.push({ k: 'steam', T: T - 0.1, at: 'crown' });
    },
  },
};

// ---------- her two flinches ----------
const HURTS = [
  // tss!: she jolts up with a hiss of steam off her head, her hat popping up off it and landing crooked
  {
    keys: [
      [0, {}],
      [0.05, { tilt: 8, head: 10, chest: 5, lift: 0.03, shN: -60, elN: 40, shF: -20, elF: -50, tailB: 0.3, tailC: 1.0, _lift: 9, _tip: -0.3, _paN: 1.2 }],
      [0.18, { tilt: 5, head: 6, lift: 0.02, _lift: 6, _tip: 0.2, _paN: 2.0 }],
      [0.3, { tilt: -2, head: -3, lift: -0.006, _lift: 0, _tip: -0.1, shN: -10, elN: 20, shF: 8, elF: -20, _paN: 2.7, tailC: 0.3 }],
      [0.42, { _lift: 1, _tip: 0.05 }],
      [0.55, { tilt: 1, head: 1, lift: 0, _lift: 0, _tip: 0, tailC: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'startle' }], [0.25, { face: 'hurt' }], [0.7, { face: 'sheepish' }]],
    fx: (T, fx) => {
      if (T < 0.6) fx.push({ k: 'hiss', T });
    },
  },
  // ouch: she curls in round her whisk, hugging it to her chest, the hat tipping over her eyes
  {
    keys: [
      [0, {}],
      [0.05, { tilt: -12, waist: -5, chest: -6, head: -14, x: -0.02, lift: -0.03, shN: -10, elN: 120, _paN: 0.2, shF: -30, elF: -70, tailA: 0.2, tailB: 0.5, tailC: 1.2, _tip: 0.25 }],
      [0.22, { tilt: -10, head: -12, lift: -0.025 }],
      [0.45, { tilt: -4, head: -5, lift: -0.008, shN: -8, elN: 20, shF: 10, elF: -16, _paN: WHISK_REST, tailA: 0.05, tailB: 0.1, tailC: 0.3, _tip: 0.05 }],
      [0.65, { tilt: 1, head: 1, lift: 0, tailA: 0, tailB: 0, tailC: 0, _tip: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt' }], [0.55, { face: 'sheepish' }]],
    fx: (T, fx) => {
      if (T < 0.6) fx.push({ k: 'sweat', T });
    },
  },
];

// ---------- her swoon ----------
// the heat gets her at last: a dizzy wobble, a half turn, and she keels over backward, her hat flying off and
// rolling to the floor, steam rising off her
const FALL = [
  [0, {}],
  [0.08, { tilt: 6, head: 18, neckR: 12, turnC: 0.2, lift: 0.01, shN: -40, elN: 30, shF: -10, elF: -30, tailC: 0.6, _paN: 1.4 }],
  [0.2, { tilt: 30, waist: 6, head: 20, neckR: -10, turnC: -0.1, x: -0.05, shN: -160, elN: 20, shF: 140, elF: -20, _paN: 0.4, tailB: 0.4, tailC: 1.2 }],
  [0.34, { tilt: 76, waist: 10, head: 12, x: -0.13, lift: -0.08, neckR: 0, turnC: 0, shN: -120, elN: 40, shF: 120, elF: -40, tailW: 1.2, tailC: 1.5, _paN: -0.6 }],
  [0.5, { tilt: 74, head: 16, x: -0.13, lift: -0.08, shN: -126, elN: 34, tailW: 1.2, tailC: 1.45 }],
];

// ---------- her lazy glide ----------
// (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot", then, the Staff's held stock
// still, "make it fluid": no step swings, the motion a snake's.) She can hardly be bothered to bend: her tail all but
// straight, a slow ripple rolling down her belly instead (index.js), a creep. What bends there are roll slowly up into
// her hips, a lazy swing of the hips her waist answers late, her shoulders still; her head lolls a long beat behind,
// her lids low. Her weight is heavy and soft: setting off she sags back before she gets going, the whisk trailing from
// her hand; pulling up she sinks on past and sags back, the whisk swinging on and back. Hunting you: the whisk up
// and ready, leaning in, her lazy eyes gone sharp.
// (her bend's length on the floor in game px: index.js's GLIDE.len 150, times K/3)
const BEND = (150 * 0.6875) / 3;
function walkLayer(out, a, m, w) {
  const S = (a.mo.lamA ??= {});
  const g = glideState(S, a, m, w, { bend: BEND, pace: 24, lean: [22, 0.48], twist: [18, 0.45], hunt: [22, 0.6] });
  const { ph, lean, lag, tw, twC, h, hO, c } = g;
  const wv = w * (1 - 0.4 * h);
  const s0 = Math.sin(ph);
  const s1 = Math.sin(ph - 0.9);
  const s2 = Math.sin(ph - 1.8);
  out.turnP += 0.12 * s0 * wv;
  out.pelvis += 3 * s0 * wv;
  out.waist += -2.4 * s1 * wv;
  out.chest += 0.6 * s2 * wv;
  out.x += 0.005 * s1 * wv;
  out.shrugN += 0.6 * Math.sin(ph - 2.4) * wv;
  out.shrugF += -0.6 * Math.sin(ph - 2.4) * wv;
  // (her head lolls: it gives back only some of what the body under it does, and late)
  out.head += (-3 * s0 + 2.4 * s1) * 0.35 * wv + 2 * Math.sin(ph - 2.7) * wv;
  out.neckR += 2.4 * Math.sin(ph - 2.9) * wv;
  // (the whisk swings from her hand on the wave, a long beat behind; her far hand rests)
  out.shN += 1.2 * Math.sin(ph - 2.2) * wv;
  out.hwN += 3 * Math.sin(ph - 2.8) * wv;
  out._paN += 0.1 * Math.sin(ph - 3.2) * wv;
  out._lock += 0.08 * Math.sin(ph - 2.6) * w;
  out.tailC += 0.12 * Math.sin(ph - 3) * w;
  // her weight, always (so a stop settles after the glide has gone): a heavy, soft lean, the whisk trailing it
  // (hunting, her whisk up, she sways less: her coat's shoulder is drawn for the whisk raised with her upright, and a
  // lean past a few degrees opens it; the part check's seam test, 5.3 s)
  const sw = 1 - 0.7 * h;
  out.tilt += (2 * lean + 3.4 * lag) * sw;
  out.head += (-1 * lean - 2 * lag) * sw;
  out.waist += 2.2 * lag * sw;
  out.chest += 1 * lag * sw;
  // (the whisk up and ready, hunting, is held firm: only her body sways)
  const free = 1 - h;
  out.shN += -8 * lag * free;
  out.shF += -6 * lag * free;
  out.hwN += -8 * lag * free;
  out._paN += -0.35 * lag * free;
  out._lock += -0.2 * lag;
  out.tailC += -0.25 * lag;
  // (turning round: hips first, chest after, slow)
  out.turnP += 0.3 * tw;
  // (her painter shows no turnC/turnP: what you see is her waist pivoting through it and her head leading)
  out.waist += 2.6 * tw;
  out.head += -2 * twC;
  out.turnC += -0.2 * twC;
  out.tilt += -1.6 * Math.abs(tw);
  // going about: slumped a little, chin up lazily; hunting you: the whisk up and ready, drawn up tall behind it, chin
  // down (a + tilt leans her forward: measured on the Staff, the same rig)
  out.tilt += -1 * c - 2 * hO;
  out.head += 3 * c + 1 * hO;
  out.shN += -60 * h;
  out.elN += -50 * h;
  out.shF += -10 * h;
  out._paN += (1.0 - WHISK_REST) * h;
  out._fan += 0.2 * h;
  return w > 0.01 ? g.hunting : 0;
}

// ---------- the act each frame ----------
export function saunaAct(arg) {
  const { out, a } = arg;
  Object.assign(out, PAINTER);
  act(arg);
  // (the painter's channels, out of the pose and into what she shows)
  a.lamPropAng = { N: out._paN };
  a.lamPropAbs = { N: out._pbN };
  a.lamFan = clamp(out._fan, 0, 1);
  a.lamLock = out._lock;
  a.lamHatTip = out._tip;
  if (a.lamPail && (a.lamPail.on === 'head' || a.lamPail.from === 'head')) a.lamPail.lift = out._lift;
  for (const k of Object.keys(PAINTER)) delete out[k];
}
function act({ out, m, a, t }) {
  const S = (a.mo.lamA ??= {});
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  a.lamFace = null;
  a.lamHands = { N: 'grip', F: 'rest' };
  a.lamPail = { on: 'head' };
  a.lamProp = { N: 'whisk' };
  a.lamTongue = 0;
  a.lamTongueDir = 0.35;
  a.lamFx = [];
  if (a.mo.rig) a.mo.rig.lamSnap = false;
  for (const k of ['tailA', 'tailB', 'tailC', 'tailW', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift']) out[k] ??= 0;
  if (m?.sheetFace) a.lamFace = m.sheetFace;

  // her rest: melted, hips slung to one side, the whisk hanging from her hand, breathing slow and deep
  const br = Math.sin(t * 1.5);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -6 + br * 1.5, elN: 14 - br, shF: 10 - br * 1.5, elF: -16 + br, hwN: 10, hwF: -10 });
  if (m?.sheetPose) {
    layer(out, a, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) a.lamHands = m.sheetHands;
    if (m.sheetPail) a.lamPail = m.sheetPail;
    if (m.sheetProp) a.lamProp = m.sheetProp;
    return;
  }
  const calm = a.calm ?? 1;
  // (her lazy swaying is a standing thing: gliding, her upper body rides the glide instead)
  const sway = calm * (1 - (a.walkW ?? 0));
  out.lift += Math.sin(t * 1.5) * 0.004 * sway + 0.002 * calm;
  out.tilt += Math.sin(t * 0.6 + u - 0.6) * 2.4 * sway + 1.2 * calm;
  out.waist += Math.sin(t * 0.6 + u - 1.4) * 1.6 * sway;
  out.head += Math.sin(t * 0.5 + u) * 3 * sway + 2 * calm;
  out.neckR += Math.sin(t * 0.45 + u * 2) * 5 * sway;
  out.chest += br * 1.4;
  out._paN += Math.sin(t * 0.6 + u - 2) * 0.06 * calm;
  out.tailC += Math.sin(t * 0.9 + u) * 0.2 * calm;
  out.tailB += Math.sin(t * 0.9 + u - 0.8) * 0.08 * calm;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW);
  if (walkW > 0.5) a.lamFace = hunt ? 'swat' : 'idle';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, FALL, [], D, 1);
    a.lamFace = 'beaten';
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    const v = clamp((D - 0.06) / 0.3, 0, 1);
    a.lamPail = D < 0.06 ? { on: 'head' } : D < 0.36 ? { from: 'head', on: 'free', k: sm((D - 0.06) / 0.05), c: [-v * 36, -54 - Math.sin(v * Math.PI) * 24 + v * 57.4], ang: -v * TAU, arc: 0 } : { on: 'floor', x: -36, ang: 0 };
    a.lamFx.push({ k: 'steam', T: D * 3, at: 'head' });
    return;
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    const fade = fadePiece(out, a, S, now, dt);
    layer(out, a, Hd.keys, Hd.beats, hurtAgo, 1, Hd);
    fade?.(a);
    Hd.fx?.(hurtAgo, a.lamFx);
    S.inAtk = false;
    return;
  }
  S.hurtLast = null;

  // an attack: winding up, or from its release
  const ph = a.ph ?? { antic: 0, since: -1 };
  if (ph.antic > 0 || ph.since >= 0) {
    if (!S.inAtk) {
      S.atkN = (S.atkN ?? (m?.uid ?? 0)) + 1;
      S.atk = ATTACKS[m?.move] ? m.move : POOL[S.atkN % POOL.length];
      S.wound = ph.antic > 0 && ph.since < 0;
    }
    S.inAtk = true;
    const A = ATTACKS[S.atk];
    const T = S.wound ? (ph.since >= 0 ? ph.since : -(1 - ph.antic) * A.antic) : ph.since < FIELD_W ? -A.antic * (1 - ph.since / FIELD_W) : ph.since - FIELD_W;
    const fade = fadePiece(out, a, S, now, dt);
    layer(out, a, A.keys, A.beats, T, 1, A);
    fade?.(a);
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    A.fx?.(T, a.lamFx);
    return;
  }
  S.inAtk = false;

  // an idle piece, when she's standing about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85 && !m?.sheetFace;
  if (!S.piece && free && (now >= (S.nextAt ?? 0) || m?.sheetPiece)) {
    const left = m?.restUntil != null ? m.restUntil - now : Infinity;
    S.pn ??= (m?.uid ?? 0) % IDLE_ORDER.length;
    let pick = null;
    for (let i = 0; i < IDLE_ORDER.length && !pick; i++) {
      const n = IDLE_ORDER[(S.pn + i) % IDLE_ORDER.length];
      if (PIECES[n].dur + 0.2 <= left) {
        pick = n;
        S.pn = (S.pn + i + 1) % IDLE_ORDER.length;
      }
    }
    if (m?.sheetPiece) pick = m.sheetPiece;
    if (pick) {
      S.piece = pick;
      S.at = now;
      S.w = 1;
      S.going = true;
    }
  }
  if (S.piece) {
    const P = PIECES[S.piece];
    const T = now - S.at;
    if (!free) S.going = false;
    S.w = S.going ? 1 : Math.max(0, S.w - dt / 0.3);
    if (T >= P.dur || S.w <= 0) endPiece(S, now);
    else {
      const w = sm(S.w);
      layer(out, a, P.keys, P.beats, T, w, P);
      if (w > 0.5) P.fx?.(T, a.lamFx);
    }
  } else if (free) {
    // (between pieces: a lazy taste of the steamy air now and then, her tongue flicking out)
    a.lamTongue = Math.max(0, Math.sin(clamp(((now + u * 1.7) % 6.1) - 5.4, 0, 0.7) / 0.7 * Math.PI)) * 0.6;
    a.lamTongueDir = 0.2;
  }
}

// An idle piece cut short by a hit or an attack: still laid under it, fading out over a quarter second (the attack's
// own keys start from wherever she is), and her hat handed back from wherever the piece had it. Returns that hand-back.
function fadePiece(out, a, S, now, dt) {
  if (!S.piece) return null;
  const P = PIECES[S.piece];
  S.going = false;
  S.w = Math.max(0, (S.w ?? 1) - dt / 0.25);
  if (S.w <= 0) {
    endPiece(S, now);
    return null;
  }
  const w = sm(S.w);
  layer(out, a, P.keys, P.beats, now - S.at, w, P);
  const was = a.lamPail;
  if (!was || was.on === 'head' || (was.k ?? 1) * w < 0.02) return null;
  return (b) => {
    if (b.lamPail?.on === 'head' && !b.lamPail.from) b.lamPail = { from: was.on, on: 'head', k: 1 - w, arc: 0 };
  };
}
function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.9 + hash(now) * 1.6;
  S.piece = null;
}

// One track laid over her pose at weight w (her painter's '_' channels too), its beats read out to the painter. `def`
// may carry her hat's journey (pk: [[t, k]] how far it's gone to its beat's place; pailAt(T): a flight of its own).
function layer(out, a, keys, beats, T, w, def) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face !== undefined && b.face !== null) a.lamFace = b.face;
    if (b.hands) a.lamHands = b.hands;
  }
  if (b.snap && a.mo.rig) a.mo.rig.lamSnap = true;
  const pl = { on: 'head' };
  if (b.pail) {
    let k = def?.pk ? curve(def.pk, T) : 1;
    Object.assign(pl, b.pail, { k: k * w });
  }
  const fly = def?.pailAt?.(T);
  if (fly) Object.assign(pl, fly, { k: (fly.k ?? 1) * w });
  a.lamPail = pl;
}

// (where her snore bubble hangs: from her nostril, its rim touching it, down and a little to the side in her head's
// frame; nose = [nostril, a step down, a step to the side], all in canvas units)
function bubbleAt([n, d, sd], r) {
  const dl = Math.hypot(d[0] - n[0], d[1] - n[1]) || 1;
  const sl = Math.hypot(sd[0] - n[0], sd[1] - n[1]) || 1;
  const k = r * 0.85;
  return [n[0] + ((d[0] - n[0]) / dl) * k + ((sd[0] - n[0]) / sl) * r * 0.5, n[1] + ((d[1] - n[1]) / dl) * k + ((sd[1] - n[1]) / sl) * r * 0.5];
}

// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.lamFx). All soft, round and warm:
// steam in curling wisps and round puffs, her whisk's leaves tumbling, the heat as soft wavy ripples, a snore bubble.
export function saunaFx(ctx, a, m, B, args) {
  if (!m) return;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.lamFx ?? []) FX[f.k]?.(ctx, f, { a, ...args });
  ctx.restore();
}
// (a soft round puff of steam: overlapping round lobes, white with a warm shade under)
function cloud(ctx, x, y, r, al = 1) {
  ctx.globalAlpha = al;
  // (a soft warm rim round it, then its shade, then the puff)
  ctx.fillStyle = '#e2c4bc';
  for (const [dx, dy, k] of [[-0.55, 0.2, 0.62], [0.55, 0.22, 0.66], [0, -0.18, 0.84]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r + r * 0.06, r * k + 0.45, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f4e4e0';
  for (const [dx, dy, k] of [[-0.55, 0.2, 0.62], [0.55, 0.22, 0.66], [0, -0.18, 0.84]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r + r * 0.14, r * k, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#fffaf8';
  for (const [dx, dy, k] of [[-0.55, 0.2, 0.62], [0.55, 0.22, 0.66], [0, -0.18, 0.84]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, r * k * 0.9, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// (one rising wisp of steam: a soft S curling up from x, y, `u` how far it has risen 0..1)
function wisp(ctx, x, y, u, h, s = 1) {
  const a = Math.sin(Math.PI * clamp(u, 0, 1));
  if (a <= 0.01) return;
  ctx.globalAlpha = a * 0.85;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.3 * (1 - u * 0.4);
  const y0 = y - u * h;
  ctx.beginPath();
  ctx.moveTo(x, y0 + h * 0.3);
  ctx.bezierCurveTo(x + s * 2.4, y0 + h * 0.15, x - s * 2.4, y0 - h * 0.05, x + s * 0.6, y0 - h * 0.2);
  ctx.arc(x + s * 1.4, y0 - h * 0.2, 0.9 + u * 0.6, Math.PI, Math.PI * (s > 0 ? 0.1 : 1.9), s < 0);
  ctx.stroke();
  ctx.globalAlpha = 1;
}
// (a round drop of sweat, with its shine)
function drop(ctx, x, y, r, al = 1) {
  ctx.globalAlpha = al;
  ctx.fillStyle = '#b4e2f8';
  ctx.strokeStyle = '#6aaed4';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 0.4, x + r, y + r * 0.9, x, y + r);
  ctx.bezierCurveTo(x - r, y + r * 0.9, x - r * 0.9, y - r * 0.4, x, y - r * 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y + r * 0.1, r * 0.25, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}
const handAt = (a, k) => {
  const M = a.blMat?.(`hand${k}`);
  return M ? [M[4], M[5]] : null;
};
const FX = {
  // steam curling up off her: from her shoulders, her bare crown, or all of her as she swoons
  steam(ctx, f, { head, crown }) {
    const spots = f.at === 'crown' ? [[crown[0] - 2, crown[1] + 2], [crown[0] + 2, crown[1]]] : f.at === 'head' ? [[head[0] - 3, head[1] - 4], [head[0] + 3, head[1] - 6], [head[0], head[1] + 6]] : [[head[0] - 5, head[1] + 16], [head[0] + 5, head[1] + 15]];
    spots.forEach(([x, y], i) => {
      for (let j = 0; j < 2; j++) wisp(ctx, x + j * 1.6, y, ((f.T + i * 0.37 + j * 0.55) % 1.1) / 1.1, 9, i % 2 ? -1 : 1);
    });
  },
  // her long sigh out: a soft cloud curling from her lips, rising
  exhale(ctx, f, { mouth }) {
    const u = clamp(f.T / 1.5, 0, 1);
    for (let i = 0; i < 3; i++) {
      const v = clamp(u * 1.4 - i * 0.18, 0, 1);
      if (v <= 0 || v >= 1) continue;
      cloud(ctx, mouth[0] + 2 + v * 9 + i, mouth[1] - v * 8 - i * 1.4, 1.2 + v * 1.8, (1 - v) * 0.85);
    }
  },
  // sweat flying off her head, in little arcs
  sweat(ctx, f, { head }) {
    for (let i = 0; i < 2; i++) {
      const T = (f.T + i * 0.3) % 0.6;
      const u = T / 0.6;
      const s = i ? -1 : 1;
      drop(ctx, head[0] + s * (7 + u * 8), head[1] - 4 - Math.sin(u * Math.PI) * 6 + u * 6, 1.4 - u * 0.4, 1 - u * u);
    }
  },
  // a waft of air off her fan (the whisk, or her hat): three soft curved strokes toward her face
  breeze(ctx, f, { a, head, whisk }) {
    const src = f.far ? handAt(a, 'F') : whisk;
    if (!src) return;
    const u = clamp(f.T / 0.4, 0, 1);
    ctx.globalAlpha = Math.sin(Math.PI * u) * 0.8;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const x0 = src[0] + (head[0] - src[0]) * u * 0.8;
      const y0 = src[1] + (head[1] + 2 - src[1]) * u * 0.8 + (i - 1) * 2.4;
      ctx.beginPath();
      ctx.moveTo(x0 + 3, y0);
      ctx.quadraticCurveTo(x0, y0 - 1.2, x0 - 3, y0 + 0.4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // birch leaves knocked off the whisk, tumbling away and drifting down
  leaves(ctx, f, { a, whisk, S3 }) {
    const st = (a.mo.lamFx ??= {});
    const key = `lv${f.id}`;
    if (!st[key] || f.T < 0.04) st[key] = whisk ?? [12, -30];
    const [x0, y0] = st[key];
    const u = clamp(f.T / 0.7, 0, 1);
    for (let i = 0; i < f.n; i++) {
      const ang = -1.4 + (i / Math.max(1, f.n - 1)) * 2.4 + hash(f.id, i) * 0.4;
      const sp = 10 + hash(i, f.id) * 10;
      const x = x0 + Math.cos(ang) * sp * sm(u * 1.6) + Math.sin(u * 6 + i) * 1.5;
      const y = y0 + Math.sin(ang) * sp * sm(u * 1.6) + u * u * 14;
      ctx.save();
      ctx.globalAlpha = 1 - sm((u - 0.6) / 0.4);
      ctx.translate(x, y);
      ctx.rotate(u * (4 + i) * (i % 2 ? -1 : 1));
      ctx.scale(S3 * 1.4, S3 * 1.4);
      drawPiece(ctx, leafPiece(i), 'line');
      drawPiece(ctx, leafPiece(i), 'fill');
      ctx.restore();
    }
  },
  // the whisk's swing: a soft green-white arc trailing its path
  swish(ctx, f, { a }) {
    const h = handAt(a, 'N');
    if (!h) return;
    const u = clamp(f.T / 0.26, 0, 1);
    const R = 12;
    const a0 = f.from - Math.PI / 2;
    const a1 = a0 + (f.to - f.from) * sm(u);
    ctx.globalAlpha = (1 - u) * 0.7;
    for (const [w, col] of [[4, '#e4f6cc'], [1.6, '#ffffff']]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(h[0], h[1], R, Math.min(a0, a1), Math.max(a0, a1));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // the heat gathering in to her as she waves the whisk round: wisps spiralling in
  gather(ctx, f, { head }) {
    const u = clamp(f.T / 0.8, 0, 1);
    for (let i = 0; i < 6; i++) {
      const ang = i * (TAU / 6) + u * 4;
      const r = 26 * (1 - u) + 6;
      const x = head[0] + Math.cos(ang) * r;
      const y = head[1] + 10 + Math.sin(ang) * r * 0.6;
      ctx.globalAlpha = Math.sin(Math.PI * u) * 0.8;
      ctx.strokeStyle = i % 2 ? '#ffd8c8' : '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, ang, ang + 2.4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // the heat wave: three soft, tall ripples rolling out along the floor in front of her, wobbling as they go, with a
  // warm blush to them and little shimmers
  heatwave(ctx, f) {
    for (let i = 0; i < 3; i++) {
      const u = clamp((f.T - i * 0.12) / 1.4, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const x = 14 + u * 90;
      const H = 14 + u * 14;
      const al = Math.sin(Math.PI * u) * 0.75;
      for (const [w, col] of [[5.5, '#ffb08c'], [2.6, '#ffe0c8'], [1, '#ffffff']]) {
        ctx.globalAlpha = al * (w > 5 ? 0.45 : 1);
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const v = k / 12;
          const px = x + Math.sin(v * Math.PI) * 6 + Math.sin(v * 9 + f.T * 10 + i) * 1.4;
          const py = -1 - v * H;
          if (k) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = al;
      ctx.fillStyle = '#fff4e8';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(x + 4 + Math.sin(f.T * 7 + k * 2) * 3, -4 - k * H * 0.3, 0.8, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  },
  // the steam trapped under her hat bursting out at you: round puffs billowing forward off her crown
  burst(ctx, f, { a, crown }) {
    const st = (a.mo.lamFx ??= {});
    if (!st.burst || f.T < 0.04) st.burst = crown;
    const [x0, y0] = st.burst;
    const u = clamp(f.T / 0.95, 0, 1);
    for (let i = 0; i < 6; i++) {
      const v = clamp(u * 1.3 - i * 0.06, 0, 1);
      const ang = -0.5 + (i / 5) * 1.1;
      const d = sm(v) * (16 + (i % 3) * 7);
      cloud(ctx, x0 + 3 + Math.cos(ang) * d, y0 + Math.sin(ang) * d - v * 5, 2 + v * 2.6, (1 - v) * 0.92);
    }
  },
  // a snore bubble at her nose, swelling and shrinking with each breath: hung from her nostril in her head's own
  // frame, so it nods with her (it sat on her chest, off her face, the player 2026-12-08)
  snore(ctx, f, { nose }) {
    const r = 1.2 + (0.5 - 0.5 * Math.cos(f.T * 3.6)) * 2.5 + f.T * 0.35;
    const [x, y] = bubbleAt(nose, r);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(214,240,255,0.45)';
    ctx.strokeStyle = '#8ccaec';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  // pop! the bubble bursting into a ring of little droplets
  pop(ctx, f, { nose }) {
    const u = clamp(f.T / 0.4, 0, 1);
    const [x, y] = bubbleAt(nose, 3.4);
    for (let i = 0; i < 6; i++) {
      const ang = i * (TAU / 6);
      drop(ctx, x + Math.cos(ang) * (3 + u * 6), y + Math.sin(ang) * (3 + u * 6) + u * u * 4, 0.7, 1 - u);
    }
  },
  // her hiss when hit: little jets of steam out of her head both ways
  hiss(ctx, f, { head }) {
    const u = clamp(f.T / 0.6, 0, 1);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const v = clamp(u * 1.3 - i * 0.2, 0, 1);
        if (v <= 0 || v >= 1) continue;
        cloud(ctx, head[0] + s * (6 + v * 10), head[1] - 6 - v * 6 - i * 2, 1.2 + v * 1.4, (1 - v) * 0.9);
      }
    }
  },
};
