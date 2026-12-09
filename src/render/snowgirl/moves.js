// The Snow Girl's moves and acts (2026-12-09). Everything she does is her own, made for a little snow woman who
// secretly loves summer and never lets go of her shaved ice (the player: unique moves, heavily animated, many frames;
// clothes moving much more than the Lamia's): her idle pieces (licking her ice down and topping it up with snow off
// her hat, catching a snowflake on her tongue, a summer daydream dance, setting her slipping hat and its umbrella
// straight), her skipping walk, her two attacks (Brain Freeze, Cone Toss), her two flinches and her
// fall. None of the base's shared moves play (the rig is `solo`).
//
// Each is a track of key poses run through smoothly (lamiakit's tracks: the motion flows through a key unless it's a
// held one, 'h'), many keys a second, with overshoots and settles written in, on top of the painter's springs (her
// hat, umbrella, locks, sleeves and coat hem all swing on what her body does), and beats that change her face, hands
// and ice. Her gear is thrown about on purpose by the keys too: '_sq' squashes (+) or stretches (-) her about her
// feet, '_ht' drops her hat (+, down over her eyes) or lifts it (-), '_hr' tips it, '_uo' opens her umbrella (1 open,
// 0 shut), '_ut' swings it, '_fl' flares her coat's skirt out, '_hl' lifts its hem, '_hw' blows it forward (+),
// '_hg' how much it hangs straight down, '_cr' turns her cone in her fist, '_bt' how far her ice is licked down.
// They reach the painter as a.sg.
//
// Her channels: arms in degrees (sh 0 down, negative forward and up; el negative bends the hand forward and up),
// tilt (+ forward), waist, chest and head in degrees, x, lift and hop in body heights, fx/fy her feet in leg lengths.
import { clamp } from '../bossart/kit.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { TAU, spring, speedOf } from '../lamiakit/anim.js';
import { sm, hash, track, beatAt, layer as layerKeys, attackClock, idlePiece, endPiece, blendActs as blendKit } from '../mobs/movekit.js';

export const MOVES = {};
export const POOL = ['brainFreeze', 'coneToss'];

// ---------- poses she comes back to ----------
// (her cone up at her mouth, her head bent to it)
const LICK = { shN: -16, elN: -112, hwN: 14, head: 8 };
// (bent right over, her cone dipped upside down into the snow at her feet: how she tops it up; her far arm can't
// reach past her ear, so her cone does it)
const DIP = { shN: -40, elN: -10, hwN: 0, tilt: 36, head: 16, lift: -0.1, _cr: 0.9 };
// (her far hand up at her hat's brim, once the hat has slipped down that side)
const BRIM = { shF: 162, elF: -40, hwF: 0 };

// ---------- idle pieces ----------
const PIECES = {
  // "Lick Lick": brings her ice up, three long licks up its side (her head riding up each one, eyes shut, the ice
  // licked lower each time), a happy shimmy, then she looks at how little is left, bends right down and dips the cone
  // into the snow at her feet for a fresh heap, good as new.
  lick: {
    dur: 5.6,
    keys: [
      [0, {}],
      [0.3, { shN: -24, elN: -96, head: 4, tilt: 1 }],
      [0.55, { ...LICK, tilt: 3, _sq: 0.02 }],
      // lick 1: up the side, rising on her toes
      [0.75, { ...LICK, head: 12, chest: 2, lift: -0.005, _sq: 0.03 }],
      [1.05, { ...LICK, head: -2, chest: -2, lift: 0.012, _sq: -0.03, _bt: 0.1, _cr: -0.05 }],
      [1.2, { ...LICK, head: 6, lift: 0, _sq: 0.01, _bt: 0.25, _cr: 0 }],
      // lick 2
      [1.4, { ...LICK, head: 13, chest: 2, _sq: 0.03 }],
      [1.7, { ...LICK, head: -3, chest: -2, lift: 0.014, _sq: -0.035, _bt: 0.35, _cr: -0.06 }],
      [1.85, { ...LICK, head: 6, lift: 0, _sq: 0.01, _bt: 0.5, _cr: 0 }],
      // lick 3, the longest
      [2.05, { ...LICK, head: 14, chest: 3, _sq: 0.035 }],
      [2.45, { ...LICK, head: -5, chest: -3, lift: 0.02, _sq: -0.045, _bt: 0.65, _cr: -0.08 }],
      [2.6, { ...LICK, head: 4, lift: 0, _sq: 0.015, _bt: 0.75, _cr: 0 }],
      // a happy shimmy, the cone held up
      [2.8, { shN: -40, elN: -80, head: -4, waist: 4, tilt: 2, shrugN: 4, shrugF: -2, _sq: -0.02, _fl: 0.15 }],
      [2.98, { waist: -4, tilt: -1, head: 4, shrugN: -2, shrugF: 4, _sq: 0.02, _fl: 0.3 }],
      [3.16, { waist: 4, tilt: 2, head: -3, shrugN: 4, shrugF: -2, _sq: -0.02, _fl: 0.15 }],
      [3.34, { waist: 0, tilt: 0, head: 10, shrugN: 0, shrugF: 0, shN: -26, elN: -86, _sq: 0, _fl: 0 }],
      // looks at what's left: eep
      [3.5, { head: 14, shN: -24, elN: -92, _sq: 0.02 }, 'h'],
      // bends right down and dips the cone into the snow, scooping a fresh heap
      [3.72, { shN: -60, elN: -40, tilt: 12, head: 12, lift: -0.03, _sq: 0.03 }],
      [3.9, { ...DIP, _sq: 0.06, _fl: 0.2, _hg: 0.5, _bt: 0.75 }],
      [4.02, { ...DIP, shN: -36, elN: -6, tilt: 38, lift: -0.105, _cr: 1.0, _bt: 0 }, 'h'],
      [4.11, { shN: -50, elN: -24, hwN: 4, tilt: 26, head: 10, lift: -0.07, _cr: 0.5, _sq: 0.02, _fl: 0.25 }],
      // up again, the cone flipped up full
      [4.2, { shN: -70, elN: -60, hwN: 10, tilt: 8, head: 4, lift: 0.01, _cr: -0.2, _sq: -0.05, _fl: 0.35, _hg: 0.35 }],
      [4.35, { shN: -36, elN: -80, tilt: -2, head: -2, lift: 0, _cr: 0.06, _sq: 0.03, _fl: 0.1 }],
      [4.5, { shN: -30, elN: -76, tilt: 1, head: 2, _cr: 0, _sq: 0, _fl: 0 }],
      // happy, the cone held up to show it off
      [4.85, { head: -6, tilt: -2, shN: -50, elN: -70, shF: -10, elF: -20, lift: 0.015, _sq: -0.03 }],
      [5.05, { head: 2, tilt: 1, lift: 0, _sq: 0.02 }],
      [5.6, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.5, { face: 'lick' }], [2.7, { face: 'happy' }], [3.42, { face: 'eep' }], [3.7, { face: 'idle' }], [4.12, { face: 'happy' }], [4.45, { face: 'idle' }], [4.7, { face: 'happy' }], [5.25, { face: 'idle' }]],
    fx: (T, F) => {
      for (const t0 of [1.05, 1.7, 2.45]) if (T > t0 && T < t0 + 0.6) F.push({ k: 'yum', T: T - t0 });
      if (T > 4.06 && T < 4.55) F.push({ k: 'pop', T: T - 4.06 });
      if (T > 3.88 && T < 4.3) F.push({ k: 'dig', T: T - 3.88 });
    },
  },
  // "Catch": a flake drifts down; she spots it, tips her head right back with her tongue out, shuffles under it this
  // way and that as it wanders, up on her toes, catches it: a gulp, a delighted little shiver, a giggle.
  catch: {
    dur: 5.0,
    keys: [
      [0, {}],
      [0.35, { head: -10, tilt: -2 }],
      [0.5, { head: -18, tilt: -4, lift: 0.01, _sq: -0.03 }],
      [0.7, { head: -22, tilt: -5, lift: 0, shF: -20, elF: -30, _sq: 0 }],
      // shuffling under it: back, then forward, then back a little
      [1.05, { head: -24, tilt: -8, x: -0.03, waist: -3, lift: 0.012, _hw: -0.72 }],
      [1.3, { head: -22, tilt: -4, x: -0.035, waist: 0, lift: 0, _hw: 0 }],
      [1.65, { head: -26, tilt: -2, x: 0.02, waist: 3, lift: 0.014, _hw: 0.84 }],
      [1.9, { head: -24, tilt: -5, x: 0.025, waist: 0, lift: 0, _hw: 0.12 }],
      [2.2, { head: -28, tilt: -6, x: 0.0, waist: -2, lift: 0.01, _hw: -0.36 }],
      [2.45, { head: -26, tilt: -6, x: 0.005, waist: 0, lift: 0 }],
      // up on her toes, reaching up with her tongue
      [2.75, { head: -30, tilt: -8, lift: 0.03, _sq: -0.06, shF: -30, elF: -40 }],
      [2.85, { head: -31, tilt: -8, lift: 0.032, _sq: -0.065 }, 'h'],
      // caught: snaps shut, a gulp
      [2.95, { head: -6, tilt: 2, lift: -0.01, _sq: 0.07, shF: -10, elF: -20 }],
      [3.08, { head: 4, tilt: 3, lift: 0, _sq: -0.02 }],
      // the delighted shiver (rides on top: cont)
      [3.6, { head: 2, tilt: 1, _sq: 0.02, shrugN: 4, shrugF: 4 }],
      // a giggle: shoulders bouncing, her free hand flapping
      [3.8, { head: 6, shrugN: 5, shrugF: 6, shF: 40, elF: -60, hwF: 24, _sq: 0.03 }],
      [3.95, { head: 3, shrugN: 1, shrugF: 1, _sq: -0.01 }],
      [4.1, { head: 7, shrugN: 5, shrugF: 6, hwF: -10, _sq: 0.03 }],
      [4.25, { head: 3, shrugN: 1, shrugF: 1, _sq: -0.01 }],
      [4.5, { head: 0, shrugN: 0, shrugF: 0, shF: -4, elF: -12, hwF: 0, _sq: 0 }],
      [5.0, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.38, { face: 'eep' }], [0.62, { face: 'catch' }], [2.92, { face: 'lick' }], [3.1, { face: 'freeze' }], [3.62, { face: 'happy', hands: { F: 'open' } }], [4.5, { face: 'idle', hands: {} }]],
    fx: (T, F) => {
      if (T < 2.95) F.push({ k: 'flake', T });
      if (T > 2.9 && T < 3.5) F.push({ k: 'yum', T: T - 2.9 });
    },
    cont: (T, o) => {
      const f = T > 3.1 && T < 3.6 ? Math.sin(((T - 3.1) / 0.5) * Math.PI) : 0;
      o.tilt += Math.sin(T * 46) * 1.2 * f;
      o.head += Math.sin(T * 46 + 1) * 2 * f;
    },
  },
  // "Summer Daydream": she shuts her eyes, holds her cone up like a torch and sways her hips in a little hula, her
  // free hand waving the waves in, her coat's skirt swishing out side to side; up on her toes twice; then a chill
  // blows by, her eyes pop open, a shiver, a sigh.
  dance: {
    dur: 5.4,
    keys: [
      [0, {}],
      [0.35, { head: -4, shN: -60, elN: -60, lift: 0.01 }],
      [0.6, { head: -8, tilt: -2, shN: -96, elN: -16, hwN: -16, shF: 80, elF: -30, _sq: -0.02 }],
      // sway 1 (her hips one way, her shoulders and head the other, her free hand waving the other way again)
      [0.9, { waist: 7, chest: -4, head: -4, tilt: 2, x: 0.012, shF: 96, elF: -56, hwF: 24, _hw: 1.32, _fl: 0.35, _sq: 0.02 }],
      [1.25, { waist: -7, chest: 4, head: -10, tilt: -2, x: -0.012, shF: 74, elF: -20, hwF: -22, _hw: -1.32, _fl: 0.35, _sq: -0.02 }],
      [1.6, { waist: 7, chest: -4, head: -4, tilt: 2, x: 0.012, shF: 96, elF: -56, hwF: 24, _hw: 1.32, _fl: 0.4, _sq: 0.02 }],
      [1.95, { waist: -7, chest: 4, head: -10, tilt: -2, x: -0.012, shF: 74, elF: -20, hwF: -22, _hw: -1.32, _fl: 0.4, _sq: -0.02 }],
      // up on her toes, the skirt swinging right out
      [2.2, { waist: 0, chest: 0, head: -12, tilt: 0, x: 0, lift: 0.035, shN: -106, elN: -8, shF: 150, elF: -20, _hw: 0, _fl: 0.9, _sq: -0.07 }],
      [2.4, { head: -8, lift: 0, _fl: 0.2, _sq: 0.05 }],
      [2.6, { head: -12, lift: 0.03, _fl: 0.9, _sq: -0.06 }],
      [2.8, { head: -8, lift: 0, shN: -96, elN: -16, shF: 80, elF: -30, _fl: 0.25, _sq: 0.04 }],
      // two more sways, smaller
      [3.1, { waist: 6, chest: -3, head: -5, tilt: 2, x: 0.01, shF: 96, elF: -56, hwF: 24, _hw: 1.2, _fl: 0.3, _sq: 0.015 }],
      [3.45, { waist: -6, chest: 3, head: -9, tilt: -2, x: -0.01, shF: 74, elF: -20, hwF: -22, _hw: -1.2, _fl: 0.3, _sq: -0.015 }],
      [3.7, { waist: 0, chest: 0, head: -6, tilt: 0, x: 0, _hw: 0, _fl: 0.1, _sq: 0 }],
      // a chill: eyes open, arms in, a shiver (cont), the hem blown back
      [3.85, { head: 2, shN: -34, elN: -84, shF: -30, elF: -100, hwF: 20, shrugN: 6, shrugF: 6, _hw: -1.8, _sq: 0.05, _fl: -0.2 }],
      [4.3, { head: 4, shrugN: 5, shrugF: 5, _hw: -0.6, _sq: 0.04, _fl: -0.1 }],
      // a sigh
      [4.6, { head: -4, chest: -3, shrugN: 4, shrugF: 4, lift: 0.01, _sq: -0.02, _hw: 0, _fl: 0 }],
      [5.0, { head: 8, chest: 3, shrugN: -3, shrugF: -3, lift: -0.012, shF: -6, elF: -14, _sq: 0.04 }],
      [5.4, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.5, { face: 'happy', hands: { F: 'open' } }], [3.82, { face: 'eep', hands: {} }], [4.0, { face: 'freeze' }], [4.55, { face: 'blink' }], [4.75, { face: 'idle' }]],
    fx: (T, F) => {
      if (T > 0.6 && T < 3.7) F.push({ k: 'sun', T: T - 0.6 });
      if (T > 3.8 && T < 4.6) F.push({ k: 'chill', T: T - 3.8 });
    },
    cont: (T, o) => {
      const f = T > 3.9 && T < 4.4 ? Math.sin(((T - 3.9) / 0.5) * Math.PI) : 0;
      o.tilt += Math.sin(T * 50) * 1.4 * f;
      o.head += Math.sin(T * 50 + 1.2) * 2.4 * f;
      o.shN += Math.sin(T * 50 + 0.6) * 3 * f;
      o.shF += Math.sin(T * 50 + 2) * 3 * f;
    },
  },
  // "Hat Trick": her hat slips down to one side and her umbrella folds shut; she peers up from under the brim,
  // reaches up, sets the hat straight (it swings past and back), flicks its brim so the umbrella springs open past
  // wide and swings round, a proud little nod, hand on her hip.
  hat: {
    dur: 5.0,
    keys: [
      [0, {}],
      [0.35, { _hr: -0.1, _ht: 0.8, _uo: 0.9, head: 3 }],
      [0.6, { _hr: -0.24, _ht: 2.2, _uo: 0.45, _ut: 0.3, head: 6, tilt: 1, _sq: 0.02 }],
      [0.75, { _hr: -0.28, _ht: 2.6, _uo: 0.3, _ut: 0.4, head: 6 }],
      // peers up from under it
      [1.05, { head: -10, tilt: -3, lift: 0.006, _hr: -0.26, _ht: 2.4, _sq: -0.02 }],
      [1.3, { head: -12, tilt: -3, _hr: -0.27, _ht: 2.5, _sq: 0 }, 'h'],
      // reaches up to the brim
      [1.6, { head: -8, shF: 140, elF: -60, hwF: 10, tilt: -2 }],
      [1.75, { head: -6, ...BRIM }],
      // sets it straight: it swings past and back
      [2.0, { head: -2, shF: 170, elF: -26, hwF: -20, _hr: 0.12, _ht: -0.8, _ut: -0.3, _sq: -0.02 }],
      [2.15, { _hr: -0.06, _ht: 0.2, _ut: 0.2 }],
      [2.3, { _hr: 0.02, _ht: 0, _ut: 0, _sq: 0 }],
      // the umbrella: a flick of the brim with her finger jolts it open
      [2.55, { head: -10, shF: 148, elF: -70, hwF: 24, lift: 0.01 }],
      [2.68, { head: -12, shF: 170, elF: -22, hwF: -30, _uo: 0.3, _ht: -0.8, _hr: 0.06 }],
      [2.78, { _uo: 1.2, _ut: -0.55, head: -14, _ht: 0.3, _hr: -0.03, _sq: -0.03 }],
      [2.92, { _uo: 0.92, _ut: 0.35, _ht: 0, _hr: 0 }],
      [3.06, { _uo: 1.06, _ut: -0.18 }],
      [3.2, { _uo: 1, _ut: 0.06, lift: 0, _sq: 0 }],
      [3.4, { head: -4, shF: 40, elF: -40, hwF: 0, _ut: 0 }],
      // a proud nod, hand on her hip
      [3.7, { head: 10, tilt: 2, shF: 30, elF: -100, hwF: 20, _sq: 0.03, _hr: 0.04 }],
      [3.9, { head: -4, tilt: -1, _sq: -0.02, _hr: -0.03 }],
      [4.1, { head: 4, tilt: 1, _sq: 0.01, _hr: 0.01 }],
      [4.5, { head: 0, tilt: 0, shF: -4, elF: -12, hwF: 0, _hr: 0, _sq: 0 }],
      [5.0, {}],
    ],
    beats: [[0, { face: 'idle' }], [0.55, { face: 'eep' }], [1.1, { face: 'angry' }], [1.55, { face: 'idle', hands: { F: 'open' } }], [2.5, { hands: { F: 'grip' } }], [2.7, { hands: { F: 'open' } }], [2.8, { face: 'happy' }], [3.6, { hands: { F: 'fist' } }], [4.5, { face: 'idle', hands: {} }]],
    fx: (T, F) => {
      if (T > 2.76 && T < 3.4) F.push({ k: 'twinkle', T: T - 2.76 });
    },
  },
};
const IDLE_ORDER = ['lick', 'catch', 'dance', 'hat'];

// ---------- attacks ----------
// T 0 is the hit (the game's release); before it the wind-up, `antic` seconds of it when there's time, else LEAD of
// its own (the field, where touching is the hit). The game gives her 1.7 s from the release to her recovery's end.
const LEAD = 0.16;
const ATTACKS = {
  // Brain Freeze: a great big lick right up her ice, a gulp... it hits: she freezes stiff, eyes screwed shut, a hand
  // to her head, shivering harder and harder, scrunched down, and BRRR: it bursts out of her in a ring of frost, her
  // hat jumping off her head, her coat blown out, her ice held high; she shakes it off and grins.
  brainFreeze: {
    antic: 0.72,
    keys: [
      [-0.72, {}],
      [-0.62, { shN: -22, elN: -104, hwN: 12, head: 6, tilt: 2 }],
      // one big slurp, up onto her toes
      [-0.52, { ...LICK, head: 12, chest: 3, lift: -0.006, _sq: 0.03 }],
      [-0.38, { ...LICK, head: -4, chest: -3, lift: 0.025, _sq: -0.05, _bt: 0.5, _cr: -0.06 }],
      // it hits: stiff, her far hand to her head, scrunching down
      [-0.31, { shN: -30, elN: -94, head: -2, tilt: -1, lift: 0.018, shF: 70, elF: -70, hwF: -10, shrugN: 3, shrugF: 3, _sq: -0.05, _bt: 0.5 }],
      [-0.26, { shN: -40, elN: -70, head: -4, tilt: -2, lift: 0.02, shF: 140, elF: -110, hwF: -20, shrugN: 6, shrugF: 6, _sq: -0.04 }],
      [-0.19, { shN: -44, elN: -66, head: 4, tilt: 1, lift: -0.006, shF: 144, elF: -116, shrugN: 8, shrugF: 8, _sq: 0.04, _ht: 0.6 }],
      [-0.13, { shN: -54, elN: -56, head: 4, tilt: 1, lift: -0.014, shrugN: 10, shrugF: 10, _sq: 0.08, _ht: 1, _fl: -0.25 }],
      [-0.07, { shN: -70, elN: -42, hwN: -7, shF: 134, elF: -72, head: 0, tilt: -1, lift: -0.004, shrugN: 4, shrugF: 4, _sq: 0.04, _ht: -1.5, _fl: 0.4, _hl: 0.6 }],
      // BRRR: out of her in a ring of frost, stretched tall, arms flung up and out
      [0, { shN: -100, elN: -14, hwN: -16, shF: 122, elF: -20, hwF: 0, head: -10, tilt: -5, lift: 0.04, shrugN: -2, shrugF: -2, _sq: -0.16, _ht: -6, _hr: -0.2, _ut: 0.6, _fl: 1.4, _hl: 2 }],
      [0.1, { shN: -120, elN: -6, shF: 130, head: -14, tilt: -7, lift: 0.06, _sq: -0.12, _ht: -4, _hr: 0.1, _ut: -0.4, _fl: 1.2 }],
      // down she comes, the hat landing back on with a bounce
      [0.26, { shN: -60, elN: -60, shF: 20, elF: -20, head: 6, tilt: 3, lift: -0.02, _sq: 0.1, _ht: 1.4, _hr: -0.06, _ut: 0.2, _fl: 0.2, _hl: 0 }],
      [0.38, { shN: -40, elN: -74, shF: 0, head: 0, tilt: 0, lift: 0, _sq: -0.03, _ht: -0.4, _hr: 0.03, _ut: 0, _fl: 0.4 }],
      // shaking it off: head this way and that, the hem swishing
      [0.5, { head: -10, waist: 5, tilt: -2, _hw: 0.96, _sq: 0.02, _ht: 0 }],
      [0.62, { head: 10, waist: -5, tilt: 2, _hw: -0.96, _sq: -0.02 }],
      [0.74, { head: -8, waist: 4, tilt: -1, _hw: 0.72, _sq: 0.02 }],
      [0.86, { head: 6, waist: -3, tilt: 1, _hw: -0.48, _sq: -0.01, _fl: 0 }],
      // a grin, the cone held up: fine!
      [1.04, { head: -6, waist: 0, tilt: -2, shN: -70, elN: -60, shF: -10, elF: -20, lift: 0.015, _hw: 0, _sq: -0.03 }],
      [1.2, { head: 2, tilt: 1, lift: 0, _sq: 0.02 }],
      [1.5, {}],
    ],
    beats: [[-0.72, { face: 'idle' }], [-0.6, { face: 'lick' }], [-0.32, { face: 'freeze', hands: { F: 'open' } }], [0.02, { face: 'hurt' }], [0.24, { face: 'freeze', hands: {} }], [0.98, { face: 'happy' }], [1.35, { face: 'idle' }]],
    field: [[-LEAD, { face: 'freeze', hands: { F: 'open' } }]],
    fx: (T, F) => {
      if (T > -0.32 && T < 0.02) F.push({ k: 'shiver', T: T + 0.32 });
      if (T >= 0 && T < 0.7) F.push({ k: 'burst', T });
    },
    cont: (T, o) => {
      // (the shiver, harder and harder until it bursts, then dying away)
      const f = T > -0.32 && T < 0 ? sm((T + 0.32) / 0.3) : T >= 0 && T < 0.4 ? 0.5 * (1 - T / 0.4) : 0;
      o.tilt += Math.sin(T * 30) * 1.6 * f;
      o.head += Math.sin(T * 30 + 1.1) * 3 * f;
      o.shN += Math.sin(T * 30 + 0.5) * 3 * f;
      o.shF += Math.sin(T * 30 + 2.1) * 4 * f;
    },
  },
  // Cone Toss: takes aim with a wink along her free hand, swings her cone right down and back past her hip, coiled, and up and over,
  // flinging the ice off the top of the swing like a catapult: a syrup snowball arcing onto you. Then she looks at her empty cone, pouts, a stamp,
  // and bends to dip it into the snow at her feet for a fresh heap.
  coneToss: {
    antic: 0.74,
    keys: [
      [-0.74, {}],
      // aims along her cone, held out, with a wink
      [-0.64, { shN: -80, elN: -30, hwN: 0, shF: 40, elF: -20, head: 4, tilt: 3 }],
      [-0.54, { shN: -84, elN: -26, shF: 44, head: 5, tilt: 3 }],
      // the cone swung right down and back past her hip, a dip of her knees, leaning in
      [-0.45, { shN: -34, elN: -30, hwN: 4, shF: 20, elF: -20, head: 5, tilt: 4, lift: -0.008, _sq: 0.015 }],
      [-0.35, { shN: 20, elN: -30, hwN: 10, shF: -10, elF: -20, head: 6, tilt: 6, lift: -0.02, _cr: -0.2, _sq: 0.04, _hw: 0.36 }],
      [-0.24, { shN: 56, elN: -26, hwN: 20, shF: -20, head: 8, tilt: 10, lift: -0.035, _cr: -0.35, _sq: 0.08, _hw: 0.6, _fl: 0.15 }],
      // coiled, the cone right back, still for a beat
      [-0.08, { shN: 62, elN: -24, hwN: 22, shF: -22, head: 9, tilt: 11, lift: -0.04, _cr: -0.38, _sq: 0.09, _hw: 0.66, _fl: 0.16 }],
      [0, { shN: 60, elN: -24, hwN: 22, shF: -22, head: 9, tilt: 11, lift: -0.04, _cr: -0.38, _sq: 0.09, _hw: 0.66, _fl: 0.16 }, 'h'],
      // the swing, down, forward, up and over, flung from the top, up on her toes
      [0.05, { shN: 22, elN: -27, hwN: 16, shF: 0, elF: -20, head: 5, tilt: 7, lift: -0.025, _cr: -0.25, _sq: 0.05, _hw: 0.36, _fl: 0.2 }],
      [0.12, { shN: -36, elN: -27, hwN: 4, shF: 20, elF: -20, head: -2, tilt: 1, lift: 0.005, _cr: 0.05, _sq: -0.02, _hw: -0.24, _fl: 0.35 }],
      [0.19, { shN: -100, elN: -24, hwN: -10, shF: 40, elF: -20, head: -10, tilt: -6, lift: 0.03, _cr: 0.5, _sq: -0.08, _hw: -0.96, _fl: 0.5 }],
      [0.27, { shN: -136, elN: -19, hwN: -15, shF: 50, elF: -14, head: -12, tilt: -8, lift: 0.035, _cr: 0.6, _sq: -0.06, _hw: -0.72, _fl: 0.4 }],
      [0.37, { shN: -146, elN: -22, hwN: -12, shF: 36, head: -10, tilt: -6, lift: 0.025, _cr: 0.45, _sq: 0.01, _hw: -0.36 }],
      [0.48, { shN: -84, elN: -36, shF: 10, elF: -20, head: -6, tilt: 1, lift: 0.012, _cr: 0.1, _sq: 0.03, _hw: 0.12, _fl: 0.15 }],
      [0.55, { shN: -52, elN: -60, head: -4, tilt: 1, lift: 0, _sq: -0.01, _hw: 0, _fl: 0 }],
      // the empty cone: eep
      [0.62, { shN: -26, elN: -96, hwN: 10, shF: -4, head: 14, tilt: 3, _sq: 0.02 }],
      [0.7, { head: 16, tilt: 4, _sq: 0.03 }, 'h'],
      // a pout, a stamp
      [0.78, { head: 4, tilt: -2, shF: 14, elF: -10, lift: 0.008, _sq: -0.025 }],
      [0.87, { head: 6, tilt: 2, lift: -0.006, _sq: 0.04 }],
      // down to the snow, the cone dipped in, a fresh heap scooped up
      [0.96, { shN: -50, elN: -40, tilt: 14, head: 12, lift: -0.03, shF: 20, _sq: 0.03 }],
      [1.08, { ...DIP, shF: 40, elF: -20, _sq: 0.06, _fl: 0.2, _hg: 0.5 }],
      [1.16, { ...DIP, shN: -36, elN: -6, tilt: 38, lift: -0.105, _cr: 1.0 }, 'h'],
      [1.27, { shN: -50, elN: -24, hwN: 4, tilt: 26, head: 10, lift: -0.07, _cr: 0.5, _sq: 0.02, _fl: 0.25 }],
      [1.38, { shN: -70, elN: -60, hwN: 10, tilt: 6, head: 2, lift: 0.01, shF: 0, _cr: -0.2, _sq: -0.05, _fl: 0.35, _hg: 0.35 }],
      [1.5, { shN: -36, elN: -80, tilt: -2, head: -4, lift: 0, _cr: 0.06, _sq: 0.03, _fl: 0.1 }],
      [1.6, { shN: -30, elN: -76, tilt: 1, head: 0, _cr: 0, _sq: 0, _fl: 0 }],
      [1.7, {}],
    ],
    beats: [[-0.74, { face: 'idle' }], [-0.64, { face: 'aim' }], [-0.04, { face: 'angry' }], [0.17, { ice: false }], [0.26, { face: 'happy' }], [0.58, { face: 'eep' }], [0.76, { face: 'angry' }], [0.94, { face: 'idle' }], [1.14, { ice: true }], [1.3, { face: 'happy' }], [1.62, { face: 'idle' }]],
    field: [[-LEAD, { face: 'aim' }]],
    fx: (T, F) => {
      if (T >= 0.17 && T < 0.97) F.push({ k: 'toss', T: T - 0.17 });
      if (T > 1.18 && T < 1.67) F.push({ k: 'pop', T: T - 1.18 });
      if (T > 1.06 && T < 1.48) F.push({ k: 'dig', T: T - 1.06 });
    },
  },
};

const HURTS = [
  // knocked back: she whips her ice up out of harm's way, her far arm flung out, her hat jumping, her coat blown back
  {
    keys: [
      [0, { tilt: -16, head: -16, x: -0.025, lift: 0.02, shN: -150, elN: -40, hwN: -10, shF: 50, elF: -20, _sq: -0.1, _ht: -2.4, _hr: -0.14, _hw: -0.9, _fl: 0.6 }],
      [0.045, { x: -0.06 }],
      [0.1, { tilt: -10, head: -8, x: -0.07, lift: 0, shN: -140, elN: -50, shF: 30, _sq: 0.1, _ht: 0.8, _hr: 0.06, _hw: -0.5, _fl: 0.3 }],
      [0.24, { tilt: 5, head: 6, x: -0.045, shN: -70, elN: -70, shF: 0, elF: -20, _sq: 0.03, _ht: -0.3, _hr: -0.02, _hw: 0.36, _fl: 0 }],
      [0.4, { tilt: -2, head: -2, x: -0.02, shN: -36, elN: -76, _sq: -0.02, _ht: 0, _hw: 0 }],
      [0.6, { tilt: 1, head: 1, x: 0, _sq: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true, hands: { F: 'open' } }], [0.3, { snap: false }], [0.45, { face: 'angry', hands: {} }]],
  },
  // a bonk on her hat: it's squashed right down over her eyes, she totters, pushes it back up with her free hand
  {
    keys: [
      [0, { tilt: 6, head: 12, lift: -0.012, shN: -24, elN: -60, shF: -30, elF: -20, _sq: 0.11, _ht: 4.2, _hr: 0.1, _ut: 0.5 }],
      [0.06, { lift: -0.028, _sq: 0.1 }],
      [0.12, { head: 8, lift: -0.02, _sq: 0.05, _ht: 4.6, _ut: -0.3 }],
      [0.24, { head: -4, tilt: -4, lift: 0, x: -0.012, _sq: -0.04, _hr: -0.06, _ut: 0.2 }],
      [0.38, { head: 4, tilt: 3, x: 0.008, _hr: 0.08, _ut: -0.1 }],
      [0.52, { head: -6, tilt: -1, x: 0, shF: 150, elF: -56, hwF: 10, _ht: 4.2, _hr: -0.04 }],
      [0.64, { head: -10, shF: 166, elF: -30, _ht: 0, _hr: 0.06, _ut: 0.3, _sq: -0.04 }],
      [0.76, { head: -2, shF: 30, elF: -40, _ht: 0.3, _hr: 0.02, _ut: -0.1, _sq: 0.02 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.3, { snap: false }], [0.5, { hands: { F: 'open' } }], [0.66, { face: 'angry' }], [0.8, { hands: {} }]],
  },
];
// Beaten (the half second the game keeps her): she sits down hard, the ice jumping off her cone, and flops over
// backwards, her feet up, her hat knocked askew, swirly-eyed.
const FALL = [
  [0, { tilt: -10, head: -14, lift: 0.02, x: -0.03, shN: -140, elN: -30, shF: 60, elF: -20, _sq: -0.1, _ht: -2, _hr: -0.1, _fl: 0.6 }],
  [0.12, { tilt: -30, head: -18, lift: -0.08, x: -0.06, shN: -120, elN: -40, shF: 80, fyN: 0.24, fyF: 0.16, _sq: 0.12, _ht: 0.6, _hr: 0.14, _fl: 0.4, _hg: 0.6 }],
  [0.26, { tilt: -78, head: -6, lift: -0.16, x: -0.1, shN: -150, elN: -20, shF: 140, elF: -10, fyN: 0.5, fyF: 0.4, _sq: 0.06, _ht: -0.6, _hr: 0.26, _fl: 0.2, _hg: 0.9 }],
  [0.36, { tilt: -86, head: -10, lift: -0.18, x: -0.11, fyN: 0.54, fyF: 0.44, _sq: -0.03, _ht: 0.2, _hr: 0.3 }],
  [0.5, { tilt: -84, head: -8, lift: -0.175, x: -0.11, fyN: 0.52, fyF: 0.42, _sq: 0, _ht: 0, _hr: 0.28 }],
];

// ---------- her walk, on top of the base's steps ----------
// A little skip in her step, every beat locked to the gait's phase `gp` (the near foot strikes at 0, the far at a
// half turn): she bobs up off each foot, her head tipping side to side a beat late, her free arm swinging, the arm
// with her cone held steady (the forearm giving back the swing so the ice stays level).
function walkLayer(out, a, m, w, Y, gp) {
  const S = (a.mo.sgA ??= {});
  const dt = a.dt ?? 0;
  const dir = m?.dir ?? 1;
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const h = w * clamp(spring(S, 'hk', hunting, dt, 30, 0.62), -0.2, 1.2);
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / 26, -0.5, 1.8);
  const lean = spring(S, 'lean', go, dt, 40, 0.45);
  const lag = lean - go;
  if (w <= 0.001) return hunting;
  const ph = gp ?? 0;
  const bob = Math.abs(Math.sin(ph));
  const side = Math.sin(ph - 0.5);
  out.tilt += (3 * lean + 4 * lag + 1.6 * side) * w;
  out.lift += (0.022 * bob - 0.008) * w;
  out.waist += -2 * side * w;
  out.chest += 1.2 * Math.sin(ph - 1) * w;
  out.head += (-3.2 * Math.sin(ph - 1.3) - 1.6 * lag) * w;
  out.neckR += -1.4 * Math.sin(ph - 1.6) * w;
  out.shF += 18 * Math.cos(ph - 0.3) * w - 6 * lag * w;
  out.elF += (-14 + 10 * Math.cos(ph - 0.9)) * w;
  out.shN += -5 * Math.cos(ph - 0.3) * w;
  out.elN += 5 * Math.cos(ph - 0.3) * w;
  Y.sq += (0.02 * (1 - bob) - 0.01 * bob) * w;
  out.tilt += 5 * h;
  return hunting;
}

// ---------- the act each frame ----------
export function snowAct(o) {
  const { out, a } = o;
  const S = (a.mo.sgA ??= {});
  const mode = act(o, S);
  blendActs(out, a.sg, S, mode, Math.max(0, Math.min(0.1, a.dt ?? 0)));
  // Turning round (a.turnF, render/mobs/rig.js; the player 2026-12-09: a real turn, never a flip): she comes round
  // to face us on the way, standing straight with her feet together and her cone held up in front of her in both
  // hands, so the moment her drawing changes sides, the two sides look alike (tests/turns.test.js measures it).
  // (render/mobs/turnkit.js: standing, she brings her feet together as she comes round; walking, they keep stepping
  // till the very middle of the turn, then plant either side of her for one quick pivot)
  const f = frontPose(out, a, FRONT);
  a.sg.front = f;
  if (f > 0) {
    // (on the way, her cone hand swings in lifted forward rather than dropping to her hip)
    // (and her far arm swings out clear of her side, where it comes round in front of her coat, index.js)
    const mid = midSwing(f);
    out.shN -= 40 * mid;
    out.shF += 35 * mid;
    out.elF += 25 * mid;
    if (f > 0.5) a.sg.hands = { ...a.sg.hands, F: 'grip' };
  }
  // (her body follows the turn as it goes, not a beat behind it, and a moment after, till her arms have caught up: by
  // the time her drawing changes sides she's square to us; her hair, hat and hem still swing on behind)
  if (turnHold(S, a) && a.mo.rig) a.mo.rig.sgSnap = true;
}
// (facing us: everything level, the feet together under her, both hands up at her cone)
// (x, fx: her middle and her feet set either side of the line her drawing turns over, so nothing shifts as it does)
const FRONT = { x: -0.01, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, fxN: -0.05, fyN: 0, fxF: -0.05, fyF: 0, toeN: 0, toeF: 0, shN: 25, elN: 70, hwN: -30, shF: -25, elF: -70, hwF: 30, shrugN: 1, shrugF: 1, reachN: 0, reachF: 0, turnC: 0, turnP: 0 };
// (one act cut into by another: an attack into her last one's recovery or an idle piece, an attack ending early,
// a flinch ending into an attack: the new one eased in from where she was over a fifth of a second, never snapped;
// a flinch and her fall start as sharp as a blow lands)
const BLEND = 0.2;
const GEAR_NUM = ['sq', 'hatLift', 'hatTilt', 'umbOpen', 'umbTilt', 'flare', 'hemLift', 'hemWind', 'hang', 'coneRot'];
function blendActs(out, Y, S, mode, dt) {
  blendKit(S, mode, out, Y, dt, { names: GEAR_NUM, rest: (g) => (g === 'umbOpen' ? 1 : g === 'hang' ? 0.35 : 0), blend: BLEND });
}
// (her act this frame; returns which act it is, for blendActs)
function act({ out, m, a, t, gp }, S) {
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  const Y = (a.sg = { face: null, hands: {}, sq: 0, cone: true, ice: true, bite: 0, fx: [] });
  if (a.mo.rig) a.mo.rig.sgSnap = false;
  for (const k of ['turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift', 'hop', 'fxN', 'fyN', 'fxF', 'fyF', 'hwN', 'hwF']) out[k] ??= 0;
  if (m?.sheetFace) Y.face = m.sheetFace;
  // her rest: her cone held up in front, breathing
  const br = Math.sin(t * 2.2);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -30 + br * 1.4, elN: -74 - br, hwN: 8, shF: -4 - br * 1.6, elF: -12 + br, hwF: 0 });
  Y.sq = br * 0.012;
  if (m?.sheetPose) {
    layer(out, a, Y, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) Y.hands = m.sheetHands;
    return 'sheet';
  }
  const calm = a.calm ?? 1;
  const sway = calm * (1 - (a.walkW ?? 0));
  out.tilt += Math.sin(t * 0.8 + u) * 1.2 * sway;
  out.head += Math.sin(t * 0.6 + u) * 2.6 * sway;
  out.chest += br * 1.1;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW, Y, gp);
  if (hunt && walkW > 0.5) Y.face = 'angry';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, Y, FALL, [], D, 1);
    Y.face = 'dizzy';
    Y.ice = D < 0.1;
    if (a.mo.rig) a.mo.rig.sgSnap = true;
    if (D >= 0.1) Y.fx.push({ k: 'drop', T: D - 0.1 });
    Y.fx.push({ k: 'stars', T: D });
    return 'fall';
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    layer(out, a, Y, Hd.keys, Hd.beats, hurtAgo, 1);
    endPiece(S, now);
    S.inAtk = false;
    return `hurt${S.hurtN}`;
  }
  S.hurtLast = null;

  // an attack: winding up, or from its release (render/mobs/movekit.js: the wound-up and field clocks)
  const atk = attackClock(S, a, m, ATTACKS, POOL, { lead: LEAD });
  if (atk) {
    const { A, keys, beats, T } = atk;
    layer(out, a, Y, keys, beats, T, 1);
    if (a.mo.rig) a.mo.rig.sgSnap = true;
    if (A.cont) A.cont(T, out);
    A.fx?.(T, Y.fx);
    endPiece(S, now);
    return `atk${atk.n}`;
  }

  // an idle piece, when she's standing about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85;
  const left = m?.restUntil != null ? m.restUntil - now : Infinity;
  const ip = idlePiece(S, now, dt, { pieces: PIECES, order: IDLE_ORDER, free, left, uid: m?.uid ?? 0, pick: m?.sheetPiece ?? null });
  if (ip) {
    const { P, T, w } = ip;
    layer(out, a, Y, P.keys, P.beats, T, w);
    if (P.cont) {
      const o = {};
      for (const k of Object.keys(out)) o[k] = 0;
      P.cont(T, o);
      for (const [k, v] of Object.entries(o)) out[k] += v * w;
    }
    if (w > 0.5) P.fx?.(T, Y.fx);
  }
  return 'base';
}

// (the painter's channels: '_' keys go to a.sg, eased in by w; the rest onto the pose; a key that leaves a gear
// channel out holds where it was, a {} key sends it home to its rest)
const GEAR = { _sq: 'sq', _ht: 'hatLift', _hr: 'hatTilt', _uo: 'umbOpen', _ut: 'umbTilt', _fl: 'flare', _hl: 'hemLift', _hw: 'hemWind', _hg: 'hang', _cr: 'coneRot', _bt: 'bite' };
const GEAR_REST = { _uo: 1, _hg: 0.35 };
function layer(out, a, Y, keys, beats, T, w) {
  layerKeys(out, Y, keys, T, w, { map: GEAR, rest: GEAR_REST, add: ['sq'] });
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face) Y.face = b.face;
    if (b.hands) Y.hands = b.hands;
    if (b.ice !== undefined) Y.ice = b.ice;
  }
  if (b.snap && a.mo.rig) a.mo.rig.sgSnap = true;
}

// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.sg.fx). All soft and round, never
// spiky: snow in white puffs with a lilac shade, frost as soft pale rings and six-armed flakes with round ends, her
// syrups pink and blue.
const SNOW = '#ffffff';
const SNOW_D = '#d4dcf4';
const PINK = '#ff9cc0';
const BLUE = '#8ccdf4';
function puff(ctx, x, y, r, al = 1, col = SNOW, sh = SNOW_D) {
  if (al <= 0.01 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(x, y + r * 0.15, r * 1.05, 0, TAU);
  ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function flakeAt(ctx, x, y, r, rot, al = 1, col = '#ffffff') {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = col;
  ctx.lineWidth = r * 0.36;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}
// (a soft four-point twinkle, its points curved in)
function twinkle(ctx, x, y, r, al = 1, col = '#ffffff') {
  if (al <= 0.01 || r <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}
const FX = {
  // a happy twinkle off her ice as she licks
  yum: (ctx, f, { cone, mouth }) => {
    const p = cone ?? mouth;
    const u = clamp(f.T / 0.6, 0, 1);
    twinkle(ctx, p[0] + 3 + u * 3, p[1] - 3 - u * 5, 1.6 * Math.sin(u * Math.PI), 0.95, '#ffffff');
    twinkle(ctx, p[0] - 2 - u * 2, p[1] - 1 - u * 6, 1.1 * Math.sin(u * Math.PI), 0.8, PINK);
  },
  // the new snow landing on her cone: a soft puff
  pop: (ctx, f, { cone }) => {
    if (!cone) return;
    const u = clamp(f.T / 0.45, 0, 1);
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI * 0.95 + (i / 4) * Math.PI * 0.9;
      puff(ctx, cone[0] + Math.cos(an) * (2 + u * 5), cone[1] - 2 + Math.sin(an) * (2 + u * 4), 1.3 * (1 - u * 0.5), 1 - u);
    }
  },
  // snow kicked up where her cone digs in
  dig: (ctx, f, { cone }) => {
    if (!cone) return;
    const u = clamp(f.T / 0.42, 0, 1);
    for (let i = 0; i < 5; i++) {
      const side = i % 2 ? 1 : -1;
      const k = 1 + (i >> 1) * 0.4;
      puff(ctx, cone[0] + side * (2 + u * 6 * k), -1 - Math.sin(u * Math.PI) * 4 * k, 1.2 - u * 0.5, 1 - u);
    }
  },
  // the flake she's after, wandering down to her tongue
  flake: (ctx, f, { mouth }) => {
    const T = f.T;
    const caught = 2.92;
    const u = clamp(T / caught, 0, 1);
    const wander = Math.sin(T * 2.1) * 5 * (1 - u) + Math.sin(T * 0.9 + 1) * 3 * (1 - u);
    const x = mouth[0] + 1.6 + wander;
    const y = mouth[1] - 30 * (1 - u) - 1.2;
    flakeAt(ctx, x, y, 1.4, T * 1.3, T > caught - 0.08 ? (caught - T) / 0.08 : clamp(T / 0.3, 0, 1));
  },
  // her summer daydream: a soft sun and its warm glow over her shoulder
  sun: (ctx, f, { head }) => {
    const al = clamp(f.T / 0.4, 0, 1) * clamp((3.1 - f.T) / 0.4, 0, 1);
    if (al <= 0.01) return;
    const x = head[0] + 14;
    const y = head[1] - 16 + Math.sin(f.T * 2) * 0.8;
    ctx.save();
    ctx.globalAlpha *= al * 0.85;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
    g.addColorStop(0, 'rgba(255,236,170,0.9)');
    g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TAU);
    ctx.fill();
    // (its rays: soft round dabs turning slowly)
    for (let i = 0; i < 8; i++) {
      const an = f.T * 0.8 + (i * TAU) / 8;
      ctx.beginPath();
      ctx.arc(x + Math.cos(an) * 5.2, y + Math.sin(an) * 5.2, 0.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  },
  // the chill that ends it: a soft gust of flakes blowing past her
  chill: (ctx, f, { head }) => {
    for (let i = 0; i < 4; i++) {
      const t = f.T - i * 0.08;
      if (t < 0 || t > 0.6) continue;
      const u = t / 0.6;
      flakeAt(ctx, head[0] + 18 - u * 36, head[1] + 4 + i * 4 + Math.sin(u * 6 + i) * 2, 1.1, u * 4 + i, Math.sin(u * Math.PI) * 0.95);
    }
  },
  // the umbrella springing open: a twinkle at its top
  twinkle: (ctx, f, { hat }) => {
    const u = clamp(f.T / 0.6, 0, 1);
    twinkle(ctx, hat[0] + 8, hat[1] - 22 - u * 3, 2.2 * Math.sin(u * Math.PI), 0.95, '#fff4c4');
    twinkle(ctx, hat[0] + 13, hat[1] - 17 - u * 2, 1.4 * Math.sin(u * Math.PI), 0.85);
  },
  // Brain Freeze's shiver: little soft wavy lines either side of her head, faster and faster
  shiver: (ctx, f, { head }) => {
    const k = clamp(f.T / 0.3, 0, 1);
    ctx.save();
    ctx.globalAlpha *= 0.5 + 0.5 * k;
    ctx.strokeStyle = '#bfe4ff';
    ctx.lineWidth = 0.8;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const x = head[0] + side * (13 + i * 2.6 + Math.sin(f.T * 60 + i) * 0.6 * k);
        const y0 = head[1] - 4 + i * 3;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.bezierCurveTo(x + side * 1.4, y0 + 1.4, x - side * 1.4, y0 + 2.6, x, y0 + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  },
  // BRRR: a soft frost ring swelling out of her, flakes riding it
  burst: (ctx, f, { head }) => {
    const u = clamp(f.T / 0.7, 0, 1);
    const e = 1 - (1 - u) ** 3;
    const cx = head[0];
    const cy = head[1] + 6;
    const r = 6 + e * 26;
    ctx.save();
    ctx.globalAlpha *= 1 - u;
    const g = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
    g.addColorStop(0, 'rgba(214,236,255,0)');
    g.addColorStop(0.8, 'rgba(214,236,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.1 * (1 - u) + 0.3;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, TAU);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 8; i++) {
      const an = (i * TAU) / 8 + 0.2;
      flakeAt(ctx, cx + Math.cos(an) * r * 0.94, cy + Math.sin(an) * r * 0.94, 1.6 * (1 - u * 0.5), an + u * 3, 1 - u, i % 2 ? '#ffffff' : '#d8eeff');
    }
  },
  // Cone Toss: the syrup snowball off her cone in an arc to you, and its splash there
  toss: (ctx, f, { a, st, cone }) => {
    const T = f.T;
    const fly = 0.42;
    if (!st.toss) st.toss = cone ? [cone[0], cone[1]] : [6, -40];
    const [x0, y0] = st.toss;
    const dist = clamp(Math.abs((a.m?.target?.x ?? (a.m?.x ?? 0) + 46) - (a.m?.x ?? 0)) || 46, 28, 76);
    if (T < fly) {
      const u = T / fly;
      const at = (v) => [x0 + (dist - x0) * v, y0 + (-5 - y0) * v - Math.sin(v * Math.PI) * 18];
      // (a little trail of syrup drops behind it)
      for (let i = 3; i >= 1; i--) {
        const v = u - i * 0.06;
        if (v <= 0) continue;
        const [tx, ty] = at(v);
        ctx.save();
        ctx.globalAlpha *= 0.75 - i * 0.18;
        ctx.fillStyle = i % 2 ? PINK : BLUE;
        ctx.beginPath();
        ctx.arc(tx, ty, 1 - i * 0.18, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      const [x, y] = at(u);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(T * 9);
      puff(ctx, 0, 0, 3.6, 1, '#f7fbff', SNOW_D);
      ctx.fillStyle = PINK;
      ctx.beginPath();
      ctx.arc(0.8, -0.6, 2.2, -0.4, 2.2);
      ctx.fill();
      ctx.fillStyle = BLUE;
      ctx.beginPath();
      ctx.arc(-0.9, -0.3, 2.1, 2.4, 4.6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(-1, -1.6, 0.9, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      const u = clamp((T - fly) / 0.38, 0, 1);
      for (let i = 0; i < 9; i++) {
        const an = -Math.PI + (i / 8) * Math.PI;
        const col = i % 3 === 0 ? PINK : i % 3 === 1 ? BLUE : SNOW;
        puff(ctx, dist + Math.cos(an) * u * 10, -5 + Math.sin(an) * u * 8 + u * u * 5, (i % 3 === 2 ? 1.8 : 1.2) * (1 - u * 0.6), 1 - u, col, i % 3 === 2 ? SNOW_D : col);
      }
    }
  },

  // beaten: her ice tumbling off her cone to the ground, and little flakes circling her head
  drop: (ctx, f, { st, cone, head }) => {
    st.drop ??= cone ? [cone[0], cone[1]] : [head[0] + 8, head[1]];
    const [x0, y0] = st.drop;
    const u = clamp(f.T / 0.3, 0, 1);
    const x = x0 + 8 * u;
    const y = y0 + (-2.6 - y0) * u * u - Math.sin(u * Math.PI) * 5;
    const sq = u >= 1 ? 0.55 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 / Math.sqrt(sq), sq);
    puff(ctx, 0, 0, 3, 1, '#f7fbff', SNOW_D);
    ctx.fillStyle = PINK;
    ctx.beginPath();
    ctx.arc(1, -0.8, 2, -0.4, 2.2);
    ctx.fill();
    ctx.fillStyle = BLUE;
    ctx.beginPath();
    ctx.arc(-1, -0.4, 1.9, 2.4, 4.6);
    ctx.fill();
    ctx.restore();
  },
  stars: (ctx, f, { head }) => {
    for (let i = 0; i < 3; i++) {
      const an = f.T * 6 + (i * TAU) / 3;
      flakeAt(ctx, head[0] + Math.cos(an) * 10, head[1] - 12 + Math.sin(an) * 2.6, 1.3, an, clamp(f.T / 0.15, 0, 1));
    }
  },
};
export function snowFx(ctx, a, m, B, at) {
  if (!m) return;
  const st = (a.mo.sgFx ??= {});
  const seen = new Set();
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.sg?.fx ?? []) {
    seen.add(f.k);
    FX[f.k]?.(ctx, f, { a, st, ...at });
  }
  ctx.restore();
  // (an effect that has stopped forgets where it was left)
  for (const k of ['toss', 'drop']) if (!seen.has(k)) delete st[k];
}
export { sm, hash, track, beatAt };
