// The Blizzard Ermine's moves and acts (2026-12-09). It never walks: it surfs the blizzard on its own long knitted
// scarf, standing up tall on it, its feet in a surfer's stance, the board hovering a hand above the snow and riding
// the wind (its gait's steps are switched off: a.strideW 0). Everything it does is its own (the player: unique moves,
// heavily animated, many frames): its idle pieces (pulling its goggles down and snapping the strap, sniffing the
// wind, a wobble on its board), its glide, its three attacks (Gust Dive, Scarf Whip, Snow Flurry), its two flinches
// and its fall off the board.
//
// Each is a track of key poses run smoothly (movekit), many keys a second, overshoots and settles written in, on
// top of the rig's springs, with beats for its face and paws. Its gear is thrown about by the keys as well as by the
// painter's springs: '_sq' squashes (+) or stretches (-) it about its feet, '_bl' lifts the board (design units, +
// up), '_bt' tips it (radians, + nose down), '_bk' bends it (its ends curling up +), '_sw' lashes the scarf's loose
// end forward (0 trailing, 1 lashed right out in front), '_sr' raises it, '_gd' pulls the goggles down.
// They reach the painter as a.er.
//
// Its channels: arms in degrees (sh 0 down, negative forward and up; el negative bends the paw forward and up),
// tilt (+ forward), waist, chest and head in degrees, x, lift and hop in body heights, fx/fy its feet in leg lengths.
import { clamp } from '../bossart/kit.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';
import { TAU, spring, speedOf } from '../lamiakit/anim.js';
import { sm, beatAt, fluid, layer as layerKeys, attackClock, idlePiece, endPiece, blendActs as blendKit } from '../mobs/movekit.js';

export const MOVES = {};
export const POOL = ['gustDive', 'scarfWhip', 'snowFlurry'];
// how high its board rides above the snow, in body heights (the painter draws the board under its feet)
export const HOVER = 0.2;

// ---------- poses it comes back to ----------
// (both paws up at its forehead, on the goggles)
const GOGS = { shN: -150, elN: -64, hwN: -10, shF: -156, elF: -58, hwF: -10 };
// (a paw shading its eyes, looking out)
const SHADE = { shN: -128, elN: -88, hwN: 20 };
// (arms flung out, balancing)
const WINGS = { shN: -96, elN: -10, hwN: -20, shF: 96, elF: 10, hwF: 20 };

// ---------- idle pieces ----------
const PIECES = {
  // "Goggles": pulls its goggles down over its eyes with both paws, pats them flat, tugs the strap out behind its head
  // with one paw and lets it go SNAP: it flinches, eyes screwed shut, rubs its head, pushes the goggles back up,
  // then a proud little nod.
  goggles: {
    dur: 4.4,
    keys: fluid([
      [0, {}],
      [0.3, { ...GOGS, head: -4, _gd: 0 }],
      [0.62, { ...GOGS, shN: -146, shF: -150, head: 6, tilt: 2, _gd: 1, _sq: 0.03 }, 'o'],
      // patting them flat: pat, pat
      [0.86, { ...GOGS, elN: -70, elF: -64, head: 4, _sq: -0.02 }],
      [0.98, { ...GOGS, elN: -58, elF: -52, head: 6, _sq: 0.03 }],
      [1.1, { ...GOGS, elN: -70, elF: -64, head: 4, _sq: -0.02 }],
      [1.22, { ...GOGS, elN: -58, elF: -52, head: 6, _sq: 0.03 }],
      // the near paw reaches round behind its head for the strap, pulls it out, out...
      [1.5, { shN: -160, elN: -110, hwN: -30, shF: -10, elF: -40, head: -6, tilt: -2, _sq: 0 }],
      [1.9, { shN: -176, elN: -40, hwN: -20, shF: -6, head: -10, tilt: -4, chest: -2 }],
      [2.2, { shN: -180, elN: -14, hwN: -10, head: -12, tilt: -5, chest: -3, lift: 0.01 }, 'h'],
      // ...and lets go: SNAP, flinching right down
      [2.26, { shN: -110, elN: -90, hwN: 0, shF: -30, elF: -60, head: 16, tilt: 6, chest: 4, lift: -0.02, _sq: 0.12 }],
      [2.36, { shN: -140, elN: -120, hwN: 10, head: 12, tilt: 4, lift: -0.026, _sq: 0.1 }],
      // rubbing its head
      [2.52, { shN: -150, elN: -110, hwN: 20, head: 6, tilt: 2, lift: -0.01, _sq: 0.03 }],
      [2.66, { shN: -158, elN: -100, hwN: -10, head: 10, _sq: 0.05 }],
      [2.8, { shN: -150, elN: -112, hwN: 20, head: 5, _sq: 0.02 }],
      [2.94, { shN: -158, elN: -100, hwN: -10, head: 9, _sq: 0.04 }],
      // goggles pushed back up, both paws
      [3.2, { ...GOGS, head: 2, tilt: 0, lift: 0, _gd: 1, _sq: 0 }],
      [3.44, { ...GOGS, shN: -164, shF: -168, head: -6, _gd: 0, _sq: -0.04 }, 'o'],
      // a proud little nod
      [3.76, { head: 10, tilt: 2, _sq: 0.04 }],
      [3.96, { head: -6, tilt: -1, _sq: -0.03 }, 'o'],
      [4.4, {}],
    ]),
    beats: [[0, { face: 'idle' }], [0.6, { face: 'focus' }], [1.4, { face: 'idle', paws: { N: 'pinch' } }], [2.25, { face: 'hurt', paws: {} }], [3.1, { face: 'focus' }], [3.6, { face: 'happy' }], [4.2, { face: 'idle' }]],
    fx: (T, F) => {
      if (T >= 2.24 && T < 2.7) F.push({ k: 'snap', T: T - 2.24 });
    },
  },
  // "Sniff the wind": rises up tall on its board, nose high, three quick sniffs, a slow turn of its head into the wind,
  // two more sniffs: it's found it. A paw shades its eyes, it points ahead, and the board gives a happy little bob.
  sniff: {
    dur: 4.2,
    keys: fluid([
      [0, {}],
      [0.34, { head: -18, neckR: -6, chest: -4, tilt: -3, lift: 0.02, shN: -30, elN: -60, shF: -20, elF: -50, _sq: -0.05 }, 'o'],
      // sniff sniff sniff
      [0.5, { head: -22, chest: -5, lift: 0.024, _sq: -0.06 }],
      [0.58, { head: -18, chest: -4, _sq: -0.045 }],
      [0.66, { head: -22, chest: -5, _sq: -0.06 }],
      [0.74, { head: -18, chest: -4, _sq: -0.045 }],
      [0.82, { head: -23, chest: -5, _sq: -0.06 }],
      [0.96, { head: -18, chest: -4, _sq: -0.05 }, 'h'],
      // the slow turn of its head into the wind (down and back up), the board leaning with it
      [1.5, { head: -8, neckR: 4, tilt: 2, chest: -1, lift: 0.012, _bt: 0.06 }],
      [2.0, { head: -20, neckR: -6, tilt: -2, chest: -4, lift: 0.024, _bt: -0.04 }],
      // two more: found it
      [2.12, { head: -24, _sq: -0.06 }],
      [2.22, { head: -19, _sq: -0.045 }],
      [2.32, { head: -24, _sq: -0.06 }],
      [2.5, { head: -4, tilt: 3, chest: 1, lift: 0, _sq: 0.04 }, 'o'],
      // a paw shading its eyes, looking out
      [2.84, { ...SHADE, head: -2, tilt: 2, _sq: 0 }],
      [3.2, { ...SHADE, head: -4, tilt: 3 }, 'h'],
      // points ahead: that way!
      [3.42, { shN: -96, elN: -6, hwN: -10, shF: -10, elF: -40, head: -6, tilt: 5, x: 0.02, _sq: -0.04, _bt: 0.06 }, 'o'],
      // the board's happy bob
      [3.8, { shN: -40, elN: -60, head: 2, tilt: 1, x: 0, lift: -0.02, _sq: 0.06, _bl: -2, _bk: 0.4 }],
      [3.98, { lift: 0.01, _sq: -0.03, _bl: 1.4, _bk: -0.1 }],
      [4.2, {}],
    ]),
    beats: [[0, { face: 'idle' }], [0.3, { face: 'sniff' }], [0.98, { face: 'idle' }], [2.06, { face: 'sniff' }], [2.44, { face: 'surprised' }], [2.8, { face: 'focus' }], [3.4, { face: 'happy', paws: { N: 'point' } }], [3.76, { paws: {} }], [4.1, { face: 'idle' }]],
    fx: (T, F) => {
      for (const s of [0.46, 0.62, 0.78, 2.08, 2.28]) if (T >= s && T < s + 0.4) F.push({ k: 'whiff', T: T - s, s });
    },
  },
  // "Wobble": a gust catches the board's nose: it tips, the ermine windmills its arms, leans this way and that,
  // nearly off... and catches it: knees bent, a deep breath out, a wipe of its brow.
  wobble: {
    dur: 3.6,
    keys: fluid([
      [0, {}],
      [0.2, { tilt: -6, head: 6, lift: 0.01, _bt: -0.2, _bl: 2, _sq: -0.04 }],
      [0.36, { ...WINGS, tilt: -12, head: 10, waist: -6, _bt: -0.3, _bl: 3 }],
      // windmilling
      [0.52, { ...WINGS, shN: -150, shF: 40, tilt: -4, waist: 6, head: -6, _bt: 0.2, _bl: 1 }],
      [0.68, { ...WINGS, shN: -40, shF: 150, tilt: -14, waist: -8, head: 10, _bt: -0.26, _bl: 2.6 }],
      [0.84, { ...WINGS, shN: -150, shF: 40, tilt: 8, waist: 8, head: -8, _bt: 0.3, _bl: 0.4 }],
      [1.0, { ...WINGS, shN: -40, shF: 150, tilt: -10, waist: -6, head: 8, _bt: -0.22, _bl: 2 }],
      [1.16, { ...WINGS, shN: -130, shF: 60, tilt: 6, waist: 5, head: -6, _bt: 0.18 }],
      // caught it: crouched, arms out still
      [1.4, { ...WINGS, tilt: 4, lift: -0.05, head: 4, waist: 0, _bt: 0, _bl: -1, _sq: 0.08 }, 'o'],
      [1.9, { ...WINGS, shN: -88, shF: 88, tilt: 3, lift: -0.05, head: 4, _sq: 0.07 }, 'h'],
      // a big breath out, arms down
      [2.3, { shN: -10, elN: -30, shF: -6, elF: -30, tilt: 1, lift: 0.01, head: -6, chest: -3, _sq: -0.04, _bl: 0 }],
      [2.6, { shN: 0, elN: -20, shF: 0, elF: -20, tilt: 3, lift: -0.012, head: 8, chest: 2, _sq: 0.04 }],
      // a wipe of its brow
      [2.86, { shN: -150, elN: -80, hwN: 0, head: 2 }],
      [3.04, { shN: -140, elN: -96, hwN: 20, head: -4, _sq: -0.02 }],
      [3.2, { shN: -60, elN: -60, hwN: 0, head: 0 }],
      [3.6, {}],
    ]),
    beats: [[0, { face: 'surprised' }], [0.5, { face: 'dizzy' }], [1.36, { face: 'focus' }], [2.24, { face: 'blink' }], [2.5, { face: 'happy' }], [3.3, { face: 'idle' }]],
    cont: (T, o) => {
      // (the board shivering under it as it rides the gust)
      const f = T > 0.2 && T < 1.4 ? Math.sin(Math.PI * ((T - 0.2) / 1.2)) : 0;
      o._bt = Math.sin(T * 34) * 0.05 * f;
    },
  },
};
const IDLE_ORDER = ['sniff', 'goggles', 'wobble'];

// ---------- attacks ----------
// T 0 is the hit (the game's release); before it the wind-up, `antic` seconds when there's time, else LEAD of its
// own (the field, where touching is the hit).
const LEAD = 0.16;
const ATTACKS = {
  // Gust Dive: it crouches on its board, the nose tipping up, and the wind takes it: up it soars, rising high and
  // back, arms swept behind, hangs at the top a beat... and dives: nose down, stretched flat along the board, it
  // swoops down onto you. At the bottom the board skims the snow in a spray, carving round and back up to its spot.
  gustDive: {
    antic: 0.8,
    keys: fluid([
      [-0.8, {}],
      [-0.7, { tilt: 8, lift: -0.04, head: 6, shN: 10, elN: -40, shF: 10, elF: -40, _sq: 0.1, _bt: -0.1, _bk: 0.3 }],
      [-0.6, { tilt: 12, lift: -0.06, head: 8, shN: 20, elN: -30, shF: 20, elF: -30, _sq: 0.14, _bt: -0.24, _bk: 0.4 }, 'o'],
      // up it soars
      [-0.44, { tilt: -10, lift: 0.4, x: -0.12, head: -10, shN: 40, elN: -10, shF: 50, elF: -10, _sq: -0.12, _bt: -0.36, _bk: -0.2, _sr: 1 }],
      [-0.3, { tilt: -14, lift: 0.62, x: -0.18, head: -12, shN: 50, elN: -6, shF: 56, _sq: -0.08, _bt: -0.3, _sr: 1.2 }],
      // hangs at the top
      [-0.14, { tilt: -10, lift: 0.68, x: -0.17, head: -6, shN: 46, shF: 52, _sq: 0, _bt: -0.1, _sr: 0.8 }],
      [-0.08, { tilt: 6, lift: 0.66, x: -0.14, head: 2, _bt: 0.14 }, 'h'],
      // the dive: nose down, stretched along it, onto you
      [0, { tilt: 34, lift: 0.08, x: 0.34, head: -16, shN: -90, elN: -10, hwN: -10, shF: 70, elF: -6, _sq: -0.16, _bt: 0.42, _bk: -0.2, _sr: -0.4 }],
      // skimming the snow in a spray, carving round
      [0.08, { tilt: 10, lift: -0.06, x: 0.42, head: 4, shN: -60, elN: -30, shF: 60, _sq: 0.16, _bt: -0.06, _bk: 0.5, _bl: -2 }, 'o'],
      [0.26, { tilt: -8, lift: 0.06, x: 0.36, head: -4, waist: -6, shN: -100, elN: -20, shF: 90, _sq: -0.04, _bt: -0.18, _bk: 0.2, _bl: 0 }],
      [0.48, { tilt: -4, lift: 0.18, x: 0.2, head: -6, waist: 4, shN: -40, elN: -40, shF: 30, _bt: -0.1, _sr: 0.6 }],
      [0.7, { tilt: 4, lift: 0.08, x: 0.06, head: 4, waist: 0, shN: -20, elN: -40, shF: 0, _sq: 0.05, _bt: 0.08, _sr: 0 }],
      [0.86, { tilt: -1, lift: -0.01, x: 0, head: 0, _sq: -0.03, _bt: -0.03 }, 'o'],
      [1.2, {}],
    ]),
    beats: [[-0.8, { face: 'focus' }], [-0.46, { face: 'happy' }], [-0.12, { face: 'angry' }], [0.24, { face: 'happy' }], [0.8, { face: 'idle' }]],
    field: [[-LEAD, { face: 'angry' }]],
    fx: (T, F) => {
      if (T > -0.46 && T < 0.02) F.push({ k: 'gust', T: T + 0.46 });
      if (T >= 0.02 && T < 0.6) F.push({ k: 'skim', T: T - 0.02 });
    },
  },
  // Scarf Whip: it grabs the scarf's loose end in both paws, spins round on its board once (a full turn of its body
  // seen through the front, the scarf end flying out in a circle), and on the way out of the spin flings the end
  // forward like a whip: CRACK, a snap of frost at its tip. It reels it back in hand over hand and flicks it over its
  // shoulder, smug.
  scarfWhip: {
    antic: 0.76,
    keys: fluid([
      [-0.76, {}],
      // grabs the end behind it
      [-0.66, { shN: 40, elN: -50, hwN: -20, shF: 50, elF: -50, head: 8, waist: -4, tilt: -2, _sr: 0.4 }],
      [-0.56, { shN: 60, elN: -30, hwN: -30, shF: 66, elF: -30, head: 10, waist: -8, tilt: -4, lift: -0.02, _sq: 0.06, _sr: 0.5, _sw: -0.1 }, 'o'],
      // wound back, its whole body coiled away
      [-0.36, { shN: 80, elN: -14, hwN: -20, shF: 84, elF: -14, head: 14, waist: -14, chest: -8, tilt: -8, lift: -0.03, _sq: 0.1, _sw: -0.2, _bt: -0.08 }, 'h'],
      // the swing round, arms coming over the top
      [-0.2, { shN: -40, elN: -20, hwN: -10, shF: 20, elF: -30, head: 0, waist: 4, chest: 2, tilt: 4, lift: 0.02, _sq: -0.06, _sw: 0.3, _sr: 1.2, _bt: 0.06 }],
      [-0.08, { shN: -150, elN: -10, hwN: -10, shF: -60, elF: -10, head: -8, waist: 10, chest: 6, tilt: 8, lift: 0.03, _sq: -0.1, _sw: 0.6, _sr: 1.4 }],
      // CRACK: flung right out forward
      [0, { shN: -86, elN: -4, hwN: -14, shF: -70, elF: -6, head: -10, waist: 12, chest: 8, tilt: 14, lift: 0, x: 0.06, _sq: -0.12, _sw: 1, _sr: 0, _bt: 0.14 }],
      [0.06, { shN: -70, elN: -6, shF: -56, tilt: 12, head: -6, x: 0.07, _sq: 0.04, _sw: 1.06, _bt: 0.1 }, 'o'],
      // reels it in hand over hand
      [0.3, { shN: -60, elN: -60, hwN: 10, shF: -30, elF: -20, tilt: 4, head: 2, waist: 2, x: 0.04, _sw: 0.8, _sq: 0 }],
      [0.42, { shN: -30, elN: -80, shF: -70, elF: -10, tilt: 3, _sw: 0.6 }],
      [0.54, { shN: -70, elN: -20, shF: -30, elF: -80, tilt: 3, _sw: 0.4 }],
      [0.66, { shN: -30, elN: -80, shF: -70, elF: -10, tilt: 2, x: 0.02, _sw: 0.25 }],
      // and flicks it back over its shoulder, smug
      [0.84, { shN: -160, elN: -60, hwN: -20, shF: -10, elF: -30, head: -8, tilt: -3, x: 0, _sw: -0.1, _sr: 1, _sq: -0.04 }, 'o'],
      [1.1, { shN: -20, elN: -50, head: -4, tilt: -1, _sw: 0, _sr: 0, _sq: 0.02 }],
      [1.4, {}],
    ]),
    beats: [[-0.76, { face: 'focus' }], [-0.6, { paws: { N: 'grip', F: 'grip' } }], [-0.36, { face: 'angry' }], [0.08, { face: 'happy' }], [0.3, { face: 'focus' }], [0.84, { face: 'happy', paws: {} }], [1.24, { face: 'idle' }]],
    field: [[-LEAD, { face: 'angry', paws: { N: 'grip', F: 'grip' } }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.5) F.push({ k: 'crack', T });
    },
    cont: (T, o) => {
      // the spin: its body turned through the front and round (the painter reads a.er.spin, 0..1 a full turn)
      o._spin = T > -0.36 && T < 0 ? sm((T + 0.36) / 0.36) : 0;
    },
  },
  // Snow Flurry: it rocks back on its board's tail, stamps its back foot down hard, and the board's nose kicks up a
  // great fan of snow at you; again, stamp, a second spray; then it shakes the snow out of its fur, all over.
  snowFlurry: {
    antic: 0.66,
    keys: fluid([
      [-0.66, {}],
      [-0.56, { tilt: -10, head: 8, lift: 0.02, fxF: -0.1, fyF: -0.3, shN: -60, elN: -30, shF: 40, elF: -20, _bt: -0.26, _sq: -0.04 }],
      [-0.4, { tilt: -14, head: 10, lift: 0.04, fxF: -0.14, fyF: -0.42, shN: -80, elN: -20, shF: 60, _bt: -0.4, _bl: 3, _sq: -0.06 }, 'o'],
      [-0.12, { tilt: -16, head: 12, lift: 0.05, fxF: -0.14, fyF: -0.48, shN: -84, shF: 64, _bt: -0.44, _bl: 4 }, 'h'],
      // STAMP: the nose kicks the snow up at you
      [0, { tilt: 10, head: -6, lift: -0.04, fxF: 0, fyF: 0, shN: -40, elN: -60, shF: 20, elF: -40, _bt: 0.3, _bl: -2, _bk: 0.6, _sq: 0.16 }],
      [0.06, { tilt: 6, lift: -0.02, _bt: 0.16, _bl: -1, _bk: 0.3, _sq: 0.06 }, 'o'],
      // again
      [0.2, { tilt: -12, head: 8, lift: 0.04, fxF: -0.14, fyF: -0.4, shN: -84, elN: -20, shF: 60, elF: -20, _bt: -0.36, _bl: 3, _sq: -0.05 }],
      [0.3, { tilt: 10, head: -6, lift: -0.04, fxF: 0, fyF: 0, shN: -40, elN: -60, shF: 20, elF: -40, _bt: 0.3, _bl: -2, _bk: 0.6, _sq: 0.16 }],
      [0.38, { tilt: 4, lift: -0.01, _bt: 0.1, _bl: 0, _bk: 0.2, _sq: 0.04 }],
      // shakes the snow out of its fur
      [0.56, { tilt: 0, head: 0, shN: -20, elN: -40, shF: -10, elF: -40, _bk: 0, _sq: 0 }],
      [0.98, { tilt: 0, head: 0, _sq: 0 }],
      [1.2, {}],
    ]),
    beats: [[-0.66, { face: 'focus' }], [-0.3, { face: 'angry' }], [0.04, { face: 'happy' }], [0.24, { face: 'angry' }], [0.34, { face: 'happy' }], [0.56, { face: 'dizzy' }], [1.0, { face: 'happy' }], [1.16, { face: 'idle' }]],
    field: [[-LEAD, { face: 'angry' }]],
    fx: (T, F) => {
      if (T >= 0 && T < 0.7) F.push({ k: 'spray', T, n: 0 });
      if (T >= 0.3 && T < 1.0) F.push({ k: 'spray', T: T - 0.3, n: 1 });
      if (T >= 0.56 && T < 1.1) F.push({ k: 'shake', T: T - 0.56 });
    },
    cont: (T, o) => {
      // (the shake: its whole body shivered side to side, fast, its head a beat behind)
      const f = T > 0.56 && T < 0.98 ? Math.sin(Math.PI * ((T - 0.56) / 0.42)) : 0;
      o.waist += Math.sin(T * 48) * 9 * f;
      o.head += Math.sin(T * 48 - 1) * 10 * f;
      o.tilt += Math.sin(T * 48 + 0.6) * 3 * f;
    },
  },
};

const HURTS = [
  // knocked back on its board: it skids back, the board tipping up, its arms flung out, eyes shut
  {
    keys: [
      [0, { tilt: -16, head: -14, x: -0.04, lift: 0.04, shN: -120, elN: -20, shF: 110, elF: -10, _sq: -0.1, _bt: -0.36, _bl: 3, _sr: 1 }],
      [0.06, { x: -0.1 }],
      [0.14, { tilt: -6, head: -4, x: -0.12, lift: -0.02, shN: -90, shF: 80, _sq: 0.1, _bt: 0.06, _bl: -1, _sr: 0.5 }],
      [0.3, { tilt: 5, head: 6, x: -0.08, lift: 0, shN: -40, elN: -50, shF: 20, elF: -40, _sq: 0.02, _bt: 0.08, _bl: 0, _sr: 0 }],
      [0.48, { tilt: -2, head: -2, x: -0.03, _sq: -0.02, _bt: -0.02 }],
      [0.7, { tilt: 1, x: 0, _sq: 0 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.3, { snap: false }], [0.46, { face: 'angry' }]],
  },
  // a bop on its head: the goggles knocked down over its eyes, it spins half round on the board, dizzy, and shoves
  // them back up, cross
  {
    keys: [
      [0, { tilt: 8, head: 16, lift: -0.03, shN: -20, elN: -40, shF: -20, elF: -40, _sq: 0.14, _gd: 1, _bl: -2 }],
      [0.08, { lift: -0.05, _sq: 0.12 }],
      [0.18, { head: -6, tilt: -6, lift: 0.01, waist: 10, _sq: -0.04, _bl: 0, _bt: 0.1 }],
      [0.34, { head: 6, tilt: 4, waist: -8, _bt: -0.1 }],
      [0.5, { ...GOGS, head: -2, tilt: 0, waist: 0, _gd: 1, _bt: 0 }],
      [0.66, { ...GOGS, shN: -164, shF: -168, head: -8, _gd: 0, _sq: -0.04 }],
      [0.9, {}],
    ],
    beats: [[0, { face: 'hurt', snap: true }], [0.2, { face: 'dizzy', snap: false }], [0.6, { face: 'angry' }]],
  },
];
// Beaten (the half second the game keeps it): knocked off its board, it flips back head over heels and lands flat on
// its back in the snow, its board sliding out from under it, swirly-eyed.
const FALL = [
  [0, { tilt: -20, head: -16, lift: 0.08, x: -0.04, shN: -140, elN: -20, shF: 120, elF: -10, _sq: -0.1, _bt: -0.5, _bl: 4, _sr: 1.2 }],
  [0.14, { tilt: -60, head: -10, lift: 0.14, x: -0.1, shN: -160, shF: 150, fyN: 0.3, fyF: 0.2, _sq: 0, _bt: 0.2, _bl: -6, _sr: 1 }],
  [0.28, { tilt: -92, head: -6, lift: -0.06, x: -0.16, shN: -170, elN: -10, shF: 160, fyN: 0.5, fyF: 0.42, _sq: 0.08, _bt: 0.4, _bl: -10 }],
  [0.38, { tilt: -88, head: -8, lift: -0.08, x: -0.17, fyN: 0.5, fyF: 0.4, _sq: -0.03, _bl: -12 }],
  [0.5, { tilt: -88, head: -8, lift: -0.08, x: -0.17, fyN: 0.5, fyF: 0.4, _sq: 0, _bl: -12 }],
];

// ---------- its glide, on top of its rest ----------
// It rides the wind: leaning into its speed, its body bobbing on the board in a slow swell (a phase of its own,
// carried), the board tipping with the swell, the scarf end trailing out behind (the painter's springs); hunting, it
// crouches lower on the board, ears back.
function glideLayer(out, a, m, w, Y, S, dt) {
  const dir = m?.dir ?? 1;
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const h = w * clamp(spring(S, 'hk', hunting, dt, 30, 0.62), -0.2, 1.2);
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / 30, -0.5, 1.8);
  const lean = spring(S, 'lean', go, dt, 40, 0.45);
  const lag = lean - go;
  // (the swell's own phase, carried: never the clock times a changing speed)
  S.gph = ((S.gph ?? 0) + dt * (2.2 + 1.4 * Math.abs(go))) % (TAU * 64);
  if (w <= 0.001) return hunting;
  const ph = S.gph;
  out.tilt += (8 * lean + 6 * lag) * w;
  out.lift += 0.018 * Math.sin(ph) * w;
  out.head += (-4 * lean - 2 * Math.sin(ph - 0.8)) * w;
  out.waist += 2 * Math.sin(ph - 0.4) * w;
  // arms out a little for balance, swaying with the swell
  out.shN += (-26 + 8 * Math.sin(ph - 0.6)) * w;
  out.elN += -20 * w;
  out.shF += (30 - 8 * Math.sin(ph - 0.6)) * w;
  out.elF += -10 * w;
  Y.board += 0.08 * lean * w + 0.05 * Math.sin(ph + 0.6) * w;
  Y.sq += 0.015 * Math.cos(ph) * w;
  out.tilt += 5 * h;
  out.lift -= 0.03 * h;
  return hunting;
}

// ---------- the act each frame ----------
export function ermineAct(o) {
  const { out, a } = o;
  const S = (a.mo.erA ??= {});
  const mode = act(o, S);
  blendActs(out, a.er, S, mode, Math.max(0, Math.min(0.1, a.dt ?? 0)));
  // Turning round (a.turnF, render/mobs/rig.js: a real turn through a front view, never a flip): it comes round to
  // face us standing square on its board, feet together, both paws held together at its chest, so the moment its
  // drawing changes sides both sides look alike (tests/turns.test.js).
  const f = frontPose(out, a, FRONT);
  // (its feet never step: it rides the board)
  a.strideW = 0;
  a.er.front = f;
  if (f > 0) {
    const mid = midSwing(f);
    // (its far arm swung out clear of its side on the way, so it comes round in front of it)
    out.shF += 30 * mid;
    out.lift += 0.03 * mid;
  }
  if (turnHold(S, a) && a.mo.rig) a.mo.rig.erSnap = true;
  // (it rides the board: rising takes its feet and the board up with it (the rig's hop), only a crouch bends its
  // knees; the board hovers HOVER above the snow, set down as it's beaten)
  const D = (o.m?.hp ?? 1) <= 0 ? sm((o.m.dying ?? 0) / 0.28) : 0;
  // (eased, never snapped: getting back up after a fall it floats up onto its board)
  const goalH = HOVER * (1 - D);
  S.hov = S.hov == null || D > 0 ? goalH : S.hov + (goalH - S.hov) * Math.min(1, (a.dt ?? 0) * 6);
  out.hop = (out.hop ?? 0) + Math.max(0, out.lift) + S.hov;
  out.lift = Math.min(0, out.lift);
}
// (facing us: level, square, its feet together on the board, both paws together at its chest)
const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, fxN: 0, fyN: 0, fxF: 0, fyF: 0, toeN: 0, toeF: 0, shN: 10, elN: 40, hwN: 0, shF: -10, elF: -40, hwF: 0, shrugN: 0, shrugF: 0, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
const BLEND = 0.2;
const GEAR_NUM = ['sq', 'board', 'boardLift', 'boardBend', 'whip', 'tailRaise', 'gogDown', 'spin'];
function blendActs(out, Y, S, mode, dt) {
  // (up again after a fall: it climbs back onto its board over half a second, never springing up in one beat)
  blendKit(S, mode, out, Y, dt, { names: GEAR_NUM, rest: () => 0, blend: S.mode === 'fall' && mode !== 'fall' ? 0.55 : BLEND });
}
// (its stance on the board: the near foot ahead, the far one back, a surfer's; in leg lengths)
const STANCE = { fxN: 0.22, fxF: -0.24, fyN: 0, fyF: 0, drop: 0.24 };
function act({ out, m, a, t }, S) {
  const now = a.now ?? t;
  const dt = Math.max(0, Math.min(0.1, a.dt ?? 0));
  const Y = (a.er = { face: null, paws: {}, sq: 0, board: 0, boardLift: 0, boardBend: 0, whip: 0, tailRaise: 0, gogDown: 0, spin: 0, fx: [] });
  if (a.mo.rig) a.mo.rig.erSnap = false;
  for (const k of ['drop', 'turnC', 'turnP', 'shrugN', 'shrugF', 'neckR', 'chest', 'waist', 'tilt', 'pelvis', 'head', 'x', 'lift', 'hop', 'fxN', 'fyN', 'fxF', 'fyF', 'hwN', 'hwF', 'toeN', 'toeF']) out[k] ??= 0;
  if (m?.sheetFace) Y.face = m.sheetFace;
  // its rest: up on the board, paws held up in front of its chest (a stoat's), breathing, the board riding a swell
  const br = Math.sin(t * 2.4);
  const u = (m?.uid ?? 0) % 7;
  Object.assign(out, { shN: 6 + br * 1.6, elN: -136 - br * 2, hwN: 30, shF: 12 - br * 1.4, elF: -132 + br, hwF: 30, ...STANCE, tilt: 0, pelvis: 0, waist: 0, chest: br * 1.2, head: 0, x: 0, lift: 0.014 + Math.sin(t * 1.6 + u) * 0.012 });
  Y.board = Math.sin(t * 1.6 + u - 0.7) * 0.04;
  Y.sq = br * 0.01;
  if (m?.sheetPose) {
    layer(out, a, Y, [[0, m.sheetPose]], [], 0, 1);
    if (m.sheetPaws) Y.paws = m.sheetPaws;
    return 'sheet';
  }
  const calm = a.calm ?? 1;
  const sway = calm * (1 - (a.walkW ?? 0));
  out.tilt += Math.sin(t * 0.8 + u) * 1.4 * sway;
  out.head += Math.sin(t * 0.6 + u) * 3 * sway;

  const walkW = a.walkW ?? 0;
  const hunt = glideLayer(out, a, m, walkW, Y, S, dt);
  if (hunt && walkW > 0.5) Y.face = 'angry';

  // beaten
  if ((m?.hp ?? 1) <= 0) {
    const D = m.dying ?? 0;
    layer(out, a, Y, FALL, [], D, 1);
    Y.face = D < 0.12 ? 'hurt' : 'dizzy';
    if (a.mo.rig) a.mo.rig.erSnap = true;
    Y.fx.push({ k: 'stars', T: D });
    if (D > 0.26) Y.fx.push({ k: 'plop', T: D - 0.26 });
    return 'fall';
  }

  // a flinch (its two, in turn)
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

  // an attack: winding up, or from its release
  const atk = attackClock(S, a, m, ATTACKS, POOL, { lead: LEAD });
  if (atk) {
    const { A, keys, beats, T } = atk;
    layer(out, a, Y, keys, beats, T, 1);
    if (a.mo.rig) a.mo.rig.erSnap = true;
    if (A.cont) {
      const o = { ...out, _spin: 0 };
      A.cont(T, o);
      for (const k of Object.keys(out)) out[k] = o[k];
      Y.spin = o._spin;
    }
    A.fx?.(T, Y.fx);
    endPiece(S, now);
    return `atk${atk.n}`;
  }

  // an idle piece, when it's floating about with time for one
  const free = walkW < 0.05 && !hunt && m?.state !== 'walk' && calm > 0.85;
  const left = m?.restUntil != null ? m.restUntil - now : Infinity;
  const ip = idlePiece(S, now, dt, { pieces: PIECES, order: IDLE_ORDER, free, left, uid: m?.uid ?? 0, pick: m?.sheetPiece ?? null });
  if (ip) {
    const { P, T, w } = ip;
    layer(out, a, Y, P.keys, P.beats, T, w);
    if (P.cont) {
      const o = { _bt: 0 };
      P.cont(T, o);
      Y.board += o._bt * w;
    }
    if (w > 0.5) P.fx?.(T, Y.fx);
  }
  return 'base';
}

// (the painter's channels: '_' keys go to a.er, eased in by w; the rest onto the pose)
const GEAR = { _sq: 'sq', _bt: 'board', _bl: 'boardLift', _bk: 'boardBend', _sw: 'whip', _sr: 'tailRaise', _gd: 'gogDown' };
function layer(out, a, Y, keys, beats, T, w) {
  layerKeys(out, Y, keys, T, w, { map: GEAR, rest: {}, add: ['sq', 'board'] });
  const b = beatAt(beats, T);
  if (w > 0.5) {
    if (b.face) Y.face = b.face;
    if (b.paws) Y.paws = b.paws;
  }
  if (b.snap && a.mo.rig) a.mo.rig.erSnap = true;
}

// ---------- its effects ----------
// In the rig's space (its feet at 0, 0, facing +x), from what its acts asked for (a.er.fx). Soft and round, never
// spiky: snow in white puffs with a lilac shade, wind as soft curling ribbons, frost as round-armed flakes.
const SNOW = '#ffffff';
const SNOW_D = '#d2d8f2';
const WIND = '#dff4ff';
function puff(ctx, x, y, r, al = 1) {
  if (r <= 0.05 || al <= 0.01) return;
  ctx.globalAlpha = clamp(al, 0, 1);
  ctx.fillStyle = SNOW_D;
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y + r * 0.22, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = SNOW;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.92, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}
function flakeAt(ctx, x, y, r, rot, al = 1) {
  if (al <= 0.01) return;
  ctx.globalAlpha = clamp(al, 0, 1);
  ctx.strokeStyle = SNOW;
  ctx.lineWidth = r * 0.36;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const an = rot + (i * TAU) / 6;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r);
  }
  ctx.stroke();
  ctx.fillStyle = SNOW;
  for (let i = 0; i < 6; i++) {
    const an = rot + (i * TAU) / 6;
    ctx.beginPath();
    ctx.arc(x + Math.cos(an) * r, y + Math.sin(an) * r, r * 0.26, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// a soft curl of wind: a tapering ribbon along a curve ending in a little round curl
function windCurl(ctx, pts, w, al) {
  if (al <= 0.01 || pts.length < 2) return;
  // (one smooth soft stroke, thinning to its end: drawn as a filled taper, never overlapping pieces)
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d;
    const ny = (b[0] - a[0]) / d;
    const r = (w / 2) * Math.sin(Math.PI * Math.min(1, 0.15 + (i / (pts.length - 1)) * 0.85));
    L.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    R.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  ctx.globalAlpha = clamp(al, 0, 1) * 0.75;
  ctx.fillStyle = WIND;
  ctx.beginPath();
  [...L, ...R.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}
const FX = {
  // the strap's snap: a little round star of a sting behind its head
  snap: (ctx, f, { head }) => {
    const u = clamp(f.T / 0.4, 0, 1);
    const r = 1.6 + u * 3;
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 5; i++) {
      const an = (i * TAU) / 5 - 0.6;
      ctx.beginPath();
      ctx.moveTo(head[0] - 9 + Math.cos(an) * r, head[1] - 4 + Math.sin(an) * r);
      ctx.lineTo(head[0] - 9 + Math.cos(an) * (r + 1.6), head[1] - 4 + Math.sin(an) * (r + 1.6));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  // a whiff of the wind drawn in at its nose: three little curls flowing in
  whiff: (ctx, f, { nose }) => {
    const u = clamp(f.T / 0.4, 0, 1);
    for (let i = 0; i < 2; i++) {
      const d = 10 - u * 9 + i * 3;
      const y = nose[1] - 1 - i * 2.4;
      const pts = [];
      for (let j = 0; j <= 6; j++) pts.push([nose[0] + d + j * 1.2, y + Math.sin(j * 0.9 + f.s * 7 + i) * 0.8]);
      windCurl(ctx, pts, 0.9, Math.sin(Math.PI * u) * 0.85);
    }
  },
  // the gust that lifts it: soft ribbons of wind swirling up round it
  gust: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.48, 0, 1);
    for (let i = 0; i < 3; i++) {
      const pts = [];
      const r = 10 + i * 3;
      for (let j = 0; j <= 10; j++) {
        const an = -Math.PI * 0.2 + j * 0.24 + u * 2.6 + i * 2.1;
        pts.push([body[0] + Math.cos(an) * r, body[1] + 8 - u * 10 - j * 0.6 + Math.sin(an) * r * 0.36]);
      }
      windCurl(ctx, pts, 1.2, Math.sin(Math.PI * u) * 0.8);
    }
  },
  // the board skimming the snow: a spray thrown up off its tail, puffs rolling out
  skim: (ctx, f, { board, st }) => {
    if (!board) return;
    const at = (st.skim ??= [board[0], board[1]]);
    const u = clamp(f.T / 0.58, 0, 1);
    // (a few round puffs thrown up and back off its tail in a fan, each its own way, falling as they fade)
    const P = [[-2.4, 0.9, 1.9], [-1.9, 1.3, 1.5], [-2.8, 0.5, 2.2], [-1.4, 1.6, 1.2], [-2.2, 1.1, 1.0], [-3.1, 0.3, 1.6]];
    P.forEach(([vx, vy, r], i) => {
      const k = clamp(u * 1.25 - i * 0.04, 0, 1);
      puff(ctx, at[0] - 8 + vx * 9 * k, at[1] - vy * 9 * k + 10 * k * k, r * (0.6 + 0.6 * Math.sin(Math.PI * Math.min(1, k + 0.15))), (1 - k) * 0.95);
    });
  },
  // the whip's crack at the scarf's tip: a round puff of frost and three flakes flung out
  crack: (ctx, f, { whip }) => {
    if (!whip) return;
    const u = clamp(f.T / 0.5, 0, 1);
    const r = 2 + u * 6;
    ctx.globalAlpha = (1 - u) * 0.9;
    ctx.strokeStyle = WIND;
    ctx.lineWidth = 1.4 * (1 - u) + 0.3;
    ctx.beginPath();
    ctx.arc(whip[0], whip[1], r, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
    puff(ctx, whip[0], whip[1], 2.4 * (1 - u), 1 - u);
    for (let i = 0; i < 3; i++) {
      const an = -0.8 + i * 0.8;
      flakeAt(ctx, whip[0] + Math.cos(an) * (3 + u * 9), whip[1] + Math.sin(an) * (3 + u * 9), 1.3, u * 4 + i, 1 - u);
    }
  },
  // the snow kicked up off the board's nose: a fan of puffs flying forward and falling
  spray: (ctx, f, { board }) => {
    if (!board) return;
    const u = clamp(f.T / 0.7, 0, 1);
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const an = -1.2 + k * 0.9 + f.n * 0.1;
      const sp = 16 + (i % 3) * 6;
      const x = board[0] + 10 + Math.cos(an) * sp * u * 1.4;
      const y = board[1] - 2 + Math.sin(an) * sp * u + 22 * u * u;
      puff(ctx, x, y, (1.2 + (i % 3) * 0.5) * (1 - u * 0.4), (1 - u ** 2) * 0.95);
    }
  },
  // the snow shaken out of its fur: puffs flying off all round
  shake: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.54, 0, 1);
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * TAU + 0.3;
      puff(ctx, body[0] + Math.cos(an) * (6 + u * 10), body[1] + Math.sin(an) * (8 + u * 8) + u * u * 6, 1.1 * (1 - u * 0.5), 1 - u);
    }
  },
  // beaten: three flakes circling its head
  stars: (ctx, f, { head }) => {
    for (let i = 0; i < 3; i++) {
      const an = f.T * 6 + (i * TAU) / 3;
      flakeAt(ctx, head[0] + Math.cos(an) * 9, head[1] - 10 + Math.sin(an) * 2.4, 1.3, an, clamp(f.T / 0.15, 0, 1));
    }
  },
  // landing in the snow: a soft puff either side
  plop: (ctx, f, { body }) => {
    const u = clamp(f.T / 0.24, 0, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) puff(ctx, body[0] + s * (6 + u * 6 + i * 2), -1 - i * 1.2 - u * 2, 1.6 - i * 0.3, 1 - u * 0.7);
  },
};
export function ermineFx(ctx, a, m, at) {
  if (!m) return;
  const st = (a.mo.erFx ??= {});
  const seen = new Set();
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const f of a.er?.fx ?? []) {
    seen.add(f.k);
    FX[f.k]?.(ctx, f, { a, st, ...at });
  }
  ctx.restore();
  for (const k of ['skim']) if (!seen.has(k)) delete st[k];
}
