// The Lamia Staff's moves and acts (2026-12-08). Everything she does is her own, made for a lazy bathhouse attendant
// who is half serpent (the player: "dont reuse, needs to be unique and fits the character", "heavily animated, many
// frames"): her idle pieces (testing the bathwater with her tongue, a sneaky fruit milk, polishing the floor with her
// tail, warming her cold blood over the pail, a long serpent's stretch, tasting the air), her slither, her three
// attacks (Hot Ladle Flick, Pail Bonk with her tail, Rinse Cycle), her two flinches and her fall. None of the base's
// shared moves play (the rig is `solo`).
//
// Each is a track of key poses run through smoothly (Catmull-Rom: the motion flows through a key unless it's a held
// one, 'h'), many keys a second, with overshoots and settles written in, on top of the rig's springs, and beats
// that change her face, hands, pail and props. They're layered on the rig's pose each frame (lamiaAct), telling the
// painter what she holds and shows (a.lamFace, a.lamHands, a.lamPail, a.lamProp, a.lamPropAng, a.lamTongue) and
// the effects what to draw (a.lamFx, drawn by lamiaFx).
//
// Her channels: arms in degrees (sh: negative forward, positive back; the hold pose bends the elbows at 30), tilt,
// waist, chest and head in degrees (positive leans back), x and lift in body heights, tailA/B/C extra bends down
// her tail (radians), tailW the base's tail curl; '_' channels are the painter's: _tg her tongue (0 to 1), _paN
// the ladle's or bottle's turn in her hand (radians).
import { clamp } from '../bossart/kit.js';
import { TAU, sm, hash, track, beatAt, shake, curve, spring, speedOf } from '../lamiakit/anim.js';
// (which way a + tilt leans her: 1 forward)
const LEAN = 1;

export const MOVES = {};
// (her attacks' names, for her data's `moves`: none is a base move, so the base plays nothing of its own)
export const POOL = ['ladleFlick', 'pailBonk', 'rinseCycle'];

// (one quick flick of her tongue at t: out and in in a third of a second)
function flick(t) {
  if (t < 0 || t > 0.34) return 0;
  return Math.sin((t / 0.34) * Math.PI) ** 0.7;
}

// ---------- idle pieces ----------
// (the N hand free, the pail hanging from the F hand alone)
const F1 = { shF: 4, elF: -12, hwF: -6 };
// (her near hand: down into the pail hanging at her far side; up by her face, a ladle there at her lips; at her chin;
// at her obi; her far hand on her hip)
const DIP = { shN: 34, elN: -14, hwN: 10 };
const FACE = { shN: -20, elN: -150, hwN: 0 };
const GULP = { shN: 45, elN: 150, hwN: 0 };
// (her near hand over her mouth, giggling)
const GIGGLE = { shN: 40, elN: 140, hwN: 0 };
const OBI = { shN: 10, elN: 80, hwN: 0 };
const HIP = { shF: 50, elF: -110, hwF: -10 };
// (both hands hugging the pail up under her chin)
const HUG = { shN: -10, elN: 125, shF: -40, elF: -80, hwN: 0, hwF: 0 };
const PIECES = {
  // Bathwater check: dips the ladle out of the pail, tastes the steam with her tongue, YELPS (too hot), shakes it off,
  // blows on it in three puffs, tastes again, a satisfied nod, ladle back.
  temp: {
    dur: 6.4,
    keys: [
      [0, {}],
      [0.35, { head: -6, tilt: -2, ...F1, shN: 14, elN: 6 }],
      [0.7, { head: -10, tilt: -5, x: 0.01, ...F1, ...DIP }],
      [0.95, { head: -11, tilt: -6, x: 0.012, ...F1, ...DIP, shN: 38, elN: -8 }, 'h'],
      // the ladle out, swung up to her lips (its cup turning from down in the water, round toward her, up)
      [1.2, { head: -5, tilt: -2, ...F1, shN: 20, elN: -60, hwN: 0, _pbN: 1, _paN: -2.7 }],
      [1.5, { head: 1, tilt: 1, ...F1, shN: -12, elN: -128, _pbN: 1, _paN: -1.6 }],
      [1.8, { head: -2, tilt: -2, x: 0.008, ...F1, ...FACE, _pbN: 1, _paN: -1.05 }],
      // a sniff, and her tongue flicks into the steam
      [1.95, { head: -4, tilt: -3, x: 0.012, ...FACE, _pbN: 1, _paN: -1.0, chest: -2 }],
      [2.1, { head: -5, tilt: -4, x: 0.014, ...FACE, _pbN: 1, _paN: -1.0, chest: 1, _tg: 0.9 }],
      [2.2, { _tg: 0.25 }],
      [2.3, { head: -6, tilt: -4.5, x: 0.016, _tg: 1 }, 'h'],
      // too hot! the ladle held off at arm's length, her head thrown back, tongue out, tail tip shooting up
      [2.4, { head: 16, tilt: 10, x: -0.025, lift: 0.025, ...F1, shF: 12, shN: -78, elN: -40, hwN: 20, _pbN: 1, _paN: -0.2, tailC: 0.75, tailB: 0.28, _tg: 1, _td: 1.1 }],
      [2.55, { head: 11, tilt: 7, x: -0.015, lift: 0.01, shN: -72, elN: -50, _paN: -0.35, tailC: 0.6, tailB: 0.2, _tg: 0.95, _td: 1.2 }],
      [2.9, { head: 5, tilt: 3, shN: -62, elN: -70, _paN: -0.5, tailC: 0.25, _tg: 0.75, _td: 1.25 }],
      [3.1, { head: 1, tilt: 0, shN: -40, elN: -120, _paN: -0.9, tailC: 0.1, _tg: 0, _td: 0.6 }],
      // three puffs to cool it
      [3.3, { head: -3, tilt: -2, chest: 2, ...FACE, shN: -14, _pbN: 1, _paN: -1.1, _td: 0.35 }],
      [3.45, { head: -6, tilt: -4, chest: -3 }],
      [3.6, { head: -3, tilt: -2, chest: 2 }],
      [3.75, { head: -6, tilt: -4, chest: -3 }],
      [3.9, { head: -3, tilt: -2, chest: 2 }],
      [4.05, { head: -6, tilt: -4, chest: -3 }],
      // tastes again
      [4.3, { head: -5, tilt: -4, x: 0.012, ...FACE, _pbN: 1, _paN: -1.0, _tg: 0.85 }],
      [4.42, { _tg: 0.2 }],
      [4.52, { head: -5, tilt: -4, _tg: 0.9 }],
      [4.66, { head: -2, tilt: -2, _tg: 0 }],
      // just right: a pleased nod, a little wiggle
      [4.85, { head: -12, tilt: -3, x: 0.006, ...FACE, _pbN: 1, _paN: -1.1 }],
      [5.05, { head: 5, tilt: 1, lift: 0.01, waist: 2 }],
      [5.2, { head: 1, waist: -2 }],
      // back in the pail
      [5.45, { head: -4, tilt: -2, shN: 16, elN: -60, _pbN: 1, _paN: -2.7 }],
      [5.7, { head: -9, tilt: -5, ...F1, ...DIP, shN: 38, elN: -8, _pbN: 1, _paN: -3.1 }, 'h'],
      [6.0, { head: -2, tilt: -1, shN: 0, elN: 20 }],
      [6.4, {}],
    ],
    beats: [
      [0, { face: 'focus', pail: { from: 'hands', on: 'F' }, hands: { N: 'open', F: 'grip' } }],
      [0.75, { hands: { N: 'grip', F: 'grip' } }],
      [1.05, { prop: { N: 'ladle' }, ladleOut: true }],
      [1.5, { face: 'idle' }],
      [1.9, { face: 'sly' }],
      [2.33, { face: 'yelp', snap: true }],
      [2.6, { snap: false }],
      [2.95, { face: 'shock' }],
      [3.2, { face: 'blow' }],
      [4.2, { face: 'focus' }],
      [4.75, { face: 'happy' }],
      [5.65, { prop: null, ladleOut: false, face: 'idle', hands: { N: 'open', F: 'grip' } }],
      [6.1, { hands: { N: 'grip', F: 'grip' } }],
    ],
    pk: [[0, 0], [0.4, 1], [5.8, 1], [6.2, 0]],
    fx: (T, F) => {
      if (T > 1.4 && T < 5.4) F.push({ k: 'cupSteam', T, hot: T < 4.1 ? 1 : 0.5 });
      for (const t0 of [3.33, 3.63, 3.93]) if (T > t0 && T < t0 + 0.7) F.push({ k: 'puff', T: T - t0, n: t0 });
      if (T > 2.35 && T < 3.1) F.push({ k: 'hot', T: T - 2.35 });
    },
    cont: (T, o) => {
      // (she shakes the heat off her tongue, her head quick side to side)
      const s = shake(T - 2.55, 7, 3.2) * (T > 2.55 && T < 3.2 ? 1 : 0);
      o.head += s * 5;
      o.neckR += s * 4;
    },
  },
  // Fruit milk break: a look round for the Manager, sets the pail down, a bottle out of her obi, a shake, hand on hip,
  // three big gulps head back, AHH, a guilty look round, bottle hidden, pail back up.
  milk: {
    dur: 6.8,
    keys: [
      [0, {}],
      [0.3, { head: 6, neckR: -4, turnC: -0.25, chest: 2 }],
      [0.65, { head: 4, neckR: -6, turnC: -0.32, chest: 3 }, 'h'],
      [0.95, { head: -2, neckR: 4, turnC: 0.18, chest: -1 }],
      [1.2, { head: -1, neckR: 3, turnC: 0.14 }, 'h'],
      // down to set the pail on the floor in front of her
      [1.5, { tilt: -12, head: -8, lift: -0.04, x: 0.02, neckR: 0, turnC: 0, shN: -30, elN: 12, shF: -16, elF: -8 }],
      [1.72, { tilt: -16, head: -10, lift: -0.06, x: 0.025, shN: -34, elN: 4, shF: -22, elF: -2 }, 'h'],
      // up, her far hand to her hip, the near one to her obi
      [1.95, { tilt: -4, head: -4, lift: 0, ...OBI, shN: 0, shF: 30, elF: -70 }],
      [2.15, { tilt: 0, head: -2, ...OBI, ...HIP }],
      // the bottle up by her ear: a shake, shake
      [2.4, { tilt: 1, head: 3, ...FACE, ...HIP, _pbN: 1, _paN: 0.1 }],
      [2.5, { _paN: -0.3, shN: -24 }],
      [2.6, { _paN: 0.35, shN: -16 }],
      [2.7, { _paN: -0.3, shN: -24 }],
      [2.85, { tilt: 0, head: 0, ...FACE, _pbN: 1, _paN: 0 }],
      // to her lips, head back: gulp, gulp, gulp
      [3.15, { tilt: 5, waist: 3, head: 11, x: -0.01, ...GULP, ...HIP, _pbN: 1, _paN: -2.2 }],
      [3.35, { tilt: 7, waist: 4, head: 15, _paN: -2.5, lift: 0.006 }],
      [3.55, { tilt: 6, waist: 3, head: 13, lift: 0, _paN: -2.55 }],
      [3.75, { tilt: 8, waist: 4, head: 16, lift: 0.006, _paN: -2.65 }],
      [3.95, { tilt: 7, waist: 3, head: 14, lift: 0, _paN: -2.7 }],
      [4.15, { tilt: 9, waist: 5, head: 17, lift: 0.008, _paN: -2.85, tailC: 0.35 }],
      // AHH
      [4.45, { tilt: -3, waist: -2, head: -4, lift: -0.012, ...OBI, shN: -10, elN: 100, _paN: -0.4, tailC: 0.15 }],
      [4.7, { tilt: -1, waist: -1, head: 2, lift: 0.004, chest: -2, _paN: -0.1 }],
      // a guilty look round, the bottle back in her obi
      [4.95, { head: 5, neckR: -5, turnC: -0.3 }],
      [5.25, { head: -1, neckR: 3, turnC: 0.1, ...OBI, _paN: -1.5 }],
      [5.4, { ...OBI, shN: 14 }, 'h'],
      // and the pail back up
      [5.75, { tilt: -12, head: -8, lift: -0.04, x: 0.02, shN: -30, elN: 12, shF: -16, elF: -8, turnC: 0, neckR: 0 }],
      [5.95, { tilt: -16, head: -10, lift: -0.06, x: 0.025, shN: -34, elN: 4, shF: -22, elF: -2 }, 'h'],
      [6.35, { tilt: 2, head: 2, lift: 0.006 }],
      [6.8, {}],
    ],
    beats: [
      [0, { face: 'peek', pail: { from: 'hands', on: 'floor', x: 9 } }],
      [0.9, { face: 'sly' }],
      [1.4, { face: 'focus' }],
      [1.75, { hands: { N: 'open', F: 'open' } }],
      [2.0, { face: 'grin', hands: { N: 'grip', F: 'rest' } }],
      [2.12, { prop: { N: 'milk' } }],
      [3.0, { face: 'bliss' }],
      [4.3, { face: 'ahh' }],
      [4.85, { face: 'peek' }],
      [5.35, { prop: null, hands: { N: 'open', F: 'rest' }, face: 'sly' }],
      [5.7, { face: 'focus', hands: { N: 'open', F: 'open' } }],
      [5.95, { hands: { N: 'grip', F: 'grip' } }],
      [6.1, { face: 'idle' }],
    ],
    pk: [[0, 0], [1.4, 0], [1.72, 1], [5.95, 1], [6.35, 0]],
    fx: (T, F) => {
      if (T > 4.3 && T < 5.4) F.push({ k: 'sigh', T: T - 4.3 });
      for (const t0 of [3.3, 3.7, 4.1]) if (T > t0 && T < t0 + 0.35) F.push({ k: 'gulp', T: T - t0 });
    },
    cont: (T, o) => {
      // (a happy little wiggle with the bottle)
      const w = T > 2.3 && T < 2.9 ? Math.sin((T - 2.3) * 16) * sm((T - 2.3) / 0.15) * sm((2.9 - T) / 0.15) : 0;
      o.x += w * 0.008;
      o.waist += w * 3;
    },
  },
  // Floor polish: a smudge behind her! She looks back over her shoulder and scrubs it with her tail's tip, fast; checks
  // it; a sparkle; she leans back to admire it... and her tail slips on the shine: a wobble, arms up, saved, a
  // sheepish grin.
  polish: {
    dur: 6.4,
    keys: [
      [0, {}],
      [0.4, { head: -8, neckR: -6, turnC: -0.35, chest: 3, tilt: 2, tailC: 0.1, tailB: 0.02 }],
      [0.7, { head: -12, neckR: -8, turnC: -0.45, chest: 4, tilt: 3, tailC: 0.14, tailB: 0.04, tailA: 0 }, 'h'],
      // scrub scrub (the tip's quick rubbing is cont's)
      [2.6, { head: -11, neckR: -8, turnC: -0.45, chest: 4, tilt: 3, tailC: 0.14, tailB: 0.04, tailA: 0 }],
      // looks at it close
      [2.9, { head: -16, neckR: -10, turnC: -0.5, chest: 6, tilt: 5, tailC: 0.2, tailB: 0.04 }],
      [3.3, { head: -15, neckR: -9, turnC: -0.48, chest: 6, tilt: 5 }, 'h'],
      // admires it, leaning back
      [3.6, { head: 6, neckR: -2, turnC: -0.2, chest: 2, tilt: 8, x: -0.02, tailC: 0.2 }],
      [3.85, { head: 8, tilt: 10, x: -0.03, chest: 2 }, 'h'],
      // and slips!
      [4.0, { head: 16, tilt: 20, x: -0.07, lift: -0.02, turnC: 0, neckR: 0, shN: -120, elN: -40, shF: -110, elF: 30, hwN: -20, hwF: 20, tailC: 0.8, tailB: 0.4, tailA: 0.1 }],
      [4.12, { head: -10, tilt: -10, x: 0.05, lift: 0.01, shN: -150, elN: -20, shF: -140, elF: 10, tailC: -0.5, tailB: -0.2 }],
      [4.26, { head: 10, tilt: 12, x: -0.04, shN: -110, elN: -60, shF: -100, elF: 50, tailC: 0.5, tailB: 0.2 }],
      [4.4, { head: -6, tilt: -6, x: 0.025, shN: -130, elN: -30, shF: -120, elF: 20, tailC: -0.3 }],
      [4.55, { head: 4, tilt: 4, x: -0.012, shN: -90, elN: -20, shF: -80, elF: 10, tailC: 0.15 }],
      [4.72, { head: -2, tilt: -1, x: 0.004, shN: -60, elN: 0, shF: -50, elF: 0, tailC: -0.05 }],
      // phew: sheepish
      [5.0, { head: -6, tilt: -3, lift: -0.012, shN: -30, elN: 20, shF: -20, elF: -10 }],
      [5.4, { head: 3, tilt: 0, lift: 0.004, neckR: 4 }],
      [5.9, { head: 0, neckR: 0 }],
      [6.4, {}],
    ],
    beats: [
      [0, { face: 'focus' }],
      [0.35, { face: 'peek' }],
      [1.1, { face: 'focus' }],
      [2.8, { face: 'sly' }],
      [3.45, { face: 'happy' }],
      [3.92, { face: 'shock', snap: true }],
      [4.8, { face: 'grin', snap: false }],
      [5.6, { face: 'sly' }],
      [6.1, { face: 'idle' }],
    ],
    fx: (T, F) => {
      if (T > 0.7 && T < 2.6) F.push({ k: 'suds', T: T - 0.7 });
      if (T > 3.2 && T < 4.6) F.push({ k: 'shine', T: T - 3.2 });
      if (T > 4.0 && T < 4.9) F.push({ k: 'skid', T: T - 4.0 });
    },
    cont: (T, o) => {
      // (her tail's tip rubbing fast, and her body bobbing with the effort)
      const on = sm((T - 0.7) / 0.2) * sm((2.6 - T) / 0.2);
      o.tailC += Math.sin(T * 9 * TAU) * 0.2 * on;
      o.tailB += Math.sin(T * 9 * TAU - 0.8) * 0.04 * on;
      o.lift += Math.abs(Math.sin(T * 9 * TAU)) * 0.004 * on;
      o.waist += Math.sin(T * 4.5 * TAU) * 1.5 * on;
    },
  },
  // Cold-blooded: a shiver starts, shoulders up, her tail curls in round her; the hot pail up to her face, cheek over
  // the steam, eyes shut in bliss, a slow sway, two contented flicks of her tongue; the pail down, the tail uncurls.
  chill: {
    dur: 6.0,
    keys: [
      [0, {}],
      [0.4, { shrugN: 7, shrugF: 7, head: -4, tilt: -2, lift: -0.01, tailW: 0.35, tailC: 0.3 }],
      [0.9, { shrugN: 9, shrugF: 9, head: -6, tilt: -3, lift: -0.016, tailW: 0.7, tailC: 0.5, tailB: 0.15 }],
      [1.3, { shrugN: 9, shrugF: 9, head: -6, shN: -16, elN: 70, shF: -20, elF: -50, tailW: 0.8, tailC: 0.55, tailB: 0.18, _lv: 0.5 }],
      [1.7, { shrugN: 5, shrugF: 5, head: -10, tilt: -4, x: 0.008, ...HUG, tailW: 0.85, _lv: 1 }],
      [2.0, { head: -12, tilt: -5, x: 0.01, ...HUG, shN: -8, elN: 128 }, 'h'],
      [3.0, { head: -9, tilt: -4, x: 0.006, neckR: 5, ...HUG }],
      [4.0, { head: -11, tilt: -5, x: 0.008, neckR: -4, ...HUG, shN: -8, elN: 128, tailC: 0.7 }],
      [4.4, { head: -9, tilt: -4, neckR: 0, ...HUG }],
      // down again, the tail uncurling past its rest and back
      [4.9, { head: -2, tilt: 0, x: 0, shrugN: 0, shrugF: 0, shN: -14, elN: 30, shF: 14, elF: -30, tailW: 0.1, tailC: -0.1, tailB: -0.04, _lv: 0 }],
      [5.25, { head: 2, tilt: 1, lift: 0.006, tailW: -0.06, tailC: 0.1 }],
      [5.6, { head: 0, tilt: 0, lift: 0, tailW: 0, tailC: 0 }],
      [6.0, {}],
    ],
    beats: [
      [0, { face: 'cold' }],
      [1.6, { face: 'lid2' }],
      [1.9, { face: 'bliss' }],
      [4.6, { face: 'happy' }],
      [5.4, { face: 'idle' }],
    ],
    fx: (T, F) => {
      if (T > 1.6 && T < 4.6) F.push({ k: 'faceSteam', T: T - 1.6 });
    },
    cont: (T, o) => {
      // (the shiver, fading as she warms)
      const sh = sm(T / 0.3) * (1 - sm((T - 1.6) / 0.8));
      o.x += Math.sin(T * 17 * TAU) * 0.004 * sh;
      o.shrugN += Math.sin(T * 17 * TAU + 1) * 2 * sh;
      o.shrugF += Math.sin(T * 17 * TAU + 2) * 2 * sh;
      // (a slow happy sway as she warms, and two flicks of her tongue)
      const sw = sm((T - 2) / 0.5) * sm((4.4 - T) / 0.4);
      o.x += Math.sin((T - 2) * 1.6) * 0.012 * sw;
      o.waist += Math.sin((T - 2) * 1.6 - 0.6) * 2.5 * sw;
      o.tailC += Math.sin((T - 2) * 3.2) * 0.12 * sw;
      o._tg = Math.max(o._tg ?? 0, flick(T - 2.9), flick(T - 3.6));
    },
  },
  // A serpent's stretch: the pail let down to hang from one hand, the other arm reaching up and over her head, up on
  // her coils, arched back, her tail stretched out long with its tip trembling, a big yawn; then down in a happy flop.
  stretch: {
    dur: 4.4,
    keys: [
      [0, {}],
      [0.35, { lift: -0.02, tilt: -4, head: -4, ...F1, shN: -30, elN: 20 }],
      [0.8, { lift: 0.05, tilt: 7, waist: 4, chest: 3, head: 12, ...F1, shF: 10, shN: -148, elN: 14, hwN: 26, tailW: -0.15, tailC: -0.1, tailB: -0.06 }],
      [1.1, { lift: 0.06, tilt: 9, waist: 6, chest: 4, head: 16, shN: -155, elN: 22, hwN: 32 }],
      [2.1, { lift: 0.058, tilt: 8, waist: 6, chest: 4, head: 15, shN: -153, elN: 20 }],
      // flop
      [2.45, { lift: -0.03, tilt: -5, waist: -3, chest: -2, head: -8, shN: -40, elN: 10, hwN: 0, tailW: 0.05, tailC: 0.1, tailB: 0 }],
      [2.7, { lift: 0.008, tilt: 1, waist: 0, chest: 0, head: 2, ...F1, shN: -6, elN: 18 }],
      [3.0, { lift: -0.006, tilt: -1, head: -2 }],
      [3.5, { lift: 0, tilt: 0, head: 0, ...DIP }, 'h'],
      [3.9, { shN: -14, elN: 30, shF: 14, elF: -30 }],
      [4.4, {}],
    ],
    beats: [
      [0, { face: 'lid2', pail: { from: 'hands', on: 'F' }, hands: { N: 'open', F: 'grip' } }],
      [0.7, { face: 'yawn' }],
      [2.25, { face: 'bliss' }],
      [3.3, { face: 'idle' }],
      [3.45, { hands: { N: 'grip', F: 'grip' } }],
    ],
    pk: [[0, 0], [0.35, 1], [3.5, 1], [3.95, 0]],
    cont: (T, o) => {
      const on = sm((T - 0.9) / 0.2) * sm((2.2 - T) / 0.15);
      o.tailC += Math.sin(T * 13 * TAU) * 0.06 * on;
      o.shN += Math.sin(T * 11 * TAU) * 2 * on;
      o.hwN += Math.sin(T * 7 * TAU) * 6 * on;
    },
  },
  // Tasting the air: chin up, three flicks of her tongue, a sly look your way.
  taste: {
    dur: 2.2,
    keys: [
      [0, {}],
      [0.3, { head: 9, neckR: -3, tilt: 2 }],
      [1.3, { head: 10, neckR: 2, tilt: 2 }],
      [1.6, { head: -2, neckR: 0, tilt: 0 }],
      [2.2, {}],
    ],
    beats: [
      [0, { face: 'lid2' }],
      [1.4, { face: 'sly' }],
      [2.0, { face: 'idle' }],
    ],
    cont: (T, o) => {
      o._tg = Math.max(o._tg ?? 0, flick(T - 0.4), flick(T - 0.75), flick(T - 1.1));
    },
  },
};
const IDLE_ORDER = ['temp', 'polish', 'milk', 'stretch', 'chill', 'taste'];

// ---------- attacks ----------
// Each runs from its release (T 0, when the blow lands: in the field the hit is the touch) to 1.7 s, the rig's
// whole attack window; `antic` seconds of wind-up before, where a monster winds up (dungeons, bosses' adds).
const LEAD = 0.16;
const ATTACKS = {
  // Hot Ladle Flick: the ladle whipped out of the pail and flicked overarm, a scalding arc of bathwater flying ahead;
  // the follow-through, a twirl of the ladle in her fingers, a cooling puff on it, back in the pail.
  ladleFlick: {
    antic: 0.55,
    keys: [
      [-0.55, {}],
      [-0.4, { head: -6, tilt: -3, ...F1, shN: 0, elN: 10, hwN: 20 }],
      [-0.25, { head: 2, tilt: 4, ...F1, shN: 30, elN: -80, hwN: -10 }],
      [0, { head: 6, tilt: 10, x: -0.03, ...F1, shF: 20, shN: 70, elN: -130, hwN: -30, _paN: 0.4, tailC: 0.5, tailB: 0.2 }, 'h'],
      [0.07, { head: -4, tilt: -6, x: 0.03, shN: -60, elN: -60, hwN: 10, _paN: -0.2, tailC: 0.1 }],
      [0.13, { head: -8, tilt: -12, x: 0.05, shN: -125, elN: -10, hwN: 40, _paN: -0.9, tailC: -0.5, tailB: -0.2 }],
      [0.22, { head: -6, tilt: -10, x: 0.045, shN: -112, elN: 4, hwN: 30, _paN: -0.7, tailC: -0.35 }],
      [0.4, { head: -2, tilt: -4, x: 0.02, shN: -70, elN: 10, hwN: 10, _paN: -0.3, tailC: 0.1 }],
      [0.6, { head: 2, tilt: 1, x: 0, shN: -50, elN: -60, hwN: 0, _paN: 0 }],
      // the twirl
      [0.95, { head: 3, tilt: 2, shN: -54, elN: -70, _paN: TAU }],
      [1.05, { head: 1, tilt: 1, shN: -50, elN: -90, _paN: TAU - 0.2 }],
      // a cooling puff
      [1.2, { head: -4, tilt: -2, chest: -2, shN: -54, elN: -104, _paN: TAU - 0.4 }],
      [1.32, { head: -2, tilt: -1, chest: 1 }],
      // back in the pail
      [1.5, { head: -6, tilt: -3, ...F1, shN: 2, elN: 8, hwN: 18, _paN: TAU }, 'h'],
      [1.7, {}],
    ],
    beats: [
      [-0.55, { face: 'grin', pail: { from: 'hands', on: 'F' } }],
      [-0.42, { prop: { N: 'ladle' }, ladleOut: true }],
      [0.6, { face: 'sly' }],
      [1.15, { face: 'blow' }],
      [1.4, { face: 'sly' }],
      [1.5, { prop: null, ladleOut: false }],
    ],
    // (in the field there's no wind-up: the ladle's out at once)
    field: [[-1, { prop: { N: 'ladle' }, ladleOut: true, face: 'grin', pail: { from: 'hands', on: 'F' } }]],
    pk: [[-0.55, 0], [-0.3, 1], [1.5, 1], [1.7, 0]],
    fx: (T, F) => {
      if (T > 0.1 && T < 1.0) F.push({ k: 'arc', T: T - 0.1 });
      if (T > 1.18 && T < 1.7) F.push({ k: 'puff', T: T - 1.18, n: 9 });
    },
  },
  // Pail Bonk: the pail swung up over her head in both hands as she coils down low on her tail, then she springs up off
  // her coils and brings it down BONK in front of her (a slosh and a burst of steam); a giggle behind her hand.
  pailBonk: {
    antic: 0.6,
    keys: [
      [-0.6, {}],
      [-0.35, { tilt: 3, head: 3, lift: -0.02, shN: -90, elN: -20, shF: -80, elF: 10, tailW: 0.2, tailC: 0.3 }],
      // coiled down, the pail high
      [0, { tilt: 9, head: 10, lift: -0.06, x: -0.02, shN: -165, elN: 8, shF: -160, elF: -8, tailW: 0.55, tailB: 0.2, tailC: 0.7 }, 'h'],
      // up off her coils
      [0.08, { tilt: 4, head: 6, lift: 0.08, x: 0, shN: -170, elN: 4, shF: -166, elF: -4, tailW: -0.1, tailB: -0.08, tailC: -0.1 }],
      // BONK
      [0.18, { tilt: -16, head: -12, lift: -0.02, x: 0.07, shN: -48, elN: 6, shF: -40, elF: -6, tailW: 0.1, tailC: 0.5, tailB: 0.15 }, 'h'],
      [0.28, { tilt: -11, head: -6, lift: 0.012, x: 0.06, shN: -54, elN: 10, shF: -46, elF: -10, tailC: 0.3 }],
      [0.42, { tilt: -6, head: -2, lift: 0, x: 0.04, shN: -40, elN: 14, shF: -30, elF: -14, tailC: 0.1 }],
      // a giggle behind her hand, the pail let down to hang from the other
      [0.62, { tilt: -1, head: 4, x: 0.02, ...F1, ...GIGGLE }],
      [1.05, { tilt: 0, head: 3, x: 0.01, ...GIGGLE }],
      [1.3, { tilt: -2, head: -4, ...F1, ...DIP }, 'h'],
      [1.5, { tilt: 0, head: 0, shN: -14, elN: 30, shF: 14, elF: -30 }],
      [1.7, {}],
    ],
    beats: [
      [-0.6, { face: 'grin' }],
      [0.05, { face: 'angry', snap: true }],
      [0.4, { face: 'grin', snap: false }],
      [0.5, { face: 'happy', pail: { from: 'hands', on: 'F' }, hands: { N: 'rest', F: 'grip' } }],
      [1.2, { face: 'sly', hands: { N: 'open', F: 'grip' } }],
      [1.3, { hands: { N: 'grip', F: 'grip' } }],
    ],
    field: [[-1, { face: 'grin' }]],
    // (the pail tipped forward, bottom first, as it comes down)
    pail: [[-0.6, 0], [0, 0.25], [0.08, 0.15], [0.18, -0.55], [0.3, -0.35], [0.5, 0]],
    pk: [[0.4, 0], [0.62, 1], [1.3, 1], [1.5, 0]],
    fx: (T, F) => {
      if (T > 0.18 && T < 1.05) F.push({ k: 'bonk', T: T - 0.18 });
    },
    cont: (T, o) => {
      // (the giggle: her shoulders bobbing)
      const on = sm((T - 0.6) / 0.1) * sm((1.1 - T) / 0.1);
      o.lift += Math.abs(Math.sin((T - 0.6) * 9 * Math.PI)) * 0.008 * on;
      o.shrugN += Math.abs(Math.sin((T - 0.6) * 9 * Math.PI)) * 5 * on;
      o.shrugF += Math.abs(Math.sin((T - 0.6) * 9 * Math.PI)) * 5 * on;
    },
  },
  // Rinse Cycle: she coils round and whirls, the pail swung round at arm's length, a ring of soapy hot water spun off
  // it and bubbles everywhere; her tail sweeping the floor round her; dizzy, she steadies.
  rinseCycle: {
    antic: 0.5,
    keys: [
      [-0.5, {}],
      [-0.25, { tilt: -6, head: -6, lift: -0.03, turnC: 0.5, turnP: 0.3, shN: 20, elN: 40, shF: 40, elF: -40, tailW: 0.3, tailC: 0.4 }],
      [0, { tilt: -8, head: -8, lift: -0.04, turnC: 0.7, turnP: 0.45, shN: 40, elN: 30, shF: 60, elF: -30, tailW: 0.4, tailC: 0.5 }, 'h'],
      [0.1, { tilt: 4, head: 2, lift: 0.02, turnC: -0.2, turnP: -0.1, shN: -80, elN: 0, shF: -70, elF: 0, tailA: 0.1, tailB: -0.3, tailC: -0.5 }],
      [0.2, { tilt: 6, head: 6, lift: 0.03, turnC: -0.8, turnP: -0.5, shN: -130, elN: -10, shF: -120, elF: 10, tailA: 0.15, tailB: 0.3, tailC: 0.6 }],
      [0.3, { tilt: 2, head: -2, lift: 0.025, turnC: 0.6, turnP: 0.35, shN: -60, elN: 10, shF: -40, elF: -10, tailA: 0.05, tailB: -0.4, tailC: -0.6 }],
      [0.4, { tilt: 6, head: 6, lift: 0.03, turnC: -0.8, turnP: -0.5, shN: -130, elN: -10, shF: -120, elF: 10, tailA: 0.15, tailB: 0.3, tailC: 0.6 }],
      [0.5, { tilt: 2, head: -2, lift: 0.02, turnC: 0.5, turnP: 0.3, shN: -60, elN: 10, shF: -40, elF: -10, tailB: -0.3, tailC: -0.5 }],
      [0.62, { tilt: 5, head: 4, lift: 0.02, turnC: -0.6, turnP: -0.35, shN: -110, elN: -6, shF: -100, elF: 6, tailB: 0.2, tailC: 0.4 }],
      // slowing, dizzy
      [0.8, { tilt: -2, head: -4, lift: 0, turnC: 0.25, turnP: 0.12, shN: -40, elN: 20, shF: -30, elF: -20, tailB: -0.1, tailC: -0.2 }],
      [1.0, { tilt: 3, head: 6, x: 0.01, turnC: -0.15, shN: -30, elN: 26, shF: 0, elF: -26, tailC: 0.15 }],
      [1.2, { tilt: -2, head: -4, x: -0.01, turnC: 0.08, tailC: -0.1 }],
      [1.4, { tilt: 1, head: 2, x: 0, turnC: 0, turnP: 0, tailC: 0.04 }],
      [1.7, {}],
    ],
    beats: [
      [-0.5, { face: 'grin' }],
      [0.05, { face: 'happy', snap: true }],
      [0.75, { face: 'beaten', snap: false }],
      [1.3, { face: 'sly' }],
    ],
    field: [[-1, { face: 'happy', snap: true }]],
    pail: [[-0.5, 0], [0, 0.25], [0.1, -0.5], [0.2, -1.1], [0.3, -0.3], [0.4, -1.1], [0.5, -0.3], [0.62, -0.9], [0.8, -0.1], [1.0, 0]],
    fx: (T, F) => {
      if (T > 0.05 && T < 1.4) F.push({ k: 'whirl', T: T - 0.05 });
    },
  },
};

// ---------- her flinches and her fall ----------
const HURTS = [
  // scalded and stung: thrown back, the pail sloshing, her tail's tip shooting straight up; then a huff
  {
    keys: [
      [0, { tilt: 14, head: 16, x: -0.05, lift: 0.01, shN: -40, elN: 10, shF: -30, elF: -10, tailC: 0.9, tailB: 0.4, tailA: 0.05 }],
      [0.12, { tilt: 9, head: 8, x: -0.035, lift: 0, shN: -30, elN: 20, shF: -10, elF: -20, tailC: 0.7, tailB: 0.3 }],
      [0.3, { tilt: -4, head: -6, x: 0.01, shN: -18, elN: 34, tailC: -0.2, tailB: -0.05 }],
      [0.48, { tilt: 2, head: 4, x: 0, shN: -12, elN: 28, tailC: 0.15 }],
      [0.62, { tilt: -2, head: -3, chest: -3 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.5, { face: 'angry', snap: false }]],
    fx: (T, F) => T < 0.6 && F.push({ k: 'slosh', T }),
  },
  // clutching the pail to her chest to keep it safe, curling in, tail coiling up, eyes shut; a peek
  {
    keys: [
      [0, { tilt: -10, head: -14, lift: -0.04, x: -0.03, shN: -40, elN: 90, shF: -30, elF: -90, hwN: 30, hwF: -30, tailW: 0.6, tailC: 0.6 }],
      [0.18, { tilt: -12, head: -16, lift: -0.05, x: -0.035, tailW: 0.7, tailC: 0.7 }],
      [0.45, { tilt: -8, head: -10, lift: -0.035, x: -0.02, tailW: 0.5, tailC: 0.4 }],
      [0.65, { tilt: -2, head: 0, lift: -0.005, shN: -20, elN: 40, shF: 10, elF: -40, tailW: 0.1, tailC: 0.05 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.5, { face: 'peek', snap: false }]],
  },
];
// Beaten (the half second the game keeps her): knocked back, the pail flying up out of her hands, spinning, her tail
// curling up as she flops over backwards, dizzy.
const FALL = [
  [0, { tilt: 16, head: 18, x: -0.04, lift: 0.02, shN: -150, elN: -20, shF: -140, elF: 20, hwN: -20, hwF: 20, tailW: 0.4, tailC: 0.8 }],
  [0.14, { tilt: 40, head: 26, x: -0.08, lift: 0.01, shN: -170, elN: -30, shF: -160, elF: 30, tailW: 0.8, tailC: 1.1, tailB: 0.3 }],
  [0.28, { tilt: 70, head: 20, x: -0.14, lift: -0.06, shN: -120, elN: 20, shF: -100, elF: -20, tailW: 1.2, tailC: 1.4, tailB: 0.5 }],
  [0.36, { tilt: 78, head: 12, x: -0.15, lift: -0.08, shN: -100, elN: 30, shF: -80, elF: -30, tailW: 1.3, tailC: 1.5 }],
  [0.5, { tilt: 76, head: 14, x: -0.15, lift: -0.08, shN: -104, elN: 26, tailW: 1.25, tailC: 1.45 }],
];

// ---------- her slither, on top of the base's ----------
// Her glide (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot"; then "the shoulder
// and arms shouldn't move as much"; then, held stock still, "fully stiff and static, needs so much more polish and make
// it fluid"). The motion is a snake's, never a walker's: her tail slides through bends that stay put on the floor
// (index.js), and each bend she passes flows up her body as a wave that dies out on the way: the hips turn and roll
// with it, the waist answers a beat later, the chest barely, the shoulders all but still, the head held level on the
// way she goes. All of it is locked to where she is on the floor, not to the clock, so it slows as she slows and holds
// when she stops. On top, her weight: setting off she sinks back a touch before leaning in, the pail swinging back in
// her hands; pulling up she tips on past and settles, the pail swinging on; turning, her body twists through and
// settles. Hunting you: lower, leaning in, the pail eased out, her head level on you, her waves tighter and quicker.
// (a bend's length on the floor in game px: index.js's GLIDE.len, 120 design units of K/3, K = 0.6875)
const BEND = (120 * 0.6875) / 3;
function walkLayer(out, a, m, w) {
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) || (m?.tauntUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const S = (a.mo.lamA ??= {});
  const dt = a.dt ?? 0;
  const dir = m?.dir ?? 1;
  // (stirred up eases in with a little overshoot: she drops into the hunt and rises out of it)
  const hk = spring(S, 'hk', hunting, dt, 30, 0.62);
  const h = w * clamp(hk, -0.2, 1.2);
  const c = w * (1 - clamp(hk, 0, 1));
  // how fast she goes, the way she faces (0 standing, 1 her usual glide, more hunting)
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / 30, -0.5, 1.8);
  // her weight: a lean that runs after her speed and overshoots it; `lag` is how far behind it is (setting off it's
  // behind, so the pail swings back; pulling up it runs on, so the pail swings on)
  const lean = spring(S, 'lean', go, dt, 38, 0.42);
  const lag = lean - go;
  // turning round: her body twists through and settles
  if (S.dirWas != null && S.dirWas !== dir) S.twist = { v: 1, d: 0 };
  S.dirWas = dir;
  const tw = spring(S, 'twist', 0, dt, 26, 0.38);

  // the wave from her bends, by where she is on the floor (her hips meet a new bend every BEND px)
  const ph = TAU * ((m?.x ?? 0) * dir) / BEND;
  const wv = w * (0.75 + 0.35 * h);
  const s0 = Math.sin(ph);
  const s1 = Math.sin(ph - 0.7);
  const s2 = Math.sin(ph - 1.4);
  const s3 = Math.sin(ph - 2.1);
  out.turnP += 0.16 * s0 * wv;
  out.pelvis += 2.6 * s0 * wv;
  out.waist += -2.2 * s1 * wv;
  out.chest += 0.7 * s2 * wv;
  out.turnC += -0.07 * s2 * wv;
  out.x += 0.006 * s1 * wv;
  // (the shoulders answer the waist the least: one a hair up as the other comes down)
  out.shrugN += 0.9 * s3 * wv;
  out.shrugF += -0.9 * s3 * wv;
  // (her head held level: it gives back most of what the body under it does, a beat late)
  out.head += (-2.6 * s0 + 2.2 * s1 - 0.7 * s2) * 0.6 * wv + 0.8 * Math.sin(ph - 2.8) * wv;
  out.neckR += 0.9 * Math.sin(ph - 2.4) * wv;
  // (the pail rides the wave a beat behind her hands, both arms together, the wrists trailing it)
  out.shN += 1.6 * s3 * wv;
  out.shF += 1.6 * s3 * wv;
  out.elN += -1.2 * Math.sin(ph - 2.6) * wv;
  out.elF += 1.2 * Math.sin(ph - 2.6) * wv;
  out.hwN += 3 * Math.sin(ph - 3) * wv;
  out.hwF += -3 * Math.sin(ph - 3) * wv;

  // her weight, always (so a stop settles after the glide has gone): leaning with her speed, the pail swinging
  // against it, the head steadied against the lean
  out.tilt += LEAN * (2.2 * lean + 3.2 * lag);
  out.head += -LEAN * (1.4 * lean + 2.2 * lag);
  out.waist += LEAN * 1.6 * lag;
  out.shN += -9 * lag;
  out.shF += -9 * lag;
  out.elN += -6 * lag;
  out.elF += 6 * lag;
  out.hwN += -8 * lag;
  out.hwF += 8 * lag;
  // (the twist turning round: her hips come round first, her chest after)
  out.turnP += 0.32 * tw;
  // (her painter shows no turnC/turnP: what you see is her waist pivoting through it and her head leading)
  out.waist += 3 * tw;
  const twC = spring(S, 'twistC', tw, dt, 40, 0.5);
  out.head += -2.4 * twC;
  out.turnC += -0.22 * twC;
  out.tilt += -LEAN * 2 * Math.abs(tw);

  // going about: upright, chin a touch up; hunting you: low and leaning in, the pail eased out in front
  // (a + tilt leans her forward: measured, chin against her floor point)
  out.tilt += LEAN * (-1 * c + 4 * h);
  out.head += -LEAN * (-1.5 * c + 3 * h);
  out.chest += 1 * h;
  out.shN += -9 * h;
  out.shF += -7 * h;
  out.elN += -8 * h;
  out.elF += 8 * h;
  return w > 0.01 ? hunting : 0;
}

// ---------- the act each frame ----------
export function lamiaAct({ out, m, a, t }) {
  const S = (a.mo.lamA ??= {});
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  a.lamFace = null;
  a.lamHands = { N: 'grip', F: 'grip' };
  a.lamPail = { on: 'hands', full: true };
  a.lamProp = null;
  a.lamPropAng = null;
  a.lamPropAbs = null;
  a.lamTongueDir = 0.35;
  a.lamTongue = 0;
  a.lamFx = [];
  if (a.mo.rig) a.mo.rig.lamSnap = false;
  for (const k of ['tailA', 'tailB', 'tailC', 'tailW', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'head', 'x', 'lift']) out[k] ??= 0;
  // (sheets and checks can set a face: m.sheetFace)
  if (m?.sheetFace) a.lamFace = m.sheetFace;

  // her rest: the pail held in front, breathing, a slow lazy shift of her weight, her tail's tip idly curling
  const br = Math.sin(t * 1.5);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: -14 + br * 1.5, elN: 30 - br, shF: 14 - br * 1.5, elF: -30 + br, hwN: 18, hwF: -18 });
  // (sheets and checks can pose her: m.sheetPose, its hands, pail and held props)
  if (m?.sheetPose) {
    layer(out, a, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetHands) a.lamHands = m.sheetHands;
    if (m.sheetPail) a.lamPail = m.sheetPail;
    if (m.sheetProp) a.lamProp = m.sheetProp;
    return;
  }
  const calm = a.calm ?? 1;
  // (her lazy weight shift is a standing thing: gliding, her upper body rides still)
  const sway = calm * (1 - (a.walkW ?? 0));
  out.x += Math.sin(t * 0.7 + u) * 0.01 * sway;
  out.tilt += Math.sin(t * 0.7 + u - 0.6) * 1.6 * sway;
  out.head += Math.sin(t * 0.53 + u) * 2.4 * sway;
  out.neckR += Math.sin(t * 0.41 + u * 2) * 2 * sway;
  out.chest += br * 0.8;
  out.tailC += Math.sin(t * 0.9 + u) * 0.12 * calm;
  out.tailB += Math.sin(t * 0.9 + u - 0.8) * 0.05 * calm;

  const walkW = a.walkW ?? 0;
  const hunt = walkLayer(out, a, m, walkW);
  if (hunt && walkW > 0.5) a.lamFace = 'grin';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, FALL, [], D, 1);
    a.lamFace = 'beaten';
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    // (the pail thrown up out of her hands, spinning, water flying)
    a.lamPail = { from: 'hands', on: 'free', k: sm(D / 0.08), full: D < 0.1, c: [-8 - D * 50, -44 - Math.sin(Math.min(1, D / 0.5) * Math.PI) * 22], ang: D * 12, arc: 0 };
    a.lamFx.push({ k: 'spill', T: D });
    return;
  }

  // a flinch (her two, in turn)
  const hurtAgo = a.hurtAgo ?? 9;
  if (hurtAgo < 0.9) {
    if (S.hurtLast == null || hurtAgo < S.hurtLast) S.hurtN = (S.hurtN ?? (m?.uid ?? 0)) + 1;
    S.hurtLast = hurtAgo;
    const Hd = HURTS[S.hurtN % HURTS.length];
    layer(out, a, Hd.keys, Hd.beats, hurtAgo, 1);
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
    // (no wind-up, in the field, where the touch is the hit: a quick one of her own is played in the move's first
    // moment instead, LEAD seconds, so the blow still snaps back before it whips through)
    const T = ph.since >= 0 ? ph.since - (S.wound ? 0 : LEAD) : -(1 - ph.antic) * A.antic;
    const beats = S.wound ? A.beats : [...(A.field ?? []), ...A.beats.filter(([bt]) => bt > 0)].sort((p, q) => p[0] - q[0]);
    layer(out, a, A.keys, beats, T, 1, A, S.wound);
    if (a.mo.rig) a.mo.rig.lamSnap = true;
    if (A.cont) {
      const o = {};
      for (const k of Object.keys(out)) o[k] = 0;
      A.cont(T, o);
      for (const [k, v] of Object.entries(o)) out[k] += v;
    }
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
    // (anything else coming up, a walk, a fight: she lets the piece go, fading it out)
    if (!free) S.going = false;
    S.w = S.going ? 1 : Math.max(0, S.w - dt / 0.3);
    if (T >= P.dur || S.w <= 0) endPiece(S, now);
    else {
      const w = sm(S.w);
      layer(out, a, P.keys, P.beats, T, w, P);
      if (P.cont) {
        const o = { _tg: 0 };
        for (const k of Object.keys(out)) o[k] = 0;
        P.cont(T, o);
        for (const [k, v] of Object.entries(o)) {
          if (k === '_tg') a.lamTongue = Math.max(a.lamTongue, v * w);
          else out[k] += v * w;
        }
      }
      if (w > 0.5) P.fx?.(T, a.lamFx);
    }
  } else if (free) {
    // (between pieces: now and then a single flick of her tongue)
    a.lamTongue = flick(((now + u * 1.7) % 4.7) - 4.2) * 0.8;
  }
}

function endPiece(S, now) {
  if (S.piece) S.nextAt = now + 0.8 + hash(now) * 1.4;
  S.piece = null;
}

// One track laid over her pose at weight w, its beats read out to the painter. `def` may carry the pail's journey
// (pk: [[t, k]] how far it's gone to its beat's place; pail: its tilt in her hands).
function layer(out, a, keys, beats, T, w, def, wound = true) {
  const P = track(keys, T, out);
  for (const [k, v] of Object.entries(P)) {
    if (k === '_tg') a.lamTongue = Math.max(a.lamTongue ?? 0, v * w);
    else if (k === '_paN') (a.lamPropAng ??= {}).N = v * w;
    else if (k === '_pbN') (a.lamPropAbs ??= {}).N = v * w;
    else if (k === '_td') a.lamTongueDir = v;
    else if (k === '_lv') a.lamLevel = v * w;
    else out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
  }
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face) a.lamFace = b.face;
    if (b.hands) a.lamHands = b.hands;
    if (b.prop !== undefined) a.lamProp = b.prop;
  }
  if (b.snap && a.mo.rig) a.mo.rig.lamSnap = true;
  const pl = { on: 'hands', full: true, ladle: !(w > 0.5 && b.ladleOut) };
  if (b.pail) {
    // (with no wind-up, in the field, the pail is already where the move wants it as the move starts)
    let k = def?.pk ? curve(def.pk, T) : 1;
    if (!wound && T < 0) k *= sm((T + LEAD) / LEAD);
    Object.assign(pl, b.pail, { k: k * w });
  }
  if (P._lv) pl.level = P._lv * w;
  if (def?.pail) pl.ang = curve(def.pail, T) * w;
  a.lamPail = pl;
}
// ---------- her effects ----------
// In the rig's space (her feet at 0, 0, facing +x), from what her acts asked for (a.lamFx) and where her parts are:
// the pail's frame, the ladle's cup, her mouth, her tail's tip. All soft round shapes and flowing curves: water in
// pale aqua with a white shine, steam in white wisps that coil at the top, suds as round bubbles.
const WATER = '#9fdcef';
const WATER_D = '#58a9cc';
const WATER_L = '#e8fbff';
// (her water's thickness: drops and streams read at game size, a good few pixels across)
const WK = 2.3;
export function lamiaFx(ctx, a, m, B, { pailM, pail, S3, cup, mouth, tip }) {
  if (!m) return;
  // (steam off the hot pail, whenever it's full and upright)
  if ((m.hp ?? 1) > 0 && pailM && pail?.full !== false && Math.abs(Math.atan2(pailM[1], pailM[0])) < 0.9) {
    const amt = a.lamFx?.some((f) => f.k === 'faceSteam') ? 1.8 : 1;
    steam(ctx, a.t, [pailM[4] + pailM[2] * -18, pailM[5] + pailM[3] * -18], S3, amt);
  }
  const st = (a.mo.lamFx ??= {});
  const seen = new Set();
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.lamFx ?? []) {
    seen.add(f.k);
    FX[f.k]?.(ctx, f, { a, st, pailM, S3, cup, mouth, tip });
  }
  ctx.restore();
  // (an effect that has stopped forgets where it started)
  for (const k of Object.keys(st)) if (!seen.has(k)) delete st[k];
}

// (a soft round blob of water, with its shine)
function drop(ctx, x, y, r0, al = 1, ang = 0, stretch = 1) {
  const r = r0 * WK;
  if (al <= 0.01 || r <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha *= al;
  ctx.fillStyle = WATER_D;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * stretch + 0.5, r + 0.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = WATER;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * stretch, r, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = WATER_L;
  ctx.beginPath();
  ctx.ellipse(-r * 0.3 * stretch, -r * 0.35, r * 0.38 * stretch, r * 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// (a ribbon of water along pts, w(q) its width along it: one smooth tapered shape with a round head, a darker
// edge, and a shine running along its top)
function stream(ctx, pts, w0, al = 1) {
  if (pts.length < 2 || al <= 0.01) return;
  const w = (q) => Math.max(0.2, w0(q) * WK);
  const n = pts.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    const h = w(i / (n - 1)) / 2;
    L.push([pts[i][0] - (dy / d) * h, pts[i][1] + (dx / d) * h]);
    R.push([pts[i][0] + (dy / d) * h, pts[i][1] - (dx / d) * h]);
  }
  const [hx, hy] = pts[n - 1];
  const [px, py] = pts[n - 2];
  const ang = Math.atan2(hy - py, hx - px);
  const path = new Path2D();
  path.moveTo(...L[0]);
  for (let i = 1; i < n; i++) path.lineTo(...L[i]);
  path.arc(hx, hy, w(1) / 2, ang + Math.PI / 2, ang - Math.PI / 2, true);
  for (let i = n - 1; i >= 0; i--) path.lineTo(...R[i]);
  path.closePath();
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = WATER_D;
  ctx.lineWidth = 1.1;
  ctx.stroke(path);
  ctx.fillStyle = WATER;
  ctx.fill(path);
  ctx.strokeStyle = WATER_L;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.4, w(0.8) * 0.28);
  ctx.beginPath();
  for (let i = Math.floor(n * 0.3); i < n; i++) {
    const x = pts[i][0] + (L[i][0] - pts[i][0]) * 0.45;
    const y = pts[i][1] + (L[i][1] - pts[i][1]) * 0.45;
    if (i === Math.floor(n * 0.3)) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}
// (one wisp of steam rising from x, y over its life u 0..1, coiling at the top like hers do)
function wisp(ctx, x, y, u, S3, size = 1, side = 1, al = 1) {
  const pts = [];
  const h = 22 * S3 * size;
  for (let k = 0; k <= 8; k++) {
    const v = k / 8;
    pts.push([x + Math.sin(v * 4 + u * 3) * 2.4 * S3 * size * v, y - (u * 0.5 + v * 0.5) * h]);
  }
  const [ex, ey] = pts[8];
  const R = (2 + u) * S3 * size;
  for (let k = 1; k <= 7; k++) {
    const q = k / 7;
    const ang = Math.PI * (1 + q * 1.4);
    const r = R * (1 - q * 0.5);
    pts.push([ex + side * (R + Math.cos(ang) * r), ey + Math.sin(ang) * r]);
  }
  const fade = Math.sin(Math.PI * clamp(u, 0, 1)) ** 1.3 * al;
  for (const [lw, o] of [[5.2, 0.16], [2.6, 0.34]]) {
    ctx.strokeStyle = `rgba(255,255,255,${(fade * o).toFixed(3)})`;
    ctx.lineWidth = lw * S3 * size * (1 - u * 0.4);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
  }
}
// (a soap bubble: clear, a rainbow rim, a window of shine)
function bubble(ctx, x, y, r0, al = 1) {
  const r = r0 * 1.6;
  if (al <= 0.01 || r <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.15)');
  g.addColorStop(0.75, 'rgba(200,236,255,0.2)');
  g.addColorStop(0.92, 'rgba(250,190,230,0.55)');
  g.addColorStop(1, 'rgba(140,200,240,0.7)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.4, r * 0.28, r * 0.17, -0.7, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// (a soft twinkle: two rounded rays crossing and a glow, never sharp)
function twinkle(ctx, x, y, r, al = 1) {
  if (al <= 0.01 || r <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.4);
  g.addColorStop(0, 'rgba(255,255,240,0.9)');
  g.addColorStop(1, 'rgba(255,255,240,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fffdf2';
  for (const ang of [0, Math.PI / 2]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.22, ang, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

const FX = {
  // steam off the ladle's cup while she holds it
  cupSteam(ctx, f, { a, cup, S3 }) {
    if (!cup) return;
    for (let i = 0; i < 2; i++) wisp(ctx, cup[0] + (i - 0.5) * 3 * S3, cup[1] - S3, ((a.t + i * 0.55) / 1.1) % 1, S3, 0.7, i ? 1 : -1, f.hot);
  },
  // too hot: three little heat curls springing up off the ladle
  hot(ctx, f, { cup, S3 }) {
    if (!cup) return;
    const u = clamp(f.T / 0.7, 0, 1);
    ctx.strokeStyle = `rgba(255,140,120,${(0.85 * (1 - u)).toFixed(3)})`;
    ctx.lineWidth = 1.7 * S3;
    for (let i = -1; i <= 1; i++) {
      const x = cup[0] + i * 5 * S3;
      const y = cup[1] - (6 + u * 10 - Math.abs(i) * 2) * S3;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const v = k / 8;
        const px = x + Math.sin(v * TAU + i) * 1.6 * S3;
        const py = y - v * 7 * S3;
        if (k) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  },
  // a cooling puff of breath from her lips: a soft curl drifting out ahead
  puff(ctx, f, { mouth, S3 }) {
    if (!mouth) return;
    const u = clamp(f.T / 0.6, 0, 1);
    const x = mouth[0] + (3 + u * 14) * S3;
    const y = mouth[1] + u * 2 * S3;
    const r = (1.6 + u * 3.2) * S3;
    ctx.strokeStyle = `rgba(255,255,255,${(Math.sin(Math.PI * u) * 0.7).toFixed(3)})`;
    ctx.lineWidth = 2 * S3;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 2.4);
    ctx.stroke();
    ctx.lineWidth = 1.5 * S3;
    ctx.beginPath();
    ctx.arc(x + r * 1.2, y - r * 0.4, r * 0.55, Math.PI, Math.PI * 2.5);
    ctx.stroke();
  },
  // the contented sigh after the milk: a soft cloud from her mouth, rising and spreading
  sigh(ctx, f, { mouth, S3 }) {
    if (!mouth) return;
    const u = clamp(f.T / 1.1, 0, 1);
    const al = Math.sin(Math.PI * u) ** 0.8 * 0.75;
    const x = mouth[0] + (4 + u * 10) * S3;
    const y = mouth[1] - u * 10 * S3;
    ctx.fillStyle = `rgba(255,255,255,${(al * 0.55).toFixed(3)})`;
    for (const [dx, dy, r] of [[0, 0, 3], [3.4, -1.6, 2.4], [-2.6, -1.2, 2.2], [1, -3.2, 2]]) {
      ctx.beginPath();
      ctx.arc(x + dx * S3 * (1 + u), y + dy * S3 * (1 + u), r * S3 * (0.8 + u * 0.9), 0, TAU);
      ctx.fill();
    }
  },
  // a gulp: a soft pink curl bobbing at her throat
  gulp(ctx, f, { mouth, S3 }) {
    if (!mouth) return;
    const u = clamp(f.T / 0.35, 0, 1);
    ctx.strokeStyle = `rgba(255,200,215,${(Math.sin(Math.PI * u) * 0.8).toFixed(3)})`;
    ctx.lineWidth = 1.6 * S3;
    ctx.beginPath();
    ctx.arc(mouth[0] - 7 * S3, mouth[1] + (8 - u * 4) * S3, (1.4 + u * 1.2) * S3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  },
  // her cheek over the steam: thick wisps rising round her face
  faceSteam(ctx, f, { a, mouth, S3 }) {
    if (!mouth) return;
    for (let i = 0; i < 3; i++) wisp(ctx, mouth[0] + (i - 1) * 7 * S3, mouth[1] + 4 * S3, ((a.t + i * 0.45) / 1.35) % 1, S3, 0.9, i % 2 ? 1 : -1, 0.9);
  },
  // the scalding arc: from the cup where it left, out ahead in a long falling arc, its head a round blob trailing
  // drops, steam off it; landing, a splash crown, a spreading puddle and a puff of steam
  arc(ctx, f, { st, cup, S3 }) {
    if (!st.arc) st.arc = { from: cup ? [...cup] : [10 * S3, -170 * S3] };
    const [x0, y0] = st.arc.from;
    const fly = 0.55;
    const vx = 330 * S3;
    const vy = -270 * S3;
    const g = (2 * (-y0 - vy * fly)) / (fly * fly);
    const at = (s) => [x0 + vx * s, y0 + vy * s + 0.5 * g * s * s];
    const T = f.T;
    if (T < fly) {
      const pts = [];
      const s0 = Math.max(0, T - 0.2);
      for (let k = 0; k <= 12; k++) pts.push(at(s0 + (T - s0) * (k / 12)));
      stream(ctx, pts, (q) => (1 + 5.4 * q) * S3);
      const [hx, hy] = pts[12];
      const [px, py] = pts[10];
      drop(ctx, hx, hy, 4.6 * S3, 1, Math.atan2(hy - py, hx - px), 1.35);
      for (let i = 1; i <= 3; i++) {
        const s = T - 0.05 - i * 0.04;
        if (s < 0) continue;
        const [dx, dy] = at(s);
        drop(ctx, dx + Math.sin(i * 2.3) * 3 * S3, dy + Math.cos(i * 1.7) * 3 * S3, (2.6 - i * 0.45) * S3, 0.9);
      }
      wisp(ctx, hx - 4 * S3, hy - 2 * S3, (T / fly) * 0.8, S3, 0.6, 1, 0.8);
    }
    if (T >= fly - 0.02) {
      const u = clamp((T - fly) / 0.45, 0, 1);
      const [lx] = at(fly);
      ctx.save();
      ctx.globalAlpha *= 1 - sm((u - 0.6) / 0.4);
      ctx.fillStyle = 'rgba(159,220,239,0.55)';
      ctx.beginPath();
      ctx.ellipse(lx, -0.5 * S3, (14 + u * 30) * S3, (3 + u * 3) * S3, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i - 2) * 0.42;
        const sp = (22 + (i % 2) * 8) * S3;
        const px = lx + Math.cos(ang) * sp * u * 1.4;
        const py = Math.sin(ang) * sp * (2 * u - u * u * 1.6);
        if (py > 0) continue;
        drop(ctx, px, py, (4.6 - Math.abs(i - 2) * 0.7) * S3 * (1 - u * 0.4), 1 - sm((u - 0.7) / 0.3), ang + Math.PI / 2, 0.75);
      }
      for (let i = 0; i < 3; i++) wisp(ctx, lx + (i - 1) * 10 * S3, -S3, clamp(u * 0.9 + i * 0.08, 0, 1), S3, 1.3, i % 2 ? 1 : -1, 1);
    }
  },
  // BONK: where the pail comes down, water sloshed over its rim in a wave each way, drops flung up, a round burst
  // of steam
  bonk(ctx, f, { st, pailM, S3 }) {
    if (!st.bonk) st.bonk = { at: pailM ? [pailM[4], pailM[5]] : [30 * S3, -10 * S3] };
    const [x, y] = st.bonk.at;
    const u = clamp(f.T / 0.85, 0, 1);
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI + (i / 6) * Math.PI;
      const d = (8 + sm(u * 1.4) * 18) * S3;
      ctx.fillStyle = `rgba(255,255,255,${(0.45 * (1 - sm(u))).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d * 0.7, (4 + u * 6) * S3, 0, TAU);
      ctx.fill();
    }
    for (const sd of [-1, 1]) {
      const pts = [];
      const reach = sm(u * 2.2);
      for (let k = 0; k <= 8; k++) {
        const v = (k / 8) * reach;
        pts.push([x + sd * v * 26 * S3, y - 6 * S3 - Math.sin(v * Math.PI) * 12 * S3 + v * v * 14 * S3]);
      }
      if (u < 0.6) stream(ctx, pts, (q) => (1 + 2.6 * q) * S3 * (1 - u), 1 - sm((u - 0.4) / 0.2));
    }
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + (i - 2.5) * 0.5;
      const sp = (24 + hash(i) * 10) * S3;
      drop(ctx, x + Math.cos(ang) * sp * u, y - 8 * S3 + Math.sin(ang) * sp * u + 60 * S3 * u * u, (1.8 + hash(i, 3)) * S3, 1 - sm((u - 0.6) / 0.4));
    }
  },
  // Rinse Cycle: a ring of soapy water whirled round her (its far side fainter, behind her), and bubbles drifting up
  whirl(ctx, f, { st, S3 }) {
    const T = f.T;
    const u = clamp(T / 1.35, 0, 1);
    const cy = -100 * S3;
    const R = (96 + u * 56) * S3;
    const spin = T * 9;
    const al = sm(T / 0.12) * (1 - sm((u - 0.55) / 0.45));
    for (let j = 0; j < 2; j++) {
      const pts = [];
      const a0 = spin + j * Math.PI;
      for (let k = 0; k <= 14; k++) {
        const ang = a0 - (k / 14) * 2.2;
        pts.push([Math.cos(ang) * R, cy + Math.sin(ang) * R * 0.28 + 30 * S3 * u - (k / 14) * 4 * S3]);
      }
      pts.reverse();
      stream(ctx, pts, (q) => (0.6 + 4 * q) * S3, al * (Math.sin(a0) > 0 ? 1 : 0.55));
    }
    st.bub ??= Array.from({ length: 10 }, (_, i) => ({ a: hash(i) * TAU, r: 0.6 + hash(i, 1) * 0.6, s: 4 + hash(i, 2) * 5, d: hash(i, 4) * 0.35 }));
    for (const b of st.bub) {
      const v = clamp((T - b.d) / 1.2, 0, 1);
      if (v <= 0 || v >= 1) continue;
      const ang = b.a + spin * 0.4;
      const x = Math.cos(ang) * (R * b.r + v * 18 * S3);
      const y = cy + Math.sin(ang) * R * 0.3 - v * 70 * S3;
      bubble(ctx, x + Math.sin(v * 9 + b.a) * 2 * S3, y, b.s * S3 * (0.6 + v * 0.6), 1 - sm((v - 0.75) / 0.25));
    }
  },
  // the floor scrub behind her: suds and bubbles round her tail's tip
  suds(ctx, f, { tip, S3 }) {
    if (!tip) return;
    const T = f.T;
    ctx.fillStyle = `rgba(255,255,255,${(0.6 * sm(T / 0.3)).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(tip[0], -S3, 9 * S3, 1.8 * S3, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const v = ((T + i * 0.17) / 0.9) % 1;
      const x = tip[0] + (hash(i) - 0.5) * 16 * S3 + Math.sin(v * 6 + i) * 2 * S3;
      const y = -2 * S3 - v * 16 * S3 * (0.5 + hash(i, 2));
      bubble(ctx, x, y, (2.2 + hash(i, 1) * 2.4) * S3 * (0.7 + v * 0.5), Math.min(1, Math.sin(Math.PI * v) * 1.6) * sm(T / 0.3));
    }
  },
  // the spot she polished, shining: soft twinkles popping up along it
  shine(ctx, f, { st, tip, S3 }) {
    if (!st.shine) st.shine = { x: tip ? tip[0] : -40 * S3 };
    const u = clamp(f.T / 1.4, 0, 1);
    ctx.fillStyle = `rgba(255,255,255,${(0.5 * Math.sin(Math.PI * u)).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(st.shine.x, -0.6 * S3, 12 * S3, 1.6 * S3, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const v = clamp((f.T - i * 0.22) / 0.5, 0, 1);
      if (v <= 0 || v >= 1) continue;
      twinkle(ctx, st.shine.x + (i - 1) * 8 * S3, -(4 + i * 3) * S3, 3.2 * S3 * Math.sin(Math.PI * v), 1);
    }
  },
  // the slip: two soft skid curls on the shine under her
  skid(ctx, f, { S3 }) {
    const u = clamp(f.T / 0.9, 0, 1);
    ctx.strokeStyle = `rgba(255,255,255,${(0.8 * (1 - u)).toFixed(3)})`;
    ctx.lineWidth = 1.8 * S3;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(sd * 14 * S3, -4 * S3, (5 + u * 4) * S3, sd > 0 ? -Math.PI * 0.9 : -Math.PI * 0.1, sd > 0 ? -Math.PI * 0.45 : -Math.PI * 0.55, sd < 0);
      ctx.stroke();
    }
  },
  // stung: hot water sloshing up out of the pail and back
  slosh(ctx, f, { pailM, S3 }) {
    if (!pailM) return;
    const u = clamp(f.T / 0.6, 0, 1);
    const top = [pailM[4] + pailM[2] * -16, pailM[5] + pailM[3] * -16];
    for (let i = 0; i < 4; i++) {
      const ang = -Math.PI / 2 + (i - 1.5) * 0.55;
      const sp = (14 + hash(i, 7) * 6) * S3;
      drop(ctx, top[0] + Math.cos(ang) * sp * u, top[1] + Math.sin(ang) * sp * u + 40 * S3 * u * u, (1.8 - Math.abs(i - 1.5) * 0.3) * S3, 1 - sm((u - 0.6) / 0.4));
    }
  },
  // her fall: the pail's water thrown out of it as it flies
  spill(ctx, f, { pailM, S3 }) {
    if (!pailM) return;
    const u = clamp(f.T / 0.5, 0, 1);
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const v = k / 8;
      pts.push([pailM[4] + (6 + v * 20) * S3 * (0.4 + u), pailM[5] - 10 * S3 + v * v * 30 * S3 * u]);
    }
    stream(ctx, pts, (q) => (2.4 - 1.6 * q) * S3, 1 - sm((u - 0.5) / 0.5));
  },
};

// Steam off the hot pail (also her painter's): three soft wisps rising, each coiling at its top like a little
// serpent, fading in and out on its own clock.
export function steam(ctx, t, top, S3, amt) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const P = 2.2 + i * 0.35;
    const u = ((t + i * 0.9) / P) % 1;
    const x0 = top[0] + (i - 1) * 9 * S3;
    const h = 34 * S3 * Math.min(1.4, amt);
    const al = Math.sin(Math.PI * u) ** 1.5 * Math.min(1, amt);
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const v = k / 10;
      pts.push([x0 + Math.sin(v * 4.2 + t * 1.6 + i * 2) * 3.4 * S3 * (0.3 + v), top[1] - (u * 0.55 + v * 0.45) * h]);
    }
    // (and at its top it coils like a little serpent of steam, the coil winding tighter as it rises and fades)
    const [ex, ey] = pts[pts.length - 1];
    const side = i % 2 ? 1 : -1;
    const R = (2.6 + u * 1.2) * S3;
    for (let k = 1; k <= 9; k++) {
      const q = k / 9;
      const ang = Math.PI * (1 + q * 1.5);
      const r = R * (1 - q * 0.55);
      pts.push([ex + side * (R + Math.cos(ang) * r), ey + Math.sin(ang) * r * 1.05]);
    }
    for (const [w, a] of [[7, 0.16], [3.6, 0.3]]) {
      ctx.strokeStyle = `rgba(255,255,255,${(al * a).toFixed(3)})`;
      ctx.lineWidth = w * S3 * (1 - u * 0.4);
      ctx.beginPath();
      pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.restore();
}
