// The Lamia Trainee's moves and acts (2026-12-08). Everything she does is her own, made for the yard's newest hand,
// eager and nervous, never without her stack of towels (the player: "dont reuse, needs to be unique and fits the
// character", "heavily animated, many frames"): her idle pieces (counting her towels and losing count, a stack that
// wobbles and is saved by her tail, practising her welcome bow, flapping a towel out, hiding from the Manager
// behind the stack, patting down a cowlick that boings back up), her eager waddle, her three attacks (Towel Snap,
// Stack Shove, and the Oops! where she trips on her own tail and her towels go everywhere), her two flinches and
// her fall. None of the base's shared moves play (the rig is `solo`).
//
// Each is a track of key poses (lamiakit/anim.js: smooth through each key unless it's a held one, 'h'), with
// overshoots and settles written in, on top of the rig's springs, and beats that change her face, hands, stack and
// props. They tell the painter what she holds and shows (a.lamFace, a.lamHands, a.lamPail: her stack, a.lamPile:
// towels on the floor, a.lamProp, a.lamCow: her cowlick pushed down) and her effects what to draw (a.lamFx).
//
// Channels: arms in degrees (sh 0 hangs down, -90 forward, +90 back, 180 up; the forearm's own direction is sh + el),
// tilt, waist, chest and head in degrees (positive leans back), x and lift in body heights, tailA/B/C bends down
// her tail (radians), tailW the base's curl; '_' channels are the painter's: _ang her stack's tilt (radians), _cow
// her cowlick pushed down, _od how far an opened towel hangs, _paN a held towel's turn, _pbN held at its own angle.
import { clamp, drawPiece } from '../bossart/kit.js';
import { TAU, sm, hash, track, beatAt, shake, curve } from '../lamiakit/anim.js';
import { glideState } from '../lamiakit/glide.js';
import { floorTowelPiece } from './art.js';

export const MOVES = {};
export const POOL = ['towelSnap', 'stackShove', 'oops'];
// (no wind-up in the field, where the touch is the hit: her moves take LEAD seconds of their own first)
const LEAD = 0.16;

// ---------- her poses ----------
// (the stack held in front of her by the far hand alone, its forearm under it; her near hand free)
const F1 = { shF: -24, elF: -74, hwF: -6 };
// (her near hand up at her cowlick; at her chin; flat over her mouth)
const PAT = { shN: -130, elN: -70, hwN: 20 };
const CHIN = { shN: 40, elN: 140, hwN: 0 };
// (both arms hugging the stack high against her chest, chin on the top towel)
const HUG = { shN: -18, elN: 112, shF: -40, elF: -76, hwN: 0, hwF: 0 };
// (the stack held up in front of her face, to hide behind)
const HIDE = { shN: -62, elN: -112, shF: -62, elF: -108, hwN: 0, hwF: 0 };

// ---------- idle pieces ----------
const PIECES = {
  // Counting her towels: eyes down, a nod for each (one, two, three, four), the tail's tip tapping along; then, eyes
  // up... how many was it? A worried look, and again, faster, nodding hard; four! A proud little bounce.
  count: {
    dur: 5.8,
    keys: [
      [0, {}],
      [0.3, { head: -12, tilt: -3, chest: -2 }],
      ...[0, 1, 2, 3].flatMap((i) => [
        [0.6 + i * 0.42, { head: -18, tilt: -4, neckR: -3 + i * 2, tailC: 0.3 }],
        [0.8 + i * 0.42, { head: -11, tilt: -3, neckR: -2 + i * 2, tailC: -0.05 }],
      ]),
      [2.6, { head: 4, tilt: 1, neckR: -6, turnC: -0.15, tailC: 0 }],
      [2.85, { head: 8, tilt: 2, neckR: 6, turnC: 0.12 }, 'h'],
      [3.15, { head: 2, neckR: -2, turnC: 0 }],
      ...[0, 1, 2, 3].flatMap((i) => [
        [3.35 + i * 0.24, { head: -20, tilt: -5, neckR: 4 - i * 2.5, tailC: 0.4, lift: 0 }],
        [3.47 + i * 0.24, { head: -12, tilt: -3, neckR: 3 - i * 2.5, tailC: -0.1 }],
      ]),
      [4.5, { head: 6, tilt: 3, lift: 0.02, chest: 3, neckR: 0, tailC: 0.5, tailB: 0.15 }],
      [4.68, { head: 2, tilt: 0, lift: 0, chest: -1, tailC: 0.1, tailB: 0 }],
      [4.86, { head: 5, lift: 0.012, tailC: 0.3 }],
      [5.1, { head: 1, lift: 0, tailC: 0 }],
      [5.8, {}],
    ],
    beats: [[0, { face: 'focus' }], [0.5, { face: 'count' }], [2.55, { face: 'lost' }], [3.2, { face: 'determined' }], [4.4, { face: 'proud' }], [5.3, { face: null }]],
  },
  // The wobble: the stack starts to lean away from her, she leans the other way, it swings back too far, her tail
  // shoots out for balance, a hop; it settles; a long breath of relief, eyes shut.
  wobble: {
    dur: 5,
    keys: [
      [0, {}],
      [0.4, { _ang: 0.06 }],
      [0.8, { _ang: 0.26, tilt: -4, x: 0.006, head: -4, shN: -6, shF: 8 }],
      [1.1, { _ang: 0.34, tilt: -7, x: 0.014, head: -8, waist: -3, shN: 0, elN: 22, shF: 20, elF: -50, tailB: 0.2, tailC: 0.3 }],
      [1.35, { _ang: 0.1, tilt: 3, x: -0.006, head: 4, waist: 2, shN: -22, elN: 40, shF: 6, elF: -24, tailB: -0.1, tailC: -0.2 }],
      [1.6, { _ang: -0.36, tilt: 8, x: -0.018, head: 8, waist: 4, lift: 0.015, shN: -34, elN: 52, shF: -4, elF: -10, tailA: 0.12, tailB: 0.45, tailC: 0.9 }],
      [1.85, { _ang: -0.2, tilt: 2, x: -0.01, lift: 0.03, head: 2, tailB: 0.3, tailC: 1.1 }],
      [2.05, { _ang: 0.16, tilt: -4, x: 0.006, lift: 0, head: -4, tailA: 0, tailB: 0.1, tailC: 0.5 }],
      [2.3, { _ang: -0.06, tilt: 1, x: 0, head: 1, shN: -14, elN: 30, shF: 14, elF: -30, tailB: 0, tailC: 0.2 }],
      [2.55, { _ang: 0.02, tilt: 0, head: 0, tailC: 0 }, 'h'],
      // relief
      [3, { _ang: 0, chest: 4, head: 6, tilt: 2 }],
      [3.6, { chest: -5, head: -6, tilt: -2, lift: -0.008 }],
      [4.2, { chest: 0, head: 0, tilt: 0, lift: 0 }],
      [5, {}],
    ],
    beats: [[0, { face: 'nervous' }], [0.9, { face: 'panic', snap: true }], [2.4, { face: 'shock' }], [2.9, { face: 'sheepish' }], [4.4, { face: null }]],
    fx: (T, fx) => {
      if (T > 0.9 && T < 2.4) fx.push({ k: 'sweat', T: T - 0.9 });
      if (T > 3.3 && T < 4.4) fx.push({ k: 'sigh', T: T - 3.3 });
    },
  },
  // Practising her welcome bow (she was told to): a breath, a deep, deep bow, eyes shut, the stack tipping with her;
  // too deep: the top towel slides, she shoots up straight with a yelp, steadies it, then a small careful bow.
  bow: {
    dur: 5.6,
    keys: [
      [0, {}],
      [0.4, { chest: 4, head: 4, tilt: 2, lift: 0.008 }],
      [0.7, { chest: 2, head: 2, tilt: 1, lift: 0.01 }, 'h'],
      [1.2, { tilt: -26, waist: -10, chest: -6, head: -16, x: 0.03, lift: -0.02, shN: -30, elN: 52, shF: 0, elF: -52, _ang: 0.12, tailC: 0.3 }],
      [1.7, { tilt: -34, waist: -14, chest: -8, head: -20, x: 0.04, lift: -0.03, _ang: 0.2, tailC: 0.4 }, 'h'],
      [1.95, { tilt: -36, waist: -15, head: -22, _ang: 0.42 }],
      // oops: straight up
      [2.12, { tilt: 8, waist: 4, chest: 4, head: 10, x: -0.012, lift: 0.03, shN: -40, elN: 70, shF: -20, elF: -70, _ang: -0.12, tailB: 0.3, tailC: 0.9 }],
      [2.32, { tilt: 2, waist: 1, chest: 0, head: 4, x: 0, lift: 0.004, shN: -20, elN: 40, shF: 6, elF: -40, _ang: 0.05, tailB: 0.1, tailC: 0.4 }],
      [2.55, { tilt: 0, head: 1, lift: 0, shN: -14, elN: 30, shF: 14, elF: -30, _ang: 0, tailB: 0, tailC: 0.1 }, 'h'],
      // a careful little one
      [3.3, { tilt: 0, head: 0 }],
      [3.8, { tilt: -12, waist: -4, head: -10, x: 0.012, lift: -0.008, tailC: 0.2 }],
      [4.25, { tilt: -12, waist: -4, head: -10 }, 'h'],
      [4.7, { tilt: 1, waist: 0, head: 2, x: 0, lift: 0.004, tailC: 0 }],
      [5.6, {}],
    ],
    beats: [[0, { face: 'idle' }], [1.0, { face: 'bow' }], [1.95, { face: 'panic', snap: true }], [2.6, { face: 'nervous' }], [3.5, { face: 'bow' }], [4.6, { face: 'happy' }], [5.3, { face: null }]],
    fx: (T, fx) => {
      if (T > 1.95 && T < 3) fx.push({ k: 'sweat', T: T - 1.95 });
    },
  },
  // Flapping a towel out: the stack to her far hip, the top towel shaken out open by one corner (snap, snap), held
  // up to look at, a bit lopsided; she tucks it back on top, pleased.
  flap: {
    dur: 6.2,
    keys: [
      [0, {}],
      [0.35, { ...F1, shN: -10, elN: 30, head: -6 }],
      [0.6, { ...F1, shN: -40, elN: 60, head: -8, tilt: -2 }],
      // up and out, shaking it open
      [0.95, { ...F1, shN: -120, elN: 30, hwN: 10, head: 6, tilt: 2, _od: 4, _pbN: 1, _paN: -0.5 }],
      [1.15, { shN: -92, elN: 20, hwN: -16, head: 2, _od: 24, _paN: 0.25 }],
      [1.35, { shN: -126, elN: 34, hwN: 14, head: 7, _od: 3, lift: 0.01, _paN: -0.45 }],
      [1.55, { shN: -96, elN: 18, hwN: -14, head: 3, _od: 22, lift: 0, _paN: 0.2 }],
      [1.75, { shN: -128, elN: 36, hwN: 12, head: 6, _od: 6, lift: 0.008, _paN: -0.3 }],
      [2.0, { shN: -104, elN: 22, hwN: 0, head: 4, _od: 18, lift: 0, _paN: 0.05 }],
      // held out at arm's length to look at
      [2.5, { shN: -92, elN: 10, hwN: 0, head: 2, tilt: 2, neckR: 6, _od: 16, _paN: 0 }],
      [3.2, { shN: -94, elN: 12, head: 3, neckR: 10, _od: 16 }, 'h'],
      [3.5, { neckR: -4, head: 0 }],
      // tucked back on top
      [3.9, { shN: -50, elN: 70, hwN: 0, neckR: 0, head: -8, tilt: -3, _od: 10 }],
      [4.25, { shN: -20, elN: 40, head: -10, tilt: -4, _od: 0, _pbN: 0 }],
      [4.6, { shN: -14, elN: 30, shF: 14, elF: -30, hwF: -18, head: -2, tilt: 0 }],
      [4.9, { head: 6, tilt: 2, lift: 0.01, chest: 3 }],
      [5.2, { head: 2, tilt: 0, lift: 0, chest: 0 }],
      [6.2, {}],
    ],
    beats: [
      [0, { face: 'focus', pail: { from: 'hands', on: 'F', n: 4 } }],
      [0.55, { pail: { on: 'F', n: 3 }, prop: 'open', hands: { N: 'grip', F: 'grip' } }],
      [0.9, { face: 'determined' }],
      [2.2, { face: 'count' }],
      [3.3, { face: 'lost' }],
      [3.7, { face: 'focus' }],
      [4.3, { prop: null, pail: { from: 'F', on: 'hands', n: 4 } }],
      [4.8, { face: 'proud' }],
      [5.6, { face: null }],
    ],
    pk: [[0, 0], [0.5, 1], [4.3, 0], [4.7, 1]],
    fx: (T, fx) => {
      for (const t0 of [1.1, 1.5, 1.95]) if (T > t0 && T < t0 + 0.5) fx.push({ k: 'lint', T: T - t0, id: t0 });
    },
  },
  // Hiding from the Manager: a look left, a look right, then up goes the stack and down goes her head behind it;
  // her eyes peek over the top towel, once, twice; the coast is clear, she comes up sheepish.
  peek: {
    dur: 5.2,
    keys: [
      [0, {}],
      [0.3, { head: 4, neckR: -10, turnC: -0.3, turnP: -0.15, tilt: 1 }],
      [0.65, { head: 4, neckR: -12, turnC: -0.34 }, 'h'],
      [0.95, { head: 3, neckR: 10, turnC: 0.3, turnP: 0.12 }],
      [1.3, { head: 3, neckR: 12, turnC: 0.32 }, 'h'],
      // duck!
      [1.5, { ...HIDE, head: -14, tilt: -4, lift: -0.05, x: -0.006, neckR: 0, turnC: 0, turnP: 0, chest: -4, tailA: 0.1, tailC: 0.6 }],
      [1.65, { lift: -0.06, head: -16, tailC: 0.7 }, 'h'],
      // peek
      [2.15, { head: -2, lift: -0.035, neckR: -4 }],
      [2.45, { head: -3, lift: -0.035, neckR: 4 }, 'h'],
      [2.7, { head: -16, lift: -0.06 }],
      [3.2, { head: -15, lift: -0.06 }, 'h'],
      [3.5, { head: 0, lift: -0.03, neckR: 6 }],
      [3.8, { head: 0, lift: -0.03, neckR: -4 }, 'h'],
      // up again
      [4.15, { shN: -14, elN: 30, shF: 14, elF: -30, head: 4, tilt: 1, lift: 0.006, neckR: 0, chest: 2, tailA: 0, tailC: 0.1 }],
      [4.4, { head: 1, lift: 0, chest: 0, tailC: 0 }],
      [5.2, {}],
    ],
    beats: [[0, { face: 'peek' }], [1.4, { face: 'panic', snap: true }], [1.7, { face: 'oops' }], [2.05, { face: 'peek' }], [2.65, { face: 'oops' }], [3.4, { face: 'peek' }], [4.0, { face: 'sheepish' }], [4.9, { face: null }]],
    level: [[0, 0], [1.4, 0], [1.5, 1], [4.1, 1], [4.3, 0]],
  },
  // The cowlick: she feels it sticking up; the stack to her far hip, her near hand up to pat it flat, once (it
  // boings back up), twice, harder (boing); a cross look up at it, then she gives up with a sigh.
  cowlick: {
    dur: 5.4,
    keys: [
      [0, {}],
      [0.35, { head: 8, tilt: 1, ...F1, shN: -6 }],
      [0.7, { head: 10, ...F1, shN: -120, elN: -10, hwN: 20 }],
      [0.95, { head: 8, shN: -166, elN: -44, hwN: 30 }],
      // pat (down), and it springs up
      [1.08, { head: 2, shN: -180, elN: -66, hwN: 34, chest: -2, _cow: 1 }],
      [1.28, { head: 5, shN: -177, elN: -60, chest: 0, _cow: 1 }, 'h'],
      [1.45, { head: 7, shN: -166, elN: -42, _cow: 0 }],
      [1.75, { head: 10, shN: -164, elN: -40 }, 'h'],
      // harder, twice
      [1.95, { head: -4, shN: -182, elN: -70, chest: -4, lift: -0.01, _cow: 1 }],
      [2.1, { head: 0, shN: -172, elN: -52, chest: -1, lift: 0, _cow: 1 }],
      [2.25, { head: -5, shN: -182, elN: -72, chest: -4, lift: -0.01, _cow: 1 }],
      [2.6, { head: 0, shN: -176, elN: -60, chest: 0, lift: 0, _cow: 1 }, 'h'],
      [2.75, { head: 8, shN: -160, elN: -36, _cow: 0 }],
      // a cross look up at it
      [3.1, { head: 14, tilt: 3, neckR: -4, shN: -40, elN: 90 }],
      [3.6, { head: 15, tilt: 3, neckR: -5 }, 'h'],
      [4.0, { head: -4, tilt: -1, chest: -4, neckR: 0, shN: -14, elN: 30, shF: 14, elF: -30, hwF: -18 }],
      [4.5, { head: 0, tilt: 0, chest: 0 }],
      [5.4, {}],
    ],
    beats: [
      [0, { face: 'idle', pail: { from: 'hands', on: 'F', n: 4 } }],
      [0.6, { face: 'focus', hands: { N: 'open', F: 'grip' } }],
      [1.4, { face: 'shock' }],
      [1.9, { face: 'determined' }],
      [2.75, { face: 'shock' }],
      [3.05, { face: 'lost' }],
      [3.8, { face: 'sheepish', hands: { N: 'grip', F: 'grip' }, pail: { from: 'F', on: 'hands', n: 4 } }],
      [4.8, { face: null }],
    ],
    pk: [[0, 0], [0.5, 1], [3.8, 0], [4.2, 1]],
    fx: (T, fx) => {
      for (const t0 of [1.38, 2.7]) if (T > t0 && T < t0 + 0.5) fx.push({ k: 'boing', T: T - t0, id: t0 });
      if (T > 3.9 && T < 5) fx.push({ k: 'sigh', T: T - 3.9 });
    },
  },
};
const IDLE_ORDER = ['count', 'wobble', 'cowlick', 'bow', 'flap', 'peek'];

// ---------- her attacks ----------
// Times from the strike (0); negative: the wind-up. `antic` is how long the wind-up is when there is one.
const ATTACKS = {
  // Towel Snap: the stack to her far hip, a towel rolled tight from the top, drawn back behind her head, and
  // CRACK, flicked out at you; she flinches at her own snap, then looks proud of it, and it goes back on the stack.
  towelSnap: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.34, { ...F1, shN: -40, elN: 70, head: -6, tilt: -2, _paN: 0 }],
      [-0.16, { ...F1, shN: 60, elN: -100, hwN: -30, tilt: 8, waist: 4, chest: 4, head: 6, x: -0.016, turnC: 0.12, _paN: -1.2, _pbN: 1 }],
      [-0.04, { shN: 76, elN: -116, hwN: -36, tilt: 10, waist: 5, x: -0.022, turnC: 0.16, _paN: -1.6 }, 'h'],
      [0.04, { shN: -96, elN: -6, hwN: 10, tilt: -12, waist: -6, chest: -4, head: -4, x: 0.03, turnC: -0.14, _paN: 1.5 }],
      [0.12, { shN: -84, elN: 4, hwN: 24, tilt: -9, x: 0.026, _paN: 1.85 }],
      [0.26, { shN: -78, elN: 10, hwN: 12, tilt: -5, head: 4, x: 0.018, turnC: -0.06, _paN: 1.35, tailC: 0.5 }],
      [0.45, { shN: -64, elN: 30, tilt: -2, head: 8, x: 0.01, turnC: 0, _paN: 0.8, tailC: 0.2 }],
      [0.75, { shN: -40, elN: 70, head: 4, tilt: 1, chest: 3, lift: 0.01, _paN: 0.2, _pbN: 0.4 }],
      [1.0, { shN: -24, elN: 44, head: 1, lift: 0, chest: 0 }],
      [1.35, {}],
    ],
    beats: [
      [-0.5, { face: 'determined', pail: { from: 'hands', on: 'F', n: 3 }, prop: 'roll', hands: { N: 'grip', F: 'grip' } }],
      [0.02, { face: 'oops', snap: true }],
      [0.4, { face: 'proud' }],
      [1.0, { prop: null, pail: { from: 'F', on: 'hands', n: 4 } }],
      [1.2, { face: null }],
    ],
    field: [[-1, { face: 'determined', pail: { from: 'hands', on: 'F', n: 3 }, prop: 'roll', hands: { N: 'grip', F: 'grip' } }]],
    pk: [[-0.5, 0], [-0.3, 1], [1.0, 0], [1.3, 1]],
    fx: (T, fx) => {
      if (T > 0.02 && T < 0.5) fx.push({ k: 'crack', T: T - 0.02 });
    },
  },
  // Stack Shove: she hugs the stack, crouches back on her coils, cheeks puffed, and springs, shoving the whole stack
  // into you; a burst of fluff; she wobbles back with it, blinking.
  stackShove: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      [-0.35, { ...HUG, tilt: 6, waist: 3, head: -6, x: -0.02, lift: -0.03, tailA: 0.1, tailB: 0.25, tailC: 0.7 }],
      [-0.12, { ...HUG, tilt: 10, waist: 5, head: -10, x: -0.035, lift: -0.05, tailA: 0.18, tailB: 0.4, tailC: 1.0 }, 'h'],
      [0.02, { shN: -84, elN: 14, shF: -70, elF: -10, hwN: 0, hwF: 0, tilt: -16, waist: -6, head: -6, x: 0.08, lift: 0.02, tailA: -0.1, tailB: -0.2, tailC: -0.3 }],
      [0.12, { shN: -90, elN: 6, shF: -76, elF: -4, tilt: -18, x: 0.09, lift: 0.01 }],
      [0.3, { shN: -70, elN: 24, shF: -56, elF: -20, tilt: -8, head: 2, x: 0.06, lift: 0, tailB: 0.1, tailC: 0.3 }],
      [0.5, { shN: -30, elN: 40, shF: -10, elF: -36, tilt: 4, head: 6, x: 0.02, lift: 0.01 }],
      [0.7, { tilt: -2, head: 2, x: 0, lift: 0, tailC: 0.1 }],
      [1.1, {}],
    ],
    beats: [
      [-0.55, { face: 'determined', pail: { on: 'hands', n: 4 } }],
      [-0.12, { face: 'oops' }],
      [0.0, { face: 'determined', snap: true }],
      [0.45, { face: 'shock' }],
      [0.75, { face: 'sheepish' }],
      [1.05, { face: null }],
    ],
    field: [[-1, { face: 'determined' }]],
    level: [[-0.6, 0], [-0.35, 1], [0.6, 1], [0.9, 0]],
    fx: (T, fx) => {
      if (T > 0.02 && T < 0.7) fx.push({ k: 'fluff', T: T - 0.02 });
    },
  },
  // Oops!: a rush at you... and she trips on her own tail: pitches forward, the stack flies out ahead of her and the
  // towels rain down on you, she lands on her front; up again in a scramble, scooping them back onto the stack.
  oops: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      [-0.4, { tilt: -10, head: -4, x: 0.02, shN: -30, elN: 40, shF: 0, elF: -40, tailC: -0.2 }],
      [-0.16, { tilt: -16, head: -6, x: 0.05, lift: 0.01, tailA: -0.2, tailB: 0.5, tailC: 1.0 }],
      // the trip
      [-0.04, { tilt: -34, waist: -8, head: 6, x: 0.08, lift: 0.025, shN: -120, elN: 30, shF: -100, elF: -30, tailA: 0.2, tailB: -0.4, tailC: -0.5 }],
      [0.1, { tilt: -60, waist: -12, head: 18, x: 0.12, lift: 0.01, shN: -150, elN: 20, shF: -140, elF: -20, hwN: 30, hwF: -30 }],
      [0.26, { tilt: -74, waist: -14, head: 24, x: 0.14, lift: -0.04, shN: -100, elN: 60, shF: -80, elF: -60 }],
      [0.34, { tilt: -70, head: 20, lift: -0.035 }],
      [0.7, { tilt: -72, head: 22, lift: -0.04 }, 'h'],
      // scramble up, scoop them back
      [0.95, { tilt: -40, waist: -6, head: 6, x: 0.12, lift: -0.02, shN: -40, elN: 80, shF: -20, elF: -60 }],
      [1.2, { tilt: -30, head: -10, x: 0.13, shN: -70, elN: 40, shF: -60, elF: -40 }],
      [1.45, { tilt: -18, head: -6, x: 0.11, lift: 0, shN: -14, elN: 30, shF: 14, elF: -30, tailA: 0, tailB: 0, tailC: 0.2 }],
      [1.8, { tilt: 2, head: 4, x: 0.05, lift: 0.006 }],
      [2.2, { tilt: 0, head: 0, x: 0 }],
      [2.6, {}],
    ],
    beats: [
      [-0.6, { face: 'determined', pail: { on: 'hands', n: 4 } }],
      [-0.1, { face: 'panic', snap: true }],
      [0.28, { face: 'oops' }],
      [0.9, { face: 'sheepish' }],
      [1.4, { face: 'nervous' }],
      [2.3, { face: null }],
    ],
    field: [[-1, { face: 'determined', pail: { on: 'hands', n: 4 } }]],
    // (the stack thrown out ahead, its towels raining down in a pile; scooped back up)
    pailAt: (T) => {
      if (T < -0.02) return null;
      if (T < 0.42) {
        const u = clamp((T + 0.02) / 0.44, 0, 1);
        return { from: 'hands', on: 'free', k: sm(u * 5), n: 4, c: [14 + u * 20, -50 - Math.sin(u * Math.PI) * 30 + u * 44], ang: u * 2.4, arc: 0 };
      }
      if (T < 1.3) return { on: 'none' };
      return { from: 'floor', on: 'hands', x: 26, k: sm((T - 1.3) / 0.25), n: 4 };
    },
    pile: (T) => {
      if (T < 0.4 || T > 1.42) return null;
      const out = [];
      const L = [[24, 0.12], [34, -0.2], [28, 0.3], [40, 0.06]];
      L.forEach(([x, ang], i) => {
        const t0 = 0.4 + i * 0.05;
        const gone = 1.0 + i * 0.1;
        if (T < t0 || T > gone) return;
        const land = sm((T - t0) / 0.12);
        out.push({ x, ang: ang * land, i, y: -3 - i * 2.6 - (1 - land) * 16 });
      });
      return out;
    },
    fx: (T, fx) => {
      if (T > -0.04 && T < 0.45) fx.push({ k: 'scatter', T: T + 0.04 });
      if (T > 0.26 && T < 0.9) fx.push({ k: 'thud', T: T - 0.26 });
      if (T > 0.9 && T < 1.8) fx.push({ k: 'sweat', T: T - 0.9 });
    },
  },
};

// ---------- her two flinches ----------
const HURTS = [
  // eep!: she jolts up straight, the stack hopping out of her hands and caught again, the cowlick boinging
  {
    keys: [
      [0, {}],
      [0.06, { tilt: 10, head: 12, chest: 5, lift: 0.04, shN: -40, elN: 70, shF: -20, elF: -70, tailB: 0.3, tailC: 1.1, _cow: -0.6 }],
      [0.2, { tilt: 6, head: 6, lift: 0.025, shN: -50, elN: 90, shF: -30, elF: -90, tailC: 0.8, _cow: 0 }],
      [0.38, { tilt: -3, head: -4, lift: -0.008, shN: -16, elN: 36, shF: 16, elF: -36, tailC: 0.2 }],
      [0.55, { tilt: 1, head: 1, lift: 0, tailC: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'panic', snap: true }], [0.3, { face: 'hurt' }], [0.7, { face: 'nervous' }]],
    pailAt: (T) => (T < 0.36 ? { from: 'hands', on: 'free', k: sm(T / 0.05) * (1 - sm((T - 0.26) / 0.1)), n: 4, c: [6, -62 - Math.sin(clamp(T / 0.34, 0, 1) * Math.PI) * 14], ang: Math.sin(T * 30) * 0.2, arc: 0 } : null),
    fx: (T, fx) => {
      if (T < 0.6) fx.push({ k: 'sweat', T });
    },
  },
  // ow: she hugs the stack tight and curls round it, eyes squeezed, tail coiling in
  {
    keys: [
      [0, {}],
      [0.05, { ...HUG, tilt: -12, waist: -6, head: -16, chest: -6, x: -0.02, lift: -0.04, tailA: 0.2, tailB: 0.5, tailC: 1.2 }],
      [0.22, { tilt: -10, head: -14, lift: -0.035, tailC: 1.0 }],
      [0.45, { tilt: -4, head: -6, lift: -0.01, shN: -14, elN: 30, shF: 14, elF: -30, tailA: 0.05, tailB: 0.1, tailC: 0.3 }],
      [0.65, { tilt: 1, head: 1, lift: 0, tailA: 0, tailB: 0, tailC: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.55, { face: 'nervous' }]],
    level: [[0, 1], [0.4, 1], [0.6, 0]],
  },
];

// ---------- her fall ----------
// she topples back, the stack flying up out of her arms, towels raining down round her as she lands
const FALL = [
  [0, {}],
  [0.06, { tilt: 14, head: 14, lift: 0.04, shN: -150, elN: 20, shF: -130, elF: -20, hwN: 30, hwF: -30, tailB: 0.4, tailC: 1.2 }],
  [0.2, { tilt: 50, waist: 8, head: 18, x: -0.08, lift: 0.01, shN: -170, elN: 30, shF: 150, elF: -30, tailB: 0.6, tailC: 1.4 }],
  [0.34, { tilt: 78, waist: 10, head: 10, x: -0.14, lift: -0.08, shN: -120, elN: 40, shF: 120, elF: -40, tailW: 1.2, tailC: 1.5 }],
  [0.5, { tilt: 76, head: 14, x: -0.14, lift: -0.08, shN: -126, elN: 34, tailW: 1.2, tailC: 1.45 }],
];

// ---------- her glide ----------
// (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot", then, the Staff's held stock
// still, "make it fluid": no step swings, the motion a snake's.) A nervous new girl's glide: her tail's bends small,
// quick and never quite even (index.js), each one flowing up into her hips a little jerkily, her waist answering, her
// shoulders all but still, her eyes fixed on the stack. Her weight is a beginner's: setting off she rocks back and the
// stack sways back in her arms; pulling up she tips on and the stack wobbles before it settles, her head ducking as if
// it might fall. Her tail tip flicks with the little second wiggle. Hunting you: the stack up high like a shield,
// leaning in behind it, her brave face on.
// (her bend's length on the floor in game px: index.js's GLIDE.len 80, and its second wiggle's 31, times K/3)
const BEND = (80 * 0.6875) / 3;
const WIG = 80 / 31;
function walkLayer(out, a, m, w) {
  const S = (a.mo.lamA ??= {});
  const g = glideState(S, a, m, w, { bend: BEND, pace: 30, lean: [44, 0.3], twist: [30, 0.34] });
  const { ph, lean, lag, tw, twC, h, hO, c } = g;
  const wv = w * (0.8 + 0.3 * h);
  // (the bend she's passing, with its uneven little wiggle on top)
  const s0 = Math.sin(ph) + 0.35 * Math.sin(ph * WIG + 1.3);
  const s1 = Math.sin(ph - 0.6) + 0.3 * Math.sin(ph * WIG + 0.6);
  const s2 = Math.sin(ph - 1.2);
  out.turnP += 0.14 * s0 * wv;
  out.pelvis += 2.4 * s0 * wv;
  out.waist += -2 * s1 * wv;
  out.chest += 0.5 * s2 * wv;
  out.x += 0.005 * s1 * wv;
  out.shrugN += 0.7 * Math.sin(ph - 1.8) * wv;
  out.shrugF += -0.7 * Math.sin(ph - 1.8) * wv;
  // (her head held on the stack: it gives back what the body under it does, a beat late, with a nervous little dip)
  out.head += (-2.4 * s0 + 2 * s1) * 0.55 * wv + 1.2 * Math.sin(ph * WIG - 1.5) * wv;
  out.neckR += 1 * Math.sin(ph - 2.2) * wv;
  // (the stack rides the wave a beat behind her hands)
  out.shN += 1.4 * Math.sin(ph - 1.9) * wv;
  out.shF += 1.4 * Math.sin(ph - 1.9) * wv;
  out.hwN += 3 * Math.sin(ph - 2.6) * wv;
  out.hwF += -3 * Math.sin(ph - 2.6) * wv;
  // (her tail tip: a flick with every wiggle)
  out.tailC += 0.22 * Math.sin(ph * WIG - 2.4) * w + 0.08 * Math.sin(ph - 3) * w;
  // her weight, always (so a stop settles after the glide has gone): leaning with her speed, the stack swinging
  // against it (and wobbling on, a beginner's), her head ducking after it
  out.tilt += 2.4 * lean + 3.6 * lag;
  out.head += -1.4 * lean - 1.2 * lag;
  out.waist += 1.8 * lag;
  // (the stack up like a shield, hunting, is held tight: only her body sways)
  const free = 1 - 0.7 * h;
  out.shN += -11 * lag * free;
  out.shF += -11 * lag * free;
  out.elN += -7 * lag * free;
  out.elF += 7 * lag * free;
  out.hwN += -10 * lag * free;
  out.hwF += 10 * lag * free;
  out.tailC += -0.3 * lag;
  // (turning round: hips first, chest after, a wobble)
  out.turnP += 0.34 * tw;
  // (her painter shows no turnC/turnP: what you see is her waist pivoting through it and her head leading)
  out.waist += 3.4 * tw;
  out.head += -3 * twC;
  out.turnC += -0.24 * twC;
  out.tilt += -2.4 * Math.abs(tw);
  // going about: her eyes down on the stack; hunting you: the stack up like a shield, leaning in behind it
  // (a + tilt leans her forward: measured on the Staff, the same rig)
  out.tilt += -1 * c + 5 * hO;
  out.head += 1.5 * c - 2 * hO;
  // (held just under her name tag: leaning in, any higher and the stack hides it)
  out.shN += -14 * h;
  out.shF += -12 * h;
  out.elN += 28 * h;
  out.elF += -28 * h;
  return w > 0.01 ? g.hunting : 0;
}

// ---------- the act each frame ----------
export function traineeAct({ out, m, a, t }) {
  const S = (a.mo.lamA ??= {});
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  a.lamFace = null;
  a.lamHands = { N: 'grip', F: 'grip' };
  a.lamPail = { on: 'hands', n: 4, level: 0.85 };
  a.lamPile = null;
  a.lamProp = null;
  a.lamPropAng = null;
  a.lamPropAbs = null;
  a.lamCow = 0;
  a.lamOpenD = 14;
  a.lamTongue = 0;
  a.lamTongueDir = 0.35;
  a.lamFx = [];
  if (a.mo.rig) a.mo.rig.lamSnap = false;
  for (const k of ['tailA', 'tailB', 'tailC', 'tailW', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift']) out[k] ??= 0;
  if (m?.sheetFace) a.lamFace = m.sheetFace;

  // her rest: the stack held in front, breathing a little quick, up on her coils, a nervous little shift now and then
  const br = Math.sin(t * 2.1);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -14 + br * 1.5, elN: 30 - br, shF: 14 - br * 1.5, elF: -30 + br, hwN: 18, hwF: -18 });
  if (m?.sheetPose) {
    layer(out, a, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) a.lamHands = m.sheetHands;
    if (m.sheetPail) a.lamPail = m.sheetPail;
    if (m.sheetProp) a.lamProp = m.sheetProp;
    return;
  }
  const calm = a.calm ?? 1;
  // (her nervous shifting is a standing thing: gliding, her upper body rides the glide instead)
  const sway = calm * (1 - (a.walkW ?? 0));
  out.lift += Math.sin(t * 2.1) * 0.004 * sway + 0.004 * calm;
  out.tilt += Math.sin(t * 0.9 + u - 0.6) * 1.4 * sway;
  out.head += Math.sin(t * 0.8 + u) * 3 * sway;
  out.neckR += Math.sin(t * 0.6 + u * 2) * 3 * sway;
  out.chest += br * 1;
  out.tailC += Math.sin(t * 1.3 + u) * 0.16 * calm;
  out.tailB += Math.sin(t * 1.3 + u - 0.8) * 0.06 * calm;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW);
  if (walkW > 0.5) a.lamFace = hunt ? 'determined' : 'idle';
  if (hunt && walkW > 0.5) a.lamPail.level = 1;

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, FALL, [], D, 1);
    a.lamFace = 'beaten';
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    const u2 = clamp(D / 0.34, 0, 1);
    a.lamPail = D < 0.34 ? { from: 'hands', on: 'free', k: sm(D / 0.06), n: 4, c: [-4 - u2 * 30, -60 - Math.sin(u2 * Math.PI) * 30], ang: -u2 * 3, arc: 0 } : { on: 'none' };
    if (D >= 0.3) {
      a.lamPile = [[-40, 0.1], [-58, -0.18], [-30, 0.3], [-48, 0.05]].map(([x, ang], i) => {
        const land = sm((D - 0.3 - i * 0.03) / 0.08);
        return { x, ang: ang * land, i, y: -3 - (i % 2) * 2.4 - (1 - land) * 14 };
      });
    }
    a.lamFx.push({ k: 'scatter', T: D });
    return;
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    layer(out, a, Hd.keys, Hd.beats, hurtAgo, 1, Hd);
    Hd.fx?.(hurtAgo, a.lamFx);
    endPiece(S, now);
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
      S.wound = ph.antic > 0;
    }
    S.inAtk = true;
    const A = ATTACKS[S.atk];
    const T = ph.since >= 0 ? ph.since - (S.wound ? 0 : LEAD) : -(1 - ph.antic) * A.antic;
    const beats = S.wound ? A.beats : [...(A.field ?? []), ...A.beats.filter(([bt]) => bt > 0)].sort((p, q) => p[0] - q[0]);
    layer(out, a, A.keys, beats, T, 1, A, S.wound);
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    A.fx?.(T, a.lamFx);
    endPiece(S, now);
    return;
  }
  S.inAtk = false;

  // an idle piece, when she's standing about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85;
  if (!S.piece && free && now >= (S.nextAt ?? 0)) {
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
    // (between pieces: now and then her tongue pokes out as she thinks, or a quick glance round)
    a.lamTongue = Math.max(0, Math.sin(clamp(((now + u * 1.3) % 5.3) - 4.6, 0, 0.6) / 0.6 * Math.PI)) * 0.5;
    a.lamTongueDir = 0.9;
  }
}

function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.8 + hash(now) * 1.4;
  S.piece = null;
}

// One track laid over her pose at weight w, its beats read out to the painter. `def` may carry her stack's journey
// (pk: [[t, k]] how far it's gone to its beat's place; level: [[t, v]] held level; pailAt(T): a flight of its own;
// pile(T): towels lying on the floor).
function layer(out, a, keys, beats, T, w, def, wound = true) {
  const P = track(keys, T, out);
  let ang = 0;
  for (const [k, v] of Object.entries(P)) {
    if (k === '_ang') ang = v * w;
    else if (k === '_cow') a.lamCow = -v * 0.9 * w;
    else if (k === '_od') a.lamOpenD = Math.max(1, v);
    else if (k === '_paN') (a.lamPropAng ??= {}).N = v * w;
    else if (k === '_pbN') (a.lamPropAbs ??= {}).N = v * w;
    else out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  }
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face !== undefined && b.face !== null) a.lamFace = b.face;
    if (b.hands) a.lamHands = b.hands;
    if (b.prop !== undefined) a.lamProp = b.prop ? { N: b.prop } : null;
  }
  if (b.snap && a.mo.rig) a.mo.rig.lamSnap = true;
  const pl = { on: 'hands', n: 4, level: 0.85 };
  if (b.pail) {
    let k = def?.pk ? curve(def.pk, T) : 1;
    if (!wound && T < 0) k *= sm((T + LEAD) / LEAD);
    Object.assign(pl, b.pail, { k: k * w });
  }
  const fly = def?.pailAt?.(T);
  if (fly) Object.assign(pl, fly, { k: (fly.k ?? 1) * w });
  // (level: 0 her usual careful hold, 1 held dead level whatever her hands do)
  if (def?.level) pl.level = 0.85 + 0.15 * curve(def.level, T) * w;
  pl.ang = (pl.ang ?? 0) + ang;
  a.lamPail = pl;
  const pile = def?.pile?.(T);
  if (pile) a.lamPile = pile;
}

// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.lamFx). All soft and round: lint
// and fluff as little cotton puffs, a snap as a curly burst, her sweat as round drops, a sigh as a soft curl of breath.
const FK = 2.2;
export function traineeFx(ctx, a, m, B, { pailM, S3, roll, mouth, head }) {
  if (!m) return;
  const st = (a.mo.lamFx ??= {});
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.lamFx ?? []) FX[f.k]?.(ctx, f, { a, st, pailM, S3, roll, mouth, head });
  ctx.restore();
}
// (a soft cotton puff: three round lobes, a pale shade under)
function puff(ctx, x, y, r0, al = 1) {
  const r = r0 * FK;
  ctx.globalAlpha = al;
  ctx.fillStyle = '#e9e2ec';
  for (const [dx, dy, k] of [[-0.5, 0.15, 0.7], [0.5, 0.2, 0.75], [0, -0.2, 0.9]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r + r * 0.12, r * k, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  for (const [dx, dy, k] of [[-0.5, 0.15, 0.7], [0.5, 0.2, 0.75], [0, -0.2, 0.9]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, r * k * 0.92, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// (a round drop of sweat, with its shine)
function sweatDrop(ctx, x, y, r0, al = 1) {
  const r = r0 * FK;
  ctx.globalAlpha = al;
  ctx.fillStyle = '#9fd8f2';
  ctx.strokeStyle = '#5aa8d0';
  ctx.lineWidth = 0.6;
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
const FX = {
  // sweat flying off her head, two drops at a time, in little arcs
  sweat(ctx, f, { head }) {
    if (!head) return;
    for (let i = 0; i < 2; i++) {
      const T = (f.T + i * 0.25) % 0.5;
      const u = T / 0.5;
      const s = i ? -1 : 1;
      sweatDrop(ctx, head[0] + s * (8 + u * 10), head[1] - 6 - Math.sin(u * Math.PI) * 8 + u * 6, 1.1 - u * 0.3, 1 - u * u);
    }
  },
  // her breath out in a soft curl from her mouth
  sigh(ctx, f, { mouth }) {
    if (!mouth) return;
    const u = clamp(f.T / 1.1, 0, 1);
    ctx.globalAlpha = (1 - u) * 0.8;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4 * (1 - u * 0.5);
    ctx.beginPath();
    const x0 = mouth[0] + 3 + u * 14;
    const y0 = mouth[1] + 2 - u * 4;
    ctx.moveTo(mouth[0] + 2, mouth[1] + 1);
    ctx.quadraticCurveTo(x0, y0 + 3, x0 + 3, y0 - 2);
    ctx.arc(x0 + 1, y0 - 2, 2 + u * 2, 0, Math.PI * 1.3, true);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // lint puffing off a shaken towel
  lint(ctx, f, { a }) {
    const B0 = a.blMat?.('handN');
    if (!B0) return;
    const u = clamp(f.T / 0.5, 0, 1);
    for (let i = 0; i < 4; i++) {
      const ang = -2.6 + i * 0.5 + hash(f.id, i) * 0.3;
      const d = 6 + u * (14 + i * 3);
      puff(ctx, B0[4] - 16 + Math.cos(ang) * d, B0[5] + 10 + Math.sin(ang) * d - u * 4, 0.9 - u * 0.4, (1 - u) * 0.9);
    }
  },
  // the cowlick springing back: a little curly spring line by it
  boing(ctx, f, { head }) {
    if (!head) return;
    const u = clamp(f.T / 0.5, 0, 1);
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = '#ffd24a';
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      const x = head[0] + s * (6 + u * 6);
      const y = head[1] - 14 - u * 4;
      ctx.moveTo(x, y + 4);
      ctx.quadraticCurveTo(x + s * 3, y + 2, x, y);
      ctx.quadraticCurveTo(x - s * 3, y - 2, x, y - 4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // the snap: a curly burst at the towel's tip, four soft round arcs flying out, and a puff
  crack(ctx, f, { roll, a }) {
    const p = roll ?? (a.blMat ? [a.blMat('handN')[4] + 20, a.blMat('handN')[5] - 4] : null);
    if (!p) return;
    const st = (a.mo.lamFx.crack ??= { at: p });
    if (f.T < 0.05) st.at = p;
    const [x, y] = st.at;
    const u = clamp(f.T / 0.45, 0, 1);
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2 * (1 - u * 0.6);
    for (let i = 0; i < 5; i++) {
      const ang = -0.9 + i * 0.45;
      const r0 = 4 + u * 10;
      const r1 = 9 + u * 18;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
      ctx.quadraticCurveTo(x + Math.cos(ang + 0.2) * (r0 + r1) / 2, y + Math.sin(ang + 0.2) * (r0 + r1) / 2, x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ff9ab8';
    ctx.lineWidth = 1.4 * (1 - u * 0.6);
    for (let i = 0; i < 5; i++) {
      const ang = -0.9 + i * 0.45;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * (8 + u * 16), y + Math.sin(ang) * (8 + u * 16), 1.6, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    puff(ctx, x + u * 6, y - u * 3, 1 + u * 0.8, (1 - u) * 0.8);
  },
  // the shove's burst of fluff off the front of the stack
  fluff(ctx, f, { pailM }) {
    if (!pailM) return;
    const st = f;
    const u = clamp(st.T / 0.68, 0, 1);
    const cx = pailM[4] + 7;
    const cy = pailM[5] - 2;
    for (let i = 0; i < 6; i++) {
      const ang = -1.2 + i * 0.48;
      const d = 2 + sm(u) * (14 + (i % 3) * 5);
      puff(ctx, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d - u * 6, 1.3 - u * 0.6, (1 - u) * 0.95);
    }
  },
  // her towels flying off the stack as it goes
  scatter(ctx, f, { S3 }) {
    const u = clamp(f.T / 0.45, 0, 1);
    if (u >= 1) return;
    for (let i = 0; i < 3; i++) {
      const x = 14 + u * (14 + i * 9);
      const y = -56 - Math.sin(u * Math.PI) * (16 + i * 6) + u * 50;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(u * (3 + i)) * 0.6 * (i % 2 ? -1 : 1));
      ctx.scale(S3, S3);
      drawPiece(ctx, floorTowelPiece(i + 1), 'line');
      drawPiece(ctx, floorTowelPiece(i + 1), 'fill');
      ctx.restore();
    }
  },
  // where she lands: a soft dust of fluff along the floor
  thud(ctx, f) {
    const u = clamp(f.T / 0.6, 0, 1);
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 8 + u * (i - 2) * 5;
      puff(ctx, x, -3 - u * 6 - (i % 2) * 2, 1.1 - u * 0.4, (1 - u) * 0.85);
    }
  },
};
