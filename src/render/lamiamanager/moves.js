// The Lamia Manager's moves and acts (2026-12-08). Everything she does is her own, made for the floor manager: crisp,
// upright, never without her clipboard, her pencil behind her ear, her pocket watch and her ring of keys (the player:
// "dont reuse, needs to be unique and fits the character", "heavily animated, many frames"). Her idle pieces (checking
// her watch, tail tip tapping, then holding it to her ear and shaking it; ticking her checklist, a think with the
// pencil on her lip, tearing off the done page and flinging it over her shoulder; arms crossed, tail tapping, looking
// up and down the floor, a sigh and a tsk of her tongue; neatening her bob and collar and buffing her name bar; counting
// her keys, one missing?!, a frantic recount), her brisk walk, her three attacks (Clipboard Smack, both hands, overhead;
// Memo, scribbled, pencil in her teeth, torn off and flicked at you; Back to Work!, a deep breath and a shout that rings
// out across the floor), her two flinches and her swoon. None of the base's shared moves play (the rig is `solo`).
//
// Each is a track of key poses (lamiakit/anim.js), with overshoots and settles written in, on top of the rig's springs,
// and beats that change her face, hands, clipboard and pencil. They tell the painter what she holds and shows
// (a.lamFace, a.lamHands, a.lamPail: her clipboard, a.lamProp: what's in her near hand, a.lamPencilOut: her pencil off
// her ear, a.lamTicks: ticks on her checklist, a.lamLock: her bob swung, a.lamFin: her fin-ears flared, a.lamBow: her
// keys jingled) and her effects what to draw (a.lamFx).
//
// Channels: arms in degrees (sh 0 hangs down, -90 forward, +90 back, 180 up; the forearm's own direction is sh + el),
// tilt, waist, chest and head in degrees (positive leans back), x and lift in body heights, tailA/B/C bends down her
// tail (radians), tailW the base's curl; '_' channels are the painter's: _paN what's in her near hand, its angle
// (radians in her space, 0 up, + forward, pi down), _pbN how far it's held at that angle rather than turning with her
// hand, _pang her clipboard's angle, _lock her bob swung, _fin her fins flared, _bow her keys jingled, _tng her tongue.
import { clamp, drawPiece } from '../bossart/kit.js';
import { TAU, sm, hash, track, beatAt, curve } from '../lamiakit/anim.js';
import { glideState } from '../lamiakit/glide.js';
import { pencilPiece, memoPiece, sheetPiece, BOW_KNOT } from './art.js';

export const MOVES = {};
export const POOL = ['clipboardSmack', 'memo', 'backToWork'];
// (out in the field she gets no wind-up from the game (the blow lands as it starts): her own wind-up is played quickly
// over the first FIELD_W seconds instead, so it always reads)
const FIELD_W = 0.3;
const PAINTER = { _paN: 2.6, _pbN: 1, _pang: -0.08, _lock: 0, _fin: 0, _bow: 0, _tng: 0 };
const PEN_DOWN = 3.5;

// (a run of quick alternating keys: `n` beats from t, `dt` apart, a and b in turn)
const alt = (t, n, dt, a, b) => Array.from({ length: n }, (_, i) => [t + i * dt, i % 2 ? b : a]);

// ---------- idle pieces ----------
const PIECES = {
  // Watch: her near hand draws the pocket watch out of her obi and up before her eyes; a long look, her tail tip
  // tapping, a tsk; she holds it to her ear (is it even going?), gives it a shake, a sigh, snaps it shut, tucks it away.
  watch: {
    dur: 6,
    keys: [
      [0, {}],
      [0.3, { shN: 12, elN: -74, hwN: 14, head: -6, chest: -2, tilt: -1 }],
      [0.5, { shN: 14, elN: -80, hwN: 20, head: -7 }, 'h'],
      [0.8, { shN: -36, elN: -104, hwN: -12, _paN: 0.3, head: -4, chest: 2, tilt: 1 }],
      [0.95, { shN: -42, elN: -98, hwN: -4, _paN: 0.18 }],
      [1.1, { shN: -40, elN: -100, _paN: 0.24, head: -8, neckR: -3 }, 'h'],
      ...alt(1.3, 8, 0.2, { tailC: 0.55, tailB: 0.08 }, { tailC: -0.05, tailB: 0 }),
      [1.92, { head: -9, neckR: -6, chest: 1 }],
      [2.4, { head: -6, neckR: 4, chest: 2.4, shrugN: 3, shrugF: 3 }],
      [2.9, { shN: -122, elN: -72, hwN: 0, _paN: -0.2, head: 2, neckR: 12, tilt: 2, shrugN: 0, shrugF: 0, tailC: 0.2, tailB: 0 }],
      [3.1, { shN: -126, elN: -68, neckR: 14 }, 'h'],
      ...alt(3.4, 6, 0.09, { hwN: 22, _paN: 0.4, head: 1 }, { hwN: -18, _paN: -0.5, head: 3 }),
      [4.0, { shN: -40, elN: -100, hwN: 0, _paN: 0.24, head: -6, neckR: 0, chest: -4, shrugN: -3, shrugF: -3 }],
      [4.3, { hwN: 18, _paN: 0.6, chest: -2 }],
      [4.6, { shN: 14, elN: -80, hwN: 20, head: -5, shrugN: 0, shrugF: 0 }],
      [4.8, { shN: 10, elN: -70, chest: 0 }, 'h'],
      [5.2, { shN: -4, elN: -12, hwN: 0, _paN: 2.6, head: 2, tilt: 0 }],
      [5.5, { head: -1 }],
      [6, {}],
    ],
    beats: [
      [0, { face: 'idle', hands: { N: 'pinch', F: 'grip' } }],
      [0.5, { prop: { N: 'watch' }, hands: { N: 'open', F: 'grip' } }],
      [1.0, { face: 'read' }],
      [1.9, { face: 'tsk' }],
      [2.4, { face: 'glare' }],
      [2.9, { face: 'count' }],
      [3.4, { face: 'angry' }],
      [4.0, { face: 'sigh' }],
      [4.3, { face: 'tsk' }],
      [4.75, { prop: {}, hands: { N: 'pinch', F: 'grip' } }],
      [5.0, { face: 'idle', hands: { N: 'rest', F: 'grip' } }],
      [5.6, { face: null }],
    ],
    fx: (T, fx) => {
      if (T > 0.95 && T < 1.4) fx.push({ k: 'glint', T: T - 0.95 });
      for (let i = 0; i < 8; i++) if (T > 1.3 + i * 0.4 && T < 1.3 + i * 0.4 + 0.3 && i < 4) fx.push({ k: 'tap', T: T - 1.3 - i * 0.4, id: i });
      if (T > 2.95 && T < 3.4) fx.push({ k: 'ticktock', T: T - 2.95 });
      if (T > 1.9 && T < 2.5) fx.push({ k: 'vein', T: T - 1.9 });
      if (T > 4.3 && T < 4.6) fx.push({ k: 'snap', T: T - 4.3 });
    },
  },
  // Checklist: the clipboard up, the pencil off her ear; a scribble, tick! a think, its end on her lip, tick! a pleased
  // nod; she tears the done page off and flings it over her shoulder, two quick ticks on the fresh one, pencil back.
  tick: {
    dur: 7.2,
    keys: [
      [0, {}],
      [0.3, { shF: -26, elF: -84, _pang: -0.25, head: -8, chest: -1 }],
      [0.55, { shN: -142, elN: -58, hwN: 4, _paN: -0.3, neckR: 6, head: -4 }],
      [0.75, { shN: -146, elN: -54, neckR: 8 }, 'h'],
      [1.0, { shN: -20, elN: -110, hwN: 24, _paN: PEN_DOWN, neckR: 0, head: -10 }],
      ...alt(1.15, 6, 0.08, { hwN: 34, elN: -106 }, { hwN: 16, elN: -114 }),
      [1.68, { shN: -16, elN: -104, hwN: 38, _paN: PEN_DOWN + 0.2 }],
      [1.78, { shN: -24, elN: -116, hwN: 14, _paN: PEN_DOWN - 0.3, head: -6 }],
      [2.1, { shN: -92, elN: -70, hwN: -6, _paN: 0.6, head: 6, neckR: -6, chest: 2 }],
      [2.3, { shN: -94, elN: -68, head: 7 }, 'h'],
      ...alt(2.45, 4, 0.12, { hwN: -14 }, { hwN: 2 }),
      [3.0, { shN: -20, elN: -110, hwN: 24, _paN: PEN_DOWN, head: -10, neckR: 0, chest: 0 }],
      ...alt(3.1, 4, 0.08, { hwN: 34, elN: -106 }, { hwN: 16, elN: -114 }),
      [3.42, { shN: -16, elN: -104, hwN: 38, _paN: PEN_DOWN + 0.2 }],
      [3.55, { shN: -24, elN: -116, hwN: 14, head: -4 }],
      [3.75, { head: 4, chest: 2 }],
      [3.9, { head: -6, chest: -1 }],
      [4.05, { head: 1, chest: 1 }],
      [4.3, { shN: -34, elN: -118, hwN: 0, _paN: 1.6, head: -6 }],
      [4.4, { shN: -36, elN: -120 }, 'h'],
      [4.62, { shN: -165, elN: -10, hwN: -20, _paN: -0.6, tilt: 4, chest: 4, head: 8, neckR: -8, x: -0.004, tailC: 0.4 }],
      [4.8, { shN: -150, elN: -24, hwN: 0, tilt: 2, head: 4 }],
      [5.0, { shN: -20, elN: -110, hwN: 24, _paN: PEN_DOWN, tilt: 0, chest: 0, head: -10, neckR: 0, x: 0, tailC: 0 }],
      ...alt(5.12, 4, 0.08, { hwN: 34, elN: -106 }, { hwN: 16, elN: -114 }),
      [5.44, { hwN: 38, _paN: PEN_DOWN + 0.2 }],
      [5.56, { hwN: 14, _paN: PEN_DOWN - 0.1 }],
      [5.68, { hwN: 38, _paN: PEN_DOWN + 0.2 }],
      [5.95, { shN: -142, elN: -58, hwN: 4, _paN: -0.3, neckR: 6, head: -2 }],
      [6.15, { shN: -146, elN: -54, neckR: 8 }, 'h'],
      [6.55, { shN: -4, elN: -12, hwN: 0, _paN: 2.6, shF: -12, elF: -46, _pang: -0.08, neckR: 0, head: 3 }],
      [6.85, { head: -1 }],
      [7.2, {}],
    ],
    beats: [
      [0, { face: 'read', ticks: 2 }],
      [0.5, { hands: { N: 'pinch', F: 'grip' } }],
      [0.75, { pen: true, prop: { N: 'pencil' } }],
      [1.0, { face: 'write' }],
      [1.7, { ticks: 3 }],
      [2.1, { face: 'count' }],
      [3.0, { face: 'write' }],
      [3.45, { ticks: 4 }],
      [3.7, { face: 'pleased' }],
      [4.25, { face: 'smirk' }],
      [4.5, { ticks: 0 }],
      [5.0, { face: 'write' }],
      [5.45, { ticks: 1 }],
      [5.7, { ticks: 2 }],
      [5.9, { face: 'idle' }],
      [6.15, { pen: false, prop: {} }],
      [6.5, { hands: { N: 'rest', F: 'grip' } }],
      [6.9, { face: null }],
    ],
    fx: (T, fx) => {
      for (const t0 of [1.7, 3.45, 5.45, 5.7]) if (T > t0 && T < t0 + 0.6) fx.push({ k: 'tickmark', T: T - t0, id: t0 });
      if (T > 4.5 && T < 5.7) fx.push({ k: 'toss', T: T - 4.5 });
    },
  },
  // Impatient: the clipboard hugged to her chest, arms crossed, chin up; her tail tip taps the floor; a look up the
  // floor, a look down it, a long sigh, a flick of her tongue, tsk.
  tap: {
    dur: 6.4,
    keys: [
      [0, {}],
      [0.4, { shF: -20, elF: -80, _pang: 0.05, shN: 0, elN: -95, hwN: 10, tilt: 2, head: 6, chest: 3 }],
      [0.55, { tilt: 3, head: 7, chest: 3.6 }, 'h'],
      ...alt(0.7, 14, 0.25, { tailC: 0.6, tailB: 0.1 }, { tailC: -0.08, tailB: 0 }),
      [1.1, { neckR: -14, head: 5 }],
      [1.5, { neckR: -15 }, 'h'],
      [2.0, { neckR: 13, head: 6 }],
      [2.4, { neckR: 14 }, 'h'],
      [2.8, { neckR: 0, head: 7 }],
      [3.3, { chest: -4, head: 2, shrugN: -4, shrugF: -4, lift: -0.006 }],
      [3.72, { chest: 2, head: 6, shrugN: 1, shrugF: 1, lift: 0 }],
      [4.1, { head: 9, neckR: -6, _tng: 0 }],
      [4.25, { _tng: 0.8 }],
      [4.4, { _tng: 0 }],
      [4.55, { _tng: 0.8 }],
      [4.7, { _tng: 0, neckR: 0, shrugN: 0, shrugF: 0 }],
      [5.2, { shF: -12, elF: -46, _pang: -0.08, shN: -4, elN: -12, hwN: 0, tilt: 0, chest: 0, head: 2, tailC: 0, tailB: 0 }],
      [5.6, { head: -1 }],
      [6.4, {}],
    ],
    beats: [
      [0, { face: 'idle' }],
      [0.6, { face: 'tsk' }],
      [1.1, { face: 'glare' }],
      [2.8, { face: 'tsk' }],
      [3.3, { face: 'sigh' }],
      [4.1, { face: 'tsk' }],
      [5.0, { face: 'idle' }],
      [5.6, { face: null }],
    ],
    fx: (T, fx) => {
      for (let i = 0; i < 7; i++) {
        const t0 = 0.7 + i * 0.5;
        if (T > t0 && T < t0 + 0.32) fx.push({ k: 'tap', T: T - t0, id: i });
      }
      if (T > 3.3 && T < 4.2) fx.push({ k: 'huff', T: T - 3.3 });
      if (T > 4.15 && T < 4.8) fx.push({ k: 'vein', T: T - 4.15 });
    },
  },
  // Neatening up: three pats to her bob, a smooth down its side, a tug at her collar, chin up; she glances at her name
  // bar, buffs it with her cuff till it gleams, and a pleased little wink.
  neat: {
    dur: 6.4,
    keys: [
      [0, {}],
      [0.4, { shN: -150, elN: -52, hwN: 10, head: 4, neckR: -6 }],
      [0.6, { shN: -154, elN: -48, _lock: 0.34, head: 5 }],
      [0.72, { shN: -148, elN: -54, _lock: -0.1 }],
      [0.84, { shN: -154, elN: -48, _lock: 0.3, head: 6 }],
      [0.96, { shN: -148, elN: -54, _lock: -0.08 }],
      [1.08, { shN: -154, elN: -48, _lock: 0.28 }],
      [1.35, { shN: -128, elN: -42, hwN: 20, _lock: 0, neckR: -2 }],
      [1.6, { shN: -64, elN: -108, hwN: 0, head: 8, neckR: 0, chest: 2 }],
      [1.72, { shN: -60, elN: -106, chest: 5, head: 11, lift: 0.004 }],
      [1.85, { shN: -63, elN: -108, chest: 3, head: 9, lift: 0 }],
      [2.25, { shN: -34, elN: -98, head: -14, chest: -1, neckR: 4 }],
      [2.4, { shN: -32, elN: -96 }, 'h'],
      ...alt(2.55, 8, 0.1, { shN: -38, hwN: 16 }, { shN: -26, hwN: -12 }),
      [3.4, { shN: -32, elN: -96, hwN: 0, head: -10 }],
      [3.7, { shN: -4, elN: -12, head: 7, chest: 3, neckR: -4, tilt: 1 }],
      [3.85, { head: 5 }],
      [4.4, { head: 4, neckR: -3 }, 'h'],
      [5.0, { head: 2, chest: 0, neckR: 0, tilt: 0 }],
      [6.4, {}],
    ],
    beats: [
      [0, { face: 'idle', hands: { N: 'open', F: 'grip' } }],
      [1.5, { hands: { N: 'pinch', F: 'grip' } }],
      [1.7, { face: 'smirk' }],
      [2.2, { face: 'read', hands: { N: 'rest', F: 'grip' } }],
      [3.6, { face: 'pleased' }],
      [4.3, { face: 'wink' }],
      [4.7, { face: 'smirk' }],
      [5.6, { face: null }],
    ],
    fx: (T, fx) => {
      if (T > 3.2 && T < 4.2) fx.push({ k: 'shine', T: T - 3.2 });
      if (T > 4.3 && T < 4.9) fx.push({ k: 'twinkle', T: T - 4.3 });
    },
  },
  // Keys: her fingertip counts down her key ring, each one set swinging; a pause... one missing?! a jolt, a look round,
  // a sweat drop; a frantic recount, all there after all; a sigh and a pat.
  keys: {
    dur: 6,
    keys: [
      [0, {}],
      [0.4, { shN: 8, elN: -44, hwN: 10, head: -12, chest: -2, tilt: -2, neckR: 3 }],
      ...[0, 1, 2, 3].flatMap((i) => {
        const t = 0.65 + i * 0.36;
        return [
          [t, { hwN: 24, elN: -40, _bow: 0.55, head: -13 }],
          [t + 0.14, { hwN: 8, elN: -46, _bow: 0, head: -11 }],
        ];
      }),
      [2.3, { head: -12 }, 'h'],
      [2.45, { head: 4, chest: 4, tilt: 3, lift: 0.012, shrugN: 6, shrugF: 6, _fin: 0.6, tailC: 0.8, shN: -10, elN: -30 }],
      [2.6, { neckR: -14, head: 2, lift: 0, _fin: 0.2 }],
      [2.85, { neckR: 13 }],
      [3.05, { neckR: 0, shN: 8, elN: -44, head: -12, shrugN: 0, shrugF: 0, chest: 0, tilt: -2, tailC: 0 }],
      ...[0, 1, 2, 3].flatMap((i) => {
        const t = 3.15 + i * 0.16;
        return [
          [t, { hwN: 26, _bow: 0.7 }],
          [t + 0.08, { hwN: 6, _bow: -0.2 }],
        ];
      }),
      [3.9, { hwN: 10, _bow: 0, head: -8 }],
      [4.2, { chest: -5, head: 1, shrugN: -4, shrugF: -4, lift: -0.008, tilt: 0 }],
      [4.6, { chest: 1, head: 4, shrugN: 0, shrugF: 0, lift: 0, hwN: 28, _bow: 0.35 }],
      [4.75, { hwN: 8, _bow: 0 }],
      [5.1, { shN: -4, elN: -12, hwN: 0, head: 2, chest: 0, neckR: 0 }],
      [6, {}],
    ],
    beats: [
      [0, { face: 'idle', hands: { N: 'point', F: 'grip' } }],
      [0.4, { face: 'count' }],
      [2.3, { face: 'read' }],
      [2.45, { face: 'shock' }],
      [3.05, { face: 'angry' }],
      [4.0, { face: 'sigh' }],
      [4.6, { face: 'pleased' }],
      [5.0, { hands: { N: 'rest', F: 'grip' } }],
      [5.4, { face: null }],
    ],
    fx: (T, fx) => {
      for (let i = 0; i < 4; i++) {
        const t0 = 0.65 + i * 0.36;
        if (T > t0 && T < t0 + 0.4) fx.push({ k: 'jingle', T: T - t0, id: i });
      }
      for (let i = 0; i < 4; i++) {
        const t0 = 3.15 + i * 0.16;
        if (T > t0 && T < t0 + 0.4) fx.push({ k: 'jingle', T: T - t0, id: i + 4 });
      }
      if (T > 2.45 && T < 3.9) fx.push({ k: 'sweatdrop', T: T - 2.45 });
    },
  },
};
const IDLE_ORDER = ['watch', 'tick', 'tap', 'neat', 'keys'];

// ---------- her attacks ----------
// Times from the strike (0); negative: the wind-up. `antic` is how long the wind-up is when there is one.
const ATTACKS = {
  // Clipboard Smack: both hands on the board, up over her head and back, held; WHAP! down at you, flat; a little
  // bounce off; she checks the board for damage, and tucks it back under her arm.
  clipboardSmack: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      [-0.38, { shN: -146, elN: -24, shF: -144, elF: -26, _pang: -0.4, tilt: 6, waist: 3, chest: 5, head: 5, x: -0.008, tailC: 0.4 }],
      [-0.14, { shN: -174, elN: -10, shF: -172, elF: -12, _pang: -0.95, tilt: 10, waist: 4, chest: 7, head: 7, x: -0.02, tailB: 0.15, tailC: 0.7, _fin: 0.3 }, 'h'],
      [0.04, { shN: -82, elN: 0, shF: -78, elF: 2, _pang: 1.5, tilt: -14, waist: -6, chest: -6, head: -6, x: 0.035, lift: 0.006, tailB: -0.15, tailC: -0.25, _lock: 0.4, _fin: 0.5 }],
      [0.12, { shN: -64, elN: 6, shF: -62, elF: 6, _pang: 1.72, tilt: -12, x: 0.038, _lock: -0.2 }],
      [0.22, { shN: -74, elN: 0, shF: -72, elF: 0, _pang: 1.45, head: -3, lift: 0.002, _lock: 0.1, _fin: 0 }],
      [0.36, { shN: -70, elN: 2, shF: -68, elF: 2, _pang: 1.52, tilt: -10, head: -4, _lock: 0 }, 'h'],
      [0.6, { shN: -100, elN: -44, shF: -98, elF: -44, _pang: 0.25, tilt: -2, head: -8, x: 0.02, chest: -1, tailB: 0, tailC: 0.1 }],
      [0.78, { shN: -98, elN: -40, shF: -96, elF: -42, _pang: 0.15, head: -9 }, 'h'],
      [1.05, { shN: -4, elN: -12, shF: -12, elF: -46, _pang: -0.08, tilt: 1, x: 0.006, head: 2, chest: 1 }],
      [1.4, {}],
    ],
    beats: [
      [-0.55, { face: 'glare', hands: { N: 'grip', F: 'grip' } }],
      [-0.4, { face: 'angry', pail: { from: 'F', on: 'hands', level: 1 } }],
      [0.02, { face: 'shout' }],
      [0.36, { face: 'smirk' }],
      [0.6, { face: 'read' }],
      [0.82, { face: 'smirk', pail: { from: 'hands', on: 'F', level: 1 } }],
      [1.05, { hands: { N: 'rest', F: 'grip' } }],
      [1.2, { face: null }],
    ],
    pk: [[-0.55, 0], [-0.4, 0], [-0.26, 1], [0.8199, 1], [0.82, 0], [1.02, 1]],
    fx: (T, fx) => {
      if (T > 0.04 && T < 0.5) fx.push({ k: 'whap', T: T - 0.04 });
      if (T > -0.06 && T < 0.18) fx.push({ k: 'swoosh', T: T + 0.06 });
      if (T > 0.06 && T < 1.4) fx.push({ k: 'sheets', T: T - 0.06, id: 1, n: 2 });
    },
  },
  // Memo: the pencil off her ear, the board up, a furious scribble; the pencil clamped in her teeth, she rips the slip
  // off and flicks it at you, spinning; a smirk, the pencil out of her mouth and back behind her ear.
  memo: {
    antic: 0.75,
    keys: [
      [-0.75, {}],
      [-0.62, { shN: -142, elN: -58, hwN: 4, _paN: -0.3, shF: -26, elF: -84, _pang: -0.25, neckR: 6, head: -2 }],
      [-0.52, { shN: -146, elN: -54, neckR: 8 }, 'h'],
      [-0.44, { shN: -20, elN: -110, hwN: 24, _paN: PEN_DOWN, neckR: 0, head: -10 }],
      ...alt(-0.4, 6, 0.04, { hwN: 40, elN: -104 }, { hwN: 12, elN: -116 }),
      [-0.16, { shN: -100, elN: -62, hwN: 0, _paN: 1.57, head: -2 }],
      [-0.08, { shN: -30, elN: -118, hwN: 6, head: -8, tilt: 4, x: -0.008, tailC: 0.5 }, 'h'],
      [0.02, { shN: -112, elN: 22, hwN: 24, tilt: -12, waist: -5, chest: -4, head: 2, x: 0.03, turnC: -0.1, tailB: -0.15, tailC: -0.2 }],
      [0.12, { shN: -96, elN: 32, hwN: 30, tilt: -10, x: 0.032 }],
      [0.4, { shN: -88, elN: 26, hwN: 20, tilt: -6, head: 4, turnC: 0, tailB: 0, tailC: 0.1 }, 'h'],
      [0.62, { shN: -100, elN: -62, hwN: 0, _paN: 1.57, tilt: -2, x: 0.016 }],
      [0.72, { shN: -98, elN: -60 }, 'h'],
      [0.92, { shN: -142, elN: -58, hwN: 4, _paN: -0.3, neckR: 6 }],
      [1.05, { shN: -146, elN: -54, neckR: 8 }, 'h'],
      [1.35, { shN: -4, elN: -12, hwN: 0, _paN: 2.6, shF: -12, elF: -46, _pang: -0.08, neckR: 0, tilt: 0, x: 0, head: 2 }],
      [1.6, {}],
    ],
    beats: [
      [-0.75, { face: 'glare', hands: { N: 'pinch', F: 'grip' } }],
      [-0.52, { pen: true, prop: { N: 'pencil' } }],
      [-0.44, { face: 'write' }],
      [-0.14, { face: 'angry', prop: {}, bite: true }],
      [-0.08, { hands: { N: 'pinch', F: 'grip' } }],
      [0.0, { hands: { N: 'open', F: 'grip' } }],
      [0.4, { face: 'smirk' }],
      [0.7, { prop: { N: 'pencil' }, bite: false, hands: { N: 'pinch', F: 'grip' }, face: 'smirk' }],
      [1.05, { pen: false, prop: {} }],
      [1.3, { hands: { N: 'rest', F: 'grip' } }],
      [1.45, { face: null }],
    ],
    fx: (T, fx, S) => {
      if (S.bite) fx.push({ k: 'bite' });
      if (T > -0.02 && T < 0.9) fx.push({ k: 'memo', T: T + 0.02 });
      if (T > -0.04 && T < 0.3) fx.push({ k: 'rip', T: T + 0.04 });
    },
  },
  // Back to Work!: a deep breath in, leaning right back, her finger up; then thrust at you with a shout that rings out
  // in round waves and bold marks; held, quivering; a sharp double tap on her clipboard.
  backToWork: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      [-0.42, { shN: -160, elN: -14, hwN: 0, chest: 7, tilt: 5, head: 9, lift: 0.008, shrugN: 5, shrugF: 5, tailC: 0.4 }],
      [-0.14, { shN: -172, elN: -6, chest: 10, tilt: 9, waist: 3, head: 12, x: -0.016, lift: 0.012, shrugN: 7, shrugF: 7, tailB: 0.15, tailC: 0.7, _fin: 0.2 }, 'h'],
      [0.03, { shN: -96, elN: 2, hwN: 0, chest: -4, tilt: -12, waist: -5, head: -2, x: 0.03, lift: 0.004, shrugN: 0, shrugF: 0, tailB: -0.2, tailC: -0.3, _fin: 0.7, _lock: 0.35 }],
      [0.1, { shN: -92, elN: 0, x: 0.034, head: -1, _lock: -0.15 }],
      ...alt(0.16, 8, 0.06, { head: -3, chest: -4.6 }, { head: -1, chest: -3.4 }),
      [0.7, { head: -2, chest: -4, _fin: 0.4, _lock: 0 }, 'h'],
      [0.88, { shN: -52, elN: -62, hwN: 10, tilt: -2, head: -8, chest: 0, x: 0.01, _fin: 0, tailB: 0, tailC: 0.1 }],
      [0.96, { hwN: 26 }],
      [1.02, { hwN: 4 }],
      [1.08, { hwN: 26 }],
      [1.14, { hwN: 4 }],
      [1.4, { shN: -4, elN: -12, hwN: 0, tilt: 0, head: 2, x: 0 }],
      [1.7, {}],
    ],
    beats: [
      [-0.6, { face: 'glare', hands: { N: 'point', F: 'grip' } }],
      [-0.42, { face: 'count' }],
      [0.0, { face: 'shout' }],
      [0.72, { face: 'angry' }],
      [0.9, { face: 'tsk' }],
      [1.3, { hands: { N: 'rest', F: 'grip' } }],
      [1.5, { face: null }],
    ],
    fx: (T, fx) => {
      if (T > -0.42 && T < -0.06) fx.push({ k: 'inhale', T: T + 0.42 });
      if (T > 0.02 && T < 1.2) fx.push({ k: 'shout', T: T - 0.02 });
      for (const t0 of [0.96, 1.08]) if (T > t0 && T < t0 + 0.3) fx.push({ k: 'rap', T: T - t0 });
    },
  },
};

// ---------- her two flinches ----------
const HURTS = [
  // papers!: the board jolts out of her grip, loose sheets flying; she snatches it back and hugs it to her
  {
    keys: [
      [0, {}],
      [0.05, { tilt: 8, head: 10, chest: 4, lift: 0.024, x: -0.02, shF: -70, elF: -40, _pang: -0.9, shN: -60, elN: -40, tailB: 0.3, tailC: 0.9, _lock: 0.4, _fin: 0.6 }],
      [0.18, { tilt: 5, head: 6, lift: 0.014, _pang: 0.5, shN: -50, elN: -70, _lock: -0.2 }],
      [0.32, { tilt: -1, head: -4, lift: -0.004, shF: -20, elF: -80, _pang: 0.05, shN: 0, elN: -95, _lock: 0.1, _fin: 0.1, tailC: 0.3 }],
      [0.55, { tilt: 0, head: -2, lift: 0, _lock: 0, _fin: 0, tailB: 0, tailC: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'shock', hands: { N: 'open', F: 'grip' } }], [0.3, { face: 'angry', hands: { N: 'rest', F: 'grip' } }], [0.75, { face: 'glare' }]],
    fx: (T, fx) => {
      fx.push({ k: 'sheets', T, id: 7, n: 3 });
    },
  },
  // her bob knocked askew: head snapped round, hair flying; a scowl and two quick pats to put it right
  {
    keys: [
      [0, {}],
      [0.05, { head: 16, neckR: -14, tilt: -6, chest: -3, x: -0.025, lift: -0.02, shN: 20, elN: -20, tailB: 0.2, tailC: 1.0, _lock: 0.7, _fin: 0.5 }],
      [0.2, { head: 6, neckR: 10, _lock: -0.6, _fin: -0.2 }],
      [0.36, { shN: -150, elN: -52, hwN: 10, head: 4, neckR: -4, tilt: -2, x: -0.01, lift: 0, _lock: 0.3, _fin: 0 }],
      [0.48, { _lock: -0.2, head: 5 }],
      [0.6, { _lock: 0.15, head: 4 }],
      [0.76, { shN: -20, elN: -20, hwN: 0, _lock: 0, head: 2, neckR: 0, tailB: 0, tailC: 0.2 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', hands: { N: 'open', F: 'grip' } }], [0.34, { face: 'angry' }], [0.78, { face: 'glare', hands: { N: 'rest', F: 'grip' } }]],
    fx: (T, fx) => {
      if (T < 0.7) fx.push({ k: 'frazzle', T });
    },
  },
];

// ---------- her swoon ----------
// "I need to lie down": the back of her hand to her brow, a theatrical wobble, and over backward; the clipboard
// spinning off and landing in front of her, sheets fluttering down round it, her pencil flipping off her ear
const FALL = [
  [0, {}],
  [0.08, { shN: -150, elN: -84, hwN: -20, tilt: 4, head: 14, chest: 4, neckR: 8, shF: -40, elF: -40, lift: 0.01, tailC: 0.5 }],
  [0.2, { tilt: 28, waist: 6, head: 18, neckR: -6, x: -0.05, shN: -160, elN: -66, shF: 120, elF: -10, tailB: 0.4, tailC: 1.2 }],
  [0.34, { tilt: 76, waist: 10, head: 12, neckR: 0, x: -0.13, lift: -0.08, shN: -132, elN: -50, shF: 120, elF: -30, tailW: 1.2, tailC: 1.5 }],
  [0.5, { tilt: 74, head: 15, x: -0.13, lift: -0.08, shN: -136, elN: -48, tailW: 1.2, tailC: 1.45 }],
];

// (keys written with quick runs among them, put in time order once)
for (const d of [...Object.values(PIECES), ...Object.values(ATTACKS), ...HURTS]) d.keys.sort((p, q) => p[0] - q[0]);

// ---------- her brisk glide ----------
// (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot", then, the Staff's held stock
// still, "make it fluid": no step swings, the motion a snake's.) By the book: her tail's bends tight and even, every one
// the same as the last (index.js), clicking through her hips in a small, exact sway her waist cancels at once, so
// above it she's a ramrod: chest out, chin up, shoulders square, her clipboard steady at her side. Her weight is
// composed: setting off she sets her shoulders and goes, a small lean; pulling up she stops on the spot, the
// smallest tip and a crisp settle, her free hand closing a beat late. Hunting you: leaning in, her finger pointed
// ahead, eyes narrowed.
// (her bend's length on the floor in game px: index.js's GLIDE.len 78, times K/3)
const BEND = (78 * 0.6875) / 3;
function walkLayer(out, a, m, w) {
  const S = (a.mo.lamA ??= {});
  const g = glideState(S, a, m, w, { bend: BEND, pace: 34, lean: [70, 0.62], twist: [44, 0.55], hunt: [44, 0.7] });
  const { ph, lean, lag, tw, twC, h, hO, c } = g;
  const s0 = Math.sin(ph);
  const s1 = Math.sin(ph - 0.4);
  out.turnP += 0.1 * s0 * w;
  out.pelvis += 1.8 * s0 * w;
  out.waist += -1.6 * s1 * w;
  out.chest += -0.15 * s0 * w;
  // (her head dead level: it gives back all of it)
  out.head += (-1.8 * s0 + 1.6 * s1 + 0.15 * s0) * w;
  // (the clipboard steady, a hair's tick with each bend; her free hand's fingers keeping time)
  out.shF += 0.6 * Math.sin(ph - 0.9) * w;
  out.hwN += 2 * Math.sin(ph - 1.1) * w * c;
  out._lock += 0.05 * Math.sin(ph - 1.6) * w;
  out.tailC += 0.1 * Math.sin(ph - 2) * w;
  // her weight, always (so a stop settles after the glide has gone): a small composed lean, a crisp settle
  out.tilt += 1.6 * lean + 2.2 * lag;
  out.head += -1.2 * lean - 1.6 * lag;
  out.waist += 1 * lag;
  // (her pointing finger, hunting, is held dead on you: only her body sways)
  const free = 1 - h;
  out.shN += -6 * lag * free;
  out.elN += -6 * lag * free;
  out.hwN += -7 * lag * free;
  out.shF += -3 * lag;
  out.tailC += -0.2 * lag;
  // (turning round: on the spot, hips then chest, crisp)
  out.turnP += 0.3 * tw;
  // (her painter shows no turnC/turnP: what you see is her waist pivoting through it and her head leading)
  out.waist += 2 * tw;
  out.head += -1.4 * twC;
  out.turnC += -0.22 * twC;
  out.tilt += -1.2 * Math.abs(tw);
  // going about: upright, chest out, chin up; hunting you: leaning in, finger pointed ahead
  // (a + tilt leans her forward: measured on the Staff, the same rig)
  out.tilt += -1.5 * c + 5 * hO;
  out.chest += 3 * c;
  out.head += 4 * c + 1 * hO;
  out.shN += -86 * h;
  out.elN += 8 * h;
  return w > 0.01 ? g.hunting : 0;
}

// ---------- the act each frame ----------
export function managerAct(arg) {
  const { out, a } = arg;
  Object.assign(out, PAINTER);
  act(arg);
  // (the painter's channels, out of the pose and into what she shows)
  a.lamPropAng = { N: out._paN };
  a.lamPropAbs = { N: out._pbN };
  a.lamLock = out._lock;
  a.lamFin = out._fin;
  a.lamBow = out._bow;
  if (out._tng > 0.02) {
    a.lamTongue = Math.max(a.lamTongue ?? 0, out._tng);
    a.lamTongueDir = 0.1;
  }
  if (a.lamPail && a.lamPail.ang == null) a.lamPail.ang = out._pang;
  for (const k of Object.keys(PAINTER)) delete out[k];
}
function act({ out, m, a, t }) {
  const S = (a.mo.lamA ??= {});
  const now = a.now ?? t;
  a.lamFace = null;
  a.lamHands = { N: 'rest', F: 'grip' };
  a.lamPail = { on: 'F' };
  a.lamProp = {};
  a.lamPencilOut = false;
  a.lamTicks = 2;
  a.lamTongue = 0;
  a.lamTongueDir = 0.35;
  a.lamFx = [];
  S.bite = false;
  if (a.mo.rig) a.mo.rig.lamSnap = false;
  for (const k of ['tailA', 'tailB', 'tailC', 'tailW', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift']) out[k] ??= 0;
  if (m?.sheetFace) a.lamFace = m.sheetFace;

  // her rest: upright and composed, clipboard at her side, chin a touch up; breathing even, an eye on everything
  const br = Math.sin(t * 1.7);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -4 + br * 1.2, elN: -12 - br, hwN: 0, shF: -12 - br * 0.8, elF: -46 + br * 0.6, hwF: 0 });
  if (m?.sheetPose) {
    layer(out, a, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) a.lamHands = m.sheetHands;
    if (m.sheetPail) a.lamPail = m.sheetPail;
    if (m.sheetProp) a.lamProp = m.sheetProp;
    if (m.sheetProp?.N === 'pencil') a.lamPencilOut = true;
    return;
  }
  const calm = a.calm ?? 1;
  // (her looking about is a standing thing: gliding, her upper body rides the glide instead)
  const sway = calm * (1 - (a.walkW ?? 0));
  out.lift += Math.sin(t * 1.7) * 0.003 * sway + 0.002 * calm;
  out.tilt += Math.sin(t * 0.5 + u) * 1.2 * sway;
  out.head += Math.sin(t * 0.4 + u) * 2 * sway + 2.5 * calm;
  out.neckR += Math.sin(t * 0.33 + u * 2) * 7 * sway;
  out.chest += br * 1.2 + 1.5 * calm;
  out._pang += Math.sin(t * 0.6 + u - 1) * 0.03 * calm;
  out.tailC += Math.sin(t * 0.8 + u) * 0.14 * calm;
  out.tailB += Math.sin(t * 0.8 + u - 0.8) * 0.05 * calm;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW);
  if (walkW > 0.5) {
    a.lamFace = hunt ? 'glare' : 'idle';
    if (hunt) a.lamHands = { N: 'point', F: 'grip' };
  }

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, FALL, [], D, 1);
    a.lamFace = D < 0.18 ? 'sigh' : 'beaten';
    a.lamHands = { N: 'open', F: D < 0.08 ? 'grip' : 'open' };
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    const v = clamp((D - 0.08) / 0.28, 0, 1);
    a.lamPail = D < 0.08 ? { on: 'F', ang: -0.08 } : D < 0.36 ? { from: 'F', on: 'free', k: sm((D - 0.08) / 0.05), c: [6 + v * 30, -30 - Math.sin(v * Math.PI) * 22 + v * 27.2], ang: -0.08 + v * (TAU + Math.PI / 2 + 0.08), arc: 0 } : { on: 'floor', x: 36, ang: Math.PI / 2 };
    a.lamPencilOut = D > 0.08;
    if (D > 0.08) a.lamFx.push({ k: 'flip', T: (D - 0.08) * 2.4 });
    if (D > 0.1) a.lamFx.push({ k: 'scatter', T: (D - 0.1) * 2.5 });
    return;
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    const fade = fadePiece(out, a, S, now);
    layer(out, a, Hd.keys, Hd.beats, hurtAgo, 1, Hd);
    fade?.(a);
    Hd.fx?.(hurtAgo, a.lamFx, S);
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
    const fade = fadePiece(out, a, S, now);
    layer(out, a, A.keys, A.beats, T, 1, A, S);
    fade?.(a);
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    A.fx?.(T, a.lamFx, S);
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
    if (!free && S.going) {
      S.going = false;
      S.stopAt = now;
    }
    // (faded by the clock, not per drawing: the same moment always draws the same)
    S.w = S.going ? 1 : Math.max(0, 1 - (now - S.stopAt) / 0.3);
    if (T >= P.dur || S.w <= 0) endPiece(S, now);
    else {
      const w = sm(S.w);
      layer(out, a, P.keys, P.beats, T, w, P, S);
      if (w > 0.5) P.fx?.(T, a.lamFx, S);
    }
  } else if (free) {
    // (between pieces: a quick taste of the air now and then, her tongue flicking out, as she looks the floor over)
    a.lamTongue = Math.max(0, Math.sin(clamp(((now + u * 1.7) % 7.3) - 6.8, 0, 0.4) / 0.4 * Math.PI)) * 0.5;
    a.lamTongueDir = 0.3;
  }
}

// An idle piece cut short by a hit or an attack: still laid under it, fading out over a quarter second (the attack's
// own keys start from wherever she is), her clipboard handed back from wherever the piece had it. Returns that hand-back.
function fadePiece(out, a, S, now) {
  if (!S.piece) return null;
  const P = PIECES[S.piece];
  if (S.going) {
    S.going = false;
    S.stopAt = now;
  }
  S.w = Math.max(0, 1 - (now - S.stopAt) / 0.25);
  if (S.w <= 0) {
    endPiece(S, now);
    return null;
  }
  const w = sm(S.w);
  layer(out, a, P.keys, P.beats, now - S.at, w, P, S);
  const was = a.lamPail;
  if (!was || was.on === 'F' || (was.k ?? 1) * w < 0.02) return null;
  return (b) => {
    if (b.lamPail?.on === 'F' && !b.lamPail.from) b.lamPail = { from: was.on, on: 'F', k: 1 - w, arc: 0 };
  };
}
function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.8 + hash(now) * 1.4;
  S.piece = null;
}

// One track laid over her pose at weight w (her painter's '_' channels too), its beats read out to the painter. `def`
// may carry her clipboard's journey (pk: [[t, k]] how far it's gone to its beat's place).
function layer(out, a, keys, beats, T, w, def, S) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face !== undefined && b.face !== null) a.lamFace = b.face;
    if (b.hands) a.lamHands = b.hands;
    if (b.prop) a.lamProp = b.prop;
    if (b.pen !== undefined) a.lamPencilOut = b.pen;
    if (b.ticks !== undefined) a.lamTicks = b.ticks;
    if (b.bite && S) S.bite = true;
  }
  const pl = { on: 'F' };
  if (b.pail) {
    const k = def?.pk ? curve(def.pk, T) : 1;
    Object.assign(pl, b.pail, { k: k * w });
  }
  a.lamPail = pl;
}

// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.lamFx). Crisp but soft and round:
// paper and ink, little red ticks, gleams off gold and brass, round rings of her voice.
export function managerFx(ctx, a, m, B, args) {
  if (!m) return;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.lamFx ?? []) FX[f.k]?.(ctx, f, { a, B, ...args });
  ctx.restore();
}
const RED = '#d23a52';
const pailC = (pailM) => (pailM ? [pailM[4], pailM[5]] : null);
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
// (a piece of hers drawn loose at x, y, turned `ang`, at `s` of her size)
function loose(ctx, pc, x, y, ang, s, al = 1) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(s, s);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
// (a soft puff of dust: two round lobes)
function puff(ctx, x, y, r, al) {
  if (al <= 0.01) return;
  ctx.globalAlpha = al;
  ctx.fillStyle = '#d8d0e4';
  for (const [dx, dy, k] of [[-0.5, 0.1, 0.7], [0.5, 0.1, 0.62], [0, -0.2, 0.8]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r + 0.3, r * k, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f6f2fa';
  for (const [dx, dy, k] of [[-0.5, 0.1, 0.7], [0.5, 0.1, 0.62], [0, -0.2, 0.8]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r - 0.2, r * k * 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// (a red tick: two strokes, drawn on by u)
function tickStroke(ctx, x, y, s, u, al) {
  ctx.globalAlpha = al;
  ctx.strokeStyle = RED;
  ctx.lineWidth = 1.1 * s;
  ctx.beginPath();
  const p = [[x - 2 * s, y], [x - 0.6 * s, y + 1.6 * s], [x + 2.6 * s, y - 2.4 * s]];
  ctx.moveTo(...p[0]);
  const v = clamp(u * 2, 0, 2);
  if (v <= 1) ctx.lineTo(p[0][0] + (p[1][0] - p[0][0]) * v, p[0][1] + (p[1][1] - p[0][1]) * v);
  else {
    ctx.lineTo(...p[1]);
    ctx.lineTo(p[1][0] + (p[2][0] - p[1][0]) * (v - 1), p[1][1] + (p[2][1] - p[1][1]) * (v - 1));
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}
// (a loose sheet's flutter: from x0, y0 out by dx, rocking side to side as it sinks to the floor, lying flat at the end)
function flutter(ctx, x0, y0, dx, u, i, S3, fade = true) {
  const v = sm(u);
  const x = x0 + dx * v + Math.sin(u * 9 + i) * 3 * (1 - u);
  const y = y0 + (-1.4 - y0) * Math.pow(u, 1.4) - Math.sin(Math.min(1, u * 2.5) * Math.PI) * 6;
  const ang = Math.sin(u * 10 + i * 2) * 0.9 * (1 - u) + (Math.PI / 2 - 0.12 * (i % 2 ? 1 : -1)) * sm((u - 0.7) / 0.3);
  loose(ctx, sheetPiece(i), x, y, ang, S3 * 0.9, fade ? 1 - sm((u - 0.85) / 0.15) : 1);
}
const FX = {
  // the watch's lid flicking open: a gleam off its gold
  glint(ctx, f, { prop }) {
    if (!prop) return;
    const u = clamp(f.T / 0.45, 0, 1);
    gleam(ctx, prop[0] + 2, prop[1] - 2, 1 + Math.sin(u * Math.PI) * 3.2, Math.sin(u * Math.PI));
  },
  // ticking she can hear at her ear: little arcs round it
  ticktock(ctx, f, { ear }) {
    const u = clamp(f.T / 0.45, 0, 1);
    ctx.strokeStyle = '#f2d684';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 2; i++) {
      const v = clamp(u * 1.6 - i * 0.4, 0, 1);
      if (v <= 0 || v >= 1) continue;
      ctx.globalAlpha = 1 - v;
      ctx.beginPath();
      ctx.arc(ear[0] + 2, ear[1], 2.4 + v * 4, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // the watch snapped shut: a tiny round puff and a gleam
  snap(ctx, f, { prop }) {
    if (!prop) return;
    const u = clamp(f.T / 0.3, 0, 1);
    gleam(ctx, prop[0] + 1, prop[1] - 3, 2.6 * (1 - u), 1 - u, '#fff2c0');
  },
  // her tail tip tapping the floor: a little soft puff each tap and two short bounce lines
  tap(ctx, f, { tip }) {
    const u = clamp(f.T / 0.32, 0, 1);
    const x = tip[0];
    puff(ctx, x, -1.2, 1.2 + u * 1.6, (1 - u) * 0.85);
    ctx.globalAlpha = (1 - u) * 0.8;
    ctx.strokeStyle = '#a89cc4';
    ctx.lineWidth = 0.7;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + s * (2.4 + u * 2), -3 - u * 2);
      ctx.lineTo(x + s * (3.6 + u * 3), -5 - u * 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // her temper showing: a little dark tangle of scribble scrawling itself out by her temple, jittering, then gone
  vein(ctx, f, { head }) {
    const u = clamp(f.T / 0.6, 0, 1);
    const al = 1 - sm((u - 0.75) / 0.25);
    const n = Math.floor(sm(u / 0.35) * 26);
    if (n < 2 || al <= 0.01) return;
    const x = head[0] + 11;
    const y = head[1] - 8;
    const j = Math.floor(f.T * 14);
    ctx.globalAlpha = al;
    ctx.strokeStyle = '#3a2f5c';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const v = i / 26;
      const ang = v * TAU * 3.2;
      const r = 1.6 + Math.sin(v * 7 + j) * 0.35;
      const px = x + Math.cos(ang) * r * 1.3 + (v - 0.5) * 3;
      const py = y + Math.sin(ang) * r;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // a red tick popping off the checklist as she marks it
  tickmark(ctx, f, { pailM }) {
    const c = pailC(pailM);
    if (!c) return;
    const u = clamp(f.T / 0.6, 0, 1);
    const s = u < 0.25 ? 0.5 + sm(u / 0.25) * 0.6 : 1.1 - sm((u - 0.25) / 0.3) * 0.2;
    tickStroke(ctx, c[0] + 7, c[1] - 6 - sm(u) * 4, s, clamp(u * 3, 0, 1), 1 - sm((u - 0.6) / 0.4));
  },
  // the done page torn off and flung back over her shoulder, tumbling away
  toss(ctx, f, { a, pailM, S3 }) {
    const st = (a.mo.lamFx ??= {});
    if (!st.toss || f.T < 0.04) st.toss = pailC(pailM) ?? [8, -36];
    const [x0, y0] = st.toss;
    const u = clamp(f.T / 1.2, 0, 1);
    const x = x0 - sm(u) * 46;
    const y = y0 - Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 22 + u * u * 34;
    loose(ctx, sheetPiece(2), x, y, -u * 7, S3 * 0.9, 1 - sm((u - 0.75) / 0.25));
  },
  // a huff of breath out of her nose: two little round puffs
  huff(ctx, f, { mouth }) {
    const u = clamp(f.T / 0.8, 0, 1);
    for (let i = 0; i < 2; i++) {
      const v = clamp(u * 1.3 - i * 0.2, 0, 1);
      if (v <= 0 || v >= 1) continue;
      puff(ctx, mouth[0] + 3 + v * 7, mouth[1] - 3 + v * 3 + i * 1.5, 0.9 + v * 1.4, (1 - v) * 0.8);
    }
  },
  // her name bar gleaming after its buff
  shine(ctx, f, { B, apply }) {
    const p = apply(B.chest, [-12.8, -172]);
    const u = clamp(f.T / 1, 0, 1);
    for (let i = 0; i < 3; i++) {
      const v = clamp(u * 1.5 - i * 0.22, 0, 1);
      gleam(ctx, p[0] - 1 + i * 2.2, p[1] - 1 - i * 1.4, Math.sin(v * Math.PI) * (2.6 - i * 0.6), Math.sin(v * Math.PI));
    }
  },
  // her wink: a twinkle off it
  twinkle(ctx, f, { head }) {
    const u = clamp(f.T / 0.6, 0, 1);
    gleam(ctx, head[0] + 10 + u * 3, head[1] + 2 - u * 3, Math.sin(u * Math.PI) * 2.6, Math.sin(u * Math.PI), '#fff4f8');
    gleam(ctx, head[0] + 13 + u * 2, head[1] + 6 - u * 2, Math.sin(u * Math.PI) * 1.4, Math.sin(u * Math.PI), '#fff4f8');
  },
  // her keys swinging: a bright glint off one, and a little round ring of chime
  jingle(ctx, f, { B, apply }) {
    const p = apply(B.waistB, [BOW_KNOT[0] + 1, BOW_KNOT[1] + 14]);
    const u = clamp(f.T / 0.4, 0, 1);
    gleam(ctx, p[0] + 2 + hash(f.id) * 3, p[1] - 1 + hash(f.id, 1) * 3, Math.sin(u * Math.PI) * 2.2, Math.sin(u * Math.PI), '#fff2b0');
    ctx.globalAlpha = (1 - u) * 0.6;
    ctx.strokeStyle = '#f2d684';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(p[0] + 1, p[1], 2 + u * 5, -1.1, 1.1);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // one big sweat drop by her temple, sliding down: "one's missing?!"
  sweatdrop(ctx, f, { head }) {
    const u = clamp(f.T / 1.45, 0, 1);
    const al = sm(u / 0.1) * (1 - sm((u - 0.85) / 0.15));
    if (al <= 0.01) return;
    const x = head[0] - 9;
    const y = head[1] - 4 + sm(u) * 4;
    const r = 1.9;
    ctx.globalAlpha = al;
    ctx.fillStyle = '#bfe6fa';
    ctx.strokeStyle = '#6aa8d0';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.7);
    ctx.bezierCurveTo(x + r * 0.8, y - r * 0.5, x + r, y + r * 0.9, x, y + r);
    ctx.bezierCurveTo(x - r, y + r * 0.9, x - r * 0.8, y - r * 0.5, x, y - r * 1.7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y + r * 0.1, r * 0.22, r * 0.4, -0.3, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  // WHAP: where the board lands, a quick round pop of paper-white with short rounded strokes flicking out
  whap(ctx, f, { a, pailM }) {
    const st = (a.mo.lamFx ??= {});
    if (!st.whap || f.T < 0.03) st.whap = pailC(pailM) ?? [20, -30];
    const [x0, y0] = st.whap;
    const x = x0 + 5;
    const u = clamp(f.T / 0.4, 0, 1);
    const al = 1 - sm((u - 0.3) / 0.7);
    ctx.globalAlpha = al;
    ctx.fillStyle = '#fffaf2';
    ctx.strokeStyle = '#e8b8c4';
    ctx.lineWidth = 0.6;
    const r = 1 + Math.sin(Math.min(1, u * 2.2) * Math.PI * 0.5) * 2.2 * (1 - u * 0.5);
    ctx.beginPath();
    ctx.arc(x, y0, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = i * (TAU / 6) + 0.3;
      const r0 = 3 + sm(u) * 4;
      const r1 = r0 + 2.4 * (1 - u);
      for (const [w, col] of [[1.8, '#e8b8c4'], [0.9, '#ffffff']]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * r0, y0 + Math.sin(ang) * r0);
        ctx.lineTo(x + Math.cos(ang) * r1, y0 + Math.sin(ang) * r1);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },
  // the board's swing: a soft pale arc trailing it
  swoosh(ctx, f, { pailM }) {
    const c = pailC(pailM);
    if (!c) return;
    const u = clamp(f.T / 0.24, 0, 1);
    ctx.globalAlpha = (1 - u) * 0.6;
    for (const [w, col] of [[4.4, '#e8e4f4'], [1.6, '#ffffff']]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(c[0] - 8, c[1] + 4, 16, -2.4 + u * 0.8, -0.6 + u * 0.8);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // loose sheets knocked out of the clipboard, fluttering down
  sheets(ctx, f, { a, pailM, S3 }) {
    const st = (a.mo.lamFx ??= {});
    const key = `sh${f.id}`;
    if (!st[key] || f.T < 0.04) st[key] = pailC(pailM) ?? [10, -34];
    const [x0, y0] = st[key];
    for (let i = 0; i < f.n; i++) {
      const u = clamp((f.T - i * 0.08) / 1.2, 0, 1);
      if (u <= 0 || u >= 1) continue;
      flutter(ctx, x0, y0, (i % 2 ? -1 : 1) * (10 + i * 8), u, i + f.id, S3);
    }
  },
  // her pencil clamped in her teeth
  bite(ctx, f, { mouth, S3 }) {
    ctx.save();
    ctx.translate(mouth[0] - 1, mouth[1] + 0.4);
    ctx.rotate(Math.PI / 2 + 0.12);
    ctx.scale(S3, S3);
    ctx.translate(0, 8);
    drawPiece(ctx, pencilPiece(), 'line');
    drawPiece(ctx, pencilPiece(), 'fill');
    ctx.restore();
  },
  // her slip of paper ripped off the pad: a small tear of paper scraps
  rip(ctx, f, { pailM }) {
    const c = pailC(pailM);
    if (!c) return;
    const u = clamp(f.T / 0.34, 0, 1);
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#b8aa80';
    ctx.lineWidth = 0.3;
    for (let i = 0; i < 4; i++) {
      const ang = -2.4 + i * 0.5;
      const d = sm(u) * (5 + i * 1.5);
      ctx.globalAlpha = 1 - u;
      ctx.beginPath();
      ctx.ellipse(c[0] + Math.cos(ang) * d, c[1] - 6 + Math.sin(ang) * d + u * u * 4, 0.9, 0.6, ang + u * 4, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // the memo: flicked at you, spinning flat across the floor, a soft trail behind it, a little pop where it lands
  memo(ctx, f, { a, S3, grip }) {
    const st = (a.mo.lamFx ??= {});
    if (!st.memo || f.T < 0.03) st.memo = grip('N');
    const [x0, y0] = st.memo;
    const u = clamp(f.T / 0.62, 0, 1);
    const x = x0 + 4 + sm(u * 0.9 + u * 0.1) * 84;
    const y = y0 + (-16 - y0) * sm(u) - Math.sin(u * Math.PI) * 6;
    if (u < 1) {
      ctx.globalAlpha = 0.5 * (1 - u);
      ctx.strokeStyle = '#fff4d0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 14, y + 1);
      ctx.quadraticCurveTo(x - 7, y - 1.6, x - 2, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      loose(ctx, memoPiece(), x, y, u * 16, S3 * 1.4, 1);
    }
    const w = clamp((f.T - 0.62) / 0.28, 0, 1);
    if (w > 0 && w < 1) {
      puff(ctx, x0 + 92, -16, 1.6 + w * 3, (1 - w) * 0.85);
      gleam(ctx, x0 + 92, -18, Math.sin(w * Math.PI) * 3, 1 - w, '#fff2c8');
    }
  },
  // her breath in: soft streaks drawn into her mouth
  inhale(ctx, f, { mouth }) {
    const u = clamp(f.T / 0.36, 0, 1);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) {
      const v = (u * 1.5 + i * 0.3) % 1;
      const r = 14 * (1 - v) + 2;
      const ang = -0.5 + (i - 1) * 0.5;
      ctx.globalAlpha = Math.sin(v * Math.PI) * 0.8;
      ctx.beginPath();
      ctx.moveTo(mouth[0] + Math.cos(ang) * r, mouth[1] + Math.sin(ang) * r);
      ctx.lineTo(mouth[0] + Math.cos(ang) * (r + 3.4), mouth[1] + Math.sin(ang) * (r + 3.4));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // BACK TO WORK!: round rings of her voice rolling out at you, and bold rounded marks bursting off her
  shout(ctx, f, { mouth }) {
    const x = mouth[0] + 3;
    const y = mouth[1];
    for (let i = 0; i < 4; i++) {
      const u = clamp((f.T - i * 0.16) / 0.7, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const r = 4 + sm(u) * 40;
      ctx.globalAlpha = (1 - u) * 0.8;
      for (const [w, col] of [[3.2, '#ffd6dc'], [1.2, '#ffffff']]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w * (1 - u * 0.5);
        ctx.beginPath();
        ctx.ellipse(x + r * 0.5, y, r * 0.5, r * 0.62, 0, -1.05, 1.05);
        ctx.stroke();
      }
    }
    // the marks: three rounded "!" in her red, popping up and out, wobbling
    const v = clamp(f.T / 1.1, 0, 1);
    const s = (v < 0.15 ? sm(v / 0.15) * 1.25 : 1.25 - sm((v - 0.15) / 0.15) * 0.25) * (1 - sm((v - 0.82) / 0.18));
    if (s > 0.02) {
      [[10, -14, -0.3], [16, -6, 0.05], [12, 3, 0.35]].forEach(([dx, dy, rot], i) => {
        ctx.save();
        ctx.translate(x + dx + v * 6, y + dy - v * 4 * (1 - i));
        ctx.rotate(rot + Math.sin(f.T * 22 + i * 2) * 0.12);
        ctx.scale(s, s);
        ctx.globalAlpha = 1;
        ctx.fillStyle = RED;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-1.2, -4.6);
        ctx.quadraticCurveTo(0, -5.6, 1.2, -4.6);
        ctx.lineTo(0.5, 0.6);
        ctx.quadraticCurveTo(0, 1.1, -0.5, 0.6);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 2.6, 1, 0, TAU);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.globalAlpha = 1;
  },
  // her fingertip rapping the board: a little ring off it
  rap(ctx, f, { pailM }) {
    const c = pailC(pailM);
    if (!c) return;
    const u = clamp(f.T / 0.3, 0, 1);
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = '#ffe6a8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(c[0] + 4, c[1] - 4, 1.5 + u * 4, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  // her bob knocked askew: two stray curls springing up off her head, then smoothed away
  frazzle(ctx, f, { head }) {
    const u = clamp(f.T / 0.7, 0, 1);
    const al = sm(u / 0.1) * (1 - sm((u - 0.55) / 0.3));
    if (al <= 0.01) return;
    ctx.globalAlpha = al;
    ctx.strokeStyle = '#463a78';
    ctx.lineWidth = 0.9;
    for (const [dx, s] of [[-3, -1], [3, 1]]) {
      const b = 1 + Math.sin(f.T * 26) * 0.15 * (1 - u);
      ctx.beginPath();
      ctx.moveTo(head[0] + dx, head[1] - 8);
      ctx.bezierCurveTo(head[0] + dx + s * 2 * b, head[1] - 12 * b, head[0] + dx + s * 4.6 * b, head[1] - 11 * b, head[0] + dx + s * 3.4 * b, head[1] - 9 * b);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // her pencil flipped off her ear as she goes over: up, spinning, down onto the floor behind her
  flip(ctx, f, { ear, S3, a }) {
    const st = (a.mo.lamFx ??= {});
    if (!st.flip || f.T < 0.03) st.flip = ear;
    const [x0, y0] = st.flip;
    const u = clamp(f.T, 0, 1);
    const x = x0 - sm(u) * 26;
    const y = y0 + (-0.6 - y0) * u * u - Math.sin(Math.min(1, u * 1.4) * Math.PI) * 10;
    loose(ctx, pencilPiece(), x, y, -u * (TAU * 2 + Math.PI / 2), S3 * 1.1, 1);
  },
  // the sheets scattering out of the falling clipboard, settling flat round it
  scatter(ctx, f, { S3 }) {
    for (let i = 0; i < 4; i++) {
      const u = clamp((f.T - i * 0.06) / 1, 0, 1);
      if (u <= 0) continue;
      flutter(ctx, 18 + i * 4, -36 - i * 3, (i - 1.5) * 14, u, i, S3, false);
    }
  },
};
