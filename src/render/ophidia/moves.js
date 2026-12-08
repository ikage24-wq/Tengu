// Madame Ophidia's moves and acts (2026-12-08). Everything she does is her own, made for the Proprietress: slow, grand,
// amused, and never without her fan (the player: "dont reuse, needs to be unique and fits the character", "heavily
// animated, many frames"). Her idle pieces (fanning herself, the fan flicked open with a snap, a contented sigh, shut
// against her palm; her laugh, "ohohoho", the back of her hand to her lips, her head back, a "ho" on each bounce; patting
// her updo, the fan opened as a mirror, admiring herself this way and that, a twinkle off her pins; beckoning you with
// two fingers, then hiding her smile behind the fan and peeking over it), her stately glide, her fight's casts (the
// entrance, Residents Only; Steam Fan; Coil Throw; Geyser Call; Overflow; Hot Towel; Rent's Due; Coiled Embrace), each
// held through its cast, wound up in its last half second and let fly as it lands, her two close swipes (a rap of her
// shut fan; a flick of her tail while she fans herself and doesn't even look), her phase turns, and her swoon.
//
// Each is a track of key poses (lamiakit/anim.js), with overshoots and settles written in, on top of the rig's springs,
// and beats that change her face and hands. They tell the painter what she shows (a.ophFace, a.ophHands, a.ophFan: her
// fan, where it is and how open) and her effects what to draw (a.ophFx).
//
// Channels: arms in degrees (sh 0 hangs down, -90 forward, +90 back, 180 up; the forearm's own direction is sh + el),
// tilt, waist, chest and head in degrees (positive leans back), x and lift in body heights, tailA/B/C bends down her
// tail (radians), tailW the base's curl; '_' channels are the painter's: _fan how open her fan is (0 shut, 1 wide), _faN
// its angle (radians in her space, 0 up, + forward, pi down), _pbN how far it's held at that angle rather than turning
// with her hand (0: it lies along her forearm, at _faN pi), _bow her obi bow bobbed, _bira her hairpin's beads swung,
// _fin her fin-ears flared, _tam her sleeves' pockets swung, _tng her tongue.
import { clamp, drawPiece } from '../bossart/kit.js';
import { track, beatAt, curve, sm, hash, TAU } from '../lamiakit/anim.js';
import { glideState } from '../lamiakit/glide.js';
import { fanPiece, FAN_STEPS } from './art.js';

export const MOVES = {};
export const POOL = ['fanRap', 'tailFlick'];
// (out in the field a close swipe gets no wind-up from the game: her own is played quickly over the first FIELD_W
// seconds instead, so it always reads)
const FIELD_W = 0.3;
const PAINTER = { _fan: 0, _faN: 0.12, _pbN: 1, _bow: 0, _bira: 0, _fin: 0, _tam: 0, _tng: 0 };
const PI = Math.PI;
// her rest: the shut fan held upright at her chest, her far hand resting on her obi
const REST = { shN: -22, elN: -104, hwN: 0, shF: 4, elF: -46, hwF: 0 };
// her fan at her face (hiding her smile)
const AT_FACE = { shN: 6, elN: -166, _faN: -0.25, _pbN: 1 };

// (a run of quick alternating keys: `n` beats from t, `dt` apart, a and b in turn)
const alt = (t, n, dt, a, b) => Array.from({ length: n }, (_, i) => [t + i * dt, i % 2 ? b : a]);

// ---------- idle pieces ----------
const PIECES = {
  // Fanning herself: the fan up, a cock of the wrist and SNAP, it's open; to her face, slow lazy strokes, her lids
  // heavy with the cool of it; a contented sigh; snapped shut against her far palm.
  fanself: {
    dur: 5.4,
    keys: [
      [0, {}],
      [0.3, { shN: -32, elN: -118, hwN: -10, _faN: 0.3, head: -2 }],
      [0.44, { hwN: 20, _faN: 0.9 }, 'h'],
      [0.52, { hwN: -10, _fan: 1, _faN: 0.05, _bira: 0.35 }],
      [0.62, { hwN: 2, _bira: -0.15 }],
      [0.8, { ...AT_FACE, hwN: 0, head: 4, tilt: 2, chest: 1 }],
      ...alt(0.98, 10, 0.3, { hwN: 14, _faN: -0.05, _bira: 0.1, _tam: 0.08 }, { hwN: -12, _faN: -0.48, _bira: -0.1, _tam: -0.06 }),
      [4.0, { hwN: 0, _faN: -0.3, head: 7, chest: 4, lift: 0.006, _bira: 0 }],
      [4.3, { chest: -1, head: 2, lift: -0.004 }],
      [4.5, { shN: -34, elN: -108, _faN: 0.4, hwN: 10, shF: -46, elF: -86, hwF: 16, chest: 0, lift: 0 }],
      [4.62, { _fan: 0, hwN: -8, shN: -40, elN: -100, _bira: 0.25 }],
      [4.74, { hwN: 2, _bira: -0.1 }],
      [5.0, { ...REST, _faN: 0.12, head: 0, tilt: 0 }],
      [5.4, {}],
    ],
    beats: [
      [0, { face: 'idle' }],
      [0.5, { face: 'amused' }],
      [1.0, { face: 'lid2' }],
      [3.95, { face: 'sigh' }],
      [4.45, { face: 'amused', hands: { N: 'grip', F: 'open' } }],
      [4.9, { hands: { N: 'grip', F: 'rest' } }],
      [5.1, { face: null }],
    ],
    fx: (T, fx) => {
      if (T > 0.5 && T < 1) fx.push({ k: 'snap', T: T - 0.5 });
      if (T > 1 && T < 4.2) fx.push({ k: 'breeze', T: T - 1 });
      if (T > 3.95 && T < 4.8) fx.push({ k: 'sighPuff', T: T - 3.95 });
      if (T > 4.6 && T < 5) fx.push({ k: 'clack', T: T - 4.6 });
    },
  },
  // "Ohohoho": the back of her far hand to her lips, her head going back, a bounce of her shoulders and a curly "ho"
  // rising off each; a last little laugh, the hand coming down, a satisfied smile.
  ohoho: {
    dur: 3.9,
    keys: [
      [0, {}],
      [0.25, { shF: -50, elF: -110, hwF: -10, head: 4, chest: 2, tilt: 2 }],
      [0.45, { head: 10, chest: 5, tilt: 4, lift: 0.006, _fin: 0.2 }],
      ...alt(0.58, 8, 0.19, { chest: 7.4, head: 13, lift: 0.011, tailC: 0.32, _bira: 0.35, shN: -26 }, { chest: 3.6, head: 8.6, lift: 0.004, tailC: -0.12, _bira: -0.25, shN: -20 }),
      [2.1, { head: 6, chest: 2, tilt: 1, lift: 0.002, tailC: 0, _bira: 0, _fin: 0, shN: -22 }],
      [2.5, { shF: -20, elF: -80, hwF: 0 }],
      [2.95, { head: 0, tilt: 0, chest: 0 }],
      [3.35, { shF: 4, elF: -46 }],
      [3.9, {}],
    ],
    beats: [
      [0, { hands: { N: 'grip', F: 'rest' } }],
      [0.15, { face: 'amused', hands: { N: 'grip', F: 'laugh' } }],
      [0.45, { face: 'laugh' }],
      [2.1, { face: 'amused' }],
      [2.45, { hands: { N: 'grip', F: 'rest' } }],
      [2.9, { face: 'smile' }],
      [3.5, { face: null }],
    ],
    fx: (T, fx) => {
      for (const [t0, i] of [[0.58, 0], [0.96, 1], [1.34, 2], [1.72, 3]]) if (T > t0 && T < t0 + 1.3) fx.push({ k: 'hoho', T: T - t0, i });
    },
  },
  // Her hair: her far hand up to her updo, two little pats on its wing, the beads swinging; the fan opened in front of
  // her face as a mirror, her head turned this way and that, admiring; a satisfied smile, a twinkle off her pins.
  hairpin: {
    dur: 4.8,
    keys: [
      [0, {}],
      [0.35, { shF: -160, elF: -34, hwF: 10, head: -4, neckR: -4 }],
      [0.55, { shF: -166, elF: -28, hwF: -8, head: -6, _bira: 0.4 }],
      [0.7, { shF: -160, elF: -34, hwF: 10, _bira: -0.1 }],
      [0.85, { shF: -166, elF: -28, hwF: -8, _bira: -0.35 }],
      [1.02, { shF: -164, elF: -30, hwF: 0, _bira: 0.15 }, 'h'],
      [1.25, { shF: -20, elF: -80, hwF: 0, head: -2, neckR: 0, _bira: 0 }],
      [1.4, { shN: -48, elN: -112, _faN: -0.55, hwN: 0 }],
      [1.48, { _fan: 1, hwN: -6 }],
      [1.65, { head: -6, neckR: 6, hwN: 0 }],
      ...alt(1.9, 4, 0.38, { neckR: -7, head: -4, tilt: -1 }, { neckR: 7, head: -2, tilt: 1 }),
      [3.3, { neckR: 0, head: 1, tilt: 0 }],
      [3.7, { ...REST, _fan: 0, _faN: 0.12 }],
      [4.1, { shF: 4, elF: -46 }],
      [4.8, {}],
    ],
    beats: [
      [0, { face: 'idle', hands: { N: 'grip', F: 'open' } }],
      [0.5, { face: 'lid2' }],
      [1.2, { face: 'idle', hands: { N: 'grip', F: 'rest' } }],
      [1.6, { face: 'amused' }],
      [3.25, { face: 'smile' }],
      [4.3, { face: null }],
    ],
    fx: (T, fx) => {
      for (const t0 of [0.55, 0.85]) if (T > t0 && T < t0 + 0.5) fx.push({ k: 'jingle', T: T - t0 });
      if (T > 1.46 && T < 1.9) fx.push({ k: 'snap', T: T - 1.46 });
      if (T > 3.25 && T < 4) fx.push({ k: 'twinkle', T: T - 3.25 });
    },
  },
  // "Come here, dear": two fingers of her far hand curling you in, a little heart drifting off them; then the fan open
  // over her smile, her eyes peeking over its edge, a slow flick of her tongue.
  beckon: {
    dur: 4.3,
    keys: [
      [0, {}],
      [0.3, { shF: -70, elF: -60, hwF: 0, tilt: -2, head: -2 }],
      ...alt(0.5, 7, 0.21, { hwF: -32, elF: -78, chest: 1 }, { hwF: 6, elF: -56, chest: -0.5 }),
      [2.0, { shF: 4, elF: -46, hwF: 0, chest: 0 }],
      [2.1, { ...AT_FACE, hwN: 0, head: 3 }],
      [2.18, { _fan: 1, hwN: -6, _bira: 0.2 }],
      [2.9, { head: 1, _faN: -0.08, hwN: 0, _bira: 0 }],
      [3.2, { _tng: 0 }],
      [3.38, { _tng: 0.9 }],
      [3.6, { _tng: 0 }],
      [3.8, { ...REST, _fan: 0, _faN: 0.12, head: 0, tilt: 0 }],
      [4.3, {}],
    ],
    beats: [
      [0, { face: 'idle', hands: { N: 'grip', F: 'open' } }],
      [0.45, { face: 'amused', hands: { N: 'grip', F: 'beckon' } }],
      [1.95, { hands: { N: 'grip', F: 'rest' } }],
      [2.15, { face: 'smile' }],
      [2.85, { face: 'amused' }],
      [3.9, { face: null }],
    ],
    fx: (T, fx) => {
      if (T > 0.9 && T < 2.4) fx.push({ k: 'heart', T: T - 0.9 });
      if (T > 2.16 && T < 2.6) fx.push({ k: 'snap', T: T - 2.16 });
    },
  },
};
const IDLE_ORDER = ['fanself', 'ohoho', 'hairpin', 'beckon'];

// ---------- her casts ----------
// Each: `hold` keys from the cast's start (looping over `loop` if the cast runs on), `wind` the pose she's in by its
// end (eased in over its last half second), `release` keys from the moment it lands; beats for each; `fx`.
const CASTS = {
  // Residents Only (her entrance): coiled low, she rises to her full height; the fan to her face, SNAP open; swept
  // aside on her smile; "ohohoho"; and the shut fan pointed at you: you are not a resident.
  entrance: {
    hold: [
      [0, { lift: -0.04, tilt: 8, head: 12, chest: 4, tailB: 0.3, tailC: 0.8, shN: -12, elN: -92, shF: 0, elF: -40 }],
      [0.5, { lift: 0.03, tilt: -3, head: -2, chest: -2, tailB: -0.1, tailC: -0.3 }],
      [0.62, { lift: 0.022, tilt: -1, head: 0 }],
      [0.78, { ...AT_FACE, hwN: 10, lift: 0.024 }],
      [0.88, { _fan: 1, hwN: -6, _bira: 0.4 }],
      [1.0, { hwN: 2, _bira: -0.15 }],
      [1.3, { head: 2, _bira: 0 }, 'h'],
      [1.75, { shN: -62, elN: -40, _faN: 1.4, hwN: 0, head: -4 }],
      [2.1, { shF: -50, elF: -110, hwF: -10, head: 8, chest: 4 }],
      ...alt(2.26, 4, 0.18, { head: 11, chest: 6, _bira: 0.3 }, { head: 7, chest: 3, _bira: -0.2 }),
      [2.96, { shF: 4, elF: -46, hwF: 0, head: -2, chest: 0, shN: -64, elN: -18, _fan: 0, _faN: 1.5 }],
      [3.4, {}],
    ],
    holdBeats: [
      [0, { face: 'cold', hands: { N: 'grip', F: 'rest' } }],
      [0.85, { face: 'smile' }],
      [1.72, { face: 'amused' }],
      [2.05, { face: 'laugh', hands: { N: 'grip', F: 'laugh' } }],
      [2.9, { face: 'command', hands: { N: 'point', F: 'rest' } }],
    ],
    wind: { shN: -66, elN: -14, _faN: 1.52, head: -3 },
    release: [
      [0, { shN: -66, elN: -14, _faN: 1.52, head: -3 }],
      [0.5, { ...REST, _faN: 0.12 }],
      [0.9, {}],
    ],
    relBeats: [[0, { face: 'amused', hands: { N: 'point', F: 'rest' } }], [0.45, { hands: { N: 'grip', F: 'rest' } }], [0.8, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T < 0.6) fx.push({ k: 'rise', T });
      if (!rel && T > 0.86 && T < 1.4) fx.push({ k: 'snap', T: T - 0.86 });
      if (!rel) for (const [t0, i] of [[2.26, 0], [2.62, 1]]) if (T > t0 && T < t0 + 1.2) fx.push({ k: 'hoho', T: T - t0, i });
    },
  },
  // Steam Fan: the fan swung open behind her, steam gathering on it in soft puffs; drawn further back as it lands;
  // then one great sweep forward, a rolling bank of steam; she fans her own face after, as if it were nothing.
  steamfan: {
    hold: [
      [0, {}],
      [0.3, { shN: 60, elN: -70, hwN: 10, shF: -50, elF: -30, hwF: 10, _fan: 1, _pbN: 0, _faN: PI, tilt: 4, chest: 4, waist: 3, turnC: -0.2, head: 3, x: -0.01, tailC: 0.4 }],
      [0.55, { shN: 88, elN: -52 }],
      ...alt(0.7, 8, 0.2, { hwN: 12, _tam: 0.15, chest: 4.6 }, { hwN: -6, _tam: -0.08, chest: 3.6 }),
    ],
    loop: [0.7, 2.3],
    holdBeats: [[0, { face: 'cold', hands: { N: 'grip', F: 'rest' } }], [0.3, { face: 'amused' }]],
    wind: { shN: 118, elN: -30, hwN: 14, tilt: 8, chest: 7, turnC: -0.35, x: -0.02, head: 5, tailB: 0.2, tailC: 0.7, _fan: 1, _pbN: 0, _faN: PI },
    release: [
      [0, { shN: 118, elN: -30, hwN: 14, tilt: 8, chest: 7, turnC: -0.35, x: -0.02, head: 5, tailB: 0.2, tailC: 0.7, _fan: 1, _pbN: 0, _faN: PI }],
      [0.06, { shN: -40, elN: -10, hwN: -6, tilt: -10, chest: -6, turnC: 0.3, x: 0.03, head: -4, tailB: -0.2, tailC: -0.4, _tam: 0.6, _bira: 0.5 }],
      [0.14, { shN: -120, elN: 10, tilt: -12, x: 0.036, head: -6, hwN: -12 }],
      [0.3, { shN: -126, elN: 14, _tam: -0.3, _bira: -0.2 }, 'h'],
      [0.55, { shN: -70, elN: -50, hwN: 0, tilt: -4, x: 0.016, head: -2, turnC: 0, chest: 0, _tam: 0, _bira: 0 }],
      [0.8, { ...AT_FACE, hwN: 0, head: 3, tilt: 0, x: 0, tailB: 0, tailC: 0 }],
      ...alt(0.92, 4, 0.18, { hwN: 12, _faN: -0.08 }, { hwN: -8, _faN: -0.42 }),
      [1.7, { ...REST, _fan: 0, _faN: 0.12, head: 0 }],
      [2.0, {}],
    ],
    relBeats: [[0, { face: 'command' }], [0.5, { face: 'amused' }], [0.85, { face: 'lid2' }], [1.7, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.3) fx.push({ k: 'steamGather', T: T - 0.3 });
      if (rel && T > 0.02 && T < 1.1) fx.push({ k: 'gust', T: T - 0.02 });
      if (rel && T > 0.9 && T < 1.7) fx.push({ k: 'breeze', T: T - 0.9 });
    },
  },
  // Coil Throw: low on her gathered coils, winding them round her, cold-eyed; then the whole tail whipped round in a
  // great sweep, her arms flung out wide, her sleeves flying.
  coilthrow: {
    hold: [
      [0, {}],
      [0.3, { lift: -0.03, tilt: 6, chest: 3, head: 6, shN: -40, elN: -100, shF: 14, elF: -50, tailA: -0.15, tailB: 0.6, tailC: 1.2, turnC: -0.3 }],
      ...alt(0.5, 8, 0.2, { tailC: 1.42, tailB: 0.7, x: -0.006, _bow: 0.15 }, { tailC: 1.02, tailB: 0.5, x: 0.006, _bow: -0.1 }),
    ],
    loop: [0.5, 2.1],
    holdBeats: [[0, { face: 'cold', hands: { N: 'grip', F: 'rest' } }]],
    wind: { lift: -0.045, tilt: 10, chest: 5, head: 8, turnC: -0.5, tailB: 0.9, tailC: 1.6, tailA: -0.25, shN: 30, elN: -60, shF: 120, elF: -40, x: 0 },
    release: [
      [0, { lift: -0.045, tilt: 10, chest: 5, head: 8, turnC: -0.5, tailB: 0.9, tailC: 1.6, tailA: -0.25, shN: 30, elN: -60, shF: 120, elF: -40 }],
      [0.07, { lift: 0.02, tilt: -8, turnC: 0.5, tailA: 0.2, tailB: -0.9, tailC: -1.4, tailW: 0.6, shN: -120, elN: 0, shF: 110, elF: 0, _tam: 0.8, head: -4, _bow: 0.6, _bira: 0.5 }],
      [0.18, { tailB: -0.5, tailC: -0.6, tailW: 0.2, shN: -110, shF: 100, _tam: -0.5, _bow: -0.3 }],
      [0.4, { tailA: 0, tailB: 0.1, tailC: 0.3, tailW: 0, lift: 0.004, tilt: -2, turnC: 0, shN: -60, elN: -40, shF: 14, elF: -54, _tam: 0, _bow: 0, _bira: 0 }],
      [0.75, { ...REST, tailB: 0, tailC: 0, lift: 0, tilt: 0, head: 0, chest: 0 }],
      [1.1, {}],
    ],
    relBeats: [[0, { face: 'command', hands: { N: 'grip', F: 'open' } }], [0.4, { face: 'amused' }], [0.7, { hands: { N: 'grip', F: 'rest' } }], [0.95, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.3) fx.push({ k: 'coilDust', T: T - 0.3 });
      if (rel && T < 0.7) fx.push({ k: 'coilSweep', T });
    },
  },
  // Geyser Call: the shut fan raised straight up, her far hand out palm-down pressing, pressing, eyes closed and
  // smiling; bubbles at her feet; then the fan SNAPS open above her and both arms fly up.
  geyser: {
    hold: [
      [0, {}],
      [0.3, { shN: -172, elN: -8, _faN: 0, _pbN: 1, shF: -80, elF: -20, hwF: -30, head: -6, tilt: -3, lift: 0.01 }],
      ...alt(0.5, 8, 0.2, { hwF: -42, shF: -76, lift: 0.012, _bira: 0.12 }, { hwF: -20, shF: -84, lift: 0.008, _bira: -0.1 }),
    ],
    loop: [0.5, 2.1],
    holdBeats: [[0, { face: 'idle', hands: { N: 'grip', F: 'open' } }], [0.3, { face: 'smile' }]],
    wind: { shN: -176, elN: -4, shF: -100, elF: 10, hwF: -50, lift: 0.02, head: -10, tilt: -5 },
    release: [
      [0, { shN: -176, elN: -4, shF: -100, elF: 10, hwF: -50, lift: 0.02, head: -10, tilt: -5 }],
      [0.06, { _fan: 1, shN: -176, elN: -2, shF: -128, elF: -4, hwF: 6, lift: 0.032, head: -12, chest: -4, _bira: 0.5, _fin: 0.4 }],
      [0.25, { lift: 0.027, _bira: -0.2 }, 'h'],
      // (her far hand drops first, while the open fan is still up: it never slides under the fan coming down)
      [0.4, { shF: -40, elF: -50, hwF: 0, shN: -162, elN: -8 }],
      [0.6, { shN: -60, elN: -60, _faN: 0.4, shF: -30, elF: -60, lift: 0.006, head: -3, chest: 0, _bira: 0, _fin: 0 }],
      [0.9, { ...REST, _fan: 0, _faN: 0.12, lift: 0, head: 0, tilt: 0 }],
      [1.2, {}],
    ],
    relBeats: [[0, { face: 'command', hands: { N: 'grip', F: 'open' } }], [0.5, { face: 'amused' }], [0.85, { hands: { N: 'grip', F: 'rest' } }], [1.1, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.4) fx.push({ k: 'bubbles', T: T - 0.4 });
      if (rel && T < 0.9) fx.push({ k: 'spout', T });
    },
  },
  // Overflow: the shut fan tapped into her far palm, once, twice, three times (the bath is full); then her far arm
  // swept low across in front of her, her tail lashing the floor: the water comes over the edge.
  overflow: {
    hold: [
      [0, {}],
      // (her far palm held out past the near sleeve, the shut fan tapped up into it from below: both hands seen)
      [0.25, { shN: 4, elN: -48, hwN: -10, _faN: 0, shF: -70, elF: -30, hwF: 30 }],
      ...alt(0.42, 9, 0.24, { shN: 0, elN: -60, hwN: 0, hwF: 36, _bira: 0.2, chest: 1 }, { shN: 8, elN: -40, hwN: -16, hwF: 26, _bira: -0.1, chest: 0 }),
    ],
    loop: [0.42, 2.34],
    holdBeats: [[0, { face: 'cold', hands: { N: 'grip', F: 'open' } }]],
    wind: { shF: 40, elF: -20, hwF: 0, tilt: 4, chest: 3, turnC: -0.2, shN: -30, elN: -110, head: 4, tailC: 0.6 },
    release: [
      [0, { shF: 40, elF: -20, hwF: 0, tilt: 4, chest: 3, turnC: -0.2, shN: -30, elN: -110, head: 4, tailC: 0.6 }],
      [0.08, { shF: -110, elF: 10, hwF: -20, tilt: -8, turnC: 0.3, head: -6, tailC: -0.6, tailB: -0.3, _tam: 0.6, _bow: 0.4 }],
      [0.2, { shF: -122, elF: 16, _tam: -0.2 }],
      [0.5, { tilt: -2, turnC: 0, shF: -100, elF: -30, tailC: 0.2, tailB: 0, head: -2, _tam: 0, _bow: 0 }],
      [0.9, { ...REST, tilt: 0, head: 0, tailC: 0 }],
      [1.2, {}],
    ],
    relBeats: [[0, { face: 'command', hands: { N: 'grip', F: 'open' } }], [0.5, { face: 'amused' }], [0.85, { hands: { N: 'grip', F: 'rest' } }], [1.1, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.42) {
        const i = Math.floor((T - 0.42) / 0.48);
        const u = T - 0.42 - i * 0.48;
        if (u < 0.35) fx.push({ k: 'tap', T: u });
      }
      if (rel && T < 1) fx.push({ k: 'ripple', T });
    },
  },
  // Hot Towel: "come here, dear", two fingers curling you in; then the shut fan levelled at you, and a flick: a hot
  // steaming towel, rolled, sent your way.
  towel: {
    hold: [
      [0, {}],
      [0.12, { shF: -30, elF: -30, tilt: -1 }],
      [0.25, { shF: -70, elF: -60, tilt: -2 }],
      ...alt(0.4, 7, 0.22, { hwF: -30, elF: -76 }, { hwF: 4, elF: -58 }),
      [1.85, { shF: 4, elF: -46, hwF: 0 }],
      [2.0, { shN: -80, elN: -10, _faN: 1.5, tilt: -2 }],
      [2.4, { shN: -82, elN: -12 }, 'h'],
    ],
    holdBeats: [[0, { face: 'amused', hands: { N: 'grip', F: 'open' } }], [0.3, { hands: { N: 'grip', F: 'beckon' } }], [1.85, { face: 'cold', hands: { N: 'point', F: 'rest' } }]],
    wind: { shN: -100, elN: -30, _faN: 1.2, x: -0.006, head: 2 },
    release: [
      [0, { shN: -100, elN: -30, _faN: 1.2, x: -0.006, head: 2 }],
      [0.05, { shN: -84, elN: 0, _faN: 1.62, hwN: 10, x: 0.016, tilt: -6, _bira: 0.3 }],
      [0.3, { shN: -80, elN: -10, hwN: 0 }, 'h'],
      [0.6, { ...REST, _faN: 0.12, tilt: 0, x: 0, head: 0, _bira: 0 }],
      [1.0, {}],
    ],
    relBeats: [[0, { face: 'command', hands: { N: 'point', F: 'rest' } }], [0.4, { face: 'amused' }], [0.55, { hands: { N: 'grip', F: 'rest' } }], [0.9, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.4 && T < 2) fx.push({ k: 'heart', T: T - 0.4 });
      if (rel && T < 0.8) fx.push({ k: 'towel', T });
    },
  },
  // Rent's Due: drawn up to her full height, the fan open behind her head like a halo, her far hand held out palm up
  // ("Rent?"), then turned slowly palm down; a gold light about her; SNAP, the fan shut and pointed: paid in full.
  rent: {
    hold: [
      [0, {}],
      [0.4, { lift: 0.04, tilt: -4, head: -8, chest: -3, tailB: -0.2, tailC: -0.5, shN: -150, elN: -40, _fan: 1, _faN: -0.1, _pbN: 1, shF: -80, elF: -20, hwF: 30 }],
      [1.0, { hwF: 40 }, 'h'],
      [1.6, { hwF: -30 }],
      ...alt(1.8, 6, 0.2, { lift: 0.043, _bira: 0.1 }, { lift: 0.037, _bira: -0.1 }),
    ],
    loop: [1.8, 3.0],
    holdBeats: [[0, { face: 'idle', hands: { N: 'grip', F: 'open' } }], [0.4, { face: 'command' }], [1.55, { face: 'cold' }]],
    wind: { lift: 0.05, head: -10, chest: -4, shF: -100, elF: -10, hwF: -40, shN: -156, elN: -36 },
    release: [
      [0, { lift: 0.05, head: -10, chest: -4, shF: -100, elF: -10, hwF: -40, shN: -156, elN: -36, _fan: 1, _faN: -0.1 }],
      [0.06, { shN: -90, elN: 0, _fan: 0, _faN: 1.57, shF: -20, elF: -60, hwF: 0, lift: 0.01, tilt: -10, x: 0.02, head: -4, _bira: 0.6, _fin: 0.4 }],
      [0.3, { _bira: -0.2 }, 'h'],
      [0.7, { ...REST, _faN: 0.12, tilt: 0, x: 0, lift: 0, head: 0, chest: 0, tailB: 0, tailC: 0, _bira: 0, _fin: 0 }],
      [1.1, {}],
    ],
    relBeats: [[0, { face: 'command', hands: { N: 'point', F: 'rest' } }], [0.45, { face: 'amused' }], [0.65, { hands: { N: 'grip', F: 'rest' } }], [1, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.4) fx.push({ k: 'aura', T: T - 0.4 });
      if (rel && T < 1.1) fx.push({ k: 'goldBurst', T });
    },
  },
  // Coiled Embrace: her arms spread wide as wings, the sleeves hanging like banners, the fan open, the tail stretched
  // out both ways, furious; then she wraps her arms round herself and the coils close in.
  embrace: {
    hold: [
      [0, {}],
      [0.4, { shN: -100, elN: 10, shF: 100, elF: -10, hwN: -10, hwF: 10, tilt: -3, head: -6, chest: -4, lift: 0.02, tailW: 0.4, tailB: -0.3, tailC: -0.7, _tam: 0.3, _fan: 1, _pbN: 0, _faN: PI }],
      ...alt(0.7, 9, 0.25, { lift: 0.024, shN: -104, shF: 104, _tam: 0.36, _bow: 0.1 }, { lift: 0.018, shN: -96, shF: 96, _tam: 0.24, _bow: -0.1 }),
    ],
    loop: [0.7, 2.7],
    holdBeats: [[0, { face: 'cold', hands: { N: 'grip', F: 'open' } }], [0.4, { face: 'fury' }]],
    wind: { shN: -110, shF: 110, elN: 16, elF: -16, head: -10, chest: -6, lift: 0.03, _tam: 0.4 },
    release: [
      [0, { shN: -110, shF: 110, elN: 16, elF: -16, head: -10, chest: -6, lift: 0.03, _tam: 0.4, tailW: 0.4, tailB: -0.3, tailC: -0.7, _fan: 1, _pbN: 0, _faN: PI }],
      [0.08, { shN: -40, elN: -110, shF: -60, elF: -100, hwN: 10, hwF: 10, tilt: 4, chest: 4, head: 4, lift: 0, tailW: -0.3, tailB: 0.5, tailC: 1.2, _tam: -0.6, _fan: 0, _bow: 0.4 }],
      [0.4, { _tam: 0.1, _bow: -0.1 }, 'h'],
      [0.8, { ...REST, _pbN: 1, _faN: 0.12, tilt: 0, chest: 0, head: 0, tailW: 0, tailB: 0, tailC: 0, _tam: 0, _bow: 0 }],
      [1.2, {}],
    ],
    relBeats: [[0, { face: 'laugh', hands: { N: 'grip', F: 'rest' } }], [0.45, { face: 'smile' }], [1.1, { face: null }]],
    fx: (T, fx, rel) => {
      if (!rel && T > 0.4) fx.push({ k: 'aura', T: T - 0.4, wine: true });
      if (rel && T < 0.9) fx.push({ k: 'hug', T });
    },
  },
};
// (her fight's steps that share a pose: the rotation's ids)
CASTS.tea = CASTS.entrance;

// ---------- her close swipes ----------
// Times from the strike (0); negative: the wind-up.
const ATTACKS = {
  // A rap of her shut fan: raised high, and down on your head, crisp; a tut.
  fanRap: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.3, { shN: -168, elN: -22, _faN: 0, tilt: 4, head: 3, chest: 2 }],
      [-0.1, { shN: -176, elN: -12, tilt: 6, head: 4 }, 'h'],
      [0.04, { shN: -72, elN: -22, _faN: 2.0, hwN: 10, tilt: -10, x: 0.02, head: -4, _bira: 0.4 }],
      [0.12, { shN: -60, elN: -14, tilt: -8, _bira: -0.15 }],
      [0.36, { shN: -64, elN: -18, hwN: 0 }, 'h'],
      [0.7, { ...REST, _faN: 0.12, tilt: 0, x: 0, head: 0, chest: 0, _bira: 0 }],
      [1.0, {}],
    ],
    beats: [[-0.5, { face: 'cold', hands: { N: 'grip', F: 'rest' } }], [0.02, { face: 'command' }], [0.36, { face: 'amused' }], [0.9, { face: null }]],
    fx: (T, fx) => {
      if (T > 0.04 && T < 0.5) fx.push({ k: 'rap', T: T - 0.04 });
    },
  },
  // A flick of her tail: she fans herself, eyes closed, head turned away, and the tail comes round and flicks you.
  tailFlick: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      [-0.4, { ...AT_FACE, _fan: 1, head: 6, neckR: -8 }],
      [-0.3, { tailB: 0.6, tailC: 1.4, turnC: -0.3, tilt: 4 }],
      [-0.08, { tailB: 0.8, tailC: 1.7 }, 'h'],
      [0.05, { tailB: -0.8, tailC: -1.6, tailW: 0.5, turnC: 0.3, tilt: -6, x: 0.02, _bow: 0.4 }],
      [0.2, { tailB: -0.4, tailC: -0.8, tailW: 0.2, _bow: -0.2 }],
      ...alt(0.3, 3, 0.18, { hwN: 12 }, { hwN: -8 }),
      [0.7, { tailB: 0, tailC: 0.2, tailW: 0, turnC: 0, tilt: 0, x: 0, _bow: 0, hwN: 0 }],
      [0.95, { ...REST, _fan: 0, _faN: 0.12, head: 0, neckR: 0 }],
      [1.2, {}],
    ],
    beats: [[-0.55, { face: 'amused', hands: { N: 'grip', F: 'rest' } }], [-0.35, { face: 'lid2' }], [0.1, { face: 'smile' }], [1.1, { face: null }]],
    fx: (T, fx) => {
      if (T > 0.04 && T < 0.45) fx.push({ k: 'flick', T: T - 0.04 });
    },
  },
};

// ---------- her phase turns ----------
// Two thirds down ("Residents ONLY!"): the fan snapped shut and slapped into her palm, her eyes open now, angry. A
// third left ("This is OUR bathhouse!"): drawn up and rearing, arms flung wide, the fan open, fins flared, a long hiss.
const TURNS = [
  null,
  {
    dur: 2,
    keys: [
      [0, {}],
      [0.2, { shN: -40, elN: -100, _fan: 0, _faN: 0.6, shF: -50, elF: -80, hwF: 20 }],
      [0.32, { shN: -50, elN: -82, hwN: 16, _bira: 0.5, chest: 2 }],
      [0.5, { head: -6, chest: -3, lift: 0.02, _bira: -0.2, _fin: 0.4 }],
      [1.6, { head: -5, chest: -2, lift: 0.018, _bira: 0, _fin: 0.2 }, 'h'],
      [2.0, {}],
    ],
    beats: [[0, { face: 'cold', hands: { N: 'grip', F: 'open' } }], [0.3, { face: 'angry' }], [1.8, { face: null, hands: { N: 'grip', F: 'rest' } }]],
    fx: (T, fx) => {
      if (T > 0.32 && T < 0.8) fx.push({ k: 'clack', T: T - 0.32 });
      if (T > 0.4 && T < 1.8) fx.push({ k: 'vein', T: T - 0.4 });
    },
  },
  {
    dur: 2.2,
    keys: [
      [0, {}],
      [0.25, { lift: 0.05, tilt: -6, head: -10, chest: -5, tailB: -0.4, tailC: -1, shN: -110, elN: -30, shF: 110, elF: 30, _fin: 0.8, _bira: 0.8, _fan: 1, _pbN: 0, _faN: PI, _tng: 1 }],
      ...alt(0.4, 8, 0.12, { head: -11.5, _bira: 0.5, chest: -5.6 }, { head: -8.5, _bira: -0.5, chest: -4.4 }),
      [1.5, { head: -9, _bira: 0, _tng: 0.6 }],
      [1.9, { ...REST, _pbN: 1, _faN: 0.12, _fan: 0, lift: 0, tilt: 0, head: 0, chest: 0, tailB: 0, tailC: 0, _fin: 0, _tng: 0 }],
      [2.2, {}],
    ],
    beats: [[0, { face: 'shock', hands: { N: 'grip', F: 'open' } }], [0.22, { face: 'fury' }], [1.85, { face: null, hands: { N: 'grip', F: 'rest' } }]],
    fx: (T, fx) => {
      if (T > 0.25 && T < 1.7) fx.push({ k: 'hiss', T: T - 0.25 });
    },
  },
];

// ---------- her swoon ----------
// "Oh... how VULGAR": the back of her hand to her brow, a long theatrical sway, and down onto her coils; the fan slips
// from her fingers and lies open on the floor before her.
const FALL = [
  [0, {}],
  [0.07, { shF: -60, elF: -118, hwF: -20, head: 10, tilt: 4, chest: 3, neckR: 6, shN: -30, elN: -60 }],
  [0.19, { tilt: 26, waist: 8, head: 16, neckR: -4, lift: -0.04, x: -0.04, shN: 40, elN: -20, shF: -70, elF: -110, tailB: 0.3, tailC: 1 }],
  [0.33, { tilt: 70, waist: 12, head: 14, lift: -0.1, x: -0.12, shN: 60, elN: -10, shF: -40, elF: -100, tailW: 1.1, tailC: 1.4 }],
  [0.5, { tilt: 72, head: 15, lift: -0.1, x: -0.12, tailW: 1.1, tailC: 1.38 }],
];

// (keys written with quick runs among them, put in time order once)
for (const d of [...Object.values(PIECES), ...Object.values(ATTACKS), ...TURNS.filter(Boolean)]) d.keys.sort((p, q) => p[0] - q[0]);
for (const d of Object.values(CASTS)) {
  d.hold.sort((p, q) => p[0] - q[0]);
  d.release.sort((p, q) => p[0] - q[0]);
}

// ---------- her glide ----------
// (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot", then, the Staff's held stock
// still, "make it fluid": no step swings, the motion a snake's.) A madame never wriggles: her tail's bends all but
// gone (index.js), she flows along like she's on a track, the long slow bends there are swaying her hips the least of
// all of them, her shoulders and head perfectly still, her sleeves swaying. The fan fans slowly at her collar, her far
// hand on her obi. Her weight is a train's: setting off her tail draws out after her before it follows; pulling up
// her body stops and her tail flows on and gathers in behind her, her sleeves and fan swinging on and settling.
// Hunting you: leaning in, the fan snapped shut and pointed ahead, eyes cold.
// (her bend's length on the floor in game px: index.js's GLIDE.len 200, times K/3)
const BEND = (200 * 0.6875) / 3;
function walkLayer(out, a, m, w) {
  const S = (a.mo.lamA ??= {});
  const g = glideState(S, a, m, w, { bend: BEND, pace: 28, lean: [16, 0.72], twist: [16, 0.6], hunt: [26, 0.66] });
  const { ph, lean, lag, tw, twC, h, hO, c } = g;
  const now = a.now ?? 0;
  const s0 = Math.sin(ph);
  const s1 = Math.sin(ph - 1);
  out.turnP += 0.08 * s0 * w;
  out.pelvis += 1.4 * s0 * w;
  out.waist += -1.2 * s1 * w;
  // (her head still: it gives back all of it)
  out.head += (-1.4 * s0 + 1.2 * s1) * w;
  out._tam += 0.1 * Math.sin(ph - 1.8) * w;
  out._bow += 0.1 * Math.sin(ph - 1.4) * w;
  out.tailC += 0.1 * Math.sin(ph - 2.4) * w;
  // her weight, always (so a stop settles after the glide has gone): the smallest lean, and her train: her tail drawn
  // out behind her setting off, flowing on and gathering in pulling up, her sleeves and bow swinging after it
  out.tilt += 1.2 * lean + 1.4 * lag;
  out.head += -1 * lean - 1.2 * lag;
  out.tailB += -0.14 * lag;
  out.tailC += -0.4 * lag;
  out.tailW += 0.1 * lag;
  out._tam += -0.3 * lag;
  out._bow += -0.3 * lag;
  out.shF += -3 * lag;
  // (turning round: slow and grand, her hips then her chest, her train sweeping round)
  out.turnP += 0.26 * tw;
  // (her painter shows no turnC/turnP: what you see is her waist pivoting through it and her head leading)
  out.waist += 2 * tw;
  out.head += -1.6 * twC;
  out.turnC += -0.18 * twC;
  out.tailC += 0.3 * tw;
  // going about: tall, chin up, the fan open and fanning slowly at her collar; hunting you: leaning in, the fan shut
  // and pointed ahead (a + tilt leans her forward: measured on the Staff, the same rig)
  out.tilt += -2 * c + 4 * hO;
  out.chest += 2 * c;
  out.head += -3 * c + 1 * hO;
  out.shN += (-10 - out.shN) * c + (-84 - out.shN) * h;
  out.elN += (-136 - out.elN) * c + (-6 - out.elN) * h;
  out.hwN += Math.sin(now * 2.2) * 10 * c - 6 * lag * c;
  out._fan += (1 - out._fan) * c;
  out._faN += (-0.2 + Math.sin(now * 2.2 - 0.5) * 0.22 - out._faN) * c + (1.52 - out._faN) * h;
  out.shF += Math.sin(now * 0.9) * 1.2 * w;
  return w > 0.01 ? g.hunting : 0;
}

// ---------- the act each frame ----------
export function ophidiaAct(arg) {
  const { out, a } = arg;
  Object.assign(out, PAINTER);
  act(arg);
  // (the painter's channels, out of the pose and into what she shows)
  const fan = (a.ophFan ??= { on: 'N' });
  fan.open ??= clamp(out._fan, 0, 1);
  fan.ang ??= out._faN;
  fan.abs ??= clamp(out._pbN, 0, 1);
  a.ophBow = out._bow;
  a.ophBira = out._bira;
  a.ophFin = out._fin;
  a.ophTam = out._tam;
  if (out._tng > 0.02) a.ophTongue = Math.max(a.ophTongue ?? 0, out._tng);
  for (const k of Object.keys(PAINTER)) delete out[k];
}
function act({ out, m, a, t }) {
  const S = (a.mo.ophA ??= {});
  const now = a.now ?? t;
  a.ophFace = null;
  a.ophHands = { N: 'grip', F: 'rest' };
  a.ophFan = { on: 'N' };
  a.ophTongue = 0;
  a.ophFx = [];
  if (a.mo.rig) a.mo.rig.lamSnap = false;
  for (const k of ['tailA', 'tailB', 'tailC', 'tailW', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift', 'hwN', 'hwF']) out[k] ??= 0;
  if (m?.sheetFace) a.ophFace = m.sheetFace;

  // her rest: tall and composed, the shut fan at her chest, her far hand on her obi; breathing slow and deep
  const br = Math.sin(t * 1.3);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: REST.shN + br * 1.2, elN: REST.elN - br, hwN: 0, shF: REST.shF - br * 0.8, elF: REST.elF + br * 0.6, hwF: 0 });
  if (m?.sheetPose) {
    layer(out, a, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) a.ophHands = m.sheetHands;
    if (m.sheetFan || m.sheetPail) a.ophFan = { ...(m.sheetFan ?? m.sheetPail) };
    return;
  }
  const calm = a.calm ?? 1;
  // (her slow looking about is a standing thing: gliding, her upper body rides the glide instead)
  const sway = calm * (1 - (a.walkW ?? 0));
  out.lift += Math.sin(t * 1.3) * 0.003 * sway + 0.004 * calm;
  out.tilt += Math.sin(t * 0.45 + u) * 1.1 * sway - 1 * calm;
  out.head += Math.sin(t * 0.38 + u) * 1.8 * sway - 2.5 * calm;
  out.neckR += Math.sin(t * 0.3 + u * 2) * 5 * sway;
  out.chest += br * 1.4 + 1 * calm;
  out.tailC += Math.sin(t * 0.7 + u) * 0.16 * calm;
  out.tailB += Math.sin(t * 0.7 + u - 0.8) * 0.06 * calm;
  out._bira += Math.sin(t * 1.1 + u) * 0.05;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW);
  if (walkW > 0.5) {
    a.ophFace = hunt ? 'cold' : 'lid2';
    if (hunt) a.ophHands = { N: 'point', F: 'rest' };
  }

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, FALL, [], D, 1);
    a.ophFace = D < 0.2 ? 'sigh' : 'beaten';
    a.ophHands = { N: D < 0.12 ? 'grip' : 'open', F: 'laugh' };
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    if (D >= 0.12) a.ophFan = { on: 'floor', x: 44, open: 1, ang: PI / 2 + 0.3, abs: 1, k: sm((D - 0.12) / 0.2), from: 'N' };
    if (D > 0.12) a.ophFx.push({ k: 'drop', T: D - 0.12 });
    return;
  }

  // her phase (by her health): a turn plays as she crosses a mark, unless she's mid-cast (then as it ends)
  const frac = m?.def?.hp ? m.hp / m.def.hp : 1;
  const phase = frac <= 0.33 ? 2 : frac <= 0.66 ? 1 : 0;
  if (S.phase == null) S.phase = phase;
  if (phase > S.phase && !m?.cast) {
    S.phase = phase;
    S.turnAt = now;
  }
  const hurtAgo = a.hurtAgo ?? 9;

  // a cast on her cast bar (m.cast, m.castPose; world/ophidia.js), wound up in its last half second, and its release
  // as it lands (m.attackAt)
  const cast = m?.cast;
  const cp = m?.castPose && CASTS[m.castPose] ? m.castPose : null;
  if (cp) S.lastCast = cp;
  const since = now - (m?.attackAt ?? -9);
  const C = cast && cp ? CASTS[cp] : null;
  const relC = !cast && S.lastCast && since >= 0 && since < 2 ? CASTS[S.lastCast] : null;
  if (!cast && since >= 2) S.lastCast = null;
  if (C || relC) {
    const fade = fadePiece(out, a, S, now);
    if (C) {
      let T = now - cast.t0;
      if (C.loop && T > C.loop[1]) T = C.loop[0] + ((T - C.loop[0]) % (C.loop[1] - C.loop[0]));
      layer(out, a, C.hold, C.holdBeats ?? [], T, 1);
      const w = m.windup > 0 ? sm(1 - m.windup / 0.5) : 0;
      if (w > 0) for (const [k, v] of Object.entries(C.wind)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
      C.fx?.(now - cast.t0, a.ophFx, false);
    } else {
      layer(out, a, relC.release, relC.relBeats ?? [], since, 1);
      relC.fx?.(since, a.ophFx, true);
    }
    fade?.();
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    S.inAtk = false;
    hurtBlip(out, a, S, hurtAgo);
    return;
  }

  // a phase turn
  const turnU = S.turnAt != null ? now - S.turnAt : -1;
  if (turnU >= 0 && turnU < (TURNS[S.phase]?.dur ?? 0)) {
    const Tn = TURNS[S.phase];
    const fade = fadePiece(out, a, S, now);
    layer(out, a, Tn.keys, Tn.beats, turnU, 1);
    fade?.();
    Tn.fx?.(turnU, a.ophFx);
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    return;
  }

  // a close swipe: winding up, or from its release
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
    const fade = fadePiece(out, a, S, now);
    layer(out, a, A.keys, A.beats, T, 1);
    fade?.();
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    A.fx?.(T, a.ophFx);
    hurtBlip(out, a, S, hurtAgo);
    return;
  }
  S.inAtk = false;

  // in a fight, between casts: the fan half open at her chin, fanning slow; amused, then cold, then angry by her phase
  const fighting = (m?.engaged || (m?.aggroUntil ?? 0) > now || m?.rot?.intro) && walkW < 0.5;
  if (fighting && !m?.sheetPiece) {
    const fade = fadePiece(out, a, S, now);
    const k = sm(clamp((now - (S.fightAt ??= now)) / 0.4, 0, 1));
    const f = { shN: -2, elN: -150, hwN: Math.sin(t * 2.2) * 10, _fan: 0.55, _faN: -0.2 + Math.sin(t * 2.2) * 0.18, _pbN: 1, head: -3, tilt: -2 };
    for (const [kk, v] of Object.entries(f)) out[kk] += (v - out[kk]) * k;
    a.ophFace = ['amused', 'cold', 'angry'][S.phase ?? 0];
    a.ophHands = { N: 'grip', F: 'rest' };
    fade?.();
    hurtBlip(out, a, S, hurtAgo);
    return;
  }
  S.fightAt = null;

  // an idle piece, when she's lounging about with time for one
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
      S.going = true;
    }
  }
  if (S.piece) {
    const P = PIECES[S.piece];
    const T = now - S.at;
    if (!free && S.going) {
      S.going = false;
      S.stopAt = now;
    }
    // (faded by the clock, not per drawing: the same moment always draws the same)
    const w0 = S.going ? 1 : Math.max(0, 1 - (now - S.stopAt) / 0.3);
    if (T >= P.dur || w0 <= 0) endPiece(S, now);
    else {
      const w = sm(w0);
      layer(out, a, P.keys, P.beats, T, w);
      if (w > 0.5) P.fx?.(T, a.ophFx);
    }
  } else if (free) {
    // (between pieces: a slow taste of the air now and then)
    a.ophTongue = Math.max(0, Math.sin((clamp(((now + u * 1.7) % 8.1) - 7.5, 0, 0.5) / 0.5) * PI)) * 0.55;
  }
  hurtBlip(out, a, S, hurtAgo);
}

// Struck: she doesn't flinch (a boss's armour), only a flicker across her face, her beads and fins jolted.
function hurtBlip(out, a, S, hurtAgo) {
  if (hurtAgo >= 0.35) return;
  if (S.blipLast == null || hurtAgo < S.blipLast) S.blipN = (S.blipN ?? 0) + 1;
  S.blipLast = hurtAgo;
  const k = Math.exp(-hurtAgo * 9);
  out.head += 3 * k;
  out.chest += 1.5 * k;
  a.ophBira = (a.ophBira ?? 0) + 0.4 * k;
  a.ophFin = (a.ophFin ?? 0) + 0.3 * k;
  out._bira += 0.4 * k;
  out._fin += 0.3 * k;
  if (hurtAgo < 0.2) a.ophFace = S.blipN % 3 === 2 ? 'shock' : 'hurt';
}

// An idle piece cut short by a hit, a cast or a swipe: still laid under it, fading out over a quarter second (the new
// track starts from wherever she is; laid first, so the new track's beats set her face and hands after it).
function fadePiece(out, a, S, now) {
  if (!S.piece) return null;
  const P = PIECES[S.piece];
  if (S.going) {
    S.going = false;
    S.stopAt = now;
  }
  const w0 = Math.max(0, 1 - (now - S.stopAt) / 0.25);
  if (w0 <= 0) {
    endPiece(S, now);
    return null;
  }
  layer(out, a, P.keys, P.beats, now - S.at, sm(w0));
  return null;
}
function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 1.2 + hash(now) * 1.8;
  S.piece = null;
}

// One track laid over her pose at weight w (her painter's '_' channels too), its beats read out to the painter.
function layer(out, a, keys, beats, T, w) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face !== undefined && b.face !== null) a.ophFace = b.face;
    if (b.hands) a.ophHands = b.hands;
  }
}

// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.ophFx). Grand and soft: curls of
// steam, gold glints off her fan and pins, wine and gold, rounded strokes and puffs, never sharp.
export function ophidiaFx(ctx, a, m, args) {
  if (!m) return;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.ophFx ?? []) FX[f.k]?.(ctx, f, { a, ...args });
  ctx.restore();
}
const WINE = '#a8244a';
const WINE_D = '#6a1430';
const GOLDS = ['#fff6d0', '#ffe08a', '#e8b84a', '#a87424'];
const STEAMS = ['#ffffff', '#f6f0f4', '#e0d4dc'];
// (a soft four-point gleam: rounded, its points curved in)
function gleam(ctx, x, y, r, al, col = '#fffbe8') {
  if (al <= 0.01 || r <= 0.05) return;
  ctx.globalAlpha = al;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.fill();
  ctx.globalAlpha = 1;
}
// (a soft round puff of steam: a blob outlined in its own shade, a light in it)
function steam(ctx, x, y, r, al) {
  if (al <= 0.01 || r <= 0.1) return;
  ctx.globalAlpha = al;
  ctx.strokeStyle = STEAMS[2];
  ctx.lineWidth = Math.max(0.4, r * 0.2);
  ctx.fillStyle = STEAMS[1];
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.86, 0, 0, TAU);
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = STEAMS[0];
  ctx.beginPath();
  ctx.ellipse(x - r * 0.24, y - r * 0.24, r * 0.5, r * 0.4, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}
// (a curl of air or steam: a soft spiral tail, drawn on by u)
function curl(ctx, x, y, r, dir, u, al, col = '#ffffff', w = 0.9) {
  if (al <= 0.01) return;
  ctx.globalAlpha = al;
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  const n = 14;
  const m = Math.max(2, Math.round(n * clamp(u, 0, 1)));
  for (let i = 0; i <= m; i++) {
    const q = i / n;
    const ang = q * TAU * 1.1;
    const rr = r * (1 - q * 0.7);
    const px = x + dir * (q * r * 2.4 + Math.cos(ang) * rr * 0.4);
    const py = y - Math.sin(ang) * rr * 0.5;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}
// (a stroke drawn as points, on by u)
function strokeOn(ctx, pts, u) {
  const n = pts.length - 1;
  const v = clamp(u, 0, 1) * n;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (let i = 1; i <= Math.ceil(v); i++) {
    const k = Math.min(1, v - (i - 1));
    ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k);
  }
  ctx.stroke();
}
// (a little rounded heart, wine with a light)
function heart(ctx, x, y, s, al) {
  if (al <= 0.01) return;
  ctx.globalAlpha = al;
  const p = new Path2D();
  p.moveTo(x, y + s * 0.9);
  p.bezierCurveTo(x - s * 1.3, y, x - s * 0.9, y - s * 1, x, y - s * 0.4);
  p.bezierCurveTo(x + s * 0.9, y - s * 1, x + s * 1.3, y, x, y + s * 0.9);
  ctx.fillStyle = '#e0506a';
  ctx.strokeStyle = WINE_D;
  ctx.lineWidth = s * 0.22;
  ctx.stroke(p);
  ctx.fill(p);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.4, y - s * 0.3, s * 0.22, s * 0.14, -0.5, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}
const FX = {
  // the fan flicked open: a fan-shaped burst of soft gold arcs off its edge, a gleam
  snap(ctx, f, { fanTip, fanAt, S3 }) {
    if (!fanTip) return;
    const u = clamp(f.T / 0.4, 0, 1);
    const e = 1 - (1 - u) ** 3;
    ctx.strokeStyle = GOLDS[1];
    ctx.lineWidth = 1.1 * S3 * 3;
    const [cx, cy] = fanAt;
    const r0 = Math.hypot(fanTip[0] - cx, fanTip[1] - cy);
    const base = Math.atan2(fanTip[1] - cy, fanTip[0] - cx);
    ctx.globalAlpha = 1 - u;
    for (const d of [-0.7, 0, 0.7]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r0 + 6 * S3 * 3 * e, base + d - 0.18, base + d + 0.18);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    gleam(ctx, fanTip[0], fanTip[1], (1.2 + 4 * Math.sin(u * PI)) * S3 * 3, 1 - u);
  },
  // her fan's breeze: soft curls drifting off it and away behind her
  breeze(ctx, f, { fanTip, S3 }) {
    if (!fanTip) return;
    const k = S3 * 3;
    for (let i = 0; i < 3; i++) {
      const u = ((f.T + i * 0.55) % 1.6) / 1.6;
      curl(ctx, fanTip[0] - u * 18 * k, fanTip[1] + (i - 1) * 4 * k - u * 6 * k, 3 * k, -1, u * 1.6, 0.55 * Math.sin(u * PI), '#ffffff', 0.7 * k);
    }
  },
  // her sigh: a soft round puff off her lips, drifting up and fading
  sighPuff(ctx, f, { mouth, S3 }) {
    const u = clamp(f.T / 0.8, 0, 1);
    const k = S3 * 3;
    steam(ctx, mouth[0] + 5 * k * u, mouth[1] - 6 * k * u, (1.4 + 2.4 * u) * k, 0.8 * (1 - u));
  },
  // the fan shut: a crisp little gold curve where it closes, and a gleam
  clack(ctx, f, { fanAt, S3 }) {
    if (!fanAt) return;
    const u = clamp(f.T / 0.35, 0, 1);
    const k = S3 * 3;
    ctx.strokeStyle = GOLDS[2];
    ctx.lineWidth = 0.9 * k;
    ctx.globalAlpha = 1 - u;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(fanAt[0], fanAt[1] - 6 * k, (4 + 5 * u) * k, -PI / 2 + s * 0.5 - 0.3, -PI / 2 + s * 0.5 + 0.3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    gleam(ctx, fanAt[0], fanAt[1] - 6 * k, 2.4 * k * Math.sin(u * PI), 1 - u);
  },
  // "ho": a curly wine-red "ho" rising off her and drifting back, swaying
  hoho(ctx, f, { mouth, S3 }) {
    const u = clamp(f.T / 1.3, 0, 1);
    const k = S3 * 3;
    const e = 1 - (1 - u) ** 2;
    const x = mouth[0] + (4 + f.i * 3) * k - e * 6 * k + Math.sin(u * 7 + f.i) * 1.4 * k;
    const y = mouth[1] - 8 * k - e * 22 * k;
    const s = (0.9 + 0.3 * Math.sin(u * PI)) * k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.2 + Math.sin(u * 5 + f.i) * 0.15);
    ctx.globalAlpha = Math.min(1, u * 6) * (1 - sm((u - 0.6) / 0.4));
    for (const [col, w] of [[WINE_D, 1.6], ['#e0506a', 0.8]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w * s;
      // h: a tall loop down, an arch; o: a round loop with a curl
      ctx.beginPath();
      ctx.moveTo(-3 * s, -4 * s);
      ctx.quadraticCurveTo(-2 * s, -6.4 * s, -3.4 * s, -5.6 * s);
      ctx.quadraticCurveTo(-4.4 * s, -2 * s, -4 * s, 2 * s);
      ctx.moveTo(-3.9 * s, 0);
      ctx.quadraticCurveTo(-2.4 * s, -2.4 * s, -1.2 * s, -0.6 * s);
      ctx.quadraticCurveTo(-1 * s, 1.4 * s, -0.4 * s, 2 * s);
      ctx.moveTo(3.2 * s, -0.4 * s);
      ctx.bezierCurveTo(3 * s, -2.4 * s, 0.4 * s, -2 * s, 0.6 * s, 0.4 * s);
      ctx.bezierCurveTo(0.8 * s, 2.6 * s, 3.4 * s, 2 * s, 3.2 * s, -0.4 * s);
      ctx.quadraticCurveTo(3.6 * s, -1.6 * s, 4.6 * s, -1.4 * s);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  },
  // her pins jingling: two small gleams at the bead strand, a tiny gold note-curve
  jingle(ctx, f, { bira, S3 }) {
    const u = clamp(f.T / 0.5, 0, 1);
    const k = S3 * 3;
    gleam(ctx, bira[0] + 3 * k, bira[1] - 2 * k - u * 3 * k, 2 * k * Math.sin(u * PI), 1 - u);
    gleam(ctx, bira[0] - 2 * k, bira[1] + 4 * k - u * 2 * k, 1.4 * k * Math.sin(u * PI), 0.9 * (1 - u));
  },
  // pleased with herself: a twinkle off her comb and pins, one after another
  twinkle(ctx, f, { head, S3 }) {
    const k = S3 * 3;
    for (const [dx, dy, t0] of [[-6, -36, 0], [10, -40, 0.15], [24, -30, 0.3]]) {
      const u = clamp((f.T - t0) / 0.4, 0, 1);
      gleam(ctx, head[0] + dx * k, head[1] + dy * k, 2.6 * k * Math.sin(u * PI), 1);
    }
  },
  // a little heart off her beckoning fingers, drifting toward you and up, swaying
  heart(ctx, f, { handF, S3 }) {
    const k = S3 * 3;
    for (const t0 of [0, 0.7]) {
      const u = clamp((f.T - t0) / 1.1, 0, 1);
      if (u <= 0 || u >= 1) continue;
      heart(ctx, handF[0] + 6 * k + u * 14 * k + Math.sin(u * 6) * 1.6 * k, handF[1] - 4 * k - u * 10 * k, (1.2 + Math.sin(u * PI) * 0.8) * k, Math.min(1, u * 5) * (1 - sm((u - 0.6) / 0.4)));
    }
  },
  // rising to her height: two soft rings off her coils
  rise(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 0.6, 0, 1);
    for (const s of [-1, 1]) curl(ctx, s * 14 * k - 4 * k, -4 * k, 4 * k * (0.6 + u), s, u, 0.7 * (1 - u), '#ffffff', 0.9 * k);
  },
  // steam gathering on her fan behind her: puffs drawn in to it, swelling
  steamGather(ctx, f, { fanTip, S3 }) {
    if (!fanTip) return;
    const k = S3 * 3;
    for (let i = 0; i < 5; i++) {
      const u = ((f.T * 1.2 + i * 0.2) % 1);
      const ang = i * 1.3;
      const r = (16 - u * 14) * k;
      steam(ctx, fanTip[0] + Math.cos(ang) * r, fanTip[1] + Math.sin(ang) * r * 0.7, (1 + u * 1.8) * k, 0.75 * Math.sin(u * PI));
    }
    steam(ctx, fanTip[0], fanTip[1], (2.4 + Math.min(1, f.T) * 2.4 + Math.sin(f.T * 9) * 0.3) * k, 0.8);
  },
  // the Steam Fan landing: a rolling bank of steam swept forward off the fan, curls along its top
  gust(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 1.1, 0, 1);
    const e = 1 - (1 - u) ** 2;
    const fade = 1 - sm((u - 0.45) / 0.55);
    // one swept crescent of steam, like the fan's own arc thrown forward: a soft leading edge bowed out, a thin
    // trailing edge, wisps running along it, its top rolling over in a curl
    const X = (20 + e * 86) * k, back = (10 + e * 40) * k, top = -76 * k, bot = -6 * k;
    const bow = (14 + e * 10) * k;
    const sh = new Path2D();
    sh.moveTo(back, top + 6 * k);
    sh.bezierCurveTo(X + bow * 0.4, top - 4 * k, X + bow, (top + bot) / 2 - 8 * k, X, bot);
    sh.bezierCurveTo(X - 12 * k, bot + 2 * k, back + 6 * k, bot - 10 * k, back - 6 * k, bot - 16 * k);
    sh.bezierCurveTo(X - 8 * k, (top + bot) / 2 + 6 * k, X - 18 * k, top + 14 * k, back, top + 6 * k);
    sh.closePath();
    const g = ctx.createLinearGradient(back, 0, X + bow, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(236,246,250,0.7)');
    g.addColorStop(1, 'rgba(255,255,255,0.92)');
    ctx.globalAlpha = fade;
    ctx.fillStyle = g;
    ctx.fill(sh);
    ctx.strokeStyle = 'rgba(150,196,214,0.95)';
    ctx.lineWidth = 0.9 * k;
    for (const [o, w] of [[0, 1], [-7, 0.7], [-14, 0.45]]) {
      ctx.globalAlpha = fade * w;
      ctx.beginPath();
      ctx.moveTo(back + (o + 8) * k * 0.6, top + 10 * k);
      ctx.bezierCurveTo(X + bow * 0.6 + o * k, (top * 2 + bot) / 3, X + bow * 0.7 + o * k, (top + bot * 2) / 3, X + o * k * 0.6, bot - 2 * k);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    curl(ctx, back + 4 * k, top + 4 * k, 5 * k, 1, 0.3 + u * 1.2, 0.8 * fade, '#ffffff', 1 * k);
    steam(ctx, X - 2 * k, bot - 3 * k, (2.4 + e * 3) * k, 0.6 * fade);
  },
  // coils gathering: small soft dust puffs rolling at her tail
  coilDust(ctx, f, { tip, S3 }) {
    const k = S3 * 3;
    for (let i = 0; i < 3; i++) {
      const u = ((f.T + i * 0.33) % 1);
      steam(ctx, tip[0] * (0.4 + i * 0.25) + u * 6 * k, -2 * k - u * 4 * k, (1.4 + u * 2) * k, 0.5 * Math.sin(u * PI));
    }
  },
  // the Coil Throw: a jade sweep round her low on the floor, a trail of gold flecks behind it
  coilSweep(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 0.7, 0, 1);
    const e = 1 - (1 - u) ** 3;
    const R = 90 * k;
    const a0 = PI - e * PI * 1.1;
    ctx.globalAlpha = 0.85 * (1 - sm((u - 0.5) / 0.5));
    for (const [col, w] of [['#2a7050', 6], ['#a6e4bc', 3]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w * k;
      ctx.beginPath();
      ctx.ellipse(0, -10 * k, R, R * 0.22, 0, a0, Math.min(PI, a0 + 1.4));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const a = a0 + 0.2 + i * 0.22;
      gleam(ctx, Math.cos(a) * R, -10 * k + Math.sin(a) * R * 0.22, 1.6 * k * (1 - u), 1 - u, GOLDS[1]);
    }
  },
  // bubbles rising round her coils as the springs answer her
  bubbles(ctx, f, { S3 }) {
    const k = S3 * 3;
    for (let i = 0; i < 6; i++) {
      const u = ((f.T * 0.9 + i * 0.17) % 1);
      const x = (-30 + i * 14 + Math.sin(u * 6 + i) * 3) * k;
      const r = (1 + (i % 3) * 0.6) * k;
      ctx.globalAlpha = 0.85 * Math.sin(u * PI);
      ctx.strokeStyle = '#8ad4e8';
      ctx.lineWidth = 0.6 * k;
      ctx.fillStyle = 'rgba(220,246,255,0.6)';
      ctx.beginPath();
      ctx.arc(x, -u * 30 * k, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      gleam(ctx, x - r * 0.3, -u * 30 * k - r * 0.3, r * 0.5, 0.9 * Math.sin(u * PI));
    }
  },
  // Geyser Call landing: a spout of steam and gold sparkles up from the open fan
  spout(ctx, f, { fanTip, S3 }) {
    if (!fanTip) return;
    const k = S3 * 3;
    const u = clamp(f.T / 0.9, 0, 1);
    for (let i = 0; i < 5; i++) {
      const q = ((u * 1.4 + i * 0.2) % 1);
      steam(ctx, fanTip[0] + Math.sin(i * 2 + q * 4) * 3 * k, fanTip[1] - q * 26 * k, (1.6 + q * 2) * k, 0.8 * (1 - q) * (1 - u * 0.5));
    }
    for (let i = 0; i < 4; i++) gleam(ctx, fanTip[0] + (i - 1.5) * 6 * k, fanTip[1] - (8 + u * 20 + i * 3) * k, 2 * k * Math.sin(u * PI), 1 - u, GOLDS[1]);
  },
  // the shut fan tapped into her palm: a soft round tap mark
  tap(ctx, f, { handF, S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 0.35, 0, 1);
    ctx.globalAlpha = 0.9 * (1 - u);
    ctx.strokeStyle = GOLDS[2];
    ctx.lineWidth = 0.9 * k;
    ctx.beginPath();
    ctx.arc(handF[0], handF[1] - 2 * k, (2 + 5 * u) * k, PI * 1.1, PI * 1.9);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // Overflow landing: rings of water running out along the floor from her, a splash curl
  ripple(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 1, 0, 1);
    for (let i = 0; i < 3; i++) {
      const q = clamp(u * 1.3 - i * 0.15, 0, 1);
      if (q <= 0) continue;
      ctx.globalAlpha = 0.8 * (1 - q);
      ctx.strokeStyle = i % 2 ? '#bfeaf6' : '#7cc6d6';
      ctx.lineWidth = 1.6 * k * (1 - q * 0.5);
      ctx.beginPath();
      ctx.ellipse(30 * k, -1 * k, (10 + q * 70) * k, (2 + q * 6) * k, 0, PI, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const s of [-1, 1]) curl(ctx, 30 * k + s * 30 * k * u, -4 * k, 4 * k, s, u * 1.5, 0.8 * (1 - u), '#e6f8ff', 1 * k);
  },
  // Hot Towel: a rolled hot towel flicked off the fan's tip, steaming, tumbling toward you
  towel(ctx, f, { fanTip, S3 }) {
    if (!fanTip) return;
    const k = S3 * 3;
    const u = clamp(f.T / 0.8, 0, 1);
    const x = fanTip[0] + u * 60 * k;
    const y = fanTip[1] - Math.sin(u * PI) * 10 * k + u * 8 * k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(u * TAU * 1.5);
    ctx.globalAlpha = 1 - sm((u - 0.8) / 0.2);
    ctx.fillStyle = '#fffaf4';
    ctx.strokeStyle = '#c8b4bc';
    ctx.lineWidth = 0.7 * k;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.4 * k, 2.4 * k, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2.2 * k, 0, 1.4 * k, 0, TAU * 0.85);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 2; i++) curl(ctx, x - (2 + i * 3) * k, y - 3 * k, 2 * k, -1, u * 2, 0.7 * (1 - u), '#ffffff', 0.7 * k);
  },
  // a gold (or wine) light about her as she draws herself up
  aura(ctx, f, { S3 }) {
    const k = S3 * 3;
    const col = f.wine ? '224,80,106' : '255,214,120';
    const pulse = 0.5 + 0.5 * Math.sin(f.T * 5);
    const g = ctx.createRadialGradient(0, -120 * k, 10 * k, 0, -120 * k, 90 * k);
    g.addColorStop(0, `rgba(${col},${0.22 + 0.1 * pulse})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -120 * k, 90 * k, 110 * k, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const u = ((f.T * 0.6 + i * 0.25) % 1);
      gleam(ctx, Math.sin(i * 2.4) * 40 * k, (-60 - u * 120) * k, 1.8 * k * Math.sin(u * PI), 0.9, f.wine ? '#ffd0dc' : GOLDS[0]);
    }
  },
  // Rent's Due landing: round gold rings out from her and a burst of little gold clouds
  goldBurst(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 1.1, 0, 1);
    const e = 1 - (1 - u) ** 3;
    for (let i = 0; i < 2; i++) {
      const q = clamp(e - i * 0.2, 0, 1);
      ctx.globalAlpha = 0.85 * (1 - q);
      ctx.strokeStyle = i ? GOLDS[1] : GOLDS[2];
      ctx.lineWidth = (3 - i) * k;
      ctx.beginPath();
      ctx.ellipse(0, -130 * k, (20 + q * 120) * k, (20 + q * 100) * k, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const r = (24 + e * 70) * k;
      steam(ctx, Math.cos(a) * r, -130 * k + Math.sin(a) * r * 0.8, 2.6 * k * (1 - u * 0.5), 0.85 * (1 - u));
      gleam(ctx, Math.cos(a) * r, -130 * k + Math.sin(a) * r * 0.8, 1.6 * k, 1 - u, GOLDS[1]);
    }
  },
  // Coiled Embrace landing: two soft wine arcs closing in on her from both sides
  hug(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 0.9, 0, 1);
    const e = 1 - (1 - u) ** 3;
    ctx.globalAlpha = 0.8 * (1 - sm((u - 0.5) / 0.5));
    for (const s of [-1, 1]) {
      for (const [col, w] of [[WINE_D, 4], ['#e0506a', 2]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w * k;
        ctx.beginPath();
        ctx.ellipse(0, -100 * k, (130 - e * 90) * k, 80 * k, 0, s > 0 ? -0.6 : PI - 0.6, s > 0 ? 0.6 : PI + 0.6);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },
  // the shut fan's rap: a soft round pop of five rounded strokes and a gleam where it lands
  rap(ctx, f, { fanTip, S3 }) {
    if (!fanTip) return;
    const k = S3 * 3;
    const u = clamp(f.T / 0.45, 0, 1);
    const e = 1 - (1 - u) ** 3;
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = GOLDS[2];
    ctx.lineWidth = 1.2 * k;
    for (let i = 0; i < 5; i++) {
      const a = -PI / 2 + (i - 2) * 0.55;
      const r0 = (3 + e * 4) * k;
      ctx.beginPath();
      ctx.moveTo(fanTip[0] + Math.cos(a) * r0, fanTip[1] + Math.sin(a) * r0);
      ctx.quadraticCurveTo(fanTip[0] + Math.cos(a + 0.12) * (r0 + 2 * k), fanTip[1] + Math.sin(a + 0.12) * (r0 + 2 * k), fanTip[0] + Math.cos(a) * (r0 + 3.5 * k), fanTip[1] + Math.sin(a) * (r0 + 3.5 * k));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    gleam(ctx, fanTip[0], fanTip[1], 3 * k * Math.sin(u * PI), 1 - u);
  },
  // the tail's flick: a soft jade swish at its tip
  flick(ctx, f, { tip: tipNow, a, S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 0.4, 0, 1);
    // (left where the flick lands, not riding the whipping tip: a fresh flick, its T starting over, takes a new spot)
    const S = (a.mo.ophA ??= {});
    if (!S.flickAt || f.T < (S.flickT ?? 0)) S.flickAt = [...tipNow];
    S.flickT = f.T;
    const tip = S.flickAt;
    ctx.globalAlpha = 0.8 * (1 - u);
    ctx.strokeStyle = '#a6e4bc';
    ctx.lineWidth = 2 * k * (1 - u * 0.5);
    ctx.beginPath();
    ctx.arc(tip[0] + 10 * k, tip[1] - 6 * k, (8 + u * 8) * k, -PI * 0.9, -PI * 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    gleam(ctx, tip[0] + 18 * k, tip[1] - 12 * k, 2 * k * Math.sin(u * PI), 1 - u);
  },
  // her temper rising: a little wine scribble-curl by her temple, pulsing
  vein(ctx, f, { head, S3 }) {
    const k = S3 * 3;
    const u = clamp(f.T / 1.4, 0, 1);
    const p = 1 + 0.15 * Math.sin(f.T * 18);
    ctx.globalAlpha = Math.min(1, u * 8) * (1 - sm((u - 0.8) / 0.2));
    ctx.strokeStyle = WINE;
    ctx.lineWidth = 1 * k;
    const x = head[0] + 20 * k;
    const y = head[1] - 18 * k;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const q = i / 20;
      const a = q * TAU * 2;
      const px = x + (Math.cos(a) * 2.4 * (1 - q * 0.4) + q * 3) * k * p;
      const py = y + Math.sin(a) * 2 * (1 - q * 0.4) * k * p;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // her hiss: wine-tinted steam curling out off her lips in long soft waves
  hiss(ctx, f, { mouth, S3 }) {
    const k = S3 * 3;
    for (let i = 0; i < 4; i++) {
      const u = ((f.T * 1.2 + i * 0.25) % 1);
      steam(ctx, mouth[0] + (6 + u * 26) * k, mouth[1] + Math.sin(u * 6 + i) * 3 * k, (1.2 + u * 2.6) * k, 0.7 * Math.sin(u * PI));
    }
    ctx.strokeStyle = 'rgba(224,80,106,0.6)';
    for (let i = 0; i < 2; i++) {
      const u = ((f.T + i * 0.5) % 1);
      ctx.lineWidth = 1 * k;
      ctx.globalAlpha = 0.7 * (1 - u);
      ctx.beginPath();
      ctx.arc(mouth[0], mouth[1], (6 + u * 24) * k, -0.5, 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // swooning, the fan slipping from her fingers: a little gleam as it lands open on the floor
  drop(ctx, f, { S3 }) {
    const k = S3 * 3;
    const u = clamp((f.T - 0.3) / 0.4, 0, 1);
    if (u <= 0) return;
    gleam(ctx, 44 * k, -4 * k, 2.6 * k * Math.sin(u * PI), 1);
  },
};
// (so a sheet can show the fan by its own piece)
export const fanOf = (open) => fanPiece(Math.round(clamp(open, 0, 1) * FAN_STEPS));
export { drawPiece };
