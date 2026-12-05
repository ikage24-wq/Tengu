// Attack and skill moves for the hero. Each move maps its progress (0-1) to:
//   weapon, arm  — weapon angle (deg, 0 = up, + tips forward) and attack-arm angle (deg, 0 = down,
//                  90 = straight forward, 180 = straight up)
//   rig(r)       — body tweaks on the solved rig (lean, squat, legs, the free arm, face)
//   lift, lunge  — whole-body hop (px up) and forward shove (px), drawn only (no physics)
//   tilt         — whole-body lean in radians (+ forward), turn (for spins: only its sign is drawn,
//                  as a clean mirror flip), stretch (ignored: the figure never squashes or stretches)
//   orbit        — the weapon angle is the blade's path around the body as seen, so it keeps that
//                  path when a turn flips the figure (a spin's sweep runs on instead of mirroring)
//   trail        — whether the weapon tip leaves a ribbon
//   pull, nock   — for bows: how far the string is drawn back (0-1) and whether an arrow is on it;
//   twang, spares  the string ringing after the loose (0-1), and spare arrows held in the draw hand
// `dur` is the move's length in seconds, so long ultimates can loop their motion.

import { LIFE_MOVES, LIFE_MIN } from './life-moves.js';
import { WHIRL as SPIN, whirlTurns } from '../data/whirl.js';
import { RUSH as BULL } from '../data/rush.js';
import { SPLIT } from '../data/split.js';
import { SHOUT } from '../data/shout.js';
import { BOOMER } from '../data/boomer.js';
import { LEAP } from '../data/leap.js';
import { METEOR as MG_METEOR } from '../data/meteor.js';
import { GOLF } from '../data/golf.js';
import { BOMB } from '../data/bomb.js';
import { RAIN } from '../data/rain.js';
import { GRAPPLE } from '../data/grapple.js';
import { BALLOON } from '../data/balloon.js';
import { RICOCHET } from '../data/ricochet.js';
import { BACKFLIP } from '../data/backflip.js';
import { PHANTOM, PHANTOM_DUR, PHANTOM_RUN, passAt } from '../data/phantom.js';
import { FLASH } from '../data/flashstorm.js';
import { TWIN as TWIN_BOOM } from '../data/twinboom.js';
import { SDASH } from '../data/sdash.js';
import { WDANCE, wdanceSpin } from '../data/whirldance.js';
import { ROD } from '../data/rod.js';
import { BLIZZ, blizzDur, blizzStop, blizzRock } from '../data/blizzard.js';
import { TBLINK } from '../data/tblink.js';
import { HWAVE } from '../data/hwave.js';
import { SOCIAL_MOVES, SOCIAL_MIN } from './social-moves.js';
import { EMOTE_MOVES, EMOTE_MIN } from './emote-moves.js';
import { VILLAIN_MOVES, VILLAIN_MIN } from './villain-moves.js';

const RES = 2;
const q = (v) => Math.round(v * RES) / RES;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const ease = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t;
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(((p - a) / (b - a)) * Math.PI));

// The string ringing after the loose: 1 at the release frame, gone over the next few frames (the
// bow springs straight in about 0.03 s, then rings down; research/archery.md 4, 6).
const twang = (p, at) => (p < at ? 0 : Math.max(0, 1 - (p - at) / 0.14));


function tuck(r) {
  r.air = true;
  r.frontLeg = [2.6, -5, 10];
  r.backLeg = [-1.6, -2.6, -10];
}
// Tucked in the air, the legs kicking out with a blow (`k` 0..1, the fluid pass 2026-12-05): the
// front leg pushed out ahead, the back one flung behind, so an air swing moves the whole body.
function airKick(r, k) {
  tuck(r);
  r.frontLeg = [q(2.6 + 1.2 * k), q(-5 + 2.4 * k), Math.round(10 + 16 * k)];
  r.backLeg = [q(-1.6 - 1 * k), q(-2.6 + 1.2 * k), Math.round(-10 - 18 * k)];
}
function lungeLegs(r, k = 1) {
  r.frontLeg = [q(3.6 * k), 0, 4];
  r.backLeg = [q(-3 * k), 0, -10];
}
function wideLegs(r) {
  r.frontLeg = [3, 0, 2];
  r.backLeg = [-3, 0, -2];
}
function strikeFace(r) {
  r.mouth = 'open';
}

// Easing for slow, flowing figures (a sine in-out, never the snap of a strike), and legs that
// glide between stances: `danceLegs` starts from standing and blends toward each
// [weight, frontLeg, backLeg] in turn. Held poses breathe
// (`breathe`, a small rise and fall over the figure) so a long hold never freezes.
const soft = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
// A settle wobble over [a, b] (the fluid pass, 2026-12-05): eases in from rest, swings one way then
// a smaller swing back, and dies to rest. Added on top of a move's own figure for overshoot and settle.
const rebound = (p, a, b) => {
  const u = clamp01((p - a) / (b - a));
  return Math.sin(Math.PI * 2 * u) * (1 - u) ** 2 * soft(u * 4);
};
function danceLegs(r, ...stances) {
  let f = [0.8, 0, 0];
  let b = [-0.8, 0, 0];
  for (const [w, front, back] of stances) {
    const k = clamp01(w);
    f = f.map((v, i) => lerp(v, front[i], k));
    b = b.map((v, i) => lerp(v, back[i], k));
  }
  const grid = ([dx, dy, a]) => [q(dx), q(dy), Math.round(a / 2) * 2];
  r.frontLeg = grid(f);
  r.backLeg = grid(b);
}
const breathe = (p) => Math.sin(p * Math.PI * 3);
// While a thrown weapon is in flight (the Blade Dancer's ring), between two moments of a move.
const rel = (p, a, b) => (p >= a && p < b ? 1 : 0);
// The dancers' footwork (the 2026-11-04 footwork pass). `ballon`: after a figure lands she rebounds
// off the floor twice, a little temps levé and a smaller one (back to rest by the end), so a held
// line keeps dancing instead of freezing. `SAUTE`: the legs in a ballet hop, front foot tucked and
// the back heel kicked up behind, toe pointed. `KICKLINE`: the Blade Dancer's showgirl skip, the
// front knee popped up high. `cabriole`: the Sky Dancer's legs beating together in the air.
const ballon = (p, a) => 2.4 * bump(p, a, a + (1 - a) * 0.45) + 0.9 * bump(p, a + (1 - a) * 0.45, a + (1 - a) * 0.85);
const SAUTE = [[1.6, -2.6, 14], [-2.6, -4.6, -58]];
const KICKLINE = [[3.2, -7, 46], [-1.2, -1.4, -12]];


// The Sunfeather's bow (docs/design/sunfeather.md): one shot's beats as eased amounts, so every move
// keeps the same real draw: the bow raised to upright (`up`), the string drawn back to her cheek
// (`draw`), the loose at `loose` (the string snaps straight in a blink, research/archery.md 4), the
// draw hand flying on back after it (`after`, the archer's finish), and settling (`rest`).
function sunBow(p, { raise = [0, 0.2], pull = [0.16, 0.44], loose = 0.48, back = [0.72, 1] } = {}) {
  const up = ease(seg(p, raise[0], raise[1]));
  const draw = ease(seg(p, pull[0], pull[1]));
  const shot = p >= loose;
  const after = ease(seg(p, loose, loose + 0.14));
  const rest = soft(seg(p, back[0], back[1]));
  return { up, draw: shot ? 0 : draw, nock: !shot, shot, after, rest, twang: twang(p, loose) };
}
// Her draw hand: at the string while she draws, flung on back after the loose, and home at rest.
const drawHand = (b, k = 1) => (b.shot ? [q((-7 * b.after) * k * (1 - b.rest) + 2 * b.rest * 0), q(-3 * (1 - b.rest))] : [q(2 - 6 * b.draw), -3]);
// The Archer's draw hand through one shot (2026-12-05, the player: "add way more animation
// frames"): down and back to the quiver at her hip, an arrow plucked out and swept up onto the
// string (over her shoulder, her big head hid it), drawn back to her cheek, loosed and flung back, then home. `k` the shot's beats (0-1 of
// the move): reach, pluck, nock, drawn, loose, home. Returns the hand, the draw (0-1), whether an
// arrow sits on the string, and the kick after the loose (0-1, out and back).
function quiverHand(p, k) {
  const x = keyed(p, [[0, 0], [k.reach, -3, ease], [k.pluck, -4.6, soft], [k.nock, 2.4, cutE], [k.drawn, -4.2, soft], [k.loose, -4.4], [k.loose + 0.05, -8.5, ease], [k.loose + 0.16, -7], [k.home, 0, soft]]);
  const y = keyed(p, [[0, 0], [k.reach, 2.6, ease], [k.pluck, 3.6, soft], [k.nock, -3.2, cutE], [k.drawn, -3, soft], [k.loose, -3], [k.loose + 0.05, -4.6, ease], [k.loose + 0.16, -3.6], [k.home, 0, soft]]);
  const draw = p >= k.loose ? 0 : ease(seg(p, k.nock, k.drawn));
  const kick = ease(seg(p, k.loose, k.loose + 0.07)) * (1 - soft(seg(p, k.loose + 0.1, k.home)));
  return { hand: [q(x), q(y)], draw, nock: p >= k.nock && p < k.loose, kick, twang: twang(p, k.loose), shot: p >= k.loose };
}
// The Archer's quick shot from a hang in the air (her air string, 2026-12-05): knees tucked, an
// arrow plucked from her hip and snapped down at them, the bow tipped down; the kick hops her back a
// little and her legs kick out, the other way round on the second (`flip`).
function airShot(p, { flip = 1 } = {}) {
  const h = quiverHand(p, { reach: 0.06, pluck: 0.16, nock: 0.26, drawn: 0.4, loose: 0.46, home: 0.9 });
  const kick = bump(p, 0.46, 0.8);
  return {
    face: p < 0.12 ? { lid: 0.2, mouth: 'o', brows: [[0, 0.6], [0, 0.6]] }
      : !h.shot ? (flip > 0 ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] } : { lid: 0.4, mouth: 'pout', brows: [[-0.3, 0.6], [-0.3, 0.6]] })
        : p < 0.82 ? (flip > 0 ? { lid: 0, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] } : { closed: [false, true], mouth: 'cat', brows: [[0.2, 0.4], [0.1, 0.6]] }) : undefined,
    weapon: keyed(p, [[0, -40], [0.1, -50, ease], [0.26, 36, cutE], [0.34, 28, soft], [0.46, 30], [0.5, 14, ease], [0.64, 22, soft], [0.8, 12, soft], [1, -40, soft]]),
    arm: keyed(p, [[0, 70], [0.1, 62, ease], [0.26, 112, cutE], [0.34, 106, soft], [0.46, 107], [0.5, 99, ease], [0.64, 104, soft], [1, 70, soft]]),
    pull: h.draw, nock: h.nock, twang: h.twang,
    lift: q(keyed(p, [[0, 0], [0.14, -0.8, ease], [0.46, -0.6], [0.52, 1.6, ease], [0.72, 0.4, soft], [1, 0, soft]])),
    lunge: -1.4 * h.kick,
    tilt: keyed(p, [[0, 0], [0.1, 0.05, ease], [0.26, 0.12, cutE], [0.46, 0.11], [0.52, -0.05, ease], [0.68, 0.03, soft], [0.84, -0.01, soft], [1, 0, soft]]),
    squash: 0.05 * bump(p, 0, 0.2) - 0.04 * kick + 0.02 * bump(p, 0.8, 1),
    rig: (r) => {
      r.backArm = h.hand;
      r.air = true;
      const front = flip > 0 ? kick : 0.4 * kick;
      const back = flip > 0 ? 0.4 * kick : kick;
      r.frontLeg = [q(2.4 + 1.2 * front), q(-4.6 + 2 * front), Math.round(16 + 14 * front)];
      r.backLeg = [q(-2 - 1 * back), q(-3.6 + 1.6 * back), Math.round(-24 - 18 * back)];
      tails(r, keyed(p, [[0, 0], [0.12, 1], [0.28, 2], [0.46, 1], [0.52, -2.5, ease], [0.66, -1, soft], [0.8, 1.5, soft], [1, 0, soft]]));
      r.hairLift = kick > 0.4 ? 1 : 0;
      r.cape = Math.round(keyed(p, [[0, 0], [0.16, 2], [0.46, 1], [0.52, -4, ease], [0.7, 2, soft], [1, 0, soft]]));
    },
  };
}
// Twin-tails as whole steps (render/hero.js): `t` + swung forward, `tip` the ends' extra swing.
const tails = (r, t, tip = t * 1.6) => {
  r.hair = Math.max(-3, Math.min(3, Math.round(t)));
  r.hairTip = Math.max(-6, Math.min(5, Math.round(tip)));
};

// The Phoenix's crossbow (docs/design/sunfeather.md): it never bends; she shoulders it (`up`), the
// bolt kicks it up and her back (`kick`, a fast hit and a slower settle, research/archery.md 19-20),
// and she lowers it (`rest`). Angles: 0 level and aimed, below 0 the muzzle up, above 0 down.
function xbow(p, { raise = [0, 0.3], fire = 0.52, back = [0.76, 1] } = {}) {
  const up = ease(seg(p, raise[0], raise[1]));
  const shot = p >= fire;
  const kick = shot ? Math.max(0, 1 - (p - fire) / 0.16) ** 2 * Math.min(1, (p - fire) / 0.02) : 0;
  const rest = soft(seg(p, back[0], back[1]));
  return { up, shot, kick, rest };
}
// The crank: her back hand winding round at the crossbow's side, `turns` times over `w` (0-1).
const crankHand = (w, turns = 2) => [q(2.5 + 2 * Math.cos(w * turns * Math.PI * 2)), q(-0.5 + 2 * Math.sin(w * turns * Math.PI * 2))];

// The Songbird's song over a shot of hers (docs/design/sunfeather.md): she sways in time and bobs
// on the beat, singing (mouth open on the beats), and after the loose her free hand conducts a
// little flourish up and out. `beat` beats over the move; `flourish` the stretch it plays over.
function sung(mv, p, { beat = 2, flourish = [0.62, 0.96] } = {}) {
  const ph = p * Math.PI * beat;
  const fl = bump(p, flourish[0], flourish[1]);
  return {
    ...mv,
    tilt: (mv.tilt ?? 0) + 0.045 * Math.sin(ph),
    lift: (mv.lift ?? 0) + 0.8 * (1 - Math.cos(ph * 2)) * 0.5,
    rig: (r) => {
      mv.rig?.(r);
      if (fl > 0.05) {
        const [bx, by] = r.backArm ?? [0, 0];
        r.backArm = [q(bx + 4.5 * Math.sin(Math.PI * fl * 0.5) + 2 * fl), q(by - 5 * fl)];
      }
      if (Math.sin(ph) > 0.4 && r.mouth !== 'grit') r.mouth = 'o';
      if (fl > 0.5) r.eyes = 'happy';
    },
  };
}

// A backflip (the Thief's way out of a finisher): spring up and turn right over backwards, tucked,
// and land low. `k` scales the height.
function backflip(t, k = 1) {
  const f = ease(t);
  const hop = Math.sin(t * Math.PI);
  const land = bump(t, 0.82, 1);
  return {
    weapon: 25, arm: 60, lift: 24 * k * hop, tilt: -f * Math.PI * 2,
    rig: (r) => { if (hop > 0.25) tuck(r); else if (t > 0) { r.squat = land > 0.2 ? 2 : 1; wideLegs(r); } r.backArm = [-2, -3]; r.hairLift = hop > 0.3 ? -1 : 0; r.cape -= hop > 0.3 ? 3 : 0; },
  };
}

// ---------- The Warrior (the base job, made from scratch 2026-12-02) ----------
// Weighty but never slow: every swing winds up into a short held beat, snaps through in a flash
// that carries past the hit, holds its follow-through, then eases back to the shoulder (`wrBeats`:
// wind, hold, cut and follow-through as shares of the move; the rest is the settle). She steps
// into every blow, her hair and cape trail it, and she always lands back at rest.
const WR_W = -58;
// (A hit reaction's shape over its play (render/duel.js REACT): in over its first 2 frames of 30,
// held to REACT_HOLD, eased back by the end.)
const REACT_HOLD = 0.6;
const reactK = (p) => Math.min(1, p / 0.07) * (1 - soft(seg(p, REACT_HOLD, 1)));
const WR_A = 54;
function wrBeats(p, wind, hold, cut, follow) {
  const c0 = wind + hold;
  // (The wind-up eases out of rest as well as into its peak: starting it at full speed popped
  // the blade on the first frame, 2026-12-03.)
  return [soft(seg(p, 0, wind)), ease(seg(p, c0, c0 + cut)), soft(seg(p, c0 + cut + follow, 1))];
}
// A value through keyframes [p, v, curve] (each stretch eased with its own curve, soft unless it
// says), held before the first and after the last.
function keyed(p, keys) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, va] = keys[i - 1];
    const [b, vb, f] = keys[i];
    if (p <= b) return lerp(va, vb, (f ?? soft)(seg(p, a, b)));
  }
  return keys[keys.length - 1][1];
}
// A cut's own curve: quick out of its start, slowing into the blow without stopping dead.
const cutE = (t) => lerp(soft(t), ease(t), 0.5);
// Where the Warrior's newer drawings land their blows (0-1 of the move), exactly where world/melee.js
// WR_FRAMES puts them ((frame - 1) / total): the cross cuts' three, the twin stab's two, the
// crescent's one. tests/anim.test.js checks the two agree.
const XCUT = [5 / 34, 11 / 34, 17 / 34];
const TWIN = [6 / 30, 12 / 30];
const SKY = 13 / 46;
// Skybreaker's key frame: held from the blow until [0], let go by [1]; the arm, blade and lean held at.
const KEY_SKY = [0.38, 0.46, 122, 4, 0.04, 9.6];
// Her skills' blows (world/melee.js WR_SKILL_FRAMES), the same way.
const RUSH = 11 / 40;
const RISE = 7 / 44;
const WHIRL = [8 / 52, 16 / 52, 24 / 52];
// The jab string's fourth step (world/melee.js WR_FRAMES jab3), the same way.
const HEAVY = 7 / 36;
const WAVE = 11 / 40;
// The second four skills (2026-12-03), the same way.
const CRESC = 7 / 42;
const PETAL = 4 / 48;
// The specials, Smash style (2026-12-04: one Special key and a direction), the same way.
const STEEL = 15 / 50;
const LUNGE = 10 / 42;
// (Skylark's two blows and Reel Cut's, on the ground and in the air, 2026-12-04.)
const LARK = [4 / 38, 14 / 38];
const HOOK = 9 / 38;
const HOOK_AIR = 8 / 34;
const BRK = 26 / 58;
const COMET = [6 / 34, 11 / 34];
// The up, down and air strings' blows (world/melee.js WR_FRAMES, 2026-12-03), the same way.
const HALO = 6 / 30;
const POGO = [4 / 30, 10 / 30];
const HOP = 7 / 30;
const ASCEND = 8 / 46;
const STAB = 6 / 30;
const LOWX = [4 / 30, 10 / 30];
const FLICK = 6 / 32;
const QUAKE = 11 / 46;
const AIRBACK = 6 / 26;
const METEOR = 9 / 40;
// The usual face: gritted through the wind-up, open on the blow.
// The combat joints on one of her drawings (a try-out, 2026-12-03, beside the drawing as it is, for
// the player to pick): the arm free to go as high as the drawing says (`free`; over her head it goes
// behind it, `armBack`), both hands on the hilt while `both` (0-1) says, the hand drawn in close as
// she hauls the blade (`reach`), and the head and the twin-tails trailing the body as the blade comes
// through (`from` to the blow at `hit`), then catching up and swinging past it. A chop can instead
// end like a kendo strike (`to`: [arm, weapon]): the cut stops with both arms out in front and the
// blade level at head height, held till `rel`, her lean eased (`lean`): her chops used to follow
// through down to the floor, where a big sword's crossguard dug into it.
// The twin-tails swinging (`tail`, + forward), and hanging as she bends forward (`hang`, 0-1): they
// swing back towards her, as gravity holds them, instead of tipping forward with her (down by her
// ankles, tipped, they went under the floor); swung back more at the ends than the roots, they
// curve up a little, too.
function hangTails(r, tail, hang) {
  const t = tail > 0 ? tail * (1 - hang) : tail;
  r.hair = Math.max(-3, Math.min(3, Math.round(lerp((r.hair ?? 0) + t, 3, hang))));
  r.hairTip = Math.max(-6, Math.min(5, Math.round(lerp((r.hairTip ?? 0) + t * 1.5, -6, hang))));
  if (hang > 0.5) r.hairLift = -1;
}
// (`thru` [arm, weapon, frames-ish p]: the follow-through (2026-12-03, the player: "I dont feel like the
// sword is even swinging just stabbing"). Held level at them after the cut, every blade read as a
// stab; now the cut carries on past them over the next few frames to where the swing ends (low
// ahead for a chop, high behind for a rising cut, wrapped round her for a heavy) and is held there,
// the finished pose, until `rel`.)
function onJoints(mv, p, { both, from, hit, reach = null, to = null, thru = null, rel = [0.62, 0.8], lean = 1, front = false }) {
  const lagIn = soft(seg(p, hit, hit + 0.1));
  const cutting = soft(seg(p, from, hit)) * (1 - lagIn);
  const lag = lagIn * (1 - soft(seg(p, hit + 0.2, hit + 0.42)));
  const base = mv.rig;
  const hold = to ? ease(seg(p, from, hit)) * (1 - soft(seg(p, rel[0], rel[1]))) : 0;
  let arm = to ? lerp(mv.arm, to[0], hold) : mv.arm;
  // (`to[1]` null: the arm held, the blade left as drawn.)
  let weapon = to && to[1] != null ? lerp(mv.weapon, to[1], hold) : mv.weapon;
  if (thru) {
    const go = ease(seg(p, hit, hit + (thru[2] ?? 0.08))) * (1 - soft(seg(p, rel[0], rel[1])));
    arm = lerp(arm, thru[0], go);
    weapon = lerp(weapon, thru[1], go);
  }
  // (The blade's angle taken within one turn for the behind-the-head check: a swing written on past
  // -180 (the up air's -316, pointing up and forward) hid her hands behind her head.)
  const tilt = (mv.tilt ?? 0) * (1 + (lean - 1) * soft(seg(p, from, hit)) * (1 - soft(seg(p, rel[0], rel[1]))));
  return {
    ...mv, arm, weapon, tilt, swayLean: 0.4, free: true, armBack: !front && arm > 132 && ((((weapon % 360) + 540) % 360) - 180) < 30, both, reach: reach ?? mv.reach,
    rig: (r) => {
      base?.(r);
      r.hx = q((r.hx ?? 0) - 1.4 * cutting + 0.6 * lag);
      r.tilt = Math.round(((r.tilt ?? 0) - 4 * cutting + 8 * lag) / 2) * 2;
      // (Hanging through the blow, when she bends forward over it, the held strike included.)
      hangTails(r, -3 * cutting + 3 * lag, Math.max(Math.min(1, Math.max(0, tilt) / 0.2), to ? soft(seg(p, from, hit)) * (1 - soft(seg(p, rel[0], rel[1]))) : 0));
    },
  };
}
// (Her face through a Warrior blow: eyes narrowed and teeth set in the wind-up, a yell on the cut,
// a pleased grin as she comes out of it. 2026-12-05, the fluid pass.)
function wrFace(r, w, c, s) {
  if (w > 0.5 && c < 0.3) {
    r.mouth = 'grit';
    r.eyes = 'half';
  } else if (c > 0.3 && s < 0.35) r.mouth = 'yell';
  else if (c > 0.3 && s < 0.8) r.mouth = 'grin';
}

export const MOVES = {
  // ---- The feel moves (world/feel.js, 2026-12-02: DMC and Smash) ----
  // The pause combo's flurry: five quick stabs from the hip, then she drops and cuts up through
  // them to throw them in the air.
  wrflurry(p) {
    const ph = seg(p, 0.04, 0.5) * 5;
    const n = Math.min(4, Math.floor(ph));
    const fr = ph >= 5 ? 1 : ph - n;
    const ext = p < 0.04 ? 0 : fr < 0.4 ? ease(fr / 0.4) : 1 - soft((fr - 0.4) / 0.6);
    const stab = ease(seg(p, 0, 0.05)) * (1 - ease(seg(p, 0.5, 0.56)));
    const drop = ease(seg(p, 0.5, 0.56));
    const c = ease(seg(p, 0.57, 0.67));
    const s = soft(seg(p, 0.8, 1));
    const sw = n % 2 ? -8 : 6;
    let weapon = lerp(WR_W, 90 + sw * ext, stab);
    let arm = lerp(WR_A, lerp(34, 92, ext), stab);
    if (drop > 0) {
      weapon = c > 0 ? lerp(200, -20, c) : lerp(90, -160, drop);
      arm = c > 0 ? lerp(24, 160, c) : lerp(40, 24, drop);
    }
    return {
      weapon: lerp(weapon, WR_W, s), arm: lerp(arm, WR_A, s),
      lunge: (3 + 6 * ext) * stab + 8 * c * (1 - s), lift: 3 * c * (1 - s), tilt: 0.12 * stab - 0.08 * c * (1 - s), trail: (stab > 0.5 && ext > 0.5) || (c > 0 && p < 0.74),
      rig: (r) => {
        r.squat = q(1.4 * stab + 2.6 * drop * (1 - c));
        danceLegs(r, [stab, [5, 0, 10], [-5, 0, -16]], [c * (1 - s), [4.4, -1.2, 12], [-4, 0, -10]]);
        // (The front foot steps out into the stance, lifted as it goes, never dragged.)
        r.frontLeg[1] -= q(2 * bump(p, 0, 0.08));
        r.backArm = [q(4 * stab - 3 * ext * stab), q(-1 * stab)];
        r.hairLift = c > 0.3 && s < 0.5 ? -1 : stab > 0.5 ? 1 : 0;
        r.cape = Math.round(-4 * stab - 4 * c * (1 - s));
        if (stab > 0.5 || (c > 0.3 && s < 0.5)) strikeFace(r);
      },
    };
  },
  // ---- Grabs (world/grab.js, 2026-12-02; the player: "better to grab with the weapon"): she runs
  // it through and carries it on the blade, and every throw is a swing of the sword with it on the
  // end (the monster rides the blade's tip, world/grab.js holdAt). Weapon angles: 0 up, 90 straight
  // out ahead, 180 down, -90 straight back. ----
  // The reach: drawn back a hair, then a quick straight thrust that runs it through.
  wrgrab(p) {
    const w = ease(seg(p, 0, 0.16));
    const c = ease(seg(p, 0.16, 0.28));
    const s = soft(seg(p, 0.72, 1));
    const k = c * (1 - s);
    return {
      weapon: lerp(lerp(WR_W, 60, w * (1 - c)), 90, k), arm: lerp(lerp(WR_A, 36, w * (1 - c)), 92, k),
      lunge: -2 * w * (1 - c) + 12 * k, tilt: 0.22 * k, trail: c > 0 && p < 0.4,
      rig: (r) => {
        r.squat = q(1.2 * w * (1 - c) + 1.6 * k);
        danceLegs(r, [w * (1 - c), [2, 0, 2], [-4, 0, -8]], [k, [6, 0, 16], [-5, 0, -24]]);
        r.frontLeg[1] -= q(2 * bump(p, 0.12, 0.3));
        r.backArm = [q(-2 * w * (1 - c) + 5 * k), q(-1 * k)];
        r.hairLift = k > 0.4 ? 1 : 0;
        r.cape = Math.round(-6 * k);
        if (w > 0.5 && c < 0.3) r.mouth = 'grit';
        else if (k > 0.4) strikeFace(r);
      },
    };
  },
  // Holding it up on the end of her blade: braced, the sword out ahead and a little raised, her free
  // hand up on the grip with the other, a heave now and then to keep it there.
  // (Polished 2026-12-04, the player: "a lot of stiff animations": one slow breath over the whole
  // hold read as frozen. Now she heaves on a beat, ~2.4 a second by the clock not the hold's length:
  // dips into it, the blade jerked up, her body leaning back into the pull and bobbing up after.)
  wrhold(p, dur = 1.4) {
    const s = p * dur;
    const u = (s * 2.4) % 1;
    const b = u < 0.35 ? soft(u / 0.35) : 1 - soft((u - 0.35) / 0.65);
    return {
      weapon: 78 - 9 * b, arm: 86 - 3 * b, lunge: 6 - 1.5 * b, tilt: 0.1 - 0.06 * b, lift: 0.8 * b,
      rig: (r) => {
        r.squat = q(1 + 1.2 * b);
        danceLegs(r, [1, [5, 0, 10], [-5, 0, -16]]);
        r.backArm = [5, q(-2 - b)];
        r.cape = -3;
        r.mouth = 'grit';
      },
    };
  },
  // A jab: the blade driven on into it and wrenched.
  wrpummel(p) {
    const k = bump(p, 0.05, 0.7);
    return {
      weapon: 76 + 10 * k, arm: 86 + 6 * k, lunge: 6 + 5 * k, tilt: 0.1 + 0.1 * k,
      rig: (r) => {
        r.squat = q(1.2 + 0.6 * k);
        danceLegs(r, [1, [5, 0, 10], [-5, 0, -16]], [k, [7, 0, 20], [-6, 0, -26]]);
        r.backArm = [q(5 + 2 * k), q(-2)];
        r.cape = Math.round(-3 - 3 * k);
        r.mouth = k > 0.4 ? 'open' : 'grit';
      },
    };
  },
  // Fling: the blade raised up and back over her shoulder with it, then cast out ahead, slinging it
  // off the end along the floor.
  wrthrowf(p) {
    const w = ease(seg(p, 0, 0.32));
    const c = ease(seg(p, 0.34, 0.48));
    const s = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(lerp(76, 0, w), 118, c), WR_W, s), arm: lerp(lerp(lerp(86, 160, w), 70, c), WR_A, s),
      lunge: (6 - 9 * w * (1 - c) + 14 * c) * (1 - s), tilt: (0.1 - 0.24 * w * (1 - c) + 0.36 * c) * (1 - s), trail: c > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(2 * w * (1 - s));
        danceLegs(r, [1 - s, [5, 0, 10], [-5, 0, -16]], [w * (1 - c), [3, 0, 2], [-6, 0, -18]], [c * (1 - s), [7, 0, 24], [-6, 0, -34]]);
        r.backArm = [q(lerp(lerp(5, -4, w), 6, c) * (1 - s)), q(lerp(lerp(-2, -6, w), -2, c) * (1 - s))];
        r.hairLift = c > 0.3 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-7 * c * (1 - s));
        if (w > 0.5 && c < 0.3) r.mouth = 'grit';
        else if (c > 0.3 && s < 0.6) strikeFace(r);
      },
    };
  },
  // Over the shoulder: the blade hauled straight up with it, then she arches back and brings it
  // right over her head to slam it into the floor behind her.
  wrthrowb(p) {
    const w = ease(seg(p, 0, 0.3));
    const c = ease(seg(p, 0.32, 0.5));
    const s = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(lerp(76, 4, w), -150, c), WR_W, s), arm: lerp(lerp(lerp(86, 168, w), 232, c), WR_A + 360 * (c > 0.5 ? 1 : 0), s),
      lunge: (6 - 4 * w - 6 * c) * (1 - s), lift: 3 * bump(p, 0.15, 0.5), tilt: (0.1 - 0.14 * w - 0.4 * c) * (1 - s), trail: c > 0 && p < 0.62,
      rig: (r) => {
        r.squat = q((1.4 * w * (1 - c) + 3 * c) * (1 - s));
        danceLegs(r, [1 - s, [5, 0, 10], [-5, 0, -16]], [c * (1 - s), [6, 0, 18], [-3, 0, -6]]);
        r.backArm = [q(lerp(lerp(5, 4, w), -6, c) * (1 - s)), q(lerp(lerp(-2, -6, w), -5, c) * (1 - s))];
        r.hairLift = c > 0.3 && s < 0.5 ? -1 : 0;
        r.cape = Math.round(5 * c * (1 - s));
        if (w > 0.4 && c < 0.3) r.mouth = 'grit';
        else if (c > 0.3 && s < 0.6) strikeFace(r);
      },
    };
  },
  // Sky toss: the blade dipped low with it, then flicked straight up, flinging it into the sky.
  wrthrowu(p) {
    const w = ease(seg(p, 0, 0.3));
    const c = ease(seg(p, 0.32, 0.44));
    const s = soft(seg(p, 0.62, 1));
    return {
      weapon: lerp(lerp(lerp(76, 112, w), -6, c), WR_W, s), arm: lerp(lerp(lerp(86, 58, w), 172, c), WR_A, s),
      lunge: (6 - 2 * c) * (1 - s), lift: 3 * c * (1 - s), tilt: (0.1 + 0.06 * w - 0.18 * c) * (1 - s), trail: c > 0 && p < 0.56,
      rig: (r) => {
        r.squat = q(3 * w * (1 - c));
        danceLegs(r, [1 - s, [5, 0, 10], [-5, 0, -16]], [w * (1 - c), [5, 0, 6], [-5, 0, -6]], [c * (1 - s), [2, -1, 0], [-2, -1, 0]]);
        r.backArm = [q(lerp(lerp(5, 4, w), 4, c) * (1 - s)), q(lerp(-2, -7, c) * (1 - s))];
        r.hairLift = c > 0.3 && s < 0.5 ? 1 : 0;
        if (w > 0.5 && c < 0.3) r.mouth = 'grit';
        else if (c > 0.3 && s < 0.6) strikeFace(r);
      },
    };
  },
  // Pile-driver: a hop with it raised high on the blade, then down onto it, driving the blade and
  // it into the floor ahead of her feet.
  wrthrowd(p) {
    const w = ease(seg(p, 0, 0.32));
    const c = ease(seg(p, 0.38, 0.48));
    const s = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(lerp(76, 14, w), 150, c), WR_W, s), arm: lerp(lerp(lerp(86, 160, w), 64, c), WR_A, s),
      lunge: 6 * (1 - s), lift: 5 * w * (1 - c), tilt: (0.1 + 0.3 * c) * (1 - s), trail: c > 0 && p < 0.6,
      rig: (r) => {
        if (w > 0.2 && c < 0.5) tuck(r);
        else danceLegs(r, [1 - s, [5, 0, 10], [-5, 0, -16]], [c * (1 - s), [6, 0, 14], [-5, 0, -20]]);
        r.squat = q(4 * c * (1 - s));
        r.backArm = [q(lerp(lerp(5, 3, w), 6, c) * (1 - s)), q(lerp(lerp(-2, -9, w), 1, c) * (1 - s))];
        r.hairLift = w > 0.3 && c < 0.5 ? -1 : c > 0.3 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(4 * w * (1 - c) - 6 * c * (1 - s));
        if (w > 0.4 && c < 0.3) r.mouth = 'grit';
        else if (c > 0.3 && s < 0.6) strikeFace(r);
      },
    };
  },
  // Up air: tucked with the blade low behind, then a big arc up over her head that ends high and
  // forward, the blade in sight the whole way (straight up it hid behind her head).
  wrairup(p) {
    const [w, c, s] = wrBeats(p, 0.24, 0.03, 0.12, 0.2);
    return {
      // (The blade drops back behind her for the wind-up, then scoops under and up: it used to
      // swing the long way round, forward through the target, in the wind-up. 2026-12-03.)
      // (Written one way all through the swing (-164 on to -316); it's put back the usual way round
      // (44) only once the blade is still, before it settles: a blade written two ways mid-swing read
      // to the follow-through as a turn back the other way, and it flicked. 2026-12-03.)
      weapon: s > 0 ? lerp(44, WR_W, s) : c > 0 ? lerp(-164, -316, c) : lerp(WR_W, -164, w), arm: lerp(lerp(lerp(WR_A, 22, w), 160, c), WR_A, s),
      // (The fluid pass, 2026-12-05: a little dip before the rise, a settle wobble at
      // home, and the legs flung down long as she stretches up.)
      lift: 8 * c * (1 - s) - 1 * bump(p, 0, 0.1), tilt: -0.04 * bump(p, 0, 0.1) + 0.1 * w * (1 - c) - 0.12 * c * (1 - s) + 0.04 * rebound(p, 0.72, 1), trail: c > 0 && p < 0.62,
      rig: (r) => {
        airKick(r, c * (1 - s));
        r.backArm = [q(-3 * w * (1 - c) + 2 * c * (1 - s)), q(2 * w * (1 - c) - 6 * c * (1 - s) + 2 * rebound(p, 0.72, 1))];
        r.hairLift = c > 0.3 && s < 0.6 ? -1 : 0;
        r.cape = Math.round(-5 * c * (1 - s) + 3 * rebound(p, 0.72, 1));
        wrFace(r, w, c, s);
        if (c > 0.3 && s < 0.2) r.mouth = 'yell';
        else if (s > 0.4 && s < 0.9) r.eyes = 'happy';
      },
    };
  },
  // The air spike: blade hauled up in both hands in mid-air, then hammered straight down.
  wrspike(p) {
    const [w, c, s] = wrBeats(p, 0.22, 0.03, 0.1, 0.18);
    return {
      weapon: lerp(lerp(lerp(WR_W, -40, w), 162, c), WR_W, s), arm: lerp(lerp(lerp(WR_A, 172, w), 80, c), WR_A, s),
      lift: 2 * w * (1 - c), tilt: -0.12 * w * (1 - c) + 0.3 * c * (1 - s), trail: c > 0 && p < 0.6,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-3 * w * (1 - c) + 4 * c * (1 - s)), q(-6 * w * (1 - c))];
        r.hairLift = -1;
        r.cape = -4;
        wrFace(r, w, c, s);
      },
    };
  },
  // The dodges (every job): a low dash forward, the weapon swept back out of the way and the body
  // flat out over the front foot; a backstep, a light hop back with the weapon raised to guard;
  // an air dash, tucked and leaning into it. All three land back on guard.
  dodgestep(p) {
    const go = ease(seg(p, 0, 0.18));
    const s = soft(seg(p, 0.62, 1));
    const k = go * (1 - s);
    return {
      weapon: lerp(WR_W, -128, k), arm: lerp(WR_A, 28, k), tilt: 0.34 * k, lift: 1.5 * Math.sin(Math.PI * seg(p, 0, 0.7)),
      rig: (r) => {
        r.squat = q(2.4 * k);
        danceLegs(r, [k, [6.4, 0, 28], [-5.4, -1, -46]]);
        r.backArm = [q(-6 * k), q(1 * k)];
        r.hairLift = k > 0.4 ? 1 : 0;
        r.cape = Math.round(-7 * k);
        if (k > 0.3) r.mouth = 'grit';
      },
    };
  },
  // The dash (world/dash.js, the combat remake from the pro footage): a two-frame crouch, then flat
  // out low over the front foot with the blade swept right back and the hair streaming, then a
  // crouch as she plants and comes up on guard.
  wrdash(p) {
    const crouch = ease(seg(p, 0, 0.1));
    const go = ease(seg(p, 0.06, 0.2));
    const s = soft(seg(p, 0.55, 1));
    const k = go * (1 - s);
    const plant = Math.sin(Math.PI * seg(p, 0.45, 0.9));
    return {
      weapon: lerp(WR_W, -150, k), arm: lerp(WR_A, 20, k), tilt: 0.5 * k + 0.08 * crouch * (1 - go),
      rig: (r) => {
        r.squat = q(3 * crouch * (1 - go) + 3.2 * k + 2.4 * plant * (1 - k));
        danceLegs(r, [k, [7.5, 0, 34], [-6.5, -1, -52]]);
        r.backArm = [q(-7 * k), q(2 * k)];
        r.hairLift = k > 0.3 ? 1 : 0;
        r.cape = Math.round(-9 * k);
        if (k > 0.3) r.mouth = 'grit';
      },
    };
  },
  // The double jump (world/feel.js airJump): a tucked forward flip, knees in and the blade held
  // in close, all the way round, opening out again on the way up to the top of the jump.
  wrairjump(p) {
    const t = ease(seg(p, 0, 0.82));
    const open = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(-20, WR_W, open), arm: lerp(150, WR_A, open), tilt: t * Math.PI * 2, air: 1,
      rig: (r) => {
        if (open < 0.5) tuck(r);
        r.backArm = [q(-3 * (1 - open)), q(-2 * (1 - open))];
        r.hairLift = open < 0.6 ? 1 : 0;
        r.cape = Math.round(-5 * (1 - open));
      },
    };
  },
  // The wake-up roll (world/duel.js wakeRoll): up off the floor in a tight tucked roll along it,
  // all the way round, the way she faces (wrroll) or back (wrrollback), up on guard at the end.
  wrroll(p) {
    return wakeRollPose(p, 1);
  },
  wrrollback(p) {
    return wakeRollPose(p, -1);
  },
  // Getting up off the floor in the duel (render/duel.js drawGetUp turns and carries her whole body;
  // this is her limbs, blade and face): dizzy where she lies, she pulls her knees in; rocks up over
  // them into a crouch, a hand pushing off the floor; squeezes her eyes and shakes her head clear;
  // and pops up off the crouch with a little hop, the blade brought up into her guard. (The player
  // 2026-12-04: "Need to improve the wake up from fall down animation right now its just a clip
  // back".)
  getup(p) {
    const k = (keys) => keyed(p, keys);
    const leg = (a, b, c) => [q(k(a)), q(k(b)), Math.round(k(c) / 2) * 2];
    return {
      weapon: k([[0, WR_W], [0.58, WR_W], [0.9, 53]]),
      arm: k([[0, 48], [0.58, 48], [0.9, 14]]),
      reach: k([[0, 8.6], [0.6, 8.6], [0.9, 9.7]]),
      rig: (r) => {
        // Legs: limp, knees pulled in, feet planted wide in the crouch, then standing.
        r.frontLeg = leg([[0, 1.5], [0.18, 2.6], [0.42, 2.6], [0.6, 3], [0.94, 0.8]], [[0, 0], [0.18, -5], [0.4, -5], [0.58, 0]], [[0, 10], [0.18, 10], [0.6, 2], [0.94, 0]]);
        r.backLeg = leg([[0, -1.5], [0.18, -1.6], [0.42, -1.6], [0.6, -3], [0.94, -0.8]], [[0, 0], [0.18, -2.6], [0.4, -2.6], [0.58, 0]], [[0, -10], [0.6, -2], [0.94, 0]]);
        r.air = p > 0.06 && p < 0.46;
        r.squat = q(k([[0, 0], [0.38, 0], [0.6, 4], [0.74, 4], [0.88, 0], [0.95, 1.2], [1, 0]]));
        // The free hand pushing off the floor behind her as she rocks up.
        r.backArm = [q(k([[0, -2], [0.2, -3], [0.45, -4], [0.66, -2], [0.9, 0]])), q(k([[0, -1], [0.2, 1], [0.45, 3], [0.66, 0]]))];
        // Head lolled, then shaken clear in the crouch (one way, the other, back), then held up.
        r.tilt = Math.round(k([[0, 8], [0.52, 8], [0.6, -6], [0.66, 6], [0.72, -4], [0.78, 0]]) / 2) * 2;
        if (p >= 0.58 && p < 0.74) r.eyes = 'blink';
        if (p >= 0.74) r.mouth = 'grit';
        r.hairLift = p > 0.78 && p < 0.88 ? -1 : p > 0.9 && p < 0.98 ? 1 : 0;
      },
    };
  },
  // (Polished 2026-12-04: she lands out of it with a give in the knees and a small dip forward,
  // instead of arriving at a stand.)
  dodgeback(p) {
    const go = ease(seg(p, 0, 0.2));
    const s = soft(seg(p, 0.66, 1));
    const k = go * (1 - s);
    const hop = Math.sin(Math.PI * seg(p, 0.04, 0.66));
    const give = bump(p, 0.62, 0.92);
    return {
      weapon: lerp(WR_W, 20, k) + 6 * give, arm: lerp(WR_A, 110, k) - 4 * give, tilt: -0.22 * k + 0.06 * give, lift: 6 * hop,
      rig: (r) => {
        if (hop > 0.35) tuck(r);
        else danceLegs(r, [k, [3, 0, 6], [-4, 0, -10]], [give, [3.4, 0, 8], [-3.6, 0, -10]]);
        r.squat = q(1.2 * k * (1 - hop) + 1.6 * give);
        r.backArm = [q(5 * k), q(-3 * k)];
        r.hairLift = hop > 0.3 ? -1 : 0;
        r.cape = Math.round(3 * k);
        if (k > 0.3) r.mouth = 'grit';
      },
    };
  },
  // Her guard (world/guard.js, the duel's X), held as long as it's up (progress over 4 s): the
  // blade brought up upright in front of her in both hands, a little sunk on bent knees, breathing.
  wrguard(p) {
    const k = ease(seg(p, 0, 0.025));
    return {
      weapon: lerp(WR_W, 12, k), arm: lerp(WR_A, 74, k), lunge: 2 * k, tilt: -0.05 * k,
      rig: (r) => {
        r.squat = q(1.3 * k);
        r.backArm = [q(4 * k), q(-3 * k)];
        r.cape = Math.round(-2 * k);
        if (k > 0.5) r.mouth = 'grit';
      },
    };
  },
  // The low guard (Down held with it): crouched deep behind the blade, held out low and level.
  wrguardlow(p) {
    const k = ease(seg(p, 0, 0.025));
    return {
      weapon: lerp(WR_W, 58, k), arm: lerp(WR_A, 46, k), lunge: 3 * k, tilt: 0.12 * k,
      rig: (r) => {
        r.squat = q(3.4 * k);
        r.backArm = [q(5 * k), q(-1 * k)];
        r.hairLift = 0;
        r.cape = Math.round(-3 * k);
        if (k > 0.5) r.mouth = 'grit';
      },
    };
  },
  // Hit reactions (the combat remake's polish batch, 2026-12-03, the player picked them: "a pose
  // per blow kind, held about 0.3 s"; render/duel.js drawReel). Each snaps in on the blow, holds
  // to `REACT_HOLD`, then eases back to standing; the blade hangs loose in her hand meanwhile.
  // High: head and body snapped back, arms flung up and back.
  hurthigh(p) {
    const k = reactK(p);
    return {
      weapon: lerp(WR_W, -128, k), arm: lerp(WR_A, -24, k), lunge: -6 * k, tilt: -0.38 * k,
      rig: (r) => {
        r.squat = q(1 * k);
        r.backArm = [q(-5 * k), q(-4 * k)];
        r.hairLift = k > 0.4 ? 1 : 0;
        r.cape = Math.round(4 * k);
        if (k > 0.3) r.mouth = 'open';
      },
    };
  },
  // Low: folded over the blow, knees bent, arms hanging forward.
  hurtlow(p) {
    const k = reactK(p);
    return {
      weapon: lerp(WR_W, 150, k), arm: lerp(WR_A, 158, k), lunge: -2 * k, tilt: 0.34 * k,
      rig: (r) => {
        r.squat = q(3 * k);
        r.backArm = [q(3 * k), q(2 * k)];
        r.hairLift = k > 0.4 ? -1 : 0;
        r.cape = Math.round(3 * k);
        if (k > 0.3) r.mouth = 'open';
      },
    };
  },
  // Middle: rocked back on bent knees, the blade arm flung back behind her, the blade trailing
  // (never forward at the one who hit her: that read as a strike back).
  hurtmid(p) {
    const k = reactK(p);
    return {
      weapon: lerp(WR_W, -150, k), arm: lerp(WR_A, -70, k), lunge: -3 * k, tilt: -0.16 * k,
      rig: (r) => {
        r.squat = q(2 * k);
        r.backArm = [q(-4 * k), q(-1 * k)];
        r.hairLift = k > 0.4 ? 1 : 0;
        r.cape = Math.round(3 * k);
        if (k > 0.3) r.mouth = 'open';
      },
    };
  },
  // Landing lag (world/feel.js): an air move cut short by the floor, a quick crouch on the
  // touchdown, the blade lowered, then up again.
  wrland(p) {
    const k = 1 - soft(seg(p, 0.3, 1));
    return {
      weapon: WR_W + (124 - WR_W) * k, arm: lerp(WR_A, 30, k), tilt: 0.12 * k, lunge: 1.5 * k,
      rig: (r) => {
        r.squat = q(4 * k);
        wideLegs(r);
        r.backArm = [q(-3 * k), q(1 * k)];
        r.hairLift = k > 0.5 ? 1 : 0;
        r.cape = Math.round(3 * k);
      },
    };
  },
  dodgeair(p) {
    const go = ease(seg(p, 0, 0.18));
    const s = soft(seg(p, 0.6, 1));
    const k = go * (1 - s);
    return {
      weapon: lerp(WR_W, -130, k), arm: lerp(WR_A, 26, k), tilt: 0.4 * k,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-6 * k), q(0)];
        r.hairLift = 1;
        r.cape = Math.round(-7 * k);
        if (k > 0.3) r.mouth = 'grit';
      },
    };
  },
  // ---- The Warrior's basic combo ----
  // Rising cut: dropped low and coiled with the point lowered to the floor ahead (where the chop
  // left it), then a quick diagonal cut up through them, rising onto her toes with it. (Not scooped
  // from behind her any more: the floor is in the way, so the blade flipped round in one frame.)
  wrrise(p) {
    const [w, c, s] = wrBeats(p, 0.28, 0.06, 0.1, 0.14);
    const rise = (t) => keyed(t, [[0, 0], [0.34, 0], [0.42, 1, cutE], [0.52, 1], [0.66, 0.45], [0.84, 0.08], [1, 0]]);
    // (Struck mid-arc, the blade still rising through them, and carried on up to high behind her
    // over the next three frames, the hands kept before her chest, held a beat: stopped straight
    // up at the blow, the cut ended where it struck and read as a poke.)
    return {
      // (Begun from its wind-up, low ahead, where the chop before it leaves the blade: begun from
      // the shoulder, mashed after the chop it flicked up onto her shoulder for a frame and back
      // down, 2026-12-03, the player: "the flow is extremely stiff".)
      weapon: keyed(p, [[0, 112], [0.12, 106, ease], [0.28, 112], [0.34, 116], [0.4, 62, cutE], [0.5, -24, ease], [0.58, -30], [0.76, WR_W + 10], [0.9, WR_W - 4], [1, WR_W]]),
      // (The hand kept at her chest through the wind-up: lowered, the floor tipped the blade up on
      // end before the cut.)
      arm: keyed(p, [[0, 106], [0.12, 100, ease], [0.28, 98], [0.34, 96], [0.4, 102, cutE], [0.5, 112, ease], [0.58, 110], [0.76, WR_A - 6], [0.9, WR_A + 3], [1, WR_A]]), firm: true,
      // (The body pass, 2026-12-03, the player: "extremely stiff": she coils down low and squashed
      // over the lowered blade, springs up tall onto her toes with the cut, stretched, the free arm
      // flung up, leans back on it, and rocks back down into her stance, never holding still.)
      lunge: keyed(p, [[0, 0], [0.28, -2], [0.34, -2.5], [0.4, 7, cutE], [0.48, 9, ease], [0.62, 7], [0.82, 2], [1, 0]]),
      lift: 2.6 * rise(p),
      tilt: keyed(p, [[0, 0], [0.28, 0.14], [0.34, 0.16], [0.4, -0.04, cutE], [0.48, -0.12, ease], [0.62, -0.06], [0.76, 0.03], [0.9, -0.01], [1, 0]]),
      squash: keyed(p, [[0, 0], [0.28, 0.06], [0.34, 0.07], [0.41, -0.08, cutE], [0.48, -0.03], [0.55, 0.02], [0.64, -0.01], [0.78, 0.025], [0.9, -0.01], [1, 0]]),
      trail: c > 0 && p < 0.56,
      rig: (r) => {
        const coil = keyed(p, [[0, 0], [0.28, 1], [0.34, 1], [0.4, 0, cutE]]);
        const up = rise(p);
        r.squat = q(3 * coil + 0.3 * up);
        danceLegs(r, [coil, [3.6, 0, 8], [-4.6, 0, -14]], [up, [4.4, -1.2, 12], [-4, 0, -10]]);
        r.hipIn = q(0.5 * coil - 0.3 * up);
        // (The free arm flung up with the cut, then down and round in a little circle as she lands.)
        const roll = bump(p, 0.62, 0.95);
        r.backArm = [q(-4 * coil + 4 * up - 3 * roll), q(2 * coil - 6 * up + 2 * Math.sin(seg(p, 0.62, 0.95) * Math.PI * 2) * roll)];
        r.hairLift = up > 0.3 && p < 0.7 ? 1 : coil > 0.5 ? -1 : 0;
        r.cape = Math.round(3 * coil - 6 * up);
        wrFace(r, w, c, s);
      },
    };
  },
  // Backhand chop: reared back with the blade high over her head, then chopped down and across
  // with her whole weight, hair whipping after it.
  wrchop(p) {
    const [w, c, s] = wrBeats(p, 0.3, 0.05, 0.09, 0.16);
    // (The body pass, 2026-12-03, the player: "The animations and flow is extremely stiff": the
    // blade swung and the body stood still. Now she rears up tall over it, drives her whole weight
    // down into the step, squashes into the blow, leans on through it with her free arm flung back,
    // and rocks back up out of it, never holding still.)
    const rear = keyed(p, [[0, 0], [0.3, 1], [0.36, 1], [0.41, 0, cutE]]);
    const drive = keyed(p, [[0, 0], [0.35, 0], [0.42, 1, cutE], [0.5, 1], [0.64, 0.5], [0.82, 0.1], [1, 0]]);
    return {
      // (Struck mid-arc, the blade still coming down through them, carried on through to low ahead
      // over the next three frames (as low as the floor lets a blade this big go from her chest),
      // held a beat, then eased back up onto her shoulder: held level at them, it read as a stab.)
      // (The fluid pass, 2026-12-05: a little dip of the blade before she rears it up; coming home it
      // swings up past her shoulder and settles back.)
      weapon: keyed(p, [[0, WR_W], [0.07, WR_W + 14, ease], [0.3, -40], [0.35, -46], [0.4, 52, cutE], [0.5, 120, ease], [0.58, 114], [0.78, WR_W - 12], [0.9, WR_W + 5], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.07, WR_A - 10, ease], [0.3, 168], [0.35, 172], [0.4, 128, cutE], [0.5, 112, ease], [0.58, 106], [0.78, WR_A + 10], [0.9, WR_A - 3], [1, WR_A]]),
      // (The step in done by the blow, not carried on along a level blade after it: that pushed
      // the point at them like a thrust.)
      lunge: keyed(p, [[0, 0], [0.07, 1], [0.3, -3], [0.4, 10, cutE], [0.47, 12, ease], [0.6, 10], [0.8, 2], [0.9, -0.6], [1, 0]]),
      lift: 1.6 * rear,
      tilt: keyed(p, [[0, 0], [0.07, 0.04, ease], [0.3, -0.14], [0.36, -0.16], [0.4, 0.16, cutE], [0.47, 0.26, ease], [0.6, 0.18], [0.74, -0.03], [0.88, 0.01], [1, 0]]),
      squash: keyed(p, [[0, 0], [0.07, 0.04, ease], [0.3, -0.05], [0.36, -0.06], [0.41, 0.08, cutE], [0.47, 0.03], [0.53, -0.02], [0.62, 0.01], [0.8, 0.02], [0.9, -0.01], [1, 0]]),
      // (The blade's arc kept exact (`firm`): the sway's overshoot ran it on ahead past level by the
      // blow, and a downward cut has no room under it to overshoot into. The body springs instead.)
      trail: c > 0 && p < 0.58, firm: true,
      rig: (r) => {
        r.squat = q(0.4 * rear + 2.6 * drive);
        danceLegs(r, [rear, [2.6, 0, 4], [-3.6, 0, -6]], [drive, [6, 0, 12], [-5.6, 0, -18]]);
        r.hipIn = q(-0.4 * rear + 0.6 * drive);
        r.tx = q((r.tx ?? 0) - 1 * rear + 1.4 * drive);
        // (The free arm against the blade: up and forward as she rears, flung back as she cuts.)
        // (Coming home, the free hand swings in and gives the blade a little pat onto her shoulder.)
        const pat = bump(p, 0.7, 0.96);
        r.backArm = [q(3 * rear - 7 * drive + 4 * pat), q(-3 * rear - 3 * drive - 3 * pat)];
        r.hairLift = rear > 0.5 ? -1 : drive > 0.3 && p < 0.7 ? 1 : 0;
        r.cape = Math.round(4 * rear - 7 * drive + 2 * bump(p, 0.8, 1));
        wrFace(r, w, c, s);
      },
    };
  },
  // Stomp thrust: the blade drawn back level at her hip, then a stamp forward and a straight
  // two-handed drive through the line.
  wrthrust(p) {
    // (Redrawn 2026-12-03, the player: "the z right is so clunky and stiff". Her fist stays at the
    // chest (FIST_CAP), so the stab is carried by the body: she coils back with the blade drawn to
    // her hip, still sinking through the beat before it, then the whole body drives forward in a
    // long lunge, the free arm flung back; the point quivers out there a beat, then she draws it
    // back to the hip before it goes up onto her shoulder.)
    const a = soft(seg(p, 0, 0.3));
    const sink = soft(seg(p, 0.26, 0.37));
    const c = ease(seg(p, 0.37, 0.44));
    const out = soft(seg(p, 0.44, 0.52)) * (1 - soft(seg(p, 0.56, 0.7)));
    const back = soft(seg(p, 0.56, 0.74));
    const s = soft(seg(p, 0.7, 1));
    const coil = a * (1 - c);
    const reach = c * (1 - back);
    const shiver = c > 0.9 && back < 0.5 ? Math.sin(p * 90) * 0.6 * (1 - back) : 0;
    // (The fluid pass, 2026-12-05: a little lean in before she coils back, and the blade swung up
    // past her shoulder at home and rocked back into place.)
    const pre = bump(p, 0, 0.16);
    const home = rebound(p, 0.74, 1);
    return {
      weapon: lerp(lerp(lerp(WR_W, 96, a), 72, c), WR_W, s) + shiver * 2 - 10 * pre - 12 * home,
      arm: lerp(lerp(lerp(lerp(WR_A, 12, a), 92, c), 30, back), WR_A, s) + 8 * pre + 9 * home,
      lunge: 1.4 * pre - 7 * coil - 2 * sink * (1 - c) + 15 * reach + 2 * out + 6 * back * (1 - s) + shiver - 1.2 * home,
      tilt: 0.04 * pre - 0.1 * coil + 0.08 * reach + 0.02 * out + 0.03 * back * (1 - s) + 0.03 * home,
      trail: c > 0 && p < 0.56,
      rig: (r) => {
        r.squat = q(2.4 * coil + 0.8 * sink * (1 - c) + 3.2 * reach + 1.4 * back * (1 - s));
        danceLegs(r, [coil, [2, 0, 4], [-5, 0, -12]], [reach, [10, 0, 16], [-8, 0, -28]], [back * (1 - s), [5, 0, 8], [-4, 0, -12]]);
        // (The free hand flung back on the drive, a little fist pump while the point quivers out there.)
        const pump = bump(p, 0.5, 0.66);
        r.backArm = [q(5 * coil - 9 * reach - 2 * back * (1 - s) + 3 * pump), q(-3 * coil - 4 * reach - 3 * pump + 2 * home)];
        r.hairLift = c > 0.2 && back < 0.5 ? 1 : coil > 0.6 ? -1 : 0;
        r.cape = Math.round(3 * coil - 8 * reach - 3 * back * (1 - s) + 3 * home);
        wrFace(r, a, c, back);
        if (c > 0.9 && back < 0.3) r.eyes = 'half';
        else if (s > 0.25 && s < 0.85) {
          r.mouth = 'cat';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Wheel cut (the forward string's second blow, 2026-12-03): out of the thrust she skips a step in,
  // drops the blade low behind her and wheels it up over her head (behind it), forward and down
  // through them, then lifts it back to her shoulder; the free arm flung out, hair streaming. (Not a
  // full turn: on the ground the floor is in the way of the blade passing under her.)
  wrwheel(p) {
    // (Turned at an even speed, so the blade comes forward and down through them right on the blow
    // at 0.5 (a wheel eased hard passed the front long before it).)
    const a = soft(seg(p, 0, 0.26));
    const u = seg(p, 0.26, 0.54);
    const spin = lerp(u, soft(u), 0.35);
    const s = soft(seg(p, 0.74, 1));
    const go = u > 0 ? 1 - soft(seg(p, 0.62, 0.88)) : 0;
    // (Wound back a touch, then one full turn forward: rest -58 round to 302, which is rest again.)
    const wp = u > 0 ? -120 + 250 * spin : lerp(WR_W, -120, a);
    const skip = bump(p, 0.2, 0.62);
    // (The fluid pass, 2026-12-05: a little hitch of the blade up before it drops behind her, and a
    // swing past the shoulder and back at home.)
    const pre = bump(p, 0, 0.14);
    const home = rebound(p, 0.78, 1);
    return {
      weapon: lerp(wp, WR_W, s) - 12 * pre - 12 * home,
      arm: lerp(lerp(WR_A, 40, a) + (u > 0 ? 46 * Math.sin(Math.PI * u) : 0), WR_A, s) + 8 * pre + 9 * home,
      lunge: 1.2 * pre - 2 * a * (1 - spin) + 12 * spin * (1 - s) - 1.4 * home, lift: 3 * skip, tilt: 0.03 * pre - 0.06 * a * (1 - spin) + 0.12 * go + 0.03 * home, trail: u > 0.15 && u < 1,
      rig: (r) => {
        r.squat = q(1.4 * a * (1 - spin) + 2 * go * (1 - s));
        if (skip > 0.6) tuck(r);
        else danceLegs(r, [a * (1 - spin), [2.4, 0, 4], [-3.6, 0, -8]], [go * (1 - s), [6, 0, 12], [-5.4, 0, -18]]);
        // (The free arm windmills the other way to the blade, then comes in to her side.)
        const mill = u > 0 && u < 1 ? Math.sin(Math.PI * 2 * u) : 0;
        r.backArm = [q(-4 * a * (1 - spin) - 7 * go + 3 * mill), q(-3 * go - 3 * Math.abs(mill) + 2 * home)];
        r.hairLift = u > 0.1 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * bump(p, 0.2, 0.9) + 3 * home);
        wrFace(r, a, u > 0.3 ? 1 : 0, s);
        if (u > 0.05 && u < 0.4) r.mouth = 'o';
        else if (s > 0.3 && s < 0.85) r.eyes = 'happy';
      },
    };
  },
  // Leaping cleave (the forward string's finisher, 2026-12-03): she sinks with the blade hauled up
  // over her head in both hands, skips forward off the floor with it raised, then crashes it down
  // ahead of her into the ground and holds there low a beat before lifting it back to her shoulder.
  wrcleave(p) {
    const crouch = soft(seg(p, 0, 0.24));
    const hop = soft(seg(p, 0.22, 0.4));
    const crash = easeIn(seg(p, 0.4, 0.49));
    const land = bump(p, 0.46, 0.72);
    const s = soft(seg(p, 0.72, 1));
    const up = hop * (1 - crash);
    const wp = crash > 0 ? lerp(-14, 128, crash) : lerp(WR_W, -14, crouch);
    const ar = crash > 0 ? lerp(160, 40, crash) : lerp(WR_A, 160, crouch);
    // (The fluid pass, 2026-12-05: the blade dipped forward a touch before it's hauled up; held low
    // in the floor it wobbles, then is swung past her shoulder and rocked back into place.)
    const pre = bump(p, 0, 0.12);
    const stuck = crash >= 1 && s < 0.4 ? Math.sin(p * 80) * (1 - soft(seg(p, 0.5, 0.7))) : 0;
    const home = rebound(p, 0.8, 1);
    return {
      weapon: lerp(wp, WR_W, s) + 10 * pre + 2 * stuck - 12 * home, arm: lerp(ar, WR_A, s) - 8 * pre + 9 * home,
      lift: 12 * Math.sin(Math.PI * Math.min(1, seg(p, 0.22, 0.49))), lunge: 1.2 * pre - 2 * crouch * (1 - hop) + 5 * hop * (1 - s) + 7 * crash * (1 - s) - 1.2 * home,
      tilt: 0.04 * pre - 0.08 * crouch * (1 - crash) + 0.24 * crash * (1 - s) + 0.04 * home, trail: crash > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(2.6 * crouch * (1 - hop) + 3.6 * land);
        if (up > 0.35) tuck(r);
        else danceLegs(r, [crouch * (1 - hop), [3, 0, 6], [-4, 0, -10]], [crash * (1 - s), [5.6, 0, 12], [-5.6, 0, -18]]);
        // (Free hand up over her head in the hop for balance, then a little brush of the hands at home.)
        const brush = bump(p, 0.76, 0.96);
        r.backArm = [q(-3 * crouch * (1 - crash) + 4 * crash * (1 - s) + 3 * brush), q(-6 * crouch * (1 - crash) - 4 * up - 2 * brush)];
        r.hairLift = up > 0.3 ? -1 : crash > 0.3 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * up + 4 * land + 3 * home);
        if (crouch > 0.5 && crash < 0.3) {
          r.mouth = up > 0.3 ? 'o' : 'grit';
          r.eyes = up > 0.3 ? 'open' : 'half';
        } else if (crash > 0.3 && s < 0.3) r.mouth = 'yell';
        else if (s >= 0.3 && s < 0.9) {
          r.mouth = 'grin';
          if (brush > 0.4) r.eyes = 'happy';
        }
      },
    };
  },
  // Cross cuts (the jab's third step, 2026-12-03, the player: "need more combos, new animations ...
  // mostly spamming z"): three quick cuts on the spot, the blade zig-zagging in front of her:
  // forehand down, backhand up, then cocked high over her shoulder for a bigger forehand with her
  // weight stepped into it. The free arm and hair whip against each cut. (Written one way round
  // through each cut; it turns back only where one cut ends and the next begins.)
  wrxcut(p) {
    const [h1, h2, h3] = XCUT;
    const b1 = bump(p, 0.02, h1 + 0.1);
    const b2 = bump(p, h1 + 0.04, h2 + 0.06);
    const b3 = bump(p, h2 + 0.06, 0.8);
    const end = soft(seg(p, 0.66, 1));
    const big = soft(seg(p, h2 + 0.02, h3)) * (1 - end);
    return {
      // (Each cut struck mid-arc and carried on through: the forehands on down to low ahead, the
      // backhand on up to high behind her. Every cut ended at the blow, they read as three pokes.)
      // (Begun high behind her, where the rising cut before it leaves the blade, not from the
      // shoulder.)
      weapon: keyed(p, [[0, -34], [0.03, -40], [h1, 52, cutE], [h1 + 0.05, 118, ease], [h2 - 0.05, 116], [h2, 62, cutE], [h2 + 0.05, -24, ease], [h3 - 0.06, -44], [h3, 52, cutE], [h3 + 0.08, 120, ease], [0.66, 114], [0.82, WR_W - 10], [0.93, WR_W + 4], [1, WR_W]]),
      arm: keyed(p, [[0, 120], [0.03, 160], [h1, 128, cutE], [h1 + 0.05, 112, ease], [h2 - 0.05, 40], [h2, 96, cutE], [h2 + 0.05, 112, ease], [h3 - 0.06, 168], [h3, 128, cutE], [h3 + 0.08, 112, ease], [0.66, 106], [0.82, WR_A + 8], [0.93, WR_A - 2], [1, WR_A]]), firm: true,
      // (The body pass, 2026-12-03, the player: "extremely stiff": each cut thrown from the body,
      // squashed into the forehands, stretched up with the backhand, the big third leaned right
      // over and rocked back out of.)
      lunge: keyed(p, [[0, 0], [h1, 5, cutE], [h2 - 0.04, 3], [h2, 4], [h3 - 0.05, 0], [h3, 11, cutE], [h3 + 0.08, 13, ease], [0.66, 9], [0.85, 2], [1, 0]]),
      lift: keyed(p, [[0, 0], [h2 - 0.04, 0], [h2 + 0.03, 2, cutE], [h3 - 0.05, 1.2], [h3, 0], [1, 0]]),
      tilt: keyed(p, [[0, 0], [0.03, -0.08], [h1, 0.1, cutE], [h2 - 0.05, 0.06], [h2, -0.08, cutE], [h2 + 0.07, -0.1], [h3 - 0.06, -0.12], [h3, 0.14, cutE], [h3 + 0.08, 0.17, ease], [0.66, 0.1], [0.8, -0.03], [0.92, 0.01], [1, 0]]),
      squash: keyed(p, [[0, 0], [0.03, -0.04], [h1, 0.06, cutE], [h1 + 0.05, 0], [h2 - 0.05, 0.04], [h2, -0.06, cutE], [h2 + 0.05, -0.02], [h3 - 0.06, -0.05], [h3, 0.08, cutE], [h3 + 0.06, 0.02], [h3 + 0.12, -0.02], [0.7, 0.01], [0.84, 0.025], [0.93, -0.01], [1, 0]]),
      trail: p > 0.03 && p < 0.56,
      rig: (r) => {
        r.squat = q(1.6 * b1 + 1.2 * bump(p, h2 - 0.08, h2 + 0.06) + 2.6 * bump(p, h3 - 0.06, 0.8));
        danceLegs(r, [1 - end, [4, 0, 8], [-4.4, 0, -12]], [big, [6, 0, 12], [-5.6, 0, -20]]);
        r.backArm = [q(-5 * b1 + 4 * b2 - 7 * b3), q(-2 * b1 + 1 * b2 - 3 * b3)];
        r.hairLift = p < 0.02 ? 0 : p < h1 + 0.04 ? 1 : p < h2 + 0.04 ? -1 : p < 0.7 ? 1 : 0;
        r.cape = Math.round(-6 * bump(p, 0.02, 0.9));
        // (A face for each cut: teeth set, a yell, a bigger yell on the third, then a pleased grin.)
        if (p < 0.03) r.mouth = 'grit';
        else if (p < h2 + 0.04) r.mouth = 'open';
        else if (p < 0.66) r.mouth = 'yell';
        else if (p < 0.92) {
          r.mouth = 'grin';
          r.eyes = p > 0.74 && p < 0.86 ? 'happy' : 'open';
        }
      },
    };
  },
  // Twin stab (the forward string's third step, 2026-12-03): the blade drawn level to her hip, then
  // two quick stabs driven by the whole body, the second further, a step in between; the free arm
  // flung back with each. Then the point drawn back to the hip and up onto her shoulder.
  wrtwinstab(p) {
    const [h1, h2] = TWIN;
    const jab = (t) => lerp(soft(t), ease(t), 0.6);
    const coil = soft(seg(p, 0, 0.1)) * (1 - soft(seg(p, 0.1, h1)));
    const reach1 = soft(seg(p, 0.1, h1)) * (1 - soft(seg(p, h1, h1 + 0.1)));
    const mid = soft(seg(p, h1, h1 + 0.1)) * (1 - soft(seg(p, h1 + 0.1, h2)));
    const reach2 = soft(seg(p, h1 + 0.1, h2)) * (1 - soft(seg(p, 0.5, 0.75)));
    return {
      // (The fluid pass, 2026-12-05: the point jabs a touch past each stab and springs back, and
      // coming home the blade swings up past her shoulder and settles.)
      weapon: keyed(p, [[0, WR_W], [0.1, 96], [h1, 78, jab], [h1 + 0.04, 74], [h1 + 0.1, 100], [h2, 70, jab], [h2 + 0.05, 66], [0.5, 72], [0.66, 96], [0.84, WR_W - 12], [0.94, WR_W + 4], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.1, 14], [h1, 88, jab], [h1 + 0.04, 92], [h1 + 0.1, 28], [h2, 96, jab], [h2 + 0.05, 100], [0.5, 90], [0.66, 30], [0.84, WR_A + 9], [0.94, WR_A - 3], [1, WR_A]]),
      lunge: keyed(p, [[0, 0], [0.04, 1], [0.1, -5], [h1, 10, jab], [h1 + 0.04, 11], [h1 + 0.1, 5], [h2, 17, jab], [h2 + 0.05, 18], [0.5, 16], [0.66, 6], [0.86, -1], [1, 0]]),
      tilt: keyed(p, [[0, 0], [0.04, 0.03], [0.1, -0.08], [h1, 0.07, jab], [h1 + 0.04, 0.09], [h1 + 0.1, 0], [h2, 0.11, jab], [h2 + 0.05, 0.13], [0.5, 0.1], [0.66, 0.03], [0.84, -0.02], [0.94, 0.01], [1, 0]]),
      trail: p > 0.1 && p < 0.5,
      rig: (r) => {
        r.squat = q(2 * coil + 2.6 * reach1 + 1.4 * mid + 3.4 * reach2);
        danceLegs(r, [coil, [2, 0, 4], [-5, 0, -12]], [reach1, [8, 0, 14], [-7, 0, -24]], [mid, [6, 0, 10], [-6, 0, -18]], [reach2, [10, 0, 16], [-8, 0, -28]]);
        r.backArm = [q(5 * coil - 8 * reach1 - 3 * mid - 10 * reach2), q(-3 * coil - 3 * reach1 - 4 * reach2)];
        r.hairLift = reach1 > 0.5 || reach2 > 0.5 ? 1 : coil > 0.6 ? -1 : 0;
        r.cape = Math.round(3 * coil - 6 * reach1 - 8 * reach2 + 3 * bump(p, 0.8, 1));
        // (A grunt for each stab, a bigger yell on the second, a wink as she draws it home.)
        if (coil > 0.5) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (reach1 > 0.3 || mid > 0.3) r.mouth = 'open';
        else if (reach2 > 0.3) r.mouth = 'yell';
        else if (p > 0.7 && p < 0.92) {
          r.mouth = 'grin';
          r.eyes = 'wink';
        }
      },
    };
  },
  // Skybreaker (the jab's finisher, 2026-12-03): she sinks low with the point lowered to the floor
  // ahead, then springs high off her toes ripping one great crescent up through them, on over her
  // head to behind her, arched back at the top with the free arm flung up; then she drops back onto
  // her feet, the blade swung back up onto her shoulder. (The uppercut's big sister: a higher leap,
  // the cut carried right over the top, and it throws them up and away.)
  wrskybreak(p) {
    const crouch = soft(seg(p, 0, 0.17));
    const c = cutE(seg(p, 0.18, SKY));
    const up = ease(seg(p, 0.19, 0.36)) * (1 - easeIn(seg(p, 0.44, 0.6)));
    const land = bump(p, 0.56, 0.8);
    const s = soft(seg(p, 0.66, 1));
    const low = crouch * (1 - c);
    return {
      weapon: keyed(p, [[0, WR_W], [0.17, 128], [0.18, 128], [SKY, 12, cutE], [0.42, -72, ease], [0.62, -76], [0.8, WR_W + 10], [0.92, WR_W - 4], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.17, 30], [SKY, 150, cutE], [0.42, 170], [0.62, 160], [0.8, WR_A - 8], [0.92, WR_A + 3], [1, WR_A]]),
      lift: 24 * up, lunge: -3 * low + 8 * c * (1 - s), tilt: 0.14 * low - 0.22 * up + 0.06 * land,
      // (The body pass, 2026-12-03: squashed down into the crouch, stretched long up the leap and
      // the fall, squashed into the landing with a little bounce.)
      squash: keyed(p, [[0, 0], [0.17, 0.07], [0.2, -0.04], [0.26, -0.08], [0.36, -0.03], [0.44, 0], [0.56, -0.04], [0.6, 0.08], [0.68, -0.02], [0.76, 0.01], [0.86, 0], [1, 0]]),
      trail: c > 0 && p < 0.5,
      rig: (r) => {
        r.squat = q(4 * low + 3.6 * land);
        if (up > 0.4) tuck(r);
        else danceLegs(r, [low, [4, 0, 10], [-5, 0, -16]], [land, [3.4, 0, 6], [-3.8, 0, -10]]);
        r.backArm = [q(-4 * low - 4 * up), q(2 * low - 10 * up)];
        r.hairLift = up > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-8 * up + 4 * land);
        // (Teeth set in the crouch, a big yell up the leap, eyes squeezed happy landing, then a grin.)
        if (crouch > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (c > 0.3 && up > 0.2) r.mouth = 'yell';
        else if (land > 0.3) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        } else if (c > 0.3 && s < 0.7) r.mouth = 'grin';
      },
    };
  },
  // ---- Her skills (2026-12-03, the player: "now do the skills, so they flow into combos") ----
  // Rush: a quick dip, then she drops into a low sprint, leaning far over with the blade trailing back
  // at her hip and the free arm thrown back, bobbing on her strides; as she arrives she whips it up
  // over her shoulder and down through them in one big arc. Her weight carries on after it: the
  // blade sinks on past the blow, she skids a little further, sinking low, then rebounds up out of
  // the lean and swings the blade round in a rising arc back onto her shoulder.
  // (Polished 2026-12-03, the player: "feels stiff". The follow-through used to hold one pose for a
  // third of the move and the way home came in a snap at the end: every stretch now keeps moving.)
  wrrush(p) {
    const h = RUSH;
    const from = h - 0.1;
    const dip = bump(p, 0, 0.1);
    const run = soft(seg(p, 0.03, 0.1)) * (1 - soft(seg(p, from, h)));
    const c = cutE(seg(p, from, h));
    const s = soft(seg(p, 0.46, 1));
    const ride = c * (1 - s);
    const sink = bump(p, h - 0.02, 0.62);
    const stride = run * Math.sin(seg(p, 0.06, from) * Math.PI * 2);
    return {
      weapon: keyed(p, [[0, WR_W], [0.05, -76], [0.1, -102], [from, -114], [h, 118, cutE], [h + 0.08, 136, ease], [0.46, 140], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.05, 30], [0.1, 14], [from, 12], [from + 0.045, 150], [h, 54, cutE], [h + 0.08, 44], [0.46, 40], [1, WR_A]]) + 70 * bump(p, 0.5, 1),
      lunge: -2.5 * dip + 5 * run + keyed(p, [[from, 0], [h, 10, cutE], [h + 0.12, 14], [0.46, 12], [1, 0]]),
      tilt: -0.06 * dip + 0.26 * run + keyed(p, [[from, 0], [h, 0.16, cutE], [h + 0.1, 0.2], [0.46, 0.15], [1, 0]]) - 0.05 * bump(p, 0.62, 0.95),
      lift: -1.5 * run + 1.2 * Math.abs(stride) + 1.4 * bump(p, 0.6, 0.92),
      trail: c > 0 && p < 0.5,
      rig: (r) => {
        r.squat = q(2 * dip + 2.6 * run + 2 * ride + 1.4 * sink);
        danceLegs(r, [run, [9, 0, 34], [-0.8, 0, 0]], [run ** 2, [9, 0, 34], [-7, 0, -40]], [ride, [7, 0, 14], [-6, 0, -22]]);
        r.backArm = [q(-3 * dip - 8 * run + 5 * ride - 3 * bump(p, 0.6, 1)), q(1 * run - 3 * ride - 2 * bump(p, 0.6, 1))];
        r.hairLift = run > 0.4 ? 1 : ride > 0.4 && s < 0.3 ? -1 : bump(p, 0.6, 0.9) > 0.5 ? -1 : 0;
        r.cape = Math.round(-9 * run - 5 * ride + 2 * sink);
        if (run > 0.4) r.mouth = 'grit';
        else if (ride > 0.3) strikeFace(r);
      },
    };
  },
  // Rising Edge: down on her heels with the point lowered to the floor ahead, then she springs up
  // stretched tall, one knee drawn up, ripping the blade straight up through them to point at the sky
  // with her free fist flung up beside it (the world carries her up after it, world/melee.js `hop`).
  // The cut carries on over her head as she rises, then she tucks round it, swinging it back onto her
  // shoulder; through the top of the jump she hangs with her legs drawn up and kicking a little, hair
  // and cape lifting as she starts to fall, and her feet reach down for the floor at the end.
  // (Polished 2026-12-03, the player: "feels stiff". Its back half used to stand in the plain rest
  // pose up in the air.)
  wrrising(p) {
    const h = RISE;
    const from = h - 0.09;
    const crouch = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const tall = c * (1 - soft(seg(p, 0.28, 0.44)));
    const tk = soft(seg(p, 0.28, 0.44)) * (1 - soft(seg(p, 0.6, 0.78)));
    const hang = soft(seg(p, 0.6, 0.78)) * (1 - soft(seg(p, 0.86, 1)));
    const reach = soft(seg(p, 0.82, 1));
    const low = crouch * (1 - c);
    const fall = seg(p, 0.5, 0.9);
    const kick = Math.sin(seg(p, 0.6, 0.9) * Math.PI * 2);
    return {
      weapon: keyed(p, [[0, WR_W], [from, 124], [h, 6, cutE], [h + 0.1, -16, ease], [0.28, -26], [0.44, -70], [0.7, -64], [1, WR_W]]) + 8 * hang * kick,
      arm: keyed(p, [[0, WR_A], [from, 30], [h, 164, cutE], [h + 0.1, 174], [0.28, 170], [0.44, 64], [0.7, 58], [1, WR_A]]) - 6 * hang * kick,
      lift: 4 * tall + 1.5 * tk + 1.5 * hang * Math.sin(seg(p, 0.6, 0.9) * Math.PI), lunge: -3 * low + 5 * tall + 2 * tk * (1 - reach),
      tilt: 0.12 * low - 0.12 * tall + 0.1 * tk + 0.1 * hang * kick - 0.03 * bump(p, 0.8, 1),
      trail: c > 0 && p < 0.34,
      rig: (r) => {
        r.squat = q(4 * low);
        if (tk > 0.4) tuck(r);
        else if (hang > 0.05 && reach < 0.5) {
          r.air = true;
          danceLegs(r, [1, [2.4 + 1.6 * kick, -5 + 2.5 * kick, 14 + 30 * kick], [-1.4 - 1.2 * kick, -3 - 2 * kick, -14 + 26 * kick]]);
        } else if (reach > 0.05) danceLegs(r, [1 - reach, [2.4, -4, 14], [-1.4, -2.4, -14]], [reach, [2, 0, 4], [-2.2, 0, -6]]);
        else danceLegs(r, [low, [4, 0, 10], [-5, 0, -16]], [tall, [3, -5, 52], [-1, 1, -8]]);
        r.backArm = [q(-4 * low + 3 * tall - 2 * tk - 5 * hang + 2 * hang * kick), q(2 * low - 12 * tall - 2 * tk - 4 * hang * (1 - reach) - 2 * hang * kick)];
        r.hairLift = tall > 0.3 ? -1 : fall > 0.2 && reach < 0.6 ? 1 : 0;
        r.cape = Math.round(-8 * tall + 3 * tk + 6 * hang);
        if (low > 0.5) r.mouth = 'grit';
        else if (tall > 0.3) strikeFace(r);
      },
    };
  },
  // Gale Fan (the Whirlwind skill, redrawn 2026-12-03, the player: "the spin is really not fitting
  // the game, it can never look good"; seen side on, a flat spin can only flip the blade and her
  // facing from frame to frame). She plants her feet wide and fans the blade back and forth right
  // over her head, a great swing forward and a great swing back, each a gust that drags them in
  // (the rocking body and flying hair carry the wind; the back swing cuts them on its way up, still
  // in front of her), then brings it over a third time in a heavy
  // two-handed chop in front of her, holds it, and lifts it back onto her shoulder. All of it in
  // the picture's own plane: it never points at the floor, so nothing flips.
  wrgale(p) {
    const [h1, h2, h3] = WHIRL;
    const k = (t) => lerp(soft(t), cutE(t), 0.6);
    const wind = soft(seg(p, 0, h1 - 0.07)) * (1 - soft(seg(p, 0.6, 1)));
    const fan1 = k(seg(p, h1 - 0.07, h1)) * (1 - soft(seg(p, h1 + 0.02, h2 - 0.05)));
    const fan2 = k(seg(p, h2 - 0.06, h2)) * (1 - soft(seg(p, h2 + 0.02, h3 - 0.05)));
    const chop = k(seg(p, h3 - 0.06, h3));
    const hold = chop * (1 - soft(seg(p, 0.6, 0.76)));
    const s = soft(seg(p, 0.6, 1));
    // (Rocking with the fan: back as it sweeps back, forward as it comes over.)
    const rock = wind * (1 - fan1 - fan2) * (1 - chop) - fan1 + fan2 * 0.9 - 0.4 * hold;
    return {
      weapon: keyed(p, [[0, WR_W], [h1 - 0.07, -104], [h1, 70, k], [h1 + 0.03, 96, ease], [h2 - 0.06, 100], [h2, 26, k], [h2 + 0.05, -98, ease], [h3 - 0.06, -104], [h3, 98, k], [h3 + 0.05, 102, ease], [0.6, 100], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [h1 - 0.07, 120], [h1, 64, k], [h2 - 0.06, 70], [h2, 128, k], [h3 - 0.06, 132], [h3, 58, k], [0.6, 56], [1, WR_A]]) + 30 * bump(p, 0.62, 1),
      lunge: -2 * wind * (1 - fan1) + 3 * fan1 - 2 * fan2 + 6 * hold, tilt: -0.08 * rock + 0.04 * hold,
      lift: 1.2 * bump(p, h1 - 0.07, h1 + 0.06) + 1.2 * bump(p, h2 - 0.06, h2 + 0.06) + 1.4 * bump(p, 0.62, 0.9),
      trail: (p > h1 - 0.07 && p < h1 + 0.04) || (p > h2 - 0.06 && p < h2 + 0.04) || (p > h3 - 0.06 && p < h3 + 0.05), firm: true,
      rig: (r) => {
        const wide = soft(seg(p, 0, h1 - 0.07)) * (1 - s);
        r.squat = q(1.6 * wide + 1.4 * hold);
        danceLegs(r, [wide, [4.6, 0, 10], [-4.6, 0, -14]], [hold, [5.4, 0, 14], [-5.4, 0, -22]]);
        r.backArm = [q(4 * fan1 - 4 * fan2 + 2 * rock), q(-4 * fan1 - 4 * fan2 + 3 * hold)];
        r.hairLift = fan1 > 0.3 ? 1 : fan2 > 0.3 ? -1 : hold > 0.4 ? 1 : 0;
        r.cape = Math.round(-6 * fan1 + 6 * fan2 + 3 * hold);
        if (wind > 0.5 && fan1 < 0.2) r.mouth = 'grit';
        else if (fan1 + fan2 + hold > 0.3) strikeFace(r);
      },
    };
  },
  // Sword Wave: she sinks low with the blade drawn back level behind her, her free hand pointing
  // out ahead at them, and sinks deeper into it through the beat she holds it; then she steps in
  // and brings it over the top in one great arc that ends dead level, arm straight out, throwing
  // the wave off its edge; she holds the pose, arm out, while it flies, then lifts the blade back
  // onto her shoulder.
  // (Redrawn 2026-12-03, the player: the spins never look good. It used to swing flat right round
  // her, turning her away for a frame under its smear.)
  wrwave(p) {
    const h = WAVE;
    const from = h - 0.1;
    const k = (t) => lerp(soft(t), cutE(t), 0.7);
    const cocked = soft(seg(p, 0, 0.16));
    const c = k(seg(p, from, h));
    const coil = cocked * (1 - c);
    const deeper = soft(seg(p, 0.08, from)) * (1 - c);
    const out = c * (1 - soft(seg(p, 0.5, 0.7)));
    const s = soft(seg(p, 0.5, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [0.16, -96], [from, -100], [h, 90, k], [h + 0.08, 98, ease], [0.5, 96], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.16, 40], [from, 36], [h, 92, k], [0.5, 90], [1, WR_A]]) + 30 * bump(p, 0.56, 1),
      lunge: -4 * coil - 1.5 * deeper + 12 * out, tilt: -0.1 * coil - 0.04 * deeper + 0.12 * out,
      lift: 1.4 * bump(p, 0.56, 0.9), trail: c > 0 && p < h + 0.06, firm: true,
      rig: (r) => {
        r.squat = q(2 * coil + 1.2 * deeper + 2.2 * out);
        danceLegs(r, [coil, [2, 0, 4], [-5, 0, -12]], [out, [8, 0, 16], [-6.4, 0, -24]]);
        r.backArm = [q(6 * coil - 7 * out), q(-4 * coil - 1 * out)];
        r.hairLift = out > 0.4 ? 1 : coil > 0.5 ? -1 : 0;
        r.cape = Math.round(4 * coil - 7 * out);
        if (coil > 0.5 && c < 0.3) r.mouth = 'grit';
        else if (out > 0.3) strikeFace(r);
      },
    };
  },
  // Crash Down: she springs straight up off the floor (the world lifts her on the press, so the
  // first frames are the push-off: legs stretched down, toes pointed), hauling the blade over her head;
  // at the top she arches back, hauling it further back over her shoulders, knees kicked up behind
  // her; then she whips forward round it, turns it point-down and drops on them like a stone, legs
  // pressed together, hair and cape streaming up as she falls (her landing is the plunge's crouch).
  // (Polished 2026-12-03, the player: "feels stiff". It hung still at the top and fell in one frozen
  // pose.)
  wrcrash(p) {
    const push = 1 - soft(seg(p, 0.04, 0.14));
    const spring = soft(seg(p, 0.04, 0.14));
    const arch = soft(seg(p, 0.12, 0.3)) * (1 - soft(seg(p, 0.3, 0.37)));
    const flip = soft(seg(p, 0.3, 0.37));
    const fall = seg(p, 0.37, 1);
    const shiver = flip >= 1 ? Math.sin(fall * Math.PI * 8) * (1 - fall * 0.5) : 0;
    return {
      // (Point down and a touch forward, 166 not 180: straight down, the floor rule tipped it back
      // behind her the frame she landed, then the landing threw it forward, a flip back and forth.
      // Forward, it tips on forward into the landing's blade along the floor. tools/jumpcheck.mjs.)
      weapon: keyed(p, [[0, WR_W], [0.14, -24], [0.3, -52], [0.37, 166]]),
      arm: keyed(p, [[0, WR_A], [0.14, 166], [0.3, 170], [0.37, 92]]),
      lift: 2 * spring * (1 - flip) + 1.5 * arch, tilt: -0.1 * spring * (1 - flip) - 0.1 * arch + 0.14 * flip + 0.02 * shiver, trail: flip > 0 && flip < 1, firm: flip > 0,
      rig: (r) => {
        if (push > 0.5) {
          r.air = true;
          danceLegs(r, [1, [1.2, 0, 4], [-1.8, 0, -18]]);
        } else if (arch > 0.3 && flip < 0.3) {
          r.air = true;
          danceLegs(r, [1, [1.6, -4, -10], [-2.6, -5, -48]]);
        } else if (flip > 0.6) {
          r.air = true;
          danceLegs(r, [1, [1.4, 0, 6], [-0.4, -1, -4]]);
        } else if (spring > 0.5 || flip > 0) tuck(r);
        else tuck(r);
        r.backArm = [q(2 * flip - 2 * spring * (1 - flip) - 3 * arch), q(-6 * spring * (1 - flip) - 2 * arch)];
        r.hairLift = flip > 0.6 && fall > 0.05 ? 1 : -1;
        r.cape = Math.round(-4 * spring + 3 * arch + 6 * flip);
        r.mouth = flip > 0.3 ? 'grit' : 'o';
      },
    };
  },
  // Crash Down in the air: a quick forward roll, tucked tight round the blade, coming out of it
  // with the point turned down as she drops.
  wrcrashair(p) {
    const roll = soft(seg(p, 0, 0.24));
    const flip = soft(seg(p, 0.22, 0.32));
    return {
      weapon: keyed(p, [[0, WR_W], [0.12, -40], [0.22, -36], [0.32, 166]]),
      arm: keyed(p, [[0, WR_A], [0.12, 150], [0.22, 160], [0.32, 92]]),
      // (`air`: she turns whole about her middle. Without it the roll was taken as a lean over planted
      // feet, capped at 0.5, so it never showed, and a little lift later let part of the full turn
      // through: she flopped onto her side as she fell. 2026-12-03.)
      tilt: Math.PI * 2 * roll + 0.14 * flip, air: 1, trail: flip > 0 && flip < 1, firm: flip > 0,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(2 * flip), q(-4 * roll * (1 - flip))];
        r.hairLift = -1;
        r.cape = Math.round(-5 * roll);
        r.mouth = flip > 0.3 ? 'grit' : 'o';
      },
    };
  },
  // ---- The second four skills (2026-12-03, the player's picks: "Build 1, 2, 3 and 5") ----
  // Crescent Rise, the anti-air: she sinks low with the point down by the floor in front of her,
  // then springs up off the floor (the world lifts her, world/melee.js `rise`) sweeping it up in one
  // great crescent over her head and on to behind her, arching back to watch it go, her free arm
  // flung forward, legs trailing; she comes down crouched, rocks forward and shoulders it.
  wrcrescent(p) {
    const h = CRESC;
    const from = h - 0.09;
    const dip = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    // (Arching back only once the blow is out: leaning back on it threw the blade behind her head
    // just as it struck, out of its own box.)
    const arch = soft(seg(p, h - 0.02, h + 0.12)) * (1 - soft(seg(p, 0.44, 0.72)));
    const low = dip * (1 - c);
    const back = soft(seg(p, 0.44, 0.72)) * (1 - soft(seg(p, 0.72, 1)));
    return {
      weapon: keyed(p, [[0, WR_W], [from, 116], [h, 28, cutE], [h + 0.1, -36, ease], [0.44, -56], [0.72, -36], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 34], [h, 166, cutE], [h + 0.1, 170], [0.44, 162], [0.72, 96], [1, WR_A]]),
      lunge: -2 * low + 2 * arch, tilt: 0.12 * low - 0.15 * arch + 0.05 * back,
      trail: c > 0 && p < h + 0.1,
      rig: (r) => {
        r.squat = q(3.4 * low + 1.2 * back);
        // (Up off the floor from the cut till she lands, about 0.55 of the move.)
        const up = p > from + 0.02 && p < 0.55;
        if (up) {
          r.air = true;
          danceLegs(r, [1, [1.6, -3, -8], [-2.6, -4, -36]]);
        } else danceLegs(r, [low, [4.6, 0, 12], [-4.6, 0, -16]], [back, [4, 0, 10], [-4.4, 0, -14]]);
        r.backArm = [q(-3 * low + 6 * arch), q(2 * low + 2 * arch)];
        r.hairLift = arch > 0.3 ? 1 : low > 0.5 ? -1 : 0;
        r.cape = Math.round(4 * low - 6 * arch);
        if (low > 0.5) r.mouth = 'grit';
        else if (arch > 0.3) strikeFace(r);
      },
    };
  },
  // Petal Flip, the way out: she kicks off the floor with an up-cut in front of her as she goes (the
  // world lifts her back and up, world/melee.js), rolls over backwards tucked tight round the
  // blade, and comes down crouched with the blade held out low in front, then stands.
  wrpetal(p) {
    const h = PETAL;
    const from = 0.02;
    const c = cutE(seg(p, from, h));
    const flip = soft(seg(p, 0.13, 0.5));
    const crouch = bump(p, 0.5, 0.9);
    const down = soft(seg(p, 0.5, 0.56));
    return {
      weapon: keyed(p, [[0, WR_W], [from, -72], [h, 40, cutE], [0.13, 24, ease], [0.5, -6], [0.58, 30], [0.84, 34], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 60], [h, 150, cutE], [0.13, 146], [0.5, 118], [0.58, 92], [0.84, 88], [1, WR_A]]),
      // (`air`: she turns whole about her middle, as the air roll does.)
      tilt: flip >= 1 ? 0.06 * crouch : -Math.PI * 2 * flip, air: 1,
      lunge: -2 * crouch,
      trail: c > 0 && p < 0.16,
      rig: (r) => {
        if (down < 0.5) {
          tuck(r);
          if (p < 0.13) danceLegs(r, [1, [1.6, 0, 4], [-2, 0, -14]]);
        } else {
          r.air = false;
          danceLegs(r, [crouch, [4, 0, 10], [-4.4, 0, -14]]);
          r.squat = q(2 * crouch);
        }
        r.backArm = [q(3 * (1 - down) - 3 * crouch), q(-4 * flip * (1 - down) + 2 * crouch)];
        r.hairLift = p < 0.5 && flip < 0.5 ? -1 : p < 0.5 ? 1 : crouch > 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * (1 - down) + 4 * crouch);
        if (c > 0.3 && p < 0.2) strikeFace(r);
        else if (crouch > 0.3) r.mouth = 'grit';
      },
    };
  },
  // Petal Flip's stance, the counter (2026-12-04): she drops quick into a low, side-on crouch, the
  // blade drawn back low at her hip with its point trailing behind her, her free hand out in front
  // open like she's about to catch something, eyes narrowed and a sly little smile: come on, then.
  // Held through the catch window (PETAL_STANCE in world/melee.js), breathing a hair; nothing
  // coming, she gives up on it, a wobbly mouth, and eases back up to the shoulder. (Caught, the
  // world cuts straight to the flip, wrpetal above.)
  wrpetalstance(p) {
    const win = 21 / 46;
    const set = soft(seg(p, 0, 5 / 46));
    const off = soft(seg(p, win + 0.04, 0.94));
    const k = set * (1 - off);
    const br = Math.sin(seg(p, 3 / 46, win) * Math.PI * 2) * (1 - off);
    return {
      weapon: keyed(p, [[0, WR_W], [5 / 46, -164], [win, -160], [0.94, WR_W]]) + 2 * br,
      arm: keyed(p, [[0, WR_A], [5 / 46, 18], [win, 16], [0.94, WR_A]]),
      tilt: 0.06 * k, lunge: -2 * k,
      rig: (r) => {
        r.squat = q(4.6 * k + 0.4 * br * k);
        danceLegs(r, [k, [5.4, 0, 14], [-5.6, 0, -18]]);
        r.backArm = [q(9 * k), q(-7 * k - 0.5 * br * k)];
        r.hairLift = set < 1 && p < 5 / 46 ? 1 : 0;
        r.cape = Math.round(-3 * k);
        if (p < win + 0.04) {
          r.eyes = 'half';
          r.mouth = 'cat';
        } else if (off < 0.7) r.mouth = 'wavy';
      },
    };
  },
  // ---- The specials, Smash style (2026-12-04, the player: "how smash skills are made is better") ----
  // Steel Wave (Special alone): no deep wind-up, a fencer's flick. She pulls the blade back low past
  // her hip, point trailing behind, her free hand out at them, then whips it forward side-arm in one
  // quick stroke that ends a touch below level, like skipping a stone: the wave skims off its edge
  // at their middle. She holds the flick a beat, front foot planted, free arm flung back, hair
  // streaming, then rolls the blade back up onto her shoulder.
  wrsteel(p) {
    const h = STEEL;
    const from = h - 0.1;
    const k = (t) => lerp(soft(t), cutE(t), 0.75);
    const pull = soft(seg(p, 0, 0.14));
    const c = k(seg(p, from, h));
    const coil = pull * (1 - c);
    const out = c * (1 - soft(seg(p, 0.52, 0.72)));
    const s = soft(seg(p, 0.52, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [0.14, -112], [from, -120], [h, 102, k], [h + 0.08, 114, ease], [0.52, 110], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.14, 20], [from, 16], [h, 96, k], [h + 0.08, 102, ease], [0.52, 98], [1, WR_A]]) + 24 * bump(p, 0.58, 1),
      lunge: -3 * coil + 9 * out, tilt: -0.07 * coil + 0.1 * out,
      lift: 1.2 * bump(p, 0.6, 0.9), trail: c > 0 && p < h + 0.07, firm: true,
      rig: (r) => {
        r.squat = q(1.4 * coil + 1.8 * out);
        danceLegs(r, [coil, [1.6, 0, 2], [-4, 0, -10]], [out, [7, 0, 14], [-5.6, 0, -22]]);
        r.backArm = [q(7 * coil - 8 * out), q(-5 * coil + 1 * out)];
        r.hairLift = out > 0.4 ? 1 : coil > 0.5 ? -1 : 0;
        r.cape = Math.round(3 * coil - 7 * out);
        if (coil > 0.5 && c < 0.3) {
          r.eyes = 'half';
          r.mouth = 'grit';
        } else if (out > 0.3) strikeFace(r);
      },
    };
  },
  // Lunge (Special with a side arrow): a fencer's charge. A quick drop, then she shoots along the
  // floor bent low with the point leading, low in front of her, both hands on the hilt and her hair
  // and cape streaming flat behind; as she reaches them she rips it up through them in a rising cut
  // that lifts her onto her toes, point to the sky. Her weight carries on: a skid, sinking into it,
  // then she rocks back up and brings the blade round onto her shoulder.
  wrlunge(p) {
    const h = LUNGE;
    const from = h - 0.08;
    const drop = bump(p, 0, 0.08);
    const dash = soft(seg(p, 0.03, 0.08)) * (1 - soft(seg(p, from, h)));
    const c = cutE(seg(p, from, h));
    const rise = c * (1 - soft(seg(p, h + 0.06, 0.42)));
    const skid = bump(p, h + 0.04, 0.6);
    const s = soft(seg(p, 0.5, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [0.06, 60], [from, 132], [h, 22, cutE], [h + 0.07, 6, ease], [0.42, 14], [0.6, 4], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.06, 62], [from, 58], [h, 158, cutE], [h + 0.07, 166, ease], [0.42, 150], [0.6, 120], [1, WR_A]]),
      lunge: -2 * drop + 7 * dash + keyed(p, [[from, 0], [h, 9, cutE], [h + 0.12, 12], [0.5, 8], [1, 0]]),
      tilt: -0.05 * drop + 0.3 * dash - 0.1 * rise + 0.08 * skid * (1 - rise) - 0.04 * bump(p, 0.62, 0.95),
      lift: -1.2 * dash + 2.4 * rise + 1.2 * bump(p, 0.62, 0.9),
      trail: c > 0 && p < h + 0.08,
      rig: (r) => {
        r.squat = q(2 * drop + 3.2 * dash + 1.6 * skid * (1 - rise));
        danceLegs(r, [dash, [9, 0, 34], [-0.8, 0, 0]], [dash ** 2, [9, 0, 34], [-7, 0, -40]], [rise, [7, 0, 14], [-6, 0, -22]]);
        r.backArm = [q(-2 * drop - 6 * dash + 4 * rise - 2 * bump(p, 0.6, 1)), q(2 * dash - 6 * rise - 2 * bump(p, 0.6, 1))];
        r.hairLift = dash > 0.4 ? 1 : rise > 0.4 ? -1 : skid > 0.4 ? 1 : 0;
        r.cape = Math.round(-9 * dash - 4 * rise + 3 * skid);
        if (dash > 0.4) {
          r.eyes = 'half';
          r.mouth = 'grit';
        } else if (rise > 0.3) strikeFace(r);
      },
    };
  },
  // Skylark (Special with Up, 2026-12-04, from scratch): she drops the blade low behind her heel,
  // whips it up through them as she springs (the first blow, still on her toes), and the swing
  // carries her over into a forward somersault, tucked tight, the blade held straight out so it
  // draws one big circle round her (the second blow, over the top). She opens out of the tuck with
  // a happy little face and floats down, blade easing back onto her shoulder, landing in a soft
  // crouch.
  wrskylark(p) {
    const [h1, h2] = LARK;
    const k = (t) => lerp(soft(t), cutE(t), 0.6);
    const low = soft(seg(p, 0, h1 - 0.06)) * (1 - k(seg(p, h1 - 0.06, h1)));
    const flip = soft(seg(p, h1 + 0.02, 0.5));
    const open = soft(seg(p, 0.5, 0.62));
    const fall = soft(seg(p, 0.6, 0.92));
    const land = bump(p, 0.88, 1);
    return {
      weapon: keyed(p, [[0, WR_W], [h1 - 0.06, 50], [h1, -24, k], [h1 + 0.06, -70, ease], [h2, -86, k], [0.5, -80], [0.62, -40], [0.92, WR_W - 6], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [h1 - 0.06, 22], [h1, 132, k], [h1 + 0.06, 158, ease], [h2, 172, k], [0.5, 164], [0.62, 110], [0.92, WR_A + 10], [1, WR_A]]),
      // (`air`: she turns whole about her middle, forward, as Petal Flip's flip turns backward.)
      tilt: flip > 0 && flip < 1 ? Math.PI * 2 * flip : -0.06 * low + 0.04 * (1 - fall) * open,
      air: p > h1 ? 1 : 0,
      lunge: -2 * low + 2 * land, lift: -1.5 * land,
      squash: 0.1 * low - 0.06 * bump(p, h1, h1 + 0.12) + 0.08 * land,
      trail: (p > h1 - 0.07 && p < h1 + 0.03) || (p > h2 - 0.08 && p < h2 + 0.04), firm: true,
      rig: (r) => {
        if (p <= h1) {
          danceLegs(r, [low, [3.6, 0, 10], [-4, 0, -14]]);
          r.squat = q(2.4 * low);
        } else if (open < 0.5) tuck(r);
        else if (land > 0.05) {
          r.air = false;
          danceLegs(r, [land, [3.4, 0, 8], [-3.6, 0, -12]]);
          r.squat = q(1.8 * land);
        } else {
          r.air = true;
          danceLegs(r, [1, [1.8, -2, 10], [-1.6, -1.6, -14]]);
        }
        r.backArm = [q(-3 * low + 2 * flip * (1 - open) - 2 * open * (1 - fall)), q(-2 * low - 4 * flip * (1 - open) + 3 * open * (1 - fall))];
        r.hairLift = p < h1 ? -1 : open < 0.5 ? 1 : fall < 0.9 ? -1 : 0;
        r.cape = Math.round(4 * low - 6 * flip * (1 - open) + 4 * open * (1 - fall));
        if (low > 0.5) r.mouth = 'grit';
        else if (open < 0.5 && p > h1 - 0.04) strikeFace(r);
        else if (open > 0.5 && fall < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Whirligig (2026-12-04, the player: "I want a crazy spin skill", then "look how link spins ...
  // funny animated and smooth and bouncy, not stiff"). Link's spin: she coils down low, blade cocked
  // back by her hip, cheeks puffed, a little wobble of effort; then pops up and whirls round on the
  // balls of her feet, sword arm straight out at her chin and the free arm flung the other way, hair
  // and cape streaming, a hop on each half turn. She really turns round (never narrowed): drawn from
  // ahead, from the other side as the blade comes at the camera, then from behind as it goes away
  // (data/whirl.js turnAt/backFrom/backTo), the blade on a circle seen from a little above (dipping
  // and drawn short coming at the camera, rising behind her going away). A long spin leaves her
  // dizzy (swirly eyes, stars). The last turn whips round and stops dead out in front; she overshoots,
  // wobbles back on a spring and lands it with a pleased (or dizzy) face. Held, it goes on
  // (world/whirl.js stretches `dur`). Its clock is data/whirl.js, shared with the ribbon and blows.
  wrwhirl2(p, dur = 1.4) {
    const W = SPIN;
    const e = p * dur;
    const a = whirlTurns(e, dur);
    const th = a * Math.PI * 2;
    const ts = dur - W.fin - W.hold - W.end;
    const stop = ts + W.fin;
    const wind = soft(seg(e, 0, W.wind));
    const launch = soft(seg(e, W.wind * 0.75, W.wind + 0.07));
    const go = soft(seg(e, W.wind, W.wind + W.ramp)) * (1 - soft(seg(e, ts + W.fin * 0.7, stop)));
    const held = soft(seg(e, ts + W.fin * 0.8, stop)) * (1 - soft(seg(e, stop + W.hold, stop + W.hold + W.end * 0.55)));
    const rest = soft(seg(e, stop + W.hold, dur));
    // (A long spin leaves her dizzy: from about a second of whirling.)
    const dizzy = soft(seg(ts - W.wind, 0.9, 1.7));
    const spinDizzy = dizzy * soft(seg(e, W.wind + 0.9, W.wind + 1.5));
    // The settle: an overshoot past where it stopped and back, on a decaying spring.
    const u = Math.max(0, e - stop);
    const spring = e > stop ? Math.exp(-7 * u) * Math.sin(u * 17) : 0;
    const sway = e > stop ? Math.exp(-3.2 * u) * Math.sin(u * 11) * dizzy : 0;
    // Her body turns a quarter behind the blade (her sword arm straight out to her side, the blade
    // leading, as Link's does): coiled, the blade is twisted round behind her instead; at the stop
    // she squares up behind it. `body`: which way she faces, in turns (0 ahead, 0.25 the camera,
    // 0.5 the other way, 0.75 away). It only ever goes round forward.
    const coil = W.back + (0.25 - W.back) * soft(seg(a, W.back, W.back + 1));
    const lag = e < W.wind ? a : coil * (1 - soft(seg(e, ts, stop)));
    const ph = ((((a - lag) % 1) + 1) % 1);
    const turning = e >= W.wind && e < stop;
    const view = !turning ? 'ahead' : ph >= W.backFrom && ph < W.backTo ? 'back' : ph >= W.turnAt && ph < W.backFrom ? 'other' : 'ahead';
    const turn = view === 'other' ? -1 : 1;
    // The blade's direction, on its circle seen from a little above: forward (her own way) and down.
    // Coiled, its circle tips down behind her (the blade held low back by her hip), levelling out as
    // it comes round.
    const low = 0.51 * (1 - soft(seg(e, W.wind, W.wind + 0.16)));
    const deg = (r) => (r * 180) / Math.PI;
    const aim = (t) => {
      const c = Math.cos(t * Math.PI * 2);
      const sv = Math.sin(t * Math.PI * 2) * W.k + low;
      return { w: deg(Math.atan2(c * turn, -sv)), a: deg(Math.atan2(c * turn, sv - 0.04)), fore: Math.min(1, Math.max(W.k, Math.hypot(c, sv))) };
    };
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    const now = aim(a);
    const cock = aim(W.back);
    const short = (from, to) => from + ((((to - from) % 360) + 540) % 360 - 180);
    let weapon = e < W.wind ? lerp(WR_W, short(WR_W, cock.w), wind) : now.w + 3 * go * Math.sin(th * 2);
    let arm = e < W.wind ? lerp(WR_A, short(WR_A, cock.a), wind) : now.a;
    const fore = e < W.wind ? lerp(1, cock.fore, wind) : now.fore;
    // The stop: dead out in front, a touch high, kicking up on the overshoot; then back on guard.
    if (e >= stop) {
      weapon = lerp(lerp(90, 84, held) - 10 * spring, WR_W, rest);
      arm = lerp(90 - 6 * spring, WR_A, rest);
    }
    // Her back to the camera: the sword hand out on the blade's circle (her arm's length), the free
    // arm flung the other way; both drawn by the back view itself (render/hero.js backShapes).
    const A = 9.4;
    const spin = view === 'back' ? {
      hand: [q(15.5 + cs * A), q(28 + sn * W.k * A)],
      free: [q(15.5 - cs * (A - 1)), q(29 - sn * W.k * (A - 1))],
    } : null;
    // (A hop on each half turn, on the beat of the turn: up as she swings round, down as it passes.)
    const hop = go * (1 - Math.cos(th * 2)) / 2;
    // Too many turns: swirly eyes and a wobbly mouth, and stars round her head once she stops,
    // till she shakes it off.
    const woozy = (turning && go > 0.3 && spinDizzy > 0.5) || (e >= stop && dizzy > 0.5 && rest < 0.8);
    const swirl = 1 + (Math.floor(e * 8) % 4) * 1.5;
    return {
      face: woozy ? { spiral: swirl, mouth: Math.floor(e * 4) % 2 ? 'wavy' : 'o', brows: [[0.3, -0.5], [0.3, -0.5]], ...(e >= stop ? { extra: [`orbit${Math.floor(e * 10) % 8}`, 'sweat0'] } : {}) } : undefined,
      weapon,
      arm,
      fore: e >= stop ? 1 : fore,
      turn,
      // (Going away from the camera the blade is behind her; coming at it, in front. Coiled, behind.)
      back: view === 'back' || (e < W.wind || (e < stop && sn < -0.05)),
      // (Reaching away from the camera, her sword arm is behind her body too, not across her face.)
      armBack: turning && view !== 'back' && sn < -0.3,
      reach: e >= stop ? 8.6 : lerp(4.6, 8.6, fore),
      lift: q(3 * hop + 3.4 * bump(e, W.wind - 0.02, W.wind + 0.16) + 1.6 * Math.max(0, spring) * (1 - rest)),
      lunge: -1.8 * wind * (1 - launch) + 4 * held * (1 - rest) + 2 * spring,
      // (Leaning back into the coil, a wobble of effort; into the spin; the overshoot; a dizzy sway.)
      tilt: 0.09 * wind * (1 - launch) + 0.025 * wind * (1 - launch) * Math.sin(e * 40) * soft(seg(e, W.wind * 0.4, W.wind * 0.8)) - 0.05 * go + 0.06 * held + 0.07 * spring + 0.06 * sway,
      // (Squashed into the coil, stretched popping out of it, squashed landing the stop.)
      squash: 0.08 * wind * (1 - launch) - 0.06 * bump(e, W.wind - 0.02, W.wind + 0.14) + 0.08 * bump(e, stop - 0.04, stop + 0.16),
      trail: false,
      rig: (r) => {
        if (spin) {
          r.view = 'back';
          r.spin = spin;
        }
        r.squat = q(3 * wind * (1 - launch) + 0.8 * go + 1.8 * held * (1 - rest));
        // (On her toes, skipping round: the feet trade places each half turn.)
        const step = 0.5 + 0.5 * Math.cos(th * 2);
        danceLegs(r, [wind * (1 - launch), [4.4, 0, 8], [-4.6, 0, -10]], [go * step, [3.4, -1.2, 6], [-3, 0, -4]], [go * (1 - step), [1.6, 0, -2], [-3.6, -1.4, -10]], [held * (1 - rest), [5, 0, 8], [-4.4, 0, -12]]);
        if (go > 0.3 && hop > 0.6) r.air = true;
        // (Flung out at shoulder height the other way, for balance; tucked in to the coil.)
        r.backArm = [q(2 * wind * (1 - launch) - 7 * go - 4 * held + 2 * spring), q(-1 * wind * (1 - launch) - 6 * go - 2 * held)];
        // Hair and cape stream out behind the turn, and flop down after the stop.
        r.hairLift = go > 0.3 ? -1 : spring > 0.3 ? 1 : 0;
        r.hairWave = go > 0.3 ? 2 : 0;
        r.cape = Math.round(-8 * go + 4 * held - 3 * spring);
        // (Her head trails the turn a touch.)
        r.hx = q(-0.8 * go);
        if (wind > 0.3 && launch < 0.5) {
          // Coiled up: a fierce little scowl, teeth gritted.
          strikeFace(r);
          r.mouth = 'grit';
        } else if (turning && !woozy) strikeFace(r);
        else if (e >= stop && !woozy && rest < 0.9) {
          // Nailed it.
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Bull Rush (2026-12-04, the player's pick: a charge that scoops monsters up onto her blade, held
  // to keep going, flung off at the end; world/rush.js, its clock data/rush.js). Like a little bull:
  // she drops her head and scrapes the floor twice with her back foot, the blade lowered out in
  // front like a horn, a huffy scowl; then charges flat out, leaning right into it, legs pumping
  // and bouncing, her free arm pumping, hair and cape streaming flat back, yelling. Held, it goes
  // on (world/rush.js stretches `dur`).
  wrbull(p, dur = BULL.wind + BULL.tap) {
    const e = p * dur;
    const W = BULL.wind;
    const coil = soft(seg(e, 0, W * 0.4));
    const go = soft(seg(e, W * 0.86, W + 0.1));
    // (Two scrapes back along the floor, the foot lifted forward between them.)
    const sc = e < W ? Math.sin(seg(e, W * 0.25, W * 0.95) * Math.PI * 2) : 0;
    const scrape = e < W ? seg(e, W * 0.2, W * 0.95) : 0;
    // The run: one stride with each foot, `st` round its cycle, a bounce off each foot.
    const ph = Math.max(0, e - W) * BULL.stride * Math.PI;
    const st = Math.sin(ph);
    const bounce = go * Math.abs(Math.sin(ph));
    return {
      weapon: lerp(lerp(WR_W, 100, coil), 94 + 3 * st, go),
      arm: lerp(lerp(WR_A, 62, coil), 70 + 2 * st, go),
      reach: lerp(8.6, 7.4, coil * (1 - go)),
      lift: q(3 * bounce),
      lunge: -1.5 * coil * (1 - go) + 0.6 * sc * (1 - go),
      // (Head down into the scrape, a huff of a rock back and forth; then right into the run.)
      tilt: 0.12 * coil * (1 - go) + 0.03 * sc * (1 - go) + 0.32 * go + 0.04 * go * Math.cos(ph * 2),
      squash: 0.06 * coil * (1 - go) - 0.07 * bump(e, W * 0.86, W + 0.14) + 0.03 * go * Math.cos(ph * 2),
      trail: false,
      rig: (r) => {
        r.squat = q(2.6 * coil * (1 - go) + 1.2 * go);
        // Scraping: the back foot drawn back along the floor and lifted forward, twice.
        const back = [-4 - 3.2 * sc, sc > 0 ? 0 : -1.4 * -sc, -14 - 22 * sc];
        // Running: the legs swap through big strides.
        const a = 0.5 + 0.5 * st;
        danceLegs(r, [coil * (1 - go), [3.6, 0, 10], back], [go * a, [6.4, -1.6, 34], [-5.6, -0.6, -38]], [go * (1 - a), [-3.4, -1.2, -24], [4.8, -1.8, 30]]);
        if (go > 0.3 && Math.abs(Math.sin(ph)) > 0.7) r.air = true;
        r.backArm = [q(-2 * coil * (1 - go) - 5 * go * st), q(1 * coil * (1 - go) - 2 * go - 2 * go * Math.abs(st))];
        r.hairLift = go > 0.3 ? 1 : scrape > 0 && Math.abs(sc) > 0.6 ? -1 : 0;
        r.hairWave = go > 0.3 ? 2 : 0;
        r.cape = Math.round(-9 * go - 2 * coil * (1 - go));
        r.hx = q(1 * coil * (1 - go) + 0.8 * go);
        strikeFace(r);
        r.mouth = go > 0.3 ? (Math.floor(e * 6) % 3 ? 'yell' : 'D') : 'grit';
      },
    };
  },
  // The end of the charge: she digs her heels in and skids, leaning back, then heaves the whole
  // pile up off the blade (a big swing up and over, a little hop with it), and lands it with a
  // pleased grin, back on guard.
  wrbullfling(p, dur = BULL.fling) {
    const e = p * dur;
    const skid = soft(seg(e, 0, 0.08)) * (1 - soft(seg(e, 0.14, 0.24)));
    const heave = cutE(seg(e, 0.1, 0.24));
    const over = soft(seg(e, 0.24, 0.36));
    const rest = soft(seg(e, 0.34, dur));
    const hop = bump(e, 0.16, 0.36);
    return {
      // (The fluid pass, 2026-12-05: a settle wobble of the blade onto her shoulder at the end.)
      weapon: lerp(lerp(lerp(94, 112, skid), -18, heave), WR_W, Math.max(over * 0.4, rest)) - 10 * rebound(p, 0.6, 1),
      arm: lerp(lerp(lerp(70, 60, skid), 158, heave), WR_A, rest) + 8 * rebound(p, 0.6, 1),
      lift: q(3.4 * hop),
      lunge: 4 * skid + 2 * heave * (1 - rest),
      tilt: 0.24 * (1 - soft(seg(e, 0, 0.1))) - 0.16 * skid - 0.1 * heave * (1 - rest) + 0.05 * over * (1 - rest),
      squash: 0.07 * skid - 0.08 * hop + 0.06 * bump(e, 0.34, 0.48),
      trail: heave > 0.05 && heave < 0.95,
      rig: (r) => {
        r.squat = q(2.4 * skid + 1.2 * bump(e, 0.34, 0.5));
        danceLegs(r, [skid, [7, 0, 30], [-3.4, 0, -10]], [hop, [2.4, -2, 12], [-2.2, -1.6, -16]]);
        if (hop > 0.5) r.air = true;
        r.backArm = [q(-6 * skid - 3 * heave * (1 - rest)), q(-4 * skid - 5 * heave * (1 - rest))];
        r.hairLift = skid > 0.4 ? 1 : hop > 0.4 ? -1 : 0;
        r.cape = Math.round(6 * skid - 4 * heave * (1 - rest));
        if (heave < 0.5) {
          strikeFace(r);
          r.mouth = 'grit';
        } else if (rest < 0.85) {
          r.eyes = 'happy';
          r.mouth = 'D';
        }
      },
    };
  },
  // Into a wall (or a boss): SMACK, squashed flat against it; she bounces back off it in a little
  // arc, lands in a wobble, sees stars (swirly eyes, stars round her head, the blade drooping),
  // sways, then shakes it off with a quick shake of the head, back on guard.
  wrbullbonk(p, dur = BULL.bonk) {
    const e = p * dur;
    const hit = 1 - soft(seg(e, 0, 0.1));
    const fly = seg(e, 0.04, 0.36);
    const arc = Math.sin(Math.PI * fly);
    const land = bump(e, 0.34, 0.5);
    const woozy = soft(seg(e, 0.3, 0.4)) * (1 - soft(seg(e, 0.74, 0.84)));
    const sway = woozy * Math.sin((e - 0.34) * 13) * Math.exp(-1.6 * Math.max(0, e - 0.34));
    const shake = bump(e, 0.74, 0.88);
    const rest = soft(seg(e, 0.8, dur));
    return {
      face: woozy > 0.4 ? { spiral: 1 + (Math.floor(e * 8) % 4) * 1.5, mouth: Math.floor(e * 4) % 2 ? 'wavy' : 'o', brows: [[0.3, -0.5], [0.3, -0.5]], extra: [`orbit${Math.floor(e * 10) % 8}`, 'sweat0'] } : undefined,
      // (The fluid pass, 2026-12-05: a settle wobble of the blade back onto her shoulder.)
      weapon: lerp(lerp(lerp(94, 40, 1 - hit), 150, woozy), WR_W, rest) - 10 * rebound(p, 0.74, 1),
      arm: lerp(lerp(70, 40, 1 - hit), 20, woozy) * (1 - rest) + WR_A * rest + 8 * rebound(p, 0.74, 1),
      lift: q(5 * arc),
      lunge: 2.6 * hit,
      // (Knocked back on her heels, rocking back up; a dizzy sway; a quick shake.)
      tilt: 0.16 * hit - 0.3 * arc + 0.1 * sway - 0.04 * land,
      squash: 0.2 * hit * (1 - fly) - 0.06 * arc + 0.1 * land,
      trail: false,
      rig: (r) => {
        r.squat = q(2.4 * land + 1 * woozy);
        danceLegs(r, [arc, [3, -2.4, 18], [-2.4, -2.2, -14]], [woozy * (1 - arc), [2.4, 0, 8 + 10 * sway], [-2.6, 0, -6 + 10 * sway]]);
        if (arc > 0.4) r.air = true;
        r.backArm = [q(-4 * arc + 2 * woozy), q(-6 * arc + 3 * woozy)];
        r.hairLift = arc > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(5 * hit + 3 * arc);
        r.hx = q(1.6 * Math.sin(e * 60) * shake);
        if (hit > 0.4) {
          r.eyes = 'hurt';
          r.mouth = 'open';
        } else if (shake > 0.3) {
          r.eyes = 'happy';
          r.mouth = 'grit';
        } else if (woozy <= 0.4 && rest < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Leap Slam (2026-12-04, the player picked it, the arrows steer it, the landing pops them all up,
  // a cannonball pose; world/leap.js, its clock data/leap.js). Down into a deep, wobbly crouch, the
  // sword dragged back low, cheeks puffed; then SPRING: stretched right out, arms and the sword
  // flung up over her head, grinning, and she starts to tuck her knees up as she rises.
  wrleap(p, dur = LEAP.rise) {
    const e = p * dur;
    const L = LEAP;
    const crouch = soft(seg(e, 0, L.crouch - 0.04)) * (1 - seg(e, L.crouch - 0.02, L.crouch + 0.02));
    const wob = crouch * Math.sin(e * 70) * 0.5;
    const spring = bump(e, L.crouch - 0.02, L.crouch + 0.16);
    const tuck = soft(seg(e, L.crouch + 0.12, dur));
    return {
      face: e < L.crouch ? { puff: true, mouth: 'tiny', lid: 0.2, brows: [[-0.3, 0.7], [-0.3, 0.7]] } : { mouth: 'grin', brows: [[0.3, -0.3], [0.3, -0.3]] },
      weapon: keyed(p, [[0, WR_W], [(L.crouch - 0.02) / dur, -118, ease], [(L.crouch + 0.08) / dur, -20, cutE], [1, -4]]),
      arm: keyed(p, [[0, WR_A], [(L.crouch - 0.02) / dur, 40, ease], [(L.crouch + 0.08) / dur, 168, cutE], [1, 150]]),
      lift: 0,
      lunge: -1.5 * crouch + 1.5 * spring,
      tilt: 0.08 * crouch - 0.08 * spring + 0.04 * tuck,
      squash: 0.1 * crouch + 0.015 * wob - 0.1 * spring + 0.03 * tuck,
      trail: false,
      rig: (r) => {
        r.squat = q(2.6 * crouch);
        danceLegs(r, [crouch, [3, 0, 14], [-3, 0, -14]], [tuck, [2.4, -3.6, 30], [-1.6, -3.2, 26]]);
        if (e >= L.crouch) r.air = true;
        r.backArm = [q(-3 * crouch + 2 * spring), q(2 * crouch - 6 * spring)];
        r.hairLift = spring > 0.3 || tuck > 0.3 ? -1 : crouch > 0.5 ? 1 : 0;
        r.hairWave = spring > 0.3 ? 2 : 0;
        r.cape = Math.round(6 * spring + 2 * tuck);
      },
    };
  },
  // The cannonball: curled up tight, knees to her chest, hugging the hilt with the giant sword
  // pointing straight down beneath her, cheeks puffed, eyes squeezed shut, wobbling as she drops.
  wrleapfall(p, dur = LEAP.fall) {
    const e = p * dur;
    const curl = soft(seg(e, 0, 0.12));
    const wob = Math.sin(e * 22) * curl;
    return {
      face: e < 0.08 ? { mouth: 'o', brows: [[0.3, -0.3], [0.3, -0.3]] } : { closed: [true, true], puff: true, mouth: 'tiny', blush: 1.2, brows: [[-0.2, 0.6], [-0.2, 0.6]] },
      weapon: lerp(-4, 168, ease(curl)) + 3 * wob,
      arm: lerp(150, 100, ease(curl)),
      // (Point down, blade-first: near the floor it goes into it, never tipped flat by the floor rule.)
      sink: 1,
      lift: 0,
      lunge: 0,
      tilt: 0.06 * curl + 0.02 * wob,
      squash: 0.05 * curl,
      trail: false,
      rig: (r) => {
        r.squat = q(1.6 * curl);
        r.air = true;
        danceLegs(r, [curl, [2.4, -4.4, 40], [-1.4, -4, 34]]);
        r.backArm = [q(3 * curl), q(-2 * curl)];
        r.hairLift = -1;
        r.hairWave = 2;
        r.cape = Math.round(4 + 2 * Math.sin(e * 30));
      },
    };
  },
  // THUD: down blade-first, squashed flat with the point punched into the floor in front of her; she
  // bounces up off it with a hop, pleased as anything, and swings it back up onto her shoulder.
  wrleapland(p, dur = LEAP.land) {
    const e = p * dur;
    const hit = 1 - soft(seg(e, 0, 0.12));
    const ring = Math.exp(-e * 9) * Math.cos(e * 26);
    const hop = bump(e, 0.12, 0.34);
    const rest = soft(seg(e, 0.22, dur));
    return {
      face: hit > 0.5 ? { closed: [true, true], mouth: 'grit', brows: [[-0.2, 0.7], [-0.2, 0.7]] } : undefined,
      // (The fluid pass, 2026-12-05: the blade flipped up onto her shoulder settles with a wobble.)
      weapon: keyed(p, [[0, 168], [0.18, 166], [0.5, -40, cutE], [1, WR_W]]) - 10 * rebound(p, 0.62, 1),
      arm: keyed(p, [[0, 96], [0.18, 98], [0.5, 150, cutE], [1, WR_A]]) + 8 * rebound(p, 0.62, 1),
      sink: e < 0.16 ? 1 : 0,
      lift: q(4 * hop),
      lunge: 1.5 * hit,
      tilt: 0.08 * hit - 0.04 * hop,
      squash: 0.15 * Math.max(-0.4, ring) * (1 - hop),
      trail: false,
      rig: (r) => {
        r.squat = q(2.6 * hit + 0.8 * Math.max(0, ring));
        danceLegs(r, [hit, [3.6, 0, 16], [-3.6, 0, -16]], [hop, [2.2, -2, 12], [-2, -1.8, -12]]);
        if (hop > 0.5) r.air = true;
        r.backArm = [q(2 * hit - 2 * hop), q(3 * hit - 4 * hop)];
        r.hairLift = hit > 0.4 ? 1 : hop > 0.3 ? -1 : 0;
        r.cape = Math.round(4 * hit + 3 * hop);
        if (rest > 0.4 && rest < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Sword Boomerang (2026-12-04, the player: "Need a ranged attack"; world/boomer.js, its clock
  // data/boomer.js). She winds right back on her back foot, the big sword cocked behind her head,
  // tongue out, aiming; then whips it forward with a yell, stepping into the throw, and lets go
  // (from here it's drawn flying, render/boomer-fx.js, and she's empty-handed); she follows through
  // with her arm out after it, then bounces back up, watching it go, pleased with herself.
  wrthrow(p, dur = BOOMER.dur) {
    const e = p * dur;
    const B = BOOMER;
    const k = (t) => t / dur;
    const coil = soft(seg(e, 0, B.coil)) * (1 - soft(seg(e, B.coil, B.release)));
    const whip = seg(e, B.coil, B.release);
    const thru = bump(e, B.release - 0.02, B.release + 0.16);
    const rest = soft(seg(e, B.release + 0.1, dur));
    return {
      face: e < B.coil ? { lid: 0.3, mouth: 'tongue', brows: [[-0.3, 0.7], [-0.3, 0.7]] }
        : e < B.release + 0.08 ? { closed: [true, true], mouth: 'yell', brows: [[-0.1, 0.8], [-0.1, 0.8]] }
          : { mouth: 'o', brows: [[0.3, -0.3], [0.3, -0.3]] },
      // (The fluid pass, 2026-12-05: a little hitch forward before the coil, and the empty hand
      // shakes out after the throw.)
      weapon: keyed(p, [[0, WR_W], [k(0.05), WR_W + 8, ease], [k(B.coil), -118, ease], [k(B.release), 92, cutE], [k(B.release + 0.12), 120], [1, WR_W]]) + 6 * rebound(p, k(B.release + 0.14), 1),
      arm: keyed(p, [[0, WR_A], [k(0.05), WR_A - 6, ease], [k(B.coil), 152, ease], [k(B.release), 88, cutE], [k(B.release + 0.12), 62], [k(B.release + 0.2), 70, ease], [1, WR_A]]) - 6 * rebound(p, k(B.release + 0.14), 1),
      lift: q(2 * bump(e, B.release + 0.08, dur)),
      lunge: -2.5 * coil + 4 * whip * (1 - rest) + 2 * thru,
      // (Rocked right back on her heels, then thrown forward into it.)
      tilt: -0.14 * coil + 0.2 * thru - 0.03 * rest * (1 - soft(seg(e, dur - 0.08, dur))),
      squash: 0.06 * coil - 0.04 * thru + 0.05 * bump(e, B.release + 0.24, dur),
      trail: false,
      rig: (r) => {
        r.squat = q(1.4 * coil + 1 * thru);
        // (Weight on the back foot winding up; a big step in with the throw.)
        danceLegs(r, [coil, [2.6, 0, 10], [-3.4, 0, -14]], [thru, [4.2, 0, 16], [-3, 0, -10]]);
        r.backArm = [q(3 * coil - 3 * thru), q(-2 * coil + 2 * thru)];
        r.hairLift = thru > 0.4 ? -1 : coil > 0.5 ? 1 : 0;
        r.hairWave = thru > 0.3 ? 2 : 0;
        r.cape = Math.round(5 * thru + 2 * coil);
        if (rest > 0.5 && rest < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // The catch: the sword whirls in, she snatches it out of the air at arm's length, gives it a big
  // twirl up over her head on a little hop and drops it back onto her shoulder with a wink.
  wrcatch(p, dur = BOOMER.catchDur) {
    const e = p * dur;
    const snatch = 1 - soft(seg(e, 0, 0.08));
    const hop = bump(e, 0.06, 0.34);
    const land = bump(e, 0.3, 0.44);
    const rest = soft(seg(e, 0.34, dur));
    return {
      face: e < 0.1 ? { mouth: 'o', brows: [[0.3, -0.2], [0.3, -0.2]] } : e < 0.32 ? { mouth: 'grin', closed: [false, false] } : { mouth: 'cat', closed: [false, true], brows: [[0.2, 0.3], [0.3, -0.2]] },
      // (The fluid pass, 2026-12-05: caught, the blade settles onto her shoulder with a wobble.)
      weapon: keyed(p, [[0, 96], [0.08, 104], [0.62, -418, ease], [1, WR_W - 360]]) - 10 * rebound(p, 0.7, 1),
      arm: keyed(p, [[0, 92], [0.1, 104], [0.4, 156, ease], [0.66, 120], [1, WR_A]]) + 8 * rebound(p, 0.7, 1),
      lift: q(6 * hop),
      lunge: 2 * snatch - 1 * land,
      tilt: 0.08 * snatch - 0.06 * hop + 0.03 * land,
      squash: 0.07 * snatch - 0.05 * hop + 0.08 * land,
      trail: false,
      rig: (r) => {
        r.squat = q(1.6 * land + 0.8 * snatch);
        danceLegs(r, [hop, [2.4, -2.2, 12], [-2, -1.6, -10]]);
        if (hop > 0.5) r.air = true;
        r.backArm = [q(-2 * hop + 1 * rest), q(-3 * hop)];
        r.hairLift = hop > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(3 * hop + 2 * snatch);
        if (rest > 0.4 && rest < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Now and then: BONK. It comes down flat on top of her head, squashing her; she grabs it, sees
  // stars (swirly eyes, stars round her head, swaying), then shakes it off and pops it back on her
  // shoulder with a sheepish grin.
  wrcatchbonk(p, dur = BOOMER.bonkDur) {
    const e = p * dur;
    const hit = 1 - soft(seg(e, 0, 0.12));
    const woozy = soft(seg(e, 0.08, 0.18)) * (1 - soft(seg(e, 0.62, 0.72)));
    const sway = woozy * Math.sin((e - 0.1) * 13) * Math.exp(-1.4 * Math.max(0, e - 0.12));
    const shake = bump(e, 0.62, 0.76);
    const rest = soft(seg(e, 0.7, dur));
    return {
      face: hit > 0.5 ? { closed: [true, true], mouth: 'o', brows: [[0.5, -0.6], [0.5, -0.6]] }
        : woozy > 0.4 ? { spiral: 1 + (Math.floor(e * 8) % 4) * 1.5, mouth: Math.floor(e * 4) % 2 ? 'wavy' : 'o', brows: [[0.3, -0.5], [0.3, -0.5]], extra: [`orbit${Math.floor(e * 10) % 8}`, 'sweat0'] }
          : undefined,
      // (Grabbed lying across the top of her head, drooping as she sways, then back to the shoulder.)
      // (The fluid pass, 2026-12-05: a settle wobble of the blade back onto her shoulder.)
      weapon: lerp(lerp(-94, -64, 1 - hit) + 12 * sway, WR_W, rest) - 10 * rebound(p, 0.74, 1),
      arm: lerp(lerp(176, 160, 1 - hit), WR_A, rest) + 8 * rebound(p, 0.74, 1),
      lift: 0,
      lunge: -1 * hit,
      tilt: 0.08 * hit + 0.1 * sway,
      squash: 0.3 * hit + 0.04 * woozy,
      trail: false,
      rig: (r) => {
        r.squat = q(3 * hit + 1 * woozy);
        danceLegs(r, [woozy, [2.4, 0, 8 + 10 * sway], [-2.6, 0, -6 + 10 * sway]]);
        r.backArm = [q(2 * woozy), q(3 * woozy)];
        r.hairLift = hit > 0.4 ? 1 : 0;
        r.hx = q(1.6 * Math.sin(e * 60) * shake);
        if (hit > 0.5) {
          r.eyes = 'hurt';
          r.mouth = 'open';
        } else if (shake > 0.3) {
          r.eyes = 'happy';
          r.mouth = 'grit';
        } else if (woozy <= 0.4 && rest < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Battle Shout (2026-12-04, the player: "its a taunt agro move"; picked an angry little yell;
  // world/shout.js, its clock data/shout.js). She puffs up on her toes, cheeks full, fists balled,
  // a cross little vein; STOMPS; then YELLS, leaning right into it, eyes squeezed shut, steam
  // blowing out of both sides of her head, shaking with it, the big sword held up rattling; then
  // sticks her tongue out at them with a wink and bounces back to guard.
  wrshout(p, dur = SHOUT.dur) {
    const e = p * dur;
    const S = SHOUT;
    const puff = soft(seg(e, 0, S.puff)) * (1 - soft(seg(e, S.stomp - 0.04, S.stomp + 0.04)));
    const knee = bump(e, S.puff - 0.1, S.stomp);
    const stomp = e >= S.stomp ? Math.exp(-(e - S.stomp) * 10) * Math.cos((e - S.stomp) * 30) : 0;
    const yell = soft(seg(e, S.yell - 0.04, S.yell + 0.04)) * (1 - soft(seg(e, S.tongue - 0.06, S.tongue)));
    const shake = yell * Math.sin(e * 90);
    const tongue = soft(seg(e, S.tongue - 0.04, S.tongue + 0.06)) * (1 - soft(seg(e, 0.9, dur)));
    const hop = bump(e, S.tongue, S.tongue + 0.18);
    const rest = soft(seg(e, 0.86, dur));
    const ph = Math.floor(e * 14);
    return {
      face: e < S.stomp ? { puff: true, mouth: 'tiny', cross: 0.6, brows: [[-0.3, 1], [-0.3, 1]], blush: 1.2, extra: [e > 0.1 ? 'veinbig' : 'vein'] }
        : yell > 0.3 ? { closed: [true, true], mouth: 'yell', brows: [[-0.2, 1], [-0.2, 1]], extra: [`steam${ph % 3}`, 'veinbig'] }
          : tongue > 0.3 ? { mouth: 'tongue', closed: [false, true], brows: [[0.2, 0.4], [0.4, -0.2]] }
            : undefined,
      // (The fluid pass, 2026-12-05: a settle wobble of the blade back onto her shoulder.)
      weapon: lerp(WR_W, -34, yell) + 4 * shake * 0.5 - 6 * puff - 10 * rebound(p, 0.78, 1),
      arm: lerp(WR_A, 78, yell) - 10 * puff + 6 * tongue * (1 - rest) + 8 * rebound(p, 0.78, 1),
      lift: q(2 * puff + 3 * hop),
      lunge: -1 * puff + 2.5 * yell + 1.5 * tongue * (1 - rest),
      // (Drawn up tall breathing in; pitched forward into the yell, shaking; a cheeky lean.)
      tilt: -0.07 * puff + 0.15 * yell + 0.012 * shake + 0.08 * tongue * (1 - rest),
      squash: -0.07 * puff + 0.16 * Math.max(-0.3, stomp) * (1 - yell * 0.5) - 0.03 * yell + 0.05 * bump(e, S.tongue + 0.14, S.tongue + 0.3),
      trail: false,
      rig: (r) => {
        r.squat = q(1.6 * Math.max(0, stomp) + 0.8 * yell);
        // (The front knee pulled up and STOMPED down; feet planted wide for the yell; a hop.)
        danceLegs(r, [knee, [3.4, -4, 26], [-2.4, 0, -6]], [yell, [4, 0, 10], [-4, 0, -12]], [hop, [2.2, -2, 12], [-2, -1.8, -12]]);
        if (hop > 0.5) r.air = true;
        // (Fists balled at her side, then thrown down and back with the yell.)
        r.backArm = [q(-1 * puff - 3 * yell + 1 * tongue), q(2 * puff + 3 * yell)];
        r.hairLift = yell > 0.4 ? 1 : puff > 0.5 ? -1 : 0;
        r.hairWave = yell > 0.4 ? 2 : 0;
        r.cape = Math.round(6 * yell + 2 * puff);
        r.hx = q(0.6 * shake + 1 * tongue * (1 - rest));
        if (rest > 0.4 && rest < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Earthsplitter (2026-12-04, the player's pick "Big single hit": nothing knocks her out of it, a
  // crater and a little shockwave, the sword stuck in the floor and tugged out; world/split.js, its
  // clock data/split.js). A quick crouch, then up on a little hop hauling the sword right over her
  // head in both hands, arched back, tongue poking out; it hangs there a beat (the glint), then CHOP:
  // she drops with it, yelling, eyes squeezed shut, and drives it point-first into the floor in a
  // big springy squash. It's stuck. "Huh?" Two tugs, leaning back, straining, sweating; then it pops
  // out all at once, flinging her arms up and stumbling her back a hop, and she lands with a
  // sheepish grin, back on guard. (Its blade is sunk in the floor while stuck: `sink`.)
  wrsplit(p, dur = SPLIT.dur) {
    const e = p * dur;
    const S = SPLIT;
    const k = (s) => s / dur;
    const dip = bump(e, 0, S.dip + 0.1);
    const rise = soft(seg(e, S.dip, S.top));
    const fall = seg(e, S.chop - 0.06, S.chop);
    const up = rise * (1 - fall * fall);
    const step = soft(seg(e, S.chop - 0.08, S.chop));
    const ring = e >= S.chop ? Math.exp(-(e - S.chop) * 8) * Math.cos((e - S.chop) * 24) : 0;
    const tug = Math.max(...S.tug.map((t) => bump(e, t - 0.08, t + 0.1)));
    const jig = tug * Math.sin(e * 75);
    const out = soft(seg(e, S.yank, S.yank + 0.12));
    const stumble = bump(e, S.yank, S.yank + 0.24);
    const back = bump(e, S.yank, dur);
    const land = bump(e, S.yank + 0.2, S.yank + 0.36);
    const rest = soft(seg(e, S.yank + 0.18, dur));
    const stuck = e >= S.chop + 0.14 && e < S.yank;
    // (Stuck, she stands behind it, the hilt at her chest and the blade slanting down into the floor.)
    let weapon = keyed(p, [[0, WR_W], [k(S.dip + 0.04), -10], [k(S.top), -34], [k(S.chop - 0.06), -48], [k(S.chop), 150, cutE], [k(S.chop + 0.05), 156, ease], [k(S.chop + 0.14), 148]]);
    let arm = keyed(p, [[0, WR_A], [k(S.dip + 0.04), 130], [k(S.top), 168], [k(S.chop - 0.06), 174], [k(S.chop), 90, cutE], [k(S.chop + 0.14), 96]]);
    if (stuck) {
      weapon = 148 + 3 * jig;
      arm = 96 + 3 * tug;
    }
    if (e >= S.yank) {
      weapon = keyed(p, [[k(S.yank), 148], [k(S.yank + 0.1), -24, cutE], [k(S.yank + 0.22), -60, ease], [1, WR_W]]);
      arm = keyed(p, [[k(S.yank), 96], [k(S.yank + 0.1), 164, cutE], [k(S.yank + 0.26), 120], [1, WR_A]]);
    }
    const w = seg(e, S.yank, S.yank + 0.32) * Math.PI * 2;
    // (The fluid pass, 2026-12-05: the blade swung back onto her shoulder settles with a wobble.)
    const home = rebound(p, k(S.yank + 0.3), 1);
    weapon -= 10 * home;
    arm += 8 * home;
    return {
      face: e < S.dip + 0.04 ? { lid: 0.25, mouth: 'grit', brows: [[-0.3, 0.7], [-0.3, 0.7]] }
        : e < S.chop - 0.06 ? { lid: 0.2, cross: 0.4, mouth: 'tongue', brows: [[-0.2, 0.6], [-0.2, 0.6]] }
          : e < S.chop + 0.12 ? { closed: [true, true], mouth: 'yell', brows: [[-0.1, 0.8], [-0.1, 0.8]] }
            : e < S.tug[0] - 0.09 ? { mouth: 'o', brows: [[0.4, -0.4], [0.4, -0.4]] }
              : e < S.yank ? (tug > 0.35 ? { closed: [true, true], mouth: 'grit', brows: [[-0.4, 0.8], [-0.4, 0.8]], extra: ['sweat0'] } : { lid: 0.2, mouth: 'pout', brows: [[0.2, 0.5], [0.2, 0.5]], extra: ['sweat0'] })
                : e < S.yank + 0.2 ? { mouth: 'o', brows: [[0.6, -0.6], [0.6, -0.6]] }
                  : undefined,
      weapon, arm,
      lift: q(9 * up + 3.5 * stumble),
      lunge: -1.5 * dip * (1 - rise) + 4.5 * step * (1 - out) - 6 * back * (1 - rest * 0.6) * soft(seg(e, S.yank, S.yank + 0.2)),
      // (Arched back up top; pitched right over it as it lands, springing; leaning back on each tug;
      // knocked back on her heels as it pops out.)
      tilt: 0.06 * dip * (1 - rise) - 0.16 * up + step * (1 - out) * (0.16 - 0.08 * soft(seg(e, S.chop + 0.04, S.chop + 0.2)) - 0.08 * tug) + 0.04 * ring - 0.24 * stumble,
      squash: 0.1 * dip * (1 - rise) - 0.07 * bump(e, S.dip, S.top) + 0.2 * Math.max(-0.4, ring) - 0.05 * tug + 0.08 * land,
      trail: fall > 0 && e < S.chop + 0.04 || (out > 0.05 && out < 0.95),
      firm: true,
      sink: e >= S.chop - 0.01 && e < S.yank + 0.03,
      rig: (r) => {
        r.squat = q(2.6 * dip * (1 - rise) + step * (1 - out) * (1 + 2 * Math.max(0, ring)) + 2 * land);
        danceLegs(r, [dip * (1 - rise), [2.6, 0, 4], [-3.4, 0, -8]], [up, [2.4, -3, 14], [-2.6, -2.4, -16]], [step * (1 - out), [6, 0, 16], [-5, 0, -22]], [tug, [6.4, 0, 20], [-6.8, 0, -30]], [stumble, [3, -2, 22], [-1.8, -2.6, -8]]);
        if (up > 0.45 || stumble > 0.55) r.air = true;
        // (One hand let go as it pops out: the free arm windmills.)
        r.backArm = [q(-4 * Math.cos(w) * stumble - 2 * up), q(-5 * Math.sin(w) * stumble - 4 * up)];
        r.hairLift = e < S.chop - 0.06 && rise > 0.2 ? -1 : (e >= S.chop - 0.06 && e < S.chop + 0.1) || stumble > 0.3 ? 1 : 0;
        r.hairWave = ring > 0.3 || stumble > 0.5 ? 1 : 0;
        r.cape = Math.round(4 * up - 7 * step * (1 - out) * Math.max(0, ring) + 5 * stumble);
        if (e >= S.yank + 0.2 && rest < 0.92) {
          // (Phew. A sheepish grin.)
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // ---------- The Mage (2026-12-04, from scratch) ----------
  // Meteor Bonk (the player picked a "Big dramatic summon"): she gathers the giant staff in to her
  // chest in both hands, eyes shut; rises up onto her toes and lifts it high overhead, arched back,
  // hair and robes billowing up in the heat while the ring of fire opens in the sky, holding it
  // there trembling; then snaps it down in one hand to point at the spot (GO!), flinches with her
  // eyes squeezed shut at the BOOM, and settles with a smug little grin, the staff back on her
  // shoulder. (The staff: 0 points straight up, 90 level ahead, -46 its rest over her shoulder.)
  mgsummon(p, dur = MG_METEOR.dur) {
    const e = p * dur;
    const M = MG_METEOR;
    // (Held on: the clock stretches at the top, everything after the raise comes `hold` later.)
    const hold = Math.max(0, dur - M.dur);
    const T = (s) => (s <= M.raise ? s : s + hold);
    const k = (s) => T(s) / dur;
    const gather = soft(seg(e, 0, M.gather));
    const rise = soft(seg(e, M.gather, M.raise));
    const point = ease(seg(e, T(M.point - 0.07), T(M.point)));
    const up = rise * (1 - point);
    // (How far into the hold: she trembles harder, floats higher and the robes whip wilder.)
    const strain = hold > 0 ? seg(e, M.raise, M.raise + hold) * (1 - point) : 0;
    const held = seg(e, M.raise, T(M.point - 0.07)) > 0 && point < 1 ? 1 : 0;
    const shake = held * Math.sin(e * 70) * (0.5 + 0.5 * seg(e, M.raise, T(M.point - 0.07)) + 1.2 * strain);
    const flinch = bump(e, T(M.land) - 0.02, T(M.land) + 0.3);
    const rest = soft(seg(e, T(M.land) + 0.22, dur));
    const reach = point * (1 - rest);
    const weapon = keyed(p, [[0, -46], [k(M.gather), 8], [k(M.raise), -4], [k(M.point - 0.07), -8], [k(M.point), 64, cutE], [k(M.point + 0.06), 70, ease], [k(M.land + 0.22), 60], [1, -46]]) + 2 * shake;
    const arm = keyed(p, [[0, 30], [k(M.gather), 74], [k(M.raise), 172], [k(M.point - 0.07), 176], [k(M.point), 118, cutE], [k(M.land + 0.22), 112], [1, 30]]) + 1.5 * shake;
    const w = e * (11 + 6 * strain);
    return {
      face: e < M.gather + 0.06 ? { closed: [true, true], mouth: 'pout', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
        : e < T(M.point - 0.07) ? (strain > 0.15 ? { closed: [true, true], mouth: 'grit', brows: [[-0.3, 0.9], [-0.3, 0.9]] } : { lid: 0.1, mouth: 'yell', brows: [[-0.2, 0.8], [-0.2, 0.8]] })
          : e < T(M.land) - 0.02 ? { lid: 0.3, cross: 0.2, mouth: 'tongue', brows: [[-0.1, 0.6], [-0.1, 0.6]] }
            : e < T(M.land) + 0.24 ? { closed: [true, true], mouth: 'grit', brows: [[0.4, 0.6], [0.4, 0.6]] }
              : undefined,
      weapon, arm,
      // (Up on her toes, floating a little off them at the top, bobbing as she holds it.)
      lift: q((7 + 5 * strain) * up + 1.2 * up * Math.sin(e * 9) + 2.5 * flinch),
      lunge: -1.5 * gather * (1 - rise) + 5 * reach,
      tilt: 0.04 * gather * (1 - rise) - 0.12 * up + 0.06 * reach - 0.05 * flinch,
      squash: 0.08 * gather * (1 - rise) - 0.06 * bump(e, M.gather, M.raise) - 0.06 * flinch + 0.06 * bump(e, T(M.land) + 0.2, T(M.land) + 0.44),
      trail: point > 0 && point < 1,
      rig: (r) => {
        r.squat = q(2.2 * gather * (1 - rise) + 1.6 * bump(e, T(M.land) + 0.2, T(M.land) + 0.44));
        danceLegs(r, [gather * (1 - rise), [1.6, 0, 6], [-1.8, 0, -6]], [up, [1.2, -2.6, 8], [-1.2, -2.2, -10]], [reach, [2.6, 0, 6], [-2.4, 0, -8]]);
        if (up > 0.6) r.air = true;
        // (Her robes and hair billow up in the rising heat, rippling, while she holds it up.)
        r.hairLift = up > 0.3 ? -1 : point > 0.3 && point < 0.95 ? 1 : 0;
        r.hairWave = up > 0.3 || flinch > 0.4 ? 1 : 0;
        r.cape = Math.round(up * (5 + 3 * strain + 3 * Math.sin(w)) - 3 * reach * (1 - flinch) + 4 * flinch);
        // (The free hand flung back for balance as she points; up on the staff with the other till then.)
        r.backArm = [q(-4 * reach - 2 * flinch), q(-3 * reach + 2 * flinch)];
        if (e >= T(M.land) + 0.26 && rest < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Fireball Golf (the player picked "Proper golf swing"): she steps up to the ball and bends over
  // it, the giant staff's head down at it, tongue out, one eye shut, sizing it up; two little
  // waggles; a big slow backswing, turning away, the staff wound up high behind her, a beat at the
  // top; then the downswing whips through (THWACK) and on round into a high follow-through, the staff
  // wrapped over her shoulder, up on her front toe, back heel up; she lets go with one hand to shade
  // her eyes and watch it bounce away, then a smug little nod.
  mggolf(p, dur = GOLF.dur) {
    const e = p * dur;
    const G = GOLF;
    const k = (s) => s / dur;
    const setup = soft(seg(e, 0, G.address));
    const wag = Math.sin(seg(e, G.address, G.waggle) * Math.PI * 2) * (1 - seg(e, G.address, G.waggle));
    const back = soft(seg(e, G.waggle, G.top));
    const down = cutE(seg(e, G.top + 0.04, G.impact));
    const thru = ease(seg(e, G.impact, G.finish));
    const look = soft(seg(e, G.finish + 0.06, G.finish + 0.16)) * (1 - soft(seg(e, dur - 0.14, dur)));
    const nod = bump(e, dur - 0.3, dur - 0.16);
    const rest = soft(seg(e, dur - 0.2, dur));
    const bent = setup * (1 - thru);
    // (Her hands are only a little way off the floor, so the staff reaches forward along it to the
    // ball, its head resting behind it; round the back and through it goes the whole way round, a
    // full circle, drawn short as it passes pointing down (turned toward us, `fore`) so it sweeps
    // past over the floor instead of stabbing into it.)
    const wpn = keyed(p, [[0, -46], [k(0.06), 40], [k(G.address), 110, soft], [k(G.address + 0.05), 117], [k(G.address + 0.1), 104], [k(G.address + 0.15), 115], [k(G.waggle), 110], [k(G.waggle + 0.07), 200, ease], [k(G.waggle + 0.12), 268], [k(G.top), 318, soft], [k(G.top + 0.04), 322], [k(G.impact), 110, cutE], [k(G.impact + 0.06), 40, ease], [k(G.impact + 0.12), -12, ease], [k(G.finish), -62, soft], [k(dur - 0.2), -58], [1, -46]]) + 3 * wag;
    const off = Math.abs(((((wpn - 180) % 360) + 540) % 360) - 180);
    const fore = off < 70 ? 0.26 + 0.12 * (off / 70) : 0.38 + 0.62 * soft(seg(off, 70, 112));
    const weapon = wpn;
    const arm = keyed(p, [[0, 30], [k(G.address), 56, soft], [k(G.waggle), 56], [k(G.waggle + 0.07), -10], [k(G.waggle + 0.12), -80], [k(G.top), -140, soft], [k(G.top + 0.04), -142], [k(G.impact), 56, cutE], [k(G.impact + 0.08), 120, ease], [k(G.finish), 142, soft], [k(dur - 0.2), 136], [1, 30]]);
    const out = 1 - Math.min(soft(seg(e, 0, 0.06)), 1 - rest);
    return {
      face: e < G.waggle ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
        : e < G.top + 0.04 ? { lid: 0.25, mouth: 'grit', brows: [[-0.3, 0.8], [-0.3, 0.8]] }
          : e < G.impact + 0.08 ? { lid: 0.1, mouth: 'yell', brows: [[-0.2, 0.9], [-0.2, 0.9]] }
            : e < dur - 0.3 ? { lid: 0.3, mouth: 'open', brows: [[0.3, 0.2], [0.3, 0.2]] }
              : undefined,
      weapon, arm, fore,
      // (Its foot never pressed into the floor (`sink`): the swing is worked out round the ball, the
      // part a foreshortened staff could poke under the floor cut off where it's drawn.)
      sink: out < 0.5,
      // (Up on her front toe in the finish; a little bob at the nod.)
      lift: q(2.5 * thru * (1 - rest) + 1.2 * nod * (1 - rest)),
      lunge: 2 * bent - 3 * back * (1 - down) + 5 * down * (1 - rest) + 0.8 * wag,
      // (Bent over the ball; turned a touch away at the top; tall and arched back in the finish.)
      tilt: 0.05 * bent + 0.04 * back * (1 - down) - 0.12 * thru * (1 - rest) + 0.03 * wag + 0.05 * nod,
      squash: 0.02 * setup * (1 - back) + 0.03 * back * (1 - down) - 0.05 * bump(e, G.impact - 0.02, G.impact + 0.1),
      trail: down > 0 && thru < 0.9,
      rig: (r) => {
        r.squat = q((0.5 * setup + 0.3 * back) * (1 - thru) + 0.5 * nod);
        // (Feet planted wide over the ball, weight onto the back foot in the backswing, then all of it
        // onto the front, the back heel up on its toe in the finish.)
        danceLegs(r, [bent * (1 - back), [1.8, 0, 4], [-2, 0, -4]], [back * (1 - down), [1.4, 0, 2], [-2.4, 0, -8]], [thru * (1 - rest), [2.2, 0, 6], [-1.2, -2.6, -30]]);
        // (The free hand up to her brow, watching it go.)
        r.backArm = [q(3 * look), q(-6 * look)];
        r.hairLift = down > 0.2 && thru < 0.6 ? 1 : thru > 0.6 && rest < 0.5 ? -1 : 0;
        r.hairWave = down > 0.3 && rest < 0.4 ? 1 : 0;
        r.cape = Math.round(-3 * back * (1 - down) + 5 * down * (1 - thru) - 3 * thru * (1 - rest));
        if (e >= dur - 0.3 && rest < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Lightning Rod (the player picked "Plant it, thunk"): a little crouch, then she hops and swings
  // the giant staff up upright over her head in both hands, eyes wide; slams it straight down onto
  // its foot, THUNK, squashing with the jolt, eyes squeezed shut; then leans on it, grinning up at the
  // storm cloud gathering over the rod, a little bounce of glee; then the staff back on her shoulder.
  mgrod(p, dur = ROD.dur) {
    const e = p * dur;
    const R = ROD;
    const k = (s) => s / dur;
    const crouch = bump(e, 0, R.lift - 0.06);
    const up = soft(seg(e, 0.06, R.lift)) * (1 - cutE(seg(e, R.lift + 0.02, R.plant)));
    const jolt = bump(e, R.plant - 0.02, R.plant + 0.14);
    const lean = soft(seg(e, R.plant + 0.06, R.plant + 0.18)) * (1 - soft(seg(e, dur - 0.24, dur - 0.04)));
    const glee = lean * Math.max(0, Math.sin(seg(e, R.plant + 0.18, dur - 0.24) * Math.PI * 2));
    const rest = soft(seg(e, dur - 0.24, dur));
    // (Upright overhead, then straight down onto its foot a little ahead, held planted, and back to
    // her shoulder. 0 is straight up, -46 its rest over her shoulder.)
    const weapon = keyed(p, [[0, -46], [k(R.lift - 0.08), -20], [k(R.lift), -4, soft], [k(R.lift + 0.04), -2], [k(R.plant), 10, cutE], [k(R.plant + 0.06), 6, ease], [k(dur - 0.24), 8], [1, -46, soft]]);
    const arm = keyed(p, [[0, 30], [k(R.lift - 0.08), 120], [k(R.lift), 168, soft], [k(R.lift + 0.04), 172], [k(R.plant), 58, cutE], [k(R.plant + 0.06), 64, ease], [k(dur - 0.24), 66], [1, 30, soft]]);
    // (Her hands slide up the shaft as it comes down, so its foot meets the floor ahead.)
    const grip = 14 * soft(seg(e, R.lift + 0.04, R.plant)) * (1 - rest);
    return {
      face: e < R.lift + 0.04 ? { lid: 0, mouth: 'open', brows: [[-0.1, 0.9], [-0.1, 0.9]] }
        : e < R.plant + 0.1 ? { closed: [true, true], mouth: 'grit', brows: [[0.3, 0.6], [0.3, 0.6]] }
          : undefined,
      weapon, arm, grip,
      // (Its foot stabbed into the floor: the part under it cut off where it's drawn.)
      sink: e > R.lift && rest < 0.5,
      lift: q(5 * up + 1.5 * glee),
      lunge: -1.5 * crouch + 3 * jolt + 2 * lean,
      tilt: 0.05 * crouch - 0.08 * up + 0.07 * jolt + 0.05 * lean - 0.03 * glee,
      squash: 0.07 * crouch - 0.05 * up + 0.1 * jolt - 0.03 * glee,
      trail: up > 0.5 && jolt < 0.5,
      rig: (r) => {
        r.squat = q(1.4 * crouch + 1.6 * jolt + 0.4 * lean);
        danceLegs(r, [crouch, [1.4, 0, 4], [-1.6, 0, -4]], [up, [1, -2.4, 8], [-1, -2, -10]], [Math.max(jolt, lean), [2, 0, 6], [-2, 0, -6]]);
        if (up > 0.6) r.air = true;
        r.hairLift = up > 0.4 ? -1 : jolt > 0.3 ? 1 : 0;
        r.hairWave = jolt > 0.2 || glee > 0.3 ? 1 : 0;
        r.cape = Math.round(-3 * up + 4 * jolt + 1.5 * glee);
        // (The free hand a fist pumped up by her cheek, gleeful, while she leans on it.)
        r.backArm = [q(2 * lean), q(-5 * lean)];
        if (lean > 0.5) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Blizzard (the player picked "Slow walk" and "Up to 3 seconds"; remade 2026-12-05 from a twirl,
  // the player: "holding the staff up and casting blizzard", then a wide storm, no cloud): a little dip,
  // then she swings the giant staff up in both hands and holds it high out in front of her, upright,
  // and casts: the staff rocks side to side and pumps up on each swing as she calls the storm down,
  // chanting, hair and skirt whipped by the wind, leaning back a touch under it; standing she's
  // braced, walking her own walk strolls under it (`stroll`, render/hero.js strollLegs). Let go, the
  // storm blows itself out: a pleased little bounce up on her toes, eyes closed happy, and a bouncy
  // settle, the staff back on her shoulder. (Its length stretches while held.)
  mgblizz(p, dur = blizzDur(BLIZZ.tap)) {
    const e = p * dur;
    const B = BLIZZ;
    const T = blizzStop(dur);
    const crouch = bump(e, 0, B.up * 0.7);
    const up = soft(seg(e, B.up * 0.3, B.up));
    const cast = up * (1 - soft(seg(e, T - 0.02, T + 0.06)));
    const done = bump(e, T - 0.02, T + B.fin + 0.16);
    const rest = soft(seg(e, dur - B.end, dur));
    // (One rock a cycle, side to side; a pump up on each swing; at a steady clock from the raise.)
    const ph = 2 * Math.PI * B.pump * Math.max(0, e - B.up);
    const rock = blizzRock(e) * cast;
    const pump = (0.5 - 0.5 * Math.cos(2 * ph)) * cast;
    // (Held up out in front of her, the hand at her shoulder, the staff standing straight up from it
    // (0 straight up, -46 its rest over her shoulder), clear of her face; her hand low on the shaft.)
    const weapon = lerp(lerp(-46, B.rock * rock, up), -46, rest);
    const arm = lerp(lerp(30, 128 + 5 * pump + 6 * done, up), 30, rest);
    return {
      face: e < B.up ? { lid: 0, mouth: 'open', brows: [[-0.1, 0.8], [-0.1, 0.8]] }
        : e < T - 0.02 ? { lid: 0.3, mouth: pump > 0.5 ? 'open' : 'o', brows: [[0.15, 0.55], [0.15, 0.55]] }
          : undefined,
      weapon, arm, grip: -8 * up * (1 - rest),
      lift: q(1.2 * pump + 2.5 * done),
      lunge: -1.2 * crouch,
      tilt: 0.05 * crouch - 0.035 * cast + 0.015 * rock - 0.03 * done,
      stroll: cast,
      // (Through the steady cast, drawn exactly as rocked, no follow-through lag: the crystal's light
      // is drawn where the rock puts it, render/mage-fx.js.)
      poised: e > B.up + 0.1 && e < T - 0.02,
      // (On guard, it eases over to the guard only from the settle: render/hero.js homeward.)
      homeFrom: (dur - B.end) / dur,
      squash: 0.07 * crouch - 0.03 * pump - 0.04 * done + 0.05 * bump(e, T + B.fin, T + B.fin + 0.24),
      rig: (r) => {
        r.squat = q(1.4 * crouch + 0.3 * cast + 1.1 * bump(e, T + B.fin, T + B.fin + 0.24));
        danceLegs(r, [crouch, [1.4, 0, 4], [-1.6, 0, -4]], [cast, [2, 0, 6], [-1.8, 0, -6]], [done * (1 - rest), [1, -2, 6], [-1, -2, -6]]);
        // (The wind: hair lifted and rippling, the skirt flapping one way and the other.)
        r.hairLift = cast > 0.4 || done > 0.3 ? -1 : 0;
        r.hairWave = cast > 0.3 ? 1 : 0;
        r.cape = Math.round(3 * cast * Math.sin(ph * 2 + 0.6) + 2 * done);
        if (e >= T + 0.02 && rest < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Thunder Blink (the player picked "One long zap" and "Becomes a lightning streak"; a blink, no
  // damage, any direction): a crackling little crouch, the staff hugged to her chest, eyes squeezed
  // shut, and zap, she's a streak of lightning (hidden: render/scene.js, world/tblink.js); out of it
  // with a pop: a little hop up on her toes, the staff flung up ahead and her free arm out, a wink
  // and a grin, ta-da; then a bouncy landing and the staff back on her shoulder.
  mgtblink(p, dur = TBLINK.dur) {
    const e = p * dur;
    const B = TBLINK;
    const crouch = soft(seg(e, 0, B.go)) * (1 - soft(seg(e, B.out, B.out + 0.08)));
    const pop = bump(e, B.out, B.out + 0.26);
    const tada = soft(seg(e, B.out, B.out + 0.08)) * (1 - soft(seg(e, dur - 0.22, dur)));
    const land = bump(e, B.out + 0.2, B.out + 0.38);
    // (Hugged upright to her chest, then flung up ahead of her, tip high: 0 straight up, -46 its
    // rest over her shoulder.)
    const weapon = lerp(lerp(-46, -18, crouch), 16, tada);
    const arm = lerp(lerp(30, 68, crouch), 128, tada);
    return {
      face: e < B.out ? { closed: [true, true], mouth: 'grit', brows: [[0.3, 0.6], [0.3, 0.6]] }
        : e < dur - 0.16 ? { closed: [false, true], mouth: 'grin', brows: [[-0.1, 0.7], [-0.1, 0.7]] }
          : undefined,
      weapon, arm,
      lift: q(5 * pop),
      lunge: 0,
      tilt: 0.06 * crouch - 0.05 * pop + 0.03 * land,
      squash: 0.08 * crouch - 0.08 * pop + 0.07 * land,
      rig: (r) => {
        r.squat = q(1.6 * crouch + 1.2 * land);
        danceLegs(r, [crouch, [1.4, 0, 4], [-1.6, 0, -4]], [pop, [1.2, -2.4, 8], [-1.2, -1.8, -10]]);
        r.backArm = [q(-3.5 * tada), q(-6 * tada)];
        r.hairLift = pop > 0.3 ? -1 : crouch > 0.5 ? 1 : 0;
        r.hairWave = pop > 0.2 ? 1 : 0;
        r.cape = Math.round(-3 * pop + 2 * land);
      },
    };
  },
  // Healing Spring (the player: "Healing for her party so she can be a support"): she heaves the
  // giant staff up high in both hands, up on her toes, eyes shut, cheeks puffed with the effort; then
  // taps its foot down on the floor with a bob (the spring wells up round her); a happy little hop on
  // the spot, eyes squeezed into smiles and mouth open, the staff still planted upright, her free
  // hand out palm-up over the water; then a bouncy settle, the staff back on her shoulder.
  mghwave(p, dur = HWAVE.dur) {
    const e = p * dur;
    const B = HWAVE;
    const heave = soft(seg(e, 0, B.lift)) * (1 - cutE(seg(e, B.lift + 0.02, B.tap)));
    const plant = soft(seg(e, B.lift + 0.02, B.tap)) * (1 - soft(seg(e, dur - 0.24, dur)));
    const tap = bump(e, B.tap - 0.02, B.tap + 0.14);
    const hop = bump(e, B.tap + 0.1, B.tap + 0.36);
    const offer = soft(seg(e, B.tap, B.tap + 0.12)) * (1 - soft(seg(e, dur - 0.2, dur)));
    // (Up high upright, then down planted upright in front: 0 straight up, -46 its rest.)
    // (Held out in front the whole way from the lift to the settle, never dipping back over her
    // shoulder between the heave and the tap.)
    const held = soft(seg(e, 0, B.lift)) * (1 - soft(seg(e, dur - 0.24, dur)));
    const weapon = lerp(-46, lerp(-6, 4, heave), held);
    const arm = lerp(30, lerp(84, 118, heave), held);
    return {
      face: e < B.tap ? { closed: ['blink', 'blink'], mouth: 'o', brows: [[0.3, 0.6], [0.3, 0.6]] }
        : e < dur - 0.18 ? { closed: [true, true], mouth: 'open', brows: [[-0.2, 0.8], [-0.2, 0.8]] }
          : undefined,
      weapon, arm,
      grip: q(-6 * plant),
      // (Planted till the settle: the guard's ease home waits for it.)
      homeFrom: (dur - 0.24) / dur,
      lift: q(3 * heave + 4 * hop),
      lunge: 0,
      tilt: -0.04 * heave + 0.05 * tap - 0.03 * hop,
      squash: -0.05 * heave + 0.09 * tap - 0.06 * hop,
      rig: (r) => {
        r.squat = q(1.4 * tap + 0.6 * bump(e, B.tap + 0.34, B.tap + 0.5));
        danceLegs(r, [heave, [0.6, -1.8, 6], [-0.6, -1.8, -6]], [hop, [1, -2.2, 8], [-1, -2, -8]]);
        r.backArm = [q(-4 * offer), q(-2.5 * offer)];
        r.hairLift = hop > 0.3 ? -1 : tap > 0.4 ? 1 : 0;
        r.hairWave = hop > 0.2 ? 1 : 0;
        r.cape = Math.round(-2 * hop + 2 * tap);
      },
    };
  },
  // ---- Her Z string, Spell Volley (world/melee.js MG_STRING, 2026-12-04) ----
  // (The player: "need to be same quality animations as the meteor skill". Each one acted out in
  // beats, as Meteor Bonk is: an anticipation, the cast, an overshoot, a settle, the hair and robes
  // a beat behind, the free arm acting, and her face changing with every beat.)
  // Lob (fireball, thrown at 0.46): a little skip back onto her back foot, the staff drawn back
  // over her shoulder and further, leaning way back with her free hand held out in front to aim,
  // tongue out, one eye shut; then an overhand throw that brings her up onto her front toes, the
  // staff whipping over and on past level; she wobbles on one foot with it, catches her balance,
  // and watches it go with her free hand up shading her eyes, then a smug little nod.
  mglob(p) {
    const skip = bump(p, 0, 0.16);
    const draw = soft(seg(p, 0.04, 0.34));
    const go = cutE(seg(p, 0.36, 0.46));
    const over = bump(p, 0.46, 0.62);
    const wob = Math.sin(seg(p, 0.48, 0.78) * Math.PI * 3) * (1 - seg(p, 0.48, 0.78));
    const look = soft(seg(p, 0.6, 0.72)) * (1 - soft(seg(p, 0.88, 1)));
    const s = soft(seg(p, 0.72, 1));
    const lean = draw * (1 - go);
    return {
      face: p < 0.36 ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
        : p < 0.56 ? { lid: 0.1, mouth: 'yell', brows: [[-0.2, 0.8], [-0.2, 0.8]] }
          : p < 0.9 ? { lid: 0.35, mouth: 'cat', brows: [[0.1, 0.3], [0.1, 0.3]] }
            : undefined,
      // (A shorter throw, 2026-12-05, the player: "the staff still moves a lot".)
      weapon: keyed(p, [[0, -46], [0.16, -40], [0.34, -36], [0.46, 44, cutE], [0.56, 54, ease], [0.7, 48, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.16, 120], [0.34, 166], [0.46, 118, cutE], [0.56, 96, ease], [0.7, 104, soft], [1, 30]]),
      lift: q(2.5 * skip + 5 * over + 0.8 * Math.abs(wob)),
      lunge: -2.5 * lean + 7 * go * (1 - 0.5 * s) + 1.2 * wob,
      tilt: -0.16 * lean + 0.2 * go * (1 - 0.85 * s) + 0.05 * wob,
      squash: -0.04 * skip + 0.06 * lean - 0.07 * over + 0.06 * bump(p, 0.7, 0.84),
      trail: go > 0 && go < 1,
      rig: (r) => {
        r.squat = q(1.6 * lean + 1.4 * bump(p, 0.7, 0.86));
        danceLegs(r, [lean, [1.2, 0, 4], [-3.4, 0, -16]], [go * (1 - s), [4.2, -1.4, 12], [-3.6, -1.2, -10]], [Math.abs(wob) * (1 - s), [2.6, -2, 10], [-2.6, -3.4, -30]]);
        if (over > 0.5) r.air = true;
        // (The free hand out in front aiming; flung back by the throw; up to her brow, watching.)
        r.backArm = [q(4 * lean - 5 * go * (1 - look) + 3 * look), q(-2 * lean - 2 * go * (1 - look) - 6 * look)];
        r.hairLift = lean > 0.5 ? 1 : go > 0.3 && over > 0.2 ? -1 : 0;
        r.hairWave = go > 0.2 && s < 0.6 ? 1 : 0;
        r.cape = Math.round(4 * lean - 6 * go * (1 - s) + 2 * Math.sin(p * 18) * (1 - s));
      },
    };
  },
  // Fan (three crystals, the big flick at 0.42), a sprinkle: she hoists the staff up high in front
  // of her in both hands, tipped forward, and gives it two little shakes like a salt shaker, bobbing
  // with each, a sly grin; then one big flick that hops her up off her toes, the crystals fanning
  // off the head, and she lands in a pose, free arm out, with a wink, and bobs back down.
  // (Held up high the whole time: tipped below level the giant staff lies on the floor.)
  mgfan(p) {
    const hoist = soft(seg(p, 0, 0.12));
    const shake1 = bump(p, 0.12, 0.22);
    const shake2 = bump(p, 0.22, 0.32);
    const flick = cutE(seg(p, 0.34, 0.42));
    const hop = bump(p, 0.38, 0.64);
    const pose = soft(seg(p, 0.5, 0.58)) * (1 - soft(seg(p, 0.78, 0.9)));
    const s = soft(seg(p, 0.82, 1));
    const up = hoist * (1 - s);
    return {
      face: p < 0.34 ? { lid: 0.4, mouth: 'grin', brows: [[0.2, -0.2], [0.2, 0.4]] }
        : p < 0.5 ? { lid: 0.1, mouth: 'open', brows: [[-0.2, 0.7], [-0.2, 0.7]] }
          : undefined,
      // (Held steady now, 2026-12-05, the player: "the staff is still shaking": the two shakes swung
      // it 45 degrees each way; she bobs with them, the staff doesn't.)
      weapon: keyed(p, [[0, -46], [0.12, 16], [0.32, 20, soft], [0.42, 54, cutE], [0.52, 46, ease], [0.66, 48, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.12, 128], [0.17, 118, ease], [0.22, 132, soft], [0.27, 116, ease], [0.32, 138, soft], [0.42, 112, cutE], [0.52, 120, ease], [1, 30]]),
      lift: q(1.6 * (shake1 + shake2) + 6 * hop),
      lunge: 1.5 * (shake1 + shake2) + 4 * flick * (1 - 0.6 * s),
      tilt: 0.05 * (shake1 + shake2) - 0.04 * up * (1 - flick) + 0.1 * flick * (1 - pose) - 0.06 * pose,
      squash: 0.07 * bump(p, 0.15, 0.2) + 0.07 * bump(p, 0.25, 0.3) - 0.07 * hop + 0.08 * bump(p, 0.6, 0.74),
      trail: flick > 0 && flick < 1,
      rig: (r) => {
        r.squat = q(1.4 * bump(p, 0.14, 0.21) + 1.4 * bump(p, 0.24, 0.31) + 2 * bump(p, 0.32, 0.38) + 1.6 * bump(p, 0.6, 0.76));
        danceLegs(r, [up * (1 - flick), [1.8, 0, 4], [-2, 0, -6]], [hop, [1.6, -2.6, 10], [-2, -2.4, -14]], [pose, [2.2, 0, 6], [-2.6, -3.6, -28]]);
        if (hop > 0.4) r.air = true;
        r.backArm = [q(1.5 * up * (1 - flick) - 6 * Math.max(flick * (1 - s), pose)), q(-1 * up - 4 * pose)];
        r.hairLift = hop > 0.3 ? -1 : bump(p, 0.12, 0.32) > 0.5 ? 1 : 0;
        r.hairWave = hop > 0.2 || bump(p, 0.12, 0.32) > 0.3 ? 1 : 0;
        r.cape = Math.round(2 * Math.sin(p * 40) * (shake1 + shake2) + 5 * hop - 2 * pose);
        if (p >= 0.5 && p < 0.8) {
          r.eyes = 'wink';
          r.mouth = 'cat';
        } else if (s > 0.3 && s < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Chain (spark, at 0.44): she plants the staff straight up in both hands with a bounce, and the
  // charge runs up her: hair standing on end, frizzing, trembling harder and harder up on her toes,
  // eyes wide, mouth wobbly; then the conductor's downbeat, the staff swung down to point in one
  // hand with a stamp, the spark cracking off; aftershocks shiver through her; and she lifts the
  // smoking staff tip to her lips and blows it out, pleased with herself.
  mgchain(p, dur = 0.78) {
    const e = p * dur;
    const plant = soft(seg(p, 0, 0.12));
    const charge = seg(p, 0.12, 0.36);
    const down = cutE(seg(p, 0.36, 0.44));
    const after = bump(p, 0.44, 0.7);
    const blow = soft(seg(p, 0.66, 0.78)) * (1 - soft(seg(p, 0.9, 1)));
    const up = plant * (1 - down);
    const shake = up * Math.sin(e * 90) * (0.5 + charge * 2.2) + after * Math.sin(e * 70) * 1.2;
    return {
      face: p < 0.12 ? { lid: 0.2, mouth: 'pout', brows: [[-0.2, 0.5], [-0.2, 0.5]] }
        : p < 0.36 ? { lid: 0, cross: 0.15, mouth: 'wavy', brows: [[0.6, 0.9], [0.6, 0.9]] }
          : p < 0.5 ? { closed: [true, true], mouth: 'yell', brows: [[-0.3, 0.9], [-0.3, 0.9]] }
            : p < 0.66 ? { lid: 0.1, mouth: 'o', brows: [[0.4, 0.6], [0.4, 0.6]] }
              : blow > 0.3 ? { closed: [true, true], mouth: 'o', brows: [[0.2, 0.2], [0.2, 0.2]] }
                : undefined,
      weapon: keyed(p, [[0, -46], [0.12, -4], [0.36, -2], [0.44, 64, cutE], [0.54, 58, ease], [0.66, 60, soft], [0.78, 26, soft], [0.9, 24], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.12, 92], [0.36, 112], [0.44, 98, cutE], [0.54, 94, ease], [0.66, 96, soft], [0.78, 74, soft], [0.9, 72], [1, 30]]),
      lift: q(5 * charge * up + 1 * Math.abs(shake)),
      lunge: 6 * down * (1 - blow) - 1 * plant * (1 - down),
      tilt: -0.04 * up + 0.14 * down * (1 - 0.7 * blow) + 0.03 * shake,
      squash: 0.1 * bump(p, 0.06, 0.18) - 0.09 * charge * up + 0.03 * Math.sin(e * 45) * charge * up + 0.12 * bump(p, 0.42, 0.56),
      trail: down > 0 && down < 1,
      rig: (r) => {
        r.squat = q(2 * bump(p, 0.06, 0.18) + 2.4 * bump(p, 0.42, 0.58));
        danceLegs(r, [up, [1.2, -1.6 * charge, 6], [-1.2, -1.6 * charge, -6]], [down * (1 - blow), [4.2, 0, 10], [-3.8, 0, -14]], [blow, [1.4, 0, 2], [-1.4, 0, -4]]);
        if (charge > 0.6 && up > 0.6) r.air = true;
        // (Her hair stands on end with the charge, frizzing, and settles after.)
        r.hairLift = charge > 0.1 && down < 0.6 ? -1 : after > 0.3 ? -1 : 0;
        r.hairWave = (charge > 0.1 && down < 0.6) || after > 0.2 ? 1 : 0;
        r.cape = Math.round(up * (2 + 3 * charge) * Math.sin(e * 40) - 6 * down * (1 - blow) + 2 * after);
        // (The free hand clenched by her chest through the charge, thrown back on the downbeat.)
        r.backArm = [q(2 * up - 5 * down * (1 - blow) + 2 * blow), q(-2 * up - 3 * down * (1 - blow))];
      },
    };
  },
  // Roll (finisher, the orb bowled at 0.56): she cups the staff head to the floor to gather the orb
  // with her tongue out, then a big bowler's backswing, the staff swung back and up behind her, up
  // on her toes; she strides into a deep lunge, her back knee almost on the floor, and bowls it low
  // along the ground; follows through, the staff sweeping on up ahead of her, balanced on her front
  // foot with her back leg kicked up behind, wobbling; then hops round square with a fist pump and a
  // huge grin and swings the staff onto her shoulder.
  mgroll(p) {
    const cup = soft(seg(p, 0, 0.14));
    const back = soft(seg(p, 0.14, 0.42));
    const bowl = cutE(seg(p, 0.44, 0.56));
    const follow = soft(seg(p, 0.56, 0.72)) * (1 - soft(seg(p, 0.8, 0.9)));
    const pump = bump(p, 0.8, 1);
    const s = soft(seg(p, 0.86, 1));
    const deep = bump(p, 0.48, 0.74);
    const wob = Math.sin(seg(p, 0.6, 0.82) * Math.PI * 3) * follow;
    return {
      face: p < 0.14 ? { lid: 0.3, mouth: 'tongue', brows: [[0, 0.4], [0, 0.4]] }
        : p < 0.44 ? { lid: 0.2, mouth: 'grit', brows: [[-0.3, 0.9], [-0.3, 0.9]] }
          : p < 0.6 ? { closed: [true, true], mouth: 'yell', brows: [[-0.3, 0.9], [-0.3, 0.9]] }
            : p < 0.8 ? { lid: 0, mouth: 'o', brows: [[0.4, 0.6], [0.4, 0.6]] }
              : undefined,
      // (No backswing now, 2026-12-05, the player: "the staff still moves a lot": it was swung right
      // round behind her up to 318 and bowled from there; any backswing down lays it on the floor.)
      weapon: keyed(p, [[0, -46], [0.14, 118], [0.42, 98, soft], [0.56, 146, cutE], [0.64, 146, ease], [0.76, 92, soft], [0.86, 70], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.14, 54], [0.42, 60, soft], [0.56, 62, cutE], [0.64, 70, ease], [0.76, 140, soft], [0.86, 120], [1, 30]]),
      lift: q(2.5 * back * (1 - bowl) + 3 * pump + 0.8 * Math.abs(wob)),
      lunge: -1 * cup * (1 - back) - 2 * back * (1 - bowl) + 9 * bowl * (1 - 0.4 * follow) * (1 - s) + 1.5 * wob,
      tilt: 0.12 * cup * (1 - back) - 0.12 * back * (1 - bowl) + 0.24 * deep - 0.04 * pump + 0.05 * wob,
      squash: 0.08 * cup * (1 - back) - 0.04 * back * (1 - bowl) + 0.12 * bump(p, 0.52, 0.66) - 0.06 * pump + 0.06 * bump(p, 0.9, 1),
      trail: bowl > 0 && bowl < 1,
      rig: (r) => {
        r.squat = q(2.4 * cup * (1 - back) + 4 * deep + 1.4 * bump(p, 0.9, 1));
        danceLegs(r, [cup * (1 - back), [2.4, 0, 8], [-2.4, 0, -10]], [back * (1 - bowl), [1.4, -2.2, 8], [-2, -2, -14]], [deep, [6.6, 0, 24], [-7, 0, -38]], [follow, [3.4, 0, 10], [-3.2, -6, -50]], [pump * (1 - s), [1.6, -2.4, 10], [-1.6, -2.2, -10]]);
        if (pump > 0.5) r.air = true;
        // (The free hand cupping the orb, flung out for balance in the follow-through, then a fist up.)
        r.backArm = [q(3 * cup * (1 - back) - 4 * back * (1 - bowl) - 6 * follow + 2 * pump), q(1 * cup * (1 - back) - 2 * follow - 7 * pump)];
        r.hairLift = back > 0.5 && bowl < 0.3 ? -1 : bowl > 0.3 && follow < 0.6 ? 1 : pump > 0.3 ? -1 : 0;
        r.hairWave = bowl > 0.2 || pump > 0.2 ? 1 : 0;
        r.cape = Math.round(3 * back * (1 - bowl) - 7 * bowl * (1 - follow) + 3 * Math.sin(p * 20) * follow + 4 * pump);
        if (pump > 0.3 && s < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'grin';
        }
      },
    };
  },
  // ---- Her command moves (world/melee.js, the Mage's up, air and run, 2026-12-05) ----
  // Flame Geyser (up + Z; the spot glows at 0.44, the pillar erupts about 0.18 later): a little
  // hop in, the staff gathered upright in both hands; up onto her toes lifting it high; THUMP, its
  // foot slammed down on the floor in a deep squat; she holds it planted, trembling with the rumble,
  // gritting her teeth and peeking at the spot; then yanks it up and thrusts it high overhead,
  // springing up off the floor with the eruption, hair flying up; and lands, a happy wiggle, staff
  // back on her shoulder.
  mggeyser(p) {
    const gather = soft(seg(p, 0, 0.14));
    const raise = soft(seg(p, 0.14, 0.36));
    const thump = cutE(seg(p, 0.36, 0.44));
    const hold = seg(p, 0.44, 0.58) > 0 && p < 0.6 ? 1 : 0;
    const yank = cutE(seg(p, 0.58, 0.66));
    const hop = bump(p, 0.6, 0.86);
    const s = soft(seg(p, 0.84, 1));
    const up = raise * (1 - thump);
    const shake = hold * Math.sin(p * 260) * (0.6 + 1.4 * seg(p, 0.44, 0.58));
    return {
      face: p < 0.14 ? { lid: 0.3, mouth: 'pout', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
        : p < 0.36 ? { lid: 0.1, mouth: 'grin', brows: [[-0.2, 0.8], [-0.2, 0.8]] }
          : p < 0.58 ? { closed: [true, false], mouth: 'grit', brows: [[-0.3, 0.9], [0.2, 0.6]] }
            : p < 0.84 ? { lid: 0, mouth: 'yell', brows: [[0.4, 0.8], [0.4, 0.8]] }
              : undefined,
      weapon: keyed(p, [[0, -46], [0.14, -8], [0.36, -4, soft], [0.44, 4, cutE], [0.48, 10, ease], [0.53, 4, soft], [0.58, 4], [0.66, 30, cutE], [0.74, 22, ease], [0.86, 26, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.14, 84], [0.36, 150, soft], [0.44, 66, cutE], [0.58, 70], [0.66, 172, cutE], [0.74, 164, ease], [0.86, 160, soft], [1, 30]]),
      lift: q(6 * up + 15 * hop + 0.6 * Math.abs(shake)),
      lunge: -1.5 * gather * (1 - raise) + 3 * thump * (1 - yank) + 1.5 * yank * (1 - s) + 0.5 * shake,
      tilt: 0.06 * gather * (1 - raise) - 0.08 * up + 0.12 * thump * (1 - yank) - 0.1 * yank * (1 - s) + 0.02 * shake,
      squash: 0.12 * bump(p, 0.04, 0.16) - 0.1 * up + 0.18 * bump(p, 0.42, 0.56) - 0.12 * hop + 0.12 * bump(p, 0.86, 0.98),
      trail: (thump > 0 && thump < 1) || (yank > 0 && yank < 1),
      rig: (r) => {
        r.squat = q(2.4 * gather * (1 - raise) + 3.4 * thump * (1 - yank) + 2.4 * bump(p, 0.86, 1));
        danceLegs(r, [gather * (1 - raise), [1.6, 0, 6], [-1.8, 0, -6]], [up, [1.2, -2.4, 8], [-1.2, -2.2, -8]], [thump * (1 - yank), [3.2, 0, 6], [-3.2, 0, -8]], [hop, [1.6, -3, 14], [-2.4, -4.6, -40]]);
        if (hop > 0.4) r.air = true;
        // (The free hand cupped on the staff through the thump, flung up and out with the eruption.)
        r.backArm = [q(1 * up - 2 * thump * (1 - yank) - 5 * yank * (1 - s)), q(-2 * up - 1 * thump * (1 - yank) - 6 * hop)];
        r.hairLift = up > 0.5 ? -1 : yank > 0.3 && s < 0.6 ? -1 : 0;
        r.hairWave = yank > 0.2 && s < 0.7 ? 1 : hold ? 1 : 0;
        r.cape = Math.round(3 * up - 2 * thump * (1 - yank) + 6 * hop + 1.5 * shake);
        if (p >= 0.74 && p < 0.84) {
          r.eyes = 'happy';
          r.mouth = 'grin';
        } else if (s > 0.3 && s < 0.9) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Air fire dart (in the air, flung at 0.46): she tucks her knees up and swings the staff back up
  // behind her head, arching back, tongue out, one eye shut to aim; whips it over and down at them,
  // jack-knifing forward with her legs kicked out behind; the staff overshoots and wobbles; then she
  // floats, robes billowing, the staff swung back up onto her shoulder.
  mgairfire(p) {
    const coil = soft(seg(p, 0, 0.36));
    const whip = cutE(seg(p, 0.38, 0.46));
    const over = bump(p, 0.46, 0.64);
    const wob = Math.sin(seg(p, 0.5, 0.8) * Math.PI * 3) * (1 - seg(p, 0.5, 0.8));
    const s = soft(seg(p, 0.7, 1));
    const back = coil * (1 - whip);
    return {
      face: p < 0.38 ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
        : p < 0.6 ? { lid: 0.1, mouth: 'yell', brows: [[-0.2, 0.8], [-0.2, 0.8]] }
          : { lid: 0.35, mouth: 'cat', brows: [[0.1, 0.3], [0.1, 0.3]] },
      weapon: keyed(p, [[0, -46], [0.2, -62], [0.36, -70, soft], [0.46, 62, cutE], [0.56, 70, ease], [0.68, 56, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.2, 140], [0.36, 160, soft], [0.46, 104, cutE], [0.56, 96, ease], [0.68, 104, soft], [1, 30]]),
      lift: q(3 * back + 4 * over),
      lunge: -2 * back + 5 * whip * (1 - s) + 1 * wob,
      tilt: -0.2 * back + 0.3 * whip * (1 - 0.8 * s) + 0.06 * wob,
      squash: 0.1 * back - 0.1 * over + 0.06 * bump(p, 0.72, 0.9),
      trail: whip > 0 && whip < 1,
      rig: (r) => {
        tuck(r);
        danceLegs(r, [1, [2.6, -5, 10], [-1.6, -2.6, -10]], [back, [2.8, -6, 24], [-1.2, -4.4, -6]], [whip * (1 - s), [2.4, -2, 4], [-3.4, -3.6, -46]], [s, [1.4, -2, 6], [-1.4, -1.6, -8]]);
        r.air = true;
        r.backArm = [q(3 * back - 5 * whip * (1 - s) + 1 * s), q(-2 * back - 3 * whip * (1 - s) - 2 * s)];
        r.hairLift = back > 0.5 ? 1 : -1;
        r.hairWave = 1;
        r.cape = Math.round(3 * back - 6 * whip * (1 - s) + 4 * s + 2 * Math.sin(p * 16));
      },
    };
  },
  // Air ice burst (in the air, the crystals burst out at 0.44): she curls up into a little ball
  // round the staff, hugging it in both hands, eyes squeezed shut, tipping forward; then bursts open
  // like a star, legs and free arm flung wide, the staff flung out ahead and down, the crystals
  // fanning off its head; holds the star with a wink, wobbling, and gathers back in.
  mgairice(p) {
    const curl = soft(seg(p, 0, 0.32));
    const burst = cutE(seg(p, 0.34, 0.44));
    const star = soft(seg(p, 0.4, 0.5)) * (1 - soft(seg(p, 0.72, 0.9)));
    const wob = Math.sin(seg(p, 0.46, 0.76) * Math.PI * 4) * star;
    const s = soft(seg(p, 0.76, 1));
    const ball = curl * (1 - burst);
    return {
      face: p < 0.34 ? { closed: [true, true], mouth: 'pout', brows: [[0.1, 0.5], [0.1, 0.5]] }
        : p < 0.5 ? { lid: 0, mouth: 'open', brows: [[0.4, 0.8], [0.4, 0.8]] }
          : undefined,
      weapon: keyed(p, [[0, -46], [0.32, -12, soft], [0.44, 58, cutE], [0.54, 66, ease], [0.7, 58, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.32, 58, soft], [0.44, 120, cutE], [0.54, 114, ease], [0.7, 116, soft], [1, 30]]),
      lift: q(3 * ball + 3.5 * star),
      lunge: 1 * ball + 3 * burst * (1 - s) + 0.8 * wob,
      tilt: 0.2 * ball + 0.06 * burst * (1 - star) - 0.04 * star + 0.04 * wob,
      squash: 0.2 * ball - 0.15 * bump(p, 0.38, 0.56) + 0.04 * wob,
      trail: burst > 0 && burst < 1,
      rig: (r) => {
        r.air = true;
        danceLegs(r, [1, [2.6, -5, 10], [-1.6, -2.6, -10]], [ball, [3, -7, 40], [0.4, -6, 30]], [star, [3.8, -0.6, 22], [-4.4, -2, -40]], [s, [1.6, -2.4, 8], [-1.4, -1.8, -8]]);
        r.backArm = [q(2 * ball - 7 * star - 1 * s), q(-1 * ball - 6 * star + 2 * wob)];
        r.hairLift = star > 0.3 ? -1 : 1;
        r.hairWave = burst > 0.1 && s < 0.7 ? 1 : 0;
        r.cape = Math.round(-2 * ball + 6 * star + 2 * wob);
        if (p >= 0.5 && p < 0.76) {
          r.eyes = 'wink';
          r.mouth = 'grin';
        }
      },
    };
  },
  // Air bolt (the finisher in the air, hammered down at 0.5): she bobs up and swings the staff up
  // overhead in both hands, arching back; the charge runs up her, hair standing on end and frizzing,
  // trembling harder, eyes wide, mouth wobbly; then hammers it down to point at them, jack-knifing
  // forward with her legs kicked back, the bolt cracking down off its head; aftershocks shiver
  // through her; and she twirls it back up onto her shoulder with a pleased grin, legs pedalling.
  mgairbolt(p, dur = 0.58) {
    const e = p * dur;
    const up = soft(seg(p, 0, 0.14));
    const charge = seg(p, 0.14, 0.42);
    const ham = cutE(seg(p, 0.42, 0.5));
    const after = bump(p, 0.5, 0.74);
    const s = soft(seg(p, 0.74, 1));
    const held = up * (1 - ham);
    const shake = held * Math.sin(e * 90) * (0.4 + charge * 2) + after * Math.sin(e * 70) * 1.2;
    return {
      face: p < 0.14 ? { lid: 0.2, mouth: 'pout', brows: [[-0.2, 0.5], [-0.2, 0.5]] }
        : p < 0.42 ? { lid: 0, cross: 0.15, mouth: 'wavy', brows: [[0.6, 0.9], [0.6, 0.9]] }
          : p < 0.56 ? { closed: [true, true], mouth: 'yell', brows: [[-0.3, 0.9], [-0.3, 0.9]] }
            : p < 0.74 ? { lid: 0.1, mouth: 'o', brows: [[0.4, 0.6], [0.4, 0.6]] }
              : undefined,
      weapon: keyed(p, [[0, -46], [0.14, -30], [0.42, -40, soft], [0.5, 64, cutE], [0.6, 70, ease], [0.74, 60, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.14, 164], [0.42, 170, soft], [0.5, 100, cutE], [0.6, 94, ease], [0.74, 100, soft], [1, 30]]),
      lift: q(5 * held + 2.5 * charge * held + 0.8 * Math.abs(shake)),
      lunge: -1.5 * held + 5 * ham * (1 - s),
      tilt: -0.18 * held + 0.32 * ham * (1 - 0.8 * s) + 0.02 * shake,
      squash: -0.1 * held * charge + 0.04 * Math.sin(e * 45) * charge * held + 0.15 * bump(p, 0.48, 0.62),
      trail: ham > 0 && ham < 1,
      rig: (r) => {
        r.air = true;
        const ped = Math.sin(seg(p, 0.74, 1) * Math.PI * 4) * s * (1 - s) * 4;
        danceLegs(r, [1, [2.6, -5, 10], [-1.6, -2.6, -10]], [held, [1.4, -1 - 1.6 * charge, 6], [-1.6, -1.4 - 1.6 * charge, -8]], [ham * (1 - s), [2.4, -1.6, 2], [-3.6, -4, -52]], [s, [1.6 + 0.6 * ped, -2.4, 8 + 8 * ped], [-1.4 - 0.6 * ped, -1.8, -8 + 8 * ped]]);
        r.hairLift = charge > 0.05 && ham < 0.6 ? -1 : after > 0.3 ? -1 : 0;
        r.hairWave = (charge > 0.05 && ham < 0.6) || after > 0.2 ? 1 : 0;
        r.cape = Math.round(held * (2 + 3 * charge) * Math.sin(e * 40) - 6 * ham * (1 - s) + 2 * after + 3 * s);
        r.backArm = [q(2 * held - 5 * ham * (1 - s) + 1 * s), q(-3 * held - 3 * ham * (1 - s))];
        if (s > 0.3 && s < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'grin';
        }
      },
    };
  },
  // Ice Skid Shot (out of a run, slung at 0.5): she drops onto one foot on the ice she freezes
  // under her and skids on low like a surfer, free arm out for balance, wobbling, the staff trailing
  // up behind her and drawn further back as she goes, tongue out; slings it over and forward like a
  // pitcher, the shard flying off its head, up on her front foot with her back leg kicked up behind;
  // (the staff kept well up both ways: crouched this low, near level it lay along the floor)
  // wobbles on with the last of the slide, then hops off square with a grin, staff back on her
  // shoulder.
  mgskid(p) {
    const drop = soft(seg(p, 0, 0.12));
    const glide = seg(p, 0.12, 0.4);
    const sling = cutE(seg(p, 0.4, 0.5));
    const follow = soft(seg(p, 0.5, 0.6)) * (1 - soft(seg(p, 0.74, 0.86)));
    const hop = bump(p, 0.76, 0.96);
    const s = soft(seg(p, 0.84, 1));
    const low = drop * (1 - sling);
    const wob = 1.4 * Math.sin(p * 30) * low * (1 - glide * 0.4) + 1.3 * Math.sin(seg(p, 0.5, 0.78) * Math.PI * 3) * follow;
    return {
      face: p < 0.4 ? { closed: [false, true], mouth: 'tongue', brows: [[0.1, 0.4], [-0.2, 0.6]] }
        : p < 0.56 ? { lid: 0.1, mouth: 'yell', brows: [[-0.2, 0.8], [-0.2, 0.8]] }
          : p < 0.76 ? { lid: 0, mouth: 'o', brows: [[0.4, 0.6], [0.4, 0.6]] }
            : undefined,
      weapon: keyed(p, [[0, -46], [0.12, -30], [0.4, -40, soft], [0.5, 56, cutE], [0.6, 64, ease], [0.74, 54, soft], [1, -46]]),
      arm: keyed(p, [[0, 30], [0.12, 60], [0.4, 140, soft], [0.5, 100, cutE], [0.6, 94, ease], [0.74, 102, soft], [1, 30]]),
      lift: q(8 * hop + 0.8 * Math.abs(wob)),
      lunge: -2.5 * low + 7 * sling * (1 - 0.5 * s) + 1.2 * wob,
      tilt: -0.1 * low - 0.04 * glide * low + 0.22 * sling * (1 - 0.8 * s) + 0.05 * wob,
      squash: 0.15 * bump(p, 0, 0.16) + 0.07 * low - 0.1 * hop + 0.12 * bump(p, 0.9, 1),
      trail: sling > 0 && sling < 1,
      rig: (r) => {
        r.squat = q(4.2 * low + 2 * bump(p, 0.9, 1));
        danceLegs(r, [low, [4, 0, 12], [-4, -1.4, -20]], [sling * (1 - follow) * (1 - s), [4.4, 0, 12], [-3.6, -1, -14]], [follow, [3.4, 0, 10], [-3.2, -6, -50]], [hop, [1.6, -2.6, 12], [-2, -2.4, -14]]);
        if (hop > 0.5) r.air = true;
        // (The free hand held out in front for balance on the ice, flung back by the sling.)
        r.backArm = [q(5 * low - 6 * sling * (1 - s) + 1.5 * wob), q(-3 * low - 2 * follow - 4 * hop)];
        r.hairLift = low > 0.4 ? 1 : sling > 0.3 && follow < 0.6 ? -1 : 0;
        r.hairWave = 1;
        r.cape = Math.round(-5 * low - 6 * sling * (1 - follow) + 2 * wob + 4 * hop);
        if (hop > 0.3 && s < 0.95) {
          r.eyes = 'happy';
          r.mouth = 'grin';
        }
      },
    };
  },
  // Reel Cut (Special with Down, 2026-12-04, from scratch): she drops into a deep low lunge, the
  // front knee bent and the back leg long, and reaches the blade out along the floor in one hand,
  // the point down past their ankles; the hit hooks it and she reels it back toward her, leaning
  // back on her heels with the free arm flung back for balance (a fisher landing a big one), then
  // hops up out of the lunge with a pleased little face and lifts it onto her shoulder.
  wrhook(p) {
    const h = HOOK;
    const from = h - 0.09;
    const k = (t) => lerp(soft(t), cutE(t), 0.6);
    const drop = soft(seg(p, 0, from));
    const c = k(seg(p, from, h));
    const reel = soft(seg(p, h + 0.02, 0.44));
    const low = Math.max(drop, c) * (1 - soft(seg(p, 0.48, 0.66)));
    const up = bump(p, 0.5, 0.7);
    const s = soft(seg(p, 0.62, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [from, 40], [h, 72, k], [h + 0.04, 80, ease], [0.44, 112], [0.56, 70], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 66], [h, 84, k], [h + 0.04, 82, ease], [0.44, 52], [0.56, 70], [1, WR_A]]),
      lunge: 8 * c * (1 - reel) + 3 * reel * (1 - s) - 2 * drop * (1 - c),
      tilt: 0.1 * c * (1 - reel) - 0.08 * reel * (1 - s) + 0.02 * up,
      lift: 1.2 * up,
      squash: 0.08 * drop * (1 - c) - 0.05 * up,
      trail: c > 0 && p < h + 0.03 || (reel > 0.05 && reel < 0.9), firm: true,
      rig: (r) => {
        danceLegs(r, [low, [6.2, 0, 22], [-6.4, 0, -30]], [up * (1 - low), [2, -2, 10], [-1.8, -1.6, -12]]);
        r.squat = q(3.2 * low);
        if (up > 0.3) r.air = true;
        r.backArm = [q(-2 * drop - 4 * c * (1 - reel) - 8 * reel * (1 - s)), q(-3 * reel * (1 - s) + 2 * c * (1 - reel))];
        r.hairLift = c > 0.3 && reel < 0.3 ? 1 : reel > 0.3 && reel < 0.9 ? -1 : 0;
        r.cape = Math.round(-5 * c * (1 - reel) + 6 * reel * (1 - s));
        if (drop > 0.5 && c < 0.3) r.mouth = 'grit';
        else if (c > 0.3 && reel < 0.5) strikeFace(r);
        else if (reel > 0.5 && s < 0.6) {
          r.eyes = 'happy';
          r.mouth = 'cat';
        }
      },
    };
  },
  // Reel Cut in the air (2026-12-04): she hangs, hauls the blade up over her head point back in
  // both hands, knees tucked, and chops it straight down in front of her, legs kicking out under
  // it; holds the blade pointing at the floor a beat, then eases it back up.
  wrhookair(p) {
    const h = HOOK_AIR;
    const from = h - 0.09;
    const haul = soft(seg(p, 0.01, from)) * (1 - cutE(seg(p, from, h)));
    const c = cutE(seg(p, from, h));
    const hold = c * (1 - soft(seg(p, 0.5, 0.7)));
    const s = soft(seg(p, 0.62, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [from, -120, ease], [h, 88, cutE], [0.5, 92], [0.7, 30], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 172, ease], [h, 96, cutE], [0.5, 92], [0.7, 80], [1, WR_A]]),
      tilt: -0.1 * haul + 0.14 * hold, air: 1,
      squash: -0.06 * haul + 0.08 * bump(p, h - 0.02, h + 0.14),
      trail: c > 0 && p < h + 0.04, firm: true,
      rig: (r) => {
        r.air = true;
        if (haul > 0.4) tuck(r);
        else danceLegs(r, [hold, [3, 1, 18], [-2.4, 0, -24]], [s, [1.8, -2, 10], [-1.6, -1.6, -14]]);
        r.backArm = [q(2 * haul - 4 * hold), q(-5 * haul - 2 * hold)];
        r.hairLift = haul > 0.4 ? 1 : hold > 0.4 ? -1 : 0;
        r.cape = Math.round(4 * haul - 6 * hold);
        if (haul > 0.5) r.mouth = 'grit';
        else if (hold > 0.3) strikeFace(r);
      },
    };
  },
  // Guard Breaker: both hands on the hilt, she hauls the blade right up over her head, point back,
  // leaning back on her heels, and holds it there a long beat (her coil, WIND_HOLD) for everyone to
  // see; then brings it straight down in front of her with her whole weight, stopping it level-low
  // at their middle, held, and lifts it back onto her shoulder.
  wrbreaker(p) {
    const h = BRK;
    const from = h - 0.08;
    const haul = soft(seg(p, 0, 0.2));
    const c = cutE(seg(p, from, h));
    const up = haul * (1 - c);
    const hold = c * (1 - soft(seg(p, 0.66, 0.84)));
    const shiver = up > 0.9 && p < from ? Math.sin(p * 90) * 0.5 : 0;
    return {
      weapon: keyed(p, [[0, WR_W], [0.2, -24], [from, -30], [h, 112, cutE], [h + 0.06, 118, ease], [0.66, 114], [1, WR_W]]) + 2 * shiver,
      arm: keyed(p, [[0, WR_A], [0.2, 168], [from, 172], [h, 80, cutE], [0.66, 76], [1, WR_A]]),
      lunge: -2 * up + 7 * hold, tilt: -0.1 * up + 0.16 * hold,
      trail: c > 0 && p < h + 0.05, firm: true,
      rig: (r) => {
        r.squat = q(0.6 * up + 3.2 * hold);
        danceLegs(r, [up, [2.6, 0, 4], [-3.8, 0, -10]], [hold, [6, 0, 16], [-5, 0, -22]]);
        r.backArm = [q(-2 * up - 2 * hold), q(-6 * up + 2 * hold)];
        r.hairLift = hold > 0.4 ? 1 : up > 0.5 ? -1 : 0;
        r.cape = Math.round(3 * up - 7 * hold);
        if (up > 0.5) r.mouth = 'grit';
        else if (hold > 0.3) strikeFace(r);
      },
    };
  },
  // Comet Dive: up in the air she whips the blade back over her head and tips forward over it, then
  // shoots down on a slant (the world drives her, world/melee.js `comet`), the blade cut down out in
  // front, point first, her legs pressed together streaming out behind, hair and cape blown back.
  wrcomet(p) {
    const h = COMET[0];
    const from = h - 0.08;
    const cock = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const dive = soft(seg(p, from, h + 0.08));
    const out = soft(seg(p, 0.7, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [from, -40], [h, 88, cutE], [h + 0.08, 92, ease], [0.7, 90], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 160], [h, 104, cutE], [0.7, 102], [1, WR_A]]),
      tilt: -0.08 * cock * (1 - dive) + 0.3 * dive * (1 - out), air: 1,
      trail: c > 0 && p < h + 0.06, firm: true,
      rig: (r) => {
        r.air = true;
        if (dive < 0.5) tuck(r);
        else danceLegs(r, [1, [1, -2, -24], [-2.4, -3, -44]]);
        r.backArm = [q(-2 * cock - 5 * dive), q(-3 * cock - 2 * dive)];
        r.hairLift = dive > 0.5 ? -1 : 0;
        r.cape = Math.round(-3 * cock + 7 * dive);
        r.mouth = dive > 0.3 ? 'grit' : 'o';
      },
    };
  },
  // ---- The up string (2026-12-03): keep it up over her head, like a ball ----
  // Halo cut: she drops the point low ahead of her, then sweeps it up through them and on over the
  // top of her head to behind her in one big circle, rising onto her toes and leaning back to watch
  // it go; the blade drifts on a little behind her, then she brings it round onto her shoulder.
  wrhalo(p) {
    const h = HALO;
    const from = h - 0.08;
    const wind = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const s = soft(seg(p, 0.46, 1));
    const up = c * (1 - s);
    const low = wind * (1 - c);
    return {
      // (The fluid pass, 2026-12-05: the halo carried on past the back of her head and
      // back, and the body rocked into place at home.)
      weapon: keyed(p, [[0, WR_W], [from, 112], [h, 0, cutE], [h + 0.1, -92, ease], [0.4, -118], [0.46, -112], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 28], [h, 150, cutE], [h + 0.1, 166], [0.4, 170], [0.46, 150], [1, WR_A]]),
      lift: 3 * up * (1 - soft(seg(p, 0.3, 0.6))), lunge: 1 * bump(p, 0, 0.12) - 2 * low + 4 * up - 1.2 * rebound(p, 0.76, 1),
      tilt: 0.03 * bump(p, 0, 0.12) + 0.1 * low - 0.14 * up + 0.04 * bump(p, 0.6, 0.95) + 0.03 * rebound(p, 0.76, 1),
      trail: c > 0 && p < 0.34,
      rig: (r) => {
        r.squat = q(2.6 * low + 1.4 * bump(p, 0.36, 0.7));
        danceLegs(r, [low, [3.6, 0, 8], [-4.4, 0, -14]], [up, [2.6, -1.6, 10], [-3, 0, -8]]);
        // (The free hand up shading her eyes as she looks up after them, then down to her side.)
        const look = bump(p, 0.36, 0.78);
        r.backArm = [q(-4 * low - 3 * up + 3 * look), q(2 * low - 8 * up - 3 * look)];
        r.hairLift = up > 0.3 && p < 0.4 ? -1 : bump(p, 0.36, 0.7) > 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * up + 3 * bump(p, 0.36, 0.8) + 3 * rebound(p, 0.76, 1));
        if (low > 0.5) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (up > 0.3 && p < 0.36) r.mouth = 'yell';
        else if (look > 0.4) r.mouth = 'o';
        else if (p > 0.7 && p < 0.94) r.mouth = 'grin';
      },
    };
  },
  // Twin up-stabs: she pulls the blade down to her hip pointing up, then rams it straight up over
  // her head twice, springing up off her toes with each, the free fist pumping down against it;
  // then she lets it tip back onto her shoulder.
  wrpogo(p) {
    const [h1, h2] = POGO;
    const jab = (t) => lerp(soft(t), ease(t), 0.6);
    const s = soft(seg(p, 0.48, 1));
    const cock = soft(seg(p, 0, h1 - 0.05)) * (1 - s);
    const s1 = jab(seg(p, h1 - 0.05, h1)) * (1 - soft(seg(p, h1 + 0.02, h2 - 0.07)));
    const s2 = jab(seg(p, h2 - 0.06, h2));
    const st = s1 + s2 * (1 - s);
    return {
      // (The fluid pass, 2026-12-05: each stab pokes a touch past straight up and springs
      // back; coming home the blade swings past her shoulder and settles.)
      weapon: keyed(p, [[0, WR_W], [0.05, WR_W + 8, ease], [h1 - 0.05, 18], [h1, 4, jab], [h1 + 0.03, -2], [h2 - 0.07, 14], [h2, 2, jab], [h2 + 0.04, -4], [0.48, 6], [0.82, WR_W - 12], [0.93, WR_W + 4], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.05, WR_A - 6, ease], [h1 - 0.05, 14], [h1, 60, jab], [h1 + 0.03, 64], [h2 - 0.07, 22], [h2, 62, jab], [h2 + 0.04, 66], [0.48, 56], [0.82, WR_A + 9], [0.93, WR_A - 3], [1, WR_A]]),
      lift: 3.4 * s1 + 4.4 * s2 * (1 - s), lunge: 1.5 * st - 1.2 * rebound(p, 0.76, 1), tilt: 0.06 * cock * (1 - st) - 0.1 * st + 0.03 * rebound(p, 0.76, 1),
      trail: (p > h1 - 0.05 && p < h1 + 0.04) || (p > h2 - 0.06 && p < h2 + 0.05),
      rig: (r) => {
        r.squat = q(2.4 * cock * (1 - st) + 1.6 * bump(p, h1 + 0.02, h2 - 0.04) + 1.2 * bump(p, 0.4, 0.75));
        if (st > 0.6) danceLegs(r, [1, [2, -1.6, 12], [-2.4, -1, -10]]);
        else danceLegs(r, [cock * (1 - s), [3, 0, 6], [-3.4, 0, -10]]);
        // (The free fist pumps down against each stab up, like ringing a bell.)
        const pump = bump(p, h1 - 0.05, h1 + 0.06) + bump(p, h2 - 0.06, h2 + 0.07);
        r.backArm = [q(-2 * cock + 2 * st), q(1 * cock + 4 * st + 2 * pump)];
        r.hairLift = st > 0.5 ? -1 : bump(p, h1 + 0.03, h2 - 0.06) > 0.5 || bump(p, 0.4, 0.75) > 0.5 ? 1 : 0;
        r.cape = Math.round(-4 * st + 2 * bump(p, 0.4, 0.8) + 3 * rebound(p, 0.76, 1));
        if (cock > 0.5 && st < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (s1 > 0.3 && p < h2 - 0.07) r.mouth = 'open';
        else if (st > 0.3) r.mouth = 'yell';
        else if (s > 0.2 && s < 0.85) {
          r.mouth = 'cat';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Hop cut: she swings the blade down behind her, then hops up off both feet whipping it up from
  // behind, over the top of her head and forward through them, landing with it out ahead; then she
  // lifts it back over onto her shoulder.
  wrhopcut(p) {
    const h = HOP;
    const from = h - 0.08;
    const wind = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const hop = Math.sin(Math.PI * seg(p, from - 0.04, 0.46));
    const land = bump(p, 0.42, 0.66);
    const s = soft(seg(p, 0.5, 1));
    const low = wind * (1 - c);
    return {
      // (The fluid pass, 2026-12-05: a little forward dip of the blade before it's slung
      // back, the cut carried past low ahead and back, and a settle at home.)
      weapon: keyed(p, [[0, WR_W], [0.05, WR_W + 10, ease], [from, -140], [h, 30, cutE], [h + 0.1, 98, ease], [h + 0.16, 108], [0.5, 104], [0.86, WR_W - 10], [0.95, WR_W + 3], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.05, WR_A - 6, ease], [from, 18], [h, 120, cutE], [h + 0.1, 60], [h + 0.16, 50], [0.5, 52], [0.86, WR_A + 8], [0.95, WR_A - 2], [1, WR_A]]) + 50 * bump(p, 0.54, 1),
      lift: 7 * hop, lunge: 1 * bump(p, 0, 0.1) - 2 * low + 6 * c * (1 - s), tilt: 0.03 * bump(p, 0, 0.1) - 0.06 * low - 0.06 * hop * (1 - c) + 0.12 * c * (1 - s) - 0.04 * bump(p, 0.6, 0.95),
      trail: c > 0 && p < 0.4,
      rig: (r) => {
        r.squat = q(2.4 * low * (1 - hop) + 2.6 * land);
        if (hop > 0.45) tuck(r);
        else danceLegs(r, [low, [3, 0, 6], [-4, 0, -12]], [land, [4, 0, 10], [-4.4, 0, -14]]);
        // (Arms out for balance in the hop, then the free hand comes in to her hip, chuffed.)
        const hip = bump(p, 0.58, 0.98);
        r.backArm = [q(3 * low - 4 * c * (1 - s) - 3 * hop + 3 * hip), q(-2 * low - 4 * hop + 2 * hip)];
        r.hairLift = hop > 0.4 ? (c > 0.5 ? 1 : -1) : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-6 * hop + 3 * land + 2 * hip);
        if (low > 0.5) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (c > 0.3 && s < 0.3) r.mouth = 'yell';
        else if (hip > 0.4) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Ascend (the up string's ender): she sinks deep with the point lowered ahead, then springs up
  // ripping the blade up through them, stretched tall with her free fist punched at the sky (the
  // world carries her up after it, world/melee.js `hop`); at the top she lets it swing on back over
  // her head and down behind her, then brings it up onto her shoulder, legs tucked, ready for the
  // air string.
  wrascend(p) {
    const h = ASCEND;
    const from = h - 0.08;
    const crouch = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const tall = c * (1 - soft(seg(p, 0.3, 0.46)));
    const twirl = soft(seg(p, 0.3, 0.8));
    const tk = soft(seg(p, 0.36, 0.5)) * (1 - soft(seg(p, 0.86, 1)));
    const low = crouch * (1 - c);
    return {
      // (The fluid pass, 2026-12-05: a rise onto her toes before she drops into the
      // crouch, and the twirl swung on past the shoulder and settled at the end.)
      weapon: keyed(p, [[0, WR_W], [0.05, WR_W - 8, ease], [from, 124], [h, 6, cutE], [h + 0.1, -10, ease], [0.3, -14], [0.56, -112], [0.8, -50], [0.9, WR_W - 10], [0.96, WR_W + 3], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.05, WR_A + 6, ease], [from, 30], [h, 160, cutE], [h + 0.1, 168], [0.3, 166], [0.5, 60], [0.9, WR_A + 8], [0.96, WR_A - 2], [1, WR_A]]),
      lift: 5 * tall + 2 * tk + 1.2 * bump(p, 0, 0.1), lunge: -3 * low + 5 * tall,
      tilt: 0.14 * low - 0.14 * tall + 0.08 * tk * Math.sin(seg(p, 0.5, 1) * Math.PI * 2),
      trail: (c > 0 && p < 0.3) || (twirl > 0.05 && twirl < 0.95),
      rig: (r) => {
        r.squat = q(4.4 * low);
        if (tk > 0.4) tuck(r);
        else danceLegs(r, [low, [4.4, 0, 12], [-5.4, 0, -18]], [tall, [3, -5, 54], [-1, 1, -8]]);
        r.backArm = [q(-4 * low + 3 * tall - 3 * tk), q(2 * low - 13 * tall - 3 * tk)];
        r.hairLift = tall > 0.3 ? -1 : tk > 0.4 ? 1 : 0;
        r.cape = Math.round(-9 * tall + 4 * tk);
        if (low > 0.5) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (tall > 0.3) r.mouth = 'yell';
        else if (twirl > 0.2 && twirl < 0.6) r.mouth = 'o';
        else if (twirl >= 0.6 && p < 0.96) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        }
      },
    };
  },
  // ---- The down string (2026-12-03): on the floor ----
  // Floor skewer: she drops onto one knee with the hilt drawn back to her hip, then drives the point
  // out low along the floor at shin height, her free hand flung back against it; she holds the
  // lunge a beat, draws it back and stands, lifting it to her shoulder. (Low enough to pin what lies
  // on the floor; the floor rule keeps a point aimed under it from ever being drawn, so it skims.)
  // (The down string's cuts are all `firm`, the whole move: a blade run on past its line would
  // dip under the floor, and the floor rule would fling it up behind her for a frame.)
  wrfloorstab(p) {
    const h = STAB;
    const from = h - 0.07;
    const coil = soft(seg(p, 0, from));
    const k = (t) => lerp(soft(t), ease(t), 0.7);
    const c = k(seg(p, from, h));
    const back = soft(seg(p, 0.4, 0.58));
    const s = soft(seg(p, 0.52, 1));
    const out = c * (1 - back);
    const low = soft(seg(p, 0, from)) * (1 - s);
    return {
      // (The fluid pass, 2026-12-05: the point wobbles where it bites the floor, she
      // leans in a touch before coiling, and the blade rocks into place at home.)
      weapon: keyed(p, [[0, WR_W], [from, 98], [h, 104, k], [0.4, 104], [0.58, 92], [1, WR_W]]) + 2 * Math.sin(seg(p, h, 0.42) * Math.PI * 5) * (1 - seg(p, h, 0.42)) * (p > h ? 1 : 0) - 10 * rebound(p, 0.8, 1),
      arm: keyed(p, [[0, WR_A], [from, 18], [h, 78, k], [0.4, 76], [0.58, 50], [1, WR_A]]) + 40 * bump(p, 0.58, 1) + 8 * rebound(p, 0.8, 1),
      lunge: 1.2 * bump(p, 0, 0.1) - 2 * coil * (1 - c) + 9 * out + 2 * back * (1 - s) - 1.2 * rebound(p, 0.8, 1), tilt: 0.03 * bump(p, 0, 0.1) + 0.03 * low - 0.04 * out + 0.03 * rebound(p, 0.8, 1),
      trail: c > 0 && p < h + 0.05, firm: true,
      rig: (r) => {
        r.squat = q(2.2 * low);
        danceLegs(r, [low, [4.4, 0, 12], [-5.4, 0, -36]], [out, [6, 0, 18], [-6, 0, -40]]);
        r.backArm = [q(2 * coil * (1 - c) - 6 * out), q(-1 * coil * (1 - c) - 3 * out)];
        r.hairLift = out > 0.4 && p < h + 0.1 ? 1 : 0;
        r.cape = Math.round(3 * coil * (1 - c) - 6 * out + 3 * rebound(p, 0.8, 1));
        if (coil > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (out > 0.3) r.mouth = 'yell';
        else if (back > 0.3 && s < 0.4) r.mouth = 'o';
        else if (s >= 0.4 && s < 0.9) r.mouth = 'grin';
      },
    };
  },
  // Low cross: crouched low, two quick cuts at shin height, a forehand chopped down across and a
  // backhand whipped back up; the free arm and hair swing against each. Then she rises and lifts it
  // to her shoulder.
  wrlowx(p) {
    const [h1, h2] = LOWX;
    const crouch = soft(seg(p, 0, h1 - 0.04)) * (1 - soft(seg(p, 0.44, 0.7)));
    const b1 = bump(p, h1 - 0.05, h1 + 0.1);
    const b2 = bump(p, h2 - 0.06, h2 + 0.12);
    const s = soft(seg(p, 0.44, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [h1 - 0.04, 34], [h1, 112, cutE], [h1 + 0.05, 116], [h2 - 0.06, 118], [h2, 62, cutE], [h2 + 0.08, 52, ease], [0.44, 50], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [h1 - 0.04, 92], [h1, 62, cutE], [h2 - 0.06, 58], [h2, 82, cutE], [0.44, 76], [1, WR_A]]),
      // (The fluid pass, 2026-12-05: body rocks with each cut and the rise out of the
      // crouch overshoots a touch, rocking back into place.)
      lunge: 3 * b1 + 5 * b2 + 2 * crouch - 1.4 * rebound(p, 0.66, 1), lift: 1 * bump(p, 0.6, 0.8),
      tilt: 0.08 * crouch + 0.03 * b1 - 0.03 * b2 + 0.04 * rebound(p, 0.66, 1),
      trail: (p > h1 - 0.04 && p < h1 + 0.05) || (p > h2 - 0.06 && p < h2 + 0.06), firm: true,
      rig: (r) => {
        r.squat = q(3.4 * crouch + 0.6 * b1 + 0.6 * b2);
        danceLegs(r, [crouch, [5, 0, 14], [-5.6, 0, -22]]);
        r.backArm = [q(-4 * b1 + 4 * b2 - 2 * crouch), q(1 * b1 - 2 * b2)];
        r.hairLift = p < h1 - 0.04 ? 0 : p < h2 - 0.06 ? 1 : p < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * crouch + 2 * b2 + 3 * rebound(p, 0.66, 1));
        if (p < h1 - 0.04 && crouch > 0.4) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (crouch > 0.4) r.mouth = p < h2 - 0.06 ? 'open' : 'yell';
        else if (p > 0.6 && p < 0.92) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Knee flick (redrawn 2026-12-03 from a low spin, the player: the spins never look good): she drops
  // onto one knee and slides in on it with the point held low out ahead of her, skimming the floor,
  // then flicks it up through them, popping them up for the quake; she rises off the knee and lifts
  // it back over onto her shoulder.
  wrkneeflick(p) {
    const h = FLICK;
    const from = h - 0.06;
    const drop = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const s = soft(seg(p, 0.44, 1));
    const knee = drop * (1 - soft(seg(p, 0.36, 0.6)));
    return {
      weapon: keyed(p, [[0, WR_W], [from, 104], [h, 20, cutE], [h + 0.08, 8, ease], [0.44, 6], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [from, 56], [h, 120, cutE], [h + 0.08, 128], [0.44, 110], [1, WR_A]]),
      // (The fluid pass, 2026-12-05: a little hop up before she drops to her knee, and
      // rising off it she overshoots tall and rocks back into place.)
      lunge: 4 * drop * (1 - s) - 1.2 * rebound(p, 0.62, 1), tilt: 0.06 * drop * (1 - c) - 0.1 * c * (1 - s) + 0.03 * rebound(p, 0.62, 1),
      lift: 1.2 * c * (1 - soft(seg(p, h + 0.04, 0.4))) + 1.4 * bump(p, 0, from * 0.6) + 1 * bump(p, 0.56, 0.78),
      trail: c > 0 && p < h + 0.06, firm: true,
      rig: (r) => {
        r.squat = q(3.6 * knee);
        danceLegs(r, [knee, [5, 0, 14], [-5.4, 0, -40]]);
        r.backArm = [q(-5 * drop * (1 - c) + 3 * c * (1 - s)), q(-2 * drop * (1 - c) - 5 * c * (1 - s))];
        r.hairLift = drop > 0.5 && c < 0.3 ? 1 : c > 0.3 && p < 0.4 ? -1 : 0;
        r.cape = Math.round(5 * drop * (1 - c) - 5 * c * (1 - s) + 3 * rebound(p, 0.62, 1));
        if (drop > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (c > 0.3 && s < 0.3) r.mouth = 'yell';
        else if (s >= 0.3 && s < 0.85) {
          r.mouth = 'cat';
          r.eyes = 'wink';
        }
      },
    };
  },
  // Quake (the down string's ender): she hauls the blade up over her head in both hands, rising
  // onto her toes, then slams it down flat onto the ground before her with all her weight, dropping
  // into a deep crouch as the floor cracks; she holds it there, leaning on it as the ground shakes,
  // then heaves it up and lifts it back onto her shoulder.
  wrquake(p) {
    const h = QUAKE;
    const from = h - 0.06;
    const raise = soft(seg(p, 0, from - 0.04));
    const k = (t) => lerp(easeIn(t), cutE(t), 0.3);
    const c = k(seg(p, from, h));
    const pull = soft(seg(p, 0.56, 0.7));
    const s = soft(seg(p, 0.66, 1));
    const down = c * (1 - pull);
    const quiver = down > 0.9 ? Math.sin(seg(p, h, 0.56) * Math.PI * 6) * (1 - seg(p, h, 0.56)) : 0;
    return {
      weapon: keyed(p, [[0, WR_W], [from - 0.04, -14], [from, -18], [h, 100, k], [0.56, 102], [0.7, 70], [1, WR_W]]) + 2 * quiver,
      arm: keyed(p, [[0, WR_A], [from - 0.04, 164], [from, 168], [h, 66, k], [0.56, 64], [0.7, 60], [1, WR_A]]) + 40 * bump(p, 0.7, 1),
      // (The fluid pass, 2026-12-05: a little crouch before she rears up on her toes,
      // and pulling the blade free she bounces up a touch and rocks back into place.)
      lift: 2.4 * raise * (1 - c) - 1 * bump(p, 0, (from - 0.04) * 0.5) + 1.2 * bump(p, 0.62, 0.8),
      lunge: -2 * raise * (1 - c) + 7 * down + 3 * pull * (1 - s) + 0.6 * quiver - 1.2 * rebound(p, 0.74, 1),
      tilt: 0.03 * bump(p, 0, (from - 0.04) * 0.5) - 0.12 * raise * (1 - c) + 0.1 * down + 0.04 * pull * (1 - s) + 0.015 * quiver + 0.03 * rebound(p, 0.74, 1),
      trail: c > 0 && p < h + 0.06, firm: true,
      rig: (r) => {
        r.squat = q(4.4 * down + 1.8 * pull * (1 - s));
        danceLegs(r, [raise * (1 - c), [2, -0.8, 6], [-3, 0, -6]], [down, [5, 0, 16], [-6, 0, -40]], [pull * (1 - s), [3.6, 0, 8], [-4, 0, -14]]);
        r.backArm = [q(-2 * raise * (1 - c) + 5 * down), q(-6 * raise * (1 - c) + 4 * down)];
        r.hairLift = raise > 0.5 && c < 0.2 ? -1 : down > 0.3 && p < 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * raise * (1 - c) + 5 * down + 3 * rebound(p, 0.74, 1));
        if (raise > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (down > 0.3 && p < h + 0.08) r.mouth = 'yell';
        else if (down > 0.3) {
          r.mouth = 'open';
          r.eyes = 'happy';
        } else if (pull > 0.3 && p < 0.94) r.mouth = 'grin';
      },
    };
  },
  // ---- The air string (2026-12-03) ----
  // Air windmill: the blade swung back off her shoulder, down behind and under her, then ripped up
  // through them in front and over her head in one unbroken backward circle, leaning back with it;
  // it settles on her shoulder, already home. (One way round all the way: its wind-up is the first
  // half of the circle.)
  wrairback(p) {
    const h = AIRBACK;
    const from = h - 0.07;
    const w = soft(seg(p, 0, from));
    const c = cutE(seg(p, from, h));
    const s = soft(seg(p, 0.4, 1));
    return {
      weapon: keyed(p, [[0, WR_W], [from, -212], [h, -300, cutE], [h + 0.1, -372, ease], [0.4, -380], [1, WR_W - 360]]),
      arm: keyed(p, [[0, WR_A], [from, 30], [h, 110, cutE], [h + 0.1, 140], [0.4, 90], [1, WR_A]]),
      // (The fluid pass, 2026-12-05: a curl the other way before she whips round, and a
      // settle wobble of the body and blade coming home.)
      tilt: -0.05 * bump(p, 0, 0.1) + 0.12 * w * (1 - c) - 0.16 * c * (1 - s) + 0.04 * rebound(p, 0.6, 1), lift: 1.5 * c * (1 - s), trail: c > 0 && p < 0.34,
      rig: (r) => {
        airKick(r, c * (1 - s));
        r.backArm = [q(-3 * w * (1 - c) + 4 * c * (1 - s)), q(-3 * w * (1 - c) - 4 * c * (1 - s) + 2 * rebound(p, 0.6, 1))];
        r.hairLift = c > 0.3 && s < 0.5 ? -1 : 1;
        r.cape = Math.round(3 * w * (1 - c) - 5 * c * (1 - s) + 3 * rebound(p, 0.6, 1));
        wrFace(r, w, c, s);
        if (c > 0.3 && s < 0.3) r.eyes = 'half';
        else if (s > 0.4 && s < 0.9) {
          r.mouth = 'cat';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Meteor (the air string's ender): she arches back hauling the blade up over her head, then pitches
  // forward over it and smashes it straight down through them, spiking them into the floor; she
  // hangs pitched over a beat, then rights herself with it back on her shoulder as she falls.
  // (The blade's angle is her body's: pitched forward, a blade written straight down points back
  // under her, so it's written short of down and her pitch carries it on.)
  wrmeteor(p) {
    const h = METEOR;
    const from = h - 0.07;
    const w = soft(seg(p, 0, from));
    const c = (t) => lerp(easeIn(t), cutE(t), 0.4);
    const k = c(seg(p, from, h));
    const s = soft(seg(p, 0.42, 1));
    const over = k * (1 - s);
    return {
      weapon: keyed(p, [[0, WR_W], [from, -26], [h, 140, c], [h + 0.1, 148, ease], [0.42, 146], [1, WR_W + 360]]),
      arm: keyed(p, [[0, WR_A], [from, 168], [h, 56, c], [0.42, 50], [1, WR_A]]),
      // (The fluid pass, 2026-12-05: a little forward curl before she arches back, and
      // the flip settled with a wobble as she comes upright.)
      tilt: 0.05 * bump(p, 0, 0.1) - 0.16 * w * (1 - k) + 0.5 * over + 0.05 * rebound(p, 0.62, 1), lift: 2 * w * (1 - k), trail: k > 0 && p < h + 0.08,
      rig: (r) => {
        airKick(r, 0.6 * w * (1 - k));
        if (over > 0.5) r.backLeg = [-2.6, -4.4, -50];
        r.backArm = [q(-3 * w * (1 - k) + 3 * over), q(-7 * w * (1 - k) + 2 * over)];
        r.hairLift = w > 0.5 && k < 0.3 ? -1 : over > 0.3 ? 1 : -1;
        r.cape = Math.round(4 * w * (1 - k) + 6 * over + 3 * rebound(p, 0.62, 1));
        if (w > 0.5 && k < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (over > 0.3 && p < h + 0.1) r.mouth = 'yell';
        else if (over > 0.3) r.mouth = 'open';
        else if (s > 0.5 && p < 0.94) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Leaping slam (the finisher): a deep crouch with the blade hauled up over her head in both
  // hands, a short hop, then she crashes down blade-first into the floor and holds there low
  // before rising.
  wrslam(p) {
    const crouch = ease(seg(p, 0, 0.22));
    const jump = soft(seg(p, 0.22, 0.42));
    const crash = easeIn(seg(p, 0.42, 0.5));
    const s = soft(seg(p, 0.74, 1));
    const wp = crash > 0 ? lerp(-150, 168, crash) : lerp(WR_W, -150, crouch);
    const ar = crash > 0 ? lerp(172, 34, crash) : lerp(WR_A, 172, crouch);
    return {
      weapon: lerp(wp, WR_W, s), arm: lerp(ar, WR_A, s),
      lift: 16 * jump * (1 - crash), lunge: 4 * jump + 6 * crash * (1 - s), tilt: -0.08 * crouch * (1 - crash) + 0.28 * crash * (1 - s), trail: crash > 0 && p < 0.62,
      rig: (r) => {
        r.squat = q(3 * crouch * (1 - jump) + 3.4 * crash * (1 - s));
        if (jump > 0.2 && crash < 0.6) tuck(r);
        else danceLegs(r, [crouch * (1 - jump), [3.4, 0, 6], [-4.4, 0, -12]], [crash * (1 - s), [5.6, 0, 12], [-5.6, 0, -18]]);
        r.backArm = [q(-3 * crouch * (1 - crash) + 4 * crash * (1 - s)), q(-6 * crouch * (1 - crash))];
        r.hairLift = jump > 0.3 && crash < 0.3 ? -1 : crash > 0.3 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * bump(p, 0.2, 0.95));
        if (crouch > 0.5 && crash < 0.3) r.mouth = 'grit';
        else if (crash > 0.3 && s < 0.5) strikeFace(r);
      },
    };
  },
  // ---- The extra swings mixed into the combo ----
  // Shoulder bash (the forward string's fourth step, redrawn 2026-12-03): she turns her shoulder in
  // and swings the blade back low behind her out of the way, skips in and rams it shoulder-first,
  // leaning hard into it, then swings the blade back up onto her shoulder.
  wrbump(p) {
    const a = soft(seg(p, 0, 0.3));
    const c = ease(seg(p, 0.3, 0.4));
    const s = soft(seg(p, 0.62, 1));
    const coil = a * (1 - c);
    const ram = c * (1 - s);
    return {
      // (The fluid pass, 2026-12-05: the blade flung back past low behind her by the ram and swung
      // round past her shoulder coming home; her body bounces off them a touch after the bash.)
      weapon: keyed(p, [[0, WR_W], [0.08, WR_W + 10], [0.3, -126], [0.4, -112, ease], [0.46, -104], [0.62, -116], [0.84, WR_W - 12], [0.94, WR_W + 4], [1, WR_W]]),
      arm: keyed(p, [[0, WR_A], [0.08, WR_A - 6], [0.3, 18], [0.4, 30], [0.46, 36], [0.62, 28], [0.84, WR_A + 9], [0.94, WR_A - 3], [1, WR_A]]),
      lunge: 1.2 * bump(p, 0, 0.12) - 4 * coil + 17 * ram - 2.4 * bump(p, 0.42, 0.6) - 1.2 * rebound(p, 0.78, 1), lift: 2 * bump(p, 0.22, 0.42),
      tilt: 0.03 * bump(p, 0, 0.12) - 0.08 * coil + 0.32 * ram - 0.06 * bump(p, 0.42, 0.6) + 0.03 * rebound(p, 0.78, 1),
      rig: (r) => {
        r.squat = q(1.8 * coil + 1.6 * ram);
        danceLegs(r, [coil, [2.4, 0, 4], [-3.6, 0, -8]], [ram, [7, 0, 14], [-6, 0, -22]]);
        r.backArm = [q(-2 * coil + 6 * ram), q(-1 * coil - 3 * ram)];
        r.hairLift = ram > 0.2 && s < 0.5 ? 1 : coil > 0.5 ? -1 : 0;
        r.cape = Math.round(3 * coil - 7 * ram + 3 * bump(p, 0.8, 1));
        // (Puffed up for the bash, an "oof" bounce off them, then a cheeky grin.)
        if (coil > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (ram > 0.3 && p < 0.44) r.mouth = 'yell';
        else if (p < 0.6) {
          r.mouth = 'o';
          r.eyes = 'blink';
        } else if (p < 0.92) r.mouth = 'grin';
      },
    };
  },
  // Low sweep: down into a deep crouch, the blade swept low along the floor to pop them up.
  wrsweep(p) {
    const [w, c, s] = wrBeats(p, 0.3, 0.04, 0.12, 0.14);
    // (Over the top, from high behind her down to low ahead: drawn round through straight down,
    // under her, the floor turned it back up and it flipped from behind to ahead in one frame.)
    const wp = c > 0 ? lerp(-64, 118, c) : lerp(WR_W, -64, w);
    // (The fluid pass, 2026-12-05: a little bob up before she drops low, the sweep
    // carried a touch on along the floor, and a swing past her shoulder at home.)
    const pre = bump(p, 0, 0.12);
    const carry = bump(p, 0.46, 0.62);
    const home = rebound(p, 0.76, 1);
    return {
      weapon: (s > 0 ? lerp(118, WR_W, s) : wp) + 6 * carry - 12 * home, firm: true, arm: lerp(lerp(lerp(WR_A, 22, w), 62, c), WR_A, s) - 6 * carry + 9 * home,
      lift: 1 * pre, lunge: 2 * w * (1 - s) + 8 * c * (1 - s) + 1.6 * carry - 1.2 * home, tilt: -0.03 * pre + 0.2 * w * (1 - s) + 0.03 * home, trail: c > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(4 * w * (1 - s));
        danceLegs(r, [w * (1 - s), [5, 0, 14], [-5.6, 0, -20]]);
        // (Free hand down touching the floor for balance in the sweep, then a little dust-off.)
        const dust = bump(p, 0.72, 0.96);
        r.backArm = [q(-5 * w * (1 - c) + 2 * c * (1 - s) + 3 * dust), q(1 * w * (1 - s) + 3 * c * (1 - s) - 2 * dust)];
        r.hairLift = c > 0.3 && s < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.2, 0.9) + 3 * home);
        wrFace(r, w, c, s);
        if (dust > 0.4) {
          r.mouth = 'cat';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Heavy cleave (the jab string's fourth step; redrawn 2026-12-03 from a spinning cut, the player:
  // the spins never look good; then on the combat joints, the player's pick): her arm free to go
  // right up (`free`), both hands on the hilt (`both`), the hips turning into it, and the head and
  // twin-tails a beat behind the body. She hauls the
  // blade up overhead with both hands, arms behind her big head and the blade hanging down her back,
  // leaning back on her back foot; then steps in and whips it over the top and down in front, the
  // chest leading, the head snapping after, the tails flung forward past her; she holds the plant,
  // lets go with the free hand and swings the blade back onto her shoulder.
  wrheavy(p) {
    const h = HEAVY;
    const from = h - 0.08;
    const k = (t) => lerp(easeIn(t), cutE(t), 0.5);
    const rear = soft(seg(p, 0, from));
    const c = k(seg(p, from, h));
    const plant = c * (1 - soft(seg(p, 0.42, 0.62)));
    // (The head and tails trail the body while the blade comes over (`cutting`), then catch up and
    // swing past (`lag`), and both settle by the time she's hauling the blade back up.)
    const lagIn = soft(seg(p, h, h + 0.1));
    const cutting = c * (1 - lagIn);
    const lag = lagIn * (1 - soft(seg(p, 0.42, 0.62)));
    const both = soft(seg(p, 0.02, from - 0.02)) * (1 - soft(seg(p, 0.48, 0.7)));
    // (Struck mid-arc with her whole weight behind it and carried on down through them to low
    // ahead, held there leaning on it: stopped level at the blow, it read as a stab.)
    const arm = keyed(p, [[0, WR_A], [0.06, WR_A - 8, ease], [from, 172], [h, 130, k], [h + 0.08, 114, ease], [0.48, 108], [0.62, 104], [0.78, WR_A + 10], [0.9, WR_A - 3], [1, WR_A]]);
    return {
      weapon: keyed(p, [[0, WR_W], [0.06, WR_W + 12, ease], [from, -44], [h, 50, k], [h + 0.08, 122, ease], [0.48, 116], [0.78, WR_W - 12], [0.9, WR_W + 5], [1, WR_W]]),
      arm, free: true, swayLean: 0.4, armBack: arm > 132, both,
      reach: keyed(p, [[0, 8.6], [from, 9.4], [h, 8.6, k], [0.42, 7.6], [1, 8.6]]),
      // (The body pass, 2026-12-03: stretched tall as she rears, squashed into the blow and leaned
      // right over it, then a rebound up out of it.)
      lunge: -3 * rear * (1 - c) + 10 * plant, tilt: -0.16 * rear * (1 - c) + 0.08 * plant - 0.04 * bump(p, 0.56, 0.78), lift: 1.6 * rear * (1 - c),
      squash: keyed(p, [[0, 0], [0.06, 0.035, ease], [from, -0.06], [h + 0.01, 0.09, k], [h + 0.07, 0.02], [h + 0.13, -0.02], [0.5, 0.01], [0.6, 0], [0.8, 0.025], [0.91, -0.01], [1, 0]]),
      trail: c > 0 && p < h + 0.06, firm: true,
      rig: (r) => {
        r.squat = q(0.8 * rear * (1 - c) + 2.2 * plant);
        // (The back shoe, tipped on its edge, is raised to stand on that edge, not sunk through the floor.)
        danceLegs(r, [rear * (1 - c), [2.4, -0.6, 6], [-3.6, 0, -8]], [plant, [6, 0, 14], [-6, -0.8, -22]]);
        // The hips turn into the blow, the chest leads it and the head comes after.
        r.hipIn = q(0.3 * rear * (1 - c) + 0.5 * plant);
        r.tx = q((r.tx ?? 0) - 1 * rear * (1 - c) + 1.4 * plant);
        r.hx = q(-1.4 * cutting + 0.6 * lag);
        r.tilt = Math.round((-6 * rear * (1 - c) + 8 * lag - 4 * cutting) / 2) * 2;
        // The twin-tails: flung up and forward as she rears, trailing back as the blade comes over,
        // then whipping past her into the plant and swinging back.
        hangTails(r, 2.5 * rear * (1 - c) - 3 * cutting + 3 * lag, plant);
        r.backArm = [q(-3 * rear * (1 - c) - 5 * soft(seg(p, 0.5, 0.7)) * (1 - soft(seg(p, 0.75, 1)))), q(-6 * rear * (1 - c) - 3 * soft(seg(p, 0.5, 0.7)) * (1 - soft(seg(p, 0.75, 1))))];
        if (rear > 0.5 && c < 0.3) r.hairLift = -1;
        r.cape = Math.round(4 * rear * (1 - c) - 6 * plant);
        if (rear > 0.5 && c < 0.3) {
          r.mouth = 'grit';
          r.eyes = 'half';
        } else if (plant > 0.3) r.mouth = 'yell';
        else if (c > 0.5 && p < 0.9) r.mouth = 'grin';
      },
    };
  },
  // ---- Her moves with a direction ----
  // Uppercut (up + attack): down low, then springing up off the floor with a rising cut that
  // throws them up ahead of her.
  wrupper(p) {
    // (Redrawn 2026-12-03, the player: "z up is very stiff". Her fist stays at the chest, so the
    // rise is the body's: she sinks low with the point lowered to the floor ahead of her, springs up
    // off her toes as she rips it up through them, hangs a moment at the top leaning back with the
    // free arm flung up, then drops back onto her feet and settles. (The blade no longer scoops under
    // her from behind: the floor is in the way, so it flipped from back to front in one frame.))
    const crouch = soft(seg(p, 0, 0.27));
    const c = ease(seg(p, 0.29, 0.42));
    const fall = easeIn(seg(p, 0.5, 0.66));
    const land = bump(p, 0.62, 0.8);
    const s = soft(seg(p, 0.66, 1));
    const up = c * (1 - fall);
    const wp = c > 0 ? lerp(116, 20, c) + 8 * fall : lerp(WR_W, 116, crouch);
    // (The fluid pass, 2026-12-05: a little rise onto her toes before she sinks, the
    // blade flicked on past the top as she hangs there, and swung past her shoulder at home.)
    const pre = bump(p, 0, 0.14);
    const flick = bump(p, 0.4, 0.56);
    const home = rebound(p, 0.76, 1);
    return {
      weapon: lerp(wp, WR_W, s) + 8 * pre - 10 * flick - 12 * home, arm: lerp(c > 0 ? lerp(32, 84, c) : lerp(WR_A, 32, crouch), WR_A, s) - 6 * pre + 8 * flick + 9 * home,
      lift: 13 * up + 1.2 * pre, lunge: -2 * crouch * (1 - c) + 6 * c * (1 - s) - 1.2 * home, tilt: -0.04 * pre + 0.12 * crouch * (1 - c) - 0.16 * up - 0.04 * flick + 0.05 * land + 0.03 * home, trail: c > 0 && p < 0.58,
      rig: (r) => {
        r.squat = q(3.8 * crouch * (1 - c) + 2.4 * land);
        if (up > 0.45) tuck(r);
        else danceLegs(r, [crouch * (1 - c), [3.8, 0, 10], [-4.6, 0, -16]], [land, [3, 0, 6], [-3.4, 0, -8]]);
        // (Free arm flung up at the top, a little wave of the hand as she hangs there.)
        const wave = flick > 0.2 ? Math.sin(seg(p, 0.4, 0.56) * Math.PI * 3) * flick : 0;
        r.backArm = [q(-4 * crouch * (1 - c) - 3 * up + 2 * wave), q(2 * crouch * (1 - c) - 9 * up + 2 * home)];
        r.hairLift = up > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-6 * up + 3 * land + 3 * home);
        wrFace(r, crouch, c, s);
        if (flick > 0.4) r.mouth = 'o';
        else if (land > 0.4) r.eyes = 'happy';
      },
    };
  },
  // Back-air (Smash): Back + attack in the air: she whips round to face the other way, the blade
  // brought in a wide arc up over the top from behind her and down through what was at her back.
  wrbair(p) {
    // (Her widest cut, near three-quarters of a turn: given a little longer, gathering speed and
    // easing out, so it reads frame by frame as one swing over the top and not a blade flipped
    // round. 2026-12-03.)
    const w = soft(seg(p, 0, 0.14));
    const c = soft(seg(p, 0.16, 0.32));
    const s = soft(seg(p, 0.52, 1));
    return {
      // (The fluid pass, 2026-12-05: a settle wobble of the body and blade at home,
      // her legs kicking out with the whip round.)
      weapon: lerp(lerp(lerp(WR_W, -150, w), 112, c), WR_W, s) - 12 * rebound(p, 0.7, 1), arm: lerp(lerp(lerp(WR_A, 20, w), 96, c), WR_A, s) + 9 * rebound(p, 0.7, 1),
      tilt: 0.04 * bump(p, 0, 0.08) - 0.2 * w * (1 - c) + 0.24 * c * (1 - s) + 0.04 * rebound(p, 0.7, 1), lift: 3 * c * (1 - s), trail: c > 0 && p < 0.62,
      rig: (r) => {
        airKick(r, c * (1 - s));
        r.backArm = [q(-5 * w * (1 - c) + 4 * c * (1 - s)), q(-2 * w * (1 - c) - 2 * c * (1 - s))];
        r.hairLift = w > 0.5 && c < 0.4 ? 1 : -1;
        r.cape = Math.round(4 * w * (1 - c) - 6 * c * (1 - s) + 3 * rebound(p, 0.7, 1));
        wrFace(r, w, c, s);
        if (s > 0.4 && s < 0.9) {
          r.mouth = 'cat';
          r.eyes = 'wink';
        }
      },
    };
  },
  // Forward-air (Smash): a fresh tap forward + attack in the air: both hands up over her head, then a
  // heavy chop down and out ahead that sends them flying away.
  wrfair(p) {
    const [w, c, s] = wrBeats(p, 0.24, 0.04, 0.1, 0.18);
    // (The fluid pass, 2026-12-05: a forward curl before she hauls it up, the chop
    // carried past and back, legs kicking with it, and a settle wobble.)
    const carry = bump(p, 0.4, 0.6);
    const home = rebound(p, 0.7, 1);
    return {
      weapon: lerp(lerp(lerp(WR_W, -12, w), 158, c), WR_W, s) + 6 * carry - 12 * home, arm: lerp(lerp(lerp(WR_A, 166, w), 52, c), WR_A, s) - 6 * carry + 9 * home,
      tilt: 0.05 * bump(p, 0, 0.1) - 0.1 * w * (1 - c) + 0.3 * c * (1 - s) + 0.05 * carry + 0.04 * home, lift: 2 * w * (1 - c), trail: c > 0 && p < 0.62,
      rig: (r) => {
        airKick(r, c * (1 - s));
        r.backArm = [q(-2 * w * (1 - c) + 4 * c * (1 - s)), q(-8 * w * (1 - c) + 2 * c * (1 - s) + 2 * home)];
        r.hairLift = c > 0.3 && s < 0.5 ? -1 : 1;
        r.cape = Math.round(-5 * c * (1 - s) + 3 * home);
        wrFace(r, w, c, s);
        if (s > 0.4 && s < 0.9) r.eyes = 'happy';
      },
    };
  },
  // Air cut: a quick chop down and across in mid-air.
  wraircut(p) {
    const [w, c, s] = wrBeats(p, 0.24, 0.03, 0.1, 0.16);
    // (The fluid pass, 2026-12-05: a curl forward before she rears back, the cut
    // carried past low and back, her legs kicking with it, and a settle wobble at home.)
    const pre = bump(p, 0, 0.1);
    const carry = bump(p, 0.36, 0.56);
    const home = rebound(p, 0.68, 1);
    return {
      weapon: lerp(lerp(lerp(WR_W, -36, w), 140, c), WR_W, s) + 8 * carry - 12 * home, arm: lerp(lerp(lerp(WR_A, 152, w), 58, c), WR_A, s) - 6 * carry + 9 * home,
      tilt: 0.05 * pre - 0.06 * w * (1 - c) + 0.16 * c * (1 - s) + 0.05 * carry + 0.04 * home, trail: c > 0 && p < 0.6,
      rig: (r) => {
        airKick(r, c * (1 - s));
        r.backArm = [q(-4 * w * (1 - c) + 2 * c * (1 - s) + 2 * carry), q(-4 * w * (1 - c) - 2 * carry + 2 * home)];
        r.hairLift = -1;
        r.cape = Math.round(-3 + 2 * w * (1 - c) - 3 * carry + 3 * home);
        wrFace(r, w, c, s);
        if (s > 0.4 && s < 0.9) r.eyes = 'happy';
      },
    };
  },
  // Plunge (in the air): the blade flipped point-down in both hands, dropping on them like a stone.
  // (Arm under 100: past it the sword's heft reads a point-down blade as a wind-up and tips it back.)
  wrplunge(p) {
    // (The dive drops her in a handful of frames, so the flip is over by then: ~0.07 s. Over at
    // least three frames, gathering speed and easing in: in two, from up to point-down, it read as
    // a blade teleported, not turned. 2026-12-03.)
    const lift = ease(seg(p, 0, 0.04));
    const flip = soft(seg(p, 0.04, 0.17));
    return {
      // (Point down and a touch forward, 170: straight down, the floor tipped it back behind her
      // the frame she landed and the landing threw it forward again. As Crash Down, tools/jumpcheck.mjs.)
      weapon: flip > 0 ? lerp(-20, 170, flip) : lerp(WR_W, -20, lift), arm: flip > 0 ? lerp(168, 92, flip) : lerp(WR_A, 168, lift),
      lift: 4 * lift * (1 - flip), tilt: 0.12 * flip, trail: flip > 0 && flip < 1, firm: true,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(3 * flip), q(-3 * lift)];
        r.hairLift = -1;
        r.cape = -4;
        if (flip > 0.5) r.mouth = 'grit';
      },
    };
  },
  // The plunge's touchdown: slammed into a deep crouch, the blade's point driven down into the floor
  // in front of her and her free hand flat on the ground; then she pulls it free and stands.
  // (Polished 2026-12-04, the player: "a lot of stiff animations": its first half was one held
  // crouch. Now the slam squashes her past the crouch and springs back, she rebounds a little up out
  // of it, then yanks the blade free, the arm overshooting a touch before her guard.)
  wrplungeland(p) {
    const k = 1 - soft(seg(p, 0.45, 1));
    const slam = 1 - soft(seg(p, 0, 0.22));
    const rebound = Math.sin(Math.PI * seg(p, 0.18, 0.45));
    const yank = bump(p, 0.48, 0.8);
    return {
      weapon: lerp(WR_W, 158, k) + 5 * slam - 14 * yank, arm: lerp(WR_A, 40, k) - 4 * slam + 10 * yank, tilt: 0.2 * k + 0.07 * slam - 0.05 * yank, lunge: 3 * k,
      rig: (r) => {
        r.squat = q(4.4 * k + 1.3 * slam - 1 * rebound * k);
        danceLegs(r, [k, [4.4, 0, 12], [-5.6, 0, -40]]);
        r.backArm = [q(5 * k), q(5 * k)];
        r.hairLift = k > 0.6 ? 1 : 0;
        r.cape = Math.round(3 * k);
        if (k > 0.5) r.mouth = 'grit';
      },
    };
  },
  // Slide cut (out of a run): dropped low and skidding in with the blade trailing behind, then a
  // cut up and through as the slide runs out.
  wrslide(p) {
    const drop = ease(seg(p, 0, 0.16));
    const c = ease(seg(p, 0.42, 0.54));
    const s = soft(seg(p, 0.7, 1));
    // (Trailed high behind her through the slide, then over the top and down through them as it
    // runs out: drawn round through straight down, under her, the floor flipped it in one frame.)
    const wp = c > 0 ? lerp(-80, 110, c) : lerp(WR_W, -80, drop);
    // (The fluid pass, 2026-12-05: a skid wobble while she slides, the cut carried on past and back,
    // and popping up out of the slide she overshoots tall and rocks back into place.)
    const skid = drop > 0.9 && c < 0.5 ? Math.sin(seg(p, 0.16, 0.42) * Math.PI * 4) * (1 - seg(p, 0.16, 0.42)) : 0;
    const carry = bump(p, 0.52, 0.68);
    const home = rebound(p, 0.74, 1);
    return {
      weapon: (s > 0 ? lerp(110, WR_W, s) : wp) + 6 * carry - 12 * home, firm: true, arm: lerp(lerp(lerp(WR_A, 28, drop), 82, c), WR_A, s) - 5 * carry + 9 * home,
      lunge: 6 * drop * (1 - s) + 0.8 * skid - 1.2 * home, lift: 1.2 * bump(p, 0.64, 0.84), tilt: 0.24 * drop * (1 - c) + 0.12 * c * (1 - s) + 0.02 * skid + 0.04 * home, trail: c > 0 && p < 0.64,
      rig: (r) => {
        r.squat = q(3.6 * drop * (1 - s));
        danceLegs(r, [drop * (1 - c), [7, 0, 34], [-4, 0, -40]], [c * (1 - s), [5, 0, 10], [-5, 0, -16]]);
        // (The front foot steps out into the slide, lifted as it goes, never dragged.)
        r.frontLeg[1] -= q(2 * bump(p, 0, 0.18));
        // (The free arm out behind like a surfer through the slide, then in to her side.)
        r.backArm = [q(-6 * drop * (1 - c) + 3 * c * (1 - s) - 1 * skid), q(1 * drop * (1 - s) - 2 * drop * (1 - c) + 2 * home)];
        r.hairLift = drop > 0.5 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * drop * (1 - s) + 3 * home);
        wrFace(r, drop, c, s);
        if (drop > 0.5 && c < 0.2) {
          r.mouth = 'o';
          r.eyes = 'open';
        } else if (s > 0.35 && s < 0.9) {
          r.mouth = 'grin';
          r.eyes = 'happy';
        }
      },
    };
  },
  // Stomp chop (down + attack): one hand up high, then a short hard chop straight down into the
  // floor in front of her.
  wrstomp(p) {
    const [w, c, s] = wrBeats(p, 0.26, 0.05, 0.08, 0.22);
    return {
      weapon: lerp(lerp(lerp(WR_W, -30, w), 172, c), WR_W, s), arm: lerp(lerp(lerp(WR_A, 160, w), 38, c), WR_A, s),
      lunge: 6 * c * (1 - s), lift: 1.5 * w * (1 - c), tilt: -0.06 * w * (1 - c) + 0.22 * c * (1 - s), trail: c > 0 && p < 0.56,
      rig: (r) => {
        r.squat = q(3 * c * (1 - s));
        danceLegs(r, [w * (1 - c), [2.6, -1.4, 18], [-3.6, 0, -8]], [c * (1 - s), [5.2, 0, 10], [-5.2, 0, -16]]);
        r.backArm = [q(-4 * w * (1 - c) + 3 * c * (1 - s)), q(-3 * w * (1 - c))];
        r.hairLift = c > 0.3 && s < 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.25, 0.9));
        wrFace(r, w, c, s);
      },
    };
  },
  // A forward slash: wind up behind the head, cut down and through.
  slash(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: 25 - 110 * t, arm: 40 + 125 * t, tilt: -0.05 * t, rig: (r) => { r.tx = -1; r.by = 0; r.backArm = [-2, -1]; } };
    }
    const t = ease(seg(p, 0.3, 0.65));
    return {
      weapon: -85 + 235 * t, arm: 165 - 120 * t, lunge: 3 * t * (1 - seg(p, 0.7, 1)), tilt: 0.1 * t * (1 - seg(p, 0.7, 1)), trail: p < 0.75,
      rig: (r) => { r.tx = p < 0.7 ? 2 : 1; r.squat = p < 0.7 ? 1 : 0; lungeLegs(r, p < 0.7 ? 1 : 0.6); r.backArm = [-3, -1]; strikeFace(r); },
    };
  },

  // The backhand: a rising cut from low in front up and over the shoulder.
  slash2(p) {
    if (p < 0.25) {
      const t = ease(p / 0.25);
      return { weapon: lerp(40, 150, t), arm: lerp(60, 25, t), rig: (r) => { r.squat = 1; r.tx = -1; r.backArm = [1, 0]; } };
    }
    const t = ease(seg(p, 0.25, 0.6));
    const back = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(150, -70, t) + 95 * back, arm: lerp(25, 172, t) - 110 * back, lift: 3 * bump(p, 0.25, 0.8), tilt: -0.08 * t * (1 - back), trail: p < 0.7,
      rig: (r) => { r.tx = 2; lungeLegs(r, 0.8); r.backArm = [-3, -2]; strikeFace(r); r.hairLift = -1; },
    };
  },

  // A heavy two-handed smash: hop up with the weapon high behind, then slam it into the ground.
  overhead(p) {
    if (p < 0.38) {
      const t = ease(p / 0.38);
      return { weapon: lerp(20, -115, t), arm: lerp(60, 180, t), lift: 7 * t, tilt: -0.14 * t, rig: (r) => { tuck(r); r.backArm = [-1, -5]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.38, 0.55));
    const settle = seg(p, 0.6, 1);
    return {
      weapon: lerp(-115, 165, t) - 45 * ease(seg(p, 0.75, 1)), arm: lerp(180, 45, t) + 20 * ease(seg(p, 0.75, 1)), lift: 7 * (1 - t), tilt: lerp(-0.14, 0.2, t) * (1 - settle), trail: p < 0.62,
      rig: (r) => { if (t >= 1) { r.squat = settle < 0.5 ? 2 : 1; wideLegs(r); } r.tx = 2; r.backArm = [-2, 1]; strikeFace(r); },
    };
  },

  // A straight stab: draw back, then drive the point forward with a lunge.
  thrust(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: 92, arm: lerp(80, 55, t), lunge: -2 * t, tilt: -0.04 * t, rig: (r) => { r.tx = -1; r.backArm = [1, -1]; } };
    }
    const t = ease(seg(p, 0.3, 0.5));
    const back = seg(p, 0.6, 1);
    return {
      weapon: 90, arm: lerp(55, 105, t) - 25 * back, lunge: lerp(-2, 8, t) * (1 - back * 0.8), tilt: 0.12 * t * (1 - back),
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.2); r.backArm = [-3, -1]; strikeFace(r); },
    };
  },

  // A blur of stabs: the arm pumps in and out while the point jitters up and down.
  flurry(p, dur) {
    const n = Math.max(4, Math.round(dur * 12));
    const k = Math.abs(Math.sin(p * Math.PI * n));
    const which = Math.floor(p * n) % 3;
    return {
      weapon: 90 + [-14, 6, 18][which] * k, arm: 60 + 45 * k, lunge: 2 + 4 * k, tilt: 0.08,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1); r.backArm = [-3 + (which % 2) * 2, -1]; strikeFace(r); },
    };
  },

  // A full spin: the body turns through, the weapon sweeping all the way around.
  spin(p, dur) {
    const turns = dur > 0.8 ? 2 : 1;
    const a = ease(seg(p, 0.08, 0.85)) * turns;
    return {
      weapon: 95 + a * 360, arm: 100, orbit: true, turn: Math.sign(Math.cos(a * Math.PI * 2) || 1) * Math.max(0.35, Math.abs(Math.cos(a * Math.PI * 2))), lift: 4 * bump(p, 0.1, 0.85), trail: p > 0.08 && p < 0.88,
      rig: (r) => { r.squat = p < 0.08 || p > 0.88 ? 1 : 0; wideLegs(r); r.backArm = [-3, -3]; r.hairLift = -1; strikeFace(r); },
    };
  },



  // An uppercut: crouch low, then launch upward with the blade rising.
  rising(p) {
    if (p < 0.25) {
      const t = ease(p / 0.25);
      return { weapon: lerp(30, 160, t), arm: lerp(60, 20, t), rig: (r) => { r.squat = 2; wideLegs(r); r.backArm = [1, 1]; } };
    }
    const up = ease(seg(p, 0.25, 0.55));
    const down = soft(seg(p, 0.6, 1));
    return {
      weapon: lerp(160, -30, up) + 30 * down, arm: lerp(20, 176, up), lift: 16 * up * (1 - easeIn(down)), tilt: -0.16 * up * (1 - down), trail: p < 0.62,
      rig: (r) => { if (down < 0.9) tuck(r); r.backArm = [-3, -4]; r.hairLift = -1; strikeFace(r); },
    };
  },

  // Leap high, then dive down and drive the weapon into the ground.
  plunge(p) {
    if (p < 0.4) {
      const t = ease(p / 0.4);
      return { weapon: lerp(20, -10, t), arm: lerp(90, 176, t), lift: 26 * t, tilt: -0.12 * t, rig: (r) => { tuck(r); r.backArm = [-2, -5]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.4, 0.58));
    const settle = seg(p, 0.65, 1);
    return {
      weapon: lerp(-10, 178, ease(seg(p, 0.4, 0.5))), arm: lerp(176, 35, t), lift: 26 * (1 - t), tilt: 0.25 * t * (1 - settle), trail: p < 0.6,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = 2; wideLegs(r); } r.backArm = [-2, 1]; strikeFace(r); },
    };
  },

  // A lean-forward dash, blade trailing low, legs in a long stride.
  dash(p) {
    const k = bump(p, 0, 1);
    return {
      weapon: 120, arm: 105, tilt: 0.32 * k, lunge: 6 * k, stretch: 1 - 0.06 * k, trail: p > 0.1 && p < 0.8,
      rig: (r) => { r.frontLeg = [4.5, 0, 8]; r.backLeg = [-4.5, 0, -14]; r.backArm = [-4, -1]; r.tx = 2; strikeFace(r); r.hairLift = -1; r.cape = -4; },
    };
  },

  // Shield Rush (the Paladin's charge): she brings the blade up flat before her like a shield,
  // marches in behind it in heavy, deliberate steps (a real stride, the body upright and braced),
  // then drives it point-down into the ground and holds the low guard. The plant lands at 0.8.
  shieldrush(p) {
    if (p < 0.14) {
      const t = ease(p / 0.14);
      return { weapon: lerp(25, 8, t), arm: lerp(60, 98, t), tilt: -0.06 * t, rig: (r) => { r.squat = 1; wideLegs(r); r.backArm = [3, -2]; r.cape = -2; } };
    }
    if (p < 0.72) {
      const u = (p - 0.14) / 0.58;
      const s = Math.sin(u * Math.PI * 4);
      const plant = Math.abs(s) < 0.35;
      return {
        weapon: 8 + 3 * s, arm: 98, tilt: 0.1, lift: plant ? 0 : 1.5 * Math.abs(s), lunge: 2,
        rig: (r) => { r.frontLeg = [q(3.4 * s), s > 0 ? q(-1.6 * s) : 0, 16 * s]; r.backLeg = [q(-3.4 * s), s < 0 ? q(1.6 * s) : 0, -16 * s]; r.backArm = [3, -2]; r.tx = 1; r.cape = -4; r.hairLift = -1; strikeFace(r); },
      };
    }
    const t = easeIn(seg(p, 0.72, 0.8));
    const settle = ease(seg(p, 0.86, 1));
    return {
      weapon: lerp(8, 180, t), arm: lerp(98, 75, t) + 10 * settle, tilt: lerp(0.1, 0.18, t) * (1 - settle), lunge: 2 + 3 * t,
      rig: (r) => { if (t >= 1 && settle < 0.7) { r.squat = 3; r.frontLeg = [3.5, 0, 6]; r.backLeg = [-3, 2, -30]; } else wideLegs(r); r.backArm = [3, -1]; r.tx = 1; strikeFace(r); },
    };
  },


  // Wind the arm back behind the head and fling.
  throw(p) {
    if (p < 0.35) {
      const t = ease(p / 0.35);
      return { weapon: lerp(60, -30, t), arm: lerp(90, 185, t), tilt: -0.1 * t, rig: (r) => { r.tx = -1; r.backArm = [2, -2]; wideLegs(r); } };
    }
    const t = ease(seg(p, 0.35, 0.55));
    return {
      weapon: lerp(-30, 130, t), arm: lerp(185, 60, t), tilt: 0.14 * t * (1 - seg(p, 0.7, 1)), lunge: 3 * t,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1); r.backArm = [-3, -1]; strikeFace(r); },
    };
  },

  // Three quick throws in a row, alternating high and low.
  barrage(p) {
    const n = 3;
    const sub = (p * n) % 1;
    const i = Math.floor(p * n);
    const fling = ease(seg(sub, 0.3, 0.7));
    return {
      weapon: lerp(-20, 120, fling), arm: lerp(170, 55, fling) + (i % 2) * 15, tilt: 0.08 * fling, lunge: 2 * fling,
      rig: (r) => { r.tx = fling > 0.5 ? 2 : 0; lungeLegs(r, 0.9); r.backArm = [-2, -1 - i]; strikeFace(r); },
    };
  },

  // A full bow draw: pull the string back slowly, then release with a snap of recoil.
  draw(p) {
    // Swing the bow up from across the body to upright, draw and hold the aim, then loose.
    const raise = ease(seg(p, 0, 0.2));
    const pull = ease(seg(p, 0.12, 0.55));
    const snap = seg(p, 0.55, 0.7);
    const shiver = p > 0.42 && p < 0.55 ? Math.sin(p * 220) * 1.5 : 0;
    return {
      weapon: lerp(-55, 0, raise) + shiver, arm: lerp(60, 95, raise), lunge: -2 * snap * (1 - seg(p, 0.7, 1)), pull: snap > 0 ? 0 : pull, nock: snap === 0, twang: twang(p, 0.55), tilt: -0.06 * pull * (1 - snap) - 0.05 * snap,
      rig: (r) => { r.backArm = snap > 0 ? [q(-7 + 3 * seg(p, 0.85, 1)), -3] : [q(2 - 6 * pull), -3]; r.frontLeg = [2.6, 0, 0]; r.backLeg = [-2.6, 0, 0]; r.tx = snap > 0 ? -1 : 0; },
    };
  },

  // A snap shot: swing the bow up, a short sharp pull, loose, and a kick of recoil.
  quickshot(p) {
    const raise = ease(seg(p, 0, 0.22));
    const pull = ease(seg(p, 0.18, 0.46));
    const snap = seg(p, 0.48, 0.58);
    const back = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(-40, 0, raise) - 6 * snap * (1 - back), arm: lerp(70, 95, raise) + 4 * snap * (1 - back), pull: snap > 0 ? 0 : pull, nock: snap === 0, twang: twang(p, 0.48),
      lunge: -3 * snap * (1 - back), tilt: -0.04 * pull * (1 - snap) - 0.07 * snap * (1 - back),
      rig: (r) => { r.backArm = snap > 0 ? [q(-7 + 5 * back), -3] : [q(2 - 6 * pull), -3]; r.frontLeg = [2.6, 0, 0]; r.backLeg = [-2.8, 0, -2]; r.tx = snap > 0 && back < 0.5 ? -1 : 0; if (snap > 0 && back < 0.4) strikeFace(r); },
    };
  },

  // The sniper: drop into a steady crouch, hold the aim, then a big recoil kick.
  aimshot(p) {
    const settle = ease(seg(p, 0, 0.3));
    const kick = seg(p, 0.65, 0.75);
    const back = seg(p, 0.75, 1);
    return {
      weapon: -18 * kick * (1 - back), arm: 95 + 10 * kick * (1 - back), lunge: -7 * kick * (1 - back * 0.7), tilt: 0.05 * settle * (1 - kick) - 0.16 * kick * (1 - back),
      rig: (r) => { r.squat = kick > 0 ? 1 : 2; r.frontLeg = [3, 0, 2]; r.backLeg = [-3.5, 0, -4]; r.backArm = [q(2 - 5 * settle), -3]; },
    };
  },

  // Raise the weapon, then thrust it forward to send the spell.
  castforward(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(20, -15, t), arm: lerp(100, 160, t), tilt: -0.06 * t, rig: (r) => { r.backArm = [-2, -4]; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.3, 0.5));
    return {
      weapon: lerp(-15, 75, t), arm: lerp(160, 92, t), lunge: 4 * t * (1 - seg(p, 0.7, 1)), tilt: 0.08 * t,
      rig: (r) => { r.tx = 1; lungeLegs(r, 0.8); r.backArm = [-3, -3]; r.hairLift = -1; r.cape -= 3; strikeFace(r); },
    };
  },

  // Channel: float up with the weapon held high overhead, trembling with power, then bring it down.
  castup(p, dur) {
    const rise = ease(seg(p, 0, 0.3));
    const down = ease(seg(p, 0.82, 1));
    const shake = dur > 0.8 ? Math.sin(p * dur * 70) * 0.6 * (1 - down) * rise : 0;
    return {
      weapon: lerp(10, -2, rise) + 80 * down, arm: lerp(120, 180, rise) - 70 * down, lift: 6 * rise * (1 - down), lunge: shake, tilt: -0.08 * rise * (1 - down),
      rig: (r) => { r.backArm = [-3, -5]; r.hairLift = -1; r.cape -= 3; tuck(r); if (rise < 0.3 || down > 0.7) { r.air = false; r.frontLeg = [2, 0, 0]; r.backLeg = [-2, 0, 0]; } strikeFace(r); },
    };
  },

  // Twirl the staff around, then point it forward.
  castspin(p) {
    const spin = ease(seg(p, 0, 0.65));
    const point = ease(seg(p, 0.6, 0.75));
    return {
      weapon: spin * 720 + 75 * point, arm: lerp(150, 95, point), lift: 3 * bump(p, 0, 0.7), tilt: 0.06 * point,
      rig: (r) => { r.backArm = [-3, -4]; r.hairLift = -1; r.cape -= 2; if (point > 0) { lungeLegs(r, 0.8); strikeFace(r); } },
    };
  },

  // A ground pound: hop, then slam the weapon (or fist) into the earth in a deep crouch.
  slam(p) {
    if (p < 0.32) {
      const t = ease(p / 0.32);
      return { weapon: lerp(20, -130, t), arm: lerp(60, 180, t), lift: 9 * t, tilt: -0.1 * t, rig: (r) => { tuck(r); r.backArm = [-2, -5]; } };
    }
    const t = easeIn(seg(p, 0.32, 0.46));
    const settle = seg(p, 0.6, 1);
    return {
      weapon: lerp(-130, 172, t), arm: lerp(180, 30, t), lift: 9 * (1 - t), tilt: 0.24 * t * (1 - settle),
      rig: (r) => { if (t >= 1) { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.backArm = [2, 2]; strikeFace(r); },
    };
  },

  // A backflip: a full rotation backward through a high arc.
  flip(p) {
    const t = ease(seg(p, 0.05, 0.85));
    return {
      weapon: 25, arm: 60, lift: 22 * Math.sin(t * Math.PI), tilt: -t * Math.PI * 2,
      rig: (r) => { if (t > 0 && t < 1) tuck(r); r.backArm = [-2, -3]; r.hairLift = -1; },
    };
  },

  // Vanish into a thin streak and pop back.
  vanish(p) {
    const out = ease(seg(p, 0, 0.3));
    const back = ease(seg(p, 0.3, 0.6));
    const k = out * (1 - back);
    return { weapon: 25, arm: 60, turn: 1 - 0.85 * k, stretch: 1 + 0.6 * k, lift: 4 * k, rig: (r) => { r.backArm = [-1, -2]; } };
  },

  // A power-up roar: brace, then throw the arms open and bellow, shaking with energy.
  roar(p) {
    const brace = ease(seg(p, 0, 0.2));
    const open = ease(seg(p, 0.2, 0.4));
    const calm = seg(p, 0.85, 1);
    const shake = Math.sin(p * 90) * 0.8 * open * (1 - calm);
    return {
      weapon: lerp(25, -40, open), arm: lerp(60, 150, open), lift: 2 * open * (1 - calm), lunge: shake, tilt: -0.1 * open * (1 - calm),
      rig: (r) => { r.squat = brace > 0.5 && open < 0.5 ? 2 : 0; wideLegs(r); r.backArm = open > 0.3 ? [-4, -4] : [1, 1]; r.hairLift = -1; strikeFace(r); },
    };
  },

  // The sword finisher: coil back with the blade high behind, then unwind in one huge spinning
  // sweep that carries you forward off your feet, and land in a low crouch.
  cleave(p) {
    if (p < 0.38) {
      const t = ease(p / 0.38);
      return { weapon: lerp(25, -135, t), arm: lerp(60, 175, t), tilt: -0.16 * t, lunge: -3 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.tx = -1; r.backArm = [2, -1]; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.38, 0.62));
    const settle = seg(p, 0.7, 1);
    const turn = Math.cos(t * Math.PI * 2);
    return {
      weapon: lerp(-135, 225, t) - 40 * ease(settle), arm: lerp(175, 85, t), lunge: 8 * t * (1 - settle * 0.6), lift: 6 * bump(p, 0.38, 0.7),
      orbit: true, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.16 * t * (1 - settle), trail: p < 0.7,
      rig: (r) => { r.tx = 2; if (p < 0.66) tuck(r); else { r.squat = settle < 0.5 ? 2 : 1; wideLegs(r); } r.backArm = [-4, -2]; r.hairLift = -1; r.cape = -4; strikeFace(r); },
    };
  },

  // Two quick cuts in one breath: a downward slash, then the backhand.
  cross(p) {
    return p < 0.5 ? MOVES.slash(snap(p / 0.5)) : MOVES.slash2(snap((p - 0.5) / 0.5));
  },





  // ---------- The Thunderguard (the Warrior remade; docs/design/thunderguard.md) ----------
  // A storm held in the body: every swing is a fast build-up, the charge trembling in the blade
  // (`thrum`), and a sudden explosive release, then a quick light-footed recovery. Wide grounded
  // stances, the weight thrown into each blow; the fist stays down at the chest (hefted), and an
  // upright blade passes behind the head. Legs glide between stances (danceLegs), never snap.
  // Blade angles: -58 on the shoulder, 0 upright, 90 level ahead, 150 low in front, 180 point-down.

  // Snapping cut (opener, at ~0.45): the blade cocks back off the shoulder as he coils down onto his
  // back foot, the charge trembling in it, then snaps over the top in one crack and he rides it in.
  tgcut(p) {
    const coil = ease(seg(p, 0, 0.3));
    const cut = ease(seg(p, 0.32, 0.48));
    const back = soft(seg(p, 0.7, 1));
    const thrum = Math.sin(p * 90) * 2.4 * bump(p, 0.14, 0.32);
    return {
      weapon: lerp(lerp(-58, -98, coil) + thrum, 148, cut) - 26 * back, arm: lerp(lerp(54, 48, coil), 58, cut) - 10 * back,
      lunge: -2.4 * coil * (1 - cut) + 7 * cut * (1 - 0.6 * back), tilt: -0.1 * coil * (1 - cut) + 0.16 * cut * (1 - back), trail: cut > 0 && p < 0.64,
      rig: (r) => {
        r.squat = q(1.6 * coil * (1 - cut) + 1.2 * cut * (1 - back));
        danceLegs(r, [coil * (1 - cut), [2.6, 0, 4], [-3.6, 0, -6]], [cut * (1 - back), [4.4, 0, 6], [-4, 0, -12]]);
        r.backArm = [q(lerp(2, -3, cut) + 3 * back), q(lerp(-2, -1, cut))];
        r.hairLift = cut > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.32, 0.7));
        if (coil > 0.4 && cut < 0.2) r.mouth = 'grit';
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Return cut (second, at ~0.45): the blade drags low behind his front foot, sparks off the
  // floor, then he rips it up and over the top with a hop, back onto the shoulder.
  tgreturn(p) {
    const drag = ease(seg(p, 0, 0.26));
    const rip = ease(seg(p, 0.3, 0.52));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(-58, 192, drag), -40, rip) - 18 * back, arm: lerp(lerp(54, 28, drag), 60, rip) - 6 * back,
      lift: 6 * bump(p, 0.3, 0.8), lunge: 1.5 * drag * (1 - rip) + 3 * rip * (1 - back), tilt: 0.1 * drag * (1 - rip) - 0.12 * rip * (1 - back), trail: rip > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2.2 * drag * (1 - rip));
        danceLegs(r, [drag * (1 - rip), [3.4, 0, 6], [-3.4, 0, -10]], [rip * (1 - back), [2.4, -2.4, 10], [-2, -2, -16]]);
        r.backArm = [q(lerp(1, -4, rip) + 4 * back), q(lerp(1, -3, rip) + 2 * back)];
        r.hairLift = rip > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.8));
        if (rip > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Static spin (third, at ~0.56): a short cock back, then he spins once on the ball of his foot,
  // the blade out flat at arm's length, and comes round into a flourish, blade swept out level.
  tgspin(p) {
    const cock = ease(seg(p, 0, 0.2));
    const u = ease(seg(p, 0.24, 0.66));
    const out = soft(seg(p, 0.66, 0.84));
    const back = soft(seg(p, 0.84, 1));
    const turn = Math.cos(u * Math.PI * 2);
    return {
      weapon: lerp(lerp(-58, -84, cock), 96, ease(seg(p, 0.2, 0.28))) + 360 * u + 14 * out + 60 * back, arm: 54 + 4 * u * (1 - u) * 4 - 8 * back,
      lift: 5 * bump(p, 0.24, 0.7), lunge: 2 + 5 * u * (1 - 0.6 * back), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)),
      tilt: 0.08 * (1 - back) * (u > 0 ? 1 : cock), trail: u > 0 && u < 1,
      rig: (r) => {
        danceLegs(r, [cock * (1 - u), [2.8, 0, 4], [-3, 0, -6]], [Math.sin(Math.PI * u), [1.6, -2.2, 8], [-1.4, -1.6, -10]], [out * (1 - back), [4.6, 0, 8], [-4.2, 0, -14]]);
        r.backArm = [q(-4 - 3 * out * (1 - back)), q(-2 - 2 * out * (1 - back))];
        r.hairLift = u > 0.1 && u < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.24, 0.84));
        if (u > 0.2 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Thunderstrike (finisher, lands at ~0.56): he drops into a crouch, leaps high hauling the blade
  // up behind his head as the charge gathers in it (trembling), then drives down in one falling
  // overhead slam and the bolt follows it into the floor; he lands on one knee over the blade.
  tgstrike(p) {
    const crouch = soft(seg(p, 0, 0.12));
    const up = ease(seg(p, 0.12, 0.36));
    const slam = easeIn(seg(p, 0.42, 0.56));
    const land = soft(seg(p, 0.56, 0.72));
    const rise = soft(seg(p, 0.86, 1));
    const thrum = Math.sin(p * 80) * 3 * bump(p, 0.26, 0.42);
    return {
      weapon: lerp(lerp(-58, -112, up) + thrum, 168, slam) - 30 * rise, arm: lerp(lerp(54, 46, up), 52, slam) - 14 * land * (1 - rise),
      lift: 16 * up * (1 - slam), lunge: 2 * up + 8 * slam * (1 - 0.5 * rise), tilt: -0.14 * up * (1 - slam) + 0.26 * slam * (1 - land * 0.6) * (1 - rise),
      trail: slam > 0 && p < 0.66,
      rig: (r) => {
        if (up > 0.2 && slam < 0.95) {
          r.air = true;
          r.frontLeg = [q(lerp(2.6, 3.4, slam)), q(lerp(-5, -2, slam)), 10];
          r.backLeg = [q(-1.6), q(-2.6), -12];
        } else {
          r.squat = q(2 * crouch * (1 - up) + 3 * land * (1 - rise));
          danceLegs(r, [crouch * (1 - up), [3, 0, 4], [-3, 0, -6]], [land * (1 - rise), [3.6, 0, 8], [-5.6, 0, -70]]);
        }
        r.backArm = [q(lerp(lerp(0, -2, up), 3, land) * (1 - rise)), q(lerp(lerp(-1, -6, up), 2, land) * (1 - rise))];
        r.hairLift = up > 0.2 && slam < 1 ? -1 : land > 0.3 && rise < 0.3 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.12, 0.8));
        if (up > 0.4 && slam < 0.3) r.mouth = 'grit';
        if (slam > 0.5 && rise < 0.5) strikeFace(r);
      },
    };
  },
  // Double flick (opener, at ~0.3 and ~0.62): two quick wrist-snaps of the blade, down and back up,
  // light on his toes.
  tgflick(p) {
    const a = ease(seg(p, 0.12, 0.32));
    const b = ease(seg(p, 0.42, 0.62));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, 128, a), -36, b) - 22 * back, arm: lerp(lerp(54, 56, a), 58, b) - 6 * back,
      lunge: 3 * a * (1 - b) + 4 * b * (1 - back), tilt: 0.1 * a * (1 - b) - 0.06 * b * (1 - back), trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        danceLegs(r, [a, [3.4, -0.6, 4], [-3.2, 0, -8]], [b * (1 - back), [4, 0, 6], [-3.6, -0.6, -12]]);
        r.backArm = [q(-2 - 2 * a + 3 * back), q(-1 - b)];
        if ((a > 0.3 && b < 0.2) || (b > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // Darting lunge (opener, at ~0.45): he sinks back with the blade drawn level at his hip, then
  // darts forward the length of a stride, the point driven straight out.
  tglunge(p) {
    const draw = ease(seg(p, 0, 0.34));
    const dart = ease(seg(p, 0.36, 0.48));
    const back = soft(seg(p, 0.68, 1));
    const thrum = Math.sin(p * 90) * 2 * bump(p, 0.18, 0.36);
    return {
      weapon: lerp(lerp(-58, 104, draw) + thrum, 90, dart) + 42 * back, arm: lerp(lerp(54, 38, draw), 60, dart) - 10 * back,
      lunge: -3 * draw * (1 - dart) + 11 * dart * (1 - 0.7 * back), tilt: -0.06 * draw * (1 - dart) + 0.14 * dart * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * draw * (1 - dart) + 1 * dart * (1 - back));
        danceLegs(r, [draw * (1 - dart), [2.4, 0, 2], [-3.6, 0, -10]], [dart * (1 - back), [5.4, 0, 8], [-4.6, 0, -16]]);
        r.backArm = [q(lerp(2, -6, dart) + 6 * back), q(lerp(0, -2, dart) + 2 * back)];
        r.hairLift = dart > 0.3 && back < 0.4 ? 1 : 0;
        if (draw > 0.5 && dart < 0.3) r.eyes = 'half';
        if (dart > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Static shoulder check (second, at ~0.42): the blade hugged back on the shoulder, he drops his
  // free shoulder and drives it in hard; the static bursts where it lands.
  tgbash(p) {
    const load = ease(seg(p, 0, 0.3));
    const drive = ease(seg(p, 0.32, 0.44));
    const back = soft(seg(p, 0.64, 1));
    return {
      weapon: lerp(-58, -78, load) + 18 * back, arm: lerp(54, 46, load) + 6 * back,
      lunge: -2 * load * (1 - drive) + 10 * drive * (1 - 0.7 * back), tilt: -0.06 * load * (1 - drive) + 0.22 * drive * (1 - back),
      rig: (r) => {
        r.squat = q(1.6 * load * (1 - drive) + 0.8 * drive * (1 - back));
        danceLegs(r, [load * (1 - drive), [2.4, 0, 2], [-3.2, 0, -8]], [drive * (1 - back), [5, 0, 8], [-4.6, 0, -18]]);
        r.backArm = [q(lerp(0, 6, drive) - 6 * back), q(lerp(-1, -3, drive) + 3 * back)];
        r.tx = q(1.4 * drive * (1 - back));
        if (drive > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Crackling sweep (second, at ~0.46): he drops low into a wide stance and sweeps the blade flat
  // along the floor in front of him, the lightning crawling after it.
  tgsweep(p) {
    const drop = ease(seg(p, 0, 0.3));
    const sweep = ease(seg(p, 0.32, 0.54));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(-58, 214, drop), 112, sweep) - 170 * back, arm: lerp(lerp(54, 26, drop), 40, sweep) + 14 * back,
      lunge: -1 * drop + 5 * sweep * (1 - 0.6 * back), tilt: 0.14 * drop * (1 - back), trail: sweep > 0 && p < 0.68,
      rig: (r) => {
        r.squat = q(3 * drop * (1 - back));
        danceLegs(r, [drop * (1 - back), [4.8, 0, 8], [-4.6, 0, -12]]);
        r.backArm = [q(lerp(0, -5, drop) * (1 - back)), q(lerp(-1, 1, drop) * (1 - back))];
        r.cape = Math.round(-3 * bump(p, 0.3, 0.7));
        if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Charged thrust (third, at ~0.46): he draws the blade back level along his forearm and holds it,
  // the charge thrumming, then explodes forward driving it straight through them.
  tgdrive(p) {
    const draw = ease(seg(p, 0, 0.3));
    const fire = ease(seg(p, 0.38, 0.48));
    const back = soft(seg(p, 0.7, 1));
    const thrum = Math.sin(p * 110) * 2.6 * bump(p, 0.2, 0.38);
    return {
      weapon: lerp(lerp(-58, 98, draw) + thrum, 90, fire) + 44 * back, arm: lerp(lerp(54, 36, draw), 60, fire) - 10 * back,
      lunge: -4 * draw * (1 - fire) + 12 * fire * (1 - 0.7 * back), tilt: -0.08 * draw * (1 - fire) + 0.16 * fire * (1 - back),
      rig: (r) => {
        r.squat = q(2 * draw * (1 - fire) + 1.2 * fire * (1 - back));
        danceLegs(r, [draw * (1 - fire), [2.2, 0, 2], [-4, 0, -12]], [fire * (1 - back), [5.6, 0, 8], [-5, 0, -18]]);
        r.backArm = [q(lerp(3, -7, fire) + 7 * back), q(lerp(-2, -3, fire) + 3 * back)];
        r.hairLift = fire > 0.3 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.38, 0.8));
        if (draw > 0.4 && fire < 0.2) r.mouth = 'grit';
        else if (fire > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Lightning rise (third, at ~0.42): low with the blade's point by his front foot, he springs up
  // ripping it up and over his head, the column of lightning lifting them with it.
  tgrise(p) {
    const low = ease(seg(p, 0, 0.28));
    const up = ease(seg(p, 0.3, 0.48));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(-58, 158, low), -36, up) - 22 * back, arm: lerp(lerp(54, 30, low), 60, up) - 6 * back,
      lift: 8 * bump(p, 0.3, 0.82), lunge: 1.5 * low * (1 - up) + 2 * up * (1 - back), tilt: 0.12 * low * (1 - up) - 0.14 * up * (1 - back), trail: up > 0 && p < 0.62,
      rig: (r) => {
        r.squat = q(2.6 * low * (1 - up));
        danceLegs(r, [low * (1 - up), [3.6, 0, 6], [-3.6, 0, -12]], [up * (1 - back), [2.2, -3, 12], [-1.8, -2.4, -16]]);
        r.backArm = [q(lerp(0, -5, up) + 5 * back), q(lerp(1, -4, up) + 3 * back)];
        r.hairLift = up > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.3, 0.8));
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Thunderclap (finisher, at ~0.56): he hauls the blade up and right back over his head in both
  // hands, rising onto his toes as the charge thrums, then brings it down into the floor in front of
  // him with everything he has and the thunderclap bursts out.
  tgclap(p) {
    const raise = ease(seg(p, 0, 0.4));
    const down = easeIn(seg(p, 0.46, 0.56));
    const hold = soft(seg(p, 0.56, 0.68));
    const back = soft(seg(p, 0.86, 1));
    const thrum = Math.sin(p * 80) * 3 * bump(p, 0.24, 0.44);
    return {
      weapon: lerp(lerp(-58, -124, raise) + thrum, 172, down) - 70 * back, arm: lerp(lerp(54, 60, raise), 48, down) - 10 * hold * (1 - back),
      lift: 3 * raise * (1 - down), lunge: -1 * raise * (1 - down) + 7 * down * (1 - 0.5 * back), tilt: -0.12 * raise * (1 - down) + 0.28 * down * (1 - hold * 0.4) * (1 - back),
      trail: down > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(3.2 * hold * (1 - back) + 1.6 * down * (1 - hold));
        danceLegs(r, [raise * (1 - down), [1.8, -1.2, 2], [-2, -1, -4]], [down * (1 - back), [5, 0, 10], [-5, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, -3, raise), 4, down) - 4 * back), q(lerp(lerp(-1, -8, raise), 1, down) + 0 * back)];
        r.hairLift = raise > 0.3 && down < 0.5 ? -1 : hold > 0.3 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (raise > 0.4 && down < 0.3) r.mouth = 'grit';
        if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Storm uppercut (finisher, at ~0.36 and ~0.64): a rising cut that throws them up, then he spins
  // up after them, the blade wheeling round him in a spiral, and comes down light.
  tgstorm(p) {
    const low = ease(seg(p, 0, 0.22));
    const cut = ease(seg(p, 0.24, 0.38));
    const u = ease(seg(p, 0.42, 0.66));
    const land = soft(seg(p, 0.7, 0.86));
    const back = soft(seg(p, 0.86, 1));
    const turn = Math.cos(u * Math.PI * 2);
    return {
      weapon: lerp(lerp(-58, 156, low), -30, cut) + 360 * u + 40 * land - 110 * back, arm: lerp(lerp(54, 30, low), 60, cut) - 8 * back,
      lift: 6 * bump(p, 0.24, 0.42) + 14 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - land), lunge: 2 * cut + 3 * u * (1 - back),
      orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.1 * low * (1 - cut) - 0.12 * cut * (1 - u) + 0.06 * land * (1 - back),
      trail: (cut > 0 && cut < 1) || (u > 0 && u < 1),
      rig: (r) => {
        if (u > 0.08 && land < 0.5) {
          r.air = true;
          r.frontLeg = [q(2), q(-4), 10];
          r.backLeg = [q(-1.6), q(-2.4), -12];
        } else {
          r.squat = q(2.4 * low * (1 - cut) + 2 * land * (1 - back));
          danceLegs(r, [low * (1 - cut), [3.6, 0, 6], [-3.6, 0, -12]], [land * (1 - back), [4.4, 0, 8], [-4.4, 0, -12]]);
        }
        r.backArm = [q(-4 * cut * (1 - back)), q(-3 * cut * (1 - back) - 2 * u * (1 - land))];
        r.hairLift = u > 0.1 && land < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.24, 0.86));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Up + attack: he crouches and springs straight up, ripping the blade up through them, riding the
  // bolt up after them.
  tgskyward(p) {
    const crouch = ease(seg(p, 0, 0.22));
    const up = ease(seg(p, 0.26, 0.44));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(-58, 150, crouch), -30, up) - 24 * back, arm: lerp(lerp(54, 30, crouch), 60, up) - 6 * back,
      lift: 12 * bump(p, 0.26, 0.9), tilt: 0.1 * crouch * (1 - up) - 0.16 * up * (1 - back), trail: up > 0 && p < 0.6,
      rig: (r) => {
        if (up > 0.3 && back < 0.6) tuck(r);
        else {
          r.squat = q(2.8 * crouch * (1 - up));
          danceLegs(r, [crouch, [3.2, 0, 6], [-3.2, 0, -10]]);
        }
        r.backArm = [q(lerp(0, -5, up)), q(lerp(1, -5, up))];
        r.hairLift = up > 0.2 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.26, 0.9));
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // In the air: a crackling cut down, then one back up (each keeps him hanging).
  tgaircut(p) {
    const cut = ease(seg(p, 0.2, 0.5));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(-58, -96, ease(seg(p, 0, 0.2))), 136, cut) - 30 * back, arm: lerp(52, 58, cut) - 8 * back, tilt: 0.14 * cut * (1 - back), trail: cut > 0 && cut < 1,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-3 * cut), q(-2 * cut)];
        r.hairLift = -1;
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  tgaircut2(p) {
    const cut = ease(seg(p, 0.2, 0.5));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(120, 170, ease(seg(p, 0, 0.2))), -34, cut) - 24 * back, arm: lerp(36, 60, cut) - 8 * back, tilt: -0.12 * cut * (1 - back), trail: cut > 0 && cut < 1,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-4 * cut), q(-4 * cut)];
        r.hairLift = -1;
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Plunge (in the air, the third): the blade hauled up overhead, then turned point-down as he
  // drops like a bolt and drives it into the floor where he lands.
  tgplunge(p) {
    const raise = ease(seg(p, 0, 0.3));
    const point = ease(seg(p, 0.3, 0.5));
    return {
      weapon: lerp(lerp(-58, -110, raise), 176, point), arm: lerp(lerp(52, 56, raise), 44, point), tilt: -0.1 * raise * (1 - point) + 0.18 * point, lift: 2 * raise * (1 - point),
      rig: (r) => {
        r.air = true;
        r.frontLeg = [q(lerp(2.6, 1.4, point)), q(lerp(-5, -1, point)), 10];
        r.backLeg = [q(lerp(-1.6, -1, point)), q(lerp(-2.6, -0.6, point)), -10];
        r.backArm = [q(-2 + 4 * point), q(-5 + 4 * point)];
        r.hairLift = -1;
        r.cape = -4;
        if (point > 0.4) strikeFace(r);
      },
    };
  },
  // Flash cut (out of a run): he leans into the sprint low with the blade trailing behind him, and
  // flashes through them in one level cut, holding it out as he skids.
  tgflash(p) {
    const lean = ease(seg(p, 0, 0.3));
    const cut = ease(seg(p, 0.34, 0.46));
    const skid = soft(seg(p, 0.46, 0.7));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(-58, 212, lean), 96, cut) - 40 * back, arm: lerp(lerp(54, 28, lean), 58, cut) - 8 * back,
      lunge: 4 * lean * (1 - cut) + 9 * cut * (1 - back), tilt: 0.24 * lean * (1 - cut) + 0.16 * cut * (1 - skid * 0.5) * (1 - back), trail: cut > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(1.8 * lean * (1 - back) + 1 * skid * (1 - back));
        danceLegs(r, [lean * (1 - cut), [4, -0.8, 8], [-4.6, -1.2, -24]], [cut * (1 - back), [5.6, 0, 8], [-5.2, 0, -16]]);
        r.backArm = [q(lerp(-4, -7, cut) + 7 * back), q(lerp(-2, -3, cut) + 3 * back)];
        r.hairLift = lean > 0.3 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * lean * (1 - back));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Down + attack: a hop up with the blade hauled overhead, and down into the floor in a slam.
  tgslam(p) {
    const hop = ease(seg(p, 0.06, 0.32));
    const down = easeIn(seg(p, 0.44, 0.56));
    const hold = soft(seg(p, 0.56, 0.7));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(-58, -116, hop), 170, down) - 40 * back, arm: lerp(lerp(54, 58, hop), 46, down) - 8 * hold * (1 - back),
      lift: 10 * hop * (1 - down), lunge: 2 * hop + 4 * down * (1 - back), tilt: -0.1 * hop * (1 - down) + 0.24 * down * (1 - hold * 0.4) * (1 - back),
      rig: (r) => {
        if (hop > 0.3 && down < 0.9) tuck(r);
        else {
          r.squat = q(3 * hold * (1 - back));
          danceLegs(r, [down * (1 - back), [4.6, 0, 8], [-4.6, 0, -12]]);
        }
        r.backArm = [q(lerp(-1, 3, down) * (1 - back)), q(lerp(-6, 1, down) * (1 - back))];
        r.hairLift = hop > 0.3 && down < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.06, 0.84));
        if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },

  // His skills.
  // Thunder Rush: he drops low into a sprint with the blade trailing behind him and flashes forward,
  // then comes out of it in a level cut, skidding.
  tgrush(p) {
    const drop = ease(seg(p, 0, 0.16));
    const cut = ease(seg(p, 0.54, 0.66));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(-58, -146, drop), 100, cut) - 42 * back, arm: lerp(lerp(54, 28, drop), 58, cut) - 8 * back,
      lunge: 6 * drop * (1 - cut) + 9 * cut * (1 - back), lift: 1.5 * drop * (1 - cut), tilt: 0.3 * drop * (1 - cut) + 0.14 * cut * (1 - back), trail: cut > 0 && p < 0.76,
      rig: (r) => {
        r.squat = q(1.6 * drop * (1 - back));
        danceLegs(r, [drop * (1 - cut), [4.4, -1.6, 14], [-5.2, -2.4, -40]], [cut * (1 - back), [5.6, 0, 8], [-5.2, 0, -16]]);
        r.backArm = [q(-6 * drop * (1 - cut) - 4 * cut * (1 - back)), q(-3 * drop * (1 - cut) - 2 * cut * (1 - back))];
        r.hairLift = drop > 0.3 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * drop * (1 - back));
        if (drop > 0.5 && cut < 0.3) r.mouth = 'grit';
        else if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Storm Cleave: he hauls the blade right back over his shoulder in both hands and holds it there,
  // sinking into his stance as the storm pours into it (it thrums harder and harder), then brings
  // it round in one huge cleave and holds the follow-through low in front.
  tgcleave(p) {
    const haul = ease(seg(p, 0, 0.3));
    const sink = soft(seg(p, 0.2, 0.52));
    const cleave = ease(seg(p, 0.54, 0.64));
    const back = soft(seg(p, 0.84, 1));
    const thrum = Math.sin(p * 100) * (1.5 + 3 * seg(p, 0.3, 0.54)) * bump(p, 0.26, 0.56);
    return {
      weapon: lerp(lerp(-58, -138, haul) + thrum, 156, cleave) - 30 * back, arm: lerp(lerp(54, 58, haul), 50, cleave) - 10 * back,
      lunge: -3 * sink * (1 - cleave) + 9 * cleave * (1 - 0.6 * back), tilt: -0.12 * sink * (1 - cleave) + 0.24 * cleave * (1 - back), trail: cleave > 0 && p < 0.78,
      rig: (r) => {
        r.squat = q(2.4 * sink * (1 - cleave) + 2 * cleave * (1 - back));
        danceLegs(r, [haul * (1 - cleave), [3, 0, 4], [-4, 0, -10]], [cleave * (1 - back), [5.4, 0, 10], [-5, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -2, haul), 4, cleave) - 4 * back), q(lerp(lerp(-1, -6, haul), 1, cleave) - 1 * back)];
        r.hairLift = sink > 0.5 && cleave < 0.2 ? -1 : cleave > 0.3 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (sink > 0.4 && cleave < 0.2) r.mouth = 'grit';
        else if (cleave > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Cyclone Edge: he spins three times on the spot with the blade out at arm's length, rising a
  // little off the floor in the storm, then stops dead and brings it down in a thunderclap.
  tgcyclone(p) {
    const cock = ease(seg(p, 0, 0.12));
    const u = seg(p, 0.12, 0.78);
    const spun = soft(u) * 3;
    const down = easeIn(seg(p, 0.8, 0.86));
    const back = soft(seg(p, 0.9, 1));
    const turn = Math.cos(spun * Math.PI * 2);
    const spinning = u > 0 && u < 1;
    return {
      weapon: (u <= 0 ? lerp(-58, 96, cock) : 96 + 360 * spun) + (u >= 1 ? lerp(0, 74, down) - 40 * back : 0), arm: spinning ? 56 : lerp(56, 46, down) + 4 * back,
      lift: 6 * Math.sin(Math.PI * u), lunge: 2 + 3 * down * (1 - back), orbit: spinning, turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : 1,
      tilt: 0.06 * (spinning ? 1 : cock) * (1 - down) + 0.2 * down * (1 - back), trail: spinning || (down > 0 && down < 1),
      rig: (r) => {
        r.squat = q(2.6 * down * (1 - back));
        danceLegs(r, [cock * (1 - Math.sin(Math.PI * u)), [3, 0, 4], [-3, 0, -6]], [Math.sin(Math.PI * u), [1.6, -2, 8], [-1.4, -1.6, -10]], [down * (1 - back), [5, 0, 10], [-5, 0, -14]]);
        r.backArm = [q(-4 - 2 * Math.sin(Math.PI * u) + 4 * down * (1 - back)), q(-2 - 2 * Math.sin(Math.PI * u))];
        r.hairLift = spinning ? -1 : down > 0.4 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.12, 0.9));
        if (spinning) r.mouth = 'grit';
        if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Lightning Rod: he lifts the blade and drives it point-first into the floor before him, drops to
  // one knee holding the hilt, and throws his free hand up to the sky as the bolts come down.
  tgrod(p) {
    const lift = ease(seg(p, 0, 0.22));
    const plant = easeIn(seg(p, 0.24, 0.34));
    const call = soft(seg(p, 0.36, 0.5));
    const rise = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(-58, -96, lift), 178, plant) - 20 * rise, arm: lerp(lerp(54, 58, lift), 30, plant) + 16 * rise,
      lift: 3 * lift * (1 - plant), lunge: 3 * plant * (1 - rise), tilt: -0.08 * lift * (1 - plant) + 0.06 * plant * (1 - call * 0.5) * (1 - rise),
      rig: (r) => {
        r.squat = q(2.8 * plant * (1 - rise));
        danceLegs(r, [lift * (1 - plant), [2, -0.8, 2], [-2.4, 0, -6]], [plant * (1 - rise), [3.4, 0, 8], [-5.4, 0, -70]]);
        r.backArm = [q(lerp(0, -5, call) * (1 - rise)), q(lerp(-1, -11, call) * (1 - rise))];
        r.hairLift = call > 0.5 && rise < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.3, 0.9));
        if (call > 0.4 && rise < 0.4) r.mouth = 'open';
      },
    };
  },
  // Thunderclap: he swings the blade up flat over his head in both hands, rising onto his toes, then
  // slams it down flat on the floor with a shout, and holds the shout.
  tgthunderclap(p) {
    const up = ease(seg(p, 0, 0.36));
    const slam = easeIn(seg(p, 0.42, 0.52));
    const hold = soft(seg(p, 0.52, 0.64));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(-58, -100, up), 160, slam) - 30 * back, arm: lerp(lerp(54, 60, up), 40, slam) + 10 * back,
      lift: 3 * up * (1 - slam), lunge: 4 * slam * (1 - back), tilt: -0.1 * up * (1 - slam) + 0.18 * slam * (1 - hold * 0.3) * (1 - back),
      rig: (r) => {
        r.squat = q(3 * hold * (1 - back) + 1.4 * slam * (1 - hold));
        danceLegs(r, [up * (1 - slam), [1.8, -1.4, 2], [-2, -1.2, -4]], [slam * (1 - back), [5, 0, 10], [-5, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -3, up), -5, slam) + 5 * back), q(lerp(lerp(-1, -9, up), 1, slam) - 1 * back)];
        r.hairLift = up > 0.4 && slam < 0.5 ? -1 : hold > 0.3 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (slam > 0.5 && back < 0.6) r.mouth = 'open';
      },
    };
  },
  // Static Guard: he plants his feet wide, sets the blade point-down before him like a pillar and
  // braces behind it, head down, then looks up as the shell of static snaps round him.
  tgguard(p) {
    const set = ease(seg(p, 0, 0.3));
    const brace = soft(seg(p, 0.3, 0.5));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(-58, 178, set) - 44 * back, arm: lerp(54, 40, set) + 8 * back,
      lunge: 2 * set * (1 - back), tilt: 0.1 * brace * (1 - back),
      rig: (r) => {
        r.squat = q(2.2 * brace * (1 - back));
        danceLegs(r, [set * (1 - back), [4.6, 0, 8], [-4.6, 0, -12]]);
        r.backArm = [q(lerp(0, 4, brace) * (1 - back)), q(lerp(-1, -2, brace) * (1 - back))];
        if (brace > 0.3 && p < 0.55) r.eyes = 'half';
        else if (brace > 0.5 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Thunderfall (finisher): a crouch, a leap high into the storm with the blade hauled up behind his
  // head; he hangs there, turning a little as the lightning pours into it (it thrums), then falls
  // riding the bolt, slams down on one knee with the blade buried, and stands.
  tgfall(p) {
    const crouch = soft(seg(p, 0, 0.08));
    const up = ease(seg(p, 0.08, 0.3));
    const hang = seg(p, 0.3, 0.56);
    const fall = easeIn(seg(p, 0.56, 0.62));
    const land = soft(seg(p, 0.62, 0.74));
    const rise = soft(seg(p, 0.88, 1));
    const thrum = Math.sin(p * 90) * (2 + 3 * hang) * bump(p, 0.28, 0.58);
    return {
      weapon: lerp(lerp(-58, -124, up) + thrum, 172, fall) - 34 * rise, arm: lerp(lerp(54, 58, up), 48, fall) - 12 * land * (1 - rise),
      lift: 64 * up * (1 - fall) + 3 * Math.sin(hang * Math.PI * 2) * (1 - fall), lunge: 2 * up + 6 * fall * (1 - 0.5 * rise),
      tilt: -0.14 * up * (1 - fall) + 0.04 * Math.sin(hang * Math.PI * 2) * (1 - fall) + 0.24 * fall * (1 - land * 0.6) * (1 - rise),
      trail: fall > 0 && p < 0.7,
      rig: (r) => {
        if (up > 0.2 && fall < 0.95) {
          r.air = true;
          r.frontLeg = [q(lerp(2.6, 3.4, fall)), q(lerp(-4.4, -2, fall)), 10];
          r.backLeg = [q(-1.6), q(-2.8), -14];
        } else {
          r.squat = q(2 * crouch * (1 - up) + 3 * land * (1 - rise));
          danceLegs(r, [crouch * (1 - up), [3, 0, 4], [-3, 0, -6]], [land * (1 - rise), [3.6, 0, 8], [-5.6, 0, -70]]);
        }
        r.backArm = [q(lerp(lerp(0, -4, up), 3, land) * (1 - rise)), q(lerp(lerp(-1, -9, up), 2, land) * (1 - rise))];
        r.hairLift = up > 0.2 && fall < 1 ? -1 : land > 0.3 && rise < 0.3 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.08, 0.86));
        if (hang > 0.2 && fall < 0.3) r.mouth = 'grit';
        if (fall > 0.5 && rise < 0.5) r.mouth = 'open';
      },
    };
  },

  // ---------- The Tempest (the Thunderguard's damage path; docs/design/tempest.md) ----------
  // Speed itself: always leaning into the next blow, wind-ups barely there, follow-throughs that
  // roll straight on, footwork that skims (`skim`). Blade angles as the Thunderguard's: -58 on the
  // shoulder, 0 upright (behind the head), 90 level, 150 low ahead, 180 point-down.

  // Streak (opener, at ~0.42): no wind-up to speak of, the blade flicks off the shoulder and through
  // in a long flat streak as he leans into it.
  tpstreak(p) {
    const cut = ease(seg(p, 0.12, 0.46));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(-58, -76, soft(seg(p, 0, 0.14))), 132, cut) - 30 * back, arm: lerp(54, 58, cut) - 8 * back,
      lunge: 6 * cut * (1 - 0.6 * back), tilt: 0.12 + 0.08 * cut * (1 - back), trail: cut > 0 && p < 0.6,
      rig: (r) => {
        danceLegs(r, [cut * (1 - back), [4.4, -0.4, 6], [-4.2, -0.6, -14]]);
        r.backArm = [q(-4 - 2 * cut + 2 * back), q(-2 - cut)];
        r.hairLift = cut > 0.2 ? 1 : 0;
        r.cape = Math.round(-4 * cut * (1 - back));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Double (opener, at ~0.28 and ~0.6): backhand and forehand, the blade whipping one way and
  // straight back, his hips turning under it.
  tpdouble(p) {
    const a = ease(seg(p, 0.08, 0.3));
    const b = ease(seg(p, 0.4, 0.62));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, 130, a), -40, b) - 18 * back, arm: lerp(54, 58, a) - 4 * back,
      lunge: 4 * a * (1 - b) + 5 * b * (1 - back), tilt: 0.1 + 0.06 * a * (1 - b) - 0.04 * b * (1 - back), trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        danceLegs(r, [a, [4, -0.4, 6], [-3.8, 0, -12]], [b * (1 - back), [4.6, 0, 8], [-4.2, -0.6, -14]]);
        r.backArm = [q(-3 - 3 * a + 3 * back), q(-2 - 2 * b + 2 * back)];
        r.hairLift = a > 0.2 && back < 0.5 ? 1 : 0;
        if ((a > 0.3 && b < 0.2) || (b > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // Flash (opener, at ~0.45): he crouches a hair and is gone, the length of a stride ahead in a
  // flicker, the blade held out level behind his cut.
  tpflash(p) {
    const set = soft(seg(p, 0, 0.18));
    const go = ease(seg(p, 0.2, 0.42));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(-58, -96, set), 104, go) - 36 * back, arm: lerp(lerp(54, 46, set), 58, go) - 8 * back,
      lunge: -1 * set * (1 - go) + 8 * go * (1 - 0.6 * back), tilt: 0.12 * set * (1 - go) + 0.22 * go * (1 - back), trail: go > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(1.4 * set * (1 - go));
        danceLegs(r, [set * (1 - go), [2.6, 0, 4], [-3.2, 0, -8]], [go * (1 - back), [5.4, 0, 8], [-5.4, -1, -22]]);
        r.backArm = [q(-6 * go * (1 - back)), q(-3 * go * (1 - back))];
        r.hairLift = go > 0.2 && back < 0.6 ? 1 : 0;
        r.cape = Math.round(-5 * go * (1 - back));
        if (go > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Heel turn (second, at ~0.5): he spins once on his heel with the blade out flat, coming round
  // already leaning into the next.
  tpturn(p) {
    const u = ease(seg(p, 0.1, 0.62));
    const back = soft(seg(p, 0.7, 1));
    const turn = Math.cos(u * Math.PI * 2);
    return {
      weapon: lerp(-58, 96, soft(seg(p, 0, 0.14))) + 360 * u + 30 * back, arm: 56 - 6 * back,
      lift: 2 * Math.sin(Math.PI * u), lunge: 2 + 4 * u * (1 - 0.6 * back), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)),
      tilt: 0.1 * (1 - back), trail: u > 0 && u < 1,
      rig: (r) => {
        danceLegs(r, [Math.sin(Math.PI * u), [1.4, -1.6, 8], [-1.6, -1, -10]], [back, [3.6, 0, 4], [-3.6, 0, -10]]);
        r.backArm = [q(-5 * (1 - back)), q(-2 * (1 - back))];
        r.hairLift = u > 0.1 && u < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.1, 0.7));
        if (u > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Lift (second, at ~0.44): a rising slash that throws them up, and he hops up after them.
  tplift(p) {
    const low = soft(seg(p, 0, 0.2));
    const up = ease(seg(p, 0.22, 0.46));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(-58, 152, low), -34, up) - 20 * back, arm: lerp(lerp(54, 32, low), 60, up) - 6 * back,
      lift: 7 * bump(p, 0.24, 0.9), lunge: 2 * up, tilt: 0.1 * low * (1 - up) - 0.1 * up * (1 - back), trail: up > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(1.6 * low * (1 - up));
        danceLegs(r, [low * (1 - up), [3.4, 0, 6], [-3.4, 0, -12]], [up * (1 - back), [2.2, -2.6, 12], [-1.8, -2, -16]]);
        r.backArm = [q(-4 * up + 4 * back), q(-3 * up + 2 * back)];
        r.hairLift = up > 0.2 && back < 0.5 ? -1 : 0;
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Blur of jabs (second, at ~0.2, 0.42, 0.64): three thrusts so quick they blur, the arm snapping
  // out and back, his weight rocking forward on the last.
  tpjabs(p) {
    const set = soft(seg(p, 0, 0.12));
    const jab = bump(p, 0.12, 0.28) + bump(p, 0.34, 0.5) + 1.3 * bump(p, 0.56, 0.74);
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(-58, 92, set) + 4 * jab - 40 * back, arm: lerp(54, 44, set) + 14 * Math.min(1, jab) - 6 * back,
      lunge: 2 * set + 4 * jab * (1 - back), tilt: 0.12 * set * (1 - back) + 0.04 * jab,
      rig: (r) => {
        danceLegs(r, [set * (1 - back), [4.2, 0, 6], [-4, -0.6, -14]]);
        r.backArm = [q(-4 * set * (1 - back)), q(-2 * set * (1 - back))];
        r.hairLift = jab > 0.6 ? 1 : 0;
        if (jab > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Cross (third, at ~0.3 and ~0.6): two streaks crossing, high to low and low to high, so fast the
  // blade seems to be in two places.
  tpcross(p) {
    const a = ease(seg(p, 0.1, 0.32));
    const b = ease(seg(p, 0.42, 0.62));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(lerp(-58, -100, soft(seg(p, 0, 0.1))), 150, a), -40, b) - 20 * back, arm: lerp(54, 58, a) - 4 * back,
      lunge: 4 * a + 2 * b * (1 - back), tilt: 0.12 + 0.06 * a * (1 - b) - 0.06 * b * (1 - back), trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        danceLegs(r, [a, [4.4, -0.4, 6], [-4, 0, -14]], [b * (1 - back), [3.8, -1, 6], [-4.4, -0.6, -16]]);
        r.backArm = [q(-4 - 2 * a * (1 - b) + 4 * back), q(-2 - 2 * b + 2 * back)];
        r.hairLift = b > 0.2 && back < 0.5 ? -1 : a > 0.2 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.1, 0.76));
        if ((a > 0.3 && b < 0.2) || (b > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // Leg sweep (third, at ~0.46): he drops onto one knee in a skid and sweeps the blade flat along
  // the floor, sparks flying off it.
  tpsweep(p) {
    const drop = ease(seg(p, 0, 0.28));
    const sweep = ease(seg(p, 0.3, 0.5));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(-58, -150, drop), 110, sweep) - 50 * back, arm: lerp(lerp(54, 30, drop), 40, sweep) + 14 * back,
      lunge: 3 * drop + 5 * sweep * (1 - 0.6 * back), tilt: 0.16 * drop * (1 - back), trail: sweep > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(3 * drop * (1 - back));
        danceLegs(r, [drop * (1 - back), [4.4, 0, 8], [-5.2, 0, -66]]);
        r.backArm = [q(-5 * drop * (1 - back)), q(lerp(-1, 1, drop) * (1 - back))];
        r.cape = Math.round(-5 * drop * (1 - back));
        if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Lunge (third, at ~0.46): a long low lunge, the point driven straight out through the line, his
  // back leg flung out behind him.
  tplunge(p) {
    const set = soft(seg(p, 0, 0.26));
    const go = ease(seg(p, 0.3, 0.48));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(-58, 100, set), 90, go) + 44 * back, arm: lerp(lerp(54, 38, set), 60, go) - 10 * back,
      lunge: -2 * set * (1 - go) + 12 * go * (1 - 0.7 * back), tilt: 0.06 * set * (1 - go) + 0.18 * go * (1 - back),
      rig: (r) => {
        r.squat = q(1.6 * set * (1 - go) + 1.4 * go * (1 - back));
        danceLegs(r, [set * (1 - go), [2.4, 0, 2], [-3.6, 0, -10]], [go * (1 - back), [6, 0, 10], [-6, -0.8, -24]]);
        r.backArm = [q(lerp(2, -7, go) + 7 * back), q(lerp(0, -3, go) + 3 * back)];
        r.hairLift = go > 0.3 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-5 * go * (1 - back));
        if (go > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Blink (finisher, at ~0.55): he draws the blade back along his hip, crouches, and is gone in a
  // red bolt (world/melee.js moves him through to the far side), cutting back through all of them;
  // he lands crouched, blade swept out behind, and rises.
  tpblink(p) {
    const draw = ease(seg(p, 0, 0.4));
    const go = ease(seg(p, 0.48, 0.58));
    const land = soft(seg(p, 0.58, 0.72));
    const back = soft(seg(p, 0.84, 1));
    const thrum = Math.sin(p * 90) * 2 * bump(p, 0.24, 0.46);
    return {
      weapon: lerp(lerp(-58, 104, draw) + thrum, 212, go) - 40 * back, arm: lerp(lerp(54, 36, draw), 56, go) - 10 * back,
      lunge: -2 * draw * (1 - go) + 6 * go * (1 - land * 0.5) * (1 - back), tilt: 0.1 * draw * (1 - go) + 0.24 * go * (1 - land * 0.5) * (1 - back), trail: go > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(2.2 * draw * (1 - go) + 2.6 * land * (1 - back));
        danceLegs(r, [draw * (1 - go), [2.6, 0, 4], [-3.8, 0, -10]], [land * (1 - back), [5, 0, 10], [-5.4, 0, -18]]);
        r.backArm = [q(lerp(2, -6, go) * (1 - back)), q(lerp(0, -4, go) * (1 - back))];
        r.hairLift = go > 0.2 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * go * (1 - back));
        if (draw > 0.5 && go < 0.2) r.eyes = 'half';
        else if (go > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Whirlwind of streaks (finisher, at ~0.3 and ~0.66): two full spins on the spot, fast, the blade
  // out flat drawing rings of red round him, and a last cut flung out of the second.
  tpwhirl(p) {
    const u = ease(seg(p, 0.08, 0.7));
    const back = soft(seg(p, 0.78, 1));
    const turn = Math.cos(u * Math.PI * 4);
    return {
      weapon: lerp(-58, 96, soft(seg(p, 0, 0.1))) + 720 * u + 40 * back, arm: 58 - 8 * back,
      lift: 3 * Math.sin(Math.PI * u), lunge: 2 + 3 * u * (1 - back), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)),
      tilt: 0.06 * (1 - back), trail: u > 0 && u < 1,
      rig: (r) => {
        danceLegs(r, [Math.sin(Math.PI * u), [1.4, -1.8, 8], [-1.4, -1.2, -10]], [back, [4, 0, 6], [-4, 0, -12]]);
        r.backArm = [q(-5 * (1 - back)), q(-3 * (1 - back))];
        r.hairLift = u > 0.05 && u < 0.95 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.08, 0.78));
        if (u > 0.2 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Diving cut (finisher, lands at ~0.58): a quick crouch, a leap up and forward with the blade
  // hauled back, and a diving cut down through them that lands as a red bolt.
  tpdive(p) {
    const crouch = soft(seg(p, 0, 0.12));
    const up = ease(seg(p, 0.12, 0.36));
    const down = easeIn(seg(p, 0.44, 0.58));
    const land = soft(seg(p, 0.58, 0.72));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(-58, -110, up), 160, down) - 30 * back, arm: lerp(lerp(54, 50, up), 52, down) - 10 * land * (1 - back),
      lift: 18 * up * (1 - down), lunge: 3 * up + 8 * down * (1 - 0.5 * back), tilt: -0.1 * up * (1 - down) + 0.28 * down * (1 - land * 0.5) * (1 - back), trail: down > 0 && p < 0.7,
      rig: (r) => {
        if (up > 0.2 && down < 0.95) tuck(r);
        else {
          r.squat = q(1.8 * crouch * (1 - up) + 2.6 * land * (1 - back));
          danceLegs(r, [crouch * (1 - up), [3, 0, 4], [-3, 0, -6]], [land * (1 - back), [4.6, 0, 8], [-5, 0, -18]]);
        }
        r.backArm = [q(lerp(-2, 2, down) * (1 - back)), q(lerp(-6, 1, down) * (1 - back))];
        r.hairLift = up > 0.2 && down < 1 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.12, 0.84));
        if (down > 0.4 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Up + attack: a rising cut and a second one higher, up after them.
  tpskyward(p) {
    const a = ease(seg(p, 0.08, 0.3));
    const b = ease(seg(p, 0.42, 0.62));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(lerp(lerp(-58, 150, soft(seg(p, 0, 0.08))), -20, a), 130, soft(seg(p, 0.32, 0.42))), -40, b) - 18 * back, arm: lerp(lerp(36, 60, a), 40, soft(seg(p, 0.32, 0.42))) + 20 * b - 6 * back,
      lift: 6 * bump(p, 0.08, 0.5) + 12 * bump(p, 0.4, 0.95), tilt: -0.1 * a * (1 - back), trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        if (p > 0.36 && back < 0.6) tuck(r);
        else danceLegs(r, [1 - a, [3, 0, 4], [-3, 0, -10]]);
        r.backArm = [q(-4 * a), q(-4 * a)];
        r.hairLift = a > 0.2 ? -1 : 0;
        if (a > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // In the air: quick cuts down and back up (each keeps him hanging), then a red dive.
  tpaircut(p) {
    const cut = ease(seg(p, 0.14, 0.5));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(-80, 130, cut) - 24 * back, arm: lerp(52, 58, cut) - 6 * back, tilt: 0.14 * cut * (1 - back), trail: cut > 0 && cut < 1,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-3 * cut), q(-2 * cut)];
        r.hairLift = 1;
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  tpaircut2(p) {
    const cut = ease(seg(p, 0.14, 0.5));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(150, -30, cut) - 20 * back, arm: lerp(38, 60, cut) - 6 * back, tilt: -0.12 * cut * (1 - back), trail: cut > 0 && cut < 1,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-4 * cut), q(-4 * cut)];
        r.hairLift = -1;
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  tpairfall(p) {
    const point = ease(seg(p, 0, 0.4));
    return {
      weapon: lerp(-58, 160, point), arm: lerp(52, 46, point), tilt: 0.3 * point,
      rig: (r) => {
        r.air = true;
        r.frontLeg = [q(lerp(2.6, 1.8, point)), q(lerp(-5, -1.6, point)), 10];
        r.backLeg = [q(-2.2), q(-1.4), -24];
        r.backArm = [q(-6 * point), q(-3 * point)];
        r.hairLift = -1;
        r.cape = -5;
        if (point > 0.4) strikeFace(r);
      },
    };
  },
  // Out of a run: he flashes clean through the line, low and leaning, the cut held out level.
  tpdash(p) {
    const lean = ease(seg(p, 0, 0.2));
    const cut = ease(seg(p, 0.3, 0.44));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(-58, -140, lean), 96, cut) - 40 * back, arm: lerp(lerp(54, 30, lean), 58, cut) - 8 * back,
      lunge: 5 * lean + 6 * cut * (1 - back), tilt: 0.3 * lean * (1 - cut * 0.4) * (1 - back), trail: cut > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(1.4 * lean * (1 - back));
        danceLegs(r, [lean * (1 - cut), [4.6, -1.6, 14], [-5.4, -2.2, -40]], [cut * (1 - back), [5.6, 0, 8], [-5.4, 0, -18]]);
        r.backArm = [q(-7 * lean * (1 - back)), q(-3 * lean * (1 - back))];
        r.hairLift = lean > 0.2 && back < 0.6 ? 1 : 0;
        r.cape = Math.round(-6 * lean * (1 - back));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Down + attack: a hop and a skidding slam, sparks thrown off the floor.
  tpslam(p) {
    const hop = ease(seg(p, 0.04, 0.26));
    const down = easeIn(seg(p, 0.38, 0.5));
    const skid = soft(seg(p, 0.5, 0.7));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(-58, -112, hop), 166, down) - 40 * back, arm: lerp(lerp(54, 56, hop), 46, down) + 6 * back,
      lift: 9 * hop * (1 - down), lunge: 2 * hop + 6 * down * (1 - 0.6 * back), tilt: -0.08 * hop * (1 - down) + 0.24 * down * (1 - skid * 0.3) * (1 - back),
      rig: (r) => {
        if (hop > 0.3 && down < 0.9) tuck(r);
        else {
          r.squat = q(2.6 * skid * (1 - back));
          danceLegs(r, [down * (1 - back), [4.8, 0, 8], [-5, 0, -14]]);
        }
        r.backArm = [q(lerp(-2, 2, down) * (1 - back)), q(lerp(-6, 1, down) * (1 - back))];
        r.hairLift = hop > 0.3 && down < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.04, 0.82));
        if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },

  // His skills.
  // Flash Step: a hair's crouch, then gone: low and leaning, the blade trailing, and out of it in a cut.
  tpstep(p) {
    const set = soft(seg(p, 0, 0.16));
    const go = ease(seg(p, 0.16, 0.4));
    const out = soft(seg(p, 0.56, 0.74));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(lerp(-58, -90, set), -150, go), 100, out) - 40 * back, arm: lerp(lerp(54, 30, go), 58, out) - 8 * back,
      lunge: -1 * set + 7 * go * (1 - out * 0.3) * (1 - back), tilt: 0.1 * set + 0.24 * go * (1 - out * 0.5) * (1 - back), trail: out > 0 && p < 0.8,
      rig: (r) => {
        r.squat = q(1.4 * set * (1 - go) + 1.2 * go * (1 - back));
        danceLegs(r, [set * (1 - go), [2.6, 0, 4], [-3.2, 0, -8]], [go * (1 - out), [4.6, -1.4, 14], [-5.4, -2, -40]], [out * (1 - back), [5.4, 0, 8], [-5, 0, -16]]);
        r.backArm = [q(-7 * go * (1 - back)), q(-3 * go * (1 - back))];
        r.hairLift = go > 0.2 && back < 0.6 ? 1 : 0;
        r.cape = Math.round(-6 * go * (1 - back));
        if (go > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Thousand Cuts: he leans in, braced, and the blade becomes a blur (it flickers back and forth
  // across the front of him faster and faster), then one last huge cut.
  tpthousand(p) {
    const set = soft(seg(p, 0, 0.1));
    const blur = seg(p, 0.1, 0.76);
    const a = blur * Math.PI * 2 * (3 + 4 * blur);
    const last = ease(seg(p, 0.8, 0.88));
    const back = soft(seg(p, 0.88, 1));
    const on = blur > 0 && blur < 1 ? 1 : 0;
    return {
      weapon: (on ? 110 + 70 * Math.sin(a) : lerp(lerp(-58, 110, set), -60, soft(seg(p, 0.76, 0.8)))) + (p >= 0.8 ? lerp(0, 210, last) : 0) - 30 * back, arm: 52 + 6 * Math.cos(a) * on - 8 * back,
      lunge: 3 * set + 1.5 * Math.sin(a * 0.5) * on + 5 * last * (1 - back), tilt: 0.14 * set * (1 - back) + 0.1 * last * (1 - back), trail: on > 0 || (last > 0 && last < 1),
      rig: (r) => {
        r.squat = q(1.4 * set * (1 - back));
        danceLegs(r, [set * (1 - back), [4.6, 0, 8], [-4.6, 0, -14]]);
        r.backArm = [q(-5 * set * (1 - back)), q(-2 * set * (1 - back))];
        r.hairLift = on ? (Math.sin(a) > 0 ? 1 : -1) : 0;
        r.cape = Math.round(-4 * set * (1 - back));
        if (on || (last > 0.3 && back < 0.5)) r.mouth = on ? 'grit' : 'open';
      },
    };
  },
  // Crimson Arc: a wide flat whip of the blade round and out, and straight back the other way.
  tparc(p) {
    const a = ease(seg(p, 0.1, 0.34));
    const b = ease(seg(p, 0.44, 0.66));
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(lerp(lerp(-58, -130, soft(seg(p, 0, 0.1))), 110, a), -60, b) + 20 * back, arm: lerp(54, 58, a) - 4 * back,
      lunge: 4 * a * (1 - b) + 5 * b * (1 - back), tilt: 0.12 * a * (1 - b) - 0.04 * b * (1 - back),
      turn: a > 0.5 && b < 0.4 ? 1 : 1, trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        danceLegs(r, [a * (1 - b), [4.4, 0, 6], [-4, 0, -14]], [b * (1 - back), [4.8, -0.6, 8], [-4.4, -0.4, -14]]);
        r.backArm = [q(-4 - 3 * a * (1 - b) + 4 * back), q(-2 - 2 * b + 2 * back)];
        r.hairLift = a > 0.2 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.1, 0.78));
        if ((a > 0.3 && b < 0.2) || (b > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // Afterimage: a flick of the blade out and a blur of a sidestep, a grin.
  tpafter(p) {
    const flick = ease(seg(p, 0.1, 0.36));
    const side = bump(p, 0.36, 0.72);
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(-58, 104, flick) - 50 * back, arm: lerp(54, 58, flick) - 8 * back, lunge: -4 * side, tilt: 0.08 * flick * (1 - back) - 0.08 * side,
      rig: (r) => {
        danceLegs(r, [flick * (1 - back), [3.6, -0.4, 4], [-3.6, 0, -10]], [side, [2, -1.6, 8], [-3, -1.2, -16]]);
        r.backArm = [q(-4 * flick * (1 - back)), q(-2 * flick * (1 - back))];
        r.hairLift = side > 0.3 ? -1 : 0;
        if (side > 0.3) r.mouth = 'grin';
      },
    };
  },
  // Red Thunder (finisher): he draws the blade back along his hip, crouched, and vanishes into the
  // blinks (world/melee.js moves him from monster to monster; he's a blur of cuts the whole time),
  // then stands in the middle of them, the blade raised, as the red bolt falls.
  tpredthunder(p) {
    const draw = ease(seg(p, 0, 0.2));
    const u = seg(p, 0.22, 0.7);
    const a = u * Math.PI * 2 * 5;
    const raise = ease(seg(p, 0.72, 0.84));
    const back = soft(seg(p, 0.9, 1));
    // The spin eases in and out (`on`, 0-1) rather than switching on, so he leans into it and out
    // of it without his body jumping on the first and last frames.
    const on = soft(seg(p, 0.19, 0.25)) * (1 - soft(seg(p, 0.67, 0.73)));
    const restWeapon = p < 0.72 ? lerp(-58, 104, draw) : lerp(104, 160, raise) - 30 * back;
    return {
      weapon: lerp(restWeapon, 100 + 90 * Math.sin(a), on), arm: lerp(lerp(lerp(54, 36, draw), 50, raise) - 6 * back, 54 + 6 * Math.cos(a), on),
      lunge: lerp(-2 * draw * (1 - raise) + 2 * raise * (1 - back), 6, on), tilt: lerp(0.12 * draw * (1 - raise) + 0.2 * raise * (1 - back), 0.22, on), trail: on > 0.5,
      rig: (r) => {
        r.squat = q(lerp(2 * draw * (1 - raise) + 2.4 * raise * (1 - back), 1.2, on));
        danceLegs(r, [draw * (1 - raise), [2.6, 0, 4], [-3.8, 0, -10]], [raise * (1 - back), [4.6, 0, 8], [-5, 0, -18]], [on, [5, -0.6, 10], [-5.4, -1, -24]]);
        r.backArm = [q(lerp(-2 * raise * (1 - back), -6, on)), q(lerp(-1, -3, on))];
        r.hairLift = on > 0.5 ? 1 : 0;
        r.cape = Math.round(lerp(-4 * raise * (1 - back), -6, on));
        if (draw > 0.5 && on < 0.5 && raise < 0.1) r.eyes = 'half';
        else if (on > 0.5 || (raise > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // His versions of the Thunderguard's skills.
  // Red Rush: a streak, low and leaning (not a charge), out of it in a cut.
  tprush(p) {
    const lean = ease(seg(p, 0, 0.14));
    const cut = ease(seg(p, 0.54, 0.66));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(-58, -150, lean), 100, cut) - 42 * back, arm: lerp(lerp(54, 26, lean), 58, cut) - 8 * back,
      lunge: 7 * lean * (1 - cut) + 9 * cut * (1 - back), tilt: 0.34 * lean * (1 - cut) + 0.14 * cut * (1 - back), trail: cut > 0 && p < 0.76,
      rig: (r) => {
        r.squat = q(1.2 * lean * (1 - back));
        danceLegs(r, [lean * (1 - cut), [4.8, -1.8, 16], [-5.6, -2.6, -46]], [cut * (1 - back), [5.6, 0, 8], [-5.2, 0, -16]]);
        r.backArm = [q(-7 * lean * (1 - cut) - 4 * cut * (1 - back)), q(-3 * lean * (1 - cut) - 2 * cut * (1 - back))];
        r.hairLift = lean > 0.3 && back < 0.5 ? 1 : 0;
        r.cape = Math.round(-6 * lean * (1 - back));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
        else if (lean > 0.5) r.mouth = 'grit';
      },
    };
  },
  // Crimson Cleave: no long haul, a cleave whipped up from the hip and over, flinging the crescent.
  tpcleave(p) {
    const load = ease(seg(p, 0, 0.3));
    const whip = ease(seg(p, 0.34, 0.5));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, -140, load), 150, whip) - 30 * back, arm: lerp(lerp(54, 56, load), 52, whip) - 8 * back,
      lunge: -2 * load * (1 - whip) + 8 * whip * (1 - 0.6 * back), tilt: -0.08 * load * (1 - whip) + 0.22 * whip * (1 - back), trail: whip > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(1.6 * load * (1 - whip) + 1.6 * whip * (1 - back));
        danceLegs(r, [load * (1 - whip), [3, 0, 4], [-3.8, 0, -10]], [whip * (1 - back), [5.4, 0, 10], [-5, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -2, load), 4, whip) - 4 * back), q(lerp(lerp(-1, -5, load), 1, whip) - 1 * back)];
        r.hairLift = whip > 0.3 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.3, 0.78));
        if (whip > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Red Cyclone: four tight fast spins, then a cut flung out of the last.
  tpcyclone(p) {
    const cock = ease(seg(p, 0, 0.1));
    const u = seg(p, 0.1, 0.8);
    const spun = soft(u) * 4;
    const fling = ease(seg(p, 0.8, 0.88));
    const back = soft(seg(p, 0.9, 1));
    const turn = Math.cos(spun * Math.PI * 2);
    const spinning = u > 0 && u < 1;
    return {
      weapon: (u <= 0 ? lerp(-58, 96, cock) : 96 + 360 * spun) + (u >= 1 ? lerp(0, 40, fling) - 30 * back : 0), arm: spinning ? 58 : 56 - 6 * back,
      lift: 4 * Math.sin(Math.PI * u), lunge: 2 + 4 * fling * (1 - back), orbit: spinning, turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : 1,
      tilt: 0.08 * (1 - back), trail: spinning || (fling > 0 && fling < 1),
      rig: (r) => {
        danceLegs(r, [cock * (1 - Math.sin(Math.PI * u)), [3, 0, 4], [-3, 0, -6]], [Math.sin(Math.PI * u), [1.4, -2.2, 8], [-1.4, -1.6, -10]], [fling * (1 - back), [5, 0, 8], [-4.6, 0, -14]]);
        r.backArm = [q(-5 + 2 * fling * (1 - back)), q(-2 - 2 * Math.sin(Math.PI * u))];
        r.hairLift = spinning ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.9));
        if (spinning || (fling > 0.3 && back < 0.5)) r.mouth = spinning ? 'grit' : 'open';
      },
    };
  },
  // Red Spears: he points the blade out at them, free hand thrown up behind, and the bolts slant in.
  tprod(p) {
    const point = ease(seg(p, 0.06, 0.28));
    const hold = soft(seg(p, 0.28, 0.4));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(-58, 86, point) - 4 * Math.sin(p * 20) * hold * (1 - back) + 44 * back, arm: lerp(54, 60, point) - 10 * back,
      lunge: 4 * point * (1 - back), tilt: 0.08 * point * (1 - back),
      rig: (r) => {
        danceLegs(r, [point * (1 - back), [4.4, 0, 6], [-4.2, 0, -14]]);
        r.backArm = [q(lerp(0, -5, hold) * (1 - back)), q(lerp(-1, -10, hold) * (1 - back))];
        r.hairLift = hold > 0.5 && back < 0.5 ? -1 : 0;
        if (hold > 0.4 && back < 0.5) r.mouth = 'open';
      },
    };
  },
  // Warcry: the blade swung up and slapped flat on the floor in front of him, with a shout.
  tpclap(p) {
    const up = ease(seg(p, 0, 0.3));
    const slap = easeIn(seg(p, 0.36, 0.46));
    const hold = soft(seg(p, 0.46, 0.6));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(-58, -96, up), 164, slap) - 30 * back, arm: lerp(lerp(54, 60, up), 40, slap) + 10 * back,
      lift: 2 * up * (1 - slap), lunge: 4 * slap * (1 - back), tilt: -0.08 * up * (1 - slap) + 0.18 * slap * (1 - back),
      rig: (r) => {
        r.squat = q(2.4 * hold * (1 - back) + 1.2 * slap * (1 - hold));
        danceLegs(r, [up * (1 - slap), [2, -1, 2], [-2.2, -0.8, -4]], [slap * (1 - back), [5, 0, 10], [-5, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -3, up), -5, slap) + 5 * back), q(lerp(lerp(-1, -8, up), 1, slap) - 1 * back)];
        r.hairLift = hold > 0.3 && back < 0.5 ? 1 : 0;
        if (slap > 0.5 && back < 0.6) r.mouth = 'open';
      },
    };
  },
  // Afterburn: a quick shake out of the arms and a bounce on the toes as the red blur wraps him.
  tpguard(p) {
    const shake = bump(p, 0.08, 0.5);
    const bounce = bump(p, 0.4, 0.62) + bump(p, 0.62, 0.84) * 0.6;
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: -58 + 20 * Math.sin(p * 30) * shake + 40 * bounce * (1 - back), arm: 54 - 6 * shake, lift: 2.4 * bounce,
      tilt: 0.04 * Math.sin(p * 30) * shake,
      rig: (r) => {
        danceLegs(r, [Math.max(shake, bounce), [2.6, -0.8, 4], [-2.8, -0.6, -8]]);
        r.backArm = [q(-2 + 2 * Math.sin(p * 30) * shake), q(-1 + 2 * shake)];
        if (bounce > 0.3) r.mouth = 'grin';
      },
    };
  },
  // Skyfall: a crouch, a leap high into the red storm, a hang with the blade up behind his head, and
  // a dive down as the red bolt; he lands crouched, blade low.
  tpfall(p) {
    const crouch = soft(seg(p, 0, 0.08));
    const up = ease(seg(p, 0.08, 0.3));
    const hang = seg(p, 0.3, 0.54);
    const fall = easeIn(seg(p, 0.54, 0.6));
    const land = soft(seg(p, 0.6, 0.72));
    const rise = soft(seg(p, 0.88, 1));
    return {
      weapon: lerp(lerp(-58, -120, up) + 3 * Math.sin(p * 80) * hang, 168, fall) - 30 * rise, arm: lerp(lerp(54, 58, up), 48, fall) - 12 * land * (1 - rise),
      lift: 60 * up * (1 - fall) + 3 * Math.sin(hang * Math.PI * 2) * (1 - fall), lunge: 2 * up + 7 * fall * (1 - 0.5 * rise),
      tilt: -0.12 * up * (1 - fall) + 0.3 * fall * (1 - land * 0.6) * (1 - rise), trail: fall > 0 && p < 0.7,
      rig: (r) => {
        if (up > 0.2 && fall < 0.95) {
          r.air = true;
          r.frontLeg = [q(lerp(2.6, 3.4, fall)), q(lerp(-4.4, -2, fall)), 10];
          r.backLeg = [q(-1.8), q(-2.8), -16];
        } else {
          r.squat = q(2 * crouch * (1 - up) + 2.8 * land * (1 - rise));
          danceLegs(r, [crouch * (1 - up), [3, 0, 4], [-3, 0, -6]], [land * (1 - rise), [4.6, 0, 8], [-5.4, 0, -20]]);
        }
        r.backArm = [q(lerp(lerp(0, -4, up), 3, land) * (1 - rise)), q(lerp(lerp(-1, -9, up), 2, land) * (1 - rise))];
        r.hairLift = up > 0.2 && fall < 1 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.08, 0.86));
        if (hang > 0.2 && fall < 0.3) r.mouth = 'grit';
        if (fall > 0.5 && rise < 0.5) r.mouth = 'open';
      },
    };
  },

  // ---------- The Stormwall (the Thunderguard's tank path; docs/design/stormwall.md) ----------
  // Weight: deep braced stances, long slow wind-ups, a planted strike that lands like a falling wall,
  // and a heavy settle (`plant` footwork: no hops, one stamp). Blade angles as the Thunderguard's.

  // Braced overhead (opener, at ~0.52): he sinks into his stance with the blade hauled back over his
  // shoulder, then brings it down in one heavy planted chop.
  bwbrace(p) {
    const sink = soft(seg(p, 0, 0.36));
    const chop = ease(seg(p, 0.4, 0.56));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, -104, sink), 146, chop) - 30 * back, arm: lerp(lerp(54, 50, sink), 54, chop) - 10 * back,
      lunge: -1 * sink * (1 - chop) + 4 * chop * (1 - 0.6 * back), tilt: -0.08 * sink * (1 - chop) + 0.14 * chop * (1 - back), trail: chop > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(2.2 * sink * (1 - chop) + 2.2 * chop * (1 - back));
        danceLegs(r, [Math.max(sink, chop) * (1 - back), [3.8, 0, 6], [-4.2, 0, -10]]);
        r.backArm = [q(lerp(0, 3, chop) * (1 - back)), q(lerp(-1, 1, chop) * (1 - back))];
        r.cape = Math.round(-3 * bump(p, 0.4, 0.8));
        if (sink > 0.5 && chop < 0.2) r.mouth = 'grit';
        else if (chop > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Heavy return (second, at ~0.5): from low in front he drags the blade back up and over in a slow,
  // grinding arc, leaning his whole weight into it.
  bwreturn(p) {
    const low = soft(seg(p, 0, 0.3));
    const up = ease(seg(p, 0.34, 0.56));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, 172, low), -44, up) - 14 * back, arm: lerp(lerp(54, 32, low), 58, up) - 4 * back,
      lunge: 1.5 * low * (1 - up) + 3 * up * (1 - back), tilt: 0.1 * low * (1 - up) - 0.1 * up * (1 - back), trail: up > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(2.6 * low * (1 - up) + 1 * up * (1 - back));
        danceLegs(r, [low * (1 - back), [3.8, 0, 6], [-4.2, 0, -12]]);
        r.backArm = [q(lerp(2, -4, up) + 4 * back), q(lerp(1, -3, up) + 2 * back)];
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Rain cleave (third, at ~0.56): a wide two-handed cleave round from his back hip, the rain
  // curtain falling with it.
  bwcleave(p) {
    const wind = soft(seg(p, 0, 0.4));
    const cut = ease(seg(p, 0.44, 0.6));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(-58, -150, wind), 140, cut) - 26 * back, arm: lerp(lerp(54, 46, wind), 56, cut) - 10 * back,
      lunge: -2 * wind * (1 - cut) + 6 * cut * (1 - 0.6 * back), tilt: -0.1 * wind * (1 - cut) + 0.18 * cut * (1 - back), trail: cut > 0 && p < 0.72,
      rig: (r) => {
        r.squat = q(2.4 * wind * (1 - cut) + 2 * cut * (1 - back));
        danceLegs(r, [wind * (1 - cut), [3.4, 0, 4], [-4.6, 0, -12]], [cut * (1 - back), [5, 0, 10], [-5, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, -3, wind), 4, cut) - 4 * back), q(lerp(lerp(-1, -4, wind), 1, cut) - 1 * back)];
        r.cape = Math.round(-4 * bump(p, 0.3, 0.84));
        if (wind > 0.5 && cut < 0.2) r.mouth = 'grit';
        else if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // The thunderhead's bolt (finisher, at ~0.6): he raises the blade high and holds it, braced, as the
  // cloud's charge pours into it (it thrums), then drives it down and the bolt follows.
  bwbolt(p) {
    const raise = soft(seg(p, 0, 0.36));
    const hold = bump(p, 0.3, 0.56);
    const down = easeIn(seg(p, 0.5, 0.62));
    const settle = soft(seg(p, 0.62, 0.78));
    const back = soft(seg(p, 0.86, 1));
    const thrum = Math.sin(p * 80) * 3 * hold;
    return {
      weapon: lerp(lerp(-58, -128, raise) + thrum, 168, down) - 36 * back, arm: lerp(lerp(54, 60, raise), 48, down) - 10 * settle * (1 - back),
      lift: 1.5 * raise * (1 - down), lunge: 6 * down * (1 - 0.5 * back), tilt: -0.1 * raise * (1 - down) + 0.24 * down * (1 - settle * 0.4) * (1 - back), trail: down > 0 && p < 0.72,
      rig: (r) => {
        r.squat = q(1.2 * raise * (1 - down) + 3.2 * settle * (1 - back) + 2 * down * (1 - settle));
        danceLegs(r, [raise * (1 - down), [3, 0, 4], [-3.6, 0, -8]], [down * (1 - back), [5, 0, 10], [-5.2, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -5, raise), -4, down) + 4 * back), q(lerp(lerp(-1, -9, raise), 1, down) - 1 * back)];
        r.hairLift = raise > 0.4 && down < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (hold > 0.3 && down < 0.3) r.mouth = 'grit';
        if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Static shove (opener, at ~0.46): the blade held back on his shoulder, he drops his free shoulder
  // behind a plate of static and drives it into them.
  bwshove(p) {
    const load = soft(seg(p, 0, 0.32));
    const drive = ease(seg(p, 0.34, 0.48));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(-58, -80, load) + 22 * back, arm: lerp(54, 46, load) + 8 * back,
      lunge: -2 * load * (1 - drive) + 9 * drive * (1 - 0.7 * back), tilt: -0.08 * load * (1 - drive) + 0.24 * drive * (1 - back),
      rig: (r) => {
        r.squat = q(2 * load * (1 - drive) + 1.2 * drive * (1 - back));
        danceLegs(r, [load * (1 - drive), [2.4, 0, 2], [-3.6, 0, -10]], [drive * (1 - back), [5, 0, 8], [-5, 0, -20]]);
        r.backArm = [q(lerp(0, 6, drive) - 6 * back), q(lerp(-1, -3, drive) + 3 * back)];
        r.tx = q(1.6 * drive * (1 - back));
        if (drive > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Field pull (opener, at ~0.5): he points the blade out at them, plants, and hauls it back across
  // his body like a rope, dragging them in on the field lines.
  bwpull(p) {
    const point = ease(seg(p, 0, 0.3));
    const haul = ease(seg(p, 0.42, 0.62));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(-58, 92, point), 150, haul) - 50 * back, arm: lerp(lerp(54, 60, point), 40, haul) + 6 * back,
      lunge: 4 * point * (1 - haul) - 3 * haul * (1 - back), tilt: 0.1 * point * (1 - haul) - 0.08 * haul * (1 - back),
      rig: (r) => {
        r.squat = q(2 * haul * (1 - back));
        danceLegs(r, [point * (1 - haul), [4.6, 0, 6], [-4, 0, -12]], [haul * (1 - back), [3.2, 0, 2], [-5, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, 4, point), -4, haul) * (1 - back)), q(lerp(-1, -2, point) * (1 - back))];
        if (haul > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Thunder stamp (second, at ~0.5): he lifts his front foot high and stamps; thunder rolls out along
  // the floor from it, the blade braced point-down at his side.
  bwstamp(p) {
    const lift = soft(seg(p, 0.06, 0.4));
    const stamp = easeIn(seg(p, 0.42, 0.5));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(-58, 160, soft(seg(p, 0, 0.3))) - 6 * stamp - 40 * back, arm: lerp(54, 36, soft(seg(p, 0, 0.3))) + 10 * back,
      lift: 1.5 * lift * (1 - stamp), tilt: -0.06 * lift * (1 - stamp) + 0.08 * stamp * (1 - back),
      rig: (r) => {
        r.squat = q(2.6 * stamp * (1 - back));
        if (lift > 0.1 && stamp < 1) {
          r.frontLeg = [q(lerp(0.8, 2.6, lift)), q(-5 * lift * (1 - stamp)), Math.round((lerp(0, 30, lift) * (1 - stamp)) / 2) * 2];
          r.backLeg = [q(-2.6), 0, -6];
        } else danceLegs(r, [stamp * (1 - back), [4.4, 0, 6], [-4.2, 0, -10]]);
        r.backArm = [q(lerp(0, -4, lift) * (1 - back)), q(lerp(-1, -4, lift) * (1 - back))];
        if (stamp > 0.5 && back < 0.5) r.mouth = 'open';
      },
    };
  },
  // Guard-cut (second, at ~0.48): the blade swept up from low in front into a high guard, lifting
  // them, and held there a beat like a raised wall.
  bwguardcut(p) {
    const low = soft(seg(p, 0, 0.3));
    const up = ease(seg(p, 0.34, 0.52));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(-58, 160, low), -30, up) - 24 * back, arm: lerp(lerp(54, 30, low), 60, up) - 6 * back,
      lunge: 1.5 * low * (1 - up) + 2 * up * (1 - back), tilt: 0.1 * low * (1 - up) - 0.08 * up * (1 - back), trail: up > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2.4 * low * (1 - up) + 1 * up * (1 - back));
        danceLegs(r, [Math.max(low, up) * (1 - back), [3.6, 0, 6], [-4, 0, -12]]);
        r.backArm = [q(lerp(0, -4, up) + 4 * back), q(lerp(1, -4, up) + 3 * back)];
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Lightning cage (third, at ~0.54): he swings the blade round flat at waist height once, slowly,
  // and drives it point-down into the floor; the cage snaps up round them.
  bwcage(p) {
    const swing = ease(seg(p, 0.06, 0.42));
    const plant = easeIn(seg(p, 0.46, 0.56));
    const back = soft(seg(p, 0.8, 1));
    const turn = Math.cos(swing * Math.PI * 2);
    const spinning = swing > 0 && swing < 1;
    return {
      weapon: (swing <= 0 ? lerp(-58, 96, soft(seg(p, 0, 0.06))) : 96 + 360 * swing) + (swing >= 1 ? lerp(0, 82, plant) - 40 * back : 0), arm: lerp(56, 34, plant) + 10 * back,
      lunge: 2 * plant * (1 - back), orbit: spinning, turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : 1, tilt: 0.12 * plant * (1 - back), trail: spinning,
      rig: (r) => {
        r.squat = q(1.2 * Math.sin(Math.PI * swing) + 2.8 * plant * (1 - back));
        danceLegs(r, [Math.max(Math.sin(Math.PI * swing), plant) * (1 - back), [4.4, 0, 6], [-4.4, 0, -12]]);
        r.backArm = [q(-4 * Math.sin(Math.PI * swing) + 3 * plant * (1 - back)), q(-2 * Math.sin(Math.PI * swing))];
        r.cape = Math.round(-4 * bump(p, 0.06, 0.8));
        if (plant > 0.4 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Hammering double (third, at ~0.36 and ~0.7): two overhead chops, the second heavier, each with a
  // full re-wind.
  bwdouble(p) {
    const a = ease(seg(p, 0.16, 0.38));
    const rewind = soft(seg(p, 0.42, 0.58));
    const b = easeIn(seg(p, 0.6, 0.72));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(lerp(lerp(-58, -110, soft(seg(p, 0, 0.16))), 140, a), -110, rewind), 150, b) - 30 * back, arm: lerp(54, 52, a) - 8 * back,
      lunge: 4 * a * (1 - rewind) + 5 * b * (1 - 0.6 * back), tilt: 0.12 * a * (1 - rewind) - 0.06 * rewind * (1 - b) + 0.18 * b * (1 - back), trail: (a > 0 && a < 1) || (b > 0 && b < 1),
      rig: (r) => {
        r.squat = q(1.6 * a * (1 - rewind) + 2.6 * b * (1 - back));
        danceLegs(r, [Math.max(a * (1 - rewind), b) * (1 - back), [4.4, 0, 8], [-4.6, 0, -12]]);
        r.backArm = [q(2 * (a + b) * (1 - back)), q(-2 * rewind * (1 - b))];
        if ((a > 0.3 && rewind < 0.2) || (b > 0.3 && back < 0.5)) strikeFace(r);
        else if (rewind > 0.4) r.mouth = 'grit';
      },
    };
  },
  // Wall of storm (finisher, at ~0.58): he hauls the blade right up behind him in both hands, rising
  // tall, and slams it into the floor; a wall of rain and lightning bursts up in front of him.
  bwslam(p) {
    const raise = soft(seg(p, 0, 0.42));
    const slam = easeIn(seg(p, 0.48, 0.58));
    const hold = soft(seg(p, 0.58, 0.74));
    const back = soft(seg(p, 0.86, 1));
    const thrum = Math.sin(p * 70) * 2.6 * bump(p, 0.26, 0.48);
    return {
      weapon: lerp(lerp(-58, -128, raise) + thrum, 174, slam) - 70 * back, arm: lerp(lerp(54, 60, raise), 46, slam) - 10 * hold * (1 - back),
      lift: 2.5 * raise * (1 - slam), lunge: -1 * raise * (1 - slam) + 6 * slam * (1 - 0.5 * back), tilt: -0.12 * raise * (1 - slam) + 0.28 * slam * (1 - hold * 0.4) * (1 - back), trail: slam > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(3.4 * hold * (1 - back) + 2 * slam * (1 - hold));
        danceLegs(r, [raise * (1 - slam), [1.8, -1, 2], [-2, -0.8, -4]], [slam * (1 - back), [5.4, 0, 10], [-5.4, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -3, raise), -5, slam) + 5 * back), q(lerp(lerp(-1, -8, raise), 1, slam) - 1 * back)];
        r.hairLift = raise > 0.4 && slam < 0.5 ? -1 : hold > 0.3 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (raise > 0.5 && slam < 0.3) r.mouth = 'grit';
        if (slam > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Drag sweep (finisher, at ~0.34 and ~0.72): a slow full turn with the blade out flat dragging
  // everything in on the field lines, then a heavy flat sweep that throws them.
  bwsweep(p) {
    const u = ease(seg(p, 0.06, 0.6));
    const throwIt = ease(seg(p, 0.62, 0.74));
    const back = soft(seg(p, 0.84, 1));
    const turn = Math.cos(u * Math.PI * 2);
    const spinning = u > 0 && u < 1;
    return {
      weapon: (u <= 0 ? lerp(-58, 96, soft(seg(p, 0, 0.06))) : 96 + 360 * u) + 40 * throwIt - 60 * back, arm: 56 - 6 * back,
      lunge: 1 + 4 * throwIt * (1 - back), orbit: spinning, turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : 1, tilt: 0.06 + 0.1 * throwIt * (1 - back), trail: spinning || (throwIt > 0 && throwIt < 1),
      rig: (r) => {
        r.squat = q(1.8 * Math.sin(Math.PI * u) + 2 * throwIt * (1 - back));
        danceLegs(r, [(Math.sin(Math.PI * u) + throwIt) * (1 - back), [4.4, 0, 6], [-4.6, 0, -12]]);
        r.backArm = [q(-5 * (1 - back)), q(-2 * (1 - back))];
        r.cape = Math.round(-4 * bump(p, 0.06, 0.84));
        if (spinning) r.mouth = 'grit';
        else if (throwIt > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Up + attack: a low crouch and a heavy uppercut, the spout bursting up under them.
  bwupper(p) {
    const crouch = soft(seg(p, 0, 0.3));
    const up = ease(seg(p, 0.34, 0.52));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(-58, 156, crouch), -30, up) - 24 * back, arm: lerp(lerp(54, 30, crouch), 60, up) - 6 * back,
      lift: 5 * bump(p, 0.34, 0.86), tilt: 0.1 * crouch * (1 - up) - 0.14 * up * (1 - back), trail: up > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(3 * crouch * (1 - up));
        danceLegs(r, [crouch * (1 - up), [3.6, 0, 6], [-3.6, 0, -12]], [up * (1 - back), [2.4, -2, 10], [-2, -1.6, -14]]);
        r.backArm = [q(lerp(0, -5, up)), q(lerp(1, -5, up))];
        r.hairLift = up > 0.3 && back < 0.5 ? -1 : 0;
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // In the air: a heavy cut, then a crash down like thunder.
  bwaircut(p) {
    const cut = ease(seg(p, 0.2, 0.56));
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(-58, -104, ease(seg(p, 0, 0.2))), 140, cut) - 30 * back, arm: lerp(50, 56, cut) - 8 * back, tilt: 0.14 * cut * (1 - back), trail: cut > 0 && cut < 1,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-3 * cut), q(-2 * cut)];
        r.hairLift = -1;
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  bwairslam(p) {
    const raise = ease(seg(p, 0, 0.3));
    const down = ease(seg(p, 0.3, 0.5));
    return {
      weapon: lerp(lerp(-58, -120, raise), 170, down), arm: lerp(lerp(52, 58, raise), 46, down), tilt: -0.1 * raise * (1 - down) + 0.24 * down, lift: 2 * raise * (1 - down),
      rig: (r) => {
        r.air = true;
        r.frontLeg = [q(lerp(2.6, 1.6, down)), q(lerp(-5, -1.4, down)), 10];
        r.backLeg = [q(-1.6), q(lerp(-2.6, -1, down)), -10];
        r.backArm = [q(-2 + 5 * down), q(-6 + 6 * down)];
        r.hairLift = -1;
        r.cape = -4;
        if (down > 0.4) r.mouth = 'grit';
      },
    };
  },
  // Rolling Thunder (out of a run): he lowers his free shoulder behind locked plates of static and
  // charges, heavy, then plants and heaves them off.
  bwcharge(p) {
    const lower = soft(seg(p, 0, 0.2));
    const heave = ease(seg(p, 0.44, 0.56));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(-58, -84, lower) + 30 * heave * (1 - back), arm: lerp(54, 44, lower) + 6 * heave,
      lunge: 6 * lower * (1 - heave) + 8 * heave * (1 - back), tilt: 0.26 * lower * (1 - heave * 0.4) * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * lower * (1 - back));
        danceLegs(r, [lower * (1 - heave), [4.6, -1, 10], [-5, -1.6, -30]], [heave * (1 - back), [5.4, 0, 8], [-5.4, 0, -20]]);
        r.backArm = [q(lerp(0, 7, lower) * (1 - back)), q(lerp(-1, -3, lower) * (1 - back))];
        r.tx = q(1.6 * lower * (1 - back));
        if (lower > 0.4 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Down + attack: the blade raised point-down in both hands and driven into the floor; the quake
  // rolls out.
  bwquake(p) {
    const raise = soft(seg(p, 0, 0.42));
    const drive = easeIn(seg(p, 0.5, 0.6));
    const hold = soft(seg(p, 0.6, 0.76));
    const back = soft(seg(p, 0.86, 1));
    return {
      weapon: lerp(lerp(-58, 176, soft(seg(p, 0, 0.2))), 178, drive) - 40 * back, arm: lerp(lerp(54, 60, raise), 30, drive) + 14 * back,
      lift: 2 * raise * (1 - drive), tilt: 0.06 * drive * (1 - back),
      rig: (r) => {
        r.squat = q(3.2 * hold * (1 - back) + 2 * drive * (1 - hold));
        danceLegs(r, [Math.max(raise, drive) * (1 - back), [4, 0, 6], [-4.4, 0, -10]]);
        r.backArm = [q(lerp(0, 4, raise) * (1 - back)), q(lerp(-1, -6, raise) * (1 - drive) * (1 - back))];
        if (drive > 0.5 && back < 0.5) r.mouth = 'open';
      },
    };
  },

  // His skills.
  // Lightning Cage: he drives the blade point-down into the floor and throws his free arm up; the
  // cage snaps up and he holds the pose, braced, as they're dragged in.
  bwcagecast(p) {
    const drive = easeIn(seg(p, 0.1, 0.4));
    const arm = soft(seg(p, 0.36, 0.5));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(-58, -90, soft(seg(p, 0, 0.1))), 178, drive) - 40 * back, arm: lerp(54, 32, drive) + 14 * back,
      lunge: 3 * drive * (1 - back), tilt: 0.08 * drive * (1 - back),
      rig: (r) => {
        r.squat = q(2.6 * drive * (1 - back));
        danceLegs(r, [drive * (1 - back), [4.4, 0, 8], [-4.6, 0, -12]]);
        r.backArm = [q(lerp(0, -5, arm) * (1 - back)), q(lerp(-1, -11, arm) * (1 - back))];
        r.hairLift = arm > 0.5 && back < 0.5 ? -1 : 0;
        if (arm > 0.4 && back < 0.5) r.mouth = 'open';
      },
    };
  },
  // Storm Wall: he plants wide and sweeps the blade across in front of him, low to high, and holds it
  // up like a gate as the wall bursts up.
  bwbarrier(p) {
    const set = soft(seg(p, 0, 0.26));
    const sweep = ease(seg(p, 0.3, 0.52));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(-58, 150, set), 70, sweep) - 10 * back, arm: lerp(lerp(54, 34, set), 60, sweep) - 12 * back,
      lunge: 3 * sweep * (1 - back), tilt: 0.08 * set * (1 - sweep) - 0.04 * sweep * (1 - back),
      rig: (r) => {
        r.squat = q(2.4 * Math.max(set, sweep) * (1 - back));
        danceLegs(r, [Math.max(set, sweep) * (1 - back), [5, 0, 8], [-5, 0, -12]]);
        r.backArm = [q(lerp(0, -5, sweep) * (1 - back)), q(lerp(-1, -3, sweep) * (1 - back))];
        r.cape = Math.round(-4 * bump(p, 0.3, 0.82));
        if (sweep > 0.4 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Magnetize: he points the blade out, plants, and hauls it back two-handed like a rope, leaning back
  // against the weight of them.
  bwmagnet(p) {
    const point = ease(seg(p, 0, 0.3));
    const haul = ease(seg(p, 0.42, 0.66));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(-58, 90, point), 158, haul) - 50 * back, arm: lerp(lerp(54, 60, point), 36, haul) + 10 * back,
      lunge: 5 * point * (1 - haul) - 4 * haul * (1 - back), tilt: 0.12 * point * (1 - haul) - 0.14 * haul * (1 - back),
      rig: (r) => {
        r.squat = q(2.4 * haul * (1 - back));
        danceLegs(r, [point * (1 - haul), [5, 0, 8], [-4.4, 0, -14]], [haul * (1 - back), [3, 0, 2], [-5.4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 5, point), -5, haul) * (1 - back)), q(lerp(-1, -2, point) * (1 - back))];
        if (haul > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Overcast: he raises the blade straight up to the sky in both hands (behind his head), and holds
  // it there as the cloud spreads.
  bwovercast(p) {
    const up = ease(seg(p, 0, 0.42));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(-58, 4, up) - 62 * back, arm: lerp(54, 60, up) - 6 * back, lift: 1.5 * up * (1 - back), tilt: -0.06 * up * (1 - back),
      rig: (r) => {
        danceLegs(r, [up * (1 - back), [3.2, 0, 4], [-3.4, 0, -8]]);
        r.backArm = [q(lerp(0, -5, up) * (1 - back)), q(lerp(-1, -10, up) * (1 - back))];
        r.hairLift = up > 0.5 && back < 0.5 ? -1 : 0;
        if (up > 0.6 && back < 0.5) r.eyes = 'half';
      },
    };
  },
  // Fortress (finisher): he raises the blade to the sky as the storm gathers, drives it point-down
  // into the floor as the cage locks, and stands braced on it, both hands on the hilt, as the bolts
  // fall; then wrenches it out in a last heavy sweep.
  bwfortress(p) {
    const up = ease(seg(p, 0, 0.3));
    const drive = easeIn(seg(p, 0.34, 0.42));
    const brace = soft(seg(p, 0.42, 0.52));
    const sweep = ease(seg(p, 0.82, 0.9));
    const back = soft(seg(p, 0.92, 1));
    return {
      weapon: lerp(lerp(lerp(-58, 4, up), 178, drive), 110 + 360, sweep) - 40 * back, arm: lerp(lerp(lerp(54, 60, up), 30, drive), 56, sweep) + 6 * back,
      lift: 2 * up * (1 - drive), lunge: 3 * drive * (1 - sweep) + 5 * sweep * (1 - back), tilt: -0.08 * up * (1 - drive) + 0.06 * brace * (1 - sweep) + 0.14 * sweep * (1 - back),
      trail: sweep > 0 && sweep < 1,
      rig: (r) => {
        r.squat = q(3 * brace * (1 - sweep) + 2 * sweep * (1 - back));
        danceLegs(r, [Math.max(up * (1 - drive), brace) * (1 - back), [4.6, 0, 8], [-4.8, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -5, up), 4, brace) * (1 - sweep)), q(lerp(lerp(-1, -10, up), 0, brace) * (1 - sweep))];
        r.hairLift = up > 0.5 && drive < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.92));
        if (brace > 0.5 && sweep < 0.2) r.mouth = 'grit';
        else if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Rain Cleave (Storm Cleave): the long slow haul back of a storm, the rain coming down, and one
  // enormous cleave.
  bwraincleave(p) {
    const haul = soft(seg(p, 0, 0.46));
    const cleave = ease(seg(p, 0.5, 0.62));
    const back = soft(seg(p, 0.84, 1));
    const thrum = Math.sin(p * 70) * 2.4 * bump(p, 0.3, 0.52);
    return {
      weapon: lerp(lerp(-58, -142, haul) + thrum, 150, cleave) - 30 * back, arm: lerp(lerp(54, 58, haul), 50, cleave) - 10 * back,
      lunge: -2 * haul * (1 - cleave) + 7 * cleave * (1 - 0.6 * back), tilt: -0.12 * haul * (1 - cleave) + 0.22 * cleave * (1 - back), trail: cleave > 0 && p < 0.78,
      rig: (r) => {
        r.squat = q(2.8 * haul * (1 - cleave) + 2.4 * cleave * (1 - back));
        danceLegs(r, [haul * (1 - cleave), [3.4, 0, 4], [-4.6, 0, -12]], [cleave * (1 - back), [5.4, 0, 10], [-5.2, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -3, haul), 4, cleave) - 4 * back), q(lerp(lerp(-1, -6, haul), 1, cleave) - 1 * back)];
        r.cape = Math.round(-5 * bump(p, 0.2, 0.86));
        if (haul > 0.5 && cleave < 0.2) r.mouth = 'grit';
        else if (cleave > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Squall (Cyclone Edge): two slow heavy turns, planted, the blade out flat, the squall round him.
  bwsquall(p) {
    const cock = soft(seg(p, 0, 0.12));
    const u = seg(p, 0.12, 0.82);
    const spun = soft(u) * 2;
    const down = easeIn(seg(p, 0.84, 0.9));
    const back = soft(seg(p, 0.92, 1));
    const turn = Math.cos(spun * Math.PI * 2);
    const spinning = u > 0 && u < 1;
    return {
      weapon: (u <= 0 ? lerp(-58, 96, cock) : 96 + 360 * spun) + (u >= 1 ? lerp(0, 70, down) - 40 * back : 0), arm: spinning ? 56 : 52 + 4 * back,
      lunge: 1 + 3 * down * (1 - back), orbit: spinning, turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : 1,
      tilt: 0.06 + 0.12 * down * (1 - back), trail: spinning || (down > 0 && down < 1),
      rig: (r) => {
        r.squat = q(1.8 * Math.sin(Math.PI * u) + 2.6 * down * (1 - back));
        danceLegs(r, [Math.max(Math.sin(Math.PI * u), down) * (1 - back), [4.6, 0, 6], [-4.6, 0, -12]]);
        r.backArm = [q(-5 * (1 - back)), q(-2 * (1 - back))];
        r.cape = Math.round(-5 * bump(p, 0.12, 0.92));
        if (spinning) r.mouth = 'grit';
        else if (down > 0.5 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Thunderhead (Thunderclap): he sets the blade on his shoulder, lifts his free fist and brings it
  // down onto his own chest with a shout, then stamps; the thunder booms out.
  bwclapmv(p) {
    const fist = soft(seg(p, 0.06, 0.34));
    const beat = easeIn(seg(p, 0.36, 0.46));
    const stamp = easeIn(seg(p, 0.5, 0.58));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: -58 - 8 * beat, arm: 54, lift: 1.5 * fist * (1 - stamp), tilt: -0.06 * fist * (1 - beat) + 0.08 * stamp * (1 - back),
      rig: (r) => {
        r.squat = q(2.8 * stamp * (1 - back));
        if (fist > 0.2 && stamp < 1) {
          r.frontLeg = [q(lerp(0.8, 2.4, fist)), q(-4 * fist * (1 - stamp)), Math.round((24 * fist * (1 - stamp)) / 2) * 2];
          r.backLeg = [q(-2.6), 0, -6];
        } else danceLegs(r, [stamp * (1 - back), [4.4, 0, 6], [-4.2, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, -6, fist), 4, beat) * (1 - back)), q(lerp(lerp(-1, -8, fist), -4, beat) * (1 - back))];
        r.hairLift = stamp > 0.5 && back < 0.5 ? 1 : 0;
        if (beat > 0.3 && back < 0.6) r.mouth = 'open';
      },
    };
  },
  // Iron Cloud (Static Guard): the blade set point-down before him like a pillar, both hands on it,
  // head bowed, then he lifts his eyes as the shell locks round him.
  bwguard(p) {
    const set = ease(seg(p, 0, 0.34));
    const lift = soft(seg(p, 0.5, 0.66));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(-58, 178, set) - 44 * back, arm: lerp(54, 36, set) + 8 * back,
      lunge: 2 * set * (1 - back), tilt: 0.1 * set * (1 - lift * 0.6) * (1 - back),
      rig: (r) => {
        r.squat = q(2.6 * set * (1 - back));
        danceLegs(r, [set * (1 - back), [4.8, 0, 8], [-4.8, 0, -12]]);
        r.backArm = [q(lerp(0, 5, set) * (1 - back)), q(lerp(-1, -1, set) * (1 - back))];
        if (set > 0.5 && lift < 0.3) r.eyes = 'half';
        else if (lift > 0.5 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Downpour (Thunderfall): a heavy leap up into the storm (not high; he's a mountain), a hang with
  // the blade up behind his head as the rain begins, and a crash down that shakes everything.
  bwfall(p) {
    const crouch = soft(seg(p, 0, 0.12));
    const up = ease(seg(p, 0.12, 0.34));
    const hang = seg(p, 0.34, 0.56);
    const fall = easeIn(seg(p, 0.56, 0.62));
    const land = soft(seg(p, 0.62, 0.76));
    const rise = soft(seg(p, 0.88, 1));
    return {
      weapon: lerp(lerp(-58, -126, up) + 3 * Math.sin(p * 70) * hang, 174, fall) - 34 * rise, arm: lerp(lerp(54, 58, up), 46, fall) - 12 * land * (1 - rise),
      lift: 42 * up * (1 - fall) + 2 * Math.sin(hang * Math.PI * 2) * (1 - fall), lunge: 2 * up + 6 * fall * (1 - 0.5 * rise),
      tilt: -0.12 * up * (1 - fall) + 0.28 * fall * (1 - land * 0.6) * (1 - rise), trail: fall > 0 && p < 0.72,
      rig: (r) => {
        if (up > 0.2 && fall < 0.95) {
          r.air = true;
          r.frontLeg = [q(lerp(2.6, 3.4, fall)), q(lerp(-4.4, -2, fall)), 10];
          r.backLeg = [q(-1.8), q(-2.6), -14];
        } else {
          r.squat = q(2.6 * crouch * (1 - up) + 3.4 * land * (1 - rise));
          danceLegs(r, [crouch * (1 - up), [3.4, 0, 6], [-3.4, 0, -10]], [land * (1 - rise), [5, 0, 10], [-5.2, 0, -14]]);
        }
        r.backArm = [q(lerp(lerp(0, -4, up), 3, land) * (1 - rise)), q(lerp(lerp(-1, -9, up), 2, land) * (1 - rise))];
        r.hairLift = up > 0.2 && fall < 1 ? -1 : land > 0.3 && rise < 0.3 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.12, 0.88));
        if (hang > 0.2 && fall < 0.3) r.mouth = 'grit';
        if (fall > 0.5 && rise < 0.5) r.mouth = 'open';
      },
    };
  },

  // ---------- Skills that used to borrow a generic pose or a combo move, given moves of their own ----------

  // Star Pebble (the Novice): a wind-up with the pebble behind her, and a flick (released at 0.5).
  pebbleflick(p) {
    const wind = soft(seg(p, 0, 0.4));
    const flick = ease(seg(p, 0.42, 0.55));
    const settle = soft(seg(p, 0.7, 1));
    return {
      weapon: 0, arm: lerp(lerp(30, 8, wind), 92, flick) - 40 * settle, lunge: 3 * flick * (1 - settle), tilt: lerp(-0.08 * wind, 0.1, flick) * (1 - settle),
      rig: (r) => { r.tx = flick > 0 ? 1 : -1; lungeLegs(r, 0.6 + 0.4 * flick); r.backArm = [q(2 - 4 * flick), -1]; if (flick > 0.3 && settle < 0.5) r.mouth = 'open'; },
    };
  },

  // Quick Step (the Novice): two quick hops in place and a heel click (it takes at 0.75).
  qstep(p) {
    const h1 = bump(p, 0.08, 0.36);
    const h2 = bump(p, 0.42, 0.8);
    const click = bump(p, 0.52, 0.7);
    return {
      weapon: 25, arm: 30, lift: 5 * h1 + 9 * h2,
      rig: (r) => {
        if (h1 > 0.2 || h2 > 0.2) r.air = true;
        r.frontLeg = click > 0.2 ? [1, -2, -10] : [1.2, -2 * (h1 + h2), 6 * h2];
        r.backLeg = click > 0.2 ? [-1, -2, 10] : [-1.2, -2 * (h1 + h2), -6 * h2];
        r.backArm = [q(-3 * h2), q(-4 * h2)];
        if (h2 > 0.4) [r.eyes, r.mouth] = ['happy', 'grin'];
      },
    };
  },

  // ---------- The Warrior line's finishers, remade for the big weapons (2026-11-03) ----------


  // Grand Verdict: she drives the blade point-down into the ground before her and kneels behind it
  // with her head bowed while a sun of light rises over her; then she rises on the light, pulls the
  // blade up round behind her, and swings it in one great rising arc as the sword of light falls
  // (lands at 0.66), and holds it out toward them.
  plverdict(p, dur) {
    if (p < 0.08) {
      const t = ease(p / 0.08);
      return { weapon: lerp(-58, 160, t), arm: lerp(48, 66, t), tilt: 0.06 * t, rig: (r) => { r.squat = 2 * t; wideLegs(r); r.backArm = [2, 0]; } };
    }
    if (p < 0.4) {
      const breath = Math.sin(p * dur * 6) * 0.3;
      // (The blade planted point-down out in front, her hand high on the pommel, so it stays in sight.)
      return { weapon: 160, arm: 66, tilt: 0.08, lunge: breath, rig: (r) => { r.squat = 3; r.frontLeg = [2.5, 0, 6]; r.backLeg = [-2, 1, -16]; r.backArm = [2, 1]; r.eyes = 'blink'; } };
    }
    if (p < 0.55) {
      const t = ease(seg(p, 0.4, 0.55));
      return { weapon: lerp(160, 264, t), arm: lerp(66, 40, t), lift: 10 * t, tilt: lerp(0.08, -0.08, t), rig: (r) => { r.frontLeg = [1.5, -1, 4]; r.backLeg = [-2, -1, -6]; r.air = t > 0.3; r.backArm = [-2, -4]; r.hairLift = -1; r.cape = -3; } };
    }
    const t = ease(seg(p, 0.55, 0.66));
    const settle = ease(seg(p, 0.78, 1));
    return {
      weapon: lerp(-96, -282, t) + 24 * settle, arm: lerp(40, 56, t) - 8 * settle, lift: 10 * (1 - t), lunge: 6 * t * (1 - 0.5 * settle), tilt: lerp(-0.08, -0.12, t) * (1 - settle), trail: p < 0.72,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.1 - 0.3 * settle); r.backArm = [-5, -4]; strikeFace(r); r.hairLift = -1; r.cape = -4; },
    };
  },

  // Crimson Eclipse: he hauls the axe back and hurls it spinning round him in a great circle that
  // drags them in, bracing and turning to follow it; catches it, leaps up against the blood moon
  // with it raised behind him while a giant axe of fire forms over him, and smashes straight down
  // (lands at 0.68).
  bkeclipse(p, dur) {
    if (p < 0.06) {
      const t = ease(p / 0.06);
      return { weapon: lerp(-52, -110, t), arm: lerp(46, 34, t), tilt: -0.15 * t, rig: (r) => { r.squat = 1; wideLegs(r); r.tx = -1; r.backArm = [3, -1]; r.hairLift = -1; } };
    }
    if (p < 0.42) {
      const u = seg(p, 0.06, 0.42);
      const turn = Math.cos(u * Math.PI * 2);
      const shake = Math.sin(p * dur * 60) * 0.4;
      return {
        weapon: 90, arm: lerp(60, 50, u), thrown: 1, lunge: shake, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.05,
        rig: (r) => { r.squat = 2; wideLegs(r); r.backArm = [-5, -3]; strikeFace(r); r.hairLift = -1; r.cape = -3; },
      };
    }
    if (p < 0.62) {
      const catchT = ease(seg(p, 0.42, 0.47));
      const up = ease(seg(p, 0.47, 0.56));
      const shake = Math.sin(p * dur * 70) * 0.6 * up;
      return {
        weapon: lerp(90, 250, catchT) + 40 * up, arm: lerp(50, 40, catchT), lift: 36 * up, lunge: shake, tilt: -0.18 * up,
        rig: (r) => { if (up > 0.1) tuck(r); else { r.squat = 2; wideLegs(r); } r.backArm = [-1, -5]; r.hairLift = -1; r.cape = -3; strikeFace(r); },
      };
    }
    const t = easeIn(seg(p, 0.62, 0.68));
    const settle = ease(seg(p, 0.74, 1));
    return {
      weapon: lerp(290, 520, ease(seg(p, 0.62, 0.67))) - 10 * settle, arm: lerp(40, 40, t) - 8 * settle, lift: 36 * (1 - t), lunge: 4 * t, tilt: lerp(-0.18, 0.3, t) * (1 - settle), trail: p < 0.72,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.backArm = [-4, 1]; strikeFace(r); r.cape = -4; },
    };
  },

  // ---------- The warrior paths' own versions of the Warrior's skills (data/path-skills.js) ----------





  // ---------- The Paladin's own greatsword forms (a holy knight: measured, upright, solemn) ----------
  // Replacing the Warrior's swings she used to borrow. Steadier than the Warrior: planted feet,
  // held salutes, blows that come down like verdicts; every one keeps the fist at the chest.

  // Oath Cut: the blade swung off the shoulder out level in a knight's salute, held a beat, then
  // brought down in one firm, upright chop.
  ploath(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(-58, 84, t), arm: lerp(48, 56, t), tilt: -0.04 * t, rig: (r) => { r.frontLeg = [1.5, 0, 0]; r.backLeg = [-2, 0, -2]; r.backArm = [q(-1 * t), q(-2 * t)]; } };
    }
    const t = easeIn(seg(p, 0.36, 0.48));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(84, 152, t) - 14 * settle, arm: lerp(56, 40, t), lunge: 4 * t * (1 - 0.5 * settle), tilt: 0.12 * t * (1 - settle), trail: p > 0.34 && p < 0.6,
      rig: (r) => { r.tx = 1; r.squat = t >= 1 && settle < 0.5 ? 1 : 0; lungeLegs(r, 0.8); r.backArm = [-2, -1]; if (t > 0) strikeFace(r); },
    };
  },

  // Dawn Step: a long gliding step with the blade trailing low behind her, then it sweeps under
  // and up in front as she arrives, like the sun coming up.
  pldawn(p) {
    if (p < 0.34) {
      const t = ease(p / 0.34);
      return { weapon: lerp(-58, -128, t), arm: lerp(48, 30, t), lunge: 4 * t, tilt: 0.08 * t, rig: (r) => { r.tx = 1; lungeLegs(r, 1.2); r.backArm = [-2, -2]; r.cape = -3; } };
    }
    const t = ease(seg(p, 0.34, 0.52));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(-128, -276, t) + 36 * settle, arm: lerp(30, 54, t) - 6 * settle, lunge: 4 + 4 * t * (1 - 0.6 * settle), lift: 2 * bump(p, 0.34, 0.7), tilt: lerp(0.08, -0.06, t) * (1 - settle), trail: p < 0.62,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1 - 0.3 * settle); r.backArm = [-3, -3]; strikeFace(r); r.cape = -3; },
    };
  },

  // Halo Turn: she turns her back with the blade held low behind her, and as she turns round
  // again it comes round with her, level, in a wide ring.
  plhalo(p) {
    const u = ease(seg(p, 0.05, 0.62));
    const settle = ease(seg(p, 0.72, 1));
    const turn = Math.cos(u * Math.PI * 2);
    return {
      weapon: lerp(-58, 92, ease(seg(p, 0, 0.12))) + 360 * u + 50 * settle, arm: lerp(48, 52, u) - 8 * settle, lift: 3 * bump(p, 0.1, 0.65), lunge: 3 * u,
      orbit: true, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.06 * (1 - settle), trail: p > 0.2 && p < 0.66,
      rig: (r) => { r.tx = 1; r.frontLeg = [1.5, 0, 2]; r.backLeg = [-2.5, 0, -4]; r.backArm = [-3, -1]; r.cape = -3; if (u > 0.5) strikeFace(r); },
    };
  },

  // Lance of Dawn: the blade on her shoulder lowers to point straight ahead like a couched
  // lance as she drives forward behind it, and holds there, steady.
  pllance(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(-58, 30, t), arm: lerp(48, 34, t), lunge: -3 * t, tilt: -0.06 * t, rig: (r) => { r.squat = 1; wideLegs(r); r.tx = -1; r.backArm = [2, -1]; } };
    }
    const t = ease(seg(p, 0.3, 0.44));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(30, 90, t) + 30 * settle, arm: lerp(34, 50, t) - 8 * settle, lunge: lerp(-3, 12, t) * (1 - 0.6 * settle), tilt: 0.14 * t * (1 - settle), trail: p < 0.5,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.4 - 0.5 * settle); r.backArm = [-4, -1]; strikeFace(r); r.cape = -4; },
    };
  },

  // Crusader's Fall (a finisher): she leaps straight up with the blade turned point-down beneath
  // her, and drops onto them, planting it in the ground like a banner; she lands kneeling by it.
  plfall(p) {
    if (p < 0.4) {
      const crouch = ease(seg(p, 0, 0.1));
      const up = ease(seg(p, 0.1, 0.4));
      return {
        weapon: lerp(-58, -182, ease(seg(p, 0.05, 0.36))), arm: lerp(48, 20, up), lift: 18 * up,
        rig: (r) => { if (up > 0.15) tuck(r); else { r.squat = 2 * crouch; wideLegs(r); } r.backArm = [2, -1]; r.hairLift = up > 0.2 ? -1 : 0; r.cape = up > 0.2 ? -3 : 0; },
      };
    }
    const t = easeIn(seg(p, 0.4, 0.55));
    const settle = ease(seg(p, 0.75, 1));
    return {
      weapon: -182, arm: lerp(20, 12, t), lift: 18 * (1 - t), lunge: 2 * t, tilt: 0.06 * t * (1 - settle),
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 2; r.frontLeg = [2.5, 0, 6]; r.backLeg = [-2, 1, -16]; } r.backArm = [2, 1]; strikeFace(r); r.cape = t < 1 ? -3 : 0; },
    };
  },

  // Sunrise Judgment (a finisher): she kneels with the blade on her shoulder and bows her head,
  // a long held beat; then rises and swings it from behind her, down under and up in front in one
  // huge rising arc, and holds it out high toward them.
  plsunrise(p) {
    if (p < 0.42) {
      const t = ease(p / 0.2);
      const hold = Math.sin(p * 50) * 0.3 * ease(seg(p, 0.2, 0.42));
      return { weapon: lerp(-58, -96, t), arm: lerp(48, 40, t), tilt: 0.1 * t, lunge: hold, rig: (r) => { r.squat = 3; r.frontLeg = [2.5, 0, 6]; r.backLeg = [-2, 1, -16]; r.backArm = [2, 0]; r.eyes = 'blink'; } };
    }
    const t = ease(seg(p, 0.42, 0.62));
    const settle = ease(seg(p, 0.8, 1));
    return {
      weapon: lerp(-96, -282, t) + 30 * settle, arm: lerp(40, 58, t) - 10 * settle, lift: 5 * bump(p, 0.42, 0.85), lunge: 6 * t * (1 - 0.5 * settle), tilt: lerp(0.1, -0.12, t) * (1 - settle), trail: p < 0.7,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.1 - 0.3 * settle); r.backArm = [-5, -4]; strikeFace(r); r.hairLift = -1; r.cape = -4; },
    };
  },

  // In the air: an oath chop, the blade out level, then down (both air steps).
  plaircut(p) {
    const out = ease(seg(p, 0, 0.3));
    const t = easeIn(seg(p, 0.32, 0.46));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(-58, 86, out) + 66 * t - 20 * settle, arm: lerp(46, 54, out) - 10 * t, tilt: 0.1 * t * (1 - settle), trail: p > 0.3 && p < 0.6,
      rig: (r) => { tuck(r); r.backArm = [-2, -2]; r.cape = -3; if (t > 0) strikeFace(r); },
    };
  },

  // The air dive: the blade turned point-down beneath her, dropping on them like a banner planted.
  pldive(p) {
    const turn = ease(seg(p, 0, 0.3));
    return {
      weapon: lerp(-58, -182, turn), arm: lerp(46, 18, turn), tilt: 0.05 * turn,
      rig: (r) => { tuck(r); r.backArm = [2, -1]; r.hairLift = -1; r.cape = -3; if (turn > 0.8) strikeFace(r); },
    };
  },

  // ---------- The Berserker's own command moves ----------
  // In the air: he pitches forward into a wild overhead hack, the axe from behind his back.
  bkairchop(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(-52, -100, t), arm: lerp(46, 40, t), tilt: -0.2 * t, rig: (r) => { tuck(r); r.backArm = [2, -4]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.3, 0.46));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(-100, 165, t) - 25 * settle, arm: lerp(40, 38, t) - 6 * settle, tilt: lerp(-0.2, 0.3, t) * (1 - 0.7 * settle), trail: p < 0.6,
      rig: (r) => { tuck(r); r.backArm = [-4, 1]; strikeFace(r); r.hairLift = -1; r.cape = -4; },
    };
  },

  // The air dive: the axe hauled up behind him, then he drops with it driven down in front.
  bkdive(p) {
    const cock = ease(seg(p, 0, 0.22));
    const drive = ease(seg(p, 0.22, 0.38));
    return {
      weapon: lerp(lerp(-52, -100, cock), 160, drive), arm: lerp(lerp(46, 40, cock), 28, drive), tilt: lerp(-0.18 * cock, 0.2, drive), trail: drive > 0 && drive < 1,
      rig: (r) => { tuck(r); r.backArm = [-3, -3]; r.hairLift = -1; if (drive > 0) strikeFace(r); r.cape = -4; },
    };
  },

  // Gore (running): he drops his head and plows in shoulder-first with the axe held out wide,
  // then hacks it across in front of him as he hits.
  bkgore(p) {
    if (p < 0.4) {
      const t = ease(p / 0.4);
      return { weapon: lerp(-52, -78, t), arm: lerp(46, 34, t), tilt: 0.3 * t, lunge: 3 * t, rig: (r) => { r.squat = 2; r.tx = 2; lungeLegs(r, 1.5); r.backArm = [3, 1]; r.cape = -4; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.4, 0.56));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(-78, 128, t) - 15 * settle, arm: lerp(34, 52, t) - 10 * settle, tilt: 0.3 * (1 - settle), lunge: 3 + 7 * t * (1 - 0.6 * settle), trail: p < 0.66,
      rig: (r) => { r.squat = settle < 0.5 ? 2 : 1; r.tx = 2; lungeLegs(r, 1.5 - 0.5 * settle); r.backArm = [-4, 0]; strikeFace(r); r.cape = -4; },
    };
  },

  // ---------- The Warrior's alternate combo swings (see PATH_VARIANTS in world/melee.js) ----------
  // Each stands in for a step of his combo now and then, so the string keeps changing. They're
  // played big, for power (the player asked for exaggerated, fun swings): deep crouches, long
  // lunges, hard leans and high hops. Never by squashing or stretching the figure, though: the
  // power is in the pose, the reach and the timing (quick ones snap, heavy ones hold the wind-up).

  // A wide sweep at hip height: coil hard with the shoulders turned away and the blade trailing flat
  // behind, then unwind and rip it level through everything in front. Lands at about 0.45.
  sweep(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(25, -105, t), arm: lerp(60, 72, t), tilt: -0.14 * t, lunge: -5 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.tx = -1; r.backArm = [3, 0]; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.3, 0.52));
    const settle = ease(seg(p, 0.64, 1));
    return {
      weapon: lerp(-105, 118, t) - 55 * settle, arm: lerp(72, 100, t) - 25 * settle, lunge: lerp(-5, 10, t) * (1 - settle * 0.6), tilt: 0.18 * t * (1 - settle), trail: p < 0.66,
      rig: (r) => { r.tx = 2; r.squat = settle < 0.5 ? 2 : 1; lungeLegs(r, 1.3); r.backArm = [-5, 0]; r.cape = -4; r.hairLift = -1; strikeFace(r); },
    };
  },

  // A spinning backhand: whip all the way round on the front foot with the blade low, hopping off
  // the ground, and come out of the turn cutting up and over. Lands at about 0.55.
  spinback(p) {
    if (p < 0.45) {
      const a = ease(p / 0.45);
      const turn = Math.cos(a * Math.PI * 2);
      return {
        weapon: lerp(40, 150, a), arm: lerp(60, 30, a), orbit: true, turn: Math.sign(turn || 1), lift: 6 * bump(p, 0.05, 0.45), tilt: -0.08 * a,
        rig: (r) => { r.squat = 1; wideLegs(r); r.backArm = [-4, -3]; r.hairLift = -1; r.cape = -5; },
      };
    }
    const t = ease(seg(p, 0.45, 0.64));
    const back = ease(seg(p, 0.74, 1));
    return {
      weapon: lerp(150, -75, t) + 100 * back, arm: lerp(30, 176, t) - 114 * back, lunge: 7 * t * (1 - back), lift: 3 * bump(p, 0.45, 0.8), tilt: -0.16 * t * (1 - back), trail: p < 0.74,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.1); r.backArm = [-4, -3]; r.hairLift = -1; strikeFace(r); },
    };
  },

  // A shoulder check: drop the blade low at the side, sink deep, then slam the shoulder into them
  // in a short, brutal shove, and rock back. Lands at about 0.42.
  shove(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(25, 135, t), arm: lerp(60, 28, t), lunge: -6 * t, tilt: -0.16 * t, rig: (r) => { r.squat = t > 0.4 ? 3 : 1; wideLegs(r); r.tx = -1; r.backArm = [3, -1]; } };
    }
    const t = ease(seg(p, 0.3, 0.4));
    const back = ease(seg(p, 0.56, 1));
    return {
      weapon: 135 - 20 * back, arm: 28 + 10 * back, lunge: lerp(-6, 16, t) * (1 - back * 0.85), tilt: lerp(-0.16, 0.42, t) * (1 - back),
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.5); r.backArm = [3, -3]; r.cape = -5; r.hairLift = -1; strikeFace(r); },
    };
  },


  // Guard spin (the Paladin): a low turn right round with the blade held out flat, light trailing
  // the edge, coming out of it into her guard, blade upright before her. Lands at 0.5.
  guardspin(p) {
    const a = ease(seg(p, 0.12, 0.62));
    const turn = Math.cos(a * Math.PI * 2);
    const set = ease(seg(p, 0.66, 1));
    return {
      weapon: lerp(95 + a * 360, 370, set), arm: lerp(lerp(60, 98, ease(seg(p, 0, 0.12))), 70, set), orbit: true, turn: Math.sign(turn || 1) * Math.max(0.35, Math.abs(turn)),
      lift: 3 * bump(p, 0.12, 0.62), tilt: -0.06 * bump(p, 0.1, 0.62), trail: p > 0.12 && p < 0.66,
      rig: (r) => { r.squat = p < 0.12 || set > 0.3 ? 1 : 2; wideLegs(r); r.backArm = set > 0.3 ? [2, -4] : [-3, -3]; r.cape -= 3 * bump(p, 0.12, 0.62); r.hairLift = p > 0.15 && p < 0.6 ? -1 : 0; if (p > 0.3 && p < 0.66) strikeFace(r); },
    };
  },

  // A kneeling stab (the Paladin): she drops onto one knee, drawing the blade back level at her
  // hip, then drives it straight out low through them as holy light flashes off the point; she
  // holds the kneel a beat and rises. Lands at 0.45.
  kneelstab(p) {
    const kneel = ease(seg(p, 0, 0.26)) * (1 - ease(seg(p, 0.76, 1)));
    const t = ease(seg(p, 0.3, 0.45));
    const back = ease(seg(p, 0.62, 1));
    return {
      weapon: 90, arm: lerp(lerp(60, 40, kneel), 92, t) - 30 * back, lunge: lerp(-2 * kneel, 10, t) * (1 - back * 0.8), tilt: lerp(-0.04, 0.16, t) * (1 - back),
      rig: (r) => {
        r.squat = kneel > 0.4 ? 3 : kneel > 0.1 ? 1 : 0;
        // One knee to the ground: the back leg folded under her, the front planted.
        r.frontLeg = [q(lerp(0.8, 3.4, kneel)), 0, Math.round(lerp(0, 8, kneel))];
        r.backLeg = [q(lerp(-0.8, -3.8, kneel)), q(lerp(0, 1.2, kneel)), Math.round(lerp(0, -60, kneel))];
        r.tx = t > 0 ? 2 : -1; r.backArm = [-3, -2]; if (t > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // ---------- Bare hands ----------

  // A haymaker: the fist wound way back, the body twisting round behind it, a huge looping punch
  // with a lunge, and a wobble on the follow-through. Lands at 0.5.
  haymaker(p) {
    if (p < 0.36) {
      const t = ease(p / 0.36);
      return { weapon: 0, arm: lerp(60, 150, t), lunge: -4 * t, tilt: -0.18 * t, rig: (r) => { r.tx = -1; r.squat = 1; wideLegs(r); r.backArm = [2, -3]; r.mouth = 'grit'; } };
    }
    const t = ease(seg(p, 0.36, 0.5));
    const wob = Math.sin(seg(p, 0.6, 1) * Math.PI * 3) * (1 - seg(p, 0.6, 1));
    const back = ease(seg(p, 0.7, 1));
    return {
      weapon: 0, arm: lerp(150, 92, t) - 30 * back, lunge: lerp(-4, 12, t) * (1 - back * 0.7), tilt: lerp(-0.18, 0.34, t) * (1 - back) + 0.08 * wob, trail: p < 0.6,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.4); r.backArm = [-4, -1]; r.hairLift = -1; strikeFace(r); },
    };
  },
  // A flying kick: a hop forward, one leg shot straight out, the other tucked, arms flung back.
  // Lands at 0.45.
  flyingkick(p) {
    const hop = Math.sin(seg(p, 0.12, 0.78) * Math.PI);
    const kick = bump(p, 0.3, 0.66);
    const land = bump(p, 0.76, 1);
    return {
      weapon: 0, arm: 40, lift: 14 * hop, lunge: 14 * ease(seg(p, 0.12, 0.6)) * (1 - 0.6 * seg(p, 0.7, 1)), tilt: -0.14 * kick,
      rig: (r) => {
        if (hop > 0.15) {
          r.air = true;
          r.frontLeg = [q(2.6 + 4 * kick), q(-5 + 2 * kick), Math.round(10 + 72 * kick)];
          r.backLeg = [-1.6, -3, -20];
        } else if (land > 0.3) { r.squat = 2; wideLegs(r); }
        r.backArm = [-5, -4]; r.hairLift = hop > 0.3 ? -1 : 0; r.cape -= 3 * hop; if (kick > 0.4) strikeFace(r);
      },
    };
  },
  // A headbutt: she leans way back, then snaps her forehead into them; a wobble, and she sees stars
  // for a beat. Lands at 0.42.
  headbutt(p) {
    const lean = ease(seg(p, 0, 0.3));
    const t = ease(seg(p, 0.3, 0.42));
    const back = ease(seg(p, 0.55, 1));
    const daze = p > 0.46 && p < 0.92;
    return {
      weapon: 0, arm: 30, lunge: (-3 * lean + 11 * t) * (1 - back * 0.8), tilt: (-0.26 * lean * (1 - t) + 0.42 * t) * (1 - back) + (daze ? 0.05 * Math.sin(p * 40) : 0),
      rig: (r) => {
        r.tx = t > 0 ? 2 : -1; lungeLegs(r, 1.1); r.backArm = t > 0 ? [-4, -2] : [2, -1]; r.hairLift = t > 0.5 && back < 0.5 ? -1 : 0;
        if (daze) { r.mouth = 'wavy'; r.face = { ...(r.face ?? {}), extra: [`orbit${Math.floor(p * 40) % 8}`] }; } else if (t > 0.3) strikeFace(r);
      },
    };
  },
  // A cartwheel kick: she throws her hands down and goes over forwards, legs scissoring over the
  // top through them, and lands back on her feet. Kicks at 0.48.
  cartwheel(p) {
    const f = ease(seg(p, 0.12, 0.84));
    const hop = Math.sin(seg(p, 0.1, 0.86) * Math.PI);
    return {
      weapon: 0, arm: 170, lift: 10 * hop, lunge: 10 * f, tilt: f * Math.PI * 2,
      rig: (r) => {
        if (hop > 0.15) {
          r.air = true;
          r.frontLeg = [3.4, -2.4, Math.round(40 + 40 * hop)];
          r.backLeg = [-3.4, -1.4, Math.round(-40 - 30 * hop)];
        } else { r.squat = p > 0.85 ? 1 : 0; wideLegs(r); }
        r.backArm = [-1, -6]; r.hairLift = -1; r.cape -= 3 * hop; if (hop > 0.5) strikeFace(r);
      },
    };
  },

  // A shield rush (the Paladin): blade held low and flat across her like a shield, a few quick
  // running steps, and her shoulder driven in behind a flare of light. Lands at 0.42.
  shieldrush(p) {
    const run = seg(p, 0.06, 0.4);
    const step = Math.sin(run * Math.PI * 4);
    const hit = ease(seg(p, 0.36, 0.44));
    const back = ease(seg(p, 0.58, 1));
    return {
      weapon: 120 - 20 * back, arm: 40 + 10 * back, lunge: (4 * run + 8 * hit) * (1 - back * 0.85), lift: run < 1 ? 1.5 * Math.abs(step) : 0, tilt: (0.18 * Math.min(1, run * 3) + 0.2 * hit) * (1 - back),
      rig: (r) => {
        if (run > 0 && run < 1) { r.frontLeg = [q(2 + 2 * step), q(-Math.max(0, step) * 2), Math.round(20 * step)]; r.backLeg = [q(-2 + 2 * step), q(-Math.max(0, -step) * 2), Math.round(20 * step)]; }
        else lungeLegs(r, 1.4);
        r.tx = 2; r.backArm = [3, -3]; r.cape = -5; r.hairLift = -1; if (hit > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },


  // A leaping chop: a big hop forward with the blade raised high in both hands, then chop straight
  // down as you land and hold the low crouch. Lands at about 0.52.
  leapchop(p) {
    if (p < 0.36) {
      const t = ease(p / 0.36);
      return { weapon: lerp(25, -75, t), arm: lerp(60, 186, t), lift: 20 * Math.sin(t * Math.PI * 0.55), lunge: 6 * t, tilt: -0.2 * t, rig: (r) => { tuck(r); r.backArm = [-1, -6]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.36, 0.5));
    const settle = ease(seg(p, 0.64, 1));
    return {
      weapon: lerp(-75, 165, t) - 25 * settle, arm: lerp(186, 40, t) + 15 * settle, lift: 20 * Math.sin(Math.PI * 0.55) * (1 - t), lunge: 6 + 5 * t, tilt: lerp(-0.2, 0.36, t) * (1 - settle), trail: p < 0.6,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.tx = 2; r.backArm = [-2, 1]; r.cape = -5; strikeFace(r); },
    };
  },


  // A flash cut: drop into a crouch with the blade held low and back, then blur forward across the
  // ground in one level cut, ending far past them with the blade swept out behind. Lands at 0.4.
  flashcut(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(25, 150, t), arm: lerp(60, 20, t), lunge: -4 * t, tilt: 0.14 * t, rig: (r) => { r.squat = 3; wideLegs(r); r.tx = -1; r.backArm = [3, 1]; } };
    }
    const t = ease(seg(p, 0.3, 0.42));
    const settle = ease(seg(p, 0.6, 1));
    return {
      weapon: lerp(150, -95, t) + 60 * settle, arm: lerp(20, 100, t) - 30 * settle, lunge: lerp(-4, 12, t) * (1 - settle * 0.7), tilt: 0.3 * (1 - settle), trail: p < 0.55,
      rig: (r) => { r.tx = 2; r.squat = settle < 0.6 ? 2 : 1; lungeLegs(r, 1.6); r.backArm = [-5, 1]; r.cape = -5; r.hairLift = -1; strikeFace(r); },
    };
  },

  // A driving stab: pull the blade right back past the hip and coil, then explode forward behind
  // the point with the whole body, far out over the front foot, and hold. Lands at about 0.42.
  drivestab(p) {
    if (p < 0.32) {
      const t = ease(p / 0.32);
      return { weapon: 95, arm: lerp(70, 30, t), lunge: -7 * t, tilt: -0.2 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.tx = -2; r.backArm = [4, -1]; } };
    }
    const t = ease(seg(p, 0.32, 0.42));
    const back = ease(seg(p, 0.6, 1));
    return {
      weapon: 92, arm: lerp(30, 110, t) - 30 * back, lunge: lerp(-7, 18, t) * (1 - back * 0.8), tilt: lerp(-0.2, 0.34, t) * (1 - back), trail: p > 0.32 && p < 0.55,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.7); r.backArm = [-5, -1]; r.cape = -5; r.hairLift = -1; strikeFace(r); },
    };
  },


  // A sky-splitter: sink deep, spring high into the air with the blade swung all the way back over
  // the head and the body arched, hang a beat at the top, then crash straight down and split the
  // ground, and hold the deep crouch. The heaviest finisher. Lands at about 0.6.
  skysplit(p) {
    if (p < 0.16) {
      const t = ease(p / 0.16);
      return { weapon: lerp(25, 60, t), arm: lerp(60, 40, t), tilt: 0.14 * t, rig: (r) => { r.squat = 3; wideLegs(r); r.backArm = [2, 2]; } };
    }
    if (p < 0.5) {
      const t = ease(seg(p, 0.16, 0.42));
      return { weapon: lerp(60, -165, t), arm: lerp(40, 192, t), lift: 30 * Math.sin(t * Math.PI * 0.55), lunge: 6 * t, tilt: -0.34 * t, rig: (r) => { tuck(r); r.backArm = [-1, -6]; r.hairLift = -1; strikeFace(r); } };
    }
    const t = easeIn(seg(p, 0.5, 0.6));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(-165, 168, t) - 20 * settle, arm: lerp(192, 36, t) + 18 * settle, lift: 30 * Math.sin(Math.PI * 0.55) * (1 - t), lunge: 6 + 6 * t, tilt: lerp(-0.34, 0.42, t) * (1 - settle), trail: p < 0.66,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.7 ? 3 : 1; wideLegs(r); } r.tx = 2; r.backArm = [3, 2]; r.cape = -6; strikeFace(r); },
    };
  },

  // A shield shove: brace low behind the guard, then drive forward shoulder and hilt first (the
  // shield of light flares at the front of it), and settle back.
  bash(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(25, 70, t), arm: lerp(60, 75, t), tilt: -0.1 * t, lunge: -3 * t, rig: (r) => { r.squat = t > 0.5 ? 2 : 1; wideLegs(r); r.backArm = [3, -2]; r.tx = -1; } };
    }
    const t = ease(seg(p, 0.3, 0.44));
    const back = ease(seg(p, 0.6, 1));
    return {
      weapon: 70, arm: lerp(75, 100, t) - 20 * back, lunge: lerp(-3, 9, t) * (1 - back * 0.8), tilt: lerp(-0.1, 0.25, t) * (1 - back), stretch: 1 - 0.05 * t * (1 - back),
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.2); r.backArm = [-4, -1]; strikeFace(r); r.cape = -3; },
    };
  },

  // Rampage: three wild cleaves, back and forth, each quicker than a normal one, then the
  // skull-splitter. The cleaves land at about 0.064, 0.227 and 0.384, the smash at 0.724.
  rampage(p) {
    if (p < 0.16) return MOVES.cleave1(p / 0.16);
    if (p < 0.32) return MOVES.cleave2((p - 0.16) / 0.16);
    if (p < 0.48) return MOVES.cleave1((p - 0.32) / 0.16);
    return MOVES.reaver((p - 0.48) / 0.52);
  },

  // Air cuts: the same slash and backhand with the legs tucked up under you.
  airslash(p) {
    const m = MOVES.slash(p);
    // (In the air the free arm balances the cut: flung back and up as the blade comes through.)
    const fling = bump(p, 0.15, 0.85);
    return { ...m, lunge: 0, rig: (r) => { m.rig?.(r); tuck(r); r.squat = 0; r.hairLift = -1; r.backArm = [q(r.backArm[0] - 3 * fling), q(r.backArm[1] - 2.5 * fling)]; } };
  },
  airslash2(p) {
    const m = MOVES.slash2(p);
    return { ...m, lift: 0, rig: (r) => { m.rig?.(r); tuck(r); r.squat = 0; r.hairLift = -1; } };
  },

  // The air finisher: a beat with the weapon cocked high, then the point driven straight down as
  // you dive (held until you land; see `landslam`).
  meteor(p) {
    const cock = ease(seg(p, 0, 0.25));
    const drive = ease(seg(p, 0.25, 0.4));
    return {
      weapon: lerp(lerp(20, -120, cock), 178, drive), arm: lerp(lerp(90, 180, cock), 30, drive), tilt: lerp(-0.18 * cock, 0.3, drive), stretch: 1 + 0.08 * drive,
      trail: drive > 0 && drive < 1,
      rig: (r) => { tuck(r); r.backArm = [-2, -5]; r.hairLift = -1; if (drive > 0) strikeFace(r); r.cape = -4; },
    };
  },

  // Touchdown from a dive: the weapon buried in the floor in a deep crouch, then rising out of it.
  landslam(p) {
    return MOVES.slam(0.46 + 0.54 * p);
  },

  // A dash attack: lean way in with the point leading and drive through the line.
  dashstab(p) {
    if (p < 0.25) {
      const t = ease(p / 0.25);
      return { weapon: 92, arm: lerp(80, 50, t), tilt: 0.1 * t, lunge: -1 * t, rig: (r) => { r.squat = 1; r.frontLeg = [4, 0, 6]; r.backLeg = [-4, 0, -12]; r.backArm = [1, -1]; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.25, 0.42));
    const back = ease(seg(p, 0.6, 1));
    return {
      weapon: 90, arm: lerp(50, 108, t) - 25 * back, tilt: lerp(0.1, 0.34, t) * (1 - back), lunge: 9 * t * (1 - back * 0.8), stretch: 1 - 0.05 * t * (1 - back),
      trail: p < 0.6,
      rig: (r) => { r.tx = 2; r.frontLeg = [5, 0, 10]; r.backLeg = [-5, 0, -16]; r.backArm = [-4, -1]; strikeFace(r); r.hairLift = -1; r.cape = -5; },
    };
  },

  // Grand Verdict (the Paladin's finisher): kneel and raise the blade to the sky, rise on the light
  // with it held high, hang a beat, then drive it down into the ground in one blow and hold the
  // crouch while the light breaks. The blow lands at about 0.66.
  verdict(p, dur) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      const shake = Math.sin(p * dur * 60) * 0.5 * t;
      return { weapon: lerp(25, -8, t), arm: lerp(60, 178, t), lunge: shake, tilt: -0.06 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.backArm = [-3, -5]; r.hairLift = -1; r.eyes = t > 0.5 ? 'blink' : undefined; } };
    }
    if (p < 0.6) {
      const t = ease(seg(p, 0.3, 0.5));
      const hang = Math.sin(seg(p, 0.5, 0.6) * Math.PI) * 1.5;
      return { weapon: lerp(-8, -150, ease(seg(p, 0.45, 0.6))), arm: 178, lift: 34 * t + hang, tilt: -0.12 * t, rig: (r) => { tuck(r); r.backArm = [-2, -5]; r.hairLift = -1; r.cape -= 3; strikeFace(r); } };
    }
    const t = easeIn(seg(p, 0.6, 0.66));
    const settle = seg(p, 0.72, 1);
    return {
      weapon: lerp(-150, 175, ease(seg(p, 0.6, 0.65))), arm: lerp(178, 30, t), lift: 35 * (1 - t), tilt: 0.25 * t * (1 - settle), trail: p < 0.7,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.backArm = [2, 2]; strikeFace(r); },
    };
  },

  // Crimson Eclipse (the Berserker's finisher): a whirlwind that spins you up into the air, a beat
  // at the top with the axe raised against the red moon, then a crash straight down. The crash
  // lands at about 0.68.
  eclipse(p, dur) {
    if (p < 0.45) {
      const a = ease(seg(p, 0, 0.45)) * 2;
      const rise = ease(seg(p, 0.05, 0.45));
      return {
        weapon: 95 + a * 360, arm: 100, orbit: true, turn: Math.sign(Math.cos(a * Math.PI * 2) || 1) * Math.max(0.35, Math.abs(Math.cos(a * Math.PI * 2))), lift: 30 * rise, trail: true,
        rig: (r) => { tuck(r); r.backArm = [-3, -3]; r.hairLift = -1; strikeFace(r); },
      };
    }
    if (p < 0.62) {
      const t = ease(seg(p, 0.45, 0.55));
      const shake = Math.sin(p * dur * 70) * 0.6;
      return { weapon: lerp(95, -125, t), arm: lerp(100, 182, t), lift: 30 + 3 * t, lunge: shake, tilt: -0.16 * t, rig: (r) => { tuck(r); r.backArm = [-1, -5]; r.hairLift = -1; strikeFace(r); } };
    }
    const t = easeIn(seg(p, 0.62, 0.68));
    const settle = seg(p, 0.74, 1);
    return {
      weapon: lerp(-125, 170, ease(seg(p, 0.62, 0.67))), arm: lerp(182, 40, t), lift: 33 * (1 - t), tilt: 0.26 * t * (1 - settle), trail: p < 0.72,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.backArm = [2, 1]; strikeFace(r); },
    };
  },

  // ---------- Paladin: upright and disciplined, the shield arm always leading ----------

  // A measured cut: the shield arm held out in front, a short draw back, then a clean diagonal
  // stroke that stops dead and holds. Lands at 0.45.
  pslash(p) {
    const m = MOVES.slash(p);
    return { ...m, tilt: m.tilt * 0.5, lunge: (m.lunge ?? 0) * 0.8, rig: (r) => { m.rig?.(r); r.backArm = [3, -1]; r.hairLift = 0; } };
  },

  // A lunging thrust past the raised shield arm, the body square behind it. Lands at 0.42.
  pthrust(p) {
    const m = MOVES.thrust(p);
    return { ...m, tilt: m.tilt * 0.6, rig: (r) => { m.rig?.(r); r.backArm = [3, -2]; } };
  },

  // Rising cut: the blade comes up from low behind in one long arc while the body rises tall onto
  // its toes, and holds high, pointing at the sky, for a beat. Lands at 0.45.
  ascend(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(40, 205, t), arm: lerp(60, 15, t), tilt: 0.05 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.backArm = [3, 0]; r.tx = 0; } };
    }
    const t = ease(seg(p, 0.3, 0.5));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(205, -10, t) + 35 * settle, arm: lerp(15, 172, t) - 100 * settle, lift: 11 * Math.sin(Math.PI * seg(p, 0.3, 0.8)), stretch: 1 + 0.05 * t * (1 - settle), tilt: -0.1 * t * (1 - settle), trail: p < 0.6,
      rig: (r) => { r.tx = 1; r.frontLeg = [2.6, 0, 2]; r.backLeg = [-2.4, 0, -4]; r.backArm = [-2, -3]; strikeFace(r); },
    };
  },

  // The smite: both hands lift the blade straight overhead, the body leaning back and holding it
  // there, then one vertical chop with a long step in that drives into a deep crouch. Lands at 0.43.
  smite(p) {
    if (p < 0.34) {
      const t = ease(p / 0.34);
      const hold = Math.sin(p * 60) * 0.3 * t;
      return { weapon: lerp(25, -12, t), arm: lerp(60, 182, t), tilt: -0.12 * t, lunge: -2 * t + hold, rig: (r) => { r.squat = 0; r.frontLeg = [1.5, 0, 0]; r.backLeg = [-2, 0, -2]; r.backArm = [1, -6]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.34, 0.44));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(-12, 155, t) - 25 * settle, arm: lerp(182, 48, t) + 15 * settle, lunge: 9 * t * (1 - 0.6 * settle), tilt: lerp(-0.12, 0.2, t) * (1 - settle), stretch: 1 + 0.06 * (t < 1 ? t : 0), trail: p < 0.55,
      rig: (r) => { r.tx = 2; if (t >= 1) { r.squat = settle < 0.5 ? 3 : 1; } lungeLegs(r, 1.3); r.backArm = [2, 1]; strikeFace(r); },
    };
  },

  // The shield slam: she sweeps the blade up flat over her head in both hands like a raised
  // shield, rises onto her toes with a little hop, then brings it crashing down flat in front of
  // her as a shield of light slams onto them, and holds the low guard. Lands at 0.5.
  shieldslam(p) {
    if (p < 0.38) {
      const t = ease(p / 0.38);
      return { weapon: lerp(25, -88, t), arm: lerp(60, 172, t), lift: 6 * bump(p, 0.12, 0.5), tilt: -0.1 * t, rig: (r) => { if (t > 0.4) tuck(r); else wideLegs(r); r.backArm = [1, -6]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.38, 0.5));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(-88, 88, t) - 50 * settle, arm: lerp(172, 70, t) - 10 * settle, lunge: 8 * t * (1 - 0.6 * settle), tilt: lerp(-0.1, 0.3, t) * (1 - settle), trail: p < 0.6,
      rig: (r) => { r.tx = 2; if (t >= 1) r.squat = settle < 0.6 ? 3 : 1; lungeLegs(r, 1.3); r.backArm = [-4, -2]; r.cape = -4; strikeFace(r); },
    };
  },

  // Hallowed Ground: the blade turned point-down and raised overhead in both hands, a rise onto the
  // toes, then driven straight down into the floor in front as she drops to one knee, and held
  // there while the light rises. Lands at 0.46.
  consecrate(p) {
    if (p < 0.38) {
      const t = ease(p / 0.38);
      return { weapon: lerp(25, 182, t), arm: lerp(60, 170, t), lift: 3 * t, stretch: 1 + 0.04 * t, tilt: -0.06 * t, rig: (r) => { r.frontLeg = [1.5, 0, 0]; r.backLeg = [-1.5, 0, 0]; r.backArm = [1, -6]; r.hairLift = -1; } };
    }
    const t = easeIn(seg(p, 0.38, 0.46));
    const up = ease(seg(p, 0.86, 1));
    return {
      weapon: 180, arm: lerp(170, 95, t) - 30 * up, lift: 3 * (1 - t), lunge: 3 * t * (1 - up), tilt: 0.12 * t * (1 - up),
      rig: (r) => { if (t >= 1 && up < 0.6) { r.squat = 3; r.frontLeg = [3.5, 0, 6]; r.backLeg = [-3, 2, -30]; r.eyes = 'blink'; } else wideLegs(r); r.backArm = [3, -1]; r.tx = 1; },
    };
  },

  // A knight's salute: the blade raised upright before the face, the free hand over the heart,
  // eyes closed, rising a little on the light.
  salute(p) {
    const k = ease(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.85, 1)));
    return {
      weapon: lerp(25, -2, k), arm: lerp(60, 128, k), lift: 2 * k, tilt: -0.04 * k,
      rig: (r) => { r.backArm = [q(3 * k), q(-3 * k)]; r.frontLeg = [1.5, 0, 0]; r.backLeg = [-1.5, 0, 0]; if (k > 0.5) r.eyes = 'blink'; r.cape -= 1; },
    };
  },

  // ---------- Berserker: wild, twisting, everything thrown into each swing ----------

  // The cleave: the whole body winds up away from the target with the axe far behind, then
  // unwinds in a huge horizontal sweep that over-rotates and drags him forward. Lands at 0.4.
  cleave1(p) {
    if (p < 0.3) {
      const t = ease(p / 0.3);
      return { weapon: lerp(25, -120, t), arm: lerp(60, 150, t), turn: lerp(1, 0.84, t), tilt: -0.16 * t, lunge: -3 * t, rig: (r) => { r.squat = 1 + Math.round(t); wideLegs(r); r.tx = -1; r.backArm = [-3, -2]; r.hairLift = -1; } };
    }
    const t = ease(seg(p, 0.3, 0.42));
    const over = ease(seg(p, 0.42, 0.6));
    const settle = ease(seg(p, 0.7, 1));
    return {
      weapon: lerp(-120, 100, t) + 60 * over - 50 * settle, arm: lerp(150, 92, t) - 20 * over + 10 * settle, turn: lerp(0.84, 1, t),
      lunge: 10 * t * (1 - 0.6 * settle), tilt: lerp(-0.16, 0.24, t) * (1 - settle), trail: p < 0.65,
      rig: (r) => { r.tx = 2; lungeLegs(r, 1.4); r.squat = settle < 0.5 ? 2 : 1; r.backArm = [-4, -1]; strikeFace(r); r.hairLift = -1; r.cape = -4; },
    };
  },

  // The return cleave: from low in front, a rising backhand that hauls the axe up and over the
  // shoulder, the body twisting the other way with a hop. Lands at 0.42.
  cleave2(p) {
    if (p < 0.28) {
      const t = ease(p / 0.28);
      return { weapon: lerp(100, 170, t), arm: lerp(80, 30, t), turn: lerp(1, 0.86, t), tilt: 0.14 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.backArm = [2, 1]; r.tx = 1; } };
    }
    const t = ease(seg(p, 0.28, 0.44));
    const settle = ease(seg(p, 0.66, 1));
    return {
      weapon: lerp(170, -80, t) + 90 * settle, arm: lerp(30, 178, t) - 110 * settle, turn: lerp(0.86, 1, t), lift: 6 * bump(p, 0.3, 0.75), lunge: 5 * t * (1 - settle),
      tilt: -0.16 * t * (1 - settle), trail: p < 0.62,
      rig: (r) => { r.tx = 1; if (p < 0.7) tuck(r); else wideLegs(r); r.backArm = [-3, -4]; strikeFace(r); r.hairLift = -1; },
    };
  },

  // A low whirl: dropping into a crouch, leaning in, the axe sweeping all the way round at knee
  // height. Lands at 0.5.
  gyre(p) {
    const a = ease(seg(p, 0.12, 0.8));
    return {
      weapon: 110 + a * 360, arm: 95, orbit: true, turn: Math.sign(Math.cos(a * Math.PI * 2) || 1) * Math.max(0.35, Math.abs(Math.cos(a * Math.PI * 2))), tilt: 0.2 * bump(p, 0.05, 0.95), trail: p > 0.12 && p < 0.85,
      rig: (r) => { r.squat = p < 0.08 || p > 0.9 ? 1 : 3; wideLegs(r); r.backArm = [-4, -2]; r.hairLift = -1; strikeFace(r); r.cape = -4; },
    };
  },

  // The skull-splitter: a deep crouch, a leap with the axe swung all the way back behind the head
  // and the body arched, then a crash straight down into a crater and a long held crouch.
  // Lands at 0.47.
  reaver(p) {
    if (p < 0.18) {
      const t = ease(p / 0.18);
      return { weapon: lerp(25, 60, t), arm: lerp(60, 40, t), tilt: 0.1 * t, rig: (r) => { r.squat = 3; wideLegs(r); r.backArm = [2, 2]; } };
    }
    if (p < 0.4) {
      const t = ease(seg(p, 0.18, 0.4));
      return { weapon: lerp(60, -160, t), arm: lerp(40, 188, t), lift: 20 * Math.sin(t * Math.PI * 0.6), tilt: -0.28 * t, stretch: 1 + 0.06 * t, rig: (r) => { tuck(r); r.backArm = [-1, -6]; r.hairLift = -1; strikeFace(r); } };
    }
    const t = easeIn(seg(p, 0.4, 0.47));
    const settle = ease(seg(p, 0.66, 1));
    return {
      weapon: lerp(-160, 148, t) - 20 * settle, arm: lerp(188, 44, t) + 15 * settle, lift: 16 * (1 - t), tilt: lerp(-0.28, 0.32, t) * (1 - settle), stretch: t < 1 ? 1.1 : 1, lunge: 4 * t,
      trail: p < 0.55,
      rig: (r) => { if (t < 1) tuck(r); else { r.squat = settle < 0.6 ? 3 : 1; wideLegs(r); } r.backArm = [3, 2]; strikeFace(r); },
    };
  },

  // The axe hurl: he winds the axe back, then flings it out at the full length of his arm and lets
  // it drag him round twice, a wide whirl of steel all round him, and staggers out of it still
  // turning. Its two passes land at about 0.42 and 0.68.
  axehurl(p) {
    if (p < 0.22) {
      const t = ease(p / 0.22);
      return { weapon: lerp(25, -60, t), arm: lerp(60, 120, t), tilt: -0.14 * t, lunge: -3 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.tx = -1; r.backArm = [-3, -2]; r.hairLift = -1; } };
    }
    const a = ease(seg(p, 0.22, 0.84));
    const settle = ease(seg(p, 0.84, 1));
    const c = Math.cos(a * Math.PI * 4);
    return {
      weapon: -60 + a * 720 + 30 * settle, arm: 98 - 30 * settle, orbit: true, turn: Math.sign(c || 1) * Math.max(0.35, Math.abs(c)),
      lunge: 6 * a * (1 - settle * 0.5), lift: 3 * bump(p, 0.3, 0.8), tilt: -0.1 * bump(p, 0.22, 0.9) + 0.12 * settle * (1 - settle), trail: p > 0.24 && p < 0.86,
      rig: (r) => { r.tx = 1; wideLegs(r); r.squat = p > 0.86 ? 2 : 1; r.backArm = [-5, -3]; r.hairLift = -1; r.cape = -5; strikeFace(r); },
    };
  },

  // The body slam: a deep crouch, a leap up and forward with the axe flung back out of the way,
  // the body turning sideways in the air, then a crash down shoulder first into the ground that
  // throws everything round him off its feet, and he heaves himself back up. Lands at 0.55.
  bodyslam(p) {
    if (p < 0.2) {
      const t = ease(p / 0.2);
      return { weapon: lerp(25, 120, t), arm: lerp(60, 30, t), tilt: 0.16 * t, rig: (r) => { r.squat = 3; wideLegs(r); r.backArm = [3, 2]; r.tx = -1; } };
    }
    if (p < 0.55) {
      const t = ease(seg(p, 0.2, 0.46));
      const fall = easeIn(seg(p, 0.46, 0.55));
      return {
        weapon: lerp(120, -120, t), arm: lerp(30, 150, t), lift: 26 * Math.sin(t * Math.PI * 0.6) * (1 - fall), lunge: 4 + 12 * t + 4 * fall, tilt: lerp(0, -0.3, t) + 0.95 * fall,
        rig: (r) => { tuck(r); r.backArm = [5, -1]; r.hairLift = -1; r.cape = -6; strikeFace(r); },
      };
    }
    const up = ease(seg(p, 0.7, 1));
    return {
      weapon: -120 + 150 * up, arm: 150 - 90 * up, lunge: 20 - 8 * up, tilt: 0.95 * (1 - up), lift: 0,
      rig: (r) => { r.squat = up < 0.6 ? 3 : 1; wideLegs(r); r.tx = 2; r.backArm = [-4, 2]; r.cape = -4; if (up < 0.3) r.eyes = 'blink'; else strikeFace(r); },
    };
  },

  // The drag-and-rip: the axe dropped point first onto the ground behind him and dragged along it
  // as he charges, throwing sparks, then torn up out of the ground in one huge uppercut that lifts
  // him off his feet, and he lands with it high over his shoulder. Lands at 0.5.
  dragrise(p) {
    if (p < 0.16) {
      const t = ease(p / 0.16);
      return { weapon: lerp(25, 215, t), arm: lerp(60, 18, t), tilt: 0.1 * t, lunge: -2 * t, rig: (r) => { r.squat = 2; wideLegs(r); r.tx = -1; r.backArm = [2, 1]; } };
    }
    if (p < 0.42) {
      const t = seg(p, 0.16, 0.42);
      const run = Math.sin(t * Math.PI * 6);
      return {
        weapon: 215 + 4 * run, arm: 18, lunge: lerp(-2, 10, t), tilt: 0.28, lift: Math.abs(run) * 1.5,
        rig: (r) => { r.squat = 2; r.frontLeg = [q(3 * run), 0, 6 * run]; r.backLeg = [q(-3 * run), 0, -6 * run]; r.tx = 2; r.backArm = [-4, -2]; r.hairLift = -1; r.cape = -5; },
      };
    }
    const t = ease(seg(p, 0.42, 0.54));
    const settle = ease(seg(p, 0.72, 1));
    return {
      weapon: lerp(215, -20, t) + 30 * settle, arm: lerp(18, 182, t) - 70 * settle, lift: 18 * bump(p, 0.44, 0.86), lunge: 10 + 6 * t * (1 - settle), tilt: lerp(0.28, -0.3, t) * (1 - settle), trail: p < 0.7,
      rig: (r) => { if (p > 0.48 && p < 0.82) tuck(r); else wideLegs(r); r.tx = 2; r.backArm = [-4, -5]; r.hairLift = -1; r.cape = -6; strikeFace(r); },
    };
  },

  // A war roar: hunched low gathering it in, then reared back with the axe thrust up one-handed,
  // the whole body shaking.
  warroar(p) {
    const hunch = ease(seg(p, 0, 0.25));
    const rear = ease(seg(p, 0.25, 0.4));
    const calm = seg(p, 0.85, 1);
    const shake = Math.sin(p * 120) * 1.1 * rear * (1 - calm);
    return {
      weapon: lerp(lerp(25, 80, hunch), -20, rear), arm: lerp(lerp(60, 40, hunch), 175, rear), lunge: shake, tilt: lerp(0.18 * hunch, -0.18, rear) * (1 - calm), lift: 2 * rear * (1 - calm),
      rig: (r) => { r.squat = rear < 0.5 ? 2 : 0; wideLegs(r); r.backArm = rear > 0.3 ? [-4, -5] : [2, 2]; r.hairLift = -1; r.mouth = 'open'; },
    };
  },

  // ---------- The Moon Moth (docs/design/moon-moth.md) ----------
  // A night thief with a dagger in each hand: light, quick and low, on the balls of her feet, the
  // daggers held as equipped (the off hand's follows that forearm, render/hero.js). Her cuts are
  // flicks and spins that stay under her face; her big moves open her arms wide like wings. Blade
  // angles: 110 her guard (point forward and a little down), 90 level ahead, 0 straight up, 180
  // point-down. Arm: 40 her guard, 90 level ahead; past 135 it passes behind her head.

  // Flick (opener, cuts at ~0.45): the dagger drawn back low by her hip as she turns her shoulder
  // away, then whipped forward and up across her body at chest height, her free hand flung back;
  // a skip forward on the balls of her feet, and back to guard.
  mmflick(p) {
    const bs = bump(p, 0.5, 0.8);
    const cock = soft(seg(p, 0, 0.3));
    const flick = ease(seg(p, 0.32, 0.48));
    const over = bump(p, 0.44, 0.66);
    const back = soft(seg(p, 0.62, 1));
    return {
      weapon: lerp(lerp(110, 208, cock), 72, flick) - 12 * over + 38 * back, arm: lerp(lerp(40, 6, cock), 92, flick) + 6 * over - 52 * back,
      lunge: -2 * cock * (1 - flick) + 5 * flick * (1 - back), tilt: -0.09 * cock * (1 - flick) + 0.12 * flick * (1 - back) + 0.03 * over, trail: flick > 0 && p < 0.62,
      rig: (r) => {
        r.squat = q(1.2 * cock * (1 - flick));
        danceLegs(r, [cock * (1 - flick), [2.2, -0.6, 6], [-3, 0, -10]], [flick * (1 - back), [4, 0, 6], [-3.6, -1, -16]]);
        r.backArm = [q(lerp(lerp(0, 2.5, cock), -4.5, flick) * (1 - back) + 10 * bs), q(lerp(lerp(0, -1, cock), -3, flick) * (1 - back) + 2 * bs)];
        r.tx = q(lerp(-0.8 * cock, 1.6, flick) * (1 - back));
        r.hairLift = flick > 0.2 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.75));
        if (flick > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Twin stabs (opener, at ~0.3 and ~0.64): the front dagger driven straight out, pulled back as
  // the off hand's drives out past it, her shoulders turning with each, a quick two-step in.
  mmtwin(p) {
    const s1 = ease(seg(p, 0.12, 0.3));
    const r1 = soft(seg(p, 0.34, 0.5));
    const s2 = ease(seg(p, 0.46, 0.64));
    const back = soft(seg(p, 0.72, 1));
    const out1 = s1 * (1 - r1);
    const out2 = s2 * (1 - back);
    return {
      weapon: 110 - 20 * s1 * (1 - back), arm: lerp(40, 88, out1) - 8 * out2,
      lunge: 4 * out1 + 5 * out2 - 1 * bump(p, 0, 0.12), tilt: 0.1 * out1 + 0.12 * out2,
      rig: (r) => {
        danceLegs(r, [out1, [3.6, 0, 4], [-3, 0, -10]], [out2, [4.4, 0, 6], [-3.6, -1, -16]]);
        r.backArm = [q(lerp(1.5 * out1 * -1, 7.5, out2)), q(-1 - 0.5 * out2)];
        r.tx = q(1.2 * out1 + 1.8 * out2);
        r.cape = Math.round(-2 * bump(p, 0.12, 0.4) - 3 * bump(p, 0.46, 0.8));
        if (out1 > 0.4 || out2 > 0.4) strikeFace(r);
      },
    };
  },

  // Pirouette (second, cuts at ~0.34 and ~0.66): up onto her toes, both arms flung out level with
  // the daggers point-out, and one full turn cutting all round her, hair and cape flying; she comes
  // out of it low, back on guard.
  mmspin(p) {
    const rise = soft(seg(p, 0, 0.18));
    const u = soft(seg(p, 0.18, 0.78));
    const down = soft(seg(p, 0.78, 1));
    const turn = Math.cos(u * Math.PI * 2);
    const open = rise * (1 - down);
    return {
      weapon: lerp(110, 96, open) + 360 * u, arm: lerp(40, 84, open), lift: 3 * Math.sin(Math.PI * u) + 1.2 * rise * (1 - u),
      lunge: 4 * u * (1 - 0.5 * down), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)),
      tilt: 0.04 * open, trail: u > 0.05 && u < 0.95,
      rig: (r) => {
        danceLegs(r, [open, [1.2, -1.6, 10], [-0.8, -2, -12]], [down * (1 - seg(p, 0.92, 1)), [3.2, 0, 6], [-3.4, 0, -12]]);
        r.backArm = [q(-5.5 * open), q(-3.5 * open)];
        r.squat = q(1.2 * down * (1 - seg(p, 0.9, 1)));
        r.hairLift = u > 0.1 && u < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.18, 0.85));
        if (u > 0.15 && down < 0.5) strikeFace(r);
      },
    };
  },

  // Rising hook (second, at ~0.46): she dips low with the dagger hanging back past her knee, then
  // rips it up through them in a rising cut that pops her off her toes, the free hand sweeping up
  // after it, and drops back onto guard.
  mmhook(p) {
    const bs = bump(p, 0.56, 0.84);
    const dip = soft(seg(p, 0, 0.3));
    const rip = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(110, 200, dip), 12, rip) + 98 * back, arm: lerp(lerp(40, 14, dip), 112, rip) - 72 * back,
      lift: 4 * bump(p, 0.36, 0.78), lunge: 1.5 * dip * (1 - rip) + 4 * rip * (1 - back), tilt: 0.1 * dip * (1 - rip) - 0.08 * rip * (1 - back), trail: rip > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2.4 * dip * (1 - rip));
        danceLegs(r, [dip * (1 - rip), [3.6, 0, 6], [-3.6, 0, -12]], [rip * (1 - back), [2.2, -2, 10], [-2, -2.4, -18]]);
        r.backArm = [q(lerp(lerp(0, 2, dip), -3, rip) * (1 - back) + 10 * bs), q(lerp(lerp(0, 1, dip), -6, rip) * (1 - back) + 4 * bs)];
        r.tx = q(lerp(0.6 * dip, 1.4, rip) * (1 - back));
        r.hairLift = rip > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.8));
        if (rip > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Wings (finisher, cuts at ~0.56): both daggers crossed in front of her chest, shoulders hunched,
  // eyes down while the moths gather; then she throws both arms wide like wings opening, the front
  // dagger sweeping out and down in one great cut, rising up on her toes; she lands in a wide stance
  // with her arms still open, breathes, and folds back to guard.
  mmwings(p) {
    const fold = soft(seg(p, 0, 0.3));
    const hold = seg(p, 0.3, 0.46);
    const open = ease(seg(p, 0.46, 0.6));
    const keep = 1 - soft(seg(p, 0.74, 1));
    const shiver = Math.sin(hold * Math.PI * 6) * bump(p, 0.3, 0.46);
    return {
      weapon: lerp(lerp(110, 62, fold) + 2 * shiver, 176, open) + (110 - 176) * (1 - keep), arm: lerp(lerp(40, 48, fold), 104, open) + (40 - 104) * (1 - keep),
      lift: 1.5 * fold * (1 - open) + 3 * bump(p, 0.48, 0.74), lunge: -1.5 * fold * (1 - open) + 5 * open * keep,
      tilt: 0.06 * fold * (1 - open) - 0.06 * open * keep, trail: open > 0 && p < 0.7,
      rig: (r) => {
        r.squat = q(1.4 * fold * (1 - open) + 1.6 * bump(p, 0.62, 0.9));
        danceLegs(r, [fold * (1 - open), [1.6, 0, 4], [-1.6, 0, -4]], [open * keep, [4.2, 0, 8], [-4.4, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, 5, fold), -7, open) * (open > 0 ? keep : 1)), q(lerp(lerp(0, -3, fold), -6, open) * (open > 0 ? keep : 1))];
        r.tx = q(lerp(0.4 * fold, 1, open) * keep);
        if (hold > 0 && open < 0.2) r.eyes = 'half';
        r.hairLift = open > 0.2 && keep > 0.6 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.44, 0.9));
        if (open > 0.2 && keep > 0.5) strikeFace(r);
      },
    };
  },

  // Swoop (finisher, cuts at ~0.62): a little flutter up off both feet with the daggers raised out
  // to her sides like wings, a beat hanging there, then she drops forward into a diving cross-cut,
  // both blades coming down together, and lands low on one knee before rising.
  mmswoop(p) {
    const up = soft(seg(p, 0, 0.32));
    const hang = seg(p, 0.32, 0.48);
    const dive = easeIn(seg(p, 0.48, 0.62));
    const land = soft(seg(p, 0.62, 0.76));
    const rise = soft(seg(p, 0.8, 1));
    const bob = Math.sin(hang * Math.PI * 2) * bump(p, 0.32, 0.48);
    return {
      weapon: lerp(lerp(110, 8, up) + 3 * bob, 172, dive) - 62 * rise, arm: lerp(lerp(40, 112, up), 50, dive) - 10 * rise,
      lift: 10 * up * (1 - dive) + 1.2 * bob, lunge: -1 * up * (1 - dive) + 6 * dive * (1 - 0.5 * rise),
      tilt: -0.08 * up * (1 - dive) + 0.22 * dive * (1 - land * 0.5) * (1 - rise), trail: dive > 0 && p < 0.72,
      rig: (r) => {
        danceLegs(r, [up * (1 - land), [2.6, -5, 10], [-1.6, -2.6, -10]], [land * (1 - rise), [4.6, 0, 8], [-4.6, 1, -20]]);
        r.air = up > 0.5 && land < 0.5;
        r.squat = q(2.6 * land * (1 - rise));
        r.backArm = [q(lerp(lerp(0, -5, up), 4, dive) * (1 - rise)), q(lerp(lerp(0, -7, up), 0, dive) * (1 - rise))];
        r.tx = q(1.4 * dive * (1 - rise));
        r.hairLift = up > 0.3 && dive < 0.5 ? 1 : dive > 0.2 && rise < 0.5 ? -1 : 0;
        r.cape = Math.round(3 * up * (1 - dive) - 4 * bump(p, 0.5, 0.86));
        if (dive > 0.2 && rise < 0.5) strikeFace(r);
      },
    };
  },

  // Rising double cut (up + attack, at ~0.3 and ~0.6): the front dagger rips up through them, then
  // the off hand's follows it a beat later, higher, as she springs up after them.
  mmrise(p) {
    const dip = soft(seg(p, 0, 0.16));
    const c1 = ease(seg(p, 0.16, 0.3));
    const c2 = ease(seg(p, 0.44, 0.6));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 190, dip), 10, c1) + 30 * c2 * (1 - back) + 100 * back, arm: lerp(lerp(40, 16, dip), 108, c1) - 20 * c2 * (1 - back) - 68 * back,
      lift: 3 * c1 * (1 - back) + 3 * c2 * (1 - back), lunge: 2 * c1 * (1 - back), tilt: 0.08 * dip * (1 - c1) - 0.1 * Math.max(c1, c2) * (1 - back), trail: c1 > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2 * dip * (1 - c1));
        danceLegs(r, [dip * (1 - c1), [3.4, 0, 6], [-3.4, 0, -10]], [c1 * (1 - back), [2.6, -5, 10], [-1.6, -2.6, -10]]);
        r.air = c1 > 0.5 && back < 0.5;
        r.backArm = [q(lerp(lerp(0, 2, dip), 3, c2) * (1 - back)), q(lerp(-1 * dip, -9, c2) * (1 - back))];
        r.hairLift = c1 > 0.3 && back < 0.6 ? -1 : 0;
        r.cape = Math.round(3 * bump(p, 0.2, 0.8));
        if ((c1 > 0.3 || c2 > 0.3) && back < 0.5) strikeFace(r);
      },
    };
  },

  // Air cut (in the air, at ~0.45): knees tucked, a flutter of her free arm like a wing beat, and the
  // dagger flicked round across the front of her, hanging her there a moment.
  mmaircut(p) {
    const bs = bump(p, 0.5, 0.8);
    const cock = soft(seg(p, 0, 0.3));
    const cut = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.66, 1));
    const flap = Math.sin(p * Math.PI * 4) * (1 - back);
    return {
      weapon: lerp(lerp(110, -10, cock), 168, cut) - 58 * back, arm: lerp(lerp(40, 100, cock), 48, cut) - 8 * back,
      lift: 1.5 * flap, tilt: -0.08 * cock * (1 - cut) + 0.14 * cut * (1 - back), trail: cut > 0 && p < 0.66,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(-3 - 1.5 * flap + 10 * bs), q(-4 - 2 * flap + 3 * bs)];
        r.hairLift = -1;
        r.cape = Math.round(2 * flap);
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Moth Step (and her dash out of a run; cuts at ~0.62): she drops low and leans in, and between
  // ~0.12 and ~0.5 she is a cloud of moths (the step's `moths`, hidden while the cloud flies); she
  // re-forms already mid-cut, both daggers sweeping out from her chest, and skids to a stop.
  mmstep(p) {
    const lean = soft(seg(p, 0, 0.12));
    const cut = ease(seg(p, 0.5, 0.64));
    const skid = soft(seg(p, 0.64, 0.82));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(110, 150, lean), 40, seg(p, 0.12, 0.5)) * (1 - cut) + 168 * cut - 58 * back * cut, arm: lerp(lerp(40, 24, lean), 70, seg(p, 0.12, 0.5)) * (1 - cut) + 80 * cut - 40 * back * cut,
      lunge: 3 * lean * (1 - cut) + 4 * cut * (1 - back), tilt: 0.18 * lean * (1 - cut) + 0.12 * cut * (1 - skid) - 0.06 * skid * (1 - back), trail: cut > 0 && p < 0.74,
      rig: (r) => {
        r.squat = q(2 * lean * (1 - cut) + 1.6 * skid * (1 - back));
        danceLegs(r, [lean * (1 - cut), [4, 0, 8], [-4.4, 0, -18]], [skid * (1 - back), [4.6, 0, 6], [-3.8, 0, -8]]);
        r.backArm = [q(lerp(lerp(0, -2, lean), -6, cut) * (1 - back)), q(lerp(0, -3, cut) * (1 - back))];
        r.tx = q(1.6 * lean * (1 - back));
        r.hairLift = cut > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.5, 0.9));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Wing Flurry (cuts at ~0.14, 0.25, 0.36, 0.47, 0.58, then a big one at ~0.76): the two daggers
  // take turns in a blur, the front one cutting down as the off hand's cuts up, her shoulders
  // rocking with each and her feet shuffling in; then she gathers both to one side and throws the
  // last cut wide.
  mmflurry(p) {
    const into = soft(seg(p, 0, 0.08));
    const blur = seg(p, 0.08, 0.6);
    const beat = Math.sin(blur * Math.PI * 5 - Math.PI / 2);
    const fl = Math.min(1, blur * 8, (1 - blur) * 8);
    const wind = soft(seg(p, 0.6, 0.7));
    const fin = ease(seg(p, 0.7, 0.78));
    const back = soft(seg(p, 0.84, 1));
    const flurW = 78 + 82 * beat;
    const flurA = 70 - 22 * beat;
    return {
      weapon: (lerp(110, flurW, into) * (1 - wind) + 20 * wind) * (1 - fin) + 176 * fin - 66 * back * fin,
      arm: (lerp(40, flurA, into) * (1 - wind) + 112 * wind) * (1 - fin) + 56 * fin - 16 * back * fin,
      lunge: 2.5 * into * (1 - fin) + 0.8 * beat * fl + 5 * fin * (1 - back), tilt: 0.05 * beat * fl - 0.08 * wind * (1 - fin) + 0.16 * fin * (1 - back), trail: p > 0.1 && p < 0.86,
      rig: (r) => {
        danceLegs(r, [into * (1 - wind), [3.4, 0, 6], [-3.2, 0, -12]], [fin * (1 - back), [4.6, 0, 8], [-4, -1, -16]]);
        r.backArm = [q((2 - 5 * beat) * fl * (1 - wind) + -5 * fin * (1 - back)), q((-2 + 2 * beat) * fl * (1 - wind) - 4 * fin * (1 - back))];
        r.tx = q(1.2 * into * (1 - back) + 0.5 * beat * fl);
        r.hairLift = fin > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * fl * Math.abs(beat) - 4 * bump(p, 0.7, 0.95));
        if (fl > 0.5 || (fin > 0.2 && back < 0.5)) strikeFace(r);
      },
    };
  },

  // Moth Swarm (released at ~0.48): she draws both daggers in to her chest and leans back, eyes
  // half shut, gathering them; then flings both hands out ahead, wrists together, and the swarm
  // pours out of them; she holds it a beat, then settles back.
  mmswarm(p) {
    const draw = soft(seg(p, 0, 0.34));
    const fling = ease(seg(p, 0.38, 0.5));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 20, draw), 92, fling) + 18 * back, arm: lerp(lerp(40, 30, draw), 94, fling) - 54 * back,
      lunge: -2 * draw * (1 - fling) + 5 * fling * (1 - back), tilt: -0.1 * draw * (1 - fling) + 0.12 * fling * (1 - back),
      rig: (r) => {
        danceLegs(r, [draw * (1 - fling), [1.6, 0, 2], [-2.6, 0, -6]], [fling * (1 - back), [4.4, 0, 6], [-3.6, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, 4, draw), 8, fling) * (1 - back)), q(lerp(lerp(0, -4, draw), -2, fling) * (1 - back))];
        r.tx = q(lerp(-0.6 * draw, 1.6, fling) * (1 - back));
        if (draw > 0.5 && fling < 0.3) r.eyes = 'half';
        r.hairLift = fling > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.38, 0.85));
        if (fling > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Midnight Swarm (her finisher; the moon rises at ~0.2, the swarm pours down at ~0.62): she springs
  // up off the floor with the daggers crossing in front of her chest, hangs there floating, eyes
  // closed, while the moon rises behind her and the moths gather; then she throws her arms wide and
  // high, head back, and holds it while the swarm pours down; she floats down and lands soft.
  mmmidnight(p) {
    const up = ease(seg(p, 0.04, 0.24));
    const float = Math.sin(seg(p, 0.24, 0.56) * Math.PI * 2) * bump(p, 0.24, 0.56);
    const open = ease(seg(p, 0.54, 0.64));
    const down = soft(seg(p, 0.82, 0.94));
    const rise = soft(seg(p, 0.94, 1));
    const hold = open * (1 - down);
    return {
      weapon: lerp(lerp(110, 62, up), 70, open) + (110 - 70) * down, arm: lerp(lerp(40, 48, up), 128, open) + (40 - 128) * down,
      lift: 18 * up * (1 - down) + 1.5 * float + 2 * hold, lunge: 0, tilt: -0.16 * hold + 0.02 * float * (1 - open),
      rig: (r) => {
        danceLegs(r, [up * (1 - down), [1, -2.6, 14], [-1.2, -1.4, -6]]);
        r.air = up > 0.5 && down < 0.5;
        r.squat = q(1.6 * bump(p, 0.9, 1));
        r.backArm = [q(lerp(lerp(0, 5, up), -7, open) * (1 - down)), q(lerp(lerp(0, -3, up), -12, open) * (1 - down))];
        if (up > 0.5 && open < 0.2) r.eyes = 'half';
        // (Rising she floats, hair lifting; opened, the swarm's wind blows it back.)
        r.hairLift = open > 0.3 && down < 0.6 ? -1 : up > 0.2 && down < 0.8 ? 1 : 0;
        r.cape = Math.round(3 * up * (1 - down) - 5 * hold);
        if (open > 0.3 && down < 0.5) strikeFace(r);
      },
    };
  },

  // ----- The Moon Moth's second four (2026-11-16) -----

  // Moth Veil (the veil settles at ~0.5): she draws both daggers in crossed at her chest, eyes half
  // shut, then rises onto her toes and opens her arms up and out like wings unfolding, leaning back
  // into it, and holds a breath while the moths settle round her; she sinks back onto guard with a
  // little bounce.
  mmveil(p) {
    const gather = soft(seg(p, 0, 0.3));
    const open = ease(seg(p, 0.34, 0.54));
    const settle = soft(seg(p, 0.72, 1));
    const held = open * (1 - settle);
    const sway = Math.sin(seg(p, 0.5, 0.74) * Math.PI) * held;
    return {
      weapon: lerp(lerp(110, 32, gather), 18, open) + (110 - 18) * settle, arm: lerp(lerp(40, 22, gather), 146, open) + (40 - 146) * settle,
      lift: 2.4 * held + 0.8 * sway + 1.2 * bump(p, 0.86, 1), tilt: -0.1 * held + 0.03 * gather * (1 - open),
      rig: (r) => {
        danceLegs(r, [gather * (1 - open), [1.6, 0, 2], [-2, 0, -4]], [held, [1, -2.6, 14], [-1.2, -1.4, -6]]);
        r.backArm = [q(lerp(lerp(0, 3.5, gather), -6.5, open) * (1 - settle)), q(lerp(lerp(0, -4.5, gather), -9.5, open) * (1 - settle))];
        r.squat = q(1.4 * bump(p, 0.84, 1));
        if (gather > 0.4 && open < 0.4) r.eyes = 'half';
        if (held > 0.5) r.mouth = 'cat';
        r.hairLift = held > 0.3 ? 1 : 0;
        r.cape = Math.round(2 * held - 2 * bump(p, 0.8, 1));
      },
    };
  },

  // Dazzle Dust (blown at ~0.5): her free hand brought up to her lips, palm up as if holding the
  // dust, a little lean back to fill her lungs; then she leans in and blows across it, the hand
  // pushed out toward them, the dagger held low by her hip; a beat watching it glitter, back to guard.
  mmdust(p) {
    const cup = soft(seg(p, 0, 0.32));
    const blow = ease(seg(p, 0.38, 0.52));
    const back = soft(seg(p, 0.7, 1));
    const out = blow * (1 - back);
    return {
      weapon: lerp(110, 146, cup) + (110 - 146) * back, arm: lerp(40, 28, cup) + (40 - 28) * back,
      lunge: -1.5 * cup * (1 - blow) + 4 * out, tilt: -0.07 * cup * (1 - blow) + 0.12 * out,
      rig: (r) => {
        danceLegs(r, [cup * (1 - blow), [1.4, 0, 2], [-2.4, 0, -6]], [out, [4, 0, 6], [-3.4, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, 3, cup), 9, blow) * (1 - back)), q(lerp(lerp(0, -7.5, cup), -4.5, blow) * (1 - back))];
        r.tx = q(1.4 * out);
        if (cup > 0.5 && blow < 0.3) r.eyes = 'half';
        if (blow > 0.2 && back < 0.4) r.mouth = 'o';
        r.hairLift = out > 0.3 ? -1 : 0;
        r.cape = Math.round(-2 * bump(p, 0.38, 0.8));
      },
    };
  },

  // Moonlure (the lantern lands at ~0.55): she swings her free hand back low behind her, the little
  // lantern in it, then tosses it underhand out ahead in a soft arc, rising onto her toes as she lets
  // go; she lifts a finger to her lips (shh) and steps back onto guard.
  mmlure(p) {
    const wind = soft(seg(p, 0, 0.3));
    const toss = ease(seg(p, 0.32, 0.5));
    const shh = bump(p, 0.58, 0.9);
    const back = soft(seg(p, 0.86, 1));
    return {
      weapon: 110 + 20 * wind * (1 - toss), arm: lerp(40, 30, wind * (1 - toss)) + 10 * toss * (1 - back),
      lunge: -1.5 * wind * (1 - toss) + 3 * toss * (1 - back), lift: 1.6 * bump(p, 0.4, 0.62), tilt: -0.06 * wind * (1 - toss) + 0.08 * toss * (1 - shh) * (1 - back),
      rig: (r) => {
        danceLegs(r, [wind * (1 - toss), [2, 0, 4], [-3, 0, -8]], [toss * (1 - back), [3.4, -0.6, 6], [-3, -1, -14]]);
        r.backArm = [q(lerp(lerp(0, -4.5, wind), 8.5, toss) * (1 - shh) * (1 - back) + 2.5 * shh), q(lerp(lerp(0, 2.5, wind), -5, toss) * (1 - shh) * (1 - back) - 8 * shh)];
        r.squat = q(1.2 * wind * (1 - toss));
        if (shh > 0.4) r.mouth = 'cat';
        if (shh > 0.5) r.eyes = 'half';
        r.hairLift = toss > 0.3 && shh < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * bump(p, 0.32, 0.7));
      },
    };
  },

  // Wing Feint (the moths fly at ~0.45): a quick fake lunge with the front dagger, then she snaps back
  // low the other way while her free hand flicks out wide, throwing the moths off past them; she
  // stays crouched a beat with a sly little grin, and rises back onto guard.
  mmfeint(p) {
    const fake = ease(seg(p, 0, 0.22));
    const snap = ease(seg(p, 0.26, 0.42));
    const flick = ease(seg(p, 0.36, 0.48));
    const back = soft(seg(p, 0.7, 1));
    const low = snap * (1 - back);
    return {
      weapon: lerp(lerp(110, 88, fake), 132, snap) + (110 - 132) * back, arm: lerp(lerp(40, 86, fake), 30, snap) + (40 - 30) * back,
      lunge: 5 * fake * (1 - snap) - 4 * low, tilt: 0.12 * fake * (1 - snap) - 0.06 * low,
      rig: (r) => {
        danceLegs(r, [fake * (1 - snap), [4, 0, 6], [-3.4, 0, -14]], [low, [2.6, 0, 8], [-3.6, 0, -6]]);
        r.squat = q(2.2 * low);
        r.backArm = [q(lerp(0, 9.5, flick) * (1 - back) - 1.5 * fake * (1 - snap)), q(lerp(0, -6, flick) * (1 - back))];
        r.tx = q(1.6 * fake * (1 - snap) - 1 * low);
        if (fake > 0.4 && snap < 0.3) strikeFace(r);
        if (low > 0.5) { r.mouth = 'grin'; r.eyes = 'half'; }
        r.hairLift = snap > 0.2 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(2 * low);
      },
    };
  },

  // ---------- The Eclipse (docs/design/eclipse.md) ----------
  // The Moon Moth's damage path: an assassin. Lower and more deliberate than the Moon Moth: she
  // coils in close, drives the daggers in (reverse grip, low, to one point) and pulls out; her big
  // moves cross both daggers and throw them open in an X. The same blade and arm angles as hers
  // (110 / 40 her guard).

  // Low stab (opener, at ~0.44): the front dagger drawn back to the hip as she drops a little, then
  // driven in low and straight with a step, the free hand pulled back; out again to guard.
  ecjab(p) {
    const bs = bump(p, 0.52, 0.82);
    const coil = soft(seg(p, 0, 0.3));
    const stab = ease(seg(p, 0.32, 0.46));
    const back = soft(seg(p, 0.6, 1));
    return {
      weapon: lerp(lerp(110, 150, coil), 98, stab) + 12 * back, arm: lerp(lerp(40, 18, coil), 80, stab) - 40 * back,
      lunge: -1.5 * coil * (1 - stab) + 6 * stab * (1 - back), tilt: 0.04 * coil * (1 - stab) + 0.14 * stab * (1 - back),
      rig: (r) => {
        r.squat = q(1.4 * coil * (1 - stab) + 1 * stab * (1 - back));
        danceLegs(r, [coil * (1 - stab), [2.4, 0, 6], [-3.2, 0, -10]], [stab * (1 - back), [4.6, 0, 4], [-3.8, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, 2, coil), -4.5, stab) * (1 - back) + 11 * bs), q(lerp(lerp(0, -1, coil), -2, stab) * (1 - back) + 1 * bs)];
        r.tx = q(1.6 * stab * (1 - back));
        r.cape = Math.round(-3 * bump(p, 0.32, 0.7));
        if (stab > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Feint (opener, cuts at ~0.6): she leans away and flicks the dagger up as if to cut high, a
  // beat, then switches her weight, steps through and cuts low across them instead.
  ecfeint(p) {
    const bs = bump(p, 0.66, 0.92);
    const fake = soft(seg(p, 0, 0.28));
    const hold = seg(p, 0.28, 0.44);
    const cut = ease(seg(p, 0.46, 0.62));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(110, 30, fake), 172, cut) - 62 * back, arm: lerp(lerp(40, 96, fake), 56, cut) - 16 * back,
      lunge: -2.5 * fake * (1 - cut) + 7 * cut * (1 - back), tilt: -0.1 * fake * (1 - cut) + 0.03 * Math.sin(hold * Math.PI) * (1 - cut) + 0.16 * cut * (1 - back), trail: cut > 0 && p < 0.74,
      rig: (r) => {
        danceLegs(r, [fake * (1 - cut), [1.4, -0.6, 4], [-3.4, 0, -8]], [cut * (1 - back), [4.6, 0, 6], [-3.8, -1, -16]]);
        r.backArm = [q(lerp(lerp(0, 3, fake), -5, cut) * (1 - back) + 11 * bs), q(lerp(lerp(0, -3, fake), -1, cut) * (1 - back) + 1 * bs)];
        r.tx = q(lerp(-1 * fake, 1.8, cut) * (1 - back));
        if (fake > 0.5 && cut < 0.2) r.eyes = 'half';
        r.cape = Math.round(2 * fake * (1 - cut) - 4 * bump(p, 0.46, 0.85));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // ---------- The Thief's Z string (world/melee.js TF_STRING, 2026-12-05) ----------
  // Shadow Clones: she stands her ground, a dagger from each hand every step, while shadows of her
  // cut them from behind and above (drawn by render/scene.js from these same moves). The front dagger in the weapon hand (0 up, 90 forward); the second in a reverse
  // grip in the back hand (`r.backArm` places the hand, `off` turns the blade on from how the hand
  // holds it: render/hero.js offhandAngle). Light on her toes, bouncing into every cut.

  // Cut (at 0.36, the back dagger at 0.64): she rises onto her toes with the front dagger cocked up
  // over her shoulder, a narrow-eyed pout; it whips down across them as she drops into it, and the
  // back hand hooks its dagger round after it; a grin, a bob, and she's ready again.
  tfcut(p) {
    const coil = keyed(p, [[0, 0], [0.24, 1, ease], [0.3, 1], [0.36, 0, cutE]]);
    const hit = bump(p, 0.33, 0.52);
    const hook = bump(p, 0.6, 0.8);
    const bob = settle(p, 0.8);
    return {
      face: p < 0.32 ? { lid: 0.35, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < 0.88 ? { lid: 0.15, mouth: 'grin', brows: [[0, 0.6], [0.2, 0.5]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.24, -20, ease], [0.3, -28], [0.36, 150, cutE], [0.44, 166, ease], [0.56, 128], [0.68, 104], [0.86, 70], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.24, 150, ease], [0.3, 156], [0.36, 72, cutE], [0.44, 54, ease], [0.56, 40], [0.68, 24], [0.86, 34], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.54, 375], [0.64, 458, cutE], [0.74, 466, ease], [0.86, 420], [1, 400]]),
      offK: keyed(p, [[0, 0], [0.44, 0], [0.54, 1, ease], [0.8, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.24, -1.5, ease], [0.36, 4, cutE], [0.52, 3], [0.64, 6, cutE], [0.8, 3], [1, 0]]),
      lift: q(1.6 * coil),
      tilt: keyed(p, [[0, 0], [0.24, -0.06, ease], [0.36, 0.12, cutE], [0.5, 0.06], [0.64, 0.14, cutE], [0.78, 0.04], [0.9, -0.01], [1, 0]]),
      squash: -0.05 * coil + 0.07 * hit + 0.05 * hook - 0.02 * bump(p, 0.82, 0.95),
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.24, -3, ease], [0.44, -3], [0.54, -4, ease], [0.64, 7, cutE], [0.74, 6], [1, 0]])), q(keyed(p, [[0, 0], [0.24, -1], [0.44, -2], [0.54, -6, ease], [0.64, -2, cutE], [0.74, -1], [1, 0]]))];
        danceLegs(r, [coil, [2, -1, 4], [-2.8, -1.4, -14]], [Math.max(hit, hook), [3.6, 0, 8], [-4, 0, -12]]);
        r.squat = q(1.6 * hit + 1.4 * hook + 0.6 * bob);
        tails(r, keyed(p, [[0, 0], [0.26, 1.5], [0.38, -2.5, cutE], [0.52, 1], [0.66, -2], [0.8, 1], [1, 0]]));
        if (coil > 0.5) r.hairLift = 1;
        r.hx = q(-0.7 * hit - 0.5 * hook + 0.4 * coil);
        r.hairWave = hit > 0.3 || hook > 0.3 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.26, 2], [0.38, -4], [0.52, 1], [0.66, -3], [0.82, 1], [1, 0]]));
      },
    };
  },

  // Rise (at 0.36, the back dagger at 0.64): she dips low with the front dagger down by her knee,
  // springs up with it in a rising cut, eyes wide; the back fist cocks and stabs down-forward in a
  // reverse-grip punch, a wink with it, and she bounces back up.
  tfrise(p) {
    const dip = keyed(p, [[0, 0], [0.24, 1, ease], [0.3, 1], [0.38, 0, cutE]]);
    const up = bump(p, 0.34, 0.56);
    const stab = bump(p, 0.6, 0.8);
    const bob = settle(p, 0.8);
    return {
      face: p < 0.32 ? { lid: 0.3, mouth: 'o', brows: [[-0.2, 0.6], [-0.2, 0.6]] }
        : p < 0.58 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
          : p < 0.88 ? { closed: [false, true], mouth: 'cat', brows: [[0.2, 0.4], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.24, 158, ease], [0.3, 164], [0.38, 8, cutE], [0.48, -18, ease], [0.6, 20], [0.74, 46], [0.88, 66], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.24, 14, ease], [0.3, 12], [0.38, 140, cutE], [0.48, 152, ease], [0.6, 96], [0.74, 46], [0.88, 28], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 350], [0.56, 345], [0.66, 446, cutE], [0.78, 452, ease], [0.88, 420], [1, 400]]),
      offK: keyed(p, [[0, 0], [0.46, 0], [0.56, 1, ease], [0.82, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.24, 1, ease], [0.38, 4, cutE], [0.56, 3], [0.66, 6, cutE], [0.82, 2], [1, 0]]),
      lift: q(2.6 * up),
      tilt: keyed(p, [[0, 0], [0.24, 0.12, ease], [0.38, -0.08, cutE], [0.52, -0.04], [0.66, 0.12, cutE], [0.8, 0.03], [1, 0]]),
      squash: 0.08 * dip - 0.07 * up + 0.05 * stab + 0.02 * bob,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.24, -2, ease], [0.46, -3], [0.56, -4, ease], [0.66, 8, cutE], [0.78, 7], [1, 0]])), q(keyed(p, [[0, 0], [0.24, 1], [0.46, -2], [0.56, -6, ease], [0.66, -3, cutE], [0.78, -2], [1, 0]]))];
        danceLegs(r, [dip, [3.4, 0, 8], [-3.6, 0, -12]], [up, [2, -1.4, 6], [-2.6, -1.8, -16]], [stab, [3.6, 0, 8], [-4, 0, -12]]);
        r.squat = q(3 * dip + 1.2 * stab + 0.6 * bob);
        tails(r, keyed(p, [[0, 0], [0.24, -2], [0.38, 2.5, cutE], [0.52, 1], [0.66, -2], [0.82, 1], [1, 0]]));
        if (up > 0.4) r.hairLift = -1;
        else if (dip > 0.5) r.hairLift = 1;
        r.hx = q(-0.7 * up - 0.5 * stab + 0.4 * dip);
        r.hairWave = up > 0.3 ? 2 : stab > 0.3 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.24, 3], [0.38, -4], [0.56, 0], [0.66, -3], [0.84, 1], [1, 0]]));
      },
    };
  },

  // Flurry (cuts at 0.2, 0.38, 0.56 and 0.74, hand after hand): four quick cuts, down, back hand
  // across, up, back hand across again, a little skip forward into each, her tails flicking side to
  // side, a determined pout all through and a grin as the last lands.
  tfflurry(p) {
    const beats = [0.2, 0.38, 0.56, 0.74];
    const hit = Math.max(...beats.map((b) => bump(p, b - 0.02, b + 0.12)));
    const skip = Math.max(...beats.map((b) => bump(p, b - 0.1, b)));
    const bob = settle(p, 0.84);
    return {
      face: p < 0.72 ? { lid: 0.3, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < 0.92 ? { lid: 0.1, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.12, -10, ease], [0.2, 150, cutE], [0.3, 160], [0.38, 150], [0.48, 158], [0.56, 6, cutE], [0.66, -6], [0.76, 20], [0.9, 58], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.12, 146, ease], [0.2, 70, cutE], [0.3, 56], [0.38, 46], [0.48, 40], [0.56, 140, cutE], [0.66, 148], [0.76, 100], [0.9, 36], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 370], [0.3, 370], [0.38, 462, cutE], [0.46, 466, ease], [0.64, 385, ease], [0.74, 458, cutE], [0.84, 462, ease], [1, 420]]),
      offK: keyed(p, [[0, 0], [0.18, 0], [0.3, 1, ease], [0.88, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.2, 3, cutE], [0.3, 2], [0.38, 5, cutE], [0.48, 3], [0.56, 5, cutE], [0.66, 3], [0.74, 6, cutE], [0.88, 2], [1, 0]]),
      lift: q(1.4 * skip),
      tilt: keyed(p, [[0, 0], [0.12, -0.04], [0.2, 0.1, cutE], [0.3, 0.04], [0.38, 0.12, cutE], [0.48, 0.02], [0.56, -0.04, cutE], [0.66, 0.02], [0.74, 0.13, cutE], [0.88, 0.02], [1, 0]]),
      squash: 0.06 * hit - 0.04 * skip + 0.02 * bob,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.3, -4, ease], [0.38, 7, cutE], [0.46, 6], [0.64, -4, ease], [0.74, 8, cutE], [0.84, 7], [1, 0]])), q(keyed(p, [[0, 0], [0.3, -6, ease], [0.38, -1, cutE], [0.46, 0], [0.64, -6, ease], [0.74, -3, cutE], [0.84, -2], [1, 0]]))];
        danceLegs(r, [skip, [2, -1.2, 6], [-2.6, -1.6, -14]], [hit, [3.4, 0, 8], [-3.8, 0, -12]]);
        r.squat = q(1.4 * hit + 0.6 * bob);
        tails(r, keyed(p, [[0, 0], [0.2, -2.5, cutE], [0.38, 2.5, cutE], [0.56, -2.5, cutE], [0.74, 2.5, cutE], [0.88, -1], [1, 0]]));
        if (skip > 0.5) r.hairLift = 1;
        r.hx = q(-0.6 * hit + 0.3 * skip);
        r.hairWave = hit > 0.3 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.2, -3], [0.38, 2], [0.56, -3], [0.74, 2], [0.9, -1], [1, 0]]));
      },
    };
  },

  // Call (the finisher; three shadows cut at 0.52, 0.56 and 0.6: world/melee.js TF_STRING): she
  // crosses both daggers before her chest, sinks into a little crouch with her eyes shut tight
  // (calling them), then flings both blades out wide like opening wings as the shadows strike, up on
  // her toes with a big grin and a wink, holds it a beat with a little bounce, and settles.
  tfcall(p) {
    const cross = keyed(p, [[0, 0], [0.2, 1, ease], [0.46, 1], [0.54, 0, cutE]]);
    const fling = keyed(p, [[0, 0], [0.46, 0], [0.54, 1, cutE], [0.8, 1], [1, 0]]);
    const shiver = Math.sin(seg(p, 0.2, 0.46) * Math.PI * 6) * bump(p, 0.2, 0.46);
    const bob = settle(p, 0.78);
    return {
      face: p < 0.2 ? { lid: 0.3, mouth: 'pout', brows: [[-0.2, 0.5], [-0.2, 0.5]] }
        : p < 0.5 ? { closed: [true, true], mouth: 'pout', brows: [[-0.4, 0.6], [-0.4, 0.6]] }
          : p < 0.92 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.2, 330, ease], [0.46, 334], [0.54, 40, cutE], [0.66, 30, ease], [0.8, 36], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.2, 64, ease], [0.46, 66], [0.54, 128, cutE], [0.66, 136, ease], [0.8, 130], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.2, 420], [0.46, 424], [0.54, 330, cutE], [0.66, 320, ease], [0.8, 326], [1, 320]]),
      offK: keyed(p, [[0, 0], [0.2, 1, ease], [0.8, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.2, -1, ease], [0.46, -1.5], [0.54, 1.5, cutE], [0.7, 0.5], [1, 0]]),
      lift: q(2.4 * bump(p, 0.5, 0.72) + 0.6 * shiver),
      tilt: keyed(p, [[0, 0], [0.2, 0.1, ease], [0.46, 0.12], [0.54, -0.1, cutE], [0.66, -0.06], [0.8, -0.02], [1, 0]]),
      squash: 0.09 * cross - 0.07 * bump(p, 0.5, 0.68) + 0.04 * bump(p, 0.7, 0.84) + 0.02 * bob,
      rig: (r) => {
        // (Her back hand across her chest, the dagger crossed over the front one; then flung out back.)
        r.backArm = [q(5 * cross - 4 * fling), q(-6 * cross - 5 * fling)];
        danceLegs(r, [cross, [2.8, 0, 6], [-3, 0, -10]], [bump(p, 0.5, 0.72), [2.4, -1.4, 6], [-2.8, -1.8, -16]], [bump(p, 0.72, 0.92), [3, 0, 6], [-3.2, 0, -10]]);
        r.squat = q(2.8 * cross + 1 * bump(p, 0.72, 0.9) + 0.6 * bob);
        tails(r, keyed(p, [[0, 0], [0.2, 1.5], [0.46, 1], [0.54, -3, cutE], [0.66, 2], [0.8, -1], [1, 0]]));
        if (bump(p, 0.5, 0.7) > 0.5) r.hairLift = -1;
        else if (cross > 0.6) r.hairLift = 1;
        r.hx = q(0.5 * cross - 0.8 * fling * (1 - seg(p, 0.7, 1)));
        r.hairWave = bump(p, 0.5, 0.72) > 0.3 ? 2 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.2, 2], [0.46, 2], [0.54, -5, cutE], [0.7, 2], [0.86, -1], [1, 0]]));
      },
    };
  },

  // ---------- The Thief's command moves (world/melee.js TF_COMMANDS, 2026-12-05) ----------

  // Rising twin cut (up + attack; the front dagger at 0.3 as she springs, the back one at 0.5): she
  // dips low with both daggers down by her knees, a pout; springs up as the front one sweeps up
  // through them, eyes wide, and the back one follows it up a beat later, carrying her on up; she
  // tucks in the air with a grin as the blades come home.
  tfup(p) {
    const dip = keyed(p, [[0, 0], [0.2, 1, ease], [0.26, 1], [0.32, 0, cutE]]);
    const up = keyed(p, [[0, 0], [0.26, 0], [0.34, 1, cutE], [0.7, 1], [0.9, 0, ease]]);
    const hit = bump(p, 0.28, 0.46);
    const hook = bump(p, 0.48, 0.66);
    return {
      face: p < 0.28 ? { lid: 0.35, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < 0.6 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
          : p < 0.92 ? { lid: 0.1, mouth: 'grin', brows: [[0.2, 0.5], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.2, 156, ease], [0.26, 162], [0.32, 0, cutE], [0.42, -16, ease], [0.56, 6], [0.76, 40], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.2, 18, ease], [0.26, 14], [0.32, 150, cutE], [0.42, 162, ease], [0.56, 138], [0.76, 70], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.18, 470, ease], [0.42, 476], [0.52, 376, cutE], [0.62, 362, ease], [0.8, 380], [1, 390]]),
      offK: keyed(p, [[0, 0], [0.16, 1, ease], [0.8, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.2, 1, ease], [0.32, 3, cutE], [0.6, 2], [1, 0]]),
      lift: q(1.6 * hook),
      tilt: keyed(p, [[0, 0], [0.2, 0.12, ease], [0.32, -0.1, cutE], [0.52, -0.06], [0.6, -0.12, cutE], [0.8, -0.02], [1, 0]]),
      squash: 0.08 * dip - 0.08 * hit - 0.05 * hook,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.2, 3, ease], [0.42, 3], [0.52, 3, cutE], [0.62, 2], [1, 0]])), q(keyed(p, [[0, 0], [0.2, 2, ease], [0.42, 1], [0.52, -6, cutE], [0.62, -7], [0.82, -2], [1, 0]]))];
        if (up > 0.5) airKick(r, Math.max(hit, hook));
        else danceLegs(r, [dip, [3.4, 0, 8], [-3.6, 0, -12]]);
        r.squat = q(3 * dip);
        tails(r, keyed(p, [[0, 0], [0.2, -2], [0.34, 2.5, cutE], [0.52, 1], [0.62, 2.5, cutE], [0.82, 0], [1, 0]]));
        if (up > 0.4) r.hairLift = -1;
        else if (dip > 0.5) r.hairLift = 1;
        r.hx = q(0.4 * dip - 0.8 * hit - 0.6 * hook);
        r.hairWave = up > 0.4 ? 2 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.2, 3], [0.34, -4], [0.6, -3], [0.84, 1], [1, 0]]));
      },
    };
  },

  // Air cuts (in the air, hanging; the front dagger at 0.34, the back one at 0.6). A: the front one
  // cocked up over her shoulder whips down across them, and the back one swings up under it, an X;
  // her legs kicking out with each. B: the other way round, the front one up from below and the back
  // one hooked down over it.
  tfaira(p) {
    const k = Math.max(bump(p, 0.3, 0.5), bump(p, 0.56, 0.76));
    return {
      face: p < 0.3 ? { lid: 0.35, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] } : p < 0.9 ? { lid: 0.1, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.22, -24, ease], [0.34, 156, cutE], [0.46, 164, ease], [0.7, 120], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.22, 152, ease], [0.34, 60, cutE], [0.46, 46, ease], [0.7, 40], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.3, 380], [0.46, 500, ease], [0.6, 384, cutE], [0.72, 372, ease], [1, 380]]),
      offK: keyed(p, [[0, 0], [0.2, 1, ease], [0.8, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.34, 3, cutE], [0.5, 2], [0.6, 4, cutE], [0.8, 2], [1, 0]]),
      tilt: keyed(p, [[0, 0], [0.22, -0.08, ease], [0.34, 0.14, cutE], [0.48, 0.06], [0.6, -0.08, cutE], [0.78, -0.02], [1, 0]]),
      squash: 0.05 * k,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.3, 1], [0.46, 4, ease], [0.6, 3, cutE], [0.74, 2], [1, 0]])), q(keyed(p, [[0, 0], [0.3, 0], [0.46, 1, ease], [0.6, -7, cutE], [0.74, -6], [1, 0]]))];
        airKick(r, k);
        tails(r, keyed(p, [[0, 0], [0.22, 1.5], [0.34, -2.5, cutE], [0.48, 1], [0.6, 2.5, cutE], [0.8, 0], [1, 0]]));
        r.hairLift = -1;
        r.hx = q(-0.7 * k);
        r.hairWave = k > 0.3 ? 2 : 1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.22, 2], [0.36, -3], [0.6, 2], [0.8, -1], [1, 0]]));
      },
    };
  },
  tfairb(p) {
    const k = Math.max(bump(p, 0.3, 0.5), bump(p, 0.56, 0.76));
    return {
      face: p < 0.3 ? { lid: 0.3, mouth: 'o', brows: [[-0.2, 0.6], [-0.2, 0.6]] } : p < 0.9 ? { closed: [false, true], mouth: 'cat', brows: [[0.2, 0.4], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.22, 156, ease], [0.34, 0, cutE], [0.46, -18, ease], [0.7, 24], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.22, 18, ease], [0.34, 148, cutE], [0.46, 160, ease], [0.7, 90], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.3, 360], [0.46, 345, ease], [0.6, 462, cutE], [0.72, 466, ease], [0.9, 420], [1, 400]]),
      offK: keyed(p, [[0, 0], [0.2, 1, ease], [0.8, 1], [1, 0]]),
      lunge: keyed(p, [[0, 0], [0.34, 3, cutE], [0.5, 2], [0.6, 4, cutE], [0.8, 2], [1, 0]]),
      tilt: keyed(p, [[0, 0], [0.22, 0.1, ease], [0.34, -0.1, cutE], [0.48, -0.04], [0.6, 0.12, cutE], [0.78, 0.02], [1, 0]]),
      squash: 0.05 * k,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.3, -2], [0.46, -4, ease], [0.6, 7, cutE], [0.74, 6], [1, 0]])), q(keyed(p, [[0, 0], [0.3, -2], [0.46, -6, ease], [0.6, -2, cutE], [0.74, -1], [1, 0]]))];
        airKick(r, k);
        tails(r, keyed(p, [[0, 0], [0.22, -1.5], [0.34, 2.5, cutE], [0.48, 0], [0.6, -2.5, cutE], [0.8, 0], [1, 0]]));
        r.hairLift = -1;
        r.hx = q(-0.7 * k);
        r.hairWave = k > 0.3 ? 2 : 1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.22, -2], [0.36, 3], [0.6, -3], [0.8, 1], [1, 0]]));
      },
    };
  },

  // Dive (the air finisher; she turns over into it at 0.26, world/melee.js `diveAt`). (The fluid
  // pass, 2026-12-05: every beat its wind-up, overshoot and settle.) Hanging, she tucks up tight
  // with both daggers raised back over her head, eyes squeezed shut, a little shiver of effort and a
  // bob up; then snaps over forward past the dive's angle and rocks back onto it, both blades thrust
  // out ahead (overshooting and settling), legs whipping out behind, a fierce grin, tails and hair
  // streaming up behind her a beat late. (Held till she lands: `tfland`.)
  tfdive(p) {
    const coil = keyed(p, [[0, 0], [0.16, 1, ease], [0.26, 1], [0.32, 0, cutE]]);
    const go = keyed(p, [[0, 0], [0.26, 0], [0.33, 1, cutE], [1, 1]]);
    const shiver = Math.sin(seg(p, 0.08, 0.26) * Math.PI * 5) * bump(p, 0.08, 0.26);
    const wob = Math.sin(seg(p, 0.4, 1) * Math.PI * 4) * go * (1 - seg(p, 0.4, 1)) ;
    const lag = keyed(p, [[0, 0], [0.3, 0], [0.42, 1, ease], [1, 1]]);
    return {
      face: p < 0.08 ? { lid: 0.3, mouth: 'o', brows: [[0.2, 0.6], [0.2, 0.6]] }
        : p < 0.27 ? { closed: [true, true], mouth: 'pout', brows: [[-0.4, 0.6], [-0.4, 0.6]] }
          : p < 0.36 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] } : { lid: 0.3, mouth: 'grin', brows: [[-0.3, 0.5], [-0.3, 0.5]] },
      weapon: keyed(p, [[0, 62], [0.12, -26, ease], [0.2, -44, ease], [0.26, -40], [0.33, 140, cutE], [0.42, 118, ease], [0.52, 128, ease], [0.66, 122, ease], [1, 124]]) + 3 * shiver,
      arm: keyed(p, [[0, 30], [0.12, 160, ease], [0.2, 172, ease], [0.26, 170], [0.33, 96, cutE], [0.42, 108, ease], [0.52, 100, ease], [0.66, 103, ease], [1, 102]]), firm: true,
      offTo: keyed(p, [[0, 380], [0.12, 346, ease], [0.2, 330, ease], [0.26, 334], [0.34, 472, cutE], [0.44, 452, ease], [0.56, 462, ease], [1, 460]]),
      offK: keyed(p, [[0, 0], [0.12, 1, ease], [1, 1]]),
      lunge: keyed(p, [[0, 0], [0.2, -1, ease], [0.26, -1.4], [0.33, 4, cutE], [0.44, 2.6, ease], [1, 3]]),
      lift: q(keyed(p, [[0, 0], [0.18, 2.2, ease], [0.26, 1.6], [0.34, 0, ease], [1, 0]]) + 0.4 * shiver),
      tilt: keyed(p, [[0, 0], [0.18, -0.14, ease], [0.26, -0.12], [0.34, 0.56, cutE], [0.44, 0.38, ease], [0.56, 0.45, ease], [1, 0.42]]) + 0.03 * wob,
      squash: keyed(p, [[0, 0], [0.18, 0.09, ease], [0.26, 0.08], [0.33, -0.1, cutE], [0.46, -0.04, ease], [1, -0.05]]),
      rig: (r) => {
        r.backArm = [q(-4 * coil + 7 * go), q(-6 * coil - 1 * go)];
        tuck(r);
        if (go > 0.3) {
          const k = keyed(p, [[0, 0], [0.3, 0], [0.38, 1.15, cutE], [0.5, 0.95, ease], [1, 1]]);
          r.frontLeg = [q(lerp(2.6, -0.6, k)), q(lerp(-5, -2.4, k)), Math.round(lerp(10, -26, k))];
          r.backLeg = [q(lerp(-1.6, -3, k)), q(lerp(-2.6, -1.2, k)), Math.round(lerp(-10, -44, k))];
        }
        tails(r, q(-1.5 * coil + 3 * lag + 1 * wob));
        r.hairLift = lag > 0.3 ? 1 : coil > 0.4 ? -1 : 0;
        r.hairWave = lag > 0.5 ? 2 : 0;
        r.hx = q(-0.8 * lag);
        r.cape = Math.round(-2 * coil + 5 * lag);
      },
    };
  },
  // The dive's landing, past them. (The fluid pass.) Thumped down into a deep squash that springs
  // up past standing and settles into a low crouch, the daggers flung out wide like wings past where
  // they stop and back; eyes squeezed shut, then a cat smile, a wink, and up with a grin and a
  // little bob as the blades come home; tails flop forward on the thump and swing back.
  tfland(p) {
    const thump = keyed(p, [[0, 1], [0.08, 1.2, ease], [0.2, -0.25, ease], [0.32, 0.35, ease], [0.44, 0.2, ease], [0.6, 0.25], [0.8, 0, ease], [1, 0]]);
    const home = keyed(p, [[0, 0], [0.6, 0], [0.82, 1, ease], [1, 1]]);
    const bob = settle(p, 0.8);
    return {
      face: p < 0.2 ? { closed: [true, true], mouth: 'grit', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
        : p < 0.55 ? { closed: [true, true], mouth: 'cat', brows: [[0.2, 0.5], [0.2, 0.5]] }
          : p < 0.9 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 124], [0.08, 132, ease], [0.2, 98, ease], [0.32, 114, ease], [0.46, 108, ease], [0.62, 110], [0.8, 54, ease], [0.9, 66, ease], [1, 62]]),
      arm: keyed(p, [[0, 100], [0.08, 84, ease], [0.2, 64, ease], [0.32, 72, ease], [0.46, 68, ease], [0.62, 68], [0.8, 26, ease], [0.9, 33, ease], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 460], [0.2, 482, ease], [0.34, 466, ease], [1, 466]]),
      offK: keyed(p, [[0, 1], [0.62, 1], [0.84, 0, ease], [1, 0]]),
      tilt: keyed(p, [[0, 0.3], [0.08, 0.22, ease], [0.2, 0.06, ease], [0.34, 0.14, ease], [0.5, 0.1], [0.66, 0.1], [0.82, -0.03, ease], [0.92, 0.01], [1, 0]]),
      lunge: q(2 * (1 - home)),
      lift: q(1.6 * Math.max(0, -thump)),
      squash: 0.1 * thump - 0.03 * bob,
      rig: (r) => {
        const crouch = Math.max(0, thump) * (1 - home);
        r.squat = q(3.6 * crouch + 0.5 * bob);
        danceLegs(r, [Math.max(0.35, crouch) * (1 - home), [4.4, 0, 12], [-5.4, 0, -36]]);
        r.backArm = [q(-5 * (1 - home)), q(1 * (1 - home))];
        tails(r, q(keyed(p, [[0, 2], [0.1, -3, ease], [0.26, 2, ease], [0.42, -1, ease], [0.6, 0.5, ease], [0.84, -1, ease], [1, 0]])));
        r.hairLift = p < 0.14 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 4], [0.1, -3, ease], [0.26, 3, ease], [0.42, -1, ease], [0.7, 1], [1, 0]]));
      },
    };
  },

  // Dash-through (out of a run; the cuts open on what she passed at 0.66, behind her). (The fluid
  // pass, 2026-12-05.) A flick of a crouch, squashed, and she springs off stretched and zips through
  // them in two low bounds, leaning hard, both blades swept back like wings (the run's after-images
  // are stills of this, world/melee.js `streak`); skids to a stop past them, squashed and rocking
  // back, the front dagger twirled once over the top back to her guard, overshooting and settling;
  // a beat, eyes shut with a cat smile; as the cuts open behind her a little shrug of a hop, then a
  // wink and a grin and a bob. Tails and hair stream back through the zip and swing on after.
  tfdash(p) {
    const crouch = keyed(p, [[0, 0], [0.06, 1, ease], [0.3, 1], [0.44, 0, ease]]);
    const coil = bump(p, 0, 0.1);
    const bounds = bump(p, 0.07, 0.19) + bump(p, 0.18, 0.3);
    const skid = keyed(p, [[0, 0], [0.28, 0], [0.34, 1, ease], [0.42, 0.7, ease], [0.5, 0, ease], [1, 0]]);
    const pop = keyed(p, [[0, 0], [0.62, 0], [0.68, 1, ease], [0.78, -0.3, ease], [0.88, 0.1, ease], [1, 0]]);
    const bob = settle(p, 0.86);
    const lag = keyed(p, [[0, 0], [0.1, 1, ease], [0.34, 1], [0.48, -0.8, ease], [0.6, 0.4, ease], [0.7, -0.3, ease], [0.82, 0.1, ease], [1, 0]]);
    return {
      face: p < 0.06 ? { lid: 0.4, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < 0.3 ? { lid: 0.3, mouth: 'grit', brows: [[-0.4, 0.5], [-0.4, 0.5]] }
          : p < 0.44 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
            : p < 0.7 ? { closed: [true, true], mouth: 'cat', brows: [[0.2, 0.5], [0.2, 0.5]] }
              : p < 0.94 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [0.04, 80, ease], [0.08, -96, cutE], [0.18, -112, ease], [0.3, -104], [0.38, -90, ease], [0.46, -40, ease], [0.56, 74, cutE], [0.62, 56, ease], [0.68, 64, ease], [0.76, 58, ease], [1, 62]]),
      arm: keyed(p, [[0, 30], [0.04, 36, ease], [0.08, -16, cutE], [0.18, -6, ease], [0.3, -10], [0.38, -2, ease], [0.46, 70, ease], [0.56, 52, cutE], [0.62, 38, ease], [0.68, 44, ease], [0.76, 34, ease], [1, 30]]), firm: true,
      lunge: keyed(p, [[0, 0], [0.06, -1, ease], [0.1, 3, cutE], [0.3, 3], [0.36, -1.6, ease], [0.46, 0.6, ease], [0.56, 0], [1, 0]]),
      lift: q(2.4 * bounds + 1.6 * Math.max(0, pop)),
      tilt: keyed(p, [[0, 0], [0.06, 0.1, ease], [0.1, 0.36, cutE], [0.18, 0.26, ease], [0.24, 0.32, ease], [0.3, 0.28], [0.36, -0.14, ease], [0.46, 0.05, ease], [0.56, -0.02, ease], [0.66, 0], [0.72, -0.05, ease], [0.84, 0.02, ease], [1, 0]]),
      squash: 0.1 * coil - 0.06 * bump(p, 0.07, 0.13) + 0.09 * skid - 0.05 * Math.max(0, pop) + 0.03 * Math.max(0, -pop) + 0.02 * bob,
      rig: (r) => {
        r.backArm = [q(keyed(p, [[0, 0], [0.08, -5, cutE], [0.3, -5], [0.44, -2, ease], [0.58, 0, ease], [1, 0]])), q(keyed(p, [[0, 0], [0.08, 0], [0.36, -1, ease], [0.5, 0, ease], [1, 0]]))];
        // (Zipping along, her feet barely touch: legs scissoring back off the floor till the skid.)
        if (p > 0.02 && p < 0.3) {
          r.air = true;
          const k = Math.min(1, bounds);
          r.frontLeg = [q(lerp(3, 3.8, k)), q(lerp(-2.4, -1.2, k)), Math.round(lerp(12, 24, k))];
          r.backLeg = [q(lerp(-4, -5, k)), q(lerp(-2.6, -2, k)), Math.round(lerp(-40, -58, k))];
        } else danceLegs(r, [crouch, [4.4, 0, 12], [-5, 0, -30]], [skid, [4.6, 0, 6], [-3.8, 0, -8]]);
        r.squat = q(2 * crouch * (1 - seg(p, 0.02, 0.3)) + 1.8 * skid + 0.6 * Math.max(0, -pop) + 0.4 * bob);
        tails(r, q(2.6 * lag));
        r.hairLift = lag > 0.4 ? 1 : lag < -0.4 ? -1 : 0;
        r.hairWave = p > 0.08 && p < 0.34 ? 2 : 0;
        r.hx = q(-0.8 * Math.max(0, lag) + 0.4 * skid);
        r.cape = Math.round(4 * lag);
      },
    };
  },

  // ---------- The Thief's hotbar skills (2026-12-05) ----------

  // Phantom Rush (world/phantom.js, data/phantom.js; the move's clock is the skill's, PHANTOM).
  // (Remade 2026-12-05, the player: "looks very stiff": it held one pose and flipped round in a
  // frame.) A coil with a narrow-eyed pout; then each pass is a low bound through them, pushed off
  // with a stretch: the front dagger cocked up over her shoulder whips down across them mid-bound and
  // the back one hooks round after it; hair, tails and cape streaming and lagging. At each end she
  // lands in a squashed skid and pirouettes round in a little hop, really turning (her side, her back,
  // then her other side; the world turns her as the next pass starts), the tails whipping round.
  // Past them at the last: a skid that overshoots and springs back, both blades flung out wide, eyes
  // shut with a cat smile, then a wink and a grin as they come home on a bob.
  tfphantom(p) {
    const D = PHANTOM_DUR;
    const P = PHANTOM;
    const c = P.crouch / D;
    const r = PHANTOM_RUN / D;
    const pass = P.pass / D;
    const turnF = P.turn / D;
    const starts = Array.from({ length: P.passes }, (_, i) => passAt(i) / D);
    // Each channel keyed through every pass and turn, so it flows on unbroken. (Take 3, 2026-12-05,
    // the player: "phantom rush pose looks stupid": she ran with the front dagger held up over her
    // head like a torch. Now a ninja's run: low, both blades swept back behind her like wings, the
    // front one whipped out ahead in one flat cut as she passes through them and swept back again
    // as she spins round.)
    const wK = [[0, 62], [c * 0.5, 80, ease], [c, -104, ease]];
    const aK = [[0, 30], [c * 0.5, 40, ease], [c, -12, ease]];
    const bxK = [[0, 0], [c, -5, ease]];
    const byK = [[0, 0], [c, 0, ease]];
    for (const [n, a] of starts.entries()) {
      const hit = a + pass * 0.45;
      const end = a + pass;
      // (Every beat its wind-up, its overshoot and its settle: swept back tighter, whipped out flat
      // past level, and back onto it.)
      const cock = a + pass * 0.28;
      const over = hit + pass * 0.18;
      wK.push([a, -104], [cock, -116, ease], [hit, 96, cutE], [over, 114, ease], [end, 100, ease]);
      aK.push([a, -12], [cock, -18, ease], [hit, 84, cutE], [over, 94, ease], [end, 82, ease]);
      bxK.push([a, -5], [cock, -6, ease], [hit, -4, cutE], [end, -5, ease]);
      byK.push([a, 0], [cock, 0], [hit, 1, cutE], [end, 0, ease]);
      if (n < P.passes - 1) {
        // (Round at the end: the cut's follow-through as she skids, then swept back for the next.)
        wK.push([end + turnF * 0.3, 108, ease], [end + turnF * 0.85, -100, ease]);
        aK.push([end + turnF * 0.3, 88, ease], [end + turnF * 0.85, -10, ease]);
      }
    }
    // The finish: up out of the skid with a flick of the front blade down and out, held a beat, then
    // home with a dip.
    wK.push([r + 0.08, 112, ease], [r + 0.16, 132, ease], [r + 0.24, 124, ease], [r + 0.34, 126], [0.82, 54, ease], [0.91, 66, ease], [1, 62]);
    aK.push([r + 0.08, 70, ease], [r + 0.16, 46, ease], [r + 0.24, 52, ease], [r + 0.34, 50], [0.82, 26, ease], [0.91, 33, ease], [1, 30]);
    bxK.push([r + 0.12, -3, ease], [0.82, 0, ease], [1, 0]);
    byK.push([r + 0.12, 0, ease], [1, 0]);
    const oK = [[0, 380], [1, 380]];
    const offK = 0;
    // Where she is in it.
    const coil = bump(p, 0, c * 1.5);
    const bound = Math.max(0, ...starts.map((a) => bump(p, a, a + pass)));
    const push = Math.max(0, ...starts.map((a) => bump(p, a - 0.01, a + pass * 0.35)));
    const cutNow = Math.max(0, ...starts.map((a) => bump(p, a + pass * 0.3, a + pass * 0.75)));
    const turns = starts.slice(0, -1).map((a) => seg(p, a + pass, a + pass + turnF));
    const turnU = turns.find((u) => u > 0 && u < 1) ?? 0;
    const skidT = Math.max(0, ...starts.slice(0, -1).map((a) => bump(p, a + pass - 0.01, a + pass + turnF * 0.7)));
    const hopT = Math.max(0, ...starts.slice(0, -1).map((a) => bump(p, a + pass + turnF * 0.2, a + pass + turnF + 0.01)));
    const running = p > c * 0.5 && p < r;
    const u = Math.max(0, p - r);
    const spring = p > r ? Math.exp(-9 * u) * Math.sin(u * 30) : 0;
    const skid = bump(p, r - 0.02, r + 0.16);
    const bob = settle(p, r + 0.3);
    // The pirouette: her side, then her back, then her other side (the world turns her after).
    const view = turnU > 0.3 && turnU < 0.62 ? 'back' : turnU >= 0.62 ? 'other' : 'ahead';
    return {
      face: p < c ? { lid: 0.4, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : view !== 'ahead' || skidT > 0.5 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
          : p < r ? { lid: 0.3, mouth: cutNow > 0.4 ? 'grit' : 'grin', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
            : p < r + 0.3 ? { closed: [true, true], mouth: 'cat', brows: [[0.2, 0.5], [0.2, 0.5]] }
              : p < 0.95 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, wK) + 6 * spring, arm: keyed(p, aK) - 4 * spring, firm: true,
      offTo: keyed(p, oK), offK,
      turn: view === 'other' ? -1 : 1,
      back: view === 'back',
      lift: q(4.5 * bound + 3 * hopT),
      lunge: q(2.5 * bound - 1.5 * skidT - 1 * skid + 1.5 * spring),
      tilt: 0.34 * bound * (1 - 0.3 * cutNow) + 0.1 * cutNow - 0.16 * skidT - 0.1 * skid + 0.07 * coil + 0.05 * spring,
      squash: 0.07 * coil - 0.07 * push + 0.05 * cutNow + 0.1 * skidT + 0.07 * skid - 0.03 * bob,
      rig: (rg) => {
        if (view === 'back') {
          rg.view = 'back';
          rg.spin = { hand: [q(21.5), q(29)], free: [q(9.5), q(29)] };
        }
        rg.backArm = [q(keyed(p, bxK)), q(keyed(p, byK))];
        if (running) {
          // (Bounding: the legs scissor through each bound, tucked on each little hop round.)
          rg.air = true;
          const k = bound;
          rg.frontLeg = [q(lerp(2.6, 3.8, k)), q(lerp(-5, -1.4, k)), Math.round(lerp(10, 24, k))];
          rg.backLeg = [q(lerp(-1.6, -4.8, k)), q(lerp(-2.6, -2.4, k)), Math.round(lerp(-10, -56, k))];
        } else danceLegs(rg, [coil, [3.4, 0, 8], [-3.6, 0, -12]], [Math.max(skid, Math.min(1, u * 20) * (1 - seg(p, r + 0.2, r + 0.4))), [4.6, 0, 8], [-4, 0, -10]]);
        rg.squat = q(2.6 * coil + 1.8 * skid + 0.5 * bob);
        // Hair, tails and cape stream back through each bound, whip round with each turn, and
        // swing on after the stop.
        const whip = Math.sin(turnU * Math.PI);
        const lag = Math.max(0, ...starts.map((a) => bump(p, a + 0.025, a + pass + 0.035)));
        tails(rg, q(2.8 * lag - 3 * whip - 2 * skid + 2.4 * spring));
        rg.hairLift = bound > 0.4 || hopT > 0.4 ? -1 : skid > 0.4 ? 1 : 0;
        rg.hairWave = running ? 2 : 0;
        rg.hx = q(-0.9 * bound + 0.6 * skid);
        rg.cape = Math.round(5 * lag - 4 * whip - 3 * skid + 3 * spring);
      },
    };
  },

  // Flash Storm (world/flashstorm.js, data/flashstorm.js; the move's clock is the skill's, FLASH).
  // Built in the fluid style from the first draft (every beat its wind-up, overshoot and settle).
  // A start ("o!"), then she sinks into a crouch crossing both daggers at her chest, overshooting
  // and settling, eyes squeezed shut, shivering with it; a little spring up, stretched, and she is
  // gone in her smoke (hidden while the storm plays). She is back in the middle of them in a low,
  // wide crouch, squashed by the landing and springing back, the front blade out ahead, the back
  // one out behind, head bowed, eyes shut with a little smile; then, slowly, breathing, she rises
  // a touch and slides the front blade in and down to her side; click: a tiny snap, every cut
  // bursts behind her, and she pops up out of it with a wink and a grin, a bob as the blades come home.
  tfstorm(p) {
    const D = FLASH.dur;
    const g = FLASH.gather / D;
    const v = FLASH.vanish / D;
    const ap = FLASH.appear / D;
    const ck = FLASH.click / D;
    const shiver = Math.sin(seg(p, g * 0.5, v) * Math.PI * 7) * bump(p, g * 0.5, v);
    const crouch = keyed(p, [[0, 0], [g * 0.4, -0.2, ease], [g, 1, ease], [g + 0.01, 1], [v - 0.008, -0.4, cutE], [v, -0.4]]);
    const low = keyed(p, [[0, 0], [ap, 0], [ap + 0.015, 1.3, cutE], [ap + 0.05, 0.85, ease], [ap + 0.09, 1, ease], [ck - 0.02, 0.8, soft], [ck, 0.82], [ck + 0.04, 0.4, ease], [0.92, 0, ease], [1, 0]]);
    const breathe = Math.sin(seg(p, ap + 0.09, ck) * Math.PI * 2) * bump(p, ap + 0.09, ck);
    const snap = bump(p, ck - 0.005, ck + 0.04);
    const bob = settle(p, 0.9);
    const gone = p >= v && p < ap;
    return {
      face: p < g * 0.4 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
        : p < v ? { closed: [true, true], mouth: 'pout', brows: [[-0.4, 0.6], [-0.4, 0.6]] }
          : p < ck ? { closed: [true, true], mouth: 'cat', brows: [[-0.1, 0.4], [-0.1, 0.4]] }
            : p < 0.97 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [g * 0.4, 80, ease], [g * 0.8, 340, cutE], [g, 330, ease], [v - 0.01, 332], [v, 112], [ap, 112], [ap + 0.015, 118, cutE], [ap + 0.05, 108, ease], [ap + 0.09, 112, ease], [ck - 0.01, 150, soft], [ck + 0.012, 160, cutE], [ck + 0.04, 150, ease], [0.92, 54, ease], [0.96, 66, ease], [1, 62]]) + 2 * shiver,
      arm: keyed(p, [[0, 30], [g * 0.4, 38, ease], [g * 0.8, 68, cutE], [g, 64, ease], [v - 0.01, 66], [v, 72], [ap, 72], [ap + 0.015, 76, cutE], [ap + 0.05, 68, ease], [ap + 0.09, 72, ease], [ck - 0.01, 24, soft], [ck + 0.012, 18, cutE], [ck + 0.04, 24, ease], [0.92, 26, ease], [0.96, 33, ease], [1, 30]]), firm: true,
      offTo: keyed(p, [[0, 380], [g * 0.8, 426, cutE], [g, 420, ease], [1, 420]]),
      offK: keyed(p, [[0, 0], [g * 0.4, 0], [g * 0.8, 1, cutE], [v - 0.01, 1], [v, 0], [1, 0]]),
      lunge: q(-1 * Math.max(0, crouch) + 1.5 * low),
      lift: q(3 * Math.max(0, -crouch) + 1.4 * Math.max(0, snap) * 0 + 1.2 * bump(p, ck + 0.02, ck + 0.1)),
      tilt: 0.1 * Math.max(0, crouch) + 0.16 * low - 0.03 * breathe - 0.04 * bump(p, ck + 0.02, ck + 0.12),
      squash: 0.09 * crouch + 0.1 * Math.max(0, low - 1) * 3 + 0.03 * low + 0.05 * snap - 0.04 * bump(p, ck + 0.02, ck + 0.1) + 0.02 * bob,
      rig: (r) => {
        r.backArm = [q(5 * Math.max(0, crouch) * (p < v ? 1 : 0) - 6 * Math.min(1, low)), q(-6 * Math.max(0, crouch) * (p < v ? 1 : 0) + 1 * Math.min(1, low))];
        if (crouch < -0.1 || gone) {
          r.air = true;
          r.frontLeg = [2.4, -2, 8];
          r.backLeg = [-1.8, -1.6, -14];
        } else danceLegs(r, [Math.max(0, crouch), [3, 0, 6], [-3.2, 0, -10]], [Math.min(1, low), [4.8, 0, 10], [-5.2, 0, -30]]);
        r.squat = q(2.8 * Math.max(0, crouch) + 3.2 * Math.min(1.2, low) + 0.4 * breathe + 0.4 * bob);
        tails(r, q(keyed(p, [[0, 0], [g, 1.5, ease], [v, -2.5, cutE], [ap, -2.5], [ap + 0.03, 2.5, ease], [ap + 0.1, -1, ease], [ck, 0.5, soft], [ck + 0.05, -2, ease], [0.92, 1, ease], [1, 0]]) + 0.5 * breathe));
        r.hairLift = crouch < -0.1 ? -1 : p >= ap && p < ap + 0.04 ? 1 : 0;
        r.hairWave = p > ap && p < ck ? 1 : 0;
        r.hx = q(0.6 * low - 0.4 * bump(p, ck + 0.02, ck + 0.12));
        r.cape = Math.round(keyed(p, [[0, 0], [g, 2, ease], [v, -3, cutE], [ap, -3], [ap + 0.03, 4, ease], [ap + 0.1, 1, ease], [ck, 1], [ck + 0.05, -3, ease], [0.92, 1, ease], [1, 0]]));
      },
    };
  },

  // Twin Boomerang (2026-12-05, the player's pick; world/twinboom.js, its clock data/twinboom.js).
  // A little hitch forward, then she rocks back on her back foot with the front dagger cocked up over
  // her shoulder and the back one down low behind her, tongue out, one eye shut, aiming; whips both
  // through at once, overhand and underhand, with a yell, stepping into it, and lets go (from here
  // they're drawn flying, render/thief-fx.js, and her hands are empty); follows through low with both
  // hands flung out after them, hair and tails whipping past, then bounces up onto her toes to
  // watch them go, grinning.
  tfboom(p, dur = TWIN_BOOM.dur) {
    const T = TWIN_BOOM;
    const k = (t) => t / dur;
    const coil = soft(seg(p, k(0.05), k(T.coil))) * (1 - soft(seg(p, k(T.coil), k(T.release))));
    const thru = bump(p, k(T.release - 0.02), k(T.release + 0.18));
    const toes = bump(p, k(T.release + 0.14), 1);
    const bob = settle(p, k(T.release + 0.26));
    const gone = p >= k(T.release) ? 1 : 0;
    return {
      face: p < k(0.05) ? { mouth: 'o', brows: [[0.2, 0.5], [0.2, 0.5]] }
        : p < k(T.coil + 0.02) ? { closed: [false, true], mouth: 'tongue', brows: [[-0.3, 0.6], [0.2, 0.3]] }
          : p < k(T.release + 0.08) ? { closed: [true, true], mouth: 'yell', brows: [[-0.1, 0.8], [-0.1, 0.8]] }
            : p < k(T.release + 0.16) ? { mouth: 'o', brows: [[0.3, -0.3], [0.3, -0.3]] } : { lid: 0.1, mouth: 'grin', brows: [[0.2, 0.5], [0.2, 0.5]] },
      weapon: keyed(p, [[0, 62], [k(0.05), 76, ease], [k(T.coil), -112, ease], [k(T.coil + 0.02), -118], [k(T.release), 96, cutE], [k(T.release + 0.1), 122, ease], [k(T.release + 0.2), 104, soft], [1, 62, soft]]),
      arm: keyed(p, [[0, 30], [k(0.05), 24, ease], [k(T.coil), 154, ease], [k(T.coil + 0.02), 158], [k(T.release), 98, cutE], [k(T.release + 0.1), 74, ease], [k(T.release + 0.2), 82, soft], [k(T.release + 0.3), 52, soft], [1, 30, soft]]),
      thrown: gone, offThrown: gone,
      offTo: keyed(p, [[0, 380], [k(T.coil), 300, ease], [k(T.release), 450, cutE], [1, 450]]),
      offK: keyed(p, [[0, 0], [k(0.05), 0.4, ease], [k(T.coil), 1, ease], [1, 1]]),
      lift: q(3 * toes),
      lunge: q(1 * bump(p, 0, k(0.08)) - 2.5 * coil + 4 * thru - 1 * bob),
      // (Rocked right back on her heels, then thrown forward into it, then up and back a touch.)
      tilt: 0.03 * bump(p, 0, k(0.08)) - 0.15 * coil + 0.2 * thru - 0.05 * toes,
      squash: -0.03 * bump(p, 0, k(0.08)) + 0.07 * coil - 0.04 * thru + 0.06 * bump(p, k(T.release + 0.1), k(T.release + 0.2)) - 0.05 * toes + 0.025 * bob,
      trail: false,
      rig: (r) => {
        r.squat = q(1.6 * coil + 1.4 * thru + 0.6 * bob);
        // (Weight on the back foot winding up; a big step in with the throw; up on her toes after.)
        danceLegs(r, [coil, [2.6, 0, 10], [-3.6, 0, -14]], [thru, [4.6, 0, 16], [-3.4, 0, -12]], [toes, [2.2, -1.2, 6], [-2.4, -1.4, -12]]);
        // (The back hand: down low behind her winding up, swung through underhand, flung out ahead.)
        r.backArm = [q(-5 * coil + 7 * thru + 2 * toes), q(3 * coil - 4 * thru - 2 * toes)];
        r.hx = q(-0.8 * coil + 1 * thru - 0.4 * toes);
        tails(r, q(keyed(p, [[0, 0], [k(0.05), -1], [k(T.coil), 2.5, ease], [k(T.release), -3, cutE], [k(T.release + 0.14), 1.5, ease], [k(T.release + 0.24), -1, soft], [1, 0, soft]])));
        r.hairLift = thru > 0.4 ? -1 : coil > 0.5 ? 1 : toes > 0.5 ? -1 : 0;
        r.hairWave = thru > 0.3 ? 2 : coil > 0.4 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [k(T.coil), -2, ease], [k(T.release), 5, cutE], [k(T.release + 0.16), -1, ease], [1, 0, soft]]));
      },
    };
  },
  // The catch: both daggers whirl in crossing at her chest; she snatches them out of the air with
  // both hands flung out (jolted back a step), twirls both round on a little hop, the front one over
  // and the back one under, lands with them crossed at her chest with a wink, then flicks them home.
  tfcatch(p, dur = TWIN_BOOM.catchDur) {
    const snatch = 1 - soft(seg(p, 0, 0.14));
    const hop = bump(p, 0.1, 0.6);
    const land = bump(p, 0.56, 0.78);
    const cross = soft(seg(p, 0.56, 0.66)) * (1 - soft(seg(p, 0.8, 0.92)));
    const bob = settle(p, 0.86);
    return {
      face: p < 0.14 ? { mouth: 'o', brows: [[0.3, -0.2], [0.3, -0.2]] } : p < 0.56 ? { mouth: 'grin', closed: [true, true] } : p < 0.9 ? { mouth: 'cat', closed: [false, true], brows: [[0.2, 0.3], [0.3, -0.2]] } : undefined,
      // (A whirl and a half over the top into the cross, then on home: blends take the short way round.)
      weapon: keyed(p, [[0, 98], [0.1, 108, ease], [0.58, 690, ease], [0.64, 682, ease], [0.82, 690, soft], [0.94, 776, ease], [1, 782, soft]]),
      arm: keyed(p, [[0, 92], [0.1, 100, ease], [0.34, 128, ease], [0.58, 68, ease], [0.64, 64, ease], [0.82, 66], [0.94, 26, ease], [1, 30, soft]]),
      offTo: keyed(p, [[0, 460], [0.1, 470, ease], [0.58, 66, ease], [0.64, 74, ease], [0.82, 66, soft], [1, 20, ease]]),
      offK: keyed(p, [[0, 1], [0.82, 1], [1, 0, ease]]),
      lift: q(6 * hop),
      lunge: q(-2 * snatch + 1 * hop - 1 * land),
      tilt: -0.08 * snatch + 0.05 * hop + 0.04 * land - 0.03 * cross,
      squash: 0.08 * snatch - 0.05 * hop + 0.09 * land + 0.025 * bob,
      trail: false,
      rig: (r) => {
        r.squat = q(1.4 * snatch + 1.8 * land + 0.6 * bob);
        danceLegs(r, [hop, [2.4, -2.2, 12], [-2, -1.6, -10]]);
        if (hop > 0.5) r.air = true;
        r.backArm = [q(6 * snatch - 2 * hop + 3 * cross), q(-3 * snatch - 3 * hop - 2 * cross)];
        r.hx = q(-1 * snatch + 0.5 * hop - 0.6 * land);
        tails(r, q(keyed(p, [[0, 0], [0.08, -2.5, ease], [0.34, 2, ease], [0.6, -2, ease], [0.76, 1.2, soft], [1, 0, soft]])));
        r.hairLift = hop > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.hairWave = hop > 0.2 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.08, -3, ease], [0.34, 3, ease], [0.62, -2, ease], [1, 0, soft]]));
      },
    };
  },

  // Shadow Dash (2026-12-05, the player's pick; world/sdash.js, its clock data/sdash.js): three
  // endings, picked by where the dash takes her, all off the same start: a flick of a crouch with a
  // narrow-eyed pout, then a ninja's zip, low and leaning, both blades swept back like wings, legs
  // tucked, hair, tails and cape streaming, her head lagging behind.
  // Along the floor: she brakes into a wide skid, sliding on, both blades flung out ahead on the
  // brake, head and tails whipping forward, springs back off it with her tongue out, and settles.
  tfsdash(p, dur = SDASH.dur) {
    const g = SDASH.go / dur;
    const z = (SDASH.go + SDASH.zip) / dur;
    const coil = bump(p, 0, g * 1.4);
    const zipT = soft(seg(p, g * 0.6, g)) * (1 - soft(seg(p, z - 0.02, z + 0.05)));
    const skid = bump(p, z - 0.03, z + 0.32);
    const u = Math.max(0, p - z);
    const spring = p > z ? Math.exp(-8 * u) * Math.sin(u * 26) : 0;
    const bob = settle(p, 0.8);
    return {
      face: p < g ? { lid: 0.45, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < z ? { lid: 0.3, mouth: 'grin', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
          : p < z + 0.26 ? { closed: [false, true], mouth: 'tongue', brows: [[0.2, 0.4], [0.3, 0.2]] }
            : p < 0.94 ? { lid: 0.1, mouth: 'grin', brows: [[0.2, 0.5], [0.2, 0.5]] } : undefined,
      weapon: keyed(p, [[0, 62], [g * 0.5, 78, ease], [g, -96, ease], [(g + z) / 2, -112, ease], [z, -104], [z + 0.07, 110, cutE], [z + 0.17, 126, ease], [z + 0.28, 112, soft], [0.84, 58, ease], [0.93, 67, ease], [1, 62]]),
      arm: keyed(p, [[0, 30], [g * 0.5, 22, ease], [g, -8, ease], [(g + z) / 2, -16, ease], [z, -12], [z + 0.07, 76, cutE], [z + 0.17, 58, ease], [z + 0.28, 63, soft], [0.84, 26, ease], [0.93, 33, ease], [1, 30]]), firm: true,
      offTo: 380, offK: 0,
      lift: q(3 * zipT),
      lunge: q(-1 * coil + 2 * zipT - 2 * skid + 1.4 * spring),
      tilt: -0.05 * coil + 0.32 * zipT - 0.18 * skid + 0.05 * spring,
      squash: 0.08 * coil - 0.05 * zipT + 0.08 * bump(p, z, z + 0.12) + 0.025 * bob,
      trail: false,
      rig: (r) => {
        if (zipT > 0.5) {
          r.air = true;
          r.frontLeg = [2.6, -3, 14];
          r.backLeg = [-3, -1.6, -22];
        } else danceLegs(r, [coil, [2, 0, 6], [-2.6, 0, -8]], [skid, [5, 0, 14], [-4.6, 0, -26]]);
        r.squat = q(2 * coil + 2.6 * skid + 0.5 * bob);
        r.backArm = [q(-5 * zipT + 3 * skid), q(-2 * skid)];
        r.hx = q(-1 * zipT + 1 * skid - 0.5 * spring);
        tails(r, q(keyed(p, [[0, 0], [g, 1.5, ease], [g + 0.05, -3, cutE], [z, -3], [z + 0.07, 3, ease], [z + 0.17, -1.5, ease], [z + 0.3, 0.8, soft], [1, 0, soft]])));
        r.hairWave = zipT > 0.3 ? 2 : skid > 0.3 ? 1 : 0;
        r.hairLift = zipT > 0.5 ? -1 : skid > 0.5 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [g, 2, ease], [g + 0.05, -4, cutE], [z, -4], [z + 0.07, 4, ease], [z + 0.2, -1, ease], [1, 0, soft]]));
      },
    };
  },
  // Ending out in the air: off the end of the zip she tucks into a quick front flip, then opens out
  // with both blades flung wide and her legs dangling, a delighted grin, and drifts down.
  tfsdashair(p, dur = SDASH.dur) {
    const g = SDASH.go / dur;
    const z = (SDASH.go + SDASH.zip) / dur;
    const coil = bump(p, 0, g * 1.4);
    const zipT = soft(seg(p, g * 0.6, g)) * (1 - soft(seg(p, z - 0.02, z + 0.04)));
    const flip = ease(seg(p, z - 0.02, z + 0.3));
    const tucked = bump(p, z - 0.04, z + 0.3);
    const open = soft(seg(p, z + 0.24, z + 0.36));
    const bob = settle(p, z + 0.34);
    return {
      face: p < g ? { lid: 0.45, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < z ? { lid: 0.3, mouth: 'grin', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
          : p < z + 0.3 ? { closed: [true, true], mouth: 'cat', brows: [[0.2, 0.5], [0.2, 0.5]] }
            : { mouth: 'grin', brows: [[0.4, 0.6], [0.4, 0.6]] },
      weapon: keyed(p, [[0, 62], [g * 0.5, 78, ease], [g, -96, ease], [(g + z) / 2, -112, ease], [z, -104], [z + 0.14, -150, ease], [z + 0.3, 132, ease], [z + 0.38, 120, soft], [1, 116, soft]]),
      arm: keyed(p, [[0, 30], [g * 0.5, 22, ease], [g, -8, ease], [(g + z) / 2, -16, ease], [z, -12], [z + 0.14, 40, ease], [z + 0.3, 112, ease], [z + 0.38, 102, soft], [1, 98, soft]]), firm: true,
      offTo: keyed(p, [[0, 380], [z + 0.24, 380], [z + 0.34, 300, ease], [1, 306, soft]]),
      offK: keyed(p, [[0, 0], [z + 0.22, 0], [z + 0.32, 1, ease], [1, 1]]),
      air: tucked > 0.05 ? 1 : 0,
      lift: q(3 * zipT),
      lunge: q(-1 * coil + 2 * zipT),
      tilt: -0.05 * coil + 0.28 * zipT * (1 - flip) + Math.PI * 2 * flip - 0.06 * open + 0.03 * bob,
      squash: 0.08 * coil - 0.05 * zipT + 0.06 * tucked - 0.04 * bump(p, z + 0.28, z + 0.42) + 0.02 * bob,
      trail: false,
      rig: (r) => {
        if (tucked > 0.3) tuck(r);
        else if (p > g * 0.6) {
          r.air = true;
          r.frontLeg = open > 0.5 ? [1.6, -1, 6] : [2.6, -3, 14];
          r.backLeg = open > 0.5 ? [-1.4, -0.6, -8] : [-3, -1.6, -22];
        } else danceLegs(r, [coil, [2, 0, 6], [-2.6, 0, -8]]);
        r.squat = q(2 * coil);
        r.backArm = [q(-5 * zipT - 3 * open), q(-3 * open)];
        r.hx = q(-1 * zipT + 0.6 * open);
        tails(r, q(keyed(p, [[0, 0], [g, 1.5, ease], [g + 0.05, -3, cutE], [z, -3], [z + 0.15, 2.5, ease], [z + 0.3, -1.5, ease], [z + 0.42, 1, soft], [1, 0, soft]])));
        r.hairWave = zipT > 0.3 || tucked > 0.3 ? 2 : 1;
        r.hairLift = zipT > 0.5 ? -1 : open > 0.5 ? -1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [g, 2, ease], [g + 0.05, -4, cutE], [z, -4], [z + 0.15, 4, ease], [z + 0.32, -2, ease], [1, 1, soft]]));
      },
    };
  },
  // Coming down onto the floor: she dives, steep and tucked, both blades swept up behind her, and
  // stomps down into a deep squashed crouch with both blades flung out wide, eyes shut, then bounces
  // up out of it with a wink as the blades come home.
  tfsdashdown(p, dur = SDASH.dur) {
    const g = SDASH.go / dur;
    const z = (SDASH.go + SDASH.zip) / dur;
    const coil = bump(p, 0, g * 1.4);
    const zipT = soft(seg(p, g * 0.6, g)) * (1 - soft(seg(p, z - 0.02, z + 0.02)));
    const stomp = keyed(p, [[0, 0], [z - 0.01, 0], [z + 0.02, 1.3, cutE], [z + 0.08, 0.85, ease], [z + 0.14, 1, ease], [z + 0.3, 0.9], [z + 0.4, 0, ease], [1, 0]]);
    const pop = bump(p, z + 0.34, z + 0.5);
    const bob = settle(p, z + 0.46);
    return {
      face: p < g ? { lid: 0.45, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : p < z ? { lid: 0.2, mouth: 'grit', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
          : p < z + 0.32 ? { closed: [true, true], mouth: 'cat', brows: [[-0.1, 0.4], [-0.1, 0.4]] }
            : p < 0.95 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon: keyed(p, [[0, 62], [g * 0.5, 78, ease], [g, -60, ease], [z - 0.02, -40], [z + 0.02, 150, cutE], [z + 0.08, 140, ease], [z + 0.3, 146], [z + 0.42, 54, ease], [z + 0.5, 68, ease], [1, 62, soft]]),
      arm: keyed(p, [[0, 30], [g * 0.5, 22, ease], [g, -30, ease], [z - 0.02, -36], [z + 0.02, 34, cutE], [z + 0.08, 26, ease], [z + 0.3, 30], [z + 0.42, 24, ease], [z + 0.5, 34, ease], [1, 30, soft]]), firm: true,
      offTo: keyed(p, [[0, 380], [z, 380], [z + 0.04, 300, cutE], [z + 0.3, 304], [1, 380, ease]]),
      offK: keyed(p, [[0, 0], [z - 0.01, 0], [z + 0.03, 1, cutE], [z + 0.32, 1], [z + 0.44, 0, ease], [1, 0]]),
      lift: q(3 * zipT + 3 * pop),
      lunge: q(-1 * coil + 1.5 * zipT + 1 * stomp),
      tilt: -0.05 * coil + 0.46 * zipT + 0.12 * Math.min(1, stomp) - 0.04 * pop,
      squash: 0.08 * coil - 0.07 * zipT + 0.12 * Math.max(0, stomp - 1) * 3 + 0.04 * Math.min(1, stomp) - 0.05 * pop + 0.025 * bob,
      trail: false,
      rig: (r) => {
        if (zipT > 0.5) tuck(r);
        else if (pop > 0.5) {
          r.air = true;
          r.frontLeg = [2.2, -2, 8];
          r.backLeg = [-2, -1.6, -10];
        } else danceLegs(r, [coil, [2, 0, 6], [-2.6, 0, -8]], [Math.min(1, stomp), [5, 0, 12], [-5, 0, -26]]);
        r.squat = q(2 * coil + 3.2 * Math.min(1.2, stomp) + 0.5 * bob);
        r.backArm = [q(-4 * zipT - 5 * Math.min(1, stomp)), q(-2 * zipT + 1 * Math.min(1, stomp))];
        r.hx = q(-0.8 * zipT + 0.8 * Math.min(1, stomp) - 0.5 * pop);
        tails(r, q(keyed(p, [[0, 0], [g, 1.5, ease], [z - 0.02, -3, ease], [z + 0.03, 3, cutE], [z + 0.12, -1.5, ease], [z + 0.36, 0.5], [z + 0.46, -2, ease], [1, 0, soft]])));
        r.hairWave = zipT > 0.3 ? 2 : stomp > 0.5 ? 1 : 0;
        r.hairLift = zipT > 0.5 ? -1 : stomp > 0.9 ? 1 : pop > 0.5 ? -1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [g, 2, ease], [z - 0.02, -4, ease], [z + 0.03, 4, cutE], [z + 0.14, -1, ease], [z + 0.46, -2, ease], [1, 0, soft]]));
      },
    };
  },

  // Whirl Dance (2026-12-05, the player's pick, a hold: world/whirldance.js, its clock
  // data/whirldance.js; remade the same day, the player: "she stands in place spinning so fast ...
  // shes a bit blur'd", then "need it to be very fluid", then "she needs to spin on the ground").
  // Her feet never leave the floor. A dip, knees bent and arms drawn in; a stretch up, both daggers
  // swept up over her head, overshooting and settling; then she opens her arms and the spin winds
  // up, her first turns seen turning (ahead, the other side, her back), into a blur flat out
  // (render/whirl-blur.js smears her), feet planted close together, knees soft, hair, tails and
  // cape flung out, eyes squeezed shut with a grin. Let go: she winds down like a top over a turn
  // or so, arms drawing in, slowing to face ahead; then a stamp, both blades flung up as the ring
  // of daggers bursts out, into an arabesque on her planted foot, leaning in, back leg up behind
  // her, overshooting and settling, with a wink; then home on a bob. Held, it goes on
  // (world/whirldance.js stretches `dur`).
  tfwhirl(p, dur = 1.6) {
    const W = WDANCE;
    const e = p * dur;
    const ts = dur - W.fin - W.end;
    const stop = ts + W.fin;
    const { a, v } = wdanceSpin(e, dur);
    const sp = Math.min(1, v / W.speed);
    const th = a * Math.PI * 2;
    const cs = Math.cos(th);
    // The rise, keyed in seconds: a dip, up on her toe, the overshoot, the settle.
    const r = (t) => Math.min(1, t / dur);
    const dip = bump(e, 0, W.rise * 0.45);
    const toe = soft(seg(e, W.rise * 0.3, W.rise)) * (1 - soft(seg(e, stop - 0.04, stop + 0.04)));
    const open = soft(seg(e, W.rise * 0.85, W.rise + W.ramp * 0.55));
    const inK = soft(seg(e, ts, ts + W.fin * 0.7));
    const turning = e >= W.rise * 0.95 && e < stop - 0.01;
    const ph = ((a % 1) + 1) % 1;
    const view = !turning ? 'ahead' : ph >= W.backFrom && ph < W.backTo ? 'back' : ph >= W.turnAt && ph < W.backFrom ? 'other' : 'ahead';
    // The fling and the pose.
    const fl = (t) => Math.min(1, (stop + t) / dur);
    const leap = bump(e, stop - 0.04, stop + 0.16);
    const arab = soft(seg(e, stop + 0.06, stop + 0.14)) * (1 - soft(seg(e, stop + 0.32, dur - 0.04)));
    const bob = settle(p, fl(0.36));
    const after = e >= stop - 0.06;
    // Spinning: arms out wide (the front one out ahead, the back one out behind), drawn in as she
    // winds down; flat out they lift a touch with the speed.
    const wSpin = 92 - 26 * inK + 6 * sp;
    const aSpin = 90 - 34 * inK + 8 * sp;
    const riseW = keyed(e / dur, [[0, 62], [r(W.rise * 0.45), 84, ease], [r(W.rise * 0.85), -4, ease], [r(W.rise), 4, soft], [1, 4]]);
    const riseA = keyed(e / dur, [[0, 30], [r(W.rise * 0.45), 18, ease], [r(W.rise * 0.85), 178, ease], [r(W.rise), 170, soft], [1, 170]]);
    const weapon = after ? keyed(p, [[fl(-0.06), wSpin], [fl(-0.02), 168, ease], [fl(0.04), 8, cutE], [fl(0.1), -6, ease], [fl(0.18), 36, ease], [fl(0.26), 44, soft], [fl(0.34), 40, soft], [fl(0.44), 58, ease], [1, 62, soft]])
      : lerp(riseW, wSpin, open);
    const arm = after ? keyed(p, [[fl(-0.06), aSpin], [fl(-0.02), 22, ease], [fl(0.04), 164, cutE], [fl(0.1), 172, ease], [fl(0.18), 116, ease], [fl(0.26), 126, soft], [fl(0.34), 122, soft], [fl(0.44), 32, ease], [1, 30, soft]])
      : lerp(riseA, aSpin, open);
    const A = 9.4 - 2.4 * inK;
    return {
      face: view === 'back' ? undefined
        : e < W.rise * 0.45 ? { lid: 0.3, mouth: 'pout', brows: [[-0.2, 0.5], [-0.2, 0.5]] }
          : e < W.rise ? { closed: [true, true], mouth: 'cat', brows: [[0.2, 0.5], [0.2, 0.5]] }
            : !after ? (sp > 0.6 ? { closed: [true, true], mouth: 'grin', brows: [[0.3, 0.5], [0.3, 0.5]] } : { lid: 0.15, mouth: 'grin', brows: [[0.3, 0.6], [0.3, 0.6]] })
              : e < stop + 0.08 ? { mouth: 'o', brows: [[0.3, 0.7], [0.3, 0.7]] }
                : e < dur - 0.06 ? { closed: [false, true], mouth: 'grin', brows: [[0.3, 0.5], [0.2, 0.6]] } : undefined,
      weapon, arm, firm: true,
      offTo: keyed(p, [[0, 380], [fl(-0.02), 380], [fl(0.04), 470, cutE], [fl(0.18), 300, ease], [fl(0.32), 300], [1, 380, ease]]),
      offK: keyed(p, [[0, 0], [fl(-0.04), 0], [fl(0.02), 1, ease], [fl(0.36), 1], [fl(0.46), 0, ease], [1, 0]]),
      turn: view === 'other' ? -1 : 1,
      back: view === 'back',
      lift: 0,
      lunge: q(1.5 * arab - 0.6 * bob),
      tilt: -0.03 * dip + 0.02 * Math.sin(th * 2) * sp - 0.04 * leap + 0.2 * arab + 0.02 * bob,
      squash: 0.07 * dip - 0.05 * bump(e, W.rise * 0.4, W.rise * 1.1) + 0.03 * bump(e, W.rise * 0.95, W.rise * 1.3) + 0.05 * bump(e, stop - 0.08, stop - 0.02) + 0.06 * leap - 0.03 * bump(e, stop + 0.1, stop + 0.2) + 0.025 * bob,
      trail: false,
      rig: (rr) => {
        if (view === 'back') {
          rr.view = 'back';
          rr.spin = { hand: [q(15.5 + cs * A), q(27)], free: [q(15.5 - cs * (A - 1)), q(27)] };
        }
        // (Planted: feet close together through the spin, so turning her round never shifts them;
        // set wide for the stamp; the back leg up behind her in the arabesque, the front one down.)
        if (arab > 0.05) danceLegs(rr, [arab, [0.6, 0, 2], [-4.4, -7, -70]]);
        else danceLegs(rr, [dip, [1.6, 0, 4], [-1.8, 0, -4]], [toe, [0.5, 0, 3], [-0.5, 0, -3]], [leap, [2.6, 0, 8], [-2.6, 0, -10]]);
        rr.squat = q(2.2 * dip + 0.8 * toe * sp + 1.2 * bump(e, stop - 0.08, stop - 0.01) + 1.6 * leap + 1 * bump(e, stop + 0.1, stop + 0.22) + 0.5 * bob);
        rr.backArm = view === 'back' ? [0, 0] : [q(-2 * dip + (-7 * open * (1 - inK) + 2 * inK) * (after ? 0 : 1) - 7 * arab), q(1 * dip - 3 * open * (1 - inK) * (after ? 0 : 1) - 5 * arab)];
        rr.hx = q(-0.6 * dip + 0.5 * bump(e, W.rise * 0.6, W.rise * 1.2) + 0.6 * arab);
        tails(rr, q((2.6 + 0.6 * Math.sin(th * 2)) * sp + keyed(p, [[0, 0], [r(W.rise * 0.45), -1, ease], [r(W.rise), 1.2, ease], [r(W.rise + 0.1), 0, soft], [fl(-0.02), 0], [fl(0.04), -3, cutE], [fl(0.16), 2, ease], [fl(0.3), -1, soft], [1, 0, soft]])));
        rr.hairWave = sp > 0.3 ? 2 : arab > 0.3 || open > 0.3 ? 1 : 0;
        rr.hairLift = leap > 0.4 ? 1 : toe > 0.6 && open < 0.4 ? -1 : 0;
        rr.cape = Math.round((4 + Math.sin(th * 2)) * sp + keyed(p, [[0, 0], [r(W.rise * 0.45), -1, ease], [r(W.rise), 2, ease], [fl(-0.02), 0], [fl(0.04), 4, cutE], [fl(0.18), -2, ease], [1, 0, soft]]));
      },
    };
  },

  // ---------- The Archer's Z string (world/melee.js QV_STRING, 2026-12-05) ----------
  // Three snappy quick shots, each its own little act, then the power shot. The giant bow (1.4x,
  // render/hero.js BIG_BOW): 0 upright and aimed level, below 0 tipped back, the arm at 95 holding it
  // out level (sunBow's clock). Her feet stay planted: every hop is straight up and down.

  // Snap (loose at 0.52): a little dip to wind up, her hand dips back to the quiver at her hip
  // as the bow swings up past level and settles back onto the aim; the arrow swept onto the string
  // and drawn, one eye squeezed shut, tongue poking out; loose: the bow kicks up, her hand flies back,
  // she pops up on her toes grinning, then two little bobs as the bow sinks home.
  qvsnap(p) {
    const h = quiverHand(p, { reach: 0.1, pluck: 0.2, nock: 0.3, drawn: 0.46, loose: 0.52, home: 0.9 });
    const wind = bump(p, 0, 0.16);
    const toes = bump(p, 0.52, 0.78);
    const bob = settle(p, 0.74);
    return {
      face: p < 0.12 ? { lid: 0.3, mouth: 'pout', brows: [[-0.2, 0.4], [-0.2, 0.4]] }
        : !h.shot ? (p > 0.28 ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] } : { lid: 0.2, mouth: 'o', brows: [[0, 0.6], [0, 0.6]] })
          : p < 0.84 ? { lid: 0.15, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, -40], [0.1, -50, ease], [0.24, 8, cutE], [0.32, -3, soft], [0.4, 1, soft], [0.52, 0], [0.56, -15, ease], [0.66, -6, soft], [0.76, -10, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.1, 62, ease], [0.24, 101, cutE], [0.32, 93, soft], [0.4, 96, soft], [0.52, 95], [0.56, 102, ease], [0.66, 96, soft], [0.76, 98, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(3 * toes), lunge: keyed(p, [[0, 0], [0.1, -0.8], [0.24, 0.8], [0.52, 0.4], [0.56, -2.2, ease], [0.8, -0.6, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.1, 0.05, ease], [0.24, -0.04, cutE], [0.46, -0.03], [0.56, -0.1, ease], [0.72, 0.03, soft], [0.86, -0.01, soft], [1, 0, soft]]),
      squash: 0.06 * wind - 0.05 * bump(p, 0.12, 0.3) + 0.06 * bump(p, 0.5, 0.6) - 0.05 * toes + 0.025 * bob,
      rig: (r) => {
        r.backArm = h.hand;
        danceLegs(r, [soft(seg(p, 0.04, 0.24)) * (1 - soft(seg(p, 0.8, 1))), [2.6, 0, 0], [-2.8, 0, -2]], [toes, [2.4, -1, 6], [-2.6, -1.4, -14]]);
        r.squat = q(1.4 * wind + 0.8 * bob);
        r.tx = q(-1 * h.kick + 0.6 * bump(p, 0.12, 0.3));
        tails(r, keyed(p, [[0, 0], [0.12, -1.5], [0.26, 1.5], [0.4, 0], [0.54, 0], [0.6, 3, ease], [0.72, -1.5, soft], [0.86, 0.8, soft], [1, 0, soft]]));
        if (toes > 0.5) r.hairLift = -1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.12, 2], [0.26, -2], [0.54, 0], [0.6, -4, ease], [0.76, 2, soft], [1, 0, soft]]));
      },
    };
  },

  // Dip (loose at 0.54): she drops down into a deep crouch, knees out, plucking the arrow on the
  // way down, comes up level from down there with both eyes narrowed and a pout, holds a beat,
  // loose: the bow kicks, she springs up tall with a shoulder shimmy and a wink, and settles.
  qvdip(p) {
    const h = quiverHand(p, { reach: 0.1, pluck: 0.2, nock: 0.32, drawn: 0.48, loose: 0.54, home: 0.9 });
    const dip = keyed(p, [[0, 0], [0.16, 1.1, ease], [0.24, 0.92, soft], [0.5, 1], [0.6, 0.8], [0.74, 0, soft]]);
    const spring = bump(p, 0.6, 0.84);
    const shimmy = Math.sin(seg(p, 0.66, 0.9) * Math.PI * 3) * bump(p, 0.66, 0.9);
    const bob = settle(p, 0.82);
    return {
      face: p < 0.2 ? { lid: 0.1, mouth: 'o', brows: [[0, 0.7], [0, 0.7]] }
        : !h.shot ? { lid: 0.45, mouth: 'pout', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
          : p < 0.9 ? { closed: [false, true], mouth: 'cat', brows: [[0.2, 0.4], [0.1, 0.6]] } : undefined,
      weapon: keyed(p, [[0, -40], [0.14, -58, ease], [0.3, 6, cutE], [0.38, -2, soft], [0.54, 2], [0.58, -14, ease], [0.7, -4, soft], [0.8, -9, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.14, 58, ease], [0.3, 98, cutE], [0.38, 92, soft], [0.54, 93], [0.58, 100, ease], [0.7, 95, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(2.6 * spring), lunge: keyed(p, [[0, 0], [0.16, 1.2, ease], [0.5, 0.8], [0.58, -1.8, ease], [0.8, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.16, 0.09, ease], [0.26, 0.05, soft], [0.54, 0.05], [0.6, -0.06, ease], [0.76, 0.03, soft], [1, 0, soft]]) + 0.03 * shimmy,
      squash: 0.08 * dip * (1 - 0.3 * h.kick) + 0.04 * bump(p, 0.52, 0.6) - 0.06 * spring + 0.02 * bob,
      rig: (r) => {
        r.backArm = h.hand;
        r.squat = q(3.6 * dip + 0.8 * bob);
        danceLegs(r, [dip, [3.8, 0, 8], [-3.8, 0, -10]], [spring, [2.2, -1, 4], [-2.4, -1.2, -10]]);
        r.tx = q(-1 * h.kick + 0.8 * shimmy);
        tails(r, keyed(p, [[0, 0], [0.14, -2.5, ease], [0.26, 1.5, soft], [0.4, 0], [0.56, 0], [0.62, 2.5, ease], [0.72, -2, soft], [0.86, 1, soft], [1, 0, soft]]));
        if (spring > 0.5) r.hairLift = -1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.16, 4], [0.3, 2], [0.56, 1], [0.62, -4, ease], [0.78, 2, soft], [1, 0, soft]]));
      },
    };
  },

  // Hop (loose at 0.5): a quick crouch, then up she pops straight up, knees tucked, plucking the arrow
  // as she rises; the shot loosed right at the top, eyes wide; she hangs there a moment, floats down,
  // lands soft in a squish and bounces it off.
  qvhop(p) {
    const h = quiverHand(p, { reach: 0.08, pluck: 0.18, nock: 0.28, drawn: 0.45, loose: 0.5, home: 0.9 });
    const crouch = bump(p, 0, 0.16);
    const up = keyed(p, [[0.12, 0], [0.3, 0.86, ease], [0.42, 1, soft], [0.56, 1], [0.64, 0.86, soft], [0.76, 0, easeIn]]);
    const land = bump(p, 0.75, 0.9);
    const bob = settle(p, 0.86);
    const rising = p < 0.46;
    return {
      face: p < 0.14 ? { lid: 0.3, mouth: 'pout', brows: [[-0.3, 0.5], [-0.3, 0.5]] }
        : !h.shot ? (p > 0.28 ? { closed: [false, true], mouth: 'o', brows: [[-0.2, 0.6], [0.3, 0.3]] } : { lid: 0, mouth: 'open', brows: [[0, 0.8], [0, 0.8]] })
          : p < 0.74 ? { lid: 0, mouth: 'open', brows: [[-0.1, 0.9], [-0.1, 0.9]] } : p < 0.92 ? { closed: [true, true], mouth: 'grin' } : undefined,
      weapon: keyed(p, [[0, -40], [0.12, -52, ease], [0.28, 6, cutE], [0.36, -2, soft], [0.5, 0], [0.54, -14, ease], [0.66, -5, soft], [0.8, -20, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.12, 60, ease], [0.28, 100, cutE], [0.36, 94, soft], [0.5, 95], [0.54, 101, ease], [0.66, 96, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(12 * up), lunge: -1.6 * h.kick,
      tilt: keyed(p, [[0, 0], [0.12, 0.06, ease], [0.3, -0.05, cutE], [0.46, 0.02, soft], [0.54, -0.07, ease], [0.7, 0.03, soft], [0.84, 0.04], [1, 0, soft]]),
      squash: 0.07 * crouch - 0.07 * bump(p, 0.12, 0.3) + 0.04 * bump(p, 0.62, 0.76) + 0.09 * land + 0.025 * bob,
      rig: (r) => {
        r.backArm = h.hand;
        r.squat = q(2 * crouch + 2.4 * land + 0.8 * bob);
        if (up > 0.2) {
          r.air = true;
          const tk = Math.min(1, up * 1.2);
          r.frontLeg = [2.4, q(-4.6 * tk), Math.round(16 * tk)];
          r.backLeg = [-2, q(-3.6 * tk), Math.round(-24 * tk)];
        } else danceLegs(r, [soft(seg(p, 0.02, 0.12)) * (1 - soft(seg(p, 0.84, 1))), [2.6, 0, 0], [-2.8, 0, -2]]);
        tails(r, keyed(p, [[0, 0], [0.14, 1], [0.3, -2.5, ease], [0.44, -1, soft], [0.52, 1.5], [0.66, 2.5, soft], [0.78, -2.5, ease], [0.88, 1, soft], [1, 0, soft]]));
        r.hairLift = up > 0.2 ? (rising ? -1 : 1) : land > 0.4 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.14, 2], [0.3, -3], [0.46, 0], [0.62, 3], [0.78, -2], [1, 0, soft]]));
      },
    };
  },

  // Power shot (loose at 0.6): she stamps her feet out wide and reaches back to her hip for a
  // big arrow as the giant bow swings up past level and settles on the aim; then the long full draw,
  // leaning back into it, cheek to the string, the arrowhead gathering light (world/melee.js `tip`),
  // a held breath with the arrow trembling, brows down, teeth set; loose: the bow kicks up, her hand
  // flies back and her arms open into one line, the recoil rocking her onto her back heel, hair and
  // skirt whipping forward; she holds it, beaming, then sweeps the bow down with a proud bounce.
  qvpower(p) {
    const h = quiverHand(p, { reach: 0.08, pluck: 0.2, nock: 0.28, drawn: 0.5, loose: 0.6, home: 0.94 });
    const stamp = bump(p, 0, 0.14);
    const wide = soft(seg(p, 0.02, 0.14)) * (1 - soft(seg(p, 0.84, 0.98)));
    const tremble = p > 0.48 && p < 0.6 ? Math.sin(p * 300) * soft(seg(p, 0.48, 0.54)) : 0;
    const rock = keyed(p, [[0.6, 0], [0.66, 1, ease], [0.76, 0.85, soft], [0.86, 0, soft]]);
    const proud = bump(p, 0.86, 1);
    return {
      face: p < 0.14 ? { lid: 0.2, mouth: 'grit', brows: [[-0.4, 0.5], [-0.4, 0.5]] }
        : p < 0.28 ? { lid: 0.1, mouth: 'o', brows: [[-0.2, 0.7], [-0.2, 0.7]] }
          : !h.shot ? { lid: p > 0.46 ? 0.5 : 0.3, mouth: p > 0.46 ? 'grit' : 'pout', brows: [[-0.5, 0.4], [-0.5, 0.4]] }
            : p < 0.8 ? { lid: 0.1, mouth: 'yell', brows: [[-0.1, 0.9], [-0.1, 0.9]] }
              : { closed: [true, true], mouth: 'grin' },
      weapon: keyed(p, [[0, -50], [0.08, -62, ease], [0.22, 10, cutE], [0.3, -4, soft], [0.4, 1, soft], [0.6, 0], [0.64, -18, ease], [0.74, -9, soft], [0.82, -12, soft], [1, -50, soft]]) + 1.4 * tremble,
      arm: keyed(p, [[0, 64], [0.08, 56, ease], [0.22, 102, cutE], [0.3, 92, soft], [0.4, 96, soft], [0.6, 95], [0.64, 104, ease], [0.82, 100, soft], [1, 64, soft]]) + 0.5 * tremble,
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(2 * proud),
      lunge: keyed(p, [[0, 0], [0.1, 1], [0.28, 0], [0.5, -1.6, soft], [0.6, -1.6], [0.64, -5, ease], [0.8, -3.6, soft], [0.94, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.08, 0.06, ease], [0.22, -0.03, cutE], [0.5, -0.08, soft], [0.6, -0.08], [0.66, -0.17, ease], [0.8, -0.12, soft], [0.9, 0.04, soft], [1, 0, soft]]),
      squash: 0.08 * stamp - 0.04 * bump(p, 0.1, 0.26) - 0.02 * h.draw + 0.08 * bump(p, 0.58, 0.68) - 0.05 * proud + 0.02 * settle(p, 0.9),
      rig: (r) => {
        r.backArm = h.shot ? [q(lerp(h.hand[0], -9.5, rock)), q(lerp(h.hand[1], -3.6, rock))] : [h.hand[0], q(h.hand[1] - 0.4 * tremble)];
        danceLegs(r, [wide, [3.8, 0, 8], [-4, 0, -10]], [rock, [4.2, -1.4, 18], [-3.6, 0, -6]]);
        r.squat = q(1.8 * stamp + 1.2 * wide * (1 - 0.6 * rock));
        r.tx = q(-1.6 * rock + 0.5 * tremble);
        tails(r, keyed(p, [[0, 0], [0.1, -2], [0.24, 1.5], [0.36, -0.5], [0.5, -1.5], [0.6, -1.5], [0.66, 3, ease], [0.78, 2, soft], [0.88, -2, soft], [1, 0, soft]]));
        r.hairWave = p > 0.36 && p < 0.84 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.1, 3], [0.24, -2], [0.5, 2], [0.6, 2], [0.66, -5, ease], [0.8, -3], [0.9, 2, soft], [1, 0, soft]]) + Math.sin(p * 24) * (p > 0.3 && p < 0.6 ? 1 : 0));
      },
    };
  },

  // ---- Her hotbar skills (2026-12-05, trick arrows) ----
  // Bomb Arrow (world/bomb.js, data/bomb.js): a little hop back as her hand dips to the quiver; out
  // comes the bomb arrow, its fuse fizzing; she nocks it and peeks at the spark, eyes wide, a gulp;
  // draws, tongue out, the bow tipped up for a lob; TWANG, and straight away her draw hand flies up
  // by her cheek, shoulders up round her ears, eyes squeezed shut, then one eye peeking open, waiting
  // for the bang, a nervous little bob.
  qvbomb(p) {
    const D = BOMB.dur;
    const L = BOMB.loose / D;
    const h = quiverHand(p, { reach: BOMB.reach / D, pluck: BOMB.pluck / D, nock: BOMB.nock / D, drawn: BOMB.drawn / D, loose: L, home: 0.98 });
    const peek = bump(p, BOMB.nock / D - 0.02, BOMB.drawn / D - 0.02);
    const cover = soft(seg(p, L + 0.01, L + 0.12)) * (1 - soft(seg(p, 0.86, 1)));
    const hunch = bump(p, L, L + 0.3) * 0.7 + cover * 0.3;
    const bob = cover * Math.max(0, Math.sin(seg(p, L + 0.2, 0.9) * Math.PI * 3));
    const hop = bump(p, 0, 0.16);
    const ear = [-4.8, -3.8];
    return {
      face: p < 0.1 ? { lid: 0.2, mouth: 'o', brows: [[0, 0.6], [0, 0.6]] }
        : p < BOMB.nock / D - 0.02 ? { lid: 0, mouth: 'grin', brows: [[0.2, 0.7], [0.2, 0.7]] }
          : p < BOMB.drawn / D - 0.03 ? { lid: 0, mouth: 'o', brows: [[0.5, 0.9], [0.5, 0.9]], extra: ['sweat0'] }
            : p < L ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
              : p < L + 0.22 ? { closed: [true, true], mouth: 'grit', brows: [[0.4, 0.8], [0.4, 0.8]] }
                : p < 0.9 ? { closed: [true, false], mouth: 'grit', brows: [[0.4, 0.8], [0.1, 0.9]] } : { lid: 0.2, mouth: 'pout' },
      weapon: keyed(p, [[0, -40], [0.08, -48, ease], [0.24, -22, cutE], [0.3, -12, soft], [0.36, -16, soft], [L - 0.04, -14], [L, -14], [L + 0.04, -21, ease], [L + 0.14, -10, soft], [L + 0.26, -16, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.08, 64, ease], [0.24, 92, cutE], [0.3, 88, soft], [0.36, 90, soft], [L, 89], [L + 0.04, 97, ease], [L + 0.14, 93, soft], [L + 0.26, 90, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang, bomb: h.nock ? 1 : 0,
      lift: q(1.6 * hop - 0.6 * hunch + 0.6 * bob),
      lunge: keyed(p, [[0, 0], [0.1, -1.6, ease], [0.24, -0.6, soft], [L, -0.4], [L + 0.05, -2.4, ease], [L + 0.2, -1.6, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.08, -0.05, ease], [0.22, 0.04, cutE], [0.34, -0.06, soft], [L, -0.08], [L + 0.05, -0.14, ease], [L + 0.16, 0.06, soft], [L + 0.28, 0.02, soft], [1, 0, soft]]),
      squash: 0.05 * hop - 0.03 * bump(p, 0.12, 0.26) + 0.04 * bump(p, L - 0.02, L + 0.1) + 0.05 * hunch - 0.02 * bob,
      rig: (r) => {
        r.backArm = cover > 0 ? [q(lerp(h.hand[0], ear[0], cover)), q(lerp(h.hand[1], ear[1], cover))] : h.hand;
        danceLegs(r, [soft(seg(p, 0.04, 0.2)) * (1 - soft(seg(p, 0.86, 1))), [3, 0, 4], [-3.4, 0, -8]], [hunch, [2.2, 0, 2], [-2.4, 0, -4]]);
        r.squat = q(1.4 * hop + 1.2 * hunch + 0.5 * bob);
        r.tx = q(-1.2 * h.kick);
        tails(r, keyed(p, [[0, 0], [0.1, -2], [0.24, 1.5], [0.36, 0.5], [L, 0], [L + 0.05, 2.5, ease], [L + 0.18, -1.5, soft], [L + 0.32, 1, soft], [0.86, 0, soft], [1, 0, soft]]));
        r.cape = Math.round(keyed(p, [[0, 0], [0.1, 3], [0.24, -1], [L, 0], [L + 0.05, -3, ease], [L + 0.2, 2, soft], [1, 0, soft]]));
      },
    };
  },

  // Arrow Rain (world/rain.js, data/rain.js): a little bounce as her hand dips to the quiver and
  // twirls one arrow up onto the string; she tips the bow up at the sky (only so far: any steeper and
  // the giant bow lay right across her face; this far it's drawn behind her head), leaning back, up on
  // her toes, one eye shut, tongue out; TWANG, the kick rocks her back a step, mouth an "o" following
  // it up; then she lowers the bow and shades her eyes with her hand, grinning as it bursts, and
  // gives a little bounce of a cheer as it starts to rain.
  qvrain(p) {
    const D = RAIN.dur;
    const L = RAIN.loose / D;
    const N = RAIN.nock / D;
    const h = quiverHand(p, { reach: RAIN.reach / D, pluck: RAIN.pluck / D, nock: N, drawn: RAIN.drawn / D, loose: L, home: 0.98 });
    const aim = soft(seg(p, N - 0.05, N + 0.06)) * (1 - soft(seg(p, L + 0.14, L + 0.3)));
    const shade = soft(seg(p, L + 0.12, L + 0.24)) * (1 - soft(seg(p, 0.9, 1)));
    const toes = soft(seg(p, N, RAIN.drawn / D)) * (1 - soft(seg(p, L + 0.02, L + 0.12)));
    const cheer = bump(p, 0.8, 0.96);
    const bounce = bump(p, 0, 0.14);
    const up = [1.5 - 2 * h.draw, -2 + 3 * h.draw];
    const kickBack = [q(-3 * h.kick), q(2 * h.kick)];
    return {
      face: p < 0.1 ? { lid: 0.2, mouth: 'pout', brows: [[-0.2, 0.6], [-0.2, 0.6]] }
        : p < N ? { lid: 0, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] }
          : p < L ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
            : p < L + 0.14 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.9], [0.3, 0.9]] }
              : p < 0.78 ? { lid: 0.1, mouth: 'grin', brows: [[0.2, 0.7], [0.2, 0.7]] }
                : p < 0.95 ? { closed: [true, true], mouth: 'open' } : undefined,
      weapon: keyed(p, [[0, -40], [0.06, -46, ease], [0.18, -30, soft], [N, -18, ease], [N + 0.06, -29, cutE], [RAIN.drawn / D, -26, soft], [L, -27], [L + 0.04, -29, ease], [L + 0.12, -20, soft], [L + 0.3, -34, soft], [0.86, -38, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.06, 66, ease], [0.18, 84, soft], [N, 96, ease], [N + 0.06, 108, cutE], [RAIN.drawn / D, 104, soft], [L, 105], [L + 0.04, 112, ease], [L + 0.12, 104, soft], [L + 0.3, 80, soft], [0.86, 72, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(1.2 * bounce + 2.2 * toes + 2.6 * cheer),
      lunge: keyed(p, [[0, 0], [0.08, 0.8, ease], [N, 0], [L, -0.6], [L + 0.05, -2.6, ease], [L + 0.2, -1.4, soft], [0.8, -0.6, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.06, 0.05, ease], [0.18, -0.02, soft], [N + 0.06, -0.12, cutE], [L, -0.13], [L + 0.05, -0.2, ease], [L + 0.16, -0.08, soft], [L + 0.3, -0.05, soft], [0.86, 0.03, soft], [1, 0, soft]]),
      squash: 0.05 * bounce - 0.03 * bump(p, 0.1, 0.22) - 0.04 * toes + 0.05 * bump(p, L - 0.02, L + 0.1) + 0.04 * bump(p, 0.74, 0.82) - 0.05 * cheer + 0.02 * settle(p, 0.94),
      rig: (r) => {
        const aimed = [lerp(h.hand[0], up[0], aim), lerp(h.hand[1], up[1], aim)];
        const shot = h.shot ? [aimed[0] + kickBack[0], aimed[1] + kickBack[1]] : aimed;
        r.backArm = [q(lerp(shot[0], 3, shade)), q(lerp(shot[1], -8.5, shade))];
        danceLegs(r, [soft(seg(p, 0.04, 0.2)) * (1 - soft(seg(p, 0.9, 1))), [2.8, 0, 2], [-3, 0, -6]], [toes, [2.2, -1.2, 4], [-2.6, -1.6, -12]]);
        r.squat = q(1.2 * bounce + 1.4 * bump(p, L - 0.02, L + 0.12) + 1.2 * bump(p, 0.72, 0.84));
        r.tx = q(-1.2 * h.kick);
        if (cheer > 0.5) r.air = true;
        tails(r, keyed(p, [[0, 0], [0.08, -1.5], [0.2, 1], [N + 0.06, 2], [L, 1.5], [L + 0.05, 3, ease], [L + 0.2, -1.5, soft], [0.78, 1, soft], [0.88, -2, soft], [1, 0, soft]]));
        r.cape = Math.round(keyed(p, [[0, 0], [0.1, 2], [N + 0.06, -2], [L + 0.05, 3, ease], [L + 0.2, -1, soft], [0.84, 3, soft], [1, 0, soft]]));
      },
    };
  },

  // Grapple Arrow (world/grapple.js, data/grapple.js): a quick crouch as she snaps the bow up and
  // looses the rope arrow, eyes wide following it; it bites, and she grabs the rope in her draw hand
  // and yanks, leaning back, teeth gritted; then WHEEE, she's reeled in, leaning into it, legs
  // trailing, mouth wide open, tails streaming; it lets go and she tucks into a ball and pops open
  // into a star, laughing, before dropping like any jump.
  qvgrapple(p) {
    const D = GRAPPLE.dur;
    const L = GRAPPLE.loose / D;
    const S = GRAPPLE.stick / D;
    const Z = GRAPPLE.zip / D;
    const A = GRAPPLE.arrive / D;
    const h = quiverHand(p, { reach: 0.025, pluck: 0.055, nock: 0.085, drawn: L - 0.015, loose: L, home: S });
    const crouch = bump(p, 0, L + 0.04);
    const yank = bump(p, S - 0.01, Z + 0.05);
    const zip = soft(seg(p, Z, Z + 0.06)) * (1 - soft(seg(p, A - 0.02, A + 0.04)));
    const tuckK = bump(p, A - 0.02, A + 0.16);
    const star = bump(p, A + 0.1, 0.96);
    const grab = soft(seg(p, S - 0.03, S + 0.02)) * (1 - soft(seg(p, A - 0.02, A + 0.03)));
    return {
      face: p < L ? { lid: 0.1, mouth: 'pout', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
        : p < S ? { lid: 0, mouth: 'o', brows: [[0.3, 0.9], [0.3, 0.9]] }
          : p < Z + 0.02 ? { closed: [true, true], mouth: 'grit', brows: [[-0.4, 0.6], [-0.4, 0.6]] }
            : p < A ? { lid: 0, mouth: 'open', brows: [[0.4, 1], [0.4, 1]] }
              : p < A + 0.14 ? { closed: [true, true], mouth: 'open' }
                : { closed: [true, false], mouth: 'grin', brows: [[0.2, 0.6], [0.1, 0.7]] },
      weapon: keyed(p, [[0, -40], [0.04, -46, ease], [L - 0.03, -22, cutE], [L, -24], [L + 0.04, -28, ease], [S, -22, soft], [Z, -16, ease], [Z + 0.08, -8, soft], [A, -10], [A + 0.08, -50, ease], [A + 0.2, -34, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.04, 64, ease], [L - 0.03, 108, cutE], [L, 106], [L + 0.04, 112, ease], [S, 108, soft], [Z, 100, ease], [Z + 0.08, 118, soft], [A, 116], [A + 0.08, 60, ease], [A + 0.2, 150, soft], [0.9, 90, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(2 * star),
      lunge: keyed(p, [[0, 0], [L, -0.6], [L + 0.04, -1.8, ease], [S, -1, soft], [Z, -3, ease], [Z + 0.06, 1.6, ease], [A, 1.2], [A + 0.1, 0, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.05, 0.06, ease], [L, 0.02], [L + 0.04, -0.06, ease], [S, -0.02, soft], [Z, -0.18, ease], [Z + 0.07, 0.2, ease], [A, 0.16, soft], [A + 0.08, 0.36, ease], [A + 0.2, -0.06, soft], [0.9, 0.02, soft], [1, 0, soft]]),
      squash: 0.08 * crouch + 0.08 * yank - 0.08 * zip - 0.04 * star + 0.03 * tuckK,
      rig: (r) => {
        const rope = [3.4, -4.2];
        const hand0 = h.shot ? [lerp(h.hand[0], rope[0], grab), lerp(h.hand[1], rope[1], grab)] : h.hand;
        r.backArm = star > 0.05 ? [q(lerp(hand0[0], -4.6, star)), q(lerp(hand0[1], -7.2, star))] : [q(hand0[0]), q(hand0[1])];
        if (zip > 0.3) {
          r.air = true;
          r.frontLeg = [q(1.6), q(-3.4), 14];
          r.backLeg = [q(-4.4 * zip), q(-1.2), Math.round(-30 * zip)];
        } else if (tuckK > 0.05 || star > 0.05) {
          r.air = true;
          airKick(r, star);
        } else {
          danceLegs(r, [crouch, [3, 0, 4], [-3.2, 0, -8]], [yank, [3.6, 0, 10], [-2, 0, -4]]);
          r.squat = q(2.2 * crouch + 2 * yank);
        }
        tails(r, keyed(p, [[0, 0], [0.05, 1.5], [L, -1], [S, 0.5], [Z, 2], [Z + 0.07, -3, ease], [A, -3], [A + 0.08, 2.5, ease], [A + 0.2, -1.5, soft], [1, 0, soft]]));
        if (zip > 0.5) r.hairLift = 1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.05, 2], [Z, 1], [Z + 0.07, -5, ease], [A, -5], [A + 0.08, 3, ease], [A + 0.2, -2, soft], [1, 0, soft]]));
      },
    };
  },

  // Balloon Arrow (world/balloon.js, data/balloon.js): a little skip as her hand dips to the quiver
  // for the balloon arrow; she nocks it with a cheeky wink and her tongue poking out, draws level and
  // quick; TWANG, and she watches it go, hand to her mouth in a giggle, then gives a little wave
  // bye-bye up at it, rocking side to side on her heels.
  qvballoon(p) {
    const D = BALLOON.dur;
    const L = BALLOON.loose / D;
    const h = quiverHand(p, { reach: BALLOON.reach / D, pluck: BALLOON.pluck / D, nock: BALLOON.nock / D, drawn: BALLOON.drawn / D, loose: L, home: 0.97 });
    const skip = bump(p, 0, 0.16);
    const giggle = bump(p, L + 0.06, L + 0.3);
    const wave = soft(seg(p, L + 0.26, L + 0.34)) * (1 - soft(seg(p, 0.9, 1)));
    const rock = Math.sin(seg(p, L + 0.06, 1) * Math.PI * 3) * soft(seg(p, L + 0.06, L + 0.16)) * (1 - soft(seg(p, 0.88, 1)));
    const flap = Math.sin(seg(p, L + 0.3, 0.92) * Math.PI * 6);
    return {
      face: p < 0.12 ? { lid: 0.1, mouth: 'grin', brows: [[0.1, 0.6], [0.1, 0.6]] }
        : p < L ? { closed: [false, true], mouth: 'tongue', brows: [[0, 0.6], [0.3, 0.3]] }
          : p < L + 0.06 ? { lid: 0, mouth: 'o', brows: [[0.2, 0.8], [0.2, 0.8]] }
            : p < L + 0.3 ? { closed: [true, true], mouth: 'cat' }
              : p < 0.92 ? { lid: 0, mouth: 'grin', brows: [[0.3, 0.7], [0.3, 0.7]] } : undefined,
      weapon: keyed(p, [[0, -40], [0.08, -48, ease], [0.24, 4, cutE], [0.3, -4, soft], [L - 0.04, 0], [L, 0], [L + 0.04, -14, ease], [L + 0.14, -6, soft], [L + 0.3, -34, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.08, 64, ease], [0.24, 100, cutE], [0.3, 94, soft], [L, 95], [L + 0.04, 102, ease], [L + 0.14, 97, soft], [L + 0.3, 74, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(1.6 * skip + 0.8 * Math.max(0, rock)),
      lunge: keyed(p, [[0, 0], [0.1, 0.8, ease], [L, -0.4], [L + 0.05, -2, ease], [L + 0.2, -0.8, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.08, 0.05, ease], [0.22, -0.03, cutE], [L, -0.04], [L + 0.05, -0.1, ease], [L + 0.18, 0.02, soft], [1, 0, soft]]) + 0.05 * rock,
      squash: 0.05 * skip - 0.03 * bump(p, 0.12, 0.26) + 0.04 * bump(p, L - 0.02, L + 0.1) - 0.03 * giggle + 0.02 * settle(p, 0.92),
      rig: (r) => {
        const mouthHand = [-2.6, -3.2];
        const waveHand = [q(-4 + 1.2 * flap), q(-8 + 0.6 * Math.abs(flap))];
        let hand = h.hand;
        if (giggle > 0) hand = [lerp(hand[0], mouthHand[0], giggle), lerp(hand[1], mouthHand[1], giggle)];
        if (wave > 0) hand = [lerp(hand[0], waveHand[0], wave), lerp(hand[1], waveHand[1], wave)];
        r.backArm = [q(hand[0]), q(hand[1])];
        danceLegs(r, [soft(seg(p, 0.04, 0.2)) * (1 - soft(seg(p, 0.9, 1))), [2.8, 0, 2], [-3, 0, -6]], [Math.max(0, rock), [2.4, -1, 6], [-2.6, 0, -4]], [Math.max(0, -rock), [3, 0, 2], [-2, -1, -14]]);
        r.squat = q(1.2 * skip + 0.8 * giggle);
        r.tx = q(-1 * h.kick + 0.6 * rock);
        tails(r, keyed(p, [[0, 0], [0.08, -1.5], [0.22, 1.5], [L, 0.5], [L + 0.05, 2.5, ease], [L + 0.18, -1, soft], [1, 0, soft]]) + 1.2 * rock);
        r.cape = Math.round(keyed(p, [[0, 0], [0.1, 2], [L + 0.05, -3, ease], [L + 0.2, 1, soft], [1, 0, soft]]) + rock);
      },
    };
  },

  // Ricochet Arrow (world/ricochet.js, data/ricochet.js): a quick dip as her hand flicks to the
  // quiver; she nocks the rubber-tipped arrow and gives its ball a squeeze, one eye shut, tongue out;
  // TWANG, level and quick, and her mouth pops an "o"; then the bow bobs after it, her head bobbing
  // side to side with every bonk, ping, ping, ping, grinning wider each time, and she finishes with
  // a happy little hop, eyes squeezed shut. (Her draw hand stays home: anything it does is hidden
  // behind her; and a bow raised in a cheer reads as slung, or lies across her face.)
  qvricochet(p) {
    const D = RICOCHET.dur;
    const L = RICOCHET.loose / D;
    const h = quiverHand(p, { reach: RICOCHET.reach / D, pluck: RICOCHET.pluck / D, nock: RICOCHET.nock / D, drawn: RICOCHET.drawn / D, loose: L, home: 0.97 });
    const dip = bump(p, 0, 0.14);
    const point = soft(seg(p, L + 0.06, L + 0.14)) * (1 - soft(seg(p, 0.7, 0.8)));
    const follow = seg(p, L + 0.08, 0.76);
    const bob = Math.sin(follow * Math.PI * 3) * soft(seg(p, L + 0.06, L + 0.14)) * (1 - soft(seg(p, 0.7, 0.8)));
    const ping = Math.abs(Math.sin(follow * Math.PI * 3));
    const hop = bump(p, 0.78, 0.94);
    return {
      face: p < 0.12 ? { lid: 0.1, mouth: 'pout', brows: [[-0.2, 0.6], [-0.2, 0.6]] }
        : p < L ? { closed: [false, true], mouth: 'tongue', brows: [[0, 0.6], [0.3, 0.3]] }
          : p < L + 0.08 ? { lid: 0, mouth: 'o', brows: [[0.3, 0.9], [0.3, 0.9]] }
            : p < 0.76 ? { lid: 0, mouth: ping > 0.5 ? 'open' : 'grin', brows: [[0.3, 0.8], [0.3, 0.8]] }
              : p < 0.96 ? { closed: [true, true], mouth: 'grin' } : undefined,
      weapon: keyed(p, [[0, -40], [0.06, -48, ease], [0.2, 4, cutE], [0.26, -4, soft], [L - 0.04, 0], [L, 0], [L + 0.04, -14, ease], [L + 0.14, -6, soft], [L + 0.24, -12, soft], [0.72, -14, soft], [0.86, -36, soft], [1, -40, soft]]) - 8 * point * ping,
      arm: keyed(p, [[0, 70], [0.06, 64, ease], [0.2, 100, cutE], [0.26, 94, soft], [L, 95], [L + 0.04, 102, ease], [L + 0.14, 97, soft], [L + 0.24, 92, soft], [0.72, 90, soft], [0.86, 74, soft], [1, 70, soft]]) + 10 * point * ping,
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(1.4 * dip + 2.6 * hop),
      lunge: keyed(p, [[0, 0], [0.08, -0.8, ease], [L, -0.3], [L + 0.05, -2, ease], [L + 0.2, -0.6, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.06, 0.05, ease], [0.2, -0.03, cutE], [L, -0.04], [L + 0.05, -0.1, ease], [L + 0.16, 0, soft], [0.8, -0.04, soft], [0.9, 0.04, soft], [1, 0, soft]]) + 0.07 * bob,
      squash: 0.05 * dip - 0.03 * bump(p, 0.1, 0.22) + 0.04 * bump(p, L - 0.02, L + 0.1) - 0.02 * ping * point + 0.05 * bump(p, 0.72, 0.8) - 0.05 * hop + 0.03 * settle(p, 0.94),
      rig: (r) => {
        r.backArm = [q(h.hand[0]), q(h.hand[1])];
        if (hop > 0.4) {
          r.air = true;
          airKick(r, hop);
        } else {
          danceLegs(r, [soft(seg(p, 0.04, 0.18)) * (1 - soft(seg(p, 0.9, 1))), [2.8, 0, 2], [-3, 0, -6]], [Math.max(0, bob), [2.4, -1, 6], [-2.6, 0, -4]], [Math.max(0, -bob), [3, 0, 2], [-2, -1, -12]]);
          r.squat = q(1.2 * dip + 1.6 * bump(p, 0.72, 0.8));
        }
        r.tx = q(-1 * h.kick + 0.5 * bob);
        tails(r, keyed(p, [[0, 0], [0.08, -1.5], [0.2, 1.5], [L, 0.5], [L + 0.05, 2.5, ease], [L + 0.18, -1, soft], [0.8, 2, soft], [0.92, -1.5, soft], [1, 0, soft]]) + 1.2 * bob);
        r.cape = Math.round(keyed(p, [[0, 0], [0.1, 2], [L + 0.05, -3, ease], [L + 0.2, 1, soft], [0.84, 3, soft], [1, 0, soft]]) + bob);
      },
    };
  },

  // Backflip Shot (world/backflip.js, data/backflip.js): a quick crouch, eyes narrowed on them, an
  // arrow already plucked; she springs up and back and whips over backwards, fast, legs tucked; at the
  // top of the arc she's nearly round again, hanging leaned back, the bow held level out in front of
  // her, so it points down at them: TWANG, three arrows; the last of the turn eases her down onto her
  // feet a good way back, a give in the knees, a little skid and a cheeky one-eyed grin. (Shooting
  // truly upside down was tried: the giant bow can't point down at them without lying across her big
  // head.)
  qvbackflip(p) {
    const D = BACKFLIP.dur;
    const T = BACKFLIP.takeoff / D;
    const L = BACKFLIP.loose / D;
    const A = BACKFLIP.land / D;
    const h = quiverHand(p, { reach: 0.02, pluck: 0.06, nock: 0.11, drawn: L - 0.05, loose: L, home: A });
    const crouch = bump(p, 0, T + 0.06);
    const k = seg(p, T, A);
    // (Fast over, slowing: about 330 degrees round at the top, where she shoots, then eased home.)
    const turn = 1 - (1 - k) ** 3;
    // (Kept within half a turn either way: as she leaves the air the renderer blends the turn toward
    // upright, and a full -2 pi blended there spun her upside down again on the way down.)
    const spin = turn > 0.5 ? (1 - turn) * Math.PI * 2 : -turn * Math.PI * 2;
    const give = bump(p, A - 0.02, A + 0.16);
    const skid = bump(p, A, 0.94);
    return {
      face: p < T ? { lid: 0.4, mouth: 'pout', brows: [[-0.4, 0.6], [-0.4, 0.6]] }
        : p < L ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
          : p < A ? { lid: 0, mouth: 'o', brows: [[0.3, 0.9], [0.3, 0.9]] }
            : p < 0.96 ? { closed: [true, false], mouth: 'grin', brows: [[0.2, 0.6], [0.1, 0.7]] } : undefined,
      weapon: keyed(p, [[0, -40], [0.06, -46, ease], [T, -8, soft], [L - 0.04, 0, soft], [L, 0], [L + 0.04, -10, ease], [L + 0.14, -4, soft], [A, -12, soft], [A + 0.12, -36, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.06, 64, ease], [T, 92, soft], [L - 0.04, 96, soft], [L, 96], [L + 0.04, 102, ease], [L + 0.14, 96, soft], [A, 92, soft], [A + 0.12, 74, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      // (Lifted at least 6 through the flip, so the figure turns whole about its middle: render/hero.js leanOf.)
      lift: q(6 * Math.min(1, k * 8, (1 - k) * 8)),
      lunge: keyed(p, [[0, 0], [T, -1, soft], [A, 0], [A + 0.08, 1.6, ease], [0.92, 0, soft]]),
      tilt: spin + keyed(p, [[0, 0], [T, 0.08, soft], [T + 0.02, 0], [A, 0], [A + 0.06, 0.1, ease], [0.9, 0, soft]]),
      squash: 0.1 * crouch - 0.06 * bump(p, T, T + 0.1) + 0.1 * give - 0.02 * skid,
      rig: (r) => {
        r.backArm = [q(h.hand[0]), q(h.hand[1])];
        if (k > 0 && k < 1) {
          r.air = true;
          tuck(r);
        } else {
          danceLegs(r, [crouch, [3.2, 0, 6], [-3.4, 0, -10]], [give, [3.6, 0, 8], [-3.8, 0, -12]], [skid, [4.2, 0, 14], [-2.6, 0, -4]]);
          r.squat = q(2.4 * crouch + 2.4 * give);
        }
        r.hairLift = k > 0.1 && k < 0.9 ? -1 : give > 0.3 ? 1 : 0;
        tails(r, keyed(p, [[0, 0], [T, -1.5], [L, 2], [A, -2], [A + 0.08, 2.5, ease], [0.9, -1, soft], [1, 0, soft]]));
        r.cape = Math.round(keyed(p, [[0, 0], [T, 2], [L, -4], [A, 3], [A + 0.1, -2, soft], [1, 0, soft]]));
      },
    };
  },

  // ---- Her command moves (world/melee.js, the Archer's up, air and run, 2026-12-05) ----
  // Bounce arrow (up + Z, loosed at 0.44): she peeks down at the floor ahead of them, plucks an
  // arrow from her hip, the bow tipped down at the floor; tongue out, one eye shut; loose: the bow
  // kicks up and her eyes follow the arrow boinging up off the floor into them, mouth an "o", up on
  // her toes; then a pleased squint and two little bobs as the bow sinks home.
  qvbounce(p) {
    const h = quiverHand(p, { reach: 0.08, pluck: 0.18, nock: 0.27, drawn: 0.4, loose: 0.44, home: 0.88 });
    const peek = bump(p, 0, 0.16);
    const toes = bump(p, 0.5, 0.78);
    const bob = settle(p, 0.78);
    return {
      face: p < 0.14 ? { lid: 0.2, mouth: 'o', brows: [[0, 0.6], [0, 0.6]] }
        : !h.shot ? { closed: [false, true], mouth: 'tongue', brows: [[-0.2, 0.5], [0.3, 0.2]] }
          : p < 0.64 ? { lid: 0, mouth: 'o', brows: [[0.2, 0.8], [0.2, 0.8]] }
            : p < 0.9 ? { closed: [true, true], mouth: 'grin' } : undefined,
      weapon: keyed(p, [[0, -40], [0.1, -50, ease], [0.26, 30, cutE], [0.34, 22, soft], [0.44, 24], [0.48, 10, ease], [0.6, 14, soft], [0.74, 6, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.1, 62, ease], [0.26, 110, cutE], [0.34, 105, soft], [0.44, 106], [0.48, 99, ease], [0.6, 102, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(2.4 * toes), lunge: keyed(p, [[0, 0], [0.12, 1.2, ease], [0.3, 1.6, soft], [0.44, 1.4], [0.5, -1.2, ease], [0.7, -0.4, soft], [1, 0, soft]]),
      tilt: keyed(p, [[0, 0], [0.1, 0.06, ease], [0.26, 0.1, cutE], [0.44, 0.09], [0.5, 0.01, ease], [0.62, -0.08, soft], [0.76, -0.03, soft], [0.9, 0.01, soft], [1, 0, soft]]),
      squash: 0.05 * peek - 0.04 * bump(p, 0.14, 0.3) + 0.05 * bump(p, 0.42, 0.52) - 0.05 * toes + 0.025 * bob,
      rig: (r) => {
        r.backArm = h.hand;
        danceLegs(r, [soft(seg(p, 0.04, 0.24)) * (1 - soft(seg(p, 0.8, 1))), [2.8, 0, 2], [-2.8, 0, -4]], [toes, [2.4, -1, 6], [-2.6, -1.4, -14]]);
        r.squat = q(1.2 * peek + 1.4 * soft(seg(p, 0.2, 0.3)) * (1 - soft(seg(p, 0.44, 0.52))) + 0.8 * bob);
        r.tx = q(-1 * h.kick);
        tails(r, keyed(p, [[0, 0], [0.12, 1.5], [0.28, 2], [0.44, 1.5], [0.5, -2, ease], [0.62, -3, soft], [0.78, 1, soft], [0.9, -0.5, soft], [1, 0, soft]]));
        if (toes > 0.5) r.hairLift = -1;
        r.cape = Math.round(keyed(p, [[0, 0], [0.14, 2], [0.3, 1], [0.46, 0], [0.54, -3, ease], [0.7, 2, soft], [1, 0, soft]]));
      },
    };
  },
  // Air snap (the air string's first, loosed at 0.46): hanging in the air, knees tucked, she plucks
  // an arrow and snaps it down at them, the bow tipped down, her legs kicking back with the kick.
  qvairsnap(p) {
    return airShot(p, { flip: 1 });
  },
  // Air flick (the second): the same quick shot from the other side of her swing, legs the other
  // way, a wink instead of the tongue.
  qvairflick(p) {
    return airShot(p, { flip: -1 });
  },
  // Split arrow (the air string's finisher, loosed at 0.5): she curls up small with a big arrow
  // from her hip, draws it long down at them, the arrowhead gathering light; loose: the arrow splits
  // in three, the kick throws her up and back, arms and legs flung open like a star, a big grin, and
  // she curls back up as she drops.
  qvairsplit(p) {
    const h = quiverHand(p, { reach: 0.08, pluck: 0.18, nock: 0.28, drawn: 0.44, loose: 0.5, home: 0.92 });
    const curl = soft(seg(p, 0.04, 0.26)) * (1 - soft(seg(p, 0.5, 0.58)));
    const star = bump(p, 0.5, 0.84);
    const tuckBack = soft(seg(p, 0.76, 0.96));
    return {
      face: p < 0.16 ? { lid: 0.2, mouth: 'o', brows: [[0, 0.6], [0, 0.6]] }
        : !h.shot ? { lid: 0.45, mouth: 'pout', brows: [[-0.3, 0.7], [-0.3, 0.7]] }
          : p < 0.84 ? { lid: 0, mouth: 'grin', brows: [[0.2, 0.7], [0.2, 0.7]] } : { closed: [true, true], mouth: 'cat' },
      weapon: keyed(p, [[0, -40], [0.1, -52, ease], [0.28, 40, cutE], [0.36, 32, soft], [0.5, 34], [0.55, 12, ease], [0.68, 20, soft], [0.82, 10, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.1, 60, ease], [0.28, 114, cutE], [0.36, 108, soft], [0.5, 109], [0.55, 98, ease], [0.68, 104, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(keyed(p, [[0, 0], [0.2, -1, ease], [0.5, -1.4], [0.58, 3, ease], [0.76, 2, soft], [1, 0, soft]])),
      lunge: -2.4 * h.kick,
      tilt: keyed(p, [[0, 0], [0.12, 0.08, ease], [0.3, 0.16, cutE], [0.5, 0.15], [0.56, -0.12, ease], [0.72, -0.06, soft], [0.88, 0.03, soft], [1, 0, soft]]),
      squash: 0.07 * curl - 0.06 * star + 0.03 * bump(p, 0.84, 1),
      rig: (r) => {
        r.backArm = star > 0.3 ? [q(h.hand[0] - 2 * star), q(h.hand[1] - 2 * star)] : h.hand;
        r.air = true;
        const tk = Math.max(curl, 0.5) * (1 - star) + tuckBack * star;
        r.frontLeg = [q(2.4 + 1.6 * star), q(-4.6 * tk), Math.round(16 * tk + 24 * star)];
        r.backLeg = [q(-2 - 1.6 * star), q(-3.6 * tk), Math.round(-24 * tk - 30 * star)];
        tails(r, keyed(p, [[0, 0], [0.14, 1.5], [0.3, 2], [0.5, 1.5], [0.56, -3, ease], [0.7, -1.5, soft], [0.84, 2, soft], [1, 0, soft]]));
        r.hairLift = star > 0.4 ? 1 : curl > 0.5 ? -1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.2, 3], [0.5, 2], [0.56, -5, ease], [0.72, 2, soft], [1, 0, soft]]));
      },
    };
  },
  // Vault shot (out of a run, loosed at 0.5): running in, she plants the end of the giant bow on the
  // floor ahead and springs off, vaulting up and over it, knees tucked, the bow swept up with her;
  // at the top she leans out over them and looses down through the line, eyes bright; then she drops,
  // lands in a deep squish and bounces up with a cheeky grin.
  qvvault(p) {
    const h = quiverHand(p, { reach: 0.2, pluck: 0.28, nock: 0.34, drawn: 0.46, loose: 0.5, home: 0.92 });
    const plant = soft(seg(p, 0, 0.14)) * (1 - soft(seg(p, 0.16, 0.26)));
    const up = keyed(p, [[0.12, 0], [0.32, 0.9, ease], [0.44, 1, soft], [0.54, 0.96], [0.72, 0, easeIn]]);
    const land = bump(p, 0.7, 0.88);
    const bob = settle(p, 0.86);
    return {
      face: p < 0.16 ? { lid: 0.2, mouth: 'grit', brows: [[-0.3, 0.6], [-0.3, 0.6]] }
        : !h.shot ? { lid: 0, mouth: 'open', brows: [[0.1, 0.8], [0.1, 0.8]] }
          : p < 0.7 ? { closed: [false, true], mouth: 'tongue', brows: [[0.2, 0.5], [0.3, 0.2]] }
            : p < 0.94 ? { closed: [true, true], mouth: 'grin' } : undefined,
      weapon: keyed(p, [[0, -40], [0.12, 4, ease], [0.2, 2], [0.34, 26, soft], [0.5, 28], [0.54, 12, ease], [0.66, 18, soft], [0.82, -10, soft], [1, -40, soft]]),
      arm: keyed(p, [[0, 70], [0.12, 128, ease], [0.2, 126], [0.34, 108, soft], [0.5, 108], [0.54, 100, ease], [0.66, 104, soft], [1, 70, soft]]),
      pull: h.draw, nock: h.nock, twang: h.twang,
      lift: q(36 * up), lunge: keyed(p, [[0, 0], [0.12, 2, ease], [0.2, -1], [0.5, 0], [0.54, -2, ease], [0.7, 0, soft], [1, 0]]),
      tilt: keyed(p, [[0, 0], [0.12, 0.16, ease], [0.22, -0.1, ease], [0.36, 0.18, soft], [0.5, 0.2], [0.56, 0.06, ease], [0.7, 0.1, soft], [0.84, -0.03, soft], [1, 0, soft]]),
      squash: 0.06 * plant - 0.07 * bump(p, 0.16, 0.34) + 0.1 * land - 0.04 * bump(p, 0.86, 0.96) + 0.02 * bob,
      rig: (r) => {
        r.backArm = p < 0.2 ? [q(-3 * plant), q(-2 * plant)] : h.hand;
        r.squat = q(2.4 * plant + 3 * land + 0.8 * bob);
        if (up > 0.2) {
          r.air = true;
          const tk = Math.min(1, up * 1.2);
          r.frontLeg = [2.4, q(-4.8 * tk), Math.round(20 * tk)];
          r.backLeg = [-2, q(-4 * tk), Math.round(-26 * tk)];
        } else danceLegs(r, [plant, [4, 0, 10], [-3.6, 0, -14]], [land, [3.4, 0, 8], [-3.6, 0, -12]]);
        tails(r, keyed(p, [[0, 0], [0.12, -2], [0.24, -3, ease], [0.4, 1.5, soft], [0.54, 2], [0.66, -2.5, soft], [0.78, 2.5, ease], [0.9, -1, soft], [1, 0, soft]]));
        r.hairLift = up > 0.2 ? (p < 0.44 ? -1 : 1) : land > 0.4 ? 1 : 0;
        r.cape = Math.round(keyed(p, [[0, 0], [0.14, 3], [0.3, -4], [0.5, -1], [0.66, 3], [0.8, -2], [1, 0, soft]]));
      },
    };
  },

  // ---------- The Sunfeather (docs/design/sunfeather.md) ----------
  // A dawn archer with a bow: light on her feet, skipping and hopping about to keep her distance, every
  // shot a real draw (sunBow). Bow angles: 0 upright and aimed level, below 0 tipped back (aiming up),
  // above 0 tipped forward (aiming down); the arm at 95 holds it out level.

  // Snap shot (at ~0.5): the bow swung up, a quick draw to the cheek, loose, and a little bounce on
  // her toes after it.
  sfshot(p) {
    const b = sunBow(p, { raise: [0, 0.22], pull: [0.18, 0.46], loose: 0.5, back: [0.74, 1] });
    return {
      weapon: lerp(-40, 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(70, 95, b.up) + 3 * b.after * (1 - b.rest), pull: b.draw, nock: b.nock, twang: b.twang,
      lunge: -2.5 * b.after * (1 - b.rest), lift: 1.2 * bump(p, 0.56, 0.86), tilt: -0.04 * b.draw - 0.06 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = drawHand(b);
        danceLegs(r, [b.up, [2.6, 0, 0], [-2.8, 0, -2]]);
        r.tx = q(-1 * b.after * (1 - b.rest));
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Two quick shots (at ~0.36 and ~0.68): loose, a fresh arrow nocked from her hip in one smooth
  // pass, and loose again.
  sfdouble(p) {
    const up = ease(seg(p, 0, 0.16));
    const d1 = ease(seg(p, 0.14, 0.33));
    const s1 = p >= 0.36;
    const renock = soft(seg(p, 0.4, 0.5));
    const d2 = ease(seg(p, 0.48, 0.65));
    const s2 = p >= 0.68;
    const rest = soft(seg(p, 0.82, 1));
    const after1 = ease(seg(p, 0.36, 0.44)) * (1 - renock);
    const after2 = ease(seg(p, 0.68, 0.8));
    const pull = !s1 ? d1 : !s2 ? d2 * renock : 0;
    return {
      weapon: lerp(-40, 0, up) - 5 * (after1 + after2 * (1 - rest)), arm: lerp(70, 95, up), pull, nock: !s1 || (renock > 0.6 && !s2), twang: Math.max(twang(p, 0.36), twang(p, 0.68)),
      lunge: -2 * (after1 + after2 * (1 - rest)), tilt: -0.05 * (after1 + after2 * (1 - rest)),
      rig: (r) => {
        r.backArm = s2 ? [q(-7 * after2 * (1 - rest)), q(-3 * (1 - rest))] : s1 ? [q(lerp(-6 * after1, 2 - 6 * d2, renock) + 2 * bump(p, 0.36, 0.5)), q(-3 + 4 * bump(p, 0.38, 0.5))] : [q(2 - 6 * d1), -3];
        danceLegs(r, [up, [2.6, 0, 0], [-2.8, 0, -2]]);
        if ((s1 && !s2 && after1 > 0.2) || (s2 && rest < 0.4)) strikeFace(r);
      },
    };
  },

  // Skip shot (at ~0.52): a light skip forward, knees up, bow coming up through it, and the shot
  // loosed as she lands.
  sfskip(p) {
    const b = sunBow(p, { raise: [0.06, 0.32], pull: [0.26, 0.5], loose: 0.52, back: [0.74, 1] });
    const skip = bump(p, 0.04, 0.48);
    return {
      weapon: lerp(-40, 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(70, 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 6 * skip, lunge: -2 * b.after * (1 - b.rest), tilt: 0.06 * skip - 0.05 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = drawHand(b);
        if (skip > 0.3) {
          r.air = true;
          r.frontLeg = [q(2.4), q(-4 * skip), 14];
          r.backLeg = [q(-2), q(-2 * skip), -18];
        } else danceLegs(r, [b.up, [2.6, 0, 0], [-2.8, 0, -2]]);
        r.squat = q(1.2 * bump(p, 0.46, 0.6));
        r.hairLift = skip > 0.3 ? 1 : 0;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Hop back (at ~0.58): a hop back away from them, the bow coming up as she flies, and the shot as
  // she lands, knees soft.
  sfhop(p) {
    const b = sunBow(p, { raise: [0.04, 0.3], pull: [0.26, 0.54], loose: 0.58, back: [0.78, 1] });
    const hop = bump(p, 0.02, 0.52);
    return {
      weapon: lerp(-40, 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(70, 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 7 * hop, lunge: -2 * b.after * (1 - b.rest), tilt: -0.08 * hop - 0.05 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = drawHand(b);
        if (hop > 0.3) {
          r.air = true;
          r.frontLeg = [3, q(-2 * hop), 18];
          r.backLeg = [q(-1.6), q(-4 * hop), -10];
        } else danceLegs(r, [b.up, [2.8, 0, 2], [-3, 0, -4]]);
        r.squat = q(1.6 * bump(p, 0.5, 0.66));
        r.hairLift = hop > 0.3 ? -1 : 0;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Full draw (finisher, at ~0.62): side-on and steady, a long draw all the way back to her cheek, a
  // breath held with the arrow trembling, then the loose: the draw hand flies back and her arms open
  // into one straight line, and she holds it a beat before easing down.
  sfdraw(p) {
    const b = sunBow(p, { raise: [0, 0.18], pull: [0.14, 0.52], loose: 0.62, back: [0.82, 1] });
    const shiver = p > 0.5 && p < 0.62 ? Math.sin(p * 220) * 1.2 : 0;
    return {
      weapon: lerp(-50, 0, b.up) + shiver - 8 * b.after * (1 - b.rest), arm: lerp(64, 95, b.up) + 4 * b.after * (1 - b.rest), pull: b.draw, nock: b.nock, twang: b.twang,
      lunge: -3.5 * b.after * (1 - b.rest), tilt: -0.05 * b.draw - 0.08 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = b.shot ? [q(-8.5 * b.after * (1 - b.rest)), q(-3 * (1 - b.rest))] : [q(2 - 6 * b.draw), -3];
        danceLegs(r, [b.up, [3, 0, 2], [-3.2, 0, -4]]);
        if (b.draw > 0.7 && !b.shot) r.eyes = 'half';
        r.tx = q(-1.2 * b.after * (1 - b.rest));
        r.hairLift = b.shot && b.rest < 0.5 ? -1 : 0;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Sunbird shot (finisher, at ~0.6): the bow tipped up a little for a lob, a full draw, loose, and
  // her free hand opens up and out after it as if letting the sunbirds go.
  sfflock(p) {
    const b = sunBow(p, { raise: [0, 0.2], pull: [0.16, 0.5], loose: 0.6, back: [0.8, 1] });
    return {
      weapon: lerp(-50, -18, b.up) - 10 * b.after * (1 - b.rest), arm: lerp(64, 112, b.up) + 6 * b.after * (1 - b.rest) - 14 * b.rest, pull: b.draw, nock: b.nock, twang: b.twang,
      lunge: -2.5 * b.after * (1 - b.rest), tilt: -0.07 * b.draw - 0.08 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = b.shot ? [q(-5 * b.after * (1 - b.rest) + 3 * Math.sin(Math.PI * b.after) * (1 - b.rest)), q((-3 - 6 * b.after) * (1 - b.rest))] : [q(2 - 6 * b.draw), -3];
        danceLegs(r, [b.up, [2.8, 0, 2], [-3, 0, -4]]);
        if (b.shot && b.rest < 0.5) r.mouth = 'cat';
        r.hairLift = b.shot && b.rest < 0.5 ? -1 : 0;
      },
    };
  },

  // Up shot (up + attack, at ~0.46): a dip, then she springs up turning the bow skyward and shoots up
  // through them, landing light.
  sfrise(p) {
    const b = sunBow(p, { raise: [0.08, 0.3], pull: [0.22, 0.44], loose: 0.46, back: [0.72, 1] });
    const dip = bump(p, 0, 0.24);
    const spring = bump(p, 0.2, 0.7);
    return {
      weapon: lerp(-40, -55, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(70, 150, b.up) - 30 * b.rest, pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 5 * spring, tilt: -0.1 * b.up * (1 - b.rest),
      rig: (r) => {
        r.backArm = b.shot ? [q(-4 * b.after * (1 - b.rest)), q((-1 + 4 * b.after) * (1 - b.rest))] : [q(1 - 3 * b.draw), q(-4 + 2 * b.draw)];
        r.squat = q(2 * dip);
        if (spring > 0.4) { r.air = true; r.frontLeg = [2.4, -3, 12]; r.backLeg = [-1.6, -2, -10]; } else danceLegs(r, [b.up, [2.6, 0, 2], [-2.8, 0, -4]]);
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Air shot (in the air, at ~0.46): she tips forward over it, knees drawn up, the bow aimed down at
  // them, and shoots.
  sfairshot(p) {
    const b = sunBow(p, { raise: [0, 0.22], pull: [0.16, 0.44], loose: 0.46, back: [0.7, 1] });
    return {
      weapon: lerp(-30, 38, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(80, 62, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 1.2 * Math.sin(p * Math.PI * 2), tilt: 0.3 * b.up * (1 - b.rest * 0.6),
      rig: (r) => {
        tuck(r);
        r.backArm = drawHand(b);
        r.hairLift = -1;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Roll shot (out of a run, at ~0.66): she tucks and rolls forward over her shoulder, comes up onto
  // one knee with the bow already rising, and shoots through the line.
  sfroll(p) {
    const roll = soft(seg(p, 0, 0.44));
    const rolling = roll > 0 && roll < 1;
    const b = sunBow(p, { raise: [0.4, 0.54], pull: [0.48, 0.63], loose: 0.66, back: [0.82, 1] });
    return {
      weapon: lerp(-40, 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(60, 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      tilt: roll * Math.PI * 2 - 0.04 * b.after * (1 - b.rest), lift: 3 * Math.sin(Math.PI * roll), lunge: -2 * b.after * (1 - b.rest),
      rig: (r) => {
        if (rolling) tuck(r);
        else danceLegs(r, [b.up * (1 - b.rest), [3.6, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(rolling ? 0 : 3 * b.up * (1 - b.rest));
        r.backArm = rolling ? [-2, -2] : drawHand(b);
        r.hairLift = rolling ? 1 : 0;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Sky Hop (the hop at ~0.03, the shot at ~0.5): a high backflip away from them, and at the very top
  // of it, upside-right again, she aims down and shoots; then she lands light on her toes.
  sfskyhop(p) {
    const flip = soft(seg(p, 0.02, 0.4));
    const b = sunBow(p, { raise: [0.36, 0.44], pull: [0.4, 0.48], loose: 0.5, back: [0.72, 1] });
    // (Out of the flip she eases into the shot over a few frames, `land`, rather than snapping.)
    const land = soft(seg(p, 0.33, 0.47));
    const [hx, hy] = drawHand(b);
    return {
      weapon: lerp(25, lerp(-20, 40, b.up) - 6 * b.after * (1 - b.rest), land), arm: lerp(60, lerp(70, 64, b.up), land), pull: b.draw, nock: b.nock, twang: b.twang,
      tilt: -flip * Math.PI * 2 + 0.25 * b.up * (1 - b.rest) * land, lift: 4 * bump(p, 0, 0.6),
      rig: (r) => {
        if (p < 0.62) tuck(r);
        else { r.squat = q(2 * bump(p, 0.6, 0.9)); danceLegs(r, [1, [2.6, 0, 2], [-2.8, 0, -4]]); }
        r.backArm = [q(lerp(-2, hx, land)), q(lerp(-3, hy, land))];
        r.hairLift = land < 0.5 ? 1 : -1;
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },

  // Sparrow Volley (at ~0.52): five arrows fanned between her fingers on the string, drawn together,
  // loosed; then her free hand sweeps out wide after them as they turn into sunbirds.
  sfvolley(p) {
    const b = sunBow(p, { raise: [0, 0.22], pull: [0.2, 0.48], loose: 0.52, back: [0.78, 1] });
    const sweep = b.shot ? soft(seg(p, 0.52, 0.72)) * (1 - b.rest) : 0;
    return {
      weapon: lerp(-40, -6, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(70, 98, b.up), pull: b.draw, nock: b.nock, twang: b.twang, spares: b.nock ? 4 : 0,
      lunge: -2.5 * b.after * (1 - b.rest), tilt: -0.05 * b.draw - 0.06 * b.after * (1 - b.rest),
      rig: (r) => {
        r.backArm = b.shot ? [q(-6 * b.after * (1 - b.rest) + 4 * Math.sin(Math.PI * sweep)), q((-3 - 3 * sweep) * (1 - b.rest))] : [q(2 - 6 * b.draw), -3];
        danceLegs(r, [b.up, [2.8, 0, 2], [-3, 0, -4]]);
        if (sweep > 0.4) r.mouth = 'cat';
        if (b.shot && b.rest < 0.3 && sweep < 0.4) strikeFace(r);
      },
    };
  },

  // Sunbeam Shot (the beam at ~0.66): she settles low and leans back into a long, slow draw, the
  // arrow glowing brighter, holding it trembling; then loose: a big kick back, arms flung open, and
  // she slides back a step before standing.
  sfbeam(p) {
    const b = sunBow(p, { raise: [0, 0.16], pull: [0.12, 0.56], loose: 0.66, back: [0.84, 1] });
    const shiver = p > 0.5 && p < 0.66 ? Math.sin(p * 260) * 1.4 : 0;
    const kick = b.after * (1 - b.rest);
    return {
      weapon: lerp(-50, 0, b.up) + shiver - 12 * kick, arm: lerp(64, 95, b.up) + 8 * kick, pull: b.draw, nock: b.nock, twang: b.twang,
      lunge: -6 * kick, tilt: -0.08 * b.draw - 0.14 * kick,
      rig: (r) => {
        r.backArm = b.shot ? [q(-9 * kick), q(-3 * (1 - b.rest))] : [q(2 - 6 * b.draw), -3];
        r.squat = q(1.6 * b.up * (1 - b.rest) + 0.8 * kick);
        danceLegs(r, [b.up * (1 - b.rest), [3.4, 0, 4], [-3.8, 0, -8]]);
        if (b.draw > 0.6 && !b.shot) r.eyes = 'half';
        r.hairLift = kick > 0.3 ? -1 : 0;
        if (kick > 0.3) strikeFace(r);
      },
    };
  },

  // Feather Rain (loosed at ~0.45): the bow turned up to the sky, a full draw, loose straight up; then
  // she lowers it and shades her eyes with her hand to watch the feathers come down.
  sfrainshot(p) {
    const b = sunBow(p, { raise: [0, 0.22], pull: [0.18, 0.42], loose: 0.45, back: [0.6, 1] });
    const shade = bump(p, 0.6, 1);
    return {
      weapon: lerp(-40, -78, b.up) * (1 - b.rest) - 40 * b.rest, arm: lerp(70, 165, b.up) * (1 - b.rest) + 70 * b.rest, pull: b.draw, nock: b.nock, twang: b.twang,
      tilt: -0.12 * b.up * (1 - b.rest), lift: 1.2 * bump(p, 0.45, 0.65),
      rig: (r) => {
        r.backArm = b.shot ? [q(-3 * b.after * (1 - b.rest) + 3 * shade), q((2 * b.after) * (1 - b.rest) - 8.5 * shade)] : [q(1.5 - 2 * b.draw), q(-2 + 3 * b.draw)];
        danceLegs(r, [b.up, [2.4, 0, 2], [-2.6, 0, -4]]);
        if (shade > 0.5) r.mouth = 'o';
        if (b.shot && b.rest < 0.2) strikeFace(r);
      },
    };
  },

  // Golden Hour (the light settles at ~0.55): she holds her bow up to the sky in both hands, rising
  // onto her toes, eyes closed and smiling as the light pours over her; then brings it down.
  sfgolden(p) {
    const lift = soft(seg(p, 0.05, 0.45));
    const down = soft(seg(p, 0.75, 1));
    const held = lift * (1 - down);
    return {
      weapon: lerp(-40, -90, held), arm: lerp(70, 168, held), lift: 2.4 * held + 0.6 * Math.sin(seg(p, 0.45, 0.75) * Math.PI) * held,
      tilt: -0.08 * held,
      rig: (r) => {
        r.backArm = [q(1.5 * held + 4 * Math.sin(Math.PI * lift) * (1 - down) + 4 * Math.sin(Math.PI * down)), q(-12 * held)];
        danceLegs(r, [held, [1, -2.4, 12], [-1.2, -1.4, -6]]);
        if (held > 0.5) { r.eyes = 'happy'; r.mouth = 'cat'; }
        r.hairLift = held > 0.5 ? 1 : 0;
      },
    };
  },

  // Pin Feather (at ~0.56): down on one knee for a careful aim, a full draw, and a heavy loose that
  // rocks her back.
  sfpin(p) {
    const kneel = soft(seg(p, 0, 0.22));
    const b = sunBow(p, { raise: [0.04, 0.24], pull: [0.2, 0.5], loose: 0.56, back: [0.76, 1] });
    const low = kneel * (1 - b.rest);
    const kick = b.after * (1 - b.rest);
    return {
      weapon: lerp(-40, 0, b.up) - 8 * kick, arm: lerp(70, 95, b.up) + 5 * kick, pull: b.draw, nock: b.nock, twang: b.twang,
      lunge: -3 * kick, tilt: 0.06 * low - 0.1 * kick,
      rig: (r) => {
        r.backArm = b.shot ? [q(-7 * kick), q(-3 * (1 - b.rest))] : [q(2 - 6 * b.draw), -3];
        danceLegs(r, [low, [4.2, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(3.2 * low);
        if (b.draw > 0.6 && !b.shot) r.eyes = 'half';
        if (kick > 0.3) strikeFace(r);
      },
    };
  },

  // Sunrise Volley (the sun at ~0.08, the great arrow up at ~0.42, the light rains from ~0.56): she
  // kneels as the sun comes up behind her, rises turning the bow to the sky, draws all the way and
  // looses straight up; then stands with her arms open wide in the light as it rains down, and
  // lowers them.
  sfsunrise(p) {
    const kneel = bump(p, 0, 0.24);
    const b = sunBow(p, { raise: [0.14, 0.3], pull: [0.24, 0.4], loose: 0.42, back: [0.84, 1] });
    const open = b.shot ? soft(seg(p, 0.42, 0.56)) * (1 - b.rest) : 0;
    return {
      weapon: lerp(-40, -80, b.up) * (1 - open) + 30 * open, arm: lerp(70, 168, b.up) * (1 - open) + 150 * open * (1 - b.rest) + 70 * b.rest * (b.shot ? 1 : 0),
      pull: b.draw, nock: b.nock, twang: b.twang, lift: 2 * open + 1 * Math.sin(seg(p, 0.56, 0.84) * Math.PI * 2) * open, tilt: -0.12 * b.up * (1 - open) - 0.1 * open,
      rig: (r) => {
        r.backArm = b.shot ? [q(-6 * open + 2), q(-10 * open)] : [q(1.5 - 2 * b.draw), q(-2 + 3 * b.draw)];
        danceLegs(r, [kneel, [4.2, 0, 6], [-3.6, -2.4, -40]], [open, [1, -2, 10], [-1.2, -1.4, -6]]);
        r.squat = q(3 * kneel);
        if (kneel > 0.5) r.eyes = 'half';
        if (open > 0.5) { r.eyes = 'happy'; r.mouth = 'open'; }
        r.hairLift = open > 0.3 ? -1 : 0;
      },
    };
  },

  // ---------- The Phoenix (docs/design/sunfeather.md) ----------
  // The Sunfeather's damage path on a heavy crossbow: planted, braced, every bolt kicking it back; she
  // cranks it with a big readable wind of her back hand, fires from one knee for the big ones, and
  // her fire carries her (flame wings). Crossbow held shouldered (xbow), the back hand on its stock.

  // Heavy bolt (at ~0.52): the crossbow swung up to her shoulder, a breath, fire: a hard kick up and
  // back that she rides, and it settles.
  phbolt(p) {
    const x = xbow(p, { raise: [0, 0.3], fire: 0.52, back: [0.78, 1] });
    return {
      weapon: lerp(50, 0, x.up) - 16 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 8 * x.kick - 12 * x.rest,
      lunge: -4 * x.kick, tilt: -0.1 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 1.5 * x.kick), q(-1 * x.up)];
        danceLegs(r, [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        r.tx = q(-1 * x.kick);
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Two bolts (at ~0.38 and ~0.7): fire, a quick rack of the lever with her back hand, fire again.
  phtwin(p) {
    const up = ease(seg(p, 0, 0.24));
    const k1 = p >= 0.38 ? Math.max(0, 1 - (p - 0.38) / 0.14) ** 2 * Math.min(1, (p - 0.38) / 0.02) : 0;
    const rack = bump(p, 0.46, 0.64);
    const k2 = p >= 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.14) ** 2 * Math.min(1, (p - 0.7) / 0.02) : 0;
    const rest = soft(seg(p, 0.84, 1));
    const kick = k1 + k2;
    return {
      weapon: lerp(50, 0, up) - 14 * kick + 10 * rack + 14 * rest, arm: lerp(55, 95, up) + 6 * kick - 12 * rest,
      lunge: -3 * kick, tilt: -0.08 * kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, up) - 3.5 * rack), q(-1 * up + 1.5 * rack)];
        danceLegs(r, [up, [3, 0, 2], [-3.2, 0, -4]]);
        if (kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Cranked bolt (fires at ~0.66): she tips the crossbow down and winds the crank twice with her back
  // hand, big and round, then swings it up to her shoulder and fires a burning bolt.
  phcrank(p) {
    const tip = soft(seg(p, 0, 0.1));
    const wind = seg(p, 0.08, 0.44);
    const winding = bump(p, 0.06, 0.46) > 0 ? 1 : 0;
    const x = xbow(p, { raise: [0.44, 0.58], fire: 0.66, back: [0.82, 1] });
    return {
      weapon: lerp(lerp(50, 64, tip), 0, x.up) - 16 * x.kick + 14 * x.rest, arm: lerp(lerp(55, 46, tip), 95, x.up) + 8 * x.kick - 12 * x.rest,
      lunge: -4 * x.kick, tilt: 0.06 * tip * (1 - x.up) - 0.1 * x.kick,
      rig: (r) => {
        r.backArm = winding && x.up < 0.1 ? crankHand(soft(wind)) : [q(lerp(2.5, 3, x.up) - 1.5 * x.kick), q(-1 * x.up)];
        danceLegs(r, [tip * (1 - x.up), [2.4, 0, 2], [-2.6, 0, -4]], [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        r.squat = q(1 * tip * (1 - x.up));
        if (winding && x.up < 0.1) r.eyes = 'half';
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Kick back (fires at ~0.6): she springs back off her front foot, swinging the crossbow up as she
  // flies, and fires as she lands, knees soft.
  phkick(p) {
    const hop = bump(p, 0.04, 0.5);
    const x = xbow(p, { raise: [0.06, 0.34], fire: 0.6, back: [0.8, 1] });
    return {
      weapon: lerp(50, 0, x.up) - 16 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 8 * x.kick - 12 * x.rest,
      lift: 6 * hop, lunge: -3 * x.kick, tilt: -0.1 * hop - 0.08 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 1.5 * x.kick), q(-1 * x.up)];
        if (hop > 0.3) { r.air = true; r.frontLeg = [3.4, q(-2 * hop), 22]; r.backLeg = [-1.6, q(-3 * hop), -10]; } else danceLegs(r, [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        r.squat = q(1.6 * bump(p, 0.5, 0.7));
        r.hairLift = hop > 0.3 ? -1 : 0;
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Heavy shot (finisher, fires at ~0.66): down on one knee, the crossbow braced on her shoulder, a
  // long steady aim, eyes narrowed; fire: a big kick that rocks her back on her knee; she holds it,
  // then stands.
  phheavy(p) {
    const kneel = soft(seg(p, 0, 0.26));
    const x = xbow(p, { raise: [0.06, 0.32], fire: 0.66, back: [0.84, 1] });
    const low = kneel * (1 - x.rest);
    return {
      weapon: lerp(50, 0, x.up) - 22 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 10 * x.kick - 12 * x.rest,
      lunge: -6 * x.kick, tilt: 0.06 * low * (1 - x.kick) - 0.16 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        danceLegs(r, [low, [4.2, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(3.2 * low);
        if (x.up > 0.8 && !x.shot) r.eyes = 'half';
        if (x.kick > 0.3) r.mouth = 'grit';
        r.hairLift = x.kick > 0.3 ? -1 : 0;
      },
    };
  },

  // Spread (finisher, fires at ~0.6): feet wide and braced, the crossbow swung up level, and three
  // bolts at once: a big kick she rides with her whole body.
  phspread(p) {
    const x = xbow(p, { raise: [0, 0.32], fire: 0.6, back: [0.82, 1] });
    return {
      weapon: lerp(50, -4, x.up) - 20 * x.kick + 14 * x.rest, arm: lerp(55, 96, x.up) + 10 * x.kick - 12 * x.rest,
      lunge: -6 * x.kick, tilt: -0.14 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        wideLegs(r);
        r.squat = q(1.4 * x.up * (1 - x.rest));
        if (x.kick > 0.3) r.mouth = 'grit';
        r.hairLift = x.kick > 0.3 ? -1 : 0;
      },
    };
  },

  // Up shot (up + attack, fires at ~0.5): she swings the crossbow up to the sky and fires up through
  // them, the kick pushing her down onto her heels.
  phup(p) {
    const x = xbow(p, { raise: [0, 0.34], fire: 0.5, back: [0.74, 1] });
    return {
      weapon: lerp(50, -70, x.up) - 10 * x.kick + 40 * x.rest, arm: lerp(55, 150, x.up) + 6 * x.kick - 60 * x.rest,
      lift: 2 * bump(p, 0.3, 0.5), tilt: -0.1 * x.up * (1 - x.rest),
      rig: (r) => {
        r.backArm = [q(lerp(0, 1.5, x.up)), q(lerp(0, -4, x.up) * (1 - x.rest))];
        danceLegs(r, [x.up, [2.6, 0, 2], [-2.8, 0, -4]]);
        r.squat = q(1.2 * x.kick);
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Air shot (in the air, fires at ~0.48): knees drawn up, she tips forward over the crossbow aimed
  // down at them and fires, the kick lifting her a little.
  phair(p) {
    const x = xbow(p, { raise: [0, 0.3], fire: 0.48, back: [0.72, 1] });
    return {
      weapon: lerp(20, 40, x.up) - 14 * x.kick, arm: lerp(70, 64, x.up) + 6 * x.kick,
      lift: 2 * x.kick, tilt: 0.28 * x.up * (1 - x.rest * 0.6) - 0.08 * x.kick,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(2.5 * x.up), q(-1 * x.up)];
        r.hairLift = -1;
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Knee slide (out of a run, fires at ~0.66): she drops onto one knee and slides along the ground,
  // leaning back, swings the crossbow up and fires through the line as she slows.
  phslide(p) {
    const drop = soft(seg(p, 0, 0.2));
    const x = xbow(p, { raise: [0.2, 0.5], fire: 0.66, back: [0.84, 1] });
    const low = drop * (1 - x.rest);
    return {
      weapon: lerp(50, 0, x.up) - 18 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 8 * x.kick - 12 * x.rest,
      lunge: -4 * x.kick, tilt: -0.1 * low - 0.1 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 1.5 * x.kick), q(-1 * x.up)];
        danceLegs(r, [low, [4.4, 0, 8], [-3.6, -2.4, -40]]);
        r.squat = q(3.2 * low);
        r.hairLift = low > 0.5 && !x.shot ? 1 : 0;
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Flame Wing (the hit at ~0.66): wings of flame flare from her back and she glides forward low and
  // leaning, legs trailing, the crossbow held back; she lands turned round, crouched, and the fire
  // takes everything she passed over.
  phwing(p) {
    const lean = soft(seg(p, 0, 0.12));
    const glide = lean * (1 - soft(seg(p, 0.5, 0.62)));
    const land = bump(p, 0.56, 0.86);
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(50, 120, glide) - 60 * land, arm: lerp(55, 30, glide) + 20 * land,
      lift: 4 * glide, tilt: 0.24 * glide - 0.04 * land,
      rig: (r) => {
        if (glide > 0.4) { r.air = true; r.frontLeg = [1.4, -2, 30]; r.backLeg = [-2.6, -1, -40]; } else danceLegs(r, [land, [3.6, 0, 6], [-3.6, -2, -30]]);
        r.squat = q(2.6 * land);
        r.backArm = [q(-4 * glide + 2 * land * (1 - back)), q(-2 * glide)];
        r.hairLift = glide > 0.3 ? 1 : 0;
        r.cape = Math.round(5 * glide);
        if (land > 0.4) r.mouth = 'grit';
      },
    };
  },

  // Firebrand Bolt (fires at ~0.62): a quick hard wind of the crank, the crossbow swung up, and a
  // burning bolt loosed with a big kick.
  phbrand(p) {
    const wind = seg(p, 0.04, 0.34);
    const x = xbow(p, { raise: [0.34, 0.5], fire: 0.62, back: [0.8, 1] });
    return {
      weapon: lerp(56, 0, x.up) - 20 * x.kick + 14 * x.rest, arm: lerp(48, 95, x.up) + 9 * x.kick - 12 * x.rest,
      lunge: -5 * x.kick, tilt: 0.05 * (1 - x.up) - 0.14 * x.kick,
      rig: (r) => {
        r.backArm = x.up < 0.1 && p > 0.02 ? crankHand(soft(wind), 2.5) : [q(lerp(2.5, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        danceLegs(r, [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Ember Spread (fires at ~0.56): she steps back into a braced crouch, swings the crossbow across
  // level, and fires five bolts at once: a kick that shoves her back.
  phember(p) {
    const x = xbow(p, { raise: [0, 0.3], fire: 0.56, back: [0.8, 1] });
    return {
      weapon: lerp(50, -2, x.up) - 22 * x.kick + 14 * x.rest, arm: lerp(55, 96, x.up) + 10 * x.kick - 12 * x.rest,
      lunge: -7 * x.kick, tilt: -0.15 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        danceLegs(r, [x.up * (1 - x.rest), [3.4, 0, 4], [-4, 0, -8]]);
        r.squat = q(1.6 * x.up * (1 - x.rest));
        if (x.kick > 0.3) r.mouth = 'grit';
        r.hairLift = x.kick > 0.3 ? -1 : 0;
      },
    };
  },

  // Smoulder (fires at ~0.62): a long, careful aim, cheek on the stock and eyes narrowed; a soft
  // fire, a small kick, and a little smile as it sticks.
  phsmoulder(p) {
    const x = xbow(p, { raise: [0, 0.3], fire: 0.62, back: [0.82, 1] });
    return {
      weapon: lerp(50, 0, x.up) - 10 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 5 * x.kick - 12 * x.rest,
      lunge: -2 * x.kick, tilt: 0.04 * x.up * (1 - x.shot) - 0.06 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up)), q(-1 * x.up)];
        danceLegs(r, [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        if (x.up > 0.8 && !x.shot) r.eyes = 'half';
        if (x.shot && x.rest < 0.6) r.mouth = 'cat';
      },
    };
  },

  // Rebirth (the bolt goes up at ~0.12, the phoenix sweeps at ~0.36, its fire lands at ~0.6, its
  // pillar at ~0.8): down on one knee she fires a great bolt straight up; she rises watching the
  // phoenix come, throws the crossbow forward to send it as it sweeps down, then stands tall with her
  // arms open in the rising fire.
  phrebirth(p) {
    const kneel = bump(p, 0, 0.3);
    const x = xbow(p, { raise: [0, 0.1], fire: 0.12, back: [0.2, 0.32] });
    const send = ease(seg(p, 0.48, 0.6)) * (1 - soft(seg(p, 0.72, 0.8)));
    const open = soft(seg(p, 0.76, 0.84)) * (1 - soft(seg(p, 0.9, 1)));
    return {
      weapon: lerp(50, -88, x.up) * (1 - x.rest) + 20 * x.rest * (1 - send) - 16 * x.kick + lerp(0, -20, send) * x.rest - 30 * open,
      arm: lerp(55, 170, x.up) * (1 - x.rest) + 60 * x.rest + 40 * send + 80 * open,
      lunge: 3 * send, lift: 2 * open, tilt: 0.1 * send - 0.12 * open,
      rig: (r) => {
        r.backArm = [q(2 * x.up * (1 - x.rest) + 4 * send - 6 * open), q(-3 * x.up * (1 - x.rest) - 3 * send - 9 * open)];
        danceLegs(r, [kneel, [4.2, 0, 6], [-3.6, -2.4, -40]], [send, [4, 0, 6], [-3.6, -1, -16]], [open, [1, -2, 10], [-1.2, -1.4, -6]]);
        r.squat = q(3 * kneel);
        if (send > 0.4) r.mouth = 'open';
        if (open > 0.4) { r.eyes = 'happy'; r.mouth = 'open'; }
        r.hairLift = open > 0.3 || send > 0.4 ? -1 : 0;
      },
    };
  },

  // ----- The Phoenix's takes on the Sunfeather's skills -----

  // Flame Hop (the shot at ~0.5): a high backflip with the crossbow, and at the top of it she aims it
  // down and fires, the kick tipping her back; she lands crouched.
  phskyhop(p) {
    const flip = soft(seg(p, 0.02, 0.4));
    // (Out of the flip she eases into the shot over a few frames, `land`, rather than snapping.)
    const land = soft(seg(p, 0.33, 0.47));
    const x = xbow(p, { raise: [0.36, 0.46], fire: 0.5, back: [0.74, 1] });
    return {
      weapon: lerp(60, lerp(20, 42, x.up), land) - 14 * x.kick, arm: lerp(55, lerp(70, 62, x.up), land) + 6 * x.kick,
      tilt: -flip * Math.PI * 2 + (0.24 * x.up * (1 - x.rest) - 0.1 * x.kick) * land, lift: 4 * bump(p, 0, 0.6),
      rig: (r) => {
        if (p < 0.62) tuck(r);
        else { r.squat = q(2.2 * bump(p, 0.6, 0.92)); danceLegs(r, [1, [3, 0, 2], [-3.2, 0, -4]]); }
        r.backArm = [q(lerp(-2, 2.5 * x.up, land)), q(lerp(-3, -1 * x.up, land))];
        r.hairLift = land < 0.5 ? 1 : -1;
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Ember Volley (fires at ~0.54): the crossbow swung up and tipped a little skyward, fired with a kick,
  // and her back hand sweeps out wide after the little fire birds.
  phvolley(p) {
    const x = xbow(p, { raise: [0, 0.32], fire: 0.54, back: [0.8, 1] });
    const sweep = x.shot ? soft(seg(p, 0.56, 0.74)) * (1 - x.rest) : 0;
    return {
      weapon: lerp(50, -12, x.up) - 14 * x.kick + 20 * x.rest, arm: lerp(55, 104, x.up) + 6 * x.kick - 18 * x.rest,
      lunge: -3 * x.kick, tilt: -0.08 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) * (1 - sweep) - 5 * sweep + 4 * Math.sin(Math.PI * sweep)), q(-1 * x.up * (1 - sweep) - 4 * sweep)];
        danceLegs(r, [x.up, [3, 0, 2], [-3.2, 0, -4]]);
        if (sweep > 0.4) r.mouth = 'cat';
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Flare Bolt (fires at ~0.66): down on one knee, the crossbow braced, holding steady while the bolt
  // glows hotter and hotter; then a huge kick that rocks her back, and she rises.
  phbeam(p) {
    const kneel = soft(seg(p, 0, 0.2));
    const x = xbow(p, { raise: [0.04, 0.24], fire: 0.66, back: [0.86, 1] });
    const shiver = p > 0.5 && p < 0.66 ? Math.sin(p * 260) * 1 : 0;
    const low = kneel * (1 - x.rest);
    return {
      weapon: lerp(50, 0, x.up) + shiver - 26 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 12 * x.kick - 12 * x.rest,
      lunge: -8 * x.kick, tilt: 0.05 * low - 0.18 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        danceLegs(r, [low, [4.2, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(3.2 * low);
        if (x.up > 0.8 && !x.shot) r.eyes = 'half';
        if (x.kick > 0.3) r.mouth = 'grit';
        r.hairLift = x.kick > 0.3 ? -1 : 0;
      },
    };
  },

  // Cinder Rain (fires at ~0.45): the crossbow swung straight up to the sky and fired; she lowers it
  // and watches the cinders come down.
  phrainshot(p) {
    const x = xbow(p, { raise: [0, 0.3], fire: 0.45, back: [0.62, 1] });
    return {
      weapon: lerp(50, -84, x.up) * (1 - x.rest) + 40 * x.rest - 10 * x.kick, arm: lerp(55, 166, x.up) * (1 - x.rest) + 60 * x.rest,
      tilt: -0.12 * x.up * (1 - x.rest), lift: 1 * bump(p, 0.45, 0.62),
      rig: (r) => {
        r.backArm = [q(1.5 * x.up * (1 - x.rest) + 3 * Math.sin(Math.PI * x.rest)), q(-3 * x.up * (1 - x.rest))];
        danceLegs(r, [x.up, [2.6, 0, 2], [-2.8, 0, -4]]);
        r.squat = q(1 * x.kick);
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Kindle (the fire takes at ~0.55): she plants the crossbow's butt on her hip, lifts her free hand
  // and closes it into a fist as the flames rise round her, chin up; then lowers it.
  phkindle(p) {
    const lift = soft(seg(p, 0.05, 0.45));
    const down = soft(seg(p, 0.76, 1));
    const held = lift * (1 - down);
    return {
      weapon: lerp(50, 150, held), arm: lerp(55, 40, held), lift: 1.4 * held, tilt: -0.06 * held,
      rig: (r) => {
        r.backArm = [q(2 * held + 4 * Math.sin(Math.PI * lift) * (1 - down) + 4 * Math.sin(Math.PI * down)), q(-11 * held)];
        danceLegs(r, [held, [2.6, 0, 4], [-2.8, 0, -6]]);
        if (held > 0.5) { r.eyes = 'half'; r.mouth = 'grin'; }
        r.hairLift = held > 0.5 ? 1 : 0;
      },
    };
  },

  // Brand Pin (fires at ~0.56): down on one knee for a careful aim, and a heavy bolt with a kick that
  // rocks her back.
  phpin(p) {
    const kneel = soft(seg(p, 0, 0.22));
    const x = xbow(p, { raise: [0.04, 0.26], fire: 0.56, back: [0.78, 1] });
    const low = kneel * (1 - x.rest);
    return {
      weapon: lerp(50, 0, x.up) - 20 * x.kick + 14 * x.rest, arm: lerp(55, 95, x.up) + 9 * x.kick - 12 * x.rest,
      lunge: -5 * x.kick, tilt: 0.05 * low - 0.14 * x.kick,
      rig: (r) => {
        r.backArm = [q(lerp(0, 3, x.up) - 2 * x.kick), q(-1 * x.up)];
        danceLegs(r, [low, [4.2, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(3.2 * low);
        if (x.up > 0.8 && !x.shot) r.eyes = 'half';
        if (x.kick > 0.3) r.mouth = 'grit';
      },
    };
  },

  // Firestorm (the fire sun at ~0.08, the bolt up at ~0.42, the fire rains from ~0.56): she kneels as
  // a sun of fire rises behind her, swings the crossbow to the sky and fires straight up, then stands
  // with her arms flung wide as the fire rains down.
  phsunrise(p) {
    const kneel = bump(p, 0, 0.3);
    const x = xbow(p, { raise: [0.14, 0.32], fire: 0.42, back: [0.84, 1] });
    const open = x.shot ? soft(seg(p, 0.44, 0.58)) * (1 - x.rest) : 0;
    // (Once her arms are flung open the raise is spent, so she settles straight back to rest.)
    const up = p < 0.58 ? x.up : 0;
    return {
      weapon: lerp(50, -84, up) * (1 - open) + 30 * open - 12 * x.kick, arm: lerp(55, 166, up) * (1 - open) + 150 * open,
      lift: 2 * open, tilt: -0.12 * up * (1 - open) - 0.1 * open,
      rig: (r) => {
        r.backArm = [q(1.5 * up * (1 - open) - 4 * open), q(-3 * up * (1 - open) - 10 * open)];
        danceLegs(r, [kneel, [4.2, 0, 6], [-3.6, -2.4, -40]], [open, [1, -2, 10], [-1.2, -1.4, -6]]);
        r.squat = q(3 * kneel);
        if (open > 0.5) { r.eyes = 'happy'; r.mouth = 'open'; }
        r.hairLift = open > 0.3 ? -1 : 0;
      },
    };
  },

  // ---------- The Songbird (docs/design/sunfeather.md) ----------
  // The Sunfeather's support path, with a bow: she shoots and sings at once, swaying in time, her
  // free hand conducting after each loose (`sung`); her own songs are sung with her whole body.

  sbnote(p) { return sung(MOVES.sfshot(p), p); },
  sbtrill(p) { return sung(MOVES.sfdouble(p), p, { beat: 3, flourish: [0.74, 1] }); },
  // A chord (at ~0.54): three arrows fanned on the string, drawn and loosed together, singing.
  sbchord(p) { const mv = MOVES.sfvolley(p); return sung({ ...mv, spares: mv.spares ? 2 : 0 }, p); },
  // Twirl (at ~0.62): she spins once on her toes with the bow out, comes round to face them, draws and
  // looses, and finishes with a little curtsy dip.
  sbtwirl(p) {
    const u = soft(seg(p, 0, 0.4));
    const turn = Math.cos(u * Math.PI * 2);
    // (The bow comes up only once she's round, so the spin hands straight on to the draw.)
    const b = sunBow(p, { raise: [0.4, 0.5], pull: [0.46, 0.58], loose: 0.62, back: [0.8, 1] });
    const spinning = u > 0 && u < 1;
    return {
      weapon: spinning ? -40 : lerp(-40, 0, b.up) - 6 * b.after * (1 - b.rest), arm: spinning ? 70 : lerp(70, 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      turn: spinning ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : undefined, lift: 2 * Math.sin(Math.PI * u), tilt: -0.04 * b.after * (1 - b.rest),
      rig: (r) => {
        danceLegs(r, [Math.sin(Math.PI * u), [0.8, -2.4, 14], [-0.8, -1.8, -10]], [b.up * (1 - b.rest), [2.8, 0, 2], [-3, 0, -4]]);
        r.backArm = spinning ? [q(-4 * Math.sin(Math.PI * u) + 2 * u), q(-3 * Math.sin(Math.PI * u) - 3 * u)] : drawHand(b);
        r.squat = q(1.4 * bump(p, 0.82, 1));
        r.hairLift = spinning ? -1 : 0;
        if (spinning) r.mouth = 'o';
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },
  sbcrescendo(p) { return sung(MOVES.sfdraw(p), p, { beat: 2, flourish: [0.66, 1] }); },
  sbencore(p) { return sung(MOVES.sfflock(p), p, { beat: 3, flourish: [0.64, 1] }); },
  sbrise(p) { return sung(MOVES.sfrise(p), p, { beat: 2, flourish: [0.5, 0.9] }); },
  sbair(p) { return sung(MOVES.sfairshot(p), p, { beat: 2, flourish: [0.5, 0.92] }); },
  // Glide (out of a run, shoots at ~0.66): she skates forward on a ribbon of music, one foot raised
  // behind like a dancer, arms open, then plants and shoots.
  sbglide(p) {
    const glide = soft(seg(p, 0, 0.2)) * (1 - soft(seg(p, 0.44, 0.56)));
    const b = sunBow(p, { raise: [0.44, 0.56], pull: [0.5, 0.63], loose: 0.66, back: [0.82, 1] });
    return {
      weapon: lerp(lerp(-40, -20, glide), 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(lerp(70, 120, glide), 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 2.4 * glide, tilt: 0.12 * glide - 0.05 * b.after * (1 - b.rest),
      rig: (r) => {
        danceLegs(r, [glide, [1.6, -0.4, 6], [-3.4, -4.6, -60]], [b.up * (1 - b.rest), [2.8, 0, 2], [-3, 0, -4]]);
        r.backArm = b.up > 0.1 ? drawHand(b) : [q(-5 * glide), q(-6 * glide)];
        r.hairLift = glide > 0.3 ? 1 : 0;
        if (glide > 0.5) r.mouth = 'o';
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },
  // Song Step (shoots back at ~0.68): she glides forward on the ribbon, light and leaning, spins round
  // at the end of it and looses back at what she passed.
  sbstep(p) {
    const glide = soft(seg(p, 0, 0.16)) * (1 - soft(seg(p, 0.46, 0.56)));
    const spin = soft(seg(p, 0.46, 0.6));
    const b = sunBow(p, { raise: [0.54, 0.62], pull: [0.58, 0.66], loose: 0.68, back: [0.84, 1] });
    const turn = Math.cos(spin * Math.PI);
    return {
      weapon: lerp(lerp(-40, -20, glide), 0, b.up) - 6 * b.after * (1 - b.rest), arm: lerp(lerp(70, 120, glide), 95, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      lift: 2.4 * glide + 1.5 * Math.sin(Math.PI * spin), tilt: 0.12 * glide, turn: spin > 0 && spin < 1 ? Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)) : undefined,
      rig: (r) => {
        danceLegs(r, [glide, [1.6, -0.4, 6], [-3.4, -4.6, -60]], [b.up * (1 - b.rest), [2.8, 0, 2], [-3, 0, -4]]);
        r.backArm = b.up > 0.1 ? drawHand(b) : [q(-5 * glide), q(-6 * glide)];
        r.hairLift = glide > 0.3 ? 1 : spin > 0 && spin < 1 ? -1 : 0;
        if (glide > 0.5) r.mouth = 'o';
        if (b.shot && b.rest < 0.4) strikeFace(r);
      },
    };
  },
  // Healing Melody (the notes go out at ~0.5): she lowers the bow, lays her free hand on her chest and
  // sings, eyes closed, swaying; then opens the hand out to them as the notes drift off.
  sbmelody(p) {
    const gather = soft(seg(p, 0, 0.3));
    const open = ease(seg(p, 0.42, 0.58));
    const back = soft(seg(p, 0.8, 1));
    const sway = Math.sin(p * Math.PI * 3) * (1 - back);
    const held = gather * (1 - back);
    return {
      weapon: lerp(-40, 30, held), arm: lerp(70, 40, held), lift: 1.5 * open * (1 - back) + 0.6 * sway * held, tilt: 0.05 * sway * held - 0.06 * open * (1 - back),
      rig: (r) => {
        danceLegs(r, [held, [1.4, -0.6, 6], [-1.6, 0, -4]]);
        r.backArm = [q(lerp(lerp(0, 5, gather), 8.5, open) * (1 - back) + 4 * Math.sin(Math.PI * open) * (1 - back)), q(lerp(lerp(0, -5.5, gather), -6, open) * (1 - back))];
        if (held > 0.4) { r.eyes = open > 0.5 ? 'happy' : 'half'; r.mouth = 'open'; }
        r.hairLift = open > 0.4 && back < 0.5 ? 1 : 0;
      },
    };
  },
  // Lullaby (loosed at ~0.58): a slow, soft draw, her head tilted, humming, and a gentle loose; her
  // free hand floats down after it like the end of a song.
  sblullaby(p) {
    const b = sunBow(p, { raise: [0, 0.22], pull: [0.18, 0.54], loose: 0.58, back: [0.78, 1] });
    const float = b.shot ? soft(seg(p, 0.58, 0.9)) * (1 - b.rest) : 0;
    return {
      weapon: lerp(-40, -4, b.up) - 3 * b.after * (1 - b.rest), arm: lerp(70, 96, b.up), pull: b.draw, nock: b.nock, twang: b.twang,
      tilt: 0.04 * b.draw + 0.03 * Math.sin(p * Math.PI * 2), lift: 0.6 * (1 - Math.cos(p * Math.PI * 4)) * 0.5,
      rig: (r) => {
        r.backArm = b.shot ? [q(-4 * b.after * (1 - b.rest) + 3 * Math.sin(Math.PI * float)), q(-3 * (1 - b.rest) + 3 * float)] : [q(2 - 6 * b.draw), -3];
        danceLegs(r, [b.up, [2.6, 0, 2], [-2.8, 0, -4]]);
        if (b.draw > 0.3) { r.eyes = 'half'; r.mouth = 'cat'; }
      },
    };
  },
  // Anthem (the song rings out at ~0.55): she plants her feet, raises her bow high overhead like a
  // banner and sings out, chest up, free hand thrown wide; then lowers it.
  sbanthem(p) {
    const up = ease(seg(p, 0.06, 0.4));
    const down = soft(seg(p, 0.8, 1));
    const held = up * (1 - down);
    const ring = bump(p, 0.48, 0.8);
    return {
      weapon: lerp(-40, -84, held), arm: lerp(70, 170, held), lift: 1.6 * held + 1 * ring, tilt: -0.1 * held,
      rig: (r) => {
        wideLegs(r);
        r.backArm = [q(-5 * held + 3 * Math.sin(Math.PI * up) * (1 - down) + 3 * Math.sin(Math.PI * down)), q(-6 * held)];
        if (held > 0.4) { r.mouth = 'open'; r.eyes = ring > 0.3 ? 'happy' : 'half'; }
        r.hairLift = held > 0.4 ? -1 : 0;
        r.cape = Math.round(-4 * ring);
      },
    };
  },
  // Grand Chorus (the birds gather from ~0.1, the wave of music at ~0.56): she rises onto her toes with
  // her arms drawn in as the songbirds gather round her, then throws them wide and high and sings the
  // whole sky full, head back; she holds it, and settles.
  sbchorus(p) {
    const gather = soft(seg(p, 0.04, 0.44));
    const open = ease(seg(p, 0.48, 0.6));
    const down = soft(seg(p, 0.86, 1));
    const held = open * (1 - down);
    const draw = gather * (1 - open);
    return {
      weapon: lerp(lerp(-40, -20, draw), -60, open) * (1 - down) - 40 * down, arm: lerp(lerp(70, 40, draw), 160, open) * (1 - down) + 70 * down,
      lift: 3 * held + 1.5 * draw + 0.8 * Math.sin(seg(p, 0.6, 0.86) * Math.PI * 2) * held, tilt: -0.12 * held,
      rig: (r) => {
        danceLegs(r, [draw, [1, -1.6, 8], [-1, -1, -6]], [held, [1, -2.4, 12], [-1.2, -1.4, -6]]);
        r.backArm = [q(lerp(lerp(0, 4, draw), -6.5, open) * (1 - down) + 3 * Math.sin(Math.PI * down)), q(lerp(lerp(0, -4, draw), -10, open) * (1 - down))];
        if (draw > 0.5) r.eyes = 'half';
        if (held > 0.3) { r.eyes = 'happy'; r.mouth = 'open'; }
        r.hairLift = held > 0.3 ? -1 : draw > 0.4 ? 1 : 0;
      },
    };
  },

  // ----- The Songbird's takes on the Sunfeather's skills -----
  sbskyhop(p) { return sung(MOVES.sfskyhop(p), p, { beat: 2, flourish: [0.56, 0.94] }); },
  sbvolley(p) { return sung(MOVES.sfvolley(p), p, { beat: 2, flourish: [0.54, 0.8] }); },
  sbbeam(p) { return sung(MOVES.sfbeam(p), p, { beat: 3, flourish: [0.72, 1] }); },
  sbrainshot(p) { return sung(MOVES.sfrainshot(p), p, { beat: 2, flourish: [0.5, 0.8] }); },
  sbgolden(p) { return sung(MOVES.sfgolden(p), p, { beat: 3, flourish: [0.3, 0.7] }); },
  sbpin(p) { return sung(MOVES.sfpin(p), p, { beat: 2, flourish: [0.62, 0.96] }); },
  sbsunrise(p) { return sung(MOVES.sfsunrise(p), p, { beat: 4, flourish: [0.56, 0.86] }); },

  // ---------- The Silkweaver (docs/design/silkweaver.md) ----------
  // The Moon Moth's control path: a weaver's hands. Her moves draw, pull and wind thread: the free
  // hand works the silk (flicks, hauls, holds a line overhead) while the daggers cut, and she flows
  // between them like someone at a loom, smooth rather than sharp. Daggers as equipped, one in each
  // hand; guard 110 / 40 like the Moon Moth's.

  // Cut (opener, at ~0.45 and ~0.64): the dagger drawn back by her hip, then swept up across her body
  // in one long smooth draw, a thread trailing off it, and the off hand's dagger following through.
  svcut(p) {
    const bs = bump(p, 0.52, 0.82);
    const draw = soft(seg(p, 0, 0.3));
    const sweep = ease(seg(p, 0.3, 0.5));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(110, 196, draw), 66, sweep) + 44 * back, arm: lerp(lerp(40, 10, draw), 98, sweep) - 58 * back,
      lunge: -1.5 * draw * (1 - sweep) + 4.5 * sweep * (1 - back), tilt: -0.07 * draw * (1 - sweep) + 0.1 * sweep * (1 - back), trail: sweep > 0 && p < 0.66,
      rig: (r) => {
        danceLegs(r, [draw * (1 - sweep), [2, 0, 4], [-3, 0, -8]], [sweep * (1 - back), [3.8, 0, 6], [-3.4, -0.6, -14]]);
        r.backArm = [q(lerp(lerp(0, 2, draw), -3, sweep) * (1 - back) + 10 * bs), q(lerp(lerp(0, 1, draw), -3.5, sweep) * (1 - back) + 2 * bs)];
        r.tx = q(1.4 * sweep * (1 - back));
        r.hairLift = sweep > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.75));
        if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Flick (opener, at ~0.4 and ~0.62): a quick cut, then the free hand flicks out past it, fingers
  // snapping open, a thread whipping out ahead off them.
  svflick(p) {
    const cut = ease(seg(p, 0.1, 0.4));
    const flick = ease(seg(p, 0.48, 0.62));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 190, soft(seg(p, 0, 0.12))), 80, cut) + 30 * back, arm: (lerp(lerp(40, 18, soft(seg(p, 0, 0.12))), 92, cut) - 26 * flick) * (1 - back) + 40 * back,
      lunge: 3 * cut * (1 - back) + 2 * flick * (1 - back), tilt: 0.08 * cut * (1 - back) + 0.05 * flick * (1 - back), trail: cut > 0 && p < 0.5,
      rig: (r) => {
        danceLegs(r, [cut * (1 - back), [3.6, 0, 6], [-3.2, 0, -12]], [flick * (1 - back), [4.2, 0, 6], [-3.6, -0.6, -16]]);
        r.backArm = [q(lerp(lerp(0, -2, cut), 10.5, flick) * (1 - back)), q(lerp(lerp(0, -1, cut), -5, flick) * (1 - back))];
        r.tx = q(1.2 * Math.max(cut, flick) * (1 - back));
        r.cape = Math.round(-2 * bump(p, 0.1, 0.8));
        if ((cut > 0.4 && flick < 0.2) || (flick > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },

  // Wrap (second, at ~0.34 and ~0.66): both arms drawn in tight across her chest as if winding silk
  // round herself, then one full turn as they unwind out level, cutting all round, and she comes out
  // of it settled back on guard.
  svwrap(p) {
    const u = soft(seg(p, 0.2, 0.8));
    const down = soft(seg(p, 0.8, 1));
    const wind = soft(seg(p, 0, 0.2)) * (1 - down);
    const turn = Math.cos(u * Math.PI * 2);
    const open = Math.min(1, u * 3) * (1 - down);
    return {
      weapon: lerp(lerp(110, 30, wind), 92, open) + 360 * u, arm: lerp(lerp(40, 26, wind), 86, open), lift: 2 * Math.sin(Math.PI * u),
      lunge: 3 * u * (1 - 0.5 * down), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.03 * open, trail: u > 0.05 && u < 0.95,
      rig: (r) => {
        danceLegs(r, [wind * (1 - u), [1.4, 0, 2], [-1.6, 0, -4]], [open, [1.2, -1.4, 10], [-0.8, -2, -12]], [down * (1 - seg(p, 0.92, 1)), [3, 0, 6], [-3.2, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, 4.5, wind), -5.5, open) * (1 - down)), q(lerp(lerp(0, -3.5, wind), -3, open) * (1 - down))];
        r.squat = q(1 * down * (1 - seg(p, 0.9, 1)));
        r.hairLift = u > 0.1 && u < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.2, 0.85));
        if (u > 0.2 && down < 0.5) strikeFace(r);
      },
    };
  },

  // Lift (second, at ~0.44 and ~0.66): she sinks low with the dagger hanging back past her knee and
  // the free hand down by the floor, then rises in one smooth cut, the free hand drawing up after it
  // as if lifting them on a thread.
  svlift(p) {
    const dip = soft(seg(p, 0, 0.28));
    const up = ease(seg(p, 0.3, 0.48));
    const pull = ease(seg(p, 0.5, 0.66));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(110, 192, dip), 14, up) + 96 * back, arm: lerp(lerp(40, 14, dip), 128, up) - 88 * back,
      lift: 2.4 * up * (1 - back), lunge: 2.5 * up * (1 - back), tilt: 0.1 * dip * (1 - up) - 0.08 * up * (1 - back), trail: up > 0 && p < 0.6,
      rig: (r) => {
        r.squat = q(2.4 * dip * (1 - up));
        danceLegs(r, [dip * (1 - up), [3.6, 0, 8], [-3.4, 0, -8]], [up * (1 - back), [1.6, -2, 10], [-1.4, -1.4, -8]]);
        r.backArm = [q(lerp(lerp(0, 4, dip), 3.5, pull) * (1 - back)), q(lerp(lerp(0, 4, dip), -9, Math.max(up * 0.5, pull)) * (1 - back))];
        r.hairLift = up > 0.3 && back < 0.6 ? -1 : 0;
        r.cape = Math.round(3 * bump(p, 0.3, 0.8));
        if (up > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Bind (finisher, at ~0.5 and ~0.6): both daggers crossed in front of her chest, wrists together, a
  // breath; then she pulls her hands wide apart in one hard stroke, a thread snapping taut between
  // them across the monster, and holds it there before letting go.
  svbind(p) {
    const cross = soft(seg(p, 0, 0.36));
    const pull = ease(seg(p, 0.44, 0.58));
    const hold = bump(p, 0.58, 0.8);
    const back = soft(seg(p, 0.76, 1));
    const wide = pull * (1 - back);
    return {
      weapon: lerp(lerp(110, 40, cross), 96, pull) + 14 * back, arm: lerp(lerp(40, 62, cross), 118, pull) - 78 * back,
      lunge: 2 * cross * (1 - pull) + 4 * wide, tilt: 0.05 * cross * (1 - pull) - 0.06 * wide + 0.02 * hold, trail: pull > 0 && p < 0.7,
      rig: (r) => {
        danceLegs(r, [cross * (1 - pull), [2.2, 0, 4], [-2.6, 0, -6]], [wide, [4.4, 0, 6], [-4.2, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 6, cross), -7, pull) * (1 - back)), q(lerp(lerp(0, -4, cross), -4.5, pull) * (1 - back))];
        r.squat = q(1.4 * wide);
        if (cross > 0.5 && pull < 0.3) r.eyes = 'half';
        r.hairLift = pull > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.44, 0.9));
        if (pull > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Yank (finisher, the lash at ~0.34, the cut at ~0.66): the free hand lashes a thread out at the one
  // ahead, then she hauls it in hand over fist, leaning back, and meets them with a wide cut.
  svyank(p) {
    const lash = ease(seg(p, 0.14, 0.32));
    const haul = soft(seg(p, 0.36, 0.56));
    const cut = ease(seg(p, 0.56, 0.68));
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(lerp(110, 150, haul), 176, cut) - 66 * back, arm: lerp(lerp(40, 30, lash), 26, haul) * (1 - cut) + 72 * cut * (1 - back) + 40 * back * cut,
      lunge: 2 * lash * (1 - haul) - 3 * haul * (1 - cut) + 4 * cut * (1 - back), tilt: 0.08 * lash * (1 - haul) - 0.12 * haul * (1 - cut) + 0.12 * cut * (1 - back), trail: cut > 0 && p < 0.8,
      rig: (r) => {
        danceLegs(r, [lash * (1 - haul), [3.6, 0, 6], [-3.4, 0, -12]], [haul * (1 - cut), [2.4, 0, 2], [-4, 0, -6]], [cut * (1 - back), [4.4, 0, 6], [-3.6, -1, -16]]);
        r.backArm = [q(lerp(lerp(0, 10.5, lash), -3.5, haul) * (1 - cut) - 5 * cut * (1 - back)), q(lerp(lerp(0, -4, lash), 0.5, haul) * (1 - cut) - 3 * cut * (1 - back))];
        r.squat = q(1.6 * haul * (1 - cut));
        if (haul > 0.4 && cut < 0.2) r.mouth = 'grit';
        r.hairLift = (lash > 0.3 && haul < 0.3) || (cut > 0.2 && back < 0.5) ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.14, 0.4) + 3 * bump(p, 0.36, 0.6) - 3 * bump(p, 0.56, 0.9));
        if ((lash > 0.4 && haul < 0.2) || (cut > 0.3 && back < 0.5)) strikeFace(r);
      },
    };
  },

  // Rise (up + attack, cuts at ~0.32 and ~0.6): the free hand reaches up as if catching a thread
  // overhead, and she climbs it, cutting up through them twice.
  svrise(p) {
    const dip = soft(seg(p, 0, 0.16));
    const c1 = ease(seg(p, 0.16, 0.32));
    const c2 = ease(seg(p, 0.46, 0.6));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 186, dip), 12, c1) + 26 * c2 * (1 - back) + 98 * back, arm: lerp(lerp(40, 18, dip), 112, c1) - 18 * c2 * (1 - back) - 72 * back,
      lift: 3 * c1 * (1 - back) + 3 * c2 * (1 - back), lunge: 1.5 * c1 * (1 - back), tilt: 0.06 * dip * (1 - c1) - 0.08 * Math.max(c1, c2) * (1 - back), trail: c1 > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2 * dip * (1 - c1));
        danceLegs(r, [dip * (1 - c1), [3.2, 0, 6], [-3.2, 0, -10]], [c1 * (1 - back), [2.4, -5, 12], [-1.6, -2.6, -10]]);
        r.air = c1 > 0.5 && back < 0.5;
        // (The free hand swings up and out on its way overhead, never straight up past the shoulder.)
        const raise = Math.max(c1, c2);
        r.backArm = [q((dip + 1.5 * raise + 5 * Math.sin(Math.PI * raise)) * (1 - back) + 5 * Math.sin(Math.PI * back)), q(lerp(-1 * dip, -12, raise) * (1 - back))];
        r.hairLift = c1 > 0.3 && back < 0.6 ? -1 : 0;
        r.cape = Math.round(3 * bump(p, 0.2, 0.8));
        if ((c1 > 0.3 || c2 > 0.3) && back < 0.5) strikeFace(r);
      },
    };
  },

  // Air cut (in the air, at ~0.45 and ~0.63): she hangs from a thread in her raised free hand, knees
  // drawn up, swaying, and cuts across under it.
  svaircut(p) {
    const bs = bump(p, 0.52, 0.8);
    const cock = soft(seg(p, 0, 0.3));
    const cut = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.66, 1));
    const sway = Math.sin(p * Math.PI * 2) * (1 - back);
    return {
      weapon: lerp(lerp(110, -6, cock), 166, cut) - 56 * back, arm: lerp(lerp(40, 98, cock), 50, cut) - 10 * back,
      lift: 1.2 * sway, tilt: -0.06 * cock * (1 - cut) + 0.12 * cut * (1 - back) + 0.03 * sway, trail: cut > 0 && p < 0.66,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(1 + 7 * bs * (1 - back)), q(-11.5 * (1 - back) + 3 * bs)];
        r.hairLift = -1;
        r.cape = Math.round(2 * sway);
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Zip (her dash out of a run; cuts back at ~0.6): the free hand up and forward on a thread, she
  // zips along it low and leaning, feet skimming, turns at the end of it and cuts back.
  svzip(p) {
    const lean = soft(seg(p, 0, 0.14));
    const ride = seg(p, 0.14, 0.5);
    const cut = ease(seg(p, 0.5, 0.64));
    const skid = soft(seg(p, 0.64, 0.82));
    const back = soft(seg(p, 0.82, 1));
    const on = lean * (1 - cut);
    return {
      weapon: lerp(110, 150, on) * (1 - cut) + 168 * cut - 58 * back * cut, arm: lerp(40, 30, on) * (1 - cut) + 82 * cut - 42 * back * cut,
      lift: 2 * on * Math.sin(ride * Math.PI), lunge: 3 * on + 4 * cut * (1 - back), tilt: 0.2 * on + 0.1 * cut * (1 - skid) - 0.05 * skid * (1 - back), trail: cut > 0 && p < 0.74,
      rig: (r) => {
        r.squat = q(1.6 * on + 1.4 * skid * (1 - back));
        danceLegs(r, [on, [3.6, -1.4, 14], [-4.4, -1, -22]], [skid * (1 - back), [4.4, 0, 6], [-3.8, 0, -8]]);
        r.backArm = [q(lerp(0, 8, on) * (1 - cut) - 5 * cut * (1 - back)), q(lerp(0, -11, on) * (1 - cut) - 3 * cut * (1 - back))];
        r.hairLift = on > 0.4 ? 1 : cut > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(5 * on - 4 * bump(p, 0.5, 0.9));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Silk Swing (the hop at ~0.04, cuts back at ~0.74): she throws her free hand up to a thread high
  // overhead and swings on it, legs gathered, body arcing forward and through; she lets go, lands
  // light, turns and cuts back at everything she sailed over.
  svswing(p) {
    const reach = ease(seg(p, 0, 0.1));
    const swing = seg(p, 0.08, 0.56);
    const arc = Math.sin(swing * Math.PI);
    const land = soft(seg(p, 0.56, 0.66));
    const cut = ease(seg(p, 0.66, 0.78));
    const back = soft(seg(p, 0.84, 1));
    const hang = reach * (1 - land);
    return {
      weapon: lerp(110, 140, hang) * (1 - cut) + 172 * cut - 62 * back * cut, arm: lerp(40, 26, hang) * (1 - cut) + 80 * cut - 40 * back * cut,
      tilt: (0.25 - 0.5 * swing) * hang + 0.1 * cut * (1 - back), lunge: 3 * cut * (1 - back), trail: cut > 0 && p < 0.86,
      rig: (r) => {
        if (hang > 0.3) {
          tuck(r);
          r.frontLeg = [q(lerp(2.6, 3.6, arc)), q(lerp(-5, -3, arc)), Math.round(10 + 20 * arc)];
        } else danceLegs(r, [land * (1 - cut), [3, 0, 6], [-3, 0, -6]], [cut * (1 - back), [4.4, 0, 6], [-3.8, -1, -16]]);
        r.squat = q(2 * land * (1 - cut));
        r.backArm = [q(lerp(0, 2.5, hang) * (1 - cut) + 5.5 * Math.sin(Math.PI * hang) - 5 * cut * (1 - back)), q(lerp(0, -12, hang) * (1 - cut) - 3 * cut * (1 - back))];
        r.hairLift = hang > 0.4 ? (swing < 0.5 ? 1 : -1) : cut > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(5 * hang * (swing - 0.5) - 3 * bump(p, 0.66, 0.95));
        if (hang > 0.5) r.mouth = 'o';
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Binding Thread (thrown at ~0.44): her free hand drawn back to her shoulder, fingers gathered, then
  // swept out in a wide fan, fingers spread, the threads flying off each one; the dagger held back.
  svthreadcast(p) {
    const gather = soft(seg(p, 0, 0.3));
    const fan = ease(seg(p, 0.34, 0.48));
    const back = soft(seg(p, 0.66, 1));
    const out = fan * (1 - back);
    return {
      weapon: lerp(110, 150, gather) * (1 - back) + 110 * back, arm: lerp(40, 22, gather) * (1 - back) + 40 * back,
      lunge: -1.5 * gather * (1 - fan) + 4 * out, tilt: -0.08 * gather * (1 - fan) + 0.1 * out,
      rig: (r) => {
        danceLegs(r, [gather * (1 - fan), [1.6, 0, 2], [-2.8, 0, -6]], [out, [4, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -3, gather), 10, fan) * (1 - back)), q(lerp(lerp(0, -6, gather), -2.5 + 3 * bump(p, 0.4, 0.6), fan) * (1 - back))];
        r.tx = q(1.4 * out);
        if (out > 0.3) r.mouth = 'cat';
        r.hairLift = out > 0.3 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.34, 0.8));
      },
    };
  },

  // Reel In (the haul lands at ~0.42): both hands thrust forward to catch the threads, then she hauls
  // them in hard, leaning right back and sinking her weight, fists drawn in to her chest, and braces
  // as they come flying in; then she shakes off and stands.
  svreel(p) {
    const catchK = ease(seg(p, 0, 0.18));
    const haul = ease(seg(p, 0.22, 0.42));
    const brace = bump(p, 0.42, 0.7);
    const back = soft(seg(p, 0.72, 1));
    const held = haul * (1 - back);
    return {
      weapon: lerp(lerp(110, 92, catchK), 150, haul) + (110 - 150) * back, arm: lerp(lerp(40, 92, catchK), 30, haul) + (40 - 30) * back,
      lunge: 3 * catchK * (1 - haul) - 4 * held, tilt: 0.1 * catchK * (1 - haul) - 0.16 * held + 0.03 * brace,
      rig: (r) => {
        danceLegs(r, [catchK * (1 - haul), [4, 0, 6], [-3.4, 0, -12]], [held, [3.6, 0, 10], [-4.6, 0, -4]]);
        r.squat = q(2.6 * held);
        r.backArm = [q(lerp(lerp(0, 9, catchK), 2, haul) * (1 - back)), q(lerp(lerp(0, -3, catchK), -1.5, haul) * (1 - back))];
        if (held > 0.4) r.mouth = 'grit';
        r.hairLift = held > 0.3 ? 1 : 0;
        r.cape = Math.round(4 * held);
      },
    };
  },

  // Spindle (cuts at ~0.32 and ~0.66): up onto her toes, arms drawn in close and daggers pointed down
  // like a spindle, and two fast turns, the silk whirling off her; on the second the arms fly out
  // level; she settles.
  svspindle(p) {
    const u = soft(seg(p, 0.14, 0.82));
    const down = soft(seg(p, 0.82, 1));
    const rise = soft(seg(p, 0, 0.14)) * (1 - down);
    const turn = Math.cos(u * Math.PI * 4);
    const out = soft(seg(p, 0.5, 0.66)) * (1 - down);
    return {
      weapon: lerp(lerp(110, 170, rise), 92, out) + 720 * u, arm: lerp(lerp(40, 20, rise), 86, out), lift: 3 * rise * (1 - down) + 1.5 * Math.sin(u * Math.PI),
      orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), trail: u > 0.05 && u < 0.95,
      rig: (r) => {
        danceLegs(r, [rise * (1 - down), [0.8, -2.4, 14], [-0.8, -1.8, -10]], [down * (1 - seg(p, 0.92, 1)), [3, 0, 6], [-3.2, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, 2.5, rise), -5.5, out) * (1 - down)), q(lerp(lerp(0, 1.5, rise), -3, out) * (1 - down))];
        r.squat = q(1.2 * down * (1 - seg(p, 0.9, 1)));
        r.hairLift = u > 0.05 && u < 0.95 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.14, 0.9));
        if (rise > 0.5 && out < 0.3) r.eyes = 'half';
        if (out > 0.4 && down < 0.5) strikeFace(r);
      },
    };
  },

  // Moonspun Cocoon (the moon at ~0.12, the threads fly at ~0.42, pulled tight at ~0.78): she lifts
  // both hands high as the pearl moon rises, fingers spread, and flings them forward and wide: the
  // threads shoot out; she holds them, then hauls both fists in to her chest in one hard pull, leaning
  // back, and the cocoons burst; she lets the threads go and settles.
  svmoonspun(p) {
    const up = soft(seg(p, 0.02, 0.3));
    const fling = ease(seg(p, 0.34, 0.44));
    const hold = Math.sin(seg(p, 0.44, 0.68) * Math.PI * 2) * bump(p, 0.44, 0.68);
    const pull = ease(seg(p, 0.68, 0.78));
    const down = soft(seg(p, 0.86, 1));
    const flung = fling * (1 - pull);
    const pulled = pull * (1 - down);
    return {
      weapon: lerp(lerp(110, 20, up), 80, fling) * (1 - pull) + 150 * pull * (1 - down) + 110 * down * pull, arm: lerp(lerp(40, 162, up), 100, fling) * (1 - pull) + 28 * pull * (1 - down) + 40 * down * pull,
      lift: 3 * up * (1 - fling) + 2 * flung + 1 * hold, lunge: 3 * flung - 3 * pulled, tilt: -0.1 * up * (1 - fling) + 0.08 * flung - 0.16 * pulled + 0.02 * hold,
      rig: (r) => {
        danceLegs(r, [up * (1 - fling), [1, -2, 12], [-1.2, -1.4, -6]], [flung, [4, 0, 6], [-3.6, 0, -14]], [pulled, [3.6, 0, 10], [-4.6, 0, -4]]);
        r.squat = q(2.4 * pulled + 1.2 * bump(p, 0.9, 1));
        r.backArm = [q(lerp(lerp(0, -1, up), 9.5, fling) * (1 - pull) + 2 * pulled), q(lerp(lerp(0, -12.5, up), -3, fling) * (1 - pull) - 1.5 * pulled)];
        if (up > 0.5 && fling < 0.3) r.eyes = 'half';
        if (pulled > 0.4) r.mouth = 'grit';
        r.hairLift = up > 0.3 && fling < 0.5 ? 1 : flung > 0.3 || pulled > 0.3 ? -1 : 0;
        r.cape = Math.round(3 * up * (1 - fling) - 4 * flung + 4 * pulled);
        if (flung > 0.4) strikeFace(r);
      },
    };
  },

  // ----- The Silkweaver's takes on the Moon Moth's skills -----

  // Silk Step (cuts back at ~0.62): she pulls a thread tight between her hands as she leans in, and
  // between ~0.12 and ~0.5 she is a cloud of pearl moths; she re-forms with the thread still in her
  // free hand held high, and sweeps the dagger back through what she passed.
  svstep(p) {
    const lean = soft(seg(p, 0, 0.12));
    const cut = ease(seg(p, 0.5, 0.64));
    const skid = soft(seg(p, 0.64, 0.82));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(110, 60, lean), 40, soft(seg(p, 0.12, 0.5))) * (1 - cut) + 170 * cut - 60 * back * cut, arm: lerp(lerp(40, 56, lean), 70, soft(seg(p, 0.12, 0.5))) * (1 - cut) + 78 * cut - 38 * back * cut,
      lunge: 3 * lean * (1 - cut) + 4 * cut * (1 - back), tilt: 0.16 * lean * (1 - cut) + 0.1 * cut * (1 - skid) - 0.05 * skid * (1 - back), trail: cut > 0 && p < 0.74,
      rig: (r) => {
        r.squat = q(1.6 * lean * (1 - cut) + 1.6 * skid * (1 - back));
        danceLegs(r, [lean * (1 - cut), [4, 0, 8], [-4.4, 0, -18]], [skid * (1 - back), [4.6, 0, 6], [-3.8, 0, -8]]);
        r.backArm = [q(lerp(lerp(0, 5, lean), 1, cut) * (1 - back) + 4 * Math.sin(Math.PI * cut) * (1 - back) + 5.5 * Math.sin(Math.PI * back)), q(lerp(lerp(0, -3, lean), -11, cut) * (1 - back))];
        r.hairLift = cut > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.5, 0.9));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Silk Flurry (cuts at ~0.14 to ~0.58, then a big one at ~0.76): the daggers taking turns in a
  // blur like a shuttle crossing a loom, side to side, and the free hand drawing the last thread
  // across before the wide final cut.
  svflurry(p) {
    const into = soft(seg(p, 0, 0.08));
    const blur = seg(p, 0.08, 0.6);
    const beat = Math.sin(blur * Math.PI * 5 - Math.PI / 2);
    const fl = Math.min(1, blur * 8, (1 - blur) * 8);
    const wind = soft(seg(p, 0.6, 0.7));
    const fin = ease(seg(p, 0.7, 0.78));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: (lerp(110, 92 + 70 * beat, into) * (1 - wind) + 30 * wind) * (1 - fin) + 172 * fin - 62 * back * fin,
      arm: (lerp(40, 76 - 16 * beat, into) * (1 - wind) + 104 * wind) * (1 - fin) + 58 * fin - 18 * back * fin,
      lunge: 2 * into * (1 - fin) + 1.2 * beat * fl + 4.5 * fin * (1 - back), tilt: 0.04 * beat * fl - 0.06 * wind * (1 - fin) + 0.14 * fin * (1 - back), trail: p > 0.1 && p < 0.86,
      rig: (r) => {
        danceLegs(r, [into * (1 - wind), [3, 0, 4], [-3.2, 0, -10]], [fin * (1 - back), [4.4, 0, 8], [-4, -1, -16]]);
        r.backArm = [q((3 + 4 * beat) * fl * (1 - wind) + 8 * wind * (1 - fin) - 4 * fin * (1 - back)), q((-3 - 1.5 * beat) * fl * (1 - wind) - 2 * wind * (1 - fin) - 4 * fin * (1 - back))];
        r.tx = q(1 * into * (1 - back) + 0.8 * beat * fl);
        r.hairLift = fin > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * fl * Math.abs(beat) - 4 * bump(p, 0.7, 0.95));
        if (fl > 0.5 || (fin > 0.2 && back < 0.5)) strikeFace(r);
      },
    };
  },

  // Silkmoth Swarm (released at ~0.48): a thread looped between her hands at her chest like a cat's
  // cradle, a little tug to draw it tight, then she pulls it open wide and the pearl moths pour
  // through it.
  svswarmcast(p) {
    const cradle = soft(seg(p, 0, 0.3));
    const tug = bump(p, 0.3, 0.4);
    const open = ease(seg(p, 0.4, 0.5));
    const back = soft(seg(p, 0.7, 1));
    const wide = open * (1 - back);
    return {
      weapon: lerp(lerp(110, 50, cradle), 70, open) + 40 * back, arm: lerp(lerp(40, 58, cradle), 112, open) - 72 * back,
      lunge: 1 * cradle * (1 - open) + 4 * wide, tilt: -0.04 * cradle * (1 - open) - 0.03 * tug + 0.1 * wide,
      rig: (r) => {
        danceLegs(r, [cradle * (1 - open), [1.6, 0, 2], [-2.4, 0, -4]], [wide, [4.2, 0, 6], [-3.6, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, 5.5, cradle), -6, open) * (1 - back) - 1 * tug), q(lerp(lerp(0, -4.5, cradle), -5, open) * (1 - back))];
        if (cradle > 0.5 && open < 0.3) r.eyes = 'half';
        if (wide > 0.4) r.mouth = 'cat';
        r.hairLift = wide > 0.3 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.4, 0.85));
      },
    };
  },

  // Pearl Moon (the moon at ~0.2, the pour at ~0.62): she springs up and floats with her free hand
  // circling over her head, spinning a thread round and round as the pearl moon rises behind her;
  // then she draws both hands down and forward in one long sweep and the moths pour; she floats down.
  svpearlmoon(p) {
    const up = ease(seg(p, 0.04, 0.24));
    const circle = seg(p, 0.24, 0.56) * Math.PI * 4;
    const spin = bump(p, 0.22, 0.58);
    const sweep = ease(seg(p, 0.54, 0.66));
    const down = soft(seg(p, 0.82, 0.94));
    const swept = sweep * (1 - down);
    return {
      weapon: lerp(lerp(110, 70, up), 96, sweep) + (110 - 96) * down, arm: lerp(lerp(40, 60, up), 88, sweep) + (40 - 88) * down,
      lift: 18 * up * (1 - down) + 1.5 * Math.sin(circle) * spin + 2 * swept, tilt: -0.08 * spin + 0.12 * swept,
      rig: (r) => {
        danceLegs(r, [up * (1 - down), [1, -2.6, 14], [-1.2, -1.4, -6]]);
        r.air = up > 0.5 && down < 0.5;
        r.squat = q(1.6 * bump(p, 0.9, 1));
        r.backArm = [q((Math.cos(circle) * 3 * spin + lerp(0, 1, up)) * (1 - sweep) + 9 * swept), q((-11.5 + Math.sin(circle) * 1.5) * spin * (1 - sweep) - 2 * swept)];
        if (spin > 0.5 && sweep < 0.2) r.eyes = 'half';
        r.hairLift = swept > 0.3 ? -1 : up > 0.2 && down < 0.8 ? 1 : 0;
        r.cape = Math.round(3 * up * (1 - down) - 5 * swept);
        if (swept > 0.3 && down < 0.5) strikeFace(r);
      },
    };
  },

  // Silk Veil (the veil settles at ~0.5): her hands weave in front of her, the free hand passing over
  // and under the dagger hand like a shuttle, then open out to her sides and the veil falls round her.
  svveil(p) {
    const weave = seg(p, 0, 0.44);
    const w = Math.sin(weave * Math.PI * 3) * bump(p, 0, 0.46);
    const open = ease(seg(p, 0.44, 0.58));
    const back = soft(seg(p, 0.76, 1));
    const held = open * (1 - back);
    return {
      weapon: lerp(110, 60 + 14 * w, bump(p, 0, 0.5) > 0 ? Math.min(1, weave * 4) * (1 - open) : 0) * (1 - open) + 132 * open * (1 - back) + 110 * back * open, arm: lerp(40, 58 + 8 * w, Math.min(1, weave * 4)) * (1 - open) + 62 * held + 40 * back * open,
      lift: 1.6 * held, tilt: 0.02 * w - 0.06 * held,
      rig: (r) => {
        danceLegs(r, [Math.min(1, weave * 4) * (1 - open), [1.6, 0, 2], [-2, 0, -4]], [held, [1.2, -1, 8], [-1.4, -0.6, -6]]);
        r.backArm = [q((4 - 3 * w) * Math.min(1, weave * 4) * (1 - open) - 6 * held), q((-3.5 + 2 * w) * Math.min(1, weave * 4) * (1 - open) - 2 * held)];
        if (held > 0.4) { r.eyes = 'half'; r.mouth = 'cat'; }
        r.cape = Math.round(2 * held);
        r.hairLift = held > 0.3 ? 1 : 0;
      },
    };
  },

  // Pearl Dust (blown at ~0.5): both hands cupped together in front of her mouth, a breath in, then
  // she blows and opens her hands out ahead, the dagger's hand too.
  svdust(p) {
    const cup = soft(seg(p, 0, 0.32));
    const blow = ease(seg(p, 0.38, 0.52));
    const back = soft(seg(p, 0.7, 1));
    const out = blow * (1 - back);
    return {
      weapon: lerp(lerp(110, 30, cup), 86, blow) + 24 * back, arm: lerp(lerp(40, 70, cup), 92, blow) - 52 * back,
      lunge: -1 * cup * (1 - blow) + 4 * out, tilt: -0.06 * cup * (1 - blow) + 0.12 * out,
      rig: (r) => {
        danceLegs(r, [cup * (1 - blow), [1.4, 0, 2], [-2.4, 0, -6]], [out, [4, 0, 6], [-3.4, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, 6, cup), 9.5, blow) * (1 - back)), q(lerp(lerp(0, -7, cup), -4, blow) * (1 - back))];
        if (cup > 0.5 && blow < 0.3) r.eyes = 'half';
        if (blow > 0.2 && back < 0.4) r.mouth = 'o';
        r.hairLift = out > 0.3 ? -1 : 0;
        r.cape = Math.round(-2 * bump(p, 0.38, 0.8));
      },
    };
  },

  // Silk Lantern (hung at ~0.55): she lifts the little lantern up and out on a thread from her free
  // hand, lets it float off ahead, and gives the thread a last little tug as it settles in the air.
  svlure(p) {
    const lift = soft(seg(p, 0, 0.3));
    const out = ease(seg(p, 0.3, 0.52));
    const tug = bump(p, 0.58, 0.74);
    const back = soft(seg(p, 0.76, 1));
    return {
      weapon: 110 + 18 * lift * (1 - back), arm: 40 - 10 * lift * (1 - back),
      lunge: 2.5 * out * (1 - back) - 0.8 * tug, lift: 1.4 * out * (1 - back), tilt: -0.04 * lift * (1 - out) + 0.06 * out * (1 - back),
      rig: (r) => {
        danceLegs(r, [lift * (1 - out), [1.6, 0, 2], [-2.4, 0, -6]], [out * (1 - back), [3.6, -0.6, 8], [-3, -1, -14]]);
        r.backArm = [q(lerp(lerp(0, 2, lift) + 5.5 * Math.sin(Math.PI * lift), 9, out) * (1 - back) - 1.5 * tug + 4 * Math.sin(Math.PI * back)), q(lerp(lerp(0, -11, lift), -9.5, out) * (1 - back) + 1.5 * tug)];
        if (tug > 0.3) r.mouth = 'cat';
        r.hairLift = out > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * bump(p, 0.3, 0.8));
      },
    };
  },

  // Silk Feint (the moths fly at ~0.45): a puppeteer's twitch: a fake lunge, then she snaps her free
  // hand up and back as if jerking strings, and they turn; she leans back with a grin.
  svfeint(p) {
    const fake = ease(seg(p, 0, 0.22));
    const jerk = ease(seg(p, 0.3, 0.44));
    const back = soft(seg(p, 0.7, 1));
    const held = jerk * (1 - back);
    return {
      weapon: lerp(lerp(110, 86, fake), 128, jerk) + (110 - 128) * back, arm: lerp(lerp(40, 88, fake), 34, jerk) + (40 - 34) * back,
      lunge: 5 * fake * (1 - jerk) - 2 * held, tilt: 0.12 * fake * (1 - jerk) - 0.08 * held,
      rig: (r) => {
        danceLegs(r, [fake * (1 - jerk), [4, 0, 6], [-3.4, 0, -14]], [held, [2.4, 0, 4], [-3.6, 0, -8]]);
        r.backArm = [q(lerp(lerp(0, 5, fake), 1, jerk) * (1 - back) + 4 * Math.sin(Math.PI * jerk) * (1 - back) + 5.5 * Math.sin(Math.PI * back)), q(lerp(lerp(0, -2, fake), -12, jerk) * (1 - back))];
        if (fake > 0.4 && jerk < 0.3) strikeFace(r);
        if (held > 0.5) { r.mouth = 'grin'; r.eyes = 'half'; }
        r.hairLift = jerk > 0.2 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(2 * held);
      },
    };
  },

  // Raking slice (second, at ~0.3 and ~0.62): the front dagger rakes down across them from over her
  // shoulder, then the off hand's rakes back the other way as the front one comes up.
  ecslice(p) {
    const c1 = ease(seg(p, 0.08, 0.32));
    const c2 = ease(seg(p, 0.44, 0.64));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(110, 168, c1), 60, c2) + 50 * back, arm: lerp(lerp(40, 62, c1), 96, c2) - 56 * back,
      lunge: 3 * c1 * (1 - c2) + 5 * c2 * (1 - back), tilt: 0.12 * c1 * (1 - c2) + 0.08 * c2 * (1 - back), trail: p > 0.08 && p < 0.7,
      rig: (r) => {
        danceLegs(r, [c1 * (1 - c2), [3.6, 0, 6], [-3, 0, -10]], [c2 * (1 - back), [4.2, 0, 4], [-3.6, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, -3, c1), 6, c2) * (1 - back)), q(lerp(lerp(0, -3, c1), 0, c2) * (1 - back))];
        r.tx = q((1 * c1 + 1.2 * c2) * (1 - back));
        r.cape = Math.round(-3 * bump(p, 0.1, 0.8));
        if ((c1 > 0.3 || c2 > 0.3) && back < 0.5) strikeFace(r);
      },
    };
  },

  // Rising rake (second, at ~0.46): she sinks with both daggers hanging low behind her, then rakes
  // both up through them together, rising onto her toes, and drops back to guard.
  ecrake(p) {
    const sink = soft(seg(p, 0, 0.3));
    const rake = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(110, 196, sink), 6, rake) + 104 * back, arm: lerp(lerp(40, 12, sink), 116, rake) - 76 * back,
      lift: 3 * bump(p, 0.38, 0.76), lunge: 1.5 * sink * (1 - rake) + 4 * rake * (1 - back), tilt: 0.12 * sink * (1 - rake) - 0.08 * rake * (1 - back), trail: rake > 0 && p < 0.66,
      rig: (r) => {
        r.squat = q(2.6 * sink * (1 - rake));
        danceLegs(r, [sink * (1 - rake), [3.6, 0, 6], [-3.8, 0, -12]], [rake * (1 - back), [2, -1.6, 10], [-1.8, -2, -16]]);
        r.backArm = [q(lerp(lerp(0, -1, sink), -3, rake) * (1 - back)), q(lerp(lerp(0, 2, sink), -6, rake) * (1 - back))];
        r.hairLift = rake > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.8));
        if (rake > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Pierce (finisher, at ~0.56): both daggers drawn back low by her hip as she leans away, then she
  // lunges and drives both into one point together, holds them there a beat twisting as the gold
  // eye opens, then pulls them out and steps back to guard.
  ecpierce(p) {
    const draw = soft(seg(p, 0, 0.36));
    const drive = ease(seg(p, 0.4, 0.56));
    const twist = Math.sin(seg(p, 0.56, 0.76) * Math.PI * 3) * bump(p, 0.56, 0.76);
    const out = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(110, 150, draw), 92, drive) + 4 * twist + 18 * out, arm: lerp(lerp(40, 14, draw), 90, drive) - 50 * out,
      lunge: -3 * draw * (1 - drive) + 9 * drive * (1 - out), tilt: -0.1 * draw * (1 - drive) + 0.2 * drive * (1 - out),
      rig: (r) => {
        r.squat = q(1.6 * draw * (1 - drive) + 1.2 * drive * (1 - out));
        danceLegs(r, [draw * (1 - drive), [1.8, 0, 4], [-3.4, 0, -6]], [drive * (1 - out), [5, 0, 4], [-4.4, 0, -18]]);
        r.backArm = [q(lerp(lerp(0, -3, draw), 7.5, drive) * (1 - out)), q(lerp(lerp(0, 1.5, draw), -1, drive) * (1 - out))];
        r.tx = q(lerp(-1 * draw, 2, drive) * (1 - out));
        if (draw > 0.5 && drive < 0.2) r.eyes = 'half';
        r.cape = Math.round(2 * draw * (1 - drive) - 5 * drive * (1 - out));
        if (drive > 0.3 && out < 0.5) strikeFace(r);
      },
    };
  },

  // Corona turn (finisher, at ~0.5): crouched low with the daggers crossed at her knees, she turns
  // once hard with both arms flung out low and wide, and stops in a crouch, arms crossed again.
  ecturn(p) {
    const sink = soft(seg(p, 0, 0.2));
    const u = soft(seg(p, 0.2, 0.7));
    const stop = soft(seg(p, 0.7, 0.86));
    const back = soft(seg(p, 0.86, 1));
    const turn = Math.cos(u * Math.PI * 2);
    const open = Math.sin(Math.PI * u);
    return {
      weapon: lerp(lerp(lerp(110, 140, sink), 100, open), 110, back) + 360 * u + 10 * stop * (1 - back), arm: lerp(lerp(lerp(40, 22, sink), 72, open), 40, back),
      lunge: 3 * u * (1 - back), orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: 0.05 * sink * (1 - u), trail: u > 0.05 && u < 0.95,
      rig: (r) => {
        r.squat = q(2 * sink * (1 - open * 0.5) * (1 - back));
        danceLegs(r, [sink * (1 - back), [3.4, 0, 6], [-3.6, 0, -10]], [open, [3, 0, 8], [-3.2, 0, -12]]);
        r.backArm = [q((2 * sink - 7 * open) * (1 - back)), q((1 * sink - 2 * open) * (1 - back))];
        r.hairLift = u > 0.1 && u < 0.9 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.2, 0.85));
        if (u > 0.2 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Rising cut (up + attack, at ~0.32 and ~0.6): the front dagger rips up through them, then she
  // turns up after it and the off hand's cuts higher still as she leaves the floor.
  ecrise(p) {
    const dip = soft(seg(p, 0, 0.16));
    const c1 = ease(seg(p, 0.16, 0.32));
    const c2 = ease(seg(p, 0.44, 0.6));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 186, dip), 14, c1) + 20 * c2 * (1 - back) + 96 * back, arm: lerp(lerp(40, 18, dip), 112, c1) - 14 * c2 * (1 - back) - 72 * back,
      lift: 3 * c1 * (1 - back) + 3 * c2 * (1 - back), lunge: 2 * c1 * (1 - back), tilt: 0.08 * dip * (1 - c1) - 0.12 * Math.max(c1, c2) * (1 - back), trail: c1 > 0 && p < 0.68,
      rig: (r) => {
        r.squat = q(2.2 * dip * (1 - c1));
        danceLegs(r, [dip * (1 - c1), [3.4, 0, 6], [-3.4, 0, -10]], [c1 * (1 - back), [2.6, -5, 10], [-1.6, -2.6, -10]]);
        r.air = c1 > 0.5 && back < 0.5;
        r.backArm = [q(lerp(lerp(0, 1.5, dip), 4, c2) * (1 - back)), q(lerp(-1 * dip, -10, c2) * (1 - back))];
        r.hairLift = c1 > 0.3 && back < 0.6 ? -1 : 0;
        r.cape = Math.round(3 * bump(p, 0.2, 0.8));
        if ((c1 > 0.3 || c2 > 0.3) && back < 0.5) strikeFace(r);
      },
    };
  },

  // Air cut (in the air, at ~0.45): both daggers raised behind her, knees tucked, then both brought
  // down together in a diagonal cut across the front of her.
  ecaircut(p) {
    const up = soft(seg(p, 0, 0.3));
    const cut = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(110, -30, up), 170, cut) - 60 * back, arm: lerp(lerp(40, 118, up), 46, cut) - 6 * back,
      tilt: -0.1 * up * (1 - cut) + 0.16 * cut * (1 - back), trail: cut > 0 && p < 0.66,
      rig: (r) => {
        tuck(r);
        r.backArm = [q(lerp(lerp(0, -3, up), 5, cut) * (1 - back)), q(lerp(lerp(0, -8, up), 0, cut) * (1 - back))];
        r.hairLift = -1;
        r.cape = Math.round(2 * up * (1 - cut) - 3 * cut * (1 - back));
        if (cut > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Slip (her dash out of a run; hidden ~0.12-0.46, stabs at ~0.6): she ducks low into a disc of
  // shadow, slides past them unseen and comes out of it turned round, low, stabbing back.
  ecslip(p) {
    const duck = soft(seg(p, 0, 0.12));
    const stab = ease(seg(p, 0.46, 0.6));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(110, 160, duck), 96, stab) + 14 * back, arm: lerp(lerp(40, 16, duck), 84, stab) - 44 * back,
      lunge: 2 * duck * (1 - stab) + 5 * stab * (1 - back), tilt: 0.2 * duck * (1 - stab) + 0.14 * stab * (1 - back),
      rig: (r) => {
        r.squat = q(2.6 * duck * (1 - stab) + 1.6 * stab * (1 - back));
        danceLegs(r, [duck * (1 - stab), [4.2, 0, 8], [-4.6, 0, -18]], [stab * (1 - back), [4.6, 0, 4], [-4, 0, -14]]);
        r.backArm = [q(lerp(lerp(0, -2, duck), -5, stab) * (1 - back)), q(lerp(0, -2, stab) * (1 - back))];
        r.cape = Math.round(-4 * bump(p, 0.46, 0.9));
        if (stab > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Shadow Step (hidden ~0.14-0.42, stabs at ~0.44 from behind): she draws both daggers to her
  // chest and drops back half a step into the shadow, and comes out of it already driving the front
  // dagger in, then pulls it out and straightens.
  ecstep(p) {
    const gather = soft(seg(p, 0, 0.14));
    const stab = ease(seg(p, 0.42, 0.5));
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(110, 60, gather), 96, stab) + 14 * back, arm: lerp(lerp(40, 46, gather), 86, stab) - 46 * back,
      lunge: -2 * gather * (1 - stab) + 6 * stab * (1 - back), tilt: -0.06 * gather * (1 - stab) + 0.16 * stab * (1 - back),
      rig: (r) => {
        r.squat = q(1.2 * gather * (1 - stab) + 1 * stab * (1 - back));
        danceLegs(r, [gather * (1 - stab), [1.4, 0, 2], [-2.4, 0, -6]], [stab * (1 - back), [4.8, 0, 4], [-4, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, 4, gather), -5, stab) * (1 - back)), q(lerp(lerp(0, -3, gather), -2, stab) * (1 - back))];
        if (gather > 0.5 && stab < 0.2) r.eyes = 'half';
        r.cape = Math.round(-4 * bump(p, 0.42, 0.85));
        if (stab > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Eye of the Night (the eyes fly at ~0.42): she lifts her free hand to her eye as if looking
  // through her fingers, then flicks it open toward them, the dagger held low at her side.
  eceyecast(p) {
    const look = soft(seg(p, 0, 0.3));
    const flick = ease(seg(p, 0.34, 0.46));
    const back = soft(seg(p, 0.64, 1));
    return {
      weapon: lerp(110, 150, look) * (1 - back) + 110 * back - 0 * flick, arm: lerp(40, 22, look) * (1 - back) + 40 * back,
      lunge: -1 * look * (1 - flick) + 4 * flick * (1 - back), tilt: -0.06 * look * (1 - flick) + 0.1 * flick * (1 - back),
      rig: (r) => {
        danceLegs(r, [look * (1 - flick), [1.6, 0, 2], [-2.6, 0, -6]], [flick * (1 - back), [3.8, 0, 4], [-3.4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 4.5, look), 8, flick) * (1 - back)), q(lerp(lerp(0, -6.5, look), -4, flick) * (1 - back))];
        if (look > 0.5 && flick < 0.3) r.eyes = 'half';
        if (flick > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Umbral Edge (stabs at ~0.32 and ~0.7): the front dagger driven in and held, then a long gather
  // and the off hand's driven in beside it with her whole weight and a twist; she holds, then pulls
  // both out together and steps back.
  ecedge(p) {
    const s1 = ease(seg(p, 0.18, 0.32));
    const gather = soft(seg(p, 0.36, 0.58));
    const s2 = ease(seg(p, 0.6, 0.7));
    const twist = Math.sin(seg(p, 0.7, 0.84) * Math.PI * 2) * bump(p, 0.7, 0.84);
    const out = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(110, 94, s1) + 3 * twist + 16 * out, arm: lerp(40, 84, s1) - 6 * gather * (1 - s2) - 44 * out,
      lunge: 5 * s1 * (1 - out) - 1.5 * gather * (1 - s2) + 5 * s2 * (1 - out), tilt: 0.12 * s1 * (1 - out) - 0.06 * gather * (1 - s2) + 0.12 * s2 * (1 - out),
      rig: (r) => {
        r.squat = q(1 * s1 * (1 - out) + 1 * s2 * (1 - out));
        danceLegs(r, [s1 * (1 - out), [4, 0, 4], [-3.6, 0, -12]], [s2 * (1 - out), [5, 0, 4], [-4.4, 0, -18]]);
        r.backArm = [q((lerp(-2 * s1, -4, gather) * (1 - s2) + 8 * s2) * (1 - out)), q((lerp(0, -3, gather) * (1 - s2) - 1 * s2) * (1 - out))];
        r.tx = q((1.4 * s1 + 0.8 * s2) * (1 - out));
        if (gather > 0.4 && s2 < 0.2) r.mouth = 'grit';
        r.cape = Math.round(-3 * bump(p, 0.6, 0.9));
        if ((s1 > 0.3 && gather < 0.3) || (s2 > 0.3 && out < 0.5)) strikeFace(r);
      },
    };
  },

  // Corona (flares at ~0.5): a deep crouch with both daggers crossed low, then she springs up into
  // one turn with both arms flung wide and high as the ring of fire flares, and lands crouched.
  eccorona(p) {
    const sink = soft(seg(p, 0, 0.3));
    const u = soft(seg(p, 0.32, 0.66));
    const land = soft(seg(p, 0.66, 0.82));
    const back = soft(seg(p, 0.82, 1));
    const turn = Math.cos(u * Math.PI * 2);
    const open = Math.sin(Math.PI * u);
    return {
      weapon: lerp(lerp(lerp(110, 150, sink), 70, open), 110, back) + 360 * u, arm: lerp(lerp(lerp(40, 20, sink), 118, open), 40, back),
      lift: 6 * open, lunge: 0, orbit: u > 0 && u < 1, turn: Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn)), tilt: -0.06 * open, trail: u > 0.05 && u < 0.95,
      rig: (r) => {
        r.squat = q(2.8 * sink * (1 - u) + 1.6 * land * (1 - back));
        danceLegs(r, [sink * (1 - u), [3.6, 0, 6], [-3.6, 0, -8]], [open, [1.2, -2.4, 12], [-1, -2.2, -12]], [land * (1 - back), [3.4, 0, 6], [-3.6, 0, -10]]);
        r.backArm = [q((2 * sink * (1 - u)) - 7 * open), q((1 * sink * (1 - u)) - 9 * open)];
        r.hairLift = open > 0.3 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.32, 0.8));
        if (open > 0.3) strikeFace(r);
      },
    };
  },

  // Total Eclipse (hidden ~0.26-0.66; the marks go off at ~0.76): she crouches and draws both
  // daggers back as the sky darkens, is gone through the strikes, and comes back in the middle of
  // them in a low lunge with the daggers crossed before her; then throws them open in an X as the
  // diamond ring flashes, and holds it before standing.
  ectotal(p) {
    const draw = soft(seg(p, 0, 0.24));
    const cross = soft(seg(p, 0.6, 0.7));
    const open = ease(seg(p, 0.72, 0.8));
    const back = soft(seg(p, 0.88, 1));
    return {
      weapon: lerp(lerp(lerp(110, 150, draw), 40, cross), 176, open) - 66 * back, arm: lerp(lerp(lerp(40, 14, draw), 60, cross), 104, open) - 64 * back,
      lunge: -2 * draw * (1 - cross) + 6 * cross * (1 - back), tilt: -0.08 * draw * (1 - cross) + 0.1 * cross * (1 - open) - 0.08 * open * (1 - back),
      trail: open > 0 && p < 0.86,
      rig: (r) => {
        r.squat = q(2 * draw * (1 - cross) + 2.2 * cross * (1 - open) + 1 * open * (1 - back));
        danceLegs(r, [draw * (1 - cross), [2.4, 0, 6], [-3.6, 0, -8]], [cross * (1 - back), [4.8, 0, 6], [-4.6, 0, -16]]);
        r.backArm = [q((lerp(lerp(0, -3, draw), 5, cross) * (1 - open) - 7 * open) * (1 - back)), q((lerp(lerp(0, 1, draw), -3, cross) * (1 - open) - 6 * open) * (1 - back))];
        if (draw > 0.5 && cross < 0.3) r.eyes = 'half';
        r.hairLift = open > 0.2 && back < 0.6 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.7, 0.98));
        if (open > 0.2 && back < 0.5) strikeFace(r);
      },
    };
  },

  // Umbra Step (her Moth Step; dark moths ~0.12-0.5, cuts back at ~0.62): she pitches forward low,
  // nearly to the floor, and is moths; she comes out of them crouched, cutting back across with the
  // front dagger from high to low, and rises.
  ecumbrastep(p) {
    const pitch = soft(seg(p, 0, 0.12));
    const cut = ease(seg(p, 0.5, 0.64));
    const rise = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(110, 140, pitch), -10, seg(p, 0.12, 0.5)) * (1 - cut) + 170 * cut - 60 * rise * cut, arm: lerp(lerp(40, 30, pitch), 108, seg(p, 0.12, 0.5)) * (1 - cut) + 52 * cut - 12 * rise * cut,
      lunge: 3 * pitch * (1 - cut) + 4 * cut * (1 - rise), tilt: 0.26 * pitch * (1 - cut) + 0.14 * cut * (1 - rise), trail: cut > 0 && p < 0.74,
      rig: (r) => {
        r.squat = q(2.6 * pitch * (1 - cut) + 2.2 * cut * (1 - rise));
        danceLegs(r, [pitch * (1 - cut), [4.4, 0, 8], [-4.8, 0, -20]], [cut * (1 - rise), [4.6, 0, 8], [-4.6, 1, -20]]);
        r.backArm = [q(lerp(-3 * pitch, 5, cut) * (1 - rise)), q(lerp(0, -2, cut) * (1 - rise))];
        r.hairLift = cut > 0.2 && rise < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.5, 0.92));
        if (cut > 0.3 && rise < 0.5) strikeFace(r);
      },
    };
  },

  // Black Flurry (her Wing Flurry; the same six cuts, at ~0.13, 0.24, 0.34, 0.44, 0.55, then ~0.76):
  // reverse-grip punches, front and off hand by turns, driving in short and hard with her shoulders,
  // then both daggers crossed and thrown open in an X.
  ecflurry(p) {
    const into = soft(seg(p, 0, 0.08));
    const blur = seg(p, 0.08, 0.6);
    const beat = Math.sin(blur * Math.PI * 5 - Math.PI / 2);
    const fl = Math.min(1, blur * 8, (1 - blur) * 8);
    const cross = soft(seg(p, 0.6, 0.7));
    const fin = ease(seg(p, 0.7, 0.78));
    const back = soft(seg(p, 0.84, 1));
    const punchW = 104 - 10 * beat;
    const punchA = 66 + 18 * beat;
    return {
      weapon: (lerp(110, punchW, into) * (1 - cross) + 46 * cross) * (1 - fin) + 176 * fin - 66 * back * fin,
      arm: (lerp(40, punchA, into) * (1 - cross) + 58 * cross) * (1 - fin) + 104 * fin - 64 * back * fin,
      lunge: 2 * into * (1 - fin) + 1.2 * beat * fl + 4 * fin * (1 - back), tilt: 0.06 * beat * fl + 0.06 * cross * (1 - fin) - 0.06 * fin * (1 - back), trail: p > 0.1 && p < 0.86,
      rig: (r) => {
        danceLegs(r, [into * (1 - fin), [3.8, 0, 6], [-3.4, 0, -12]], [fin * (1 - back), [4.4, 0, 8], [-4.2, -1, -14]]);
        r.backArm = [q(((3 + 4 * -beat) * fl * (1 - cross) + 5 * cross * (1 - fin) - 7 * fin) * (1 - back)), q(((-1 + beat) * fl * (1 - cross) - 3 * cross * (1 - fin) - 6 * fin) * (1 - back))];
        r.tx = q(1.2 * into * (1 - back) + 0.5 * beat * fl);
        r.hairLift = fin > 0.2 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * fl * Math.abs(beat) - 4 * bump(p, 0.7, 0.95));
        if (fl > 0.5 || (fin > 0.2 && back < 0.5)) strikeFace(r);
      },
    };
  },

  // Shadow Swarm (her Moth Swarm; released at ~0.48): her hands cupped together at her chest, then
  // opened forward like a book, wrists together, as the dark moths pour out.
  ecswarmcast(p) {
    const cup = soft(seg(p, 0, 0.34));
    const open = ease(seg(p, 0.38, 0.5));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(110, 150, cup), 120, open) - 10 * back, arm: lerp(lerp(40, 34, cup), 82, open) - 42 * back,
      lunge: -1 * cup * (1 - open) + 4 * open * (1 - back), tilt: 0.04 * cup * (1 - open) + 0.1 * open * (1 - back),
      rig: (r) => {
        danceLegs(r, [cup * (1 - open), [1.8, 0, 2], [-2.4, 0, -6]], [open * (1 - back), [4, 0, 4], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 5, cup), 7, open) * (1 - back)), q(lerp(lerp(0, -3, cup), -6, open) * (1 - back))];
        if (cup > 0.5 && open < 0.3) r.eyes = 'half';
        r.cape = Math.round(-3 * bump(p, 0.38, 0.85));
        if (open > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },

  // New Moon (her Midnight Swarm; the moon rises at ~0.2, the swarm pours at ~0.62): she sinks to one
  // knee, rises slowly with both arms lifting as the dark moon climbs behind her, then sweeps both
  // arms down and forward as the swarm pours, holds, and stands.
  ecnewmoon(p) {
    const kneel = soft(seg(p, 0, 0.2));
    const rise = soft(seg(p, 0.2, 0.56));
    const sweep = ease(seg(p, 0.56, 0.64));
    const back = soft(seg(p, 0.86, 1));
    return {
      weapon: lerp(lerp(lerp(110, 150, kneel), 20, rise), 150, sweep) - 40 * back, arm: lerp(lerp(lerp(40, 20, kneel), 128, rise), 70, sweep) - 30 * back,
      lift: 1.5 * rise * (1 - sweep), lunge: 3 * sweep * (1 - back), tilt: 0.06 * kneel * (1 - rise) - 0.12 * rise * (1 - sweep) + 0.12 * sweep * (1 - back),
      rig: (r) => {
        r.squat = q(3 * kneel * (1 - rise) + 1.4 * sweep * (1 - back));
        danceLegs(r, [kneel * (1 - rise), [3.6, 0, 8], [-3.8, 1.6, -40]], [sweep * (1 - back), [4.4, 0, 6], [-3.8, 0, -12]]);
        r.backArm = [q((lerp(lerp(0, 2, kneel), -6, rise) * (1 - sweep) + 6 * sweep) * (1 - back)), q((lerp(0, -12, rise) * (1 - sweep) - 2 * sweep) * (1 - back))];
        if (rise > 0.2 && sweep < 0.2) r.eyes = 'half';
        r.hairLift = rise > 0.4 && sweep < 0.4 ? 1 : sweep > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(2 * rise * (1 - sweep) - 4 * bump(p, 0.56, 0.9));
        if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },


  // ----- The Eclipse's takes on the Moon Moth's second four (2026-11-16) -----

  // Umbral Veil (settles at ~0.5): she sinks low with both daggers crossed in front of her face,
  // drawing the dark round her like a cloak, holds there a breath, then rises slowly, uncrossing them
  // down to her sides, chin up, and comes back onto guard.
  ecveil(p) {
    const sink = soft(seg(p, 0, 0.3));
    const hold = bump(p, 0.3, 0.5);
    const rise = soft(seg(p, 0.48, 0.8));
    const back = soft(seg(p, 0.8, 1));
    const crossed = sink * (1 - rise);
    return {
      weapon: lerp(lerp(110, 12, sink), 160, rise) + (110 - 160) * back, arm: lerp(lerp(40, 70, sink), 24, rise) + (40 - 24) * back,
      lift: 1.4 * rise * (1 - back), tilt: 0.08 * crossed - 0.06 * rise * (1 - back),
      rig: (r) => {
        danceLegs(r, [crossed, [3, 0, 6], [-3.4, 0, -8]], [rise * (1 - back), [1.2, -1, 8], [-1.4, -0.6, -6]]);
        r.squat = q(2.6 * crossed + 0.6 * hold);
        r.backArm = [q(lerp(lerp(0, 6, sink), -3.5, rise) * (1 - back)), q(lerp(lerp(0, -5.5, sink), 2.5, rise) * (1 - back))];
        if (crossed > 0.5) r.eyes = 'half';
        if (rise > 0.5 && back < 0.5) r.mouth = 'cat';
        r.cape = Math.round(3 * crossed - 3 * rise * (1 - back));
        r.hairLift = rise > 0.3 && back < 0.6 ? 1 : 0;
      },
    };
  },

  // Corona Dust (blown at ~0.5): a backhand flick. Her free hand comes across her chest, fingers
  // pinched round the gold dust, then snaps open out ahead as she turns her shoulder into it, the
  // dagger tucked back low; she watches it glitter, and steps back onto guard.
  ecdust(p) {
    const cross = soft(seg(p, 0, 0.34));
    const snap = ease(seg(p, 0.4, 0.5));
    const back = soft(seg(p, 0.7, 1));
    const out = snap * (1 - back);
    return {
      weapon: lerp(110, 162, cross) + (110 - 162) * back, arm: lerp(40, 20, cross) + (40 - 20) * back,
      lunge: -1 * cross * (1 - snap) + 3.5 * out, tilt: -0.08 * cross * (1 - snap) + 0.1 * out,
      rig: (r) => {
        danceLegs(r, [cross * (1 - snap), [1.6, 0, 2], [-2.6, 0, -6]], [out, [3.8, 0, 4], [-3.4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 5.5, cross), 9.5, snap) * (1 - back)), q(lerp(lerp(0, -3, cross), -6, snap) * (1 - back))];
        r.tx = q(-0.6 * cross * (1 - snap) + 1.2 * out);
        if (cross > 0.5 && snap < 0.3) r.eyes = 'half';
        if (out > 0.3) r.mouth = 'cat';
        r.hairLift = out > 0.3 ? -1 : 0;
        r.cape = Math.round(-2 * bump(p, 0.4, 0.8));
      },
    };
  },

  // Eclipse Lantern (set down at ~0.55): she drops to one knee and sets the lantern down ahead of her
  // with her free hand, the dagger held up and out of the way, then rises and steps back from it.
  eclure(p) {
    const kneel = soft(seg(p, 0, 0.32));
    const place = ease(seg(p, 0.3, 0.52));
    const up = soft(seg(p, 0.6, 1));
    const low = kneel * (1 - up);
    return {
      weapon: lerp(110, 60, kneel) + (110 - 60) * up, arm: lerp(40, 70, kneel) + (40 - 70) * up,
      lunge: 3 * low - 3 * bump(p, 0.62, 0.95), tilt: 0.14 * low,
      rig: (r) => {
        danceLegs(r, [low, [4.2, 0, 6], [-3.6, -2.4, -40]]);
        r.squat = q(3.4 * low);
        r.backArm = [q(lerp(lerp(0, 4, kneel), 9.5, place) * (1 - up)), q(lerp(lerp(0, 1, kneel), 4.5, place) * (1 - up))];
        if (low > 0.5) r.eyes = 'half';
        r.cape = Math.round(2 * low);
      },
    };
  },

  // Shadow Feint (the moths fly at ~0.45): a quick sidestep back with a fake stab of the off hand,
  // her head turned the other way; then she pivots and points past them with the dagger, as if
  // something were there, and grins.
  ecfeint(p) {
    const fake = ease(seg(p, 0, 0.24));
    const point = ease(seg(p, 0.3, 0.46));
    const back = soft(seg(p, 0.72, 1));
    const held = point * (1 - back);
    return {
      weapon: lerp(110, 70, held) + 30 * fake * (1 - point), arm: lerp(lerp(40, 30, fake), 104, point) + (40 - 104) * back,
      lunge: -3 * fake * (1 - point) + 2 * held, tilt: -0.05 * fake * (1 - point) + 0.08 * held,
      rig: (r) => {
        danceLegs(r, [fake * (1 - point), [1.4, 0, 2], [-3.8, 0, -10]], [held, [3.6, 0, 4], [-3, 0, -10]]);
        r.backArm = [q(9 * fake * (1 - point) - 2.5 * held), q(-2 * fake * (1 - point) - 1 * held)];
        r.squat = q(1.4 * fake * (1 - point));
        if (fake > 0.4 && point < 0.3) strikeFace(r);
        if (held > 0.5) { r.mouth = 'grin'; r.eyes = 'half'; }
        r.hairLift = point > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-2 * held);
      },
    };
  },
  // ---------- The Tide Mage (docs/design/tide-mage.md) ----------
  // Water out of the head of her staff, worked with her whole body: she coils and cracks a whip,
  // bowls a wave along the floor, raises a great wave over her head and brings it down, blows
  // bubbles, slams a splash up, spins a whirlpool, rides a wave in. The staff is held as equipped
  // (0 points it straight up, 90 level ahead); her free hand pulls the water along with it.

  // Whip (opener, cracks at ~0.46): the staff drawn back over her shoulder as she coils away, then
  // snapped out level as she leans in on a forward step, the tip overshooting and settling; her
  // free hand flung back for balance and her hair whipping after.
  tmwhip(p) {
    const coil = soft(seg(p, 0, 0.3));
    const crack = ease(seg(p, 0.3, 0.48));
    const settle = soft(seg(p, 0.62, 1));
    return {
      weapon: lerp(lerp(30, 4, coil), 104, crack) - 14 * settle, arm: lerp(lerp(40, 28, coil), 58, crack) - 10 * settle,
      lunge: -2.5 * coil * (1 - crack) + 6 * crack * (1 - 0.5 * settle), tilt: -0.12 * coil * (1 - crack) + 0.14 * crack * (1 - 0.7 * settle),
      rig: (r) => {
        danceLegs(r, [coil * (1 - crack), [1.4, 0, 2], [-2.6, 0, -6]], [crack * (1 - 0.6 * settle), [4.2, 0, 6], [-3.4, 0, -12]]);
        r.backArm = [q(lerp(lerp(1, 3, coil), -4, crack) + 2 * settle), q(lerp(-2, -4, crack) + 2 * settle)];
        r.tx = q(lerp(-1 * coil, 1.5, crack) * (1 - 0.5 * settle));
        r.hairLift = crack > 0.2 && settle < 0.4 ? -1 : 0;
        r.cape = Math.round(-3 * bump(p, 0.3, 0.75));
        if (crack > 0.3 && settle < 0.5) strikeFace(r);
      },
    };
  },

  // Rolling wave (second, sent at ~0.44): she crouches like a bowler, sweeps the staff low along
  // the floor from behind her to out in front, and the wave rolls off its head; she rises
  // watching it go, the back leg stretched long.
  tmroll(p) {
    const dip = soft(seg(p, 0, 0.26));
    const sweep = ease(seg(p, 0.22, 0.46));
    const rise = soft(seg(p, 0.6, 1));
    return {
      weapon: lerp(lerp(30, 6, dip), 122, sweep) - 30 * rise, arm: lerp(lerp(40, 22, dip), 50, sweep) - 8 * rise,
      lunge: -1.5 * dip + 5 * sweep * (1 - 0.6 * rise), tilt: 0.06 * dip + 0.12 * sweep * (1 - 0.8 * rise),
      rig: (r) => {
        const low = Math.max(dip, sweep) * (1 - rise);
        r.squat = q(2 * low);
        danceLegs(r, [low, [3.6, 0, 6], [-4.6, 0, -18]]);
        r.backArm = [q(lerp(lerp(0, 3, dip), -5, sweep) + 3 * rise), q(lerp(-1, -3, sweep) + 2 * rise)];
        r.tx = q(1.2 * sweep * (1 - rise));
        r.cape = Math.round(-3 * bump(p, 0.25, 0.7));
        if (sweep > 0.3 && rise < 0.5) strikeFace(r);
      },
    };
  },

  // Great curling wave (finisher, crashes at ~0.56): she rises onto her toes with the staff lifted
  // high and her free hand raised to draw the water up behind her, holds it there trembling for a
  // beat while it builds, then brings everything down with a long lean, the wave crashing out
  // ahead; she lands in a deep, wide crouch and holds it, breathing, before standing.
  tmcrash(p) {
    const raise = soft(seg(p, 0, 0.3));
    const hold = seg(p, 0.3, 0.46);
    const shiver = Math.sin(hold * Math.PI * 7) * bump(p, 0.3, 0.46);
    const down = ease(seg(p, 0.44, 0.58));
    const land = bump(p, 0.54, 0.86);
    const up = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(lerp(30, 2, raise) + 3 * shiver, 128, down) - 36 * up, arm: lerp(lerp(40, 58, raise), 56, down) - 12 * up,
      lift: 4 * raise * (1 - down) + 1.2 * hold * (1 - down), lunge: -2 * raise * (1 - down) + 8 * down * (1 - 0.5 * up),
      tilt: -0.16 * raise * (1 - down) + 0.03 * shiver + 0.26 * down * (1 - 0.8 * up),
      rig: (r) => {
        r.squat = q(2.5 * land * (1 - up));
        danceLegs(r, [raise * (1 - down), [1.2, -1.2, 10], [-1.6, -1, -10]], [down * (1 - up), [4.4, 0, 6], [-4.4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -4, raise), -5, down) + 4 * up), q(lerp(lerp(-1, -12, raise), -3, down) + 2 * up)];
        r.tx = q(lerp(-0.8 * raise, 2, down) * (1 - 0.6 * up));
        r.hairLift = raise > 0.5 && down < 0.3 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.1, 0.5) + 3 * bump(p, 0.5, 0.9));
        if (hold > 0 && down < 0.2) r.eyes = 'half';
        if (down > 0.2 && up < 0.5) strikeFace(r);
      },
    };
  },

  // Bubbles (opener, three at ~0.3, 0.48, 0.66): the staff held up and out, its head drawing little
  // loops, a bob up onto her toes and a flick of the staff with each bubble, a happy face.
  tmbubbles(p) {
    const up = soft(seg(p, 0, 0.2)) * (1 - soft(seg(p, 0.78, 1)));
    const puffs = [0.3, 0.48, 0.66].reduce((n, at) => n + bump(p, at - 0.09, at + 0.07), 0);
    const loop = Math.sin(p * Math.PI * 6);
    return {
      weapon: lerp(30, 40, up) + 8 * loop * up + 10 * puffs, arm: lerp(40, 54, up),
      lift: 1.8 * puffs, lunge: 1.5 * up, tilt: 0.04 * up + 0.03 * loop * up,
      rig: (r) => {
        danceLegs(r, [up, [2, 0, 2], [-2.2, 0, -4]], [puffs, [2, -0.8, 8], [-2.2, -0.6, -8]]);
        r.backArm = [q(2 + 2.5 * up + Math.cos(p * Math.PI * 6) * up), q(-2 - 3 * up - 1.5 * puffs)];
        r.hairLift = puffs > 0.6 ? -1 : 0;
        if (up > 0.4) [r.eyes, r.mouth] = puffs > 0.5 ? ['happy', 'o'] : ['open', 'o'];
      },
    };
  },

  // Splash (opener, the staff strikes the floor at ~0.45): she lifts the staff high in both a
  // wind-up and a little hop, then drives its head down into the floor ahead in a wide crouch, a
  // splash thrown up where it lands; the recoil rocks her back up.
  tmsplash(p) {
    const lift = soft(seg(p, 0, 0.3));
    const drive = ease(seg(p, 0.3, 0.46));
    const recoil = bump(p, 0.46, 0.7);
    const back = soft(seg(p, 0.66, 1));
    return {
      weapon: lerp(lerp(30, 3, lift), 150, drive) - 12 * recoil - 50 * back, arm: lerp(lerp(40, 58, lift), 46, drive) - 6 * back,
      lift: 3 * bump(p, 0.08, 0.36), lunge: 5 * drive * (1 - 0.6 * back), tilt: -0.1 * lift * (1 - drive) + 0.2 * drive * (1 - back) - 0.05 * recoil,
      rig: (r) => {
        r.squat = q(2 * drive * (1 - back));
        if (lift > 0.3 && drive < 0.3) tuck(r);
        else danceLegs(r, [drive * (1 - back), [3.6, 0, 4], [-3.6, 0, -8]]);
        r.backArm = [q(lerp(-2, -5, drive) + 3 * back), q(lerp(-6 * lift, -1, drive) + 1 * back)];
        r.hairLift = drive > 0.5 && back < 0.3 ? 1 : lift > 0.5 ? -1 : 0;
        if (drive > 0.3 && back < 0.4) strikeFace(r);
      },
    };
  },

  // Double whip (second, cracks at ~0.3 and ~0.64): the forehand crack out level, then the staff
  // swung low and round under and up into a backhand crack, the body turning with each.
  tmtwin(p) {
    const a = ease(seg(p, 0.1, 0.3));
    const under = soft(seg(p, 0.36, 0.52));
    const b = ease(seg(p, 0.5, 0.66));
    const settle = soft(seg(p, 0.76, 1));
    return {
      weapon: lerp(lerp(lerp(14, 100, a), 150, under), 84, b) - 20 * settle, arm: lerp(lerp(lerp(34, 56, a), 40, under), 58, b) - 12 * settle,
      lunge: 4 * a * (1 - under) + 5 * b * (1 - 0.6 * settle), tilt: 0.1 * a * (1 - under) - 0.08 * under * (1 - b) + 0.14 * b * (1 - 0.8 * settle),
      rig: (r) => {
        danceLegs(r, [a, [3.4, 0, 4], [-3, 0, -10]], [under, [2, 0, 2], [-3.6, 0, -6]], [b * (1 - 0.6 * settle), [4.2, 0, 6], [-3.6, 0, -12]]);
        r.squat = q(1.2 * under * (1 - b));
        r.backArm = [q(lerp(lerp(-3, 2, under), -5, b) + 3 * settle), q(lerp(-3, -1, under) - 2 * b + 2 * settle)];
        r.hairLift = (a > 0.4 && under < 0.3) || (b > 0.4 && settle < 0.4) ? -1 : 0;
        if ((a > 0.4 && under < 0.4) || (b > 0.4 && settle < 0.5)) strikeFace(r);
      },
    };
  },

  // Geyser (second, bursts up at ~0.5): she plants the staff upright beside her and brings her free
  // hand up from low to high, palm up, as the water bursts up out of the floor ahead; she rises
  // onto her toes with it and leans back to watch it go up.
  tmgeyser(p) {
    const plant = soft(seg(p, 0, 0.24));
    const call = ease(seg(p, 0.3, 0.5));
    const watch = bump(p, 0.48, 0.86);
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(30, 6, plant) - 2 * watch + 26 * back, arm: lerp(40, 30, plant) + 6 * call - 4 * back,
      lift: 3 * call * (1 - back), lunge: 1.5 * plant * (1 - back), tilt: 0.04 * plant - 0.1 * watch,
      rig: (r) => {
        danceLegs(r, [plant * (1 - back), [2.6, 0, 2], [-2.2, 0, -4]], [call * (1 - back), [2.6, -1.2, 12], [-2.2, -1, -10]]);
        r.backArm = [q(lerp(lerp(-1, 3, plant), -3, call) + 3 * back), q(lerp(lerp(-1, 1, plant), -10, call) + 9 * back)];
        r.hairLift = call > 0.5 && back < 0.5 ? -1 : 0;
        if (call > 0.4 && back < 0.5) r.mouth = 'open';
      },
    };
  },

  // Whirlpool (finisher, drags them in at ~0.28, flings them out at ~0.64): she spins on the spot
  // with the staff swept round her level (a clean turn, never squeezed), the water spinning up
  // round her, then stops dead facing out and thrusts the staff ahead to fling it all outward.
  tmwhirl(p) {
    const spin = soft(seg(p, 0.06, 0.58));
    const turns = 2 * spin;
    const thrust = ease(seg(p, 0.56, 0.68));
    const settle = soft(seg(p, 0.76, 1));
    const a = turns * Math.PI * 2;
    return {
      weapon: 92 + 360 * turns - 6 * thrust - 20 * settle, arm: lerp(46, 58, thrust) - 10 * settle, orbit: spin > 0 && spin < 1,
      turn: Math.cos(a) >= 0 ? 1 : -1, lift: 2.5 * bump(p, 0.1, 0.58), lunge: 6 * thrust * (1 - 0.6 * settle), tilt: 0.04 * Math.sin(a) * (1 - thrust) + 0.16 * thrust * (1 - settle),
      rig: (r) => {
        danceLegs(r, [bump(p, 0.04, 0.6), [1, -0.6, 6], [-1.2, 0, -2]], [thrust * (1 - 0.6 * settle), [4.2, 0, 6], [-4, 0, -12]]);
        r.squat = q(1.5 * thrust * (1 - settle));
        r.backArm = [q(-5 * bump(p, 0.06, 0.58) - 4 * thrust + 4 * settle), q(-6 * bump(p, 0.06, 0.58) - 2 * thrust + 2 * settle)];
        r.hairLift = spin > 0.1 && spin < 0.95 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.06, 0.6));
        if (thrust > 0.3 && settle < 0.5) strikeFace(r);
      },
    };
  },

  // Wave ride (finisher, crashes in at ~0.56): she rides in on a wave in a surfer's crouch, arms out
  // for balance and the staff held level like a balance pole, bobbing on the swell, then springs
  // off the top of it and lands with a splash in a wide crouch.
  tmsurf(p) {
    const ride = soft(seg(p, 0, 0.16)) * (1 - ease(seg(p, 0.46, 0.56)));
    const bob = Math.sin(p * Math.PI * 5) * ride;
    const spring = bump(p, 0.44, 0.62);
    const land = bump(p, 0.56, 0.86);
    const up = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(30, 84, ride) + 6 * bob + 40 * land * (1 - up) - 10 * up, arm: lerp(40, 48, ride) + 6 * land - 6 * up,
      lift: 3 + 1.5 * bob, lunge: 2 * ride, tilt: 0.06 * ride + 0.04 * bob + 0.16 * land * (1 - up),
      rig: (r) => {
        if (spring > 0.4 && land < 0.3) tuck(r);
        else {
          r.squat = q(2 * ride + 2 * land * (1 - up));
          danceLegs(r, [ride, [3.4, -0.4, 10], [-3.6, 0, -6]], [land * (1 - up), [4, 0, 4], [-4.2, 0, -10]]);
        }
        r.backArm = [q(-6 * ride + 2 * up), q(-5 * ride - 2 * spring + 2 * up)];
        r.hairLift = ride > 0.3 || spring > 0.3 ? -1 : land > 0.5 ? 1 : 0;
        r.cape = Math.round(-4 * ride + 2 * land);
        if (ride > 0.4) r.mouth = 'grin';
        if (land > 0.3 && up < 0.5) strikeFace(r);
      },
    };
  },

  // Spout (up + attack, at ~0.42): she thrusts the staff straight up, rising onto her toes, and the
  // water spouts up under whatever is above her; she hops a little up on it.
  tmspout(p) {
    const up = ease(seg(p, 0.12, 0.42));
    const hop = bump(p, 0.36, 0.7);
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(30, 3, up) + 30 * back, arm: lerp(40, 58, up) - 14 * back,
      lift: 6 * hop, lunge: 0, tilt: -0.08 * up * (1 - back),
      rig: (r) => {
        if (hop > 0.3) tuck(r);
        else {
          r.squat = q(1.5 * soft(seg(p, 0, 0.14)) * (1 - up));
          danceLegs(r, [up, [1.6, -1.4, 12], [-1.6, -1.2, -10]]);
        }
        r.backArm = [q(-4 * up + 4 * back), q(-8 * up + 7 * back)];
        r.hairLift = hop > 0.2 ? -1 : 0;
        if (up > 0.5 && back < 0.5) r.mouth = 'open';
      },
    };
  },

  // Waterfall (in the air, poured at ~0.42): hanging in the air she tucks and swings the staff
  // down to point under her, and the water pours down from it onto whatever is below.
  tmfall(p) {
    const tuckIn = soft(seg(p, 0, 0.3));
    const pour = ease(seg(p, 0.3, 0.46));
    const open = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(30, 6, tuckIn), 170, pour) - 60 * open, arm: lerp(lerp(40, 54, tuckIn), 44, pour), lift: 2 * tuckIn,
      tilt: -0.1 * tuckIn * (1 - pour) + 0.18 * pour * (1 - open),
      rig: (r) => {
        tuck(r);
        r.backArm = [q(lerp(2, -5, pour) + 3 * open), q(lerp(-8 * tuckIn, -2, pour))];
        r.hairLift = -1;
        if (pour > 0.3 && open < 0.5) strikeFace(r);
      },
    };
  },

  // The Tide Mage's skills.
  // Bubble Shield (the bubble closes round her at ~0.5): she hugs the staff to her, crouching a
  // little as she draws a breath, then rises and spreads her free hand wide, palm out, as the
  // bubble blows up round her and the party; a little bob as it settles.
  tmshield(p) {
    const hug = soft(seg(p, 0, 0.3));
    const open = ease(seg(p, 0.34, 0.54));
    const bob = bump(p, 0.54, 0.8);
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(30, 8, hug), 20, open) + 10 * back, arm: lerp(lerp(40, 30, hug), 46, open), lift: 2.5 * open * (1 - back) + 1.5 * bob,
      tilt: 0.05 * hug * (1 - open) - 0.06 * open * (1 - back),
      rig: (r) => {
        r.squat = q(1.5 * hug * (1 - open));
        danceLegs(r, [open * (1 - back), [2, -0.8, 8], [-2.2, -0.6, -8]]);
        r.backArm = [q(lerp(lerp(0, 3, hug), -6, open) + 6 * back), q(lerp(-1, -4, open) + 3 * back)];
        r.hairLift = open > 0.4 && back < 0.5 ? -1 : 0;
        if (hug > 0.4 && open < 0.3) r.eyes = 'happy';
        else if (open > 0.3 && back < 0.6) r.mouth = 'o';
      },
    };
  },
  // Tide Pool (the pool spreads at ~0.45): she lifts the staff in both a little hop and plants its
  // foot in the floor beside her; the water wells up round it and she steps back to let it spread.
  tmpool(p) {
    const lift = soft(seg(p, 0, 0.26));
    const plant = ease(seg(p, 0.26, 0.42));
    const step = soft(seg(p, 0.5, 0.8));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(30, 4, lift), 12, plant) + 20 * back, arm: lerp(lerp(40, 56, lift), 30, plant) + 6 * back,
      lift: 2.5 * bump(p, 0.04, 0.32), lunge: -2.5 * step * (1 - back), tilt: -0.06 * lift * (1 - plant) + 0.06 * plant * (1 - step),
      rig: (r) => {
        r.squat = q(1.5 * plant * (1 - step));
        danceLegs(r, [plant * (1 - step), [2.6, 0, 4], [-2.6, 0, -6]], [step * (1 - back), [1.4, 0, 2], [-3.4, 0, -8]]);
        r.backArm = [q(lerp(-1, 4, plant) - 2 * step), q(lerp(-4 * lift, -1, plant) - 3 * step + 3 * back)];
        if (plant > 0.4 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Riptide (drags them in at ~0.3, crashes at ~0.66): she sweeps the staff low and wide across in
  // front of her, leaning back against the pull as if hauling a net in, then heaves it up and over
  // and brings it down where they've been dragged together.
  tmriptide(p) {
    const reach = soft(seg(p, 0, 0.2));
    const haul = ease(seg(p, 0.2, 0.42));
    const heave = soft(seg(p, 0.44, 0.58));
    const slam = ease(seg(p, 0.58, 0.68));
    const settle = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(lerp(lerp(30, 120, reach), 60, haul), 6, heave) + 118 * slam - 30 * settle, arm: lerp(lerp(40, 54, reach), 34, haul) + 20 * heave * (1 - slam) - 6 * settle,
      lunge: 3 * reach * (1 - haul) - 3 * haul * (1 - slam) + 6 * slam * (1 - 0.6 * settle), tilt: 0.08 * reach * (1 - haul) - 0.14 * haul * (1 - heave) + 0.22 * slam * (1 - settle),
      rig: (r) => {
        r.squat = q(1.2 * haul * (1 - heave) + 2 * slam * (1 - settle));
        danceLegs(r, [reach, [3.4, 0, 4], [-2.6, 0, -6]], [haul * (1 - heave), [3.8, 0, 2], [-4, 0, -14]], [slam * (1 - settle), [4.2, 0, 6], [-4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 4, reach), -4, haul) - 2 * slam + 4 * settle), q(lerp(-1, -3, haul) - 4 * heave * (1 - slam) + 2 * settle)];
        r.hairLift = heave > 0.4 && slam < 0.5 ? -1 : slam > 0.5 && settle < 0.4 ? 1 : 0;
        if (haul > 0.3 && heave < 0.5) r.mouth = 'grit';
        if (slam > 0.3 && settle < 0.5) strikeFace(r);
      },
    };
  },
  // Tidal Wave (sent at ~0.56): she turns side-on and crouches with the staff swept down and back
  // past her heel, gathering, then rises in one long heave, the staff sweeping up and out level as
  // the wave rears up off the floor and rolls away; she's left up on her toes, leaning into it.
  tmtidal(p) {
    const gather = soft(seg(p, 0, 0.34));
    const heave = ease(seg(p, 0.34, 0.56));
    const hold = seg(p, 0.56, 0.8);
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(30, 120, gather), 96, heave) - 6 * Math.sin(hold * Math.PI) - 40 * back, arm: lerp(lerp(40, 24, gather), 58, heave) - 12 * back,
      lift: 3 * heave * (1 - back), lunge: -2 * gather * (1 - heave) + 7 * heave * (1 - 0.6 * back), tilt: 0.1 * gather * (1 - heave) + 0.16 * heave * (1 - back),
      rig: (r) => {
        r.squat = q(2.4 * gather * (1 - heave));
        danceLegs(r, [gather * (1 - heave), [3.4, 0, 4], [-4.4, 0, -16]], [heave * (1 - back), [3.6, -1.2, 14], [-4, -0.6, -16]]);
        r.backArm = [q(lerp(lerp(0, 3, gather), -6, heave) + 5 * back), q(lerp(-1, -6, heave) + 5 * back)];
        r.hairLift = heave > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.34, 0.8));
        if (heave > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Flow (the buff, at ~0.5): a quick twirl of the staff round her fingers in front of her, the
  // water ribboning off its head, and a playful little spin on her toes to finish.
  tmflow(p) {
    const twirl = soft(seg(p, 0.04, 0.6));
    const spin = soft(seg(p, 0.4, 0.8));
    const back = soft(seg(p, 0.8, 1));
    const a = spin * Math.PI * 2;
    return {
      weapon: 30 + 360 * twirl, arm: 46 - 6 * back, orbit: twirl > 0 && twirl < 1, turn: Math.cos(a) >= 0 ? 1 : -1,
      lift: 2 * bump(p, 0.4, 0.82), tilt: 0.04 * Math.sin(a),
      rig: (r) => {
        danceLegs(r, [bump(p, 0.36, 0.84), [1, -1, 10], [-1, -0.6, -6]]);
        r.backArm = [q(-4 * bump(p, 0.36, 0.84) + 2 * twirl * (1 - spin)), q(-5 * bump(p, 0.36, 0.84) - 2 * twirl * (1 - spin))];
        r.hairLift = spin > 0.1 && spin < 0.9 ? -1 : 0;
        if (spin > 0.2) [r.eyes, r.mouth] = ['happy', 'grin'];
      },
    };
  },
  // Great Wave (her finisher; the wave breaks at ~0.62): she rises off the floor on the swell with
  // the staff held high and both arms raised as the sea climbs up behind her, holds there while it
  // towers, then brings the staff sweeping down and forward with her whole body as it breaks, and
  // lands in a deep crouch, holding it, breathing, before she stands.
  tmgreat(p) {
    const rise = soft(seg(p, 0, 0.34));
    const hold = seg(p, 0.34, 0.54);
    const shiver = Math.sin(hold * Math.PI * 8) * bump(p, 0.34, 0.54);
    const down = ease(seg(p, 0.54, 0.66));
    const land = bump(p, 0.64, 0.92);
    const up = soft(seg(p, 0.86, 1));
    return {
      weapon: lerp(lerp(30, 2, rise) + 3 * shiver, 126, down) - 40 * up, arm: lerp(lerp(40, 58, rise), 56, down) - 12 * up,
      lift: 10 * rise * (1 - down) + 2 * hold * (1 - down), lunge: -2 * rise * (1 - down) + 9 * down * (1 - 0.5 * up),
      tilt: -0.18 * rise * (1 - down) + 0.03 * shiver + 0.28 * down * (1 - 0.8 * up),
      rig: (r) => {
        if (rise > 0.3 && down < 0.6) {
          r.air = true;
          r.frontLeg = [q(1.6 + 0.8 * hold), q(-2.4), 10];
          r.backLeg = [q(-1.6), q(-1.6), -12];
        } else {
          r.squat = q(2.6 * land * (1 - up));
          danceLegs(r, [down * (1 - up), [4.6, 0, 6], [-4.6, 0, -12]]);
        }
        r.backArm = [q(lerp(lerp(0, -5, rise), -6, down) + 6 * up), q(lerp(lerp(-1, -11, rise), -3, down) + 3 * up)];
        r.hairLift = rise > 0.3 && down < 0.4 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.6) + 3 * bump(p, 0.6, 0.95));
        if (hold > 0 && down < 0.2) r.eyes = 'half';
        if (down > 0.2 && up < 0.5) strikeFace(r);
      },
    };
  },

  // ---------- The Maelstrom (docs/design/maelstrom.md) ----------
  // The deep sea out of her staff: heavier and more forceful than the Tide Mage, grounded, the
  // power held and then let go. The staff stays as equipped and forward of her (0 straight up, 90
  // level ahead), so its head never crosses her face; her free hand drives the water.

  // Spear (opener, thrown at ~0.5): she settles low and draws her free hand back past her hip as the
  // pressure builds at the staff's head, then drives the palm forward beside the staff and the spear
  // of water shoots out; she holds the push a beat, leaning in.
  msspear(p) {
    const load = soft(seg(p, 0, 0.36));
    const push = ease(seg(p, 0.38, 0.52));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(40, 82, load), 92, push) - 30 * back, arm: lerp(lerp(40, 50, load), 58, push) - 12 * back,
      lunge: -2 * load * (1 - push) + 6 * push * (1 - 0.6 * back), tilt: -0.06 * load * (1 - push) + 0.12 * push * (1 - back),
      rig: (r) => {
        r.squat = q(1.5 * load * (1 - back));
        danceLegs(r, [load * (1 - push), [2.8, 0, 4], [-3.4, 0, -10]], [push * (1 - back), [4.2, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -4, load), 5, push) - 5 * back), q(lerp(-1, -4, push) + 3 * back)];
        r.hairLift = push > 0.3 && back < 0.4 ? -1 : 0;
        if (load > 0.4 && push < 0.3) r.eyes = 'half';
        if (push > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Vortex bolt (second, sent at ~0.48): the staff's head stirs a tight circle out in front of her,
  // faster and faster, winding the water into a spinning knot, then she flicks it on.
  msbolt(p) {
    const stir = seg(p, 0.06, 0.44);
    const a = soft(stir) * Math.PI * 6;
    const flick = ease(seg(p, 0.44, 0.54));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: 60 + 14 * Math.sin(a) * (1 - flick) + 30 * flick - 30 * back, arm: 50 + 6 * Math.cos(a) * (1 - flick) + 6 * flick - 10 * back,
      lunge: 1.5 * soft(stir) + 3 * flick * (1 - back), tilt: 0.04 * Math.sin(a) * (1 - flick) + 0.1 * flick * (1 - back),
      rig: (r) => {
        danceLegs(r, [soft(seg(p, 0, 0.2)) * (1 - back), [2.6, 0, 2], [-2.8, 0, -6]], [flick * (1 - back), [3.6, 0, 4], [-3.2, 0, -10]]);
        r.backArm = [q(2 + 2 * Math.cos(a + 1) * (1 - flick) + 2 * flick - 2 * back), q(-3 + 2 * Math.sin(a + 1) * (1 - flick) - 2 * flick + 3 * back)];
        if (stir > 0.3 && flick < 0.3) r.eyes = 'half';
        if (flick > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Open the vortex (finisher; drags them in at ~0.36, bursts at ~0.72): she plants the staff upright
  // and sweeps her free hand round in a wide circle, the vortex opening ahead of her, then closes
  // the hand into a fist and pulls it down, and the vortex bursts.
  msopen(p) {
    const plant = soft(seg(p, 0, 0.2));
    const circle = seg(p, 0.16, 0.6);
    const a = soft(circle) * Math.PI * 2;
    const close = ease(seg(p, 0.62, 0.74));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(40, 8, plant) + 22 * close * (1 - back) + 30 * back, arm: lerp(40, 34, plant) + 10 * back,
      lift: 2 * bump(p, 0.2, 0.62), lunge: 2 * close * (1 - back), tilt: -0.04 * Math.sin(a) * (1 - close) + 0.12 * close * (1 - back),
      rig: (r) => {
        r.squat = q(2 * close * (1 - back));
        danceLegs(r, [plant * (1 - back), [3, 0, 4], [-3, 0, -6]], [close * (1 - back), [4, 0, 6], [-3.8, 0, -12]]);
        const hx = 3 + 6 * Math.cos(a - 1.2);
        const hy = -2 - 4 * Math.sin(a - 1.2);
        r.backArm = [q(lerp(lerp(0, hx, Math.min(1, circle * 4)), 2, close) - 2 * back), q(lerp(lerp(-1, hy, Math.min(1, circle * 4)), -1, close) + back)];
        r.hairLift = circle > 0.1 && circle < 0.9 ? -1 : close > 0.4 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.16, 0.7));
        if (circle > 0.2 && close < 0.2) r.eyes = 'half';
        if (close > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Pressure jet (opener, at ~0.45): a short, hard push of the staff straight ahead, braced on her
  // back foot, the recoil rocking her back a step.
  msjet(p) {
    const brace = soft(seg(p, 0, 0.36));
    const fire = ease(seg(p, 0.4, 0.48));
    const kick = bump(p, 0.46, 0.7);
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(40, 86, brace), 94, fire) - 30 * back, arm: lerp(lerp(40, 52, brace), 58, fire) - 12 * back,
      lunge: 2 * fire * (1 - kick) - 3 * kick, tilt: -0.05 * brace * (1 - fire) + 0.06 * fire * (1 - kick) - 0.06 * kick,
      rig: (r) => {
        r.squat = q(1.2 * brace * (1 - back));
        danceLegs(r, [brace * (1 - back), [3.4, 0, 4], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(0, 4, brace) - 4 * back), q(lerp(-1, -3, brace) + 2 * back)];
        if (fire > 0.3 && back < 0.4) r.mouth = 'grit';
      },
    };
  },
  // Glowing bubbles (opener, two at ~0.36 and ~0.6): she holds the staff up and out and cups her
  // free hand under its head; two glowing bubbles swell there and drift off, one after the other.
  msglow(p) {
    const up = soft(seg(p, 0, 0.22)) * (1 - soft(seg(p, 0.78, 1)));
    const puffs = bump(p, 0.28, 0.42) + bump(p, 0.52, 0.66);
    return {
      weapon: lerp(40, 46, up) + 6 * puffs, arm: lerp(40, 56, up),
      lift: 1.4 * puffs, lunge: 1 * up, tilt: 0.03 * up,
      rig: (r) => {
        danceLegs(r, [up, [2, 0, 2], [-2.2, 0, -4]]);
        r.backArm = [q(4 * up + 1.5 * puffs), q(-3 * up - 1.5 * puffs)];
        if (up > 0.4) r.eyes = 'half';
      },
    };
  },
  // Crossing spears (second, at ~0.32 and ~0.58): a palm thrust with the free hand, then the staff
  // swept level ahead as she turns her hips, each sending a spear.
  mscross(p) {
    const a = ease(seg(p, 0.16, 0.34));
    const turn = soft(seg(p, 0.36, 0.5));
    const b = ease(seg(p, 0.5, 0.6));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(40, 56, a), 96, b) - 34 * back, arm: lerp(lerp(40, 44, a), 58, b) - 12 * back,
      lunge: 3 * a * (1 - turn) + 4 * b * (1 - 0.6 * back), tilt: 0.08 * a * (1 - turn) - 0.04 * turn * (1 - b) + 0.1 * b * (1 - back),
      rig: (r) => {
        danceLegs(r, [a, [3.4, 0, 4], [-3.2, 0, -10]], [b * (1 - back), [4, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(-2, 6, a) * (1 - turn) - 3 * turn + 3 * back), q(lerp(-1, -4, a) * (1 - turn) - 1 * turn + 2 * back)];
        if ((a > 0.4 && turn < 0.5) || (b > 0.4 && back < 0.5)) strikeFace(r);
      },
    };
  },
  // Slashing current (second, at ~0.46): she sweeps the staff low and up through a wide arc in front
  // of her, the current tearing along behind its head.
  msslash(p) {
    const low = soft(seg(p, 0, 0.3));
    const sweep = ease(seg(p, 0.32, 0.5));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(lerp(40, 130, low), 30, sweep) + 20 * back, arm: lerp(lerp(40, 30, low), 58, sweep) - 14 * back,
      lunge: -1 * low + 5 * sweep * (1 - 0.6 * back), tilt: 0.08 * low * (1 - sweep) - 0.06 * sweep * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * low * (1 - sweep));
        danceLegs(r, [low * (1 - sweep), [3, 0, 4], [-3.4, 0, -12]], [sweep * (1 - back), [3.6, -0.8, 10], [-3, 0, -10]]);
        r.backArm = [q(lerp(2, -5, sweep) + 4 * back), q(lerp(-1, -4, sweep) + 3 * back)];
        r.hairLift = sweep > 0.3 && back < 0.4 ? -1 : 0;
        if (sweep > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // High-pressure beam (finisher, at ~0.5): she sets her feet wide, levels the staff with both arms
  // braced, gathers for a beat, and the beam tears out; she holds it, trembling against the force,
  // and is pushed back along the floor.
  msbeamfin(p) {
    const set = soft(seg(p, 0, 0.3));
    const fire = ease(seg(p, 0.46, 0.52));
    const hold = seg(p, 0.5, 0.8);
    const shake = Math.sin(hold * Math.PI * 12) * bump(p, 0.5, 0.8);
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(40, 90, set) + 2 * shake - 30 * back, arm: lerp(40, 58, set) - 12 * back,
      lunge: -1.5 * set * (1 - fire) - 3 * hold * (1 - back), tilt: -0.05 * set * (1 - fire) + 0.03 * shake,
      rig: (r) => {
        r.squat = q(2 * set * (1 - back));
        danceLegs(r, [set * (1 - back), [4.2, 0, 4], [-4.4, 0, -12]]);
        r.backArm = [q(lerp(0, 6, set) - 6 * back), q(lerp(-1, -5, set) + 4 * back)];
        r.hairLift = fire > 0.5 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.48, 0.86));
        if (set > 0.4 && fire < 0.3) r.eyes = 'half';
        if (fire > 0.4 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Black water slam (finisher, at ~0.56): she rises onto her toes with the staff held upright and
  // her free hand raised, the black water climbing behind her, then drives the staff down into the
  // floor ahead with her whole weight and the column slams down.
  msslam(p) {
    const rise = soft(seg(p, 0, 0.36));
    const down = ease(seg(p, 0.44, 0.58));
    const land = bump(p, 0.56, 0.86);
    const up = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(lerp(40, 4, rise), 150, down) - 60 * up, arm: lerp(lerp(40, 58, rise), 46, down) - 6 * up,
      lift: 3 * rise * (1 - down), lunge: -1.5 * rise * (1 - down) + 6 * down * (1 - 0.6 * up), tilt: -0.12 * rise * (1 - down) + 0.24 * down * (1 - 0.8 * up),
      rig: (r) => {
        r.squat = q(2.4 * land * (1 - up));
        danceLegs(r, [rise * (1 - down), [1.4, -1.2, 10], [-1.6, -1, -10]], [down * (1 - up), [4.2, 0, 4], [-4.2, 0, -10]]);
        r.backArm = [q(lerp(lerp(0, -4, rise), -5, down) + 5 * up), q(lerp(lerp(-1, -10, rise), -1, down) + up)];
        r.hairLift = rise > 0.5 && down < 0.3 ? -1 : land > 0.4 ? 1 : 0;
        if (down > 0.3 && up < 0.5) strikeFace(r);
      },
    };
  },
  // Spiral (up + attack, at ~0.42): she thrusts the staff straight up and turns once on the spot,
  // the black water spiralling up round her.
  msspiral(p) {
    const up = ease(seg(p, 0.1, 0.42));
    const turn = soft(seg(p, 0.1, 0.62));
    const back = soft(seg(p, 0.7, 1));
    const a = turn * Math.PI * 2;
    return {
      weapon: lerp(40, 4, up) + 30 * back, arm: lerp(40, 58, up) - 14 * back, turn: Math.cos(a) >= 0 ? 1 : -1,
      lift: 4 * bump(p, 0.3, 0.7), tilt: -0.06 * up * (1 - back),
      rig: (r) => {
        danceLegs(r, [up * (1 - back), [1.6, -1.4, 12], [-1.6, -1.2, -10]]);
        r.backArm = [q(-4 * up + 4 * back), q(-8 * up + 7 * back)];
        r.hairLift = turn > 0.1 && turn < 0.9 ? -1 : 0;
        if (up > 0.5 && back < 0.5) r.mouth = 'open';
      },
    };
  },
  // Spears from the air (in the air, at ~0.42): hanging, she points the staff down at them and
  // drives her free hand down beside it, the spears hurled down.
  msairspear(p) {
    const aim = soft(seg(p, 0, 0.3));
    const hurl = ease(seg(p, 0.34, 0.46));
    const open = soft(seg(p, 0.7, 1));
    return {
      weapon: lerp(40, 120, aim) + 20 * hurl - 50 * open, arm: lerp(40, 54, aim) - 10 * open, lift: 2 * aim,
      tilt: 0.1 * aim * (1 - open) + 0.1 * hurl * (1 - open),
      rig: (r) => {
        tuck(r);
        r.backArm = [q(lerp(0, -4, aim) + 7 * hurl * (1 - open)), q(lerp(-1, -6, aim) + 5 * hurl * (1 - open))];
        r.hairLift = -1;
        if (hurl > 0.3 && open < 0.5) strikeFace(r);
      },
    };
  },
  // Wave dive (out of a run): she dives forward through a wall of black water, arms and staff
  // stretched ahead, and comes up out of it into a crouch.
  msdash(p) {
    const dive = soft(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.5, 0.62)));
    const land = bump(p, 0.52, 0.86);
    const up = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(40, 92, dive) + 20 * land * (1 - up), arm: lerp(40, 58, dive) - 10 * up,
      lift: 6 * dive, lunge: 3 * dive, tilt: 0.3 * dive + 0.1 * land * (1 - up),
      rig: (r) => {
        if (dive > 0.3) {
          r.air = true;
          r.frontLeg = [q(-1 - 2 * dive), q(-2 * dive), -10];
          r.backLeg = [q(-3 - 2 * dive), q(-1.5 * dive), -20];
        } else {
          r.squat = q(2 * land * (1 - up));
          danceLegs(r, [land * (1 - up), [3.6, 0, 4], [-3.8, 0, -10]]);
        }
        r.backArm = [q(6 * dive - 3 * land + 3 * up), q(-6 * dive - 2 * land + 2 * up)];
        r.hairLift = dive > 0.3 ? -1 : land > 0.4 ? 1 : 0;
        if (land > 0.3 && up < 0.5) strikeFace(r);
      },
    };
  },

  // The Maelstrom's skills.
  // Tidal Lance (thrown at ~0.56): a long, heavy wind-up, the free hand drawn far back and the body
  // coiled low as the pressure builds, then the whole body uncoils into a lunging two-handed thrust
  // and the great lance tears out; she holds the lunge.
  mslance(p) {
    const coil = soft(seg(p, 0, 0.44));
    const drive = ease(seg(p, 0.46, 0.58));
    const back = soft(seg(p, 0.8, 1));
    const shiver = Math.sin(p * 60) * bump(p, 0.3, 0.46);
    return {
      weapon: lerp(lerp(40, 80, coil), 94, drive) + 2 * shiver - 34 * back, arm: lerp(lerp(40, 46, coil), 58, drive) - 12 * back,
      lunge: -3 * coil * (1 - drive) + 10 * drive * (1 - 0.6 * back), tilt: -0.1 * coil * (1 - drive) + 0.02 * shiver + 0.2 * drive * (1 - back),
      rig: (r) => {
        r.squat = q(2.2 * coil * (1 - drive) + 1 * drive * (1 - back));
        danceLegs(r, [coil * (1 - drive), [2.6, 0, 4], [-4.4, 0, -14]], [drive * (1 - back), [4.8, 0, 6], [-4.6, 0, -16]]);
        r.backArm = [q(lerp(lerp(0, -5, coil), 6, drive) - 6 * back), q(lerp(-1, -4, drive) + 3 * back)];
        r.hairLift = drive > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.44, 0.9));
        if (coil > 0.4 && drive < 0.3) r.eyes = 'half';
        if (drive > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Undertow (the vortex opens at ~0.3 and churns to ~0.9): she points the staff out at the spot,
  // then turns her free hand round and round in slow circles, holding it open while it drags and
  // shreds, and closes it to end.
  msundertow(p) {
    const point = soft(seg(p, 0, 0.24));
    const turn = seg(p, 0.24, 0.9);
    const a = turn * Math.PI * 4;
    const close = soft(seg(p, 0.88, 1));
    return {
      weapon: lerp(40, 84, point) - 30 * close, arm: lerp(40, 56, point) - 10 * close,
      lunge: 2 * point * (1 - close), tilt: 0.06 * point * (1 - close) + 0.02 * Math.sin(a),
      rig: (r) => {
        danceLegs(r, [point * (1 - close), [3, 0, 4], [-3.2, 0, -10]]);
        r.backArm = [q(lerp(0, 3 + 3 * Math.cos(a), point) * (1 - close)), q(lerp(-1, -4 + 2.5 * Math.sin(a), point) * (1 - close) - close)];
        r.hairLift = turn > 0 && close < 0.5 ? (Math.sin(a) > 0 ? -1 : 0) : 0;
        if (turn > 0.05 && close < 0.5) r.eyes = 'half';
      },
    };
  },
  // Hydro Cannon (the beam from ~0.4 to ~0.8): she drops into a wide braced stance, both arms on the
  // staff levelled like a cannon, fires, and is driven back along the floor by it, trembling.
  mscannon(p) {
    const set = soft(seg(p, 0, 0.32));
    const fire = ease(seg(p, 0.36, 0.42));
    const hold = seg(p, 0.42, 0.82);
    const shake = Math.sin(hold * Math.PI * 16) * bump(p, 0.42, 0.82);
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(40, 92, set) + 2 * shake - 32 * back, arm: lerp(40, 58, set) - 12 * back,
      lunge: -2 * set * (1 - fire) - 6 * hold * (1 - back), tilt: -0.08 * set * (1 - fire) + 0.04 * shake,
      rig: (r) => {
        r.squat = q(2.4 * set * (1 - back));
        danceLegs(r, [set * (1 - back), [4.6, 0, 4], [-4.8, 0, -14]]);
        r.backArm = [q(lerp(0, 7, set) - 7 * back), q(lerp(-1, -5, set) + 4 * back)];
        r.hairLift = fire > 0.5 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.4, 0.88));
        if (set > 0.4 && fire < 0.3) r.eyes = 'half';
        if (fire > 0.4 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Depth Charge (three bubbles at ~0.3, 0.42, 0.54): the staff held out, she flicks it three
  // times, each flick sending off a glowing charge, then snaps her fingers to set them off.
  mscharge(p) {
    const out = soft(seg(p, 0, 0.2)) * (1 - soft(seg(p, 0.84, 1)));
    const flicks = [0.3, 0.42, 0.54].reduce((n, at) => n + bump(p, at - 0.06, at + 0.04), 0);
    const snap = bump(p, 0.7, 0.84);
    return {
      weapon: lerp(40, 60, out) + 16 * flicks, arm: lerp(40, 54, out), lift: 1.2 * flicks, lunge: 1.5 * out,
      tilt: 0.04 * flicks + 0.06 * snap,
      rig: (r) => {
        danceLegs(r, [out, [2.4, 0, 2], [-2.6, 0, -6]]);
        r.backArm = [q(2 * out + 4 * snap), q(-2 * out - 6 * snap)];
        if (snap > 0.3) [r.eyes, r.mouth] = ['wink', 'grin'];
        else if (out > 0.4) r.eyes = 'half';
      },
    };
  },
  // Maelstrom (her finisher; the whirlpool opens at ~0.3 and tears until ~0.85): she rises off the
  // floor with the staff held up and her free hand raised, the sea turning under her into a giant
  // whirlpool; she hangs there turning slowly with it, then drives the staff down and it bursts.
  msfinale(p) {
    const rise = soft(seg(p, 0, 0.26));
    const turn = seg(p, 0.26, 0.82);
    const a = turn * Math.PI * 2;
    const down = ease(seg(p, 0.82, 0.9));
    const land = bump(p, 0.88, 1);
    return {
      weapon: lerp(lerp(40, 4, rise), 130, down) + 3 * Math.sin(a * 3) * (1 - down), arm: lerp(lerp(40, 58, rise), 48, down),
      lift: 12 * rise * (1 - down) + 1.5 * Math.sin(a * 2) * (1 - down), lunge: 4 * down, tilt: -0.14 * rise * (1 - down) + 0.04 * Math.sin(a) + 0.2 * down,
      turn: Math.cos(a) >= 0 ? 1 : -1,
      rig: (r) => {
        if (rise > 0.3 && down < 0.6) {
          r.air = true;
          r.frontLeg = [q(1.4), q(-2.4), 10];
          r.backLeg = [q(-1.4), q(-1.6), -12];
        } else {
          r.squat = q(2.4 * land);
          danceLegs(r, [down, [4.4, 0, 6], [-4.4, 0, -12]]);
        }
        r.backArm = [q(lerp(lerp(0, -4, rise), -5, down)), q(lerp(lerp(-1, -11, rise), -2, down))];
        r.hairLift = rise > 0.3 && down < 0.5 ? -1 : land > 0.3 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.9));
        if (turn > 0 && down < 0.2) r.eyes = 'half';
        if (down > 0.3) r.mouth = 'grit';
      },
    };
  },
  // Her versions of the Tide Mage's skills.
  // Abyss Shell (Bubble Shield): she draws the staff in and crosses her free arm over it, head bowed,
  // then throws both open and the dark shell closes round them.
  msshell(p) {
    const fold = soft(seg(p, 0, 0.32));
    const open = ease(seg(p, 0.36, 0.52));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 12, fold), 30, open) + 10 * back, arm: lerp(lerp(40, 28, fold), 50, open), lift: 2 * open * (1 - back),
      tilt: 0.1 * fold * (1 - open) - 0.05 * open * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * fold * (1 - open));
        danceLegs(r, [open * (1 - back), [2.4, 0, 4], [-2.6, 0, -6]]);
        r.backArm = [q(lerp(lerp(0, 5, fold), -6, open) + 6 * back), q(lerp(-1, -3, open) + 2 * back)];
        if (fold > 0.4 && open < 0.3) r.eyes = 'half';
        else if (open > 0.3 && back < 0.6) r.mouth = 'o';
      },
    };
  },
  // Glowing Pool (Tide Pool): she drives the staff's foot into the floor and kneels on one knee beside
  // it, her free hand flat on the floor, and the glowing water spreads out from under her palm.
  mspool(p) {
    const drive = ease(seg(p, 0.12, 0.34));
    const kneel = soft(seg(p, 0.3, 0.5));
    const up = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(40, 10, drive) + 20 * up, arm: lerp(40, 30, drive) + 6 * up, lunge: 1 * kneel * (1 - up),
      tilt: 0.08 * kneel * (1 - up),
      rig: (r) => {
        r.squat = q(2.6 * kneel * (1 - up));
        danceLegs(r, [kneel * (1 - up), [2.8, 0, 6], [-2.6, 0, -20]]);
        r.backArm = [q(lerp(0, 4, kneel) * (1 - up)), q(lerp(-1, 4, kneel) * (1 - up))];
        if (kneel > 0.4 && up < 0.5) r.eyes = 'half';
      },
    };
  },
  // Black Current (Riptide): the staff swept round in a wide low circle at her feet, the current
  // dragging them in, then she stamps and the black water bursts up where they've gathered.
  msriptide(p) {
    const sweep = seg(p, 0.04, 0.5);
    const a = soft(sweep) * Math.PI * 2;
    const stamp = ease(seg(p, 0.56, 0.68));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: 110 + 30 * Math.sin(a) * (1 - stamp) - 60 * stamp * (1 - back) - 40 * back, arm: 40 + 10 * Math.cos(a) * (1 - stamp) + 10 * stamp - 10 * back,
      lunge: 2 * Math.sin(a) * (1 - stamp) + 3 * stamp * (1 - back), tilt: 0.06 * Math.sin(a) * (1 - stamp) + 0.12 * stamp * (1 - back),
      rig: (r) => {
        r.squat = q(1.4 * (1 - stamp) * soft(seg(p, 0, 0.2)) + 2.2 * stamp * (1 - back));
        danceLegs(r, [soft(seg(p, 0, 0.2)) * (1 - back), [3.6, 0, 4], [-3.8, 0, -12]]);
        r.backArm = [q(-3 + 3 * Math.cos(a + 1) * (1 - stamp) + 6 * stamp - 3 * back), q(-2 + 2 * Math.sin(a + 1) * (1 - stamp) - 2 * stamp + 3 * back)];
        if (stamp > 0.3 && back < 0.5) r.mouth = 'grit';
      },
    };
  },
  // Black Wave (Tidal Wave): she sinks low with both arms drawn down and back, then heaves them up and
  // out, and a wave of black water rises out of the floor and rolls on.
  msblack(p) {
    const sink = soft(seg(p, 0, 0.36));
    const heave = ease(seg(p, 0.38, 0.58));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 120, sink), 70, heave) - 30 * back, arm: lerp(lerp(40, 22, sink), 58, heave) - 14 * back,
      lift: 2 * heave * (1 - back), lunge: -2 * sink * (1 - heave) + 6 * heave * (1 - 0.6 * back), tilt: 0.1 * sink * (1 - heave) - 0.08 * heave * (1 - back),
      rig: (r) => {
        r.squat = q(2.6 * sink * (1 - heave));
        danceLegs(r, [sink * (1 - heave), [3.2, 0, 4], [-4, 0, -14]], [heave * (1 - back), [3.4, -1.2, 12], [-3.6, -0.6, -14]]);
        r.backArm = [q(lerp(lerp(0, 2, sink), -5, heave) + 5 * back), q(lerp(lerp(-1, 3, sink), -9, heave) + 8 * back)];
        r.hairLift = heave > 0.3 && back < 0.5 ? -1 : 0;
        if (heave > 0.3 && back < 0.5) strikeFace(r);
      },
    };
  },
  // Deep Flow (Flow): she breathes in slowly, eyes closed, glowing motes rising round her, and opens
  // her eyes with a sharp turn of the staff.
  msflow(p) {
    const breathe = soft(seg(p, 0, 0.6));
    const snap = ease(seg(p, 0.6, 0.7));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(40, 20, breathe) + 60 * snap * (1 - back), arm: lerp(40, 34, breathe) + 16 * snap * (1 - back), lift: 2 * breathe * (1 - snap),
      tilt: -0.04 * breathe * (1 - snap) + 0.08 * snap * (1 - back),
      rig: (r) => {
        danceLegs(r, [breathe * (1 - back), [1.6, 0, 2], [-1.8, 0, -4]]);
        r.backArm = [q(2 * breathe * (1 - snap) - 3 * snap * (1 - back)), q(-3 * breathe * (1 - snap) - 3 * snap * (1 - back))];
        if (breathe > 0.2 && snap < 0.3) r.eyes = 'blink';
        else if (snap > 0.3 && back < 0.6) r.mouth = 'grin';
      },
    };
  },
  // Black Tide (Great Wave): she rises on a black swell with the staff held up and both arms raised as
  // the dark sea towers behind her, holds it, then brings everything down and it breaks.
  msblacktide(p) {
    const rise = soft(seg(p, 0, 0.36));
    const hold = seg(p, 0.36, 0.54);
    const glow = Math.sin(hold * Math.PI * 6) * bump(p, 0.36, 0.54);
    const down = ease(seg(p, 0.54, 0.66));
    const land = bump(p, 0.64, 0.92);
    const up = soft(seg(p, 0.86, 1));
    return {
      weapon: lerp(lerp(40, 4, rise) + 2 * glow, 128, down) - 40 * up, arm: lerp(lerp(40, 58, rise), 56, down) - 12 * up,
      lift: 9 * rise * (1 - down) + 1.5 * hold * (1 - down), lunge: -2 * rise * (1 - down) + 9 * down * (1 - 0.5 * up),
      tilt: -0.16 * rise * (1 - down) + 0.02 * glow + 0.26 * down * (1 - 0.8 * up),
      rig: (r) => {
        if (rise > 0.3 && down < 0.6) {
          r.air = true;
          r.frontLeg = [q(1.6), q(-2.4), 10];
          r.backLeg = [q(-1.6), q(-1.6), -12];
        } else {
          r.squat = q(2.6 * land * (1 - up));
          danceLegs(r, [down * (1 - up), [4.6, 0, 6], [-4.6, 0, -12]]);
        }
        r.backArm = [q(lerp(lerp(0, -5, rise), -6, down) + 6 * up), q(lerp(lerp(-1, -11, rise), -3, down) + 3 * up)];
        r.hairLift = rise > 0.3 && down < 0.4 ? -1 : land > 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.6) + 3 * bump(p, 0.6, 0.95));
        if (hold > 0 && down < 0.2) r.eyes = 'half';
        if (down > 0.2 && up < 0.5) r.mouth = 'grit';
      },
    };
  },

  // ---------- The Tidecaller (docs/design/tidecaller.md) ----------
  // The mage the moon answers: graceful and flowing, sung rather than hurled. She sways, turns and
  // conducts the water with long sweeping gestures, up on her toes, the free hand as much a part of
  // every spell as the staff; the staff stays ahead of her, its head never across her face.
  // Pearl (opener, at ~0.48): a little turn of the wrist draws the staff's head back in a soft loop,
  // then a flick sends a pearl of water spinning off it, her free hand opening after it.
  tcpearl(p) {
    const loop = soft(seg(p, 0, 0.42));
    const a = loop * Math.PI * 1.4;
    const flick = ease(seg(p, 0.42, 0.52));
    const back = soft(seg(p, 0.7, 1));
    return {
      weapon: 50 + 16 * Math.sin(a) * (1 - flick) + 36 * flick - 36 * back, arm: 44 + 6 * Math.sin(a + 0.6) * (1 - flick) + 10 * flick - 10 * back,
      lift: 1.2 * bump(p, 0.3, 0.6), lunge: 2.5 * flick * (1 - back), tilt: -0.04 * loop * (1 - flick) + 0.08 * flick * (1 - back),
      rig: (r) => {
        danceLegs(r, [loop * (1 - flick), [2.4, -0.4, 2], [-2.6, 0, -6]], [flick * (1 - back), [3.4, -0.6, 4], [-3.2, 0, -10]]);
        r.backArm = [q(lerp(-1, -3, loop) * (1 - flick) + 5 * flick * (1 - back)), q(lerp(-1, -3, loop) * (1 - flick) - 2 * flick * (1 - back))];
        r.hairLift = flick > 0.3 && back < 0.4 ? -1 : 0;
        if (loop > 0.3 && flick < 0.2) r.eyes = 'half';
        if (flick > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Ribbon (second, at ~0.5): a dancer's turn on the spot, the staff swept round low to high so a
  // ribbon of water follows its head in a long S through them.
  tcribbon(p) {
    const wind = soft(seg(p, 0, 0.3));
    const sweep = ease(seg(p, 0.32, 0.56));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(40, 124, wind), 40, sweep) + 10 * back, arm: lerp(lerp(40, 30, wind), 58, sweep) - 14 * back,
      lift: 1.6 * bump(p, 0.3, 0.62), lunge: -1 * wind + 4 * sweep * (1 - 0.6 * back), tilt: 0.06 * wind * (1 - sweep) - 0.08 * sweep * (1 - back),
      turn: wind > 0.5 && sweep < 0.35 ? -1 : 1,
      rig: (r) => {
        danceLegs(r, [wind * (1 - sweep), [2, -0.8, 2], [-3, 0, -8]], [sweep * (1 - back), [3.8, -0.4, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, 4, wind), -5, sweep) + 5 * back), q(lerp(lerp(-1, 1, wind), -4, sweep) + 3 * back)];
        r.hairLift = sweep > 0.2 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.3, 0.7));
        if (sweep > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Pillar of moonlight (finisher, at ~0.56): she raises the staff high and lifts onto her toes, her
  // free hand rising open to the sky as if calling the moon, then draws both down and the light
  // falls on them.
  tcpillar(p) {
    const call = soft(seg(p, 0, 0.4));
    const hold = bump(p, 0.36, 0.56);
    const fall = ease(seg(p, 0.5, 0.62));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 10, call), 70, fall) - 30 * back, arm: lerp(lerp(40, 60, call), 52, fall) - 12 * back,
      lift: 4 * call * (1 - fall) + 1.4 * hold, lunge: 3 * fall * (1 - back), tilt: -0.1 * call * (1 - fall) + 0.1 * fall * (1 - back),
      rig: (r) => {
        r.squat = q(1.4 * fall * (1 - back));
        danceLegs(r, [call * (1 - fall), [1.6, -1.6, 2], [-1.8, -1.4, -4]], [fall * (1 - back), [3.8, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -4, call), -4, fall) + 4 * back * fall), q(lerp(lerp(-1, -12, call), -2, fall) + 1 * back)];
        r.hairLift = call > 0.4 && fall < 0.3 ? -1 : fall > 0.4 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.2, 0.7));
        if (call > 0.4 && fall < 0.3) r.eyes = 'blink';
        else if (fall > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Skipping shells (opener, two at ~0.46 and ~0.62): a low sidearm skim, like skipping stones on
  // the sea, the staff swept flat along the floor twice.
  tcshell(p) {
    const low = soft(seg(p, 0, 0.3));
    const a = ease(seg(p, 0.36, 0.48));
    const b = ease(seg(p, 0.54, 0.64));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(40, 112, low), 96, a) + 10 * bump(p, 0.48, 0.56) - 4 * b - 50 * back, arm: lerp(lerp(40, 34, low), 54, a) - 14 * back,
      lunge: 2 * a + 1.5 * b * (1 - back) - 1.5 * back * a, tilt: 0.12 * low * (1 - back),
      rig: (r) => {
        r.squat = q(2 * low * (1 - back));
        danceLegs(r, [low * (1 - back), [3.6, 0, 6], [-3.4, 0, -12]]);
        r.backArm = [q(lerp(0, -4, low) * (1 - back)), q(lerp(-1, 2, low) * (1 - back))];
        if ((a > 0.3 && a < 1) || (b > 0.3 && back < 0.5)) r.mouth = 'o';
      },
    };
  },
  // Shower of drops (opener, at ~0.36-0.64): she spins the staff's head in a little circle over them
  // like stirring a cloud, the drops falling, her free hand raised palm down.
  tcdrops(p) {
    const up = soft(seg(p, 0, 0.26)) * (1 - soft(seg(p, 0.78, 1)));
    const a = seg(p, 0.2, 0.7) * Math.PI * 4;
    return {
      weapon: lerp(40, 54, up) + 10 * Math.sin(a) * up, arm: lerp(40, 62, up) + 4 * Math.cos(a) * up,
      lift: 1.6 * up, lunge: 1.5 * up, tilt: -0.04 * up,
      rig: (r) => {
        danceLegs(r, [up, [2.2, -0.8, 2], [-2.4, -0.4, -4]]);
        r.backArm = [q(lerp(0, -3, up)), q(lerp(-1, -8, up))];
        if (up > 0.5) r.eyes = 'half';
      },
    };
  },
  // Crescent wave (second, at ~0.46): the staff drawn across her in a wide arc from high behind to
  // low ahead, the crescent of water left by its head rolling off.
  tccrescent(p) {
    const rise = soft(seg(p, 0, 0.32));
    const cut = ease(seg(p, 0.34, 0.5));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(40, 8, rise), 120, cut) - 70 * back, arm: lerp(lerp(40, 58, rise), 46, cut) - 6 * back,
      lift: 2 * rise * (1 - cut), lunge: -1 * rise + 5 * cut * (1 - 0.6 * back), tilt: -0.08 * rise * (1 - cut) + 0.12 * cut * (1 - back),
      rig: (r) => {
        r.squat = q(1.4 * cut * (1 - back));
        danceLegs(r, [rise * (1 - cut), [1.8, -1.2, 2], [-2.4, -0.6, -6]], [cut * (1 - back), [4, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -5, rise), -4, cut) + 4 * back), q(lerp(lerp(-1, -6, rise), 1, cut) - 2 * back)];
        r.hairLift = cut > 0.3 && back < 0.4 ? 1 : rise > 0.4 ? -1 : 0;
        if (cut > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Chain of bubbles (second, three at ~0.3, 0.44, 0.58): she blows across her open palm and taps
  // the staff's head three times as the bubbles string out from it.
  tcchain(p) {
    const up = soft(seg(p, 0, 0.22)) * (1 - soft(seg(p, 0.76, 1)));
    const taps = bump(p, 0.24, 0.34) + bump(p, 0.38, 0.48) + bump(p, 0.52, 0.62);
    return {
      weapon: lerp(40, 70, up) + 5 * taps, arm: lerp(40, 52, up) + 2 * taps,
      lunge: 1.2 * up + 0.6 * taps, tilt: 0.03 * up + 0.02 * taps,
      rig: (r) => {
        danceLegs(r, [up, [2.4, -0.6, 2], [-2.4, 0, -6]]);
        r.backArm = [q(lerp(0, 5, up)), q(lerp(-1, -6, up))];
        if (up > 0.4) r.mouth = 'o';
      },
    };
  },
  // Rising spring (finisher, at ~0.52): she sinks low with the staff's foot to the floor, then sweeps
  // it up in one long lift, rising onto her toes, and the spring wells up under them.
  tcspring(p) {
    const sink = soft(seg(p, 0, 0.34));
    const lift = ease(seg(p, 0.38, 0.56));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 120, sink), 20, lift) + 20 * back, arm: lerp(lerp(40, 28, sink), 62, lift) - 20 * back,
      lift: 3 * lift * (1 - back), lunge: 1 * sink + 2 * lift * (1 - back), tilt: 0.1 * sink * (1 - lift) - 0.1 * lift * (1 - back),
      rig: (r) => {
        r.squat = q(2.8 * sink * (1 - lift));
        danceLegs(r, [sink * (1 - lift), [3.4, 0, 6], [-3.4, 0, -16]], [lift * (1 - back), [1.8, -1.4, 2], [-2, -1.2, -4]]);
        r.backArm = [q(lerp(lerp(0, 3, sink), -6, lift) + 6 * back), q(lerp(lerp(-1, 3, sink), -11, lift) + 10 * back)];
        r.hairLift = lift > 0.3 && back < 0.4 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.4, 0.8));
        if (sink > 0.4 && lift < 0.2) r.eyes = 'half';
        if (lift > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Great crescent wave (finisher, at ~0.56): a full turn, the staff carried round her at arm's
  // length, and she comes out of it sweeping the great crescent off along the floor.
  tcwave(p) {
    const turn = seg(p, 0.08, 0.5);
    const a = soft(turn) * Math.PI * 2;
    const send = ease(seg(p, 0.5, 0.6));
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: 60 + 30 * Math.sin(a) * (1 - send) + 40 * send - 40 * back, arm: 46 + 8 * Math.cos(a) * (1 - send) + 10 * send - 14 * back,
      lift: 2 * Math.sin(Math.PI * turn), lunge: 5 * send * (1 - 0.6 * back), tilt: 0.05 * Math.sin(a) * (1 - send) + 0.12 * send * (1 - back),
      turn: Math.cos(a) >= 0 || send > 0 ? 1 : -1,
      rig: (r) => {
        r.squat = q(1.6 * send * (1 - back));
        danceLegs(r, [Math.sin(Math.PI * turn), [1.8, -1, 2], [-2.2, -0.6, -6]], [send * (1 - back), [4.2, 0, 6], [-3.8, 0, -12]]);
        r.backArm = [q(-4 * Math.sin(Math.PI * turn) - 4 * send * (1 - back)), q(-4 * Math.sin(Math.PI * turn) - 1 * send)];
        r.hairLift = turn > 0.1 && send < 0.5 ? -1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.08, 0.7));
        if (turn > 0.3 && send < 0.2) r.eyes = 'half';
        if (send > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Command moves. Up + attack: she reaches up under whatever flies and the spring follows her hand.
  tcrise(p) {
    const sink = soft(seg(p, 0, 0.3));
    const up = ease(seg(p, 0.34, 0.48));
    const back = soft(seg(p, 0.72, 1));
    return {
      weapon: lerp(lerp(40, 70, sink), 10, up) + 34 * back, arm: lerp(lerp(40, 34, sink), 64, up) - 24 * back,
      lift: 4 * up * (1 - back), lunge: 1.5 * up, tilt: 0.06 * sink * (1 - up) - 0.12 * up * (1 - back),
      rig: (r) => {
        r.squat = q(2.2 * sink * (1 - up));
        danceLegs(r, [sink * (1 - up), [3, 0, 4], [-3, 0, -12]], [up * (1 - back), [1.6, -1.6, 2], [-1.8, -1.4, -4]]);
        r.backArm = [q(lerp(0, -6, up) + 6 * back), q(lerp(lerp(-1, 2, sink), -12, up) + 10 * back)];
        r.hairLift = up > 0.3 && back < 0.5 ? -1 : 0;
        if (up > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // In the air: she hangs with the staff held out and down, stirring, and the drops rain from it.
  tcairdrops(p) {
    const out = soft(seg(p, 0, 0.3)) * (1 - soft(seg(p, 0.8, 1)));
    const a = seg(p, 0.2, 0.74) * Math.PI * 4;
    return {
      weapon: lerp(40, 128, out) + 8 * Math.sin(a) * out, arm: lerp(40, 40, out) + 4 * Math.cos(a) * out,
      lunge: 1 * out, tilt: 0.12 * out,
      rig: (r) => {
        r.air = true;
        r.frontLeg = [q(1.6), q(-2.6), 10];
        r.backLeg = [q(-1.4), q(-1.8), -14];
        r.backArm = [q(lerp(0, -4, out)), q(lerp(-1, -5, out))];
        r.hairLift = -1;
        if (out > 0.4) r.eyes = 'half';
      },
    };
  },
  // Out of a run: she glides in on a ribbon of foam, one foot trailed, the staff swept back, then
  // swings it through as she lands.
  tcglide(p) {
    const glide = soft(seg(p, 0, 0.22)) * (1 - ease(seg(p, 0.46, 0.56)));
    const swing = ease(seg(p, 0.44, 0.56));
    const back = soft(seg(p, 0.74, 1));
    return {
      weapon: lerp(lerp(40, 130, glide), 60, swing) - 20 * back, arm: lerp(lerp(40, 32, glide), 56, swing) - 14 * back,
      lift: 2.4 * glide, lunge: 3 * glide + 4 * swing * (1 - back), tilt: 0.16 * glide + 0.08 * swing * (1 - back),
      rig: (r) => {
        if (glide > 0.3) {
          r.frontLeg = [q(2.4), q(-0.4), 6];
          r.backLeg = [q(-5), q(-2.2), -24];
        } else danceLegs(r, [swing * (1 - back), [3.8, 0, 6], [-3.6, 0, -12]]);
        r.backArm = [q(lerp(0, -6, glide) * (1 - swing) + 4 * swing * (1 - back)), q(lerp(-1, -6, glide) * (1 - swing) - 2 * swing * (1 - back))];
        r.hairLift = glide > 0.3 ? -1 : 0;
        r.cape = Math.round(-5 * glide);
        if (glide > 0.4) r.mouth = 'cat';
        else if (swing > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // ---------- Her skills ----------
  // Healing Rain: she lifts the staff high and turns its head in a slow circle overhead, her free
  // hand held up palm to the sky, and the rain cloud gathers over the party.
  tcrain(p) {
    const up = soft(seg(p, 0, 0.3)) * (1 - soft(seg(p, 0.8, 1)));
    const a = seg(p, 0.24, 0.8) * Math.PI * 2;
    return {
      weapon: lerp(40, 16, up) + 10 * Math.sin(a) * up, arm: lerp(40, 62, up) + 3 * Math.cos(a) * up,
      lift: 2 * up + 1 * Math.sin(a) * up, tilt: -0.08 * up,
      rig: (r) => {
        danceLegs(r, [up, [1.8, -1.2, 2], [-2, -1, -4]]);
        r.backArm = [q(lerp(0, -5, up)), q(lerp(-1, -11, up))];
        r.hairLift = up > 0.5 ? -1 : 0;
        if (up > 0.4) r.eyes = 'blink';
        if (up > 0.6) r.mouth = 'cat';
      },
    };
  },
  // Spring Surge: she draws both hands in to her heart, head bowed, then throws her arms wide as she
  // rises onto her toes, and the spring bursts up round her.
  tcsurge(p) {
    const gather = soft(seg(p, 0, 0.36));
    const open = ease(seg(p, 0.4, 0.54));
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(lerp(40, 14, gather), 70, open) - 30 * back, arm: lerp(lerp(40, 26, gather), 60, open) - 20 * back,
      lift: 4 * open * (1 - back), tilt: 0.1 * gather * (1 - open) - 0.08 * open * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * gather * (1 - open));
        danceLegs(r, [open * (1 - back), [1.6, -1.6, 2], [-1.8, -1.4, -4]]);
        r.backArm = [q(lerp(lerp(0, 5, gather), -6, open) + 6 * back), q(lerp(lerp(-1, -3, gather), -8, open) + 7 * back)];
        r.hairLift = open > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.4, 0.8));
        if (gather > 0.4 && open < 0.3) r.eyes = 'blink';
        else if (open > 0.3 && back < 0.6) r.mouth = 'cat';
      },
    };
  },
  // Moon Blessing: she stands the staff upright before her, bows her head over her free hand on her
  // heart, then lifts her face and the hand opens to the party.
  tcbless(p) {
    const bow = soft(seg(p, 0, 0.4));
    const lift = ease(seg(p, 0.44, 0.62));
    const back = soft(seg(p, 0.82, 1));
    return {
      weapon: lerp(40, 14, bow) + 26 * back, arm: lerp(40, 34, bow) + 6 * lift * (1 - back),
      lift: 1.5 * lift * (1 - back), tilt: 0.1 * bow * (1 - lift) - 0.04 * lift * (1 - back),
      rig: (r) => {
        danceLegs(r, [bow * (1 - back), [1.8, 0, 2], [-2, 0, -4]]);
        r.backArm = [q(lerp(lerp(0, 5, bow), -2, lift) + 2 * back), q(lerp(lerp(-1, -4, bow), -7, lift) + 6 * back)];
        if (bow > 0.4 && lift < 0.4) r.eyes = 'blink';
        else if (lift > 0.4 && back < 0.6) r.mouth = 'cat';
      },
    };
  },
  // Tide's Return: she kneels and reaches her free hand out low over the fallen, then rises slowly,
  // lifting the hand, and they come up with it.
  tcreturn(p) {
    const kneel = soft(seg(p, 0, 0.3));
    const rise = soft(seg(p, 0.46, 0.82));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(40, 20, kneel) + 10 * rise, arm: lerp(40, 30, kneel) + 10 * rise * (1 - back),
      lift: 2 * rise * (1 - back), lunge: 2 * kneel * (1 - rise), tilt: 0.14 * kneel * (1 - rise) - 0.06 * rise * (1 - back),
      rig: (r) => {
        r.squat = q(3 * kneel * (1 - rise));
        danceLegs(r, [kneel * (1 - rise), [3, 0, 6], [-2.6, 0, -22]], [rise * (1 - back), [1.8, -1, 2], [-2, -0.8, -4]]);
        r.backArm = [q(lerp(lerp(0, 6, kneel), -4, rise) + 4 * back), q(lerp(lerp(-1, 2, kneel), -10, rise) + 9 * back)];
        r.hairLift = rise > 0.4 && back < 0.5 ? -1 : 0;
        if (kneel > 0.4 && rise < 0.3) r.eyes = 'blink';
        else if (rise > 0.5 && back < 0.6) r.mouth = 'cat';
      },
    };
  },
  // Moonfall: her free hand draws a crescent in the air over them, then she pulls it down hard and
  // drives the staff's head after it.
  tcmoonfall(p) {
    const draw = seg(p, 0.06, 0.46);
    const a = soft(draw) * Math.PI;
    const pull = ease(seg(p, 0.48, 0.6));
    const back = soft(seg(p, 0.78, 1));
    return {
      weapon: lerp(40, 30, soft(draw)) + 80 * pull - 70 * back, arm: lerp(40, 54, soft(draw)) - 6 * pull - 6 * back,
      lift: 2.4 * Math.sin(a) * (1 - pull), lunge: 4 * pull * (1 - 0.6 * back), tilt: -0.06 * Math.sin(a) * (1 - pull) + 0.14 * pull * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * pull * (1 - back));
        danceLegs(r, [soft(draw) * (1 - pull), [2, -1, 2], [-2.4, -0.6, -6]], [pull * (1 - back), [4.2, 0, 6], [-3.8, 0, -12]]);
        r.backArm = [q(lerp(0, -5 - 2 * Math.cos(a), Math.min(1, draw * 3)) * (1 - pull) + 3 * pull * (1 - back)), q(lerp(-1, -9 - 3 * Math.sin(a), Math.min(1, draw * 3)) * (1 - pull) + 2 * pull * (1 - back))];
        r.hairLift = pull > 0.3 && back < 0.4 ? 1 : draw > 0.2 ? -1 : 0;
        if (draw > 0.2 && pull < 0.2) r.eyes = 'half';
        if (pull > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  // Moon Tide (finisher): she rises off the floor with the staff held high as the moon climbs behind
  // her, turns slowly with both arms open as the tide rises, then sweeps the staff round and down
  // and it floods the screen.
  tcmoontide(p) {
    const rise = soft(seg(p, 0, 0.3));
    const turn = seg(p, 0.3, 0.8);
    const a = turn * Math.PI * 2;
    const sweep = ease(seg(p, 0.8, 0.9));
    const land = bump(p, 0.88, 1);
    return {
      weapon: lerp(lerp(40, 12, rise), 110, sweep) + 4 * Math.sin(a * 2) * (1 - sweep), arm: lerp(lerp(40, 62, rise), 50, sweep),
      lift: 14 * rise * (1 - sweep) + 2 * Math.sin(a) * (1 - sweep), lunge: 4 * sweep, tilt: -0.12 * rise * (1 - sweep) + 0.16 * sweep,
      turn: Math.cos(a) >= 0 ? 1 : -1,
      rig: (r) => {
        if (rise > 0.3 && sweep < 0.6) {
          r.air = true;
          r.frontLeg = [q(1.2), q(-2.2), 8];
          r.backLeg = [q(-1.6), q(-1.2), -10];
        } else {
          r.squat = q(2 * land);
          danceLegs(r, [sweep, [4, 0, 6], [-4, 0, -12]]);
        }
        r.backArm = [q(lerp(lerp(0, -6, rise), -4, sweep)), q(lerp(lerp(-1, -9, rise), -2, sweep))];
        r.hairLift = rise > 0.3 && sweep < 0.5 ? -1 : land > 0.3 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.9));
        if (turn > 0 && sweep < 0.2) r.eyes = 'blink';
        if (sweep > 0.3) r.mouth = 'o';
      },
    };
  },
  // Her versions of the Tide Mage's skills.
  // Pearl Shell (Bubble Shield): she cups both hands round the staff's head as if holding a pearl,
  // then lets it go upward and the shell opens round them.
  tcpearlshell(p) {
    const cup = soft(seg(p, 0, 0.34));
    const release = ease(seg(p, 0.38, 0.54));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 30, cup), 14, release) + 26 * back, arm: lerp(lerp(40, 36, cup), 58, release) - 18 * back,
      lift: 2 * release * (1 - back), tilt: 0.06 * cup * (1 - release) - 0.06 * release * (1 - back),
      rig: (r) => {
        danceLegs(r, [release * (1 - back), [1.8, -1.2, 2], [-2, -1, -4]]);
        r.backArm = [q(lerp(lerp(0, 5, cup), -5, release) + 5 * back), q(lerp(lerp(-1, -1, cup), -10, release) + 9 * back)];
        if (cup > 0.4 && release < 0.3) r.eyes = 'half';
        else if (release > 0.3 && back < 0.6) r.mouth = 'cat';
      },
    };
  },
  // Moon Pool (Tide Pool): she sets the staff's foot down and draws a slow circle on the floor
  // round her with it, turning on the spot, and the moonlit pool spreads where it's drawn.
  tcmoonpool(p) {
    const set = soft(seg(p, 0, 0.2));
    const a = soft(seg(p, 0.2, 0.76)) * Math.PI * 2;
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(40, 118, set) - 6 * Math.sin(a) * (1 - back) - 78 * back, arm: lerp(40, 34, set) + 2 * Math.cos(a) + 6 * back,
      lunge: 1 * set * (1 - back), tilt: 0.08 * set * (1 - back),
      turn: Math.cos(a) >= 0 || back > 0 ? 1 : -1,
      rig: (r) => {
        r.squat = q(1.4 * set * (1 - back));
        danceLegs(r, [set * (1 - back), [2.8, 0, 4], [-2.8, 0, -8]]);
        r.backArm = [q(lerp(0, -4, set) * (1 - back)), q(lerp(-1, -5, set) * (1 - back))];
        if (set > 0.5 && back < 0.5) r.eyes = 'half';
      },
    };
  },
  // Moon Pull (Riptide): she sweeps her free hand round low and draws it in like reeling a net, the
  // current pulling them close, then lifts the staff and brings the spring up under them.
  tcpull(p) {
    const reach = soft(seg(p, 0, 0.22));
    const reel = soft(seg(p, 0.22, 0.48));
    const up = ease(seg(p, 0.54, 0.68));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(40, 70, reach) - 40 * up + 30 * back, arm: lerp(40, 46, reach) + 16 * up * (1 - back),
      lift: 3 * up * (1 - back), lunge: 2 * reach * (1 - reel) - 1 * reel + 2 * up * (1 - back), tilt: 0.1 * reach * (1 - reel) - 0.06 * reel - 0.06 * up * (1 - back),
      rig: (r) => {
        r.squat = q(1.8 * reach * (1 - up));
        danceLegs(r, [reach * (1 - up), [3.4, 0, 6], [-3, 0, -10]], [up * (1 - back), [1.8, -1.4, 2], [-2, -1.2, -4]]);
        r.backArm = [q(lerp(lerp(0, 7, reach), 1, reel) * (1 - up) - 4 * up * (1 - back)), q(lerp(lerp(-1, 1, reach), -3, reel) * (1 - up) - 9 * up * (1 - back))];
        r.hairLift = up > 0.3 && back < 0.5 ? -1 : 0;
        if (reel > 0.3 && up < 0.3) r.mouth = 'grit';
        else if (up > 0.3 && back < 0.6) r.mouth = 'o';
      },
    };
  },
  // Silver Wave (Tidal Wave): she sways back with the staff low behind her, then rises in one long
  // lift and sweeps it forward, and the silver wave rears up off the floor.
  tcsilverwave(p) {
    const sway = soft(seg(p, 0, 0.4));
    const lift = ease(seg(p, 0.44, 0.62));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(lerp(40, 130, sway), 64, lift) - 24 * back, arm: lerp(lerp(40, 28, sway), 60, lift) - 20 * back,
      lift: 3 * lift * (1 - back), lunge: -2 * sway * (1 - lift) + 4 * lift * (1 - back), tilt: 0.1 * sway * (1 - lift) - 0.1 * lift * (1 - back),
      rig: (r) => {
        r.squat = q(2.4 * sway * (1 - lift));
        danceLegs(r, [sway * (1 - lift), [3, 0, 6], [-3.4, 0, -14]], [lift * (1 - back), [1.8, -1.4, 2], [-2, -1.2, -4]]);
        r.backArm = [q(lerp(lerp(0, 3, sway), -5, lift) + 5 * back), q(lerp(lerp(-1, 2, sway), -10, lift) + 9 * back)];
        r.hairLift = lift > 0.3 && back < 0.5 ? -1 : 0;
        r.cape = Math.round(-4 * bump(p, 0.44, 0.84));
        if (sway > 0.4 && lift < 0.2) r.eyes = 'half';
        if (lift > 0.3 && back < 0.6) r.mouth = 'o';
      },
    };
  },
  // Lunar Flow (Flow): she turns the staff slowly before her face-up palm, eyes closed, a glint
  // running along it, then opens her eyes and gives it a bright twirl.
  tcflow(p) {
    const hold = soft(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.56, 0.66)));
    const twirl = ease(seg(p, 0.56, 0.7));
    const back = soft(seg(p, 0.8, 1));
    return {
      weapon: lerp(40, 30, hold) + 60 * twirl * (1 - back) + 0 * back, arm: lerp(40, 50, hold) + 6 * twirl * (1 - back),
      lift: 1.2 * hold + 2 * twirl * (1 - back), tilt: 0.04 * hold - 0.04 * twirl * (1 - back),
      rig: (r) => {
        danceLegs(r, [Math.max(hold, twirl * (1 - back)), [1.8, -0.8, 2], [-2, -0.6, -4]]);
        r.backArm = [q(lerp(0, 4, hold) - 4 * twirl * (1 - back)), q(lerp(-1, -5, hold) - 3 * twirl * (1 - back))];
        if (hold > 0.4) r.eyes = 'blink';
        else if (twirl > 0.3 && back < 0.6) r.mouth = 'cat';
      },
    };
  },
  // Silver Tide (Great Wave): she rises on the silver swell with the staff high and the moon behind
  // her, holds it as it towers, and sweeps it down.
  tcsilver(p) {
    const rise = soft(seg(p, 0, 0.36));
    const hold = bump(p, 0.32, 0.62);
    const down = ease(seg(p, 0.58, 0.7));
    const back = soft(seg(p, 0.84, 1));
    return {
      weapon: lerp(lerp(40, 10, rise), 116, down) - 50 * back, arm: lerp(lerp(40, 62, rise), 50, down) - 8 * back,
      lift: 10 * rise * (1 - down) + 1.5 * hold, lunge: 4 * down * (1 - 0.6 * back), tilt: -0.1 * rise * (1 - down) + 0.16 * down * (1 - back),
      rig: (r) => {
        if (rise > 0.3 && down < 0.6) {
          r.air = true;
          r.frontLeg = [q(1.4), q(-2.2), 8];
          r.backLeg = [q(-1.6), q(-1.4), -10];
        } else danceLegs(r, [down * (1 - back), [4, 0, 6], [-4, 0, -12]]);
        r.backArm = [q(lerp(lerp(0, -6, rise), -3, down) + 3 * back), q(lerp(lerp(-1, -10, rise), -2, down) + 1 * back)];
        r.hairLift = rise > 0.3 && down < 0.5 ? -1 : down > 0.4 && back < 0.4 ? 1 : 0;
        r.cape = Math.round(-5 * bump(p, 0.1, 0.84));
        if (hold > 0.4) r.eyes = 'blink';
        if (down > 0.3 && back < 0.5) r.mouth = 'o';
      },
    };
  },
  whirlflip(p) {
    // (The free arm swings out with the spin, then tucks in for the flip and opens to land.)
    const out = bump(p, 0.04, 0.6);
    const tuckIn = bump(p, 0.6, 0.85);
    const open = bump(p, 0.82, 1);
    const m = p < 0.6 ? MOVES.spin(p / 0.6, 1) : backflip(seg(p, 0.62, 0.95), 0.5);
    return { ...m, rig: (r) => { m.rig?.(r); r.backArm = [q(r.backArm[0] - 3.5 * out + 2 * tuckIn - 2 * open), q(r.backArm[1] - 3 * out - 2 * tuckIn - 1.5 * open)]; } };
  },

  // A defensive stance: crouch behind the weapon held up across the body.
  guard(p) {
    const k = ease(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.85, 1)));
    return {
      weapon: lerp(25, 65, k), arm: lerp(60, 70, k), tilt: -0.08 * k, lunge: -2 * k,
      rig: (r) => { r.squat = k > 0.5 ? 2 : 1; wideLegs(r); r.backArm = [3, -2]; r.tx = -1; },
    };
  },


  // A prayer: weapon held close, the other hand raised to it, eyes closed, floating a little.
  pray(p) {
    const k = ease(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.85, 1)));
    return {
      weapon: -5, arm: lerp(70, 115, k), lift: 3 * k + Math.sin(p * 12) * 0.5 * k,
      rig: (r) => { r.backArm = [2, -4]; r.eyes = 'blink'; r.hairLift = -1; r.cape -= 1; },
    };
  },

  // (The life-skill moves, gathering to crafting, are in render/life-moves.js.)
  ...LIFE_MOVES,

  // (The other players' own moments, AFK to showing off, are in render/social-moves.js.)
  ...SOCIAL_MOVES,

  // (The emotes, cheer to sad, are in render/emote-moves.js.)
  ...EMOTE_MOVES,

  // (Malvina Grimsworth's own, the would-be villainess: render/villain-moves.js.)
  ...VILLAIN_MOVES,

  // A happy fist pump with a little hop.
  cheer(p) {
    const hop = bump(p, 0.15, 0.6);
    return {
      weapon: lerp(25, -20, bump(p, 0, 1)), arm: lerp(60, 170, bump(p, 0, 1)), lift: 8 * hop,
      rig: (r) => { if (hop > 0.2) tuck(r); r.backArm = [-2, -5]; strikeFace(r); },
    };
  },
};


// The Warrior's moves, loosened (2026-12-02, the player: "its very stiff now"). Her moves were
// written as sword angles with small body offsets, so on screen only the blade travelled. On top of
// every one of them: the body throws itself further into each blow (lean and step), the head
// trails the body's motion and catches up (overlapping action), the free hand swings against the
// blow, the knees give with every fast shift of weight, the cape drags behind, and the end settles
// with one soft rebound instead of stopping dead. All of it worked out from the move's own motion
// a moment earlier, so it follows the blow exactly and moves stay pure functions of progress.
// Where each Warrior drawing's blade meets its target (0-1 of the drawing): posedAt re-times the
// drawing so this lands on the blow's frame (world/melee.js WR_FRAMES).
// (At the end of the cut, where the blade has swept through; some land a little earlier, mid-arc,
// CONTACT_LEAD. The air cuts used to land a good 0.1 after their swing had finished, so the blade
// stopped and the hit came three frames later. 2026-12-03.)
// (A drawing with several blows lists them all: the first is re-timed onto its frame like any other,
// and the rest keep their spacing from it, so they must sit where the frame data puts them.)
export const CONTACT = { wrchop: 0.4, wrrise: 0.4, wrheavy: HEAVY, wrthrust: 0.44, wrwheel: 0.5, wrcleave: 0.48, wrupper: 0.38, wrsweep: 0.42, wrslide: 0.46, wraircut: 0.33, wrfair: 0.34, wrbair: 0.3, wrairup: 0.34, wrxcut: XCUT, wrtwinstab: TWIN, wrskybreak: SKY, wrbump: 0.4, wrrush: RUSH, wrrising: RISE, wrgale: WHIRL, wrwave: WAVE, wrhalo: HALO, wrpogo: POGO, wrhopcut: HOP, wrascend: ASCEND, wrfloorstab: STAB, wrlowx: LOWX, wrkneeflick: FLICK, wrquake: QUAKE, wrairback: AIRBACK, wrmeteor: METEOR, wrcrescent: CRESC, wrpetal: PETAL, wrbreaker: BRK, wrcomet: COMET, wrsteel: STEEL, wrlunge: LUNGE, wrskylark: LARK, wrhook: HOOK, wrhookair: HOOK_AIR };
// Where each one's cut starts (0-1 of the drawing). However quick the blow's frame data, the cut
// itself is given at least CUT_FRAMES frames on screen, taken out of the wind-up: a fighting game's
// quick moves skip the wind-up, never the swing (Smash's frame-5 airs are nearly all swing). Cut
// in one or two frames, the blade read as flipped round, not swung. 2026-12-03.
const CUT_FROM = { wrchop: 0.35, wrrise: 0.34, wrheavy: HEAVY - 0.09, wrthrust: 0.37, wrwheel: 0.26, wrcleave: 0.41, wrupper: 0.29, wrsweep: 0.34, wrslide: 0.42, wraircut: 0.27, wrfair: 0.28, wrbair: 0.16, wrairup: 0.27, wrxcut: 0.03, wrtwinstab: 0.1, wrskybreak: 0.18, wrbump: 0.3, wrrush: RUSH - 0.1, wrrising: RISE - 0.09, wrgale: WHIRL[0] - 0.08, wrwave: WAVE - 0.1, wrhalo: HALO - 0.09, wrpogo: 0.02, wrhopcut: HOP - 0.09, wrascend: ASCEND - 0.09, wrfloorstab: STAB - 0.08, wrlowx: 0.02, wrkneeflick: FLICK - 0.07, wrquake: QUAKE - 0.11, wrairback: AIRBACK - 0.08, wrmeteor: METEOR - 0.08, wrcrescent: CRESC - 0.09, wrpetal: 0.02, wrbreaker: BRK - 0.08, wrcomet: COMET[0] - 0.08 , wrsteel: STEEL - 0.1, wrlunge: LUNGE - 0.08, wrskylark: LARK[0] - 0.06, wrhook: HOOK - 0.09, wrhookair: HOOK_AIR - 0.09 };
const CUT_FRAMES = 3;
// (Frames on screen: a basic move plays at 0.9 of its length, 60 a second, so 54 to each second
// of its written length.)
// The weapon's own feel (FEEL: a held-back wind-up, a longer follow-through) bends the wind-up and
// the follow-through, never the cut itself.
// How much earlier in its drawing a blow lands than its CONTACT (0-1 of the drawing): struck
// mid-arc, the blade still a good 30-40 degrees short of where its cut ends, so the rest of the cut
// plays on through them after the hit as its follow-through. (2026-12-03, the player: "I dont feel
// like the sword is even swinging just stabbing". Landed at the end of the cut, the blade stopped
// on the blow and stayed pointed at them: every cut read as a stab.) The thrusts, the stabs, the
// slams into the floor and the drawings redrawn with the blow mid-arc have none.
export const CONTACT_LEAD = { wrwheel: 0.08, wrcleave: 0.06, wrsweep: 0.06, wrkneeflick: 0.045, wrslide: 0.02, wrgale: 0.025, wrbreaker: 0.055, wrrush: 0.055, wrlowx: 0.03 };
function contactTime(kind, p, hit, dur, f) {
  const cs = CONTACT[kind];
  const lead = CONTACT_LEAD[kind] ?? 0;
  const c = (Array.isArray(cs) ? cs[0] : cs) - lead;
  // (Through a drawing's later blows: kept in step, as drawn.)
  const lastC = (Array.isArray(cs) ? cs[cs.length - 1] : cs) - lead;
  const lastHit = hit + (lastC - c);
  if (p >= hit && p < lastHit) return c + (p - hit);
  if (p >= hit) return lastC + Math.pow((p - lastHit) / (1 - lastHit), f.post ?? 1) * (1 - lastC);
  const k = CUT_FROM[kind] ?? c;
  const cut = Math.max(((c - k) * hit) / c, Math.min(0.7 * hit, CUT_FRAMES / Math.max(1, dur * 54)));
  const from = hit - cut;
  return p < from ? Math.pow(p / from, f.pre ?? 1) * k : k + ((p - from) / cut) * (c - k);
}
const WR_LOOSE = ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak', 'wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave', 'wrupper', 'wrsweep', 'wraircut', 'wrfair', 'wrbair', 'wrairup', 'wrplunge', 'wrplungeland', 'wrslide', 'wrland', 'wrrush', 'wrrising', 'wrgale', 'wrwave', 'wrcrash', 'wrhalo', 'wrpogo', 'wrhopcut', 'wrascend', 'wrfloorstab', 'wrlowx', 'wrkneeflick', 'wrquake', 'wrairback', 'wrmeteor', 'wrcrescent', 'wrbreaker', 'wrcomet', 'wrsteel', 'wrlunge', 'wrskylark', 'wrhook', 'wrhookair'];
// (Not the Petal Flip, nor Crash Down's air roll: a whole turn, read by the looseness as a lurch.)
// (And the Thief's quick cuts, 2026-12-05: smoothed, a 0.3 s cut was smeared over half its move.)
const WR_CRISP = new Set(['tfwhirl', 'tfsdash', 'tfsdashair', 'tfsdashdown', 'tfboom', 'tfcatch', ...WR_LOOSE, 'wrpetal', 'tfcut', 'tfrise', 'tfflurry', 'tfcall', 'tfup', 'tfaira', 'tfairb', 'tfdive', 'tfland', 'tfdash', 'tfphantom', 'tfstorm']);
const LOOSE = { lean: 1.6, step: 1.25, lift: 1.2, ago: 0.08 };
const capAt = (v, m) => Math.max(-m, Math.min(m, v));
for (const kind of WR_LOOSE) {
  const own = MOVES[kind];
  MOVES[kind] = (p, dur) => {
    const mv = own(p, dur);
    const was = own(Math.max(0, p - LOOSE.ago), dur);
    const dl = (mv.lunge ?? 0) - (was.lunge ?? 0);
    const dt = (mv.tilt ?? 0) - (was.tilt ?? 0);
    const dh = (mv.lift ?? 0) - (was.lift ?? 0);
    const e = seg(p, 0.62, 1);
    const rebound = Math.sin(e * Math.PI * 2) * (1 - e);
    return {
      ...mv,
      lunge: (mv.lunge ?? 0) * LOOSE.step + dl * 0.3,
      tilt: (mv.tilt ?? 0) * LOOSE.lean + dt * 0.6 + 0.04 * rebound,
      lift: (mv.lift ?? 0) * LOOSE.lift,
      rig: (r) => {
        mv.rig?.(r);
        r.hx = q((r.hx ?? 0) + capAt(-dl * 0.35 - dt * 8, 2));
        r.hy = q((r.hy ?? 0) + capAt(dh * 0.3 + Math.abs(dl) * 0.08, 1.5));
        if (r.backArm) r.backArm = [q(r.backArm[0] - capAt(dl * 0.4 + dt * 10, 3)), q(r.backArm[1] - capAt(Math.abs(dl) * 0.2, 2))];
        r.squat = q((r.squat ?? 0) + Math.min(1.5, Math.abs(dl) * 0.12) + 0.8 * Math.max(0, rebound));
        r.cape = Math.round((r.cape ?? 0) - capAt(dl * 0.6 + dt * 12, 4));
      },
    };
  };
}

// The Mage's Z string flows (2026-12-04, the player: "the attack animations are very stiff"; the
// staff swung as a rigid stick on a still body). Laid over each drawing from its own motion, a few
// frames back: the giant staff drags behind the arm as it speeds up and overshoots as it stops (its
// swing's acceleration); her body leans and steps with the motion and springs back after it; her
// head, free arm, hair and robes trail a beat behind; and she breathes on a soft bob, so no hold
// ever sits frozen.
const MG_FLOW = ['mglob', 'mgfan', 'mgchain', 'mgroll', 'mggeyser', 'mgairfire', 'mgairice', 'mgairbolt', 'mgskid'];
const FLOW = { lean: 1.8, step: 1.9, lift: 2.1, squash: 1.5, squat: 1.6, ago: 0.06 };
for (const kind of MG_FLOW) {
  const own = MOVES[kind];
  MOVES[kind] = (p, dur) => {
    const mv = own(p, dur);
    const was = own(Math.max(0, p - FLOW.ago), dur);
    const next = own(Math.min(1, p + FLOW.ago * 0.5), dur);
    const prev = own(Math.max(0, p - FLOW.ago * 0.5), dur);
    // (Her height and step smoothed over a few frames before they're scaled up, so quick little
    // beats like the sprinkle's shakes roll as one soft bob instead of popping frame to frame.)
    const smooth = (k) => ((prev[k] ?? 0) + 2 * (mv[k] ?? 0) + (next[k] ?? 0)) / 4;
    const dl = (mv.lunge ?? 0) - (was.lunge ?? 0);
    const dt = (mv.tilt ?? 0) - (was.tilt ?? 0);
    const dh = (mv.lift ?? 0) - (was.lift ?? 0);
    const dw = mv.weapon - was.weapon;
    // (Eased in and out of the move, so it never pops on at its start or off at its end.)
    const on = soft(seg(p, 0, 0.08)) * (1 - soft(seg(p, 0.9, 1)));
    const t = p * (dur ?? 0.55);
    // (A soft figure-eight drift through the whole move, so no beat ever holds dead still.)
    const breathe = (1 - Math.cos(t * 11)) * 0.8 * on;
    const sway = Math.sin(t * 7.5 + 0.6) * on;
    const e = seg(p, 0.62, 1);
    const rebound = Math.sin(e * Math.PI * 2) * (1 - e);
    return {
      ...mv,
      // (The staff and her arm as drawn, 2026-12-05, the player: "the fking staff is still shaking":
      // its drag, overshoot, end rebound and drift all wobbled it; the flow stays in her body.)
      lunge: smooth('lunge') * FLOW.step + dl * 0.5 + 1.2 * sway,
      tilt: capAt((mv.tilt ?? 0) * FLOW.lean + dt * 0.9 + 0.08 * rebound + 0.03 * sway, 0.34),
      lift: q(smooth('lift') * FLOW.lift + breathe),
      squash: (mv.squash ?? 0) * FLOW.squash + capAt(-dh * 0.025, 0.06) + 0.06 * Math.max(0, rebound) - 0.03 * Math.max(0, -rebound),
      rig: (r) => {
        mv.rig?.(r);
        r.hx = q((r.hx ?? 0) + capAt(-dl * 0.4 - dt * 9, 2.5));
        r.hy = q((r.hy ?? 0) + capAt(dh * 0.35 + Math.abs(dl) * 0.1, 2));
        if (r.backArm) r.backArm = [q(r.backArm[0] - capAt(dl * 0.5 + dt * 12, 3.5)), q(r.backArm[1] - capAt(Math.abs(dl) * 0.25 + dh * 0.3, 2.5))];
        r.squat = q((r.squat ?? 0) * FLOW.squat + Math.min(2, Math.abs(dl) * 0.16) + 1.4 * Math.max(0, rebound));
        r.cape = Math.round((r.cape ?? 0) - capAt(dl * 0.7 + dt * 14 + dh * 0.5, 5));
        if (Math.abs(dw) > 6 || Math.abs(dl) > 1.2) r.hairWave = 1;
      },
    };
  };
}

// The body pass on the rest of her kit (2026-12-03, the player, of the Z string's: "Oh wow nice",
// then "now do the body pass on the other moves"). What the Z string's hand-drawn pass gave it, laid
// on each other move from its own beats (where its cut starts, CUT_FROM; where its blows land,
// CONTACT less CONTACT_LEAD): she stretches up into the wind-up, squashes down on each blow (the
// Z string's signs: render/hero.js drawMoved, + squash is shorter), bounces back through a smaller
// stretch and squash as it settles, and after the last blow rocks back a
// touch past upright before standing. Their own coils, steps and lunges are as drawn. (Not the plunge
// and the landings: no blow of their own to time it on; not Crash Down: its blow lands with her.)
export const SQUASH_HAND = new Set(['tfwhirl', 'tfsdash', 'tfsdashair', 'tfsdashdown', 'tfboom', 'tfcatch', 'qvbomb', 'qvrain', 'qvgrapple', 'qvballoon', 'qvricochet', 'qvbackflip', 'qvsnap', 'qvdip', 'qvhop', 'qvpower', 'qvbounce', 'qvairsnap', 'qvairflick', 'qvairsplit', 'qvvault', 'mgsummon', 'mggolf', 'mgrod', 'mgblizz', 'mgtblink', 'mghwave', 'mglob', 'mgfan', 'mgchain', 'mgroll', 'mggeyser', 'mgairfire', 'mgairice', 'mgairbolt', 'mgskid', 'wrwhirl2', 'wrbull', 'wrbullfling', 'wrbullbonk', 'wrsplit', 'wrshout', 'wrthrow', 'wrcatch', 'wrcatchbonk', 'wrleap', 'wrleapfall', 'wrleapland', 'wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak', 'tfcut', 'tfrise', 'tfflurry', 'tfcall', 'tfup', 'tfaira', 'tfairb', 'tfdive', 'tfland', 'tfdash', 'tfphantom', 'tfstorm']);
// (Squishier and bouncier 2026-12-04, the player: "i like the squish and bouncy animations and make
// it extremely fluid": was coil -0.05, hit 0.075, mid 0.05, back -0.025, again 0.01, rock -0.035, and
// one bounce less.)
const BEAT = { coil: -0.08, hit: 0.12, mid: 0.08, back: -0.05, again: 0.025, last: -0.01, rock: -0.045 };
export const SQUASH_BEATS = new Set();
for (const kind of WR_LOOSE) {
  if (SQUASH_HAND.has(kind) || CONTACT[kind] == null || ['wrplunge', 'wrplungeland', 'wrland', 'wrcrash'].includes(kind)) continue;
  const lead = CONTACT_LEAD[kind] ?? 0;
  const cs = [].concat(CONTACT[kind]).map((c) => c - lead);
  const from = Math.max(0.02, Math.min(CUT_FROM[kind] ?? cs[0] - 0.08, cs[0] - 0.02));
  const last = cs[cs.length - 1];
  const keys = [[0, 0], [Math.max(0.01, from - 0.14), 0], [from, BEAT.coil]];
  cs.forEach((c, i) => {
    const end = i === cs.length - 1;
    keys.push([c + 0.01, end || i === 0 ? BEAT.hit : BEAT.mid]);
    if (!end) {
      const next = cs[i + 1];
      keys.push([c + Math.min(0.05, (next - c) * 0.45), 0.01], [next - Math.min(0.03, (next - c) * 0.3), -0.02]);
    }
  });
  keys.push([last + 0.07, BEAT.back], [last + 0.13, BEAT.again], [last + 0.19, BEAT.last], [last + 0.26, 0], [1, 0]);
  // (In order, each after the one before: a blow late in its drawing squeezes the bounce up.)
  const sorted = keys.filter((k, i) => i === 0 || k[0] > keys[i - 1][0]).map(([t, v]) => [Math.min(1, t), v]);
  const rockAt = [last + 0.12, Math.min(0.96, last + 0.42)];
  const own = MOVES[kind];
  SQUASH_BEATS.add(kind);
  MOVES[kind] = (p, dur) => {
    const mv = own(p, dur);
    return { ...mv, squash: (mv.squash ?? 0) + keyed(p, sorted), tilt: (mv.tilt ?? 0) + BEAT.rock * bump(p, rockAt[0], rockAt[1]) };
  };
}

// Long-feeling moves need a little more time than a quick swing to read properly.
export const MOVE_MIN = {
  overhead: 0.45, plunge: 0.55, rising: 0.45, spin: 0.42, flip: 0.45, slam: 0.45, castup: 0.5, roar: 0.5,
  guard: 0.45, pray: 0.5, cheer: 0.45, ...LIFE_MIN, ...SOCIAL_MIN, ...EMOTE_MIN, ...VILLAIN_MIN, draw: 0.38, aimshot: 0.5, castspin: 0.45, barrage: 0.4,
  flurry: 0.4, dash: 0.35, vanish: 0.3, cleave: 0.55, cross: 0.45, sweep: 0.4, spinback: 0.45, shove: 0.35, leapchop: 0.6, flashcut: 0.34, drivestab: 0.4, skysplit: 0.9, quickshot: 0.3, bash: 0.4, rampage: 1.3, meteor: 0.4, landslam: 0.3, dashstab: 0.4, verdict: 1.5, eclipse: 1.5, pslash: 0.35, pthrust: 0.35, ascend: 0.45, smite: 0.6, consecrate: 0.8, salute: 0.5, cleave1: 0.45, cleave2: 0.45, gyre: 0.45, reaver: 0.7, warroar: 0.6, axehurl: 0.55, bodyslam: 0.8, dragrise: 0.8, shieldslam: 0.6, shieldrush: 0.8, recklesscharge: 0.85,
  whirlflip: 0.6, 
};

// Basic attacks chain into a combo per weapon type.
const COMBOS = {
  sword: ['slash', 'slash2', 'slash'],
  axe: ['slash', 'slash2', 'overhead'],
  spear: ['thrust', 'slash2', 'thrust'],
  dagger: ['thrust', 'slash', 'thrust'],
  gauntlet: ['throw', 'throw'],
  bow: ['draw'],
  crossbow: ['draw'],
  wand: ['castforward'],
  staff: ['castforward', 'castup'],
  none: ['thrust', 'slash2'],
};

export function basicMove(weaponType, step) {
  const combo = COMBOS[weaponType] ?? COMBOS.none;
  return combo[step % combo.length];
}

// The move for a skill when it doesn't name one: by type, weapon, and shape.
export function defaultMove(type, weaponType, params) {
  if (type === 'buff') return 'roar';
  if (type === 'heal') return 'pray';
  if (type === 'magic') return params?.projectile ? 'castforward' : params?.range?.around ? 'castup' : 'castforward';
  if (weaponType === 'bow' || weaponType === 'crossbow') return 'draw';
  if (weaponType === 'gauntlet') return 'throw';
  if (weaponType === 'spear') return 'thrust';
  return 'slash';
}

// Melee swings get hand-animated timing (MapleStory's swing is 300 / 150 / 350 ms; Slynyrd's sword
// 100 / 50 / 50 / 50 / 100): a quick wind-up that eases into a short held beat (a player's
// anticipation stays short, or it feels like lag), the cut itself in a few linear frames that carry
// a touch past the hit pose, a sticky hold on that follow-through, then an eased settle. The moves
// are written with a wind-up to about 0.3 and the cut to about 0.65; this reshapes time around
// that, and keeps the blade through the target by the time the blow lands (strikes at 0.42-0.47).
const SNAPPY = new Set(['slash', 'slash2', 'thrust', 'overhead', 'airslash', 'airslash2', 'pslash', 'pthrust']);
function snap(p) {
  if (p < 0.33) return 0.3 * ease(p / 0.33); // wind up
  if (p < 0.39) return 0.3; // the held beat before the cut
  if (p < 0.46) return 0.3 + 0.39 * ((p - 0.39) / 0.07); // the cut, in a flash, a little past the hit
  if (p < 0.56) return 0.69 + 0.02 * ((p - 0.46) / 0.1); // hold the follow-through
  return 0.71 + 0.29 * ease((p - 0.56) / 0.44); // and settle
}

function rawMoveAt(kind, progress, dur) {
  const p = SNAPPY.has(kind) ? snap(clamp01(progress)) : clamp01(progress);
  return { lift: 0, lunge: 0, tilt: 0, turn: 1, stretch: 1, trail: false, ...MOVES[kind](p, dur) };
}

// The body throws its weight behind the weapon (the player asked for combat to feel smooth, snappy
// and fun, not stiff): from how far the weapon has swung over the last part of the move, the body
// leans and steps into the blow and crouches under the hardest ones, rocking back on a backswing,
// and settles as the swing dies (power chains from the hips; research/anim.md 16, 19). A spin's
// sweep (`orbit`) and a still weapon (bows, casting) add nothing; a move's own lean and lunge stay.
const SWAY = { window: 0.18, lean: 0.3, step: 7, at: 100, lead: 0.07, overshoot: 0.4 };

// Each weapon's own feel (the player asked for every weapon to be smooth, snappy and fun, each its
// own way). `pre`/`post` bend the move's time before and after the blow lands (the blow itself never
// moves, so it still lands with the hit): above 1 holds back then rushes in, below 1 rushes then
// lingers. `lean`, `step` and `over` scale the body's lean, its step in and the blade's
// follow-through; `squat` sinks deeper under a heavy blow; `recoil` kicks the body back as a shot
// leaves; `twirl` spins the weapon round in the hand after a cast.
//   axe: a long heavy wind-up, then everything thrown into the chop and carried a long way through.
//   spear: coiled, then a long step into the thrust, the body kept upright behind the reach.
//   dagger: quick flicks, the blade whipping past and back, straight back on guard.
//   gauntlet: the whole arm whipping each star out.
//   bow: a kick back as the arrow leaves; crossbow a harder one.
//   sword: a beat held back in the wind-up, a snap into the cut, a touch more follow-through.
//   wand and staff: only tipped with the wrist (no club twirls).
export const FEEL = {
  // sword (2026-12-02, the DMC feel): a held-back beat of wind-up, then the cut snaps in, and a
  // little more follow-through.
  sword: { pre: 1.25, post: 0.85, over: 1.15 },
  none: {},
  axe: { pre: 1.8, post: 0.55, lean: 1.4, step: 1.15, over: 1.5, squat: 1 },
  spear: { pre: 1.35, post: 0.8, lean: 0.55, step: 2.3, over: 0.5 },
  dagger: { pre: 1.45, post: 0.5, lean: 0.75, step: 1.35, over: 1.9 },
  gauntlet: { pre: 1.5, post: 0.6, lean: 1.1, over: 1.6, armOver: 2 },
  bow: { recoil: 1.4 },
  crossbow: { recoil: 2.2 },
  wand: { lean: 0.8 },
  staff: { lean: 0.9 },
};
const bend = (p, hit, pre = 1, post = 1) => {
  if (hit == null || hit <= 0.04 || hit >= 0.96) return p;
  return p < hit ? hit * Math.pow(p / hit, pre) : hit + (1 - hit) * Math.pow((p - hit) / (1 - hit), post);
};

// The dancers' figures (Wind, Blade and Sky Dancer) are drawn to exact lines, with their own
// follow-through: the body still leans and steps into each blow, but the arm and ring don't run on
// past the line (a raised hand that overshot would come up over her face).
const DANCER_LINES = /^(wd|bd|sd)[a-z]+$/;

function sway(kind, progress, dur, mv, f = {}) {
  if (mv.weapon == null || mv.orbit || mv.poised || mv.pull != null || mv.nock) return mv;
  const back = rawMoveAt(kind, Math.max(0, progress - SWAY.window), dur);
  if (back.weapon == null || back.orbit) return mv;
  // How hard it's going forward: the blade swinging round, or the arm driving out (a thrust, a
  // throw, a cast), whichever is the bigger.
  // (A jump of near a whole turn is the same blade written two ways (-160 and 200), not a swing:
  // that's taken the short way round. A real fast swing keeps its own way. 2026-12-03.)
  const turnBy = (a, b) => (Math.abs(a - b) > 270 ? ((((a - b) % 360) + 540) % 360) - 180 : a - b);
  const dw = turnBy(mv.weapon, back.weapon);
  // (How far forward the hand reaches: an arm raised overhead for a wind-up isn't going forward.)
  const reach = (deg) => Math.sin((deg * Math.PI) / 180);
  const da = mv.arm != null && back.arm != null ? (reach(mv.arm) - reach(back.arm)) * 130 : 0;
  // (Fading out over the last quarter: the blade going back to rest isn't a blow, and a move must
  // end at rest, or it pops to standing when it hands over. 2026-12-03, the player: "clunky and
  // stiff"; every Warrior move used to end leaning back.)
  const rest = 1 - soft(seg(progress, 0.72, 0.97));
  const k = Math.tanh((Math.abs(da) > Math.abs(dw) ? da : dw) / SWAY.at) * rest;
  // Follow-through: the blade and arm run on a little past where the swing stops and spring back
  // (it reads as a snap on the hit; research/anim.md 19, Saint11's overshot). It's how far they
  // moved over the last moment, carried on.
  const near = rawMoveAt(kind, Math.max(0, progress - SWAY.lead), dur);
  // (Nor a blade gripped to a line on purpose (`firm`): the plunge's point-down swung on past
  // straight down and back.)
  // (Nor the Mage's staff, 2026-12-05, the player: "the fking staff is still shaking": up to 40
  // degrees past every little move of it and back read as the staff shaking all the time.)
  const lim = DANCER_LINES.test(kind) || mv.firm || kind.startsWith('mg') ? 0 : 40 * (f.over ?? 1);
  const over = (a, b, x = 1) => (a == null || b == null ? 0 : Math.max(-lim, Math.min(lim, turnBy(a, b) * SWAY.overshoot * (f.over ?? 1) * x)));
  const weapon = mv.weapon + over(mv.weapon, near.weapon) * rest;
  const arm = mv.arm == null ? mv.arm : mv.arm + over(mv.arm, near.arm, 0.6 * (f.armOver ?? 1)) * rest;
  if (Math.abs(k) < 0.02) return { ...mv, weapon, arm };
  // (A move can take less of the lean (`swayLean`): the combat joints' level blade, held up.)
  const rig = mv.rig;
  return {
    ...mv,
    weapon,
    arm,
    tilt: mv.tilt + SWAY.lean * (f.lean ?? 1) * (mv.swayLean ?? 1) * k,
    lunge: mv.lunge + SWAY.step * (f.step ?? 1) * k,
    rig: (r) => {
      rig?.(r);
      // The upper body leads over the hips (the legs stay where they are).
      r.tx = q((r.tx ?? 0) + 1.5 * k);
      if (k > 0.55 && !r.air) r.squat = Math.max(r.squat ?? 0, (k > 0.85 ? 2 : 1) + (f.squat ?? 0));
      // The free arm flies back against the swing, to balance it.
      if (r.backArm && !r.air) r.backArm = [q(r.backArm[0] - 2 * k), q(r.backArm[1] - 1.5 * Math.abs(k))];
    },
  };
}

// What happens after the blow, by weapon and move: a shot's recoil, a caster's twirl, and a
// finisher's rebound (a hop up off the blow, then a smaller one, then rest: research/combat.md 25).
function after(mv, p, hit, f, fin) {
  if (hit == null) return mv;
  const since = p - hit;
  let out = mv;
  if (f.recoil && since >= 0 && since < 0.22) {
    const k = f.recoil * (1 - since / 0.22) * Math.min(1, since / 0.03);
    out = { ...out, tilt: out.tilt - 0.06 * k, lunge: out.lunge - 2.2 * k };
  }
  if (f.twirl && out.weapon != null && !out.orbit && since > 0.06) {
    const t = clamp01((since - 0.06) / Math.max(0.2, 0.9 - hit));
    out = { ...out, weapon: out.weapon + 360 * f.twirl * (t * t * (3 - 2 * t)) };
  }
  if (fin && since > 0) out = { ...out, lift: out.lift + 5 * bump(p, hit, hit + 0.24) + 1.6 * bump(p, hit + 0.26, hit + 0.42) };
  return out;
}

// Endless Fox-Fire's body, on top of whichever move is playing: one clock for the whole barrage
// (`flow.t0`, seconds into it when this move began), so she keeps moving straight through the
// moves instead of starting each from the same stance. `flow.heat` is how far it has built (0 to
// 1.6, world/melee.js). She sways at the hips and rolls her shoulders to the rhythm, chin up, her
// hair and cape streaming further the hotter it gets; from Ascension (heat 1.25) she rises off the
// ground and floats there, bobbing slowly (streamHover, which the fox-fire wheel follows too).
export const streamHover = (heat, t) => clamp01((heat - 1.25) / 0.25) * (12 + 1.6 * Math.sin(t * 2.4));
export function streamFlow(mv, flow, p, dur) {
  if (!mv || !flow) return mv;
  const t = flow.t0 + p * dur;
  const h = flow.heat;
  const hips = Math.sin(t * 4.4);
  const roll = Math.sin(t * 2.2 + 0.8);
  // (Only Endless Fox-Fire floats; the others keep their feet.)
  const hover = flow.float === false ? 0 : streamHover(h, t);
  const floating = hover > 1;
  return {
    ...mv,
    lift: mv.lift + (floating ? hover : (0.4 + 0.8 * Math.min(1, h)) * Math.abs(Math.sin(t * Math.PI * 2.5))),
    lunge: mv.lunge + (floating ? 1.5 * roll : 0.8 * hips),
    tilt: mv.tilt + 0.05 * roll - 0.03 * Math.min(1, h),
    rig: (r) => {
      mv.rig?.(r);
      r.hairLift = Math.min(r.hairLift ?? 0, -Math.round(1 + 1.4 * h));
      r.hairWave = Math.floor((((t * (1.2 + h)) % 1) + 1) % 1 * 8);
      r.cape = q((r.cape ?? 0) - 1.5 * h + 2 * Math.sin(t * 6));
      r.tx = q((r.tx ?? 0) + 0.8 * hips);
      if (floating) r.air = true;
    },
  };
}

// A move's pose at `progress` (0-1) of `dur` seconds. `feel` is how it's swung: { weapon (its type),
// hit (when its first blow lands, 0-1), fin (a finisher) }.
// A sword, axe or spear is held at the end of its haft and swung round a fist kept down at the
// chest (the greatsword, over the shoulder: the player's pick), so the fist never comes up over
// the face: an arm raised past the chest is eased down to just under the chin, and a wind-up
// that hung the blade down behind a raised hand points it back over the shoulder instead.
export const FIST_CAP = 60;
// Moves that end with the blade standing up in front of the face (from before the greatsword):
// from this point on, the blade tips back onto the shoulder instead.
const SHOULDER_END = { spinback: 0.7, rising: 0.44, airslash2: 0.5, guardspin: 0.7, ascend: 0.5, shieldslam: 0.74, dragrise: 0.7, cleave2: 0.7, bodyslam: 0.72 };
// Moves whose wind-up raised the blade straight up before the face (until the given moment): the
// blade is drawn back over the shoulder for it instead, and comes over the top from there.
const SHOULDER_WIND = { smite: 0.34, verdict: 0.42, gyre: 0.4 };
export function hefted(mv, kind = null, p = 0) {
  // (A move on the combat joints, `free`, raises the arm as it says: a try-out, 2026-12-03.)
  if (!mv || mv.arm == null || mv.free) return mv;
  let out = mv;
  const arm = mv.arm;
  if (arm > 50 && arm < 200) {
    out = { ...mv, arm: 50 + (FIST_CAP - 50) * (1 - Math.exp(-(arm - 50) / 30)) };
    if (arm > 100 && !mv.orbit && mv.weapon != null) {
      const w = ((((mv.weapon % 360) + 540) % 360) - 180);
      // (Blended in as the arm rises past 100 and faded out toward straight down, where the angle
      // wraps round: as a hard switch it flipped the blade in a single frame, 2026-12-03.)
      const g = clamp01((arm - 100) / 24) * clamp01((w + 180) / 30);
      if (w < -95) out.weapon = w + (-95 + (w + 95) * 0.25 - w) * g;
    }
  }
  const wind = SHOULDER_WIND[kind];
  if (wind != null && p < wind + 0.06 && out.weapon != null) {
    const k = ease(seg(p, 0, 0.12)) * (1 - ease(seg(p, wind - 0.02, wind + 0.06)));
    const w = ((((out.weapon % 360) + 540) % 360) - 180);
    out = { ...out, weapon: lerp(w, -84, k) };
  }
  const end = SHOULDER_END[kind];
  if (end != null && p > end && out.weapon != null) {
    const k = ease(seg(p, end, Math.min(1, end + 0.2)));
    const w = ((((out.weapon % 360) + 540) % 360) - 180);
    out = { ...out, weapon: lerp(w, -58, k), arm: lerp(out.arm, 48, k), trail: false };
  }
  return out;
}
// The Warrior line's moves each end on a pose of their own (they all used to settle into the same
// blade-down-forward stance), and the finishers on a held signature pose: from `at` the move eases
// (over `span`) into its end pose and holds it, breathing, until the settle back to the shoulder.
// end: [at, span, { weapon, arm, lunge, tilt, lift }, rig(r, k)]; the blade takes the short way.
const legsTo = (r, k, front, back) => {
  const mixL = (a, b) => a.map((v, i) => (i === 2 ? Math.round(lerp(v, b[i], k) / 2) * 2 : q(lerp(v, b[i], k))));
  r.frontLeg = mixL(r.frontLeg ?? [0.8, 0, 0], front);
  r.backLeg = mixL(r.backLeg ?? [-0.8, 0, 0], back);
};
const handTo = (r, k, hand) => { r.backArm = [q(lerp(r.backArm?.[0] ?? 0, hand[0], k)), q(lerp(r.backArm?.[1] ?? 0, hand[1], k))]; };
const END_POSES = {
  // Leaping Chop: landed on one knee, the blade point-down beside her.
  leapchop: [0.66, 0.24, { weapon: 176, arm: 32, lunge: 9, tilt: 0.04 }, (r, k) => { r.squat = q(3 * k); legsTo(r, k, [3.6, 0, 8], [-5.8, 0, -76]); handTo(r, k, [-4, -1]); }],
  // Sky Splitter: she rips the blade out of the crater and sweeps it low behind her, crouched wide
  // and leaning in, free hand forward, ready to go again.
  skysplit: [0.72, 0.22, { weapon: 226, arm: 20, lunge: 10, tilt: 0.14 }, (r, k) => { r.squat = 2; legsTo(r, k, [5, 0, 10], [-5, 0, -10]); handTo(r, k, [4, 0]); }],
  // Grand Verdict (a finisher): the blade held out level at them, judgement passed, her free hand on
  // her heart, eyes half shut.
  plverdict: [0.8, 0.12, { weapon: 86, arm: 60, lunge: 5, tilt: 0.04 }, (r, k) => { legsTo(r, k, [4, 0, 6], [-3, 0, -10]); handTo(r, k, [4, -4]); r.cape = -3; if (k > 0.5) [r.eyes, r.mouth] = ['half', null]; }],
  // Crimson Eclipse (a finisher): the axe left planted head-down in the crater, he leans on the haft
  // and throws his free fist up with a roar.
  bkeclipse: [0.8, 0.12, { weapon: 172, arm: 30, lunge: 4, tilt: -0.04 }, (r, k) => { r.squat = 1; legsTo(r, k, [3.6, 0, 6], [-4, 0, -10]); handTo(r, k, [-3, -8]); r.hairLift = -1; if (k > 0.5) [r.eyes, r.mouth] = ['blink', 'open']; }],
  // Oath Cut: the blade lowered point-down before her, both hands on the pommel: a knight at rest.
  ploath: [0.72, 0.22, { weapon: 178, arm: 26, lunge: 2, tilt: 0 }, (r, k) => { r.squat = 0; legsTo(r, k, [1.4, 0, 0], [-1.6, 0, -2]); handTo(r, k, [5, 0]); if (k > 0.6) r.eyes = 'half'; }],
  // Dawn Step: the blade lifted out up and forward like the sun she swept up, held there.
  pldawn: [0.74, 0.2, { weapon: 52, arm: 58, lunge: 5, tilt: -0.04 }, (r, k) => { legsTo(r, k, [4, 0, 6], [-3.6, 0, -12]); handTo(r, k, [-5, -3]); }],
  // Halo: the blade swept out low to the side, free palm open behind her.
  plhalo: [0.74, 0.2, { weapon: 128, arm: 50, lunge: 3, tilt: 0.04 }, (r, k) => { legsTo(r, k, [3, 0, 4], [-3.4, 0, -8]); handTo(r, k, [-7, -5]); }],
  // Lance: the thrust held out level, long and steady over the front foot.
  pllance: [0.74, 0.2, { weapon: 92, arm: 60, lunge: 8, tilt: 0.1 }, (r, k) => { legsTo(r, k, [5.6, 0, 8], [-4.4, 0, -16]); handTo(r, k, [-6, -1]); }],
};
function heldEnd(mv, p, [at, span, pose, rig]) {
  const k = soft(seg(p, at, at + span));
  if (!mv || k <= 0 || mv.weapon == null) return mv;
  const d = ((((pose.weapon - mv.weapon) % 360) + 540) % 360) - 180;
  const hold = k >= 1 ? Math.sin(p * Math.PI * 6) * 0.3 : 0;
  const base = mv.rig;
  return {
    ...mv, orbit: k > 0.5 ? false : mv.orbit, turn: k > 0.5 ? 1 : mv.turn,
    weapon: mv.weapon + d * k + hold * 2, arm: lerp(mv.arm, pose.arm, k), lunge: lerp(mv.lunge ?? 0, pose.lunge ?? 0, k), tilt: lerp(mv.tilt ?? 0, pose.tilt ?? 0, k), lift: lerp(mv.lift ?? 0, pose.lift ?? 0, k),
    trail: k < 0.3 && mv.trail,
    rig: (r) => { base?.(r); rig(r, k); },
  };
}
// The Warrior line's footwork (2026-11-04, each path in its own idiom):
// every swing travels and lands with the feet, then settles with a beat of its own instead of
// freezing. Each path moves its own way:
//   skip  (the Warrior): a cocky skip into the swing, front knee up and back heel kicked, landing
//         with the blade in a wide stamped plant; a bounce on the toes after.
//   march (the Paladin): a knight's measured advance: the front knee raised high and stamped down
//         as the blow lands, the shield side driven in behind it; one firm settle, never a hop for
//         its own sake.
//   bound (the Berserker): wild bounding leaps, both legs flung back, crashing down into a deep
//         crouch that rocks him forward; a heavy shoulder heave after.
// A move's `beats` are [at, height] (several for a move with several blows; `at` defaults to the
// move's first blow); `pre` how long before the beat the step starts; `drive` px of forward drive
// into the blow; `lean` an extra pitch into the landing; `b` the size of the settle bounces and
// `settleAt` when they start (by default soon after the last beat).
const STEP_STYLES = {
  // stride (the base Warrior, 2026-12-02): grounded and weighty: a short low step into each blow,
  // a firm stamped plant, one solid settle after; the feet never hop for show.
  stride: { air: [[2.6, -2.6, 12], [-2.6, -1.6, -26]], plant: [[5, 0, 8], [-4.8, 0, -14]], squat: 1.8, lean: 0.1, b: 0.7, hk: 1.3 },
  skip: { air: [[2.6, -4.6, 18], [-2.4, -4.6, -60]], plant: [[4.4, 0, 6], [-4.2, 0, -12]], squat: 2, lean: 0.1, b: 1, hk: 1.5 },
  march: { air: [[2.8, -5.6, 28], [-2.4, 0, -8]], plant: [[4.8, 0, 6], [-3.6, 0, -10]], squat: 1, lean: 0.07, b: 0.6, hk: 1.2 },
  bound: { air: [[3, -6, 30], [-3, -6.4, -80]], plant: [[5, 0, 10], [-5, 0, -14]], squat: 3, lean: 0.16, b: 1.4, hk: 1.6 },
  // dart (the Thunderguard): quick low darting steps, the weight thrown into the blow and a light
  // spring back onto the toes; no big hops, it's the strike that's explosive.
  dart: { air: [[2.4, -3.4, 14], [-2.4, -3, -40]], plant: [[4.6, 0, 6], [-4.4, 0, -12]], squat: 1.6, lean: 0.12, b: 0.8, hk: 1.3 },
  // skim (the Tempest): fast low glides into each blow, barely leaving the floor, the weight
  // always forward; the next step starts before the last has settled.
  skim: { air: [[3, -2, 10], [-3, -1.6, -30]], plant: [[5, 0, 8], [-5, 0, -16]], squat: 1.2, lean: 0.16, b: 0.6, hk: 1.1 },
  // plant (the Stormwall): no hops; one heavy stamp into the blow and a deep settle after.
  plant: { air: [[2.8, -3, 16], [-3, 0, -8]], plant: [[5, 0, 8], [-5, 0, -14]], squat: 2.4, lean: 0.08, b: 0.5, hk: 1.4 },
};
const FOOTWORK = {
  // The base Warrior (2026-12-02).
  wrrise: { s: 'stride', beats: [[null, 1.5]], drive: 6 },
  wrchop: { s: 'stride', beats: [[null, 1]], drive: 7 },
  wrthrust: { s: 'stride', beats: [[null, 1]] },
  wrwheel: { s: 'stride', beats: [[null, 1]], drive: 5 },
  wrcleave: { s: 'stride', beats: [[0.49, 0]], b: 1.2, settleAt: 0.74 },
  wrslam: { s: 'stride', beats: [[0.5, 0]], b: 1.3, settleAt: 0.78 },
  wrbump: { s: 'stride', beats: [[null, 1]], drive: 9, lean: 0.14 },
  wrsweep: { s: 'stride', beats: [[null, 0]], drive: 4 },
  // (On the combat joints her back stays straighter as the blow lands (`lean: 0`): she's bending
  // over a long blade held level, not throwing her whole body down after it.)
  wrheavy: { s: 'stride', beats: [[null, 0]], drive: 5, b: 1, lean: 0 },
  wrxcut: { s: 'stride', beats: [[XCUT[0], 0], [XCUT[1], 0], [XCUT[2], 0]], pre: 0.08, drive: 4 },
  wrtwinstab: { s: 'stride', beats: [[TWIN[0], 0], [TWIN[1], 0]], pre: 0.08, drive: 3 },
  wrskybreak: { s: 'stride', beats: [[0.6, 0]], b: 1.2, settleAt: 0.8 },
  wrupper: { s: 'stride', beats: [[null, 0]], b: 0.8 },
  wrslide: { s: 'stride', beats: [[null, 0]], drive: 6 },
  wrstomp: { s: 'stride', beats: [[null, 0]], b: 1, lean: 0.1 },
  wrflurry: { s: 'stride', beats: [[0.64, 0]], drive: 3 },
  wrrush: { s: 'stride', beats: [[null, 1]], drive: 8, lean: 0.12 },
  wrgale: { s: 'stride', beats: [[WHIRL[2], 0]], pre: 0.08, drive: 3 },
  wrwave: { s: 'stride', beats: [[null, 1]], drive: 6 },
  // The specials (2026-12-04): Steel Wave's flick steps in, Lunge drives on its dash.
  wrsteel: { s: 'stride', beats: [[null, 1]], drive: 5 },
  wrlunge: { s: 'stride', beats: [[null, 1]], drive: 8, lean: 0.12 },
  // The up string (2026-12-03); the down string's crouches and the hop cut keep their own legs.
  wrhalo: { s: 'stride', beats: [[null, 1]], drive: 4 },
  wrpogo: { s: 'stride', beats: [[POGO[0], 0], [POGO[1], 0]], pre: 0.08, drive: 3 },
  // The Stormwall.
  bwbrace: { s: 'plant', beats: [[null, 1.5]], drive: 3 },
  bwreturn: { s: 'plant', beats: [[0.5, 1]], pre: 0.3 },
  bwcleave: { s: 'plant', beats: [[null, 2]], drive: 4, b: 0.6 },
  bwbolt: { s: 'plant', beats: [[0.62, 2]], pre: 0.3, b: 0.7 },
  bwshove: { s: 'plant', beats: [[null, 1.5]], drive: 7, lean: 0.14 },
  bwpull: { s: 'plant', beats: [[null, 0]] },
  bwguardcut: { s: 'plant', beats: [[null, 0]], b: 0.6 },
  bwcage: { s: 'plant', beats: [[0.56, 0]], b: 0.6 },
  bwdouble: { s: 'plant', beats: [[0.36, 1], [0.7, 2]], pre: 0.16, drive: 3, b: 0.6 },
  bwslam: { s: 'plant', beats: [[0.58, 2]], pre: 0.3, b: 0.7 },
  bwsweep: { s: 'plant', beats: [[0.72, 1]], pre: 0.2, b: 0.6 },
  bwcharge: { s: 'plant', beats: [[null, 0]], drive: 6 },
  bwraincleave: { s: 'plant', beats: [[0.58, 2]], pre: 0.2, drive: 5, b: 0.7 },
  bwclapmv: { s: 'plant', beats: [[0.56, 0]], b: 0.7 },
  bwfall: { s: 'plant', beats: [[0.62, 0]], b: 0.8, settleAt: 0.9 },
  bwfortress: { s: 'plant', beats: [[0.42, 0]], b: 0.6, settleAt: 0.92 },
  // The Tempest.
  tpstreak: { s: 'skim', beats: [[null, 2]], drive: 7 },
  tpdouble: { s: 'skim', beats: [[0.28, 1.5], [0.6, 1.5]], pre: 0.1, drive: 4, b: 0.6 },
  tpflash: { s: 'skim', beats: [[null, 0]], drive: 8 },
  tpturn: { s: 'skim', beats: [[0.5, 2]], pre: 0.2 },
  tplift: { s: 'skim', beats: [[null, 0]], b: 0.9 },
  tpjabs: { s: 'skim', beats: [[0.2, 1], [0.42, 1], [0.64, 1.5]], pre: 0.08, drive: 5, b: 0.6 },
  tpcross: { s: 'skim', beats: [[0.3, 1.5], [0.6, 1.5]], pre: 0.1, drive: 5 },
  tpsweep: { s: 'skim', beats: [[null, 0]], drive: 6 },
  tplunge: { s: 'skim', beats: [[null, 1]], drive: 10 },
  tpblink: { s: 'skim', beats: [[0.6, 0]], b: 1.1, settleAt: 0.88 },
  tpwhirl: { s: 'skim', beats: [[0.66, 2]], pre: 0.2, b: 1 },
  tpdive: { s: 'skim', beats: [[0.58, 0]], b: 1.2 },
  tpdash: { s: 'skim', beats: [[null, 0]], drive: 8 },
  tpslam: { s: 'skim', beats: [[0.5, 0]], b: 1.1 },
  tpstep: { s: 'skim', beats: [[0.6, 0]], b: 0.9 },
  tparc: { s: 'skim', beats: [[0.3, 1.5], [0.62, 1.5]], pre: 0.12, drive: 4 },
  tprush: { s: 'skim', beats: [[0.62, 0]], b: 1 },
  tpcleave: { s: 'skim', beats: [[0.48, 2]], pre: 0.2, drive: 6, b: 1.1 },
  tpclap: { s: 'skim', beats: [[0.44, 1.5]], pre: 0.2, b: 1 },
  tpfall: { s: 'skim', beats: [[0.6, 0]], b: 1.2, settleAt: 0.9 },
  // The Thunderguard.
  tgcut: { s: 'dart', beats: [[null, 3]], drive: 5 },
  tgreturn: { s: 'dart', beats: [[0.52, 3]], pre: 0.3 },
  tgflick: { s: 'dart', beats: [[0.3, 2], [0.62, 2]], pre: 0.12, drive: 3, b: 0.7 },
  tglunge: { s: 'dart', beats: [[null, 2]], drive: 8 },
  tgbash: { s: 'dart', beats: [[null, 2]], drive: 8, lean: 0.14 },
  tgsweep: { s: 'dart', beats: [[null, 0]], drive: 4 },
  tgdrive: { s: 'dart', beats: [[null, 2]], drive: 10 },
  tgrise: { s: 'dart', beats: [[null, 0]], b: 1.2 },
  tgspin: { s: 'dart', beats: [[0.6, 3]], pre: 0.3 },
  tgstrike: { s: 'dart', beats: [[0.56, 0]], b: 1.3, settleAt: 0.88 },
  tgclap: { s: 'dart', beats: [[0.56, 3]], pre: 0.3, drive: 4, b: 1.3 },
  tgstorm: { s: 'dart', beats: [[0.7, 0]], b: 1.2 },
  tgflash: { s: 'dart', beats: [[null, 0]], drive: 6 },
  tgslam: { s: 'dart', beats: [[0.56, 0]], b: 1.3 },
  tgrush: { s: 'dart', beats: [[0.62, 0]], b: 1 },
  tgcleave: { s: 'dart', beats: [[0.58, 3]], pre: 0.2, drive: 6, b: 1.3 },
  tgthunderclap: { s: 'dart', beats: [[0.5, 2]], pre: 0.25, b: 1.2 },
  tgguard: { s: 'dart', beats: [[0.3, 1]], pre: 0.2, b: 0.8 },
  tgfall: { s: 'dart', beats: [[0.62, 0]], b: 1.3, settleAt: 0.9 },
  // The Warrior.
  sweep: { s: 'skip', beats: [[null, 4]], drive: 6 },
  flashcut: { s: 'skip', beats: [[null, 5]], drive: 8 },
  spinback: { s: 'skip', beats: [[0.58, 3]], pre: 0.3 },
  shove: { s: 'skip', beats: [[null, 3]], drive: 7, lean: 0.12 },
  drivestab: { s: 'skip', beats: [[null, 4]], drive: 10 },
  leapchop: { s: 'skip', beats: [[0.55, 6]], pre: 0.45, b: 1.3 },
  skysplit: { s: 'skip', beats: [[0.6, 0]], b: 1.5 },
  plunge: { s: 'skip', beats: [[0.56, 0]], b: 1.4 },
  // The Paladin.
  pslash: { s: 'march', beats: [[null, 1.5]], drive: 4 },
  bash: { s: 'march', beats: [[null, 1.5]], drive: 7, lean: 0.12 },
  pthrust: { s: 'march', beats: [[null, 1]], drive: 8 },
  smite: { s: 'march', beats: [[0.43, 3]], pre: 0.32, drive: 5, b: 0.9 },
  ploath: { s: 'march', beats: [[null, 0]], drive: 3 },
  pldawn: { s: 'march', beats: [[null, 2]], drive: 6 },
  // (Shield Rush: one shove in a basic string; as the skill, a march of stamps behind the wall.)
  shieldrush: { s: 'march', beats: (dur) => (dur > 0.7 ? [[0.22, 1.5], [0.4, 1.5], [0.58, 1.5], [0.8, 2.5]] : [[null, 1.5]]), pre: 0.14, drive: 4 },
  plhalo: { s: 'march', beats: [[null, 2]], b: 0.7 },
  guardspin: { s: 'march', beats: [[null, 1.5]] },
  ascend: { s: 'march', beats: [[null, 3]], b: 1 },
  pllance: { s: 'march', beats: [[null, 1]], drive: 10 },
  kneelstab: { s: 'march', beats: [[null, 0]], drive: 6 },
  shieldslam: { s: 'march', beats: [[0.5, 4]], pre: 0.32, b: 1 },
  plfall: { s: 'march', beats: [[0.55, 5]], pre: 0.45, b: 1.2 },
  plsunrise: { s: 'march', beats: [[0.6, 4]], pre: 0.35, b: 1 },
  consecrate: { s: 'march', beats: [[null, 3]], pre: 0.3, b: 0.8 },
  plverdict: { s: 'march', beats: [[0.66, 0]], b: 1, settleAt: 0.86 },
  // (Her own Titan Breaker and Whirlwind: data/path-skills.js.)
  // The Berserker.
  cleave1: { s: 'bound', beats: [[null, 6]], drive: 6 },
  cleave2: { s: 'bound', beats: [[null, 5]], drive: 4 },
  reaver: { s: 'bound', beats: [[0.47, 6]], pre: 0.4, b: 1.5 },
  flurry: { s: 'bound', beats: [[0.15, 3], [0.55, 2], [0.75, 3]], pre: 0.12, drive: 5, b: 1 },
  axehurl: { s: 'bound', beats: [[0.42, 3], [0.68, 3]], pre: 0.2 },
  gyre: { s: 'bound', beats: [[0.5, 6]], pre: 0.3 },
  bodyslam: { s: 'bound', beats: [[0.55, 6]], pre: 0.4, b: 1.6 },
  dragrise: { s: 'bound', beats: [[null, 0]], b: 1.4 },
  bkgore: { s: 'bound', beats: [[null, 4]], drive: 10 },
  rampage: { s: 'bound', beats: [[0.064, 2], [0.227, 4], [0.384, 4], [0.724, 0]], pre: 0.12, b: 1.4 },
  bkeclipse: { s: 'bound', beats: [[0.68, 0]], b: 1.2, settleAt: 0.86 },
  // (His own Titan Breaker and Whirlwind: data/path-skills.js.)
};
function footwork(mv, p, dur, fw, hit) {
  if (!mv) return mv;
  const S = STEP_STYLES[fw.s];
  const beats = (typeof fw.beats === 'function' ? fw.beats(dur) : fw.beats).map(([at, h]) => [at ?? hit ?? 0.45, h]);
  const pre = fw.pre ?? 0.26;
  let up = 0;
  let air = 0;
  let plant = 0;
  let from = 0.02;
  for (const [at, h] of beats) {
    const a = Math.max(from, at - pre);
    if (h > 0 && at > a) {
      const k = bump(p, a, at);
      up += h * S.hk * k;
      air = Math.max(air, clamp01(k * 1.6));
    }
    plant = Math.max(plant, bump(p, at - 0.02, Math.min(1, at + 0.16)));
    from = at + 0.04;
  }
  const first = beats[0][0];
  const last = beats[beats.length - 1][0];
  const drive = (fw.drive ?? 0) * ease(seg(p, Math.max(0, first - pre), first)) * (1 - soft(seg(p, last + 0.12, 1)));
  const s = fw.settleAt ?? Math.min(0.88, last + 0.22);
  const bounce = (fw.b ?? S.b) * (1.8 * bump(p, s, s + (1 - s) * 0.45) + 0.7 * bump(p, s + (1 - s) * 0.45, s + (1 - s) * 0.85)) / 1.8;
  const base = mv.rig;
  return {
    ...mv,
    lift: (mv.lift ?? 0) + up + bounce * 2.6,
    lunge: (mv.lunge ?? 0) + drive,
    tilt: (mv.tilt ?? 0) + (fw.lean ?? S.lean) * plant,
    rig: (r) => {
      base?.(r);
      // (A march lifts the knee without leaving the ground; the others leave it.)
      if (air > 0.05) {
        if (fw.s !== 'march' || up > 1.2) r.air = true;
        legsTo(r, air, S.air[0], S.air[1]);
      } else if (plant > 0.05 && !r.air) {
        legsTo(r, plant * 0.8, S.plant[0], S.plant[1]);
        r.squat = Math.max(r.squat ?? 0, q(S.squat * plant));
      }
      if (fw.s === 'bound' && plant > 0.4) r.hairLift = 1;
    },
  };
}
const HEFT = new Set(['sword', 'axe', 'spear', 'staff']);
// A staff is longer than she is tall: pointed steeply down it would run through the floor, so its
// downward angles are eased toward level (front and back alike).
function staffed(mv) {
  if (!mv || mv.weapon == null || mv.orbit) return mv;
  const w = ((((mv.weapon % 360) + 360) % 360));
  let v = w;
  if (w > 100 && w <= 180) v = 100 + (w - 100) * 0.3;
  else if (w > 180 && w < 260) v = 260 - (260 - w) * 0.3;
  return v === w ? mv : { ...mv, weapon: mv.weapon + (v - w) };
}

// Feet step rather than slide (the art standard: a foot on the ground moves only by stepping): the
// pose a moment earlier is solved too, and a foot that's down in both but has shifted along the
// floor is lifted a little while it travels (half-pixel steps, up to 2.5 px), so the slide reads
// as a step. Moves stay pure functions of their progress.
const STEP_BACK = [1 / 48, 1 / 24, 1 / 12];
function footAt(mv) {
  const r = restRig();
  mv?.rig?.(r);
  return r;
}
function stepped(mv, prevs) {
  if (!mv || !mv.rig) return mv;
  const a = footAt(mv);
  if (a.air) return mv;
  // (Against each earlier moment looked at, so a stance that changes in a single frame still
  // reads as a quick step for a beat after it.)
  const bs = prevs.filter(Boolean).map(footAt).filter((b) => !b.air);
  if (!bs.length) return mv;
  // (Where a foot is on the floor: its hip, which draws in toward the middle as the hips turn
  // (`hipIn`, render/hero.js), plus the foot's own reach.)
  const HIP = { frontLeg: [16.6, 14], backLeg: [11.4, 14] };
  const floorX = (r, leg) => HIP[leg][0] + (HIP[leg][1] - HIP[leg][0]) * (r.hipIn ?? 0) + r[leg][0];
  const lifts = ['frontLeg', 'backLeg'].map((leg) => {
    if (a[leg][1] < -0.01) return 0;
    const moved = Math.max(0, ...bs.filter((b) => b[leg][1] >= -0.01).map((b) => Math.abs(floorX(a, leg) - floorX(b, leg))));
    return Math.min(2.5, Math.round(Math.max(0, moved - 0.5) * 1.4 * 2) / 2);
  });
  if (!lifts[0] && !lifts[1]) return mv;
  const base = mv.rig;
  return { ...mv, rig: (r) => {
    base(r);
    if (r.air) return;
    for (const [i, leg] of ['frontLeg', 'backLeg'].entries()) if (lifts[i] && r[leg][1] >= -0.01) r[leg] = [r[leg][0], -lifts[i], r[leg][2]];
  } };
}

// Moves are written in phases (a wind-up, the blow, the follow-through), each holding the free
// hand, the legs, the hips and the crouch in its own spot, so at each change of phase they would
// jump there in one frame. Every pose is the weighted mix of the poses a moment either side of it
// (GLIDE seconds each way): within a phase nothing changes, and across a change the body glides
// over a few frames instead of popping. Centred, so blows land on time. The weapon and the aimed
// arm glide too, each angle unwound from its neighbour's so a spin still turns the way it spins.
const GLIDE = 0.05;
const GLIDE_AT = [[-1, 1], [-2 / 3, 2], [-1 / 3, 3], [0, 4], [1 / 3, 3], [2 / 3, 2], [1, 1]];
const GLIDE_ARRAYS = ['frontLeg', 'backLeg', 'backArm', 'frontArm'];
const GLIDE_NUMBERS = ['squat', 'tx', 'by', 'hx', 'hy', 'cape', 'armSide', 'tilt'];
const GLIDED = new Map();
const copyRig = (r) => { const c = { ...r }; for (const k of GLIDE_ARRAYS) if (Array.isArray(r[k])) c[k] = [...r[k]]; return c; };
function glidedAt(kind, p, dur, feel) {
  const key = `${kind}|${p}|${dur}|${feel?.weapon ?? ''}|${feel?.hit ?? ''}|${feel?.fin ? 1 : 0}`;
  const kept = GLIDED.get(key);
  if (kept !== undefined) return kept;
  const mid = posedAt(kind, p, dur, feel);
  let out = mid;
  if (mid) {
    const h = GLIDE / Math.max(0.05, dur);
    const samples = GLIDE_AT.map(([o, w]) => [o === 0 ? mid : posedAt(kind, clamp01(p + o * h), dur, feel), w]).filter(([m]) => m);
    const total = samples.reduce((n, [, w]) => n + w, 0);
    const avg = (k) => (typeof mid[k] === 'number' ? samples.reduce((n, [m, w]) => n + (m[k] ?? 0) * w, 0) / total : mid[k]);
    // (Her lean unwound round the circle from the middle sample: a flip that turns her a whole way
    // round and comes out at 0 again (Skylark, Petal Flip) averaged 2 pi with 0 into a half turn,
    // drawing her upside down for a frame. 2026-12-04, tools/popcheck.mjs.)
    const TAU = Math.PI * 2;
    const tiltAvg = typeof mid.tilt === 'number' ? samples.reduce((n, [m, w]) => n + (mid.tilt + ((((m.tilt ?? 0) - mid.tilt) % TAU) + TAU * 1.5) % TAU - Math.PI) * w, 0) / total : mid.tilt;
    out = { ...mid, lift: avg('lift'), lunge: avg('lunge'), tilt: tiltAvg };
    // (Angles: each sample unwound from the one before it, out from the middle both ways.)
    // (Not a hefted weapon's fist: it goes round behind the head on purpose, kept under its cap.)
    for (const k of HEFT.has(feel?.weapon) ? ['weapon'] : ['weapon', 'arm']) {
      if (typeof mid[k] !== 'number' || samples.some(([m]) => typeof m[k] !== 'number')) continue;
      // (Not the Warrior's own swings: drawn smooth and one way round (tests/anim.test.js), they keep
      // their exact speed. Mixing a fast cut with the moments either side smeared it over twice the
      // frames, started it early, and flicked the blade where the mix switched on. 2026-12-03.)
      if (WR_CRISP.has(kind)) continue;
      const c = samples.findIndex(([m]) => m === mid);
      const un = samples.map(([m]) => m[k]);
      const near = (v, ref) => ref + ((((v - ref) % 360) + 540) % 360) - 180;
      // (A blow so fast it turns the blade near half a circle between two samples would be unwound
      // the wrong way round, flipping the blade for a frame or two (the forward air did): past
      // 100 degrees, it's unwound through the moments in between.)
      const ps = GLIDE_AT.map(([o]) => clamp01(p + o * h));
      const through = (i, j) => {
        let v = un[j];
        if (Math.abs(near(un[i], v) - v) <= 100) return near(un[i], v);
        for (let n = 1; n <= 4; n++) {
          const m = posedAt(kind, ps[j] + ((ps[i] - ps[j]) * n) / 4, dur, feel)?.[k];
          if (typeof m === 'number') v = near(m, v);
        }
        return near(un[i], v);
      };
      for (let i = c + 1; i < un.length; i++) un[i] = through(i, i - 1);
      for (let i = c - 1; i >= 0; i--) un[i] = through(i, i + 1);
      // (Only across a real jump, one step far bigger than the rest: a swing or a spin keeps its
      // own exact path, its reach and its speed.)
      const steps = un.slice(1).map((v, i) => Math.abs(v - un[i]));
      const big = Math.max(...steps);
      const rest = steps.filter((x) => x !== big).sort((x, y) => x - y);
      const usual = rest[Math.floor(rest.length / 2)] ?? 0;
      if (samples.some(([m]) => m.orbit || Math.sign(m.turn ?? 1) !== Math.sign(mid.turn ?? 1))) continue;
      // (Faded in by how far the jump stands out, never switched on and off: switching snapped the
      // blade between its own angle and the smoothed one from one frame to the next, 2026-12-03.)
      const g = clamp01((big - Math.max(20, usual * 3 + 8)) / 30);
      if (g <= 0) continue;
      out[k] = lerp(mid[k], samples.reduce((n, [, w], i) => n + un[i] * w, 0) / total, g);
    }
    if (samples.some(([m]) => m.rig)) {
      out.rig = (r) => {
        const base = copyRig(r);
        const posed = samples.map(([m, w]) => {
          const c = copyRig(base);
          m.rig?.(c);
          return [c, w];
        });
        mid.rig?.(r);
        const own = copyRig(r);
        const mix = (get) => posed.reduce((n, [c, w]) => n + (get(c) ?? 0) * w, 0) / total;
        for (const k of GLIDE_ARRAYS) if (Array.isArray(r[k])) r[k] = r[k].map((_, i) => mix((c) => c[k]?.[i] ?? r[k][i]));
        // (A free hand gliding between two spots on either side of its shoulder would pass through
        // it, folding the arm shut: that hand keeps its own spot. Offsets from the shoulder as
        // render/hero.js rests the hand: 1.4 out, 9.4 down.)
        for (const [k, out] of [['backArm', -1.4], ['frontArm', 1.4]]) {
          if (Array.isArray(r[k]) && Math.hypot(out + r[k][0], 9.4 + r[k][1]) < 3.2) r[k] = own[k];
        }
        // (And a foot gliding up past its hip would fold the knee shut: 15.4 is hip to ankle.)
        for (const k of ['frontLeg', 'backLeg']) if (Array.isArray(r[k]) && Math.hypot(r[k][0], 15.4 + r[k][1]) < 4.2) r[k] = own[k];
        for (const k of GLIDE_NUMBERS) if (posed.some(([c]) => typeof c[k] === 'number')) r[k] = mix((c) => c[k]);
        // (Back on the rig's half-pixel grid, leg angles to 2 degrees, so poses still come round.)
        const half = (v) => Math.round(v * 2) / 2;
        for (const k of ['frontLeg', 'backLeg']) if (r[k]) r[k] = [half(r[k][0]), half(r[k][1]), Math.round((r[k][2] ?? 0) / 2) * 2];
        for (const k of ['backArm', 'frontArm']) if (r[k]) r[k] = r[k].map(half);
        for (const k of ['squat', 'tx', 'by', 'hx', 'hy']) r[k] = half(r[k] ?? 0);
        r.cape = Math.round(r.cape ?? 0);
        r.tilt = Math.round(r.tilt ?? 0);
        r.armSide = Math.round((r.armSide ?? 1) * 4) / 4;
        // (Taking off or landing: how far off the ground, so the hips ease up and down too.)
        const air = posed.reduce((n, [c, w]) => n + (c.air ? w : 0), 0) / total;
        if (air > 0 && air < 1) r.airK = Math.round(air * 4) / 4;
      };
    }
  }
  if (GLIDED.size >= POSED_MAX) GLIDED.delete(GLIDED.keys().next().value);
  GLIDED.set(key, out);
  return out;
}

// Follow-through (2026-12-05, the player, after the Archer's Z string: "now this animation needs to
// be passed on all warrior and mage skills"): her twin-tails and skirt ride a soft spring on her
// body's motion through every combat move, so they trail behind as she drives forward, swing on
// past her when she stops, and settle in a couple of bounces, instead of only flipping between
// poses. Still a pure function of the move's progress (never the clock): the spring is run from a
// little before this moment up to it, through the move's own poses. Added on top of whatever the
// move swings them to itself. (Combat moves only: the Warrior's, the Mage's and the Archer's.)
const FOLLOW = { span: 0.42, dt: 1 / 50, k: 190, c: 11 };
const FOLLOWS = (kind) => kind.startsWith('wr') || kind.startsWith('mg') || kind.startsWith('qv');
function followed(kind, p, dur, feel, mv) {
  if (!mv?.rig || !FOLLOWS(kind)) return mv;
  const D = Math.max(0.05, dur);
  const p0 = Math.max(0, p - FOLLOW.span / D);
  const n = Math.max(1, Math.round(((p - p0) * D) / FOLLOW.dt));
  const at = (pp) => posedAt(kind, clamp01(pp), dur, feel);
  // (Where her head is driven: her step and lean along the floor, her lift and squash up and down;
  // and the weapon's angle. A flip's whole turns aren't a lean: only its step counts.)
  const drive = (m, last) => {
    const t = m?.tilt ?? 0;
    const w = m?.weapon ?? 0;
    const wu = last == null ? w : last + ((((w - last) % 360) + 540) % 360) - 180;
    return [(m?.lunge ?? 0) + (Math.abs(t) < 1.2 ? 30 * t : 0), (m?.lift ?? 0) - 20 * (m?.squash ?? 0), wu];
  };
  const h = (p - p0) / n;
  let prev = drive(at(p0));
  let vel = [0, 0, 0];
  const x = [0, 0, 0];
  const v = [0, 0, 0];
  for (let i = 1; i <= n; i++) {
    const cur = drive(at(p0 + h * i), prev[2]);
    const nv = cur.map((c, j) => (c - prev[j]) / FOLLOW.dt);
    for (const j of [0, 1, 2]) {
      const acc = i > 1 ? (nv[j] - vel[j]) / FOLLOW.dt : 0;
      // (The spring pulls it home; her body's own acceleration throws it the other way.)
      v[j] += (-FOLLOW.k * x[j] - FOLLOW.c * v[j] - acc) * FOLLOW.dt;
      x[j] += v[j] * FOLLOW.dt;
    }
    vel = nv;
    prev = cur;
  }
  // (Soft-capped: a little sway shows even on a small move, a big lunge never throws them past
  // what the hair can reach.)
  const hair = 3 * Math.tanh(x[0] / 12);
  const tip = 5 * Math.tanh(x[0] / 10);
  const cape = 6 * Math.tanh(x[0] / 12);
  const up = Math.tanh(x[1] / 4);
  // Coming out of the move (the blows long done), the weapon swings on a little past where it's
  // going and settles back, and her body gives a soft bob as she lands in her stance: the overshoot
  // and settle every beat of the Archer's string has. (Faded in late, so no blow's reach or timing
  // moves: the hitboxes come from the same poses.)
  const late = soft(seg(p, 0.68, 0.8));
  // (Not the Mage's staff, 2026-12-05, the player: "the staff wiggles waaay too much".)
  const wob = kind.startsWith('mg') ? 0 : late * 12 * Math.tanh(x[2] / 30);
  const bob = SQUASH_HAND.has(kind) || SQUASH_BEATS.has(kind) ? late * 0.03 * Math.tanh(x[1] / 3) : 0;
  if (Math.abs(hair) < 0.5 && Math.abs(tip) < 0.5 && Math.abs(cape) < 0.5 && Math.abs(up) < 0.6 && Math.abs(wob) < 0.5 && Math.abs(bob) < 0.004) return mv;
  const base = mv.rig;
  const out = { ...mv, rig: (r) => {
    base(r);
    r.hair = Math.max(-3, Math.min(3, Math.round((r.hair ?? 0) + hair)));
    r.hairTip = Math.max(-6, Math.min(5, Math.round((r.hairTip ?? r.hair ?? 0) + tip)));
    r.cape = Math.round((r.cape ?? 0) + cape);
    // (Dropping fast they float up a step; thrown up, they hang down.)
    if (!r.hairLift && Math.abs(up) >= 0.6) r.hairLift = up > 0 ? 1 : -1;
  } };
  if (typeof mv.weapon === 'number' && Math.abs(wob) >= 0.5 && !mv.orbit) out.weapon = mv.weapon - wob;
  if (bob) out.squash = Math.max(-0.16, Math.min(0.16, (mv.squash ?? 0) - bob));
  return out;
}

// (Solved poses are kept: moves step through fixed moments, so the same few come round again and
// again, and the step check above solves each one four times over.)
const POSED = new Map();
const POSED_MAX = 6000;
export function moveAt(kind, progress, dur = 0.35, feel = null) {
  const p = clamp01(progress);
  const key = `${kind}|${p}|${dur}|${feel?.weapon ?? ''}|${feel?.hit ?? ''}|${feel?.fin ? 1 : 0}`;
  const kept = POSED.get(key);
  if (kept !== undefined) return kept;
  const mv = glidedAt(kind, p, dur, feel);
  const out = followed(kind, p, dur, feel, stepped(mv, STEP_BACK.filter((d) => p > d).map((d) => glidedAt(kind, p - d, dur, feel))));
  if (POSED.size >= POSED_MAX) POSED.delete(POSED.keys().next().value);
  POSED.set(key, out);
  return out;
}

// The held wind-up (the combat remake from the pro footage, 2026-12-03): in the fighting games a big
// blow snaps up into its wind-up and holds there, coiled, until the cut, so it can be read. Here the
// string enders and the skills reach about all of their wind-up in its first 62% and creep the last
// bit into its peak over the rest (never dead still), the cut on the same frame as before. (Not
// Rush: its wind-up is a running stride, and held its planted feet slid, tests/rig.test.js.) The
// drawing's own moment each wind-up ends (0-1 of the drawing).
// (The wake-up roll's pose, `way` 1 forward, -1 back: render/moves.js wrroll.)
function wakeRollPose(p, way) {
  const t = ease(seg(p, 0, 0.8));
  const up = soft(seg(p, 0.75, 1));
  return {
    weapon: lerp(-30, WR_W, up), arm: lerp(140, WR_A, up), tilt: way * t * Math.PI * 2, air: 1, lift: 5 * Math.sin(Math.PI * t),
    rig: (r) => {
      if (up < 0.5) tuck(r);
      r.backArm = [q(-2 * (1 - up)), q(-2 * (1 - up))];
      r.hairLift = up < 0.5 ? -1 : 0;
      r.squat = q(1.6 * up * (1 - up) * 4);
    },
  };
}

const WIND_HOLD = {
  wrskybreak: 0.18, wrcleave: 0.22, wrquake: QUAKE - 0.06, wrmeteor: METEOR - 0.07,
  wrrising: RISE - 0.09, wrwave: WAVE - 0.1, wrcrash: 0.3, wrcrashair: 0.22, wrbreaker: BRK - 0.08,
};
export const heldWind = (p, w) => {
  if (p >= w) return p;
  const t = p / w;
  return w * (t < 0.62 ? (0.95 * t) / 0.62 : 0.95 + (0.05 * (t - 0.62)) / 0.38);
};

// Through a held wind-up the body coils back off the blow: leaning away and sunk a little lower, let go into the cut (the coil the fighting games' heavies show).
function coiled(mv, p, w) {
  const k = p < w ? soft(clamp01((p / w - 0.25) / 0.75)) : 1 - ease(clamp01((p - w) / 0.05));
  if (k <= 0) return mv;
  const own = mv.rig;
  return {
    // (No shift back of the whole figure: it slid her planted feet, tests/rig.test.js.)
    ...mv, tilt: (mv.tilt ?? 0) - 0.09 * k,
    rig: (r) => {
      own?.(r);
      r.squat = q((r.squat ?? 0) + 1.4 * k);
    },
  };
}

function posedAt(kind, progress, dur = 0.35, feel = null) {
  // Life-skill moves hold their own tool, so the weapon's feel doesn't bend them.
  // (An arm raised past the shoulder goes behind the big head, so it never covers the face.)
  if (LIFE_MOVES[kind]) {
    const mv = rawMoveAt(kind, clamp01(progress), dur);
    return mv.arm > 135 ? { ...mv, armBack: true } : mv;
  }
  if (!MOVES[kind]) return null;
  const f = FEEL[feel?.weapon] ?? {};
  // (A drawing with its own contact moment (CONTACT) is re-timed so that moment falls on the blow's
  // own frame, wherever the move's frame data puts it: the wind-up squeezed or stretched before it,
  // the follow-through after. Frame data can be tuned without redrawing. 2026-12-03.)
  let hit = feel?.hit;
  let p;
  const c = CONTACT[kind];
  if (c != null && hit != null && hit > 0.02 && hit < 0.98) {
    p = contactTime(kind, clamp01(progress), hit, dur, f);
    hit = Array.isArray(c) ? c[0] : c;
  } else p = bend(clamp01(progress), feel?.hit, f.pre, f.post);
  if (WIND_HOLD[kind] != null) p = heldWind(p, WIND_HOLD[kind]);
  // (Not the finishers' rebound hop on the Warrior's own: each finisher draws its own landing.)
  let mv = after(sway(kind, p, dur, rawMoveAt(kind, p, dur), f), p, hit, f, feel?.fin && !WR_CRISP.has(kind));
  if (WIND_HOLD[kind] != null) mv = coiled(mv, p, WIND_HOLD[kind]);
  if (END_POSES[kind]) mv = heldEnd(mv, p, END_POSES[kind]);
  if (HEFT.has(feel?.weapon)) mv = hefted(mv, kind, p);
  if (feel?.weapon === 'staff') mv = staffed(mv);
  if (FOOTWORK[kind]) mv = footwork(mv, p, dur, FOOTWORK[kind], hit);
  // A fighting move that ends on a long dead-still hold settles with two soft bounces instead of
  // freezing (CLAUDE.md: nothing sits frozen), back to rest by its last moment.
  const tail = frozenTail(kind, dur);
  if (tail > 0.25) mv = { ...mv, lift: (mv.lift ?? 0) + settle(p, 1 - tail) };
  return mv;
}

// How much of a fighting move's end (0-1 of its progress) the figure holds dead still: measured once
// per move from its own poses. Life, social and emote moves keep their holds (a sit is a sit).
const FROZEN = new Map();
const restRig = () => ({ tx: 0, by: 0, hx: 0, hy: 0, frontLeg: [0.8, 0, 0], backLeg: [-0.8, 0, 0], backArm: [0, 0], armSide: 1, air: false, squat: 0, hairLift: 0, cape: 0, eyes: 'open', mouth: null, tilt: 0 });
function poseSig(mv) {
  const r = restRig();
  mv.rig?.(r);
  return [mv.weapon, mv.arm, mv.lift ?? 0, mv.lunge ?? 0, (mv.tilt ?? 0) * 20, r.squat, ...r.frontLeg, ...r.backLeg, ...r.backArm, r.tilt / 4, r.hx ?? 0].map((v) => Number(v) || 0);
}
function frozenTail(kind, dur) {
  if (FROZEN.has(kind)) return FROZEN.get(kind);
  let tail = 0;
  if (!SOCIAL_MOVES[kind] && !EMOTE_MOVES[kind] && !LIFE_MOVES[kind]) {
    const N = 60;
    const end = poseSig(rawMoveAt(kind, 1, dur));
    let k = N;
    while (k > 0 && poseSig(rawMoveAt(kind, (k - 1) / N, dur)).reduce((a, v, j) => a + Math.abs(v - end[j]), 0) < 1.5) k--;
    tail = (N - k) / N;
  }
  FROZEN.set(kind, tail);
  return tail;
}
// Two soft bounces after `a` (the second smaller), at rest again before the end.
const settle = (p, a) => 1.8 * bump(p, a, a + (1 - a) * 0.45) + 0.7 * bump(p, a + (1 - a) * 0.45, a + (1 - a) * 0.85);

// A bob that starts and ends at rest, so figures join without a jump.
const bob = (p, dur, per = 1.1) => Math.sin(p * Math.PI * 2 * Math.max(1, Math.round(dur / per)));

// ---- Her moves on the combat joints (2026-12-03, the player's pick) ----
// Each move is drawn as before (MOVES), then put on the combat joints here (onJoints): her arms go
// where the drawing says (over her head they go behind it), both hands take the hilt for the big
// swings, her head and twin-tails trail the body and swing past it, and her blows end held level, so
// a big sword's crossguard never digs into the floor. Her back stays straighter as each lands
// (FOOTWORK `lean: 0`). (The heavy cleave was drawn on the joints from the start.)
// (For the dev films, tools/zz-rigtest.html: with `__tenguPlain` set before this loads, each move
// as it was drawn before is kept beside it as `kind~`, to show the two side by side.)
const JOINTS = {
  // ---- The skills (the combo toolkit, world/melee.js WR_SKILLS) ----
  // (Rush: one hand on the sprint, the free arm thrown back; both for the big arc as she arrives.)
  wrrush: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, RUSH - 0.12, RUSH - 0.06)) * (1 - soft(seg(p, RUSH + 0.1, RUSH + 0.26))), from: RUSH - 0.1, hit: RUSH, lean: 0.6,
    reach: keyed(p, [[0, 8.6], [RUSH - 0.1, 8.6], [RUSH, 9.4], [RUSH + 0.14, 8.6]]),
  }),
  // (Rising Edge: both hands through the crouch; the free fist let go to fling up beside the blade.)
  wrrising: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, RISE - 0.09)) * (1 - soft(seg(p, RISE - 0.05, RISE + 0.02))), from: RISE - 0.09, hit: RISE, lean: 1,
  }),
  // (Gale Fan: both hands on the hilt for both fans over her head and the heavy chop in front.)
  wrgale: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, WHIRL[0] - 0.07)) * (1 - soft(seg(p, 0.6, 0.76))), from: WHIRL[2] - 0.06, hit: WHIRL[2], lean: 0.6,
    reach: keyed(p, [[0, 8.6], [WHIRL[0], 9.2], [WHIRL[1], 9.2], [WHIRL[2], 9.4], [0.6, 8.8], [1, 8.6]]),
  }),
  // (Sword Wave: one hand, the free one pointing them out, then thrown back as the wave goes.)
  wrwave: (mv, p) => onJoints(mv, p, { both: 0, from: WAVE - 0.1, hit: WAVE, lean: 0.6 }),
  // (Crash Down: both hands haul it up and drive it point-down as she drops.)
  wrcrash: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.04, 0.16)), from: 0.3, hit: 0.37, lean: 1 }),
  wrcrashair: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0, 0.12)), from: 0.22, hit: 0.32, lean: 1 }),
  // (Crescent Rise: both hands through the dip, the free one let go to fling forward as it sweeps up.)
  wrcrescent: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.02, CRESC - 0.09)) * (1 - soft(seg(p, CRESC - 0.04, CRESC + 0.03))), from: CRESC - 0.09, hit: CRESC, lean: 1 }),
  // (Petal Flip: one hand, the cut too quick to take it in both.)
  wrpetal: (mv, p) => onJoints(mv, p, { both: 0, from: 0.02, hit: PETAL, lean: 1 }),
  // (Petal Flip's stance: one hand low on the hilt, the other held out open.)
  wrpetalstance: (mv, p) => onJoints(mv, p, { both: 0, from: 0, hit: 5 / 46, lean: 1 }),
  // ---- The specials (2026-12-04) ----
  // (Steel Wave: one hand for the flick, the free one pointing them out, then flung back.)
  wrsteel: (mv, p) => onJoints(mv, p, { both: 0, from: STEEL - 0.1, hit: STEEL, lean: 0.6 }),
  // (Lunge: both hands on the hilt through the dash and the rising cut, the free one let go after.)
  wrlunge: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.03, 0.08)) * (1 - soft(seg(p, LUNGE + 0.06, LUNGE + 0.2))), from: LUNGE - 0.08, hit: LUNGE, lean: 0.6,
    reach: keyed(p, [[0, 8.6], [LUNGE - 0.08, 9], [LUNGE, 9.4], [LUNGE + 0.14, 8.6]]),
  }),
  // (Skylark: both hands for the whip up and the circle, one let go as she opens out of the tuck.)
  wrskylark: (mv, p) => onJoints(mv, p, { both: soft(seg(p, LARK[0] - 0.08, LARK[0] - 0.03)) * (1 - soft(seg(p, 0.5, 0.62))), from: LARK[0] - 0.06, hit: LARK[0], lean: 1 }),
  // (Reel Cut: one hand for the long low reach and the reel; both on the hilt for the chop in the air.)
  wrhook: (mv, p) => onJoints(mv, p, { both: 0, from: HOOK - 0.09, hit: HOOK, lean: 0.6 }),
  wrhookair: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.01, 0.06)) * (1 - soft(seg(p, 0.62, 0.8))), from: HOOK_AIR - 0.09, hit: HOOK_AIR, lean: 0.8 }),
  // (Guard Breaker: both hands the whole way, up, held and down.)
  wrbreaker: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.02, 0.18)) * (1 - soft(seg(p, 0.66, 0.84))), from: BRK - 0.08, hit: BRK, lean: 0.8 }),
  // (Battle Shout: one hand on the sword, the other balled into a fist.)
  wrshout: (mv, p) => onJoints(mv, p, { both: 0, from: (SHOUT.yell - 0.06) / SHOUT.dur, hit: SHOUT.yell / SHOUT.dur, lean: 0.8 }),
  wrthrow: (mv, p) => onJoints(mv, p, { both: 0, from: BOOMER.coil / BOOMER.dur, hit: BOOMER.release / BOOMER.dur, lean: 1 }),
  // (Earthsplitter: both hands from the crouch, up, down and through every tug; one let go as it pops out.)
  wrsplit: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.01, (SPLIT.dip + 0.06) / SPLIT.dur)) * (1 - soft(seg(p, (SPLIT.yank + 0.03) / SPLIT.dur, (SPLIT.yank + 0.1) / SPLIT.dur))), from: (SPLIT.chop - 0.06) / SPLIT.dur, hit: SPLIT.chop / SPLIT.dur, lean: 0.8 }),
  // (Meteor Bonk: both hands on the giant staff to gather it and lift it high; one as she points.)
  mgsummon: (mv, p, dur = MG_METEOR.dur) => {
    const M = MG_METEOR;
    const T = (s) => (s <= M.raise ? s : s + Math.max(0, dur - M.dur)) / dur;
    return onJoints(mv, p, { both: soft(seg(p, 0, T(M.gather))) * (1 - soft(seg(p, T(M.point - 0.08), T(M.point - 0.03)))), from: T(M.point - 0.07), hit: T(M.point), lean: 0.8 });
  },
  // (Fireball Golf: both hands on the club from the address through the finish; one let go to shade
  // her eyes as she watches it.)
  mggolf: (mv, p, dur = GOLF.dur) => onJoints(mv, p, { both: soft(seg(p, 0.01, 0.07)) * (1 - soft(seg(p, (GOLF.finish + 0.04) / dur, (GOLF.finish + 0.12) / dur))), from: (GOLF.impact - 0.06) / dur, hit: GOLF.impact / dur, lean: 1 }),
  // (Lightning Rod: both hands up and down on the staff, one let go to pump a fist as she leans on it.)
  mgrod: (mv, p, dur = ROD.dur) => onJoints(mv, p, { both: soft(seg(p, 0.02, 0.1)) * (1 - soft(seg(p, (ROD.plant + 0.08) / dur, (ROD.plant + 0.16) / dur))), from: (ROD.plant - 0.06) / dur, hit: ROD.plant / dur, lean: 0.8 }),
  // (Blizzard Twirl: both hands on the staff's middle all through the twirl and the burst.)
  mgblizz: (mv, p, dur = blizzDur(BLIZZ.tap)) => onJoints(mv, p, { both: soft(seg(p * dur, 0.01, 0.1)) * (1 - soft(seg(p, (dur - BLIZZ.end + 0.04) / dur, (dur - BLIZZ.end + 0.14) / dur))), from: (blizzStop(dur) - 0.04) / dur, hit: (blizzStop(dur) + 0.06) / dur, lean: 0.6, front: true }),
  mghwave: (mv, p, dur = HWAVE.dur) => onJoints(mv, p, { both: soft(seg(p * dur, 0, 0.08)) * (1 - soft(seg(p * dur, HWAVE.tap + 0.02, HWAVE.tap + 0.12))), from: HWAVE.lift / dur, hit: HWAVE.tap / dur, lean: 0.3 }),
  mgtblink: (mv, p, dur = TBLINK.dur) => onJoints(mv, p, { both: soft(seg(p * dur, 0, 0.05)) * (1 - soft(seg(p * dur, TBLINK.out, TBLINK.out + 0.06))), from: TBLINK.go / dur, hit: TBLINK.out / dur, lean: 0.4 }),
  // (Her Z string: one hand to throw the fireball and flick the crystals; both to hold the staff up
  // through the chain's charge; both to bowl the orb, one let go for the fist pump.)
  mglob: (mv, p) => onJoints(mv, p, { both: 0, from: 0.36, hit: 0.46, lean: 0.8 }),
  mgfan: (mv, p) => onJoints(mv, p, { both: 0, from: 0.3, hit: 0.42, lean: 0.6 }),
  mgchain: (mv, p, dur = 0.78) => onJoints(mv, p, { both: soft(seg(p, 0.04, 0.12)) * (1 - soft(seg(p, 0.33, 0.38))), from: 0.36, hit: 0.44, lean: 0.8 }),
  mgroll: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.06, 0.16)) * (1 - soft(seg(p, 0.74, 0.84))), from: 0.46, hit: 0.56, lean: 1 }),
  // (Her command moves: both hands to gather, lift and thump the staff, one flung up as it erupts; one
  // for the fire dart and the sling off the ice; both hugging it into the ball and swinging it
  // overhead for the bolt.)
  mggeyser: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.04, 0.14)) * (1 - soft(seg(p, 0.6, 0.68))), from: 0.36, hit: 0.44, lean: 0.8 }),
  mgairfire: (mv, p) => onJoints(mv, p, { both: 0, from: 0.38, hit: 0.46, lean: 0.8 }),
  mgairice: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0.02, 0.12)) * (1 - soft(seg(p, 0.33, 0.38))), from: 0.34, hit: 0.44, lean: 0.6 }),
  mgairbolt: (mv, p, dur = 0.58) => onJoints(mv, p, { both: soft(seg(p, 0.02, 0.12)) * (1 - soft(seg(p, 0.56, 0.68))), from: 0.42, hit: 0.5, lean: 1 }),
  mgskid: (mv, p) => onJoints(mv, p, { both: 0, from: 0.4, hit: 0.5, lean: 0.8 }),
  // (Comet Dive: both hands driving the point down.)
  wrcomet: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0, 0.1)), from: COMET[0] - 0.08, hit: COMET[0], lean: 1 }),
  // ---- The dash, the plunge and the landings ----
  // (Slide cut: one hand trailing it through the skid, both for the cut up through them.)
  wrslide: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.3, 0.42)) * (1 - soft(seg(p, 0.62, 0.8))), from: 0.42, hit: 0.54, lean: 0.6,
  }),
  // (Plunge: point-down in both hands.)
  wrplunge: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0, 0.17)), from: 0.04, hit: 0.17, lean: 1 }),
  // (The plunge's touchdown and the landing crouch: one hand (her free hand is on the floor), the
  // head and tails dropping a beat after the body; on the joints so the guard stays out of the floor.)
  wrplungeland: (mv, p) => onJoints(mv, p, { both: 0, from: 0, hit: 0.02, lean: 1 }),
  wrland: (mv, p) => onJoints(mv, p, { both: 0, from: 0, hit: 0.02, lean: 1 }),
  // ---- Grabs (world/grab.js): it rides the blade's tip, so the throws follow the joints too ----
  // (The reach is a stab: one hand, as the thrust.)
  wrgrab: (mv, p) => onJoints(mv, p, { both: 0, from: 0.16, hit: 0.28, lean: 0.8 }),
  // (Holding it up: both hands on the hilt, as drawn; no blow, so no lag.)
  wrhold: (mv, p) => onJoints(mv, p, { both: 1, from: -2, hit: -1, lean: 1 }),
  wrguard: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0, 0.02)), from: -2, hit: -1, lean: 1 }),
  wrguardlow: (mv, p) => onJoints(mv, p, { both: soft(seg(p, 0, 0.02)), from: -2, hit: -1, lean: 1 }),
  wrpummel: (mv, p) => onJoints(mv, p, { both: 1, from: 0.05, hit: 0.45, lean: 1 }),
  // (The throws: both hands heave it round, the free one let go as it flies off.)
  wrthrowf: (mv, p) => onJoints(mv, p, { both: 1 - soft(seg(p, 0.6, 0.8)), from: 0.34, hit: 0.48, lean: 0.8 }),
  // (`front`: the arm kept in front of her head as drawn; swung back past her shoulder it went behind
  // her head and both fists vanished for the whole heave. 2026-12-03.)
  wrthrowb: (mv, p) => onJoints(mv, p, { both: 1 - soft(seg(p, 0.62, 0.82)), from: 0.32, hit: 0.5, lean: 0.8, front: true }),
  wrthrowu: (mv, p) => onJoints(mv, p, { both: 1 - soft(seg(p, 0.56, 0.76)), from: 0.32, hit: 0.44, lean: 1 }),
  wrthrowd: (mv, p) => onJoints(mv, p, { both: 1 - soft(seg(p, 0.6, 0.8)), from: 0.38, hit: 0.48, lean: 0.8 }),
  // (Rising cut: both hands on through the coil and the cut, the hands held before her chest a beat
  // after it (over her head they covered her face), the blade as drawn (pulled on toward its end, it
  // dropped a frame early and spiked); then let go back to the shoulder.)
  wrrise: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.04, 0.26)) * (1 - soft(seg(p, 0.5, 0.7))), from: 0.34, hit: 0.4, rel: [0.64, 0.9], lean: 1,
    reach: keyed(p, [[0, 8.6], [0.3, 8], [0.42, 9.4], [0.6, 8.6], [1, 8.6]]),
  }),
  // (Cross cuts: both hands on the hilt for the three cuts, the joints' body lag on the big third.)
  wrxcut: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0, 0.06)) * (1 - soft(seg(p, 0.62, 0.8))), from: XCUT[2] - 0.06, hit: XCUT[2], rel: [0.64, 0.84], lean: 0.4,
    reach: keyed(p, [[0, 8.6], [XCUT[0], 9.2], [XCUT[1], 8.4], [XCUT[2], 9.4], [0.66, 8.6], [1, 8.6]]),
  }),
  // (Stomp thrust: the point driven out and held level a beat. One hand: the free arm flung back
  // sells the lunge, and a second hand on the hilt crowded her face.)
  wrthrust: (mv, p) => onJoints(mv, p, {
    both: 0, from: 0.37, hit: 0.44, to: [90, 88], rel: [0.56, 0.74], lean: 0.6,
    reach: keyed(p, [[0, 8.6], [0.3, 8], [0.44, 9.6], [0.56, 9.4], [0.74, 8.6], [1, 8.6]]),
  }),
  // (Wheel cut: both hands round the wheel, the blade held out low ahead of her after it.)
  wrwheel: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.04, 0.26)) * (1 - soft(seg(p, 0.64, 0.82))), from: 0.4, hit: 0.5, to: [112, 74], rel: [0.66, 0.86], lean: 0.4,
    reach: keyed(p, [[0, 8.6], [0.3, 8.4], [0.5, 9.4], [0.66, 8.8], [1, 8.6]]),
  }),
  // (Twin stab: the second stab held level; one hand, as the thrust.)
  wrtwinstab: (mv, p) => onJoints(mv, p, {
    both: 0, from: TWIN[1] - 0.08, hit: TWIN[1], to: [92, 86], rel: [0.5, 0.68], lean: 0.6,
    reach: keyed(p, [[0, 8.6], [0.1, 8], [TWIN[0], 9.4], [TWIN[0] + 0.1, 8.2], [TWIN[1], 9.6], [0.5, 9.4], [0.68, 8.6], [1, 8.6]]),
  }),
  // (Shoulder bump: one hand keeps the blade up behind her; the joints add the body's lag and hair.)
  wrbump: (mv, p) => onJoints(mv, p, { both: 0, from: 0.3, hit: 0.4, lean: 0.75 }),
  // ---- The up string ----
  // (Uppercut: both hands through the crouch and the cut, the hands held at her chest as she rises,
  // not over her face; the blade as drawn (pulled on toward its end, it dropped a frame early out of
  // the wind-up and spiked).)
  wrupper: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.04, 0.26)) * (1 - soft(seg(p, 0.5, 0.68))), from: 0.29, hit: 0.38, to: [96, null], rel: [0.5, 0.7], lean: 0.8,
    reach: keyed(p, [[0, 8.6], [0.27, 8], [0.4, 9.4], [0.56, 8.6], [1, 8.6]]),
  }),
  // (Halo: both hands for the wind and the cut, the free one let go as the blade circles overhead.)
  wrhalo: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, HALO - 0.08)) * (1 - soft(seg(p, HALO, HALO + 0.1))), from: HALO - 0.08, hit: HALO, lean: 1,
  }),
  // (Pogo: two upward stabs with both hands at her chest, like a spear.)
  wrpogo: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0, 0.1)) * (1 - soft(seg(p, 0.46, 0.62))), from: POGO[1] - 0.07, hit: POGO[1], lean: 1,
  }),
  // (Hop cut: both hands over the top and down, held out ahead as she lands; the blade as drawn
  // (pulled on toward its end, it turned half round in one frame).)
  wrhopcut: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, HOP - 0.08)) * (1 - soft(seg(p, 0.52, 0.7))), from: HOP - 0.08, hit: HOP, to: [96, null], rel: [0.5, 0.72], lean: 0.5,
    reach: keyed(p, [[0, 8.6], [HOP - 0.08, 8.2], [HOP, 9.4], [0.5, 8.8], [1, 8.6]]),
  }),
  // (Ascend: both hands for the crouch and the rising cut, as the Skybreaker; the free hand lets go
  // for the twirl.)
  wrascend: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, ASCEND - 0.08)) * (1 - soft(seg(p, ASCEND, ASCEND + 0.1))), from: ASCEND - 0.08, hit: ASCEND, lean: 1,
    reach: keyed(p, [[0, 8.6], [ASCEND - 0.08, 8], [ASCEND, 9.4], [ASCEND + 0.1, 8.6]]),
  }),
  // ---- The down string ----
  // (Low sweep: both hands round the sweep.)
  wrsweep: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.04, 0.28)) * (1 - soft(seg(p, 0.56, 0.74))), from: 0.34, hit: 0.42, lean: 0.5,
  }),
  // (Floor skewer: one hand, the free one flung back against the stab.)
  wrfloorstab: (mv, p) => onJoints(mv, p, { both: 0, from: STAB - 0.07, hit: STAB, lean: 0.8 }),
  // (Low cross: both hands for the two low cuts.)
  wrlowx: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0, LOWX[0] - 0.04)) * (1 - soft(seg(p, 0.44, 0.62))), from: LOWX[1] - 0.06, hit: LOWX[1], lean: 1,
  }),
  // (Knee flick: both hands on the slide and the flick, the blade held up before her chest after.)
  wrkneeflick: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, FLICK - 0.06)) * (1 - soft(seg(p, 0.44, 0.62))), from: FLICK - 0.06, hit: FLICK, to: [100, 24], rel: [0.44, 0.66], lean: 1,
    reach: keyed(p, [[0, 8.6], [FLICK - 0.06, 8.2], [FLICK, 9.4], [0.44, 8.8], [1, 8.6]]),
  }),
  // (Quake: both hands up and down into the slam, held there leaning on it.)
  wrquake: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, QUAKE - 0.1)) * (1 - soft(seg(p, 0.62, 0.8))), from: QUAKE - 0.06, hit: QUAKE, lean: 0.4,
    reach: keyed(p, [[0, 8.6], [QUAKE - 0.06, 9.4], [QUAKE, 9], [0.56, 8.8], [1, 8.6]]),
  }),
  // ---- The air string and the Smash airs ----
  // (Air cut: both hands for the chop, the blade held out ahead a beat after it.)
  wraircut: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, 0.22)) * (1 - soft(seg(p, 0.56, 0.74))), from: 0.27, hit: 0.33, to: [124, 64], rel: [0.56, 0.76], lean: 0.5,
    reach: keyed(p, [[0, 8.6], [0.24, 9.4], [0.35, 8.6], [0.56, 8], [1, 8.6]]),
  }),
  // (Air windmill: both hands round the circle, the free one let go once it's over the top.)
  wrairback: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, AIRBACK - 0.08)) * (1 - soft(seg(p, AIRBACK, AIRBACK + 0.12))), from: AIRBACK - 0.08, hit: AIRBACK, lean: 1,
  }),
  // (Meteor: both hands up over her head and down through the smash, held there pitched over.)
  wrmeteor: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, METEOR - 0.1)) * (1 - soft(seg(p, 0.42, 0.6))), from: METEOR - 0.08, hit: METEOR, lean: 1,
    reach: keyed(p, [[0, 8.6], [METEOR - 0.08, 9.4], [METEOR, 9], [0.42, 8.8], [1, 8.6]]),
  }),
  // (Forward air: both hands up over her head and down through the chop.)
  wrfair: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, 0.22)) * (1 - soft(seg(p, 0.5, 0.7))), from: 0.28, hit: 0.34, lean: 1,
    reach: keyed(p, [[0, 8.6], [0.24, 9.4], [0.36, 8.8], [1, 8.6]]),
  }),
  // (Back air: one hand whips it round; the joints add the body's lag and hair.)
  wrbair: (mv, p) => onJoints(mv, p, { both: 0, from: 0.16, hit: 0.3, lean: 1 }),
  // (Up air: both hands for the scoop up over her head.)
  wrairup: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, 0.22)) * (1 - soft(seg(p, 0.36, 0.5))), from: 0.27, hit: 0.34, lean: 1,
  }),
  // ---- The jab and forward strings ----
  wrchop: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, 0.28)) * (1 - soft(seg(p, 0.55, 0.75))), from: 0.35, hit: 0.4, rel: [0.7, 0.86], lean: 0.25,
    reach: keyed(p, [[0, 8.6], [0.3, 9.4], [0.44, 8.6], [0.6, 7.8], [1, 8.6]]),
  }),
  wrcleave: (mv, p) => onJoints(mv, p, {
    both: soft(seg(p, 0.02, 0.22)) * (1 - soft(seg(p, 0.62, 0.8))), from: 0.4, hit: 0.48, to: [134, 46], rel: [0.74, 0.9], lean: 0.2,
    reach: keyed(p, [[0, 8.6], [0.24, 9.4], [0.4, 9.4], [0.49, 8.6], [0.62, 7.8], [1, 8.6]]),
  }),
  wrskybreak: (mv, p) => {
    // (Its scoop starts at her chest, not down by her knees: a big sword's crossguard dug into the
    // floor there. The hands come up first, then the blade tips forward: tipped while they were
    // low, it lay flat by her knees.)
    const out = 1 - soft(seg(p, 0.19, SKY));
    const chest = soft(seg(p, 0, 0.16)) * out;
    let arm = lerp(mv.arm, 116, soft(seg(p, 0, 0.1)) * out);
    // (After the blow her hand comes back down to her shoulder, the blade over it: held high,
    // behind her head, the blade seemed to grow out of it.)
    arm = lerp(arm, Math.min(arm, 96), soft(seg(p, SKY, SKY + 0.08)));
    const m = {
      ...mv, arm, weapon: lerp(mv.weapon, 58, soft(seg(p, 0.05, 0.17)) * out), tilt: (mv.tilt ?? 0) * (1 - chest),
      rig: (r) => {
        mv.rig?.(r);
        r.squat = q((r.squat ?? 0) * (1 - 0.5 * chest));
      },
    };
    // The key frame (2026-12-03, the player's pick): at the top of the cut she holds it there, both
    // arms stretched high and the sword straight up over her head, drawn in front of her, big against
    // the sky, through the top of the leap; then it swings on over to behind her. (On the rig alone
    // the cut passed the top behind her head, her hand over her face: the finisher's peak hid the
    // blade.)
    const key = soft(seg(p, SKY - 0.04, SKY)) * (1 - soft(seg(p, KEY_SKY[0], KEY_SKY[1])));
    const j = onJoints(m, p, {
      both: soft(seg(p, 0.02, 0.16)) * (1 - soft(seg(p, KEY_SKY[0], KEY_SKY[1]))), from: 0.18, hit: SKY,
      reach: keyed(p, [[0, 8.6], [0.17, 8], [SKY, 9.4], [SKY + 0.08, 8.6]]),
    });
    // (Stretched up straight while she holds it, not arched back: arched, the blade leaned back over
    // her and its guard came down across her eyes.)
    const held = { ...j, arm: lerp(j.arm, KEY_SKY[2], key), weapon: lerp(j.weapon, KEY_SKY[3], key), tilt: lerp(j.tilt ?? 0, KEY_SKY[4], key), reach: lerp(j.reach ?? 8.6, KEY_SKY[5], key), firm: j.firm || (p > SKY - 0.04 && p < KEY_SKY[1] + 0.1) };
    // (`firm`: gripped still, so the follow-through doesn't carry the blade on past the held pose and
    // back: it tipped the blade back over her eye on the frames either side of it. Kept on until the
    // blade has settled behind her: let go mid-swing, the follow-through cut in all at once and the
    // blade jumped 34 degrees.)
    // (Her hands stay in front of her head once the blow is out, as they come down: behind it, the
    // blade swung round with no hands on it for two frames.)
    // (In front only while it stands up: tipping back over her as she lets go, its guard came across
    // her eye, so from there it goes behind her head as before.)
    return key > 0.5 && held.weapon > -8 ? { ...held, armBack: false, back: false } : { ...held, armBack: j.armBack && p < SKY };
  },
};
for (const [kind, layer] of Object.entries(JOINTS)) {
  const own = MOVES[kind];
  if (globalThis.__tenguPlain) {
    const was = `${kind}~`;
    MOVES[was] = own;
    for (const table of [CONTACT, CUT_FROM, FOOTWORK, END_POSES]) if (table[kind] != null) table[was] = table[kind];
    if (WR_CRISP.has(kind)) WR_CRISP.add(was);
  }
  MOVES[kind] = (p, dur) => layer(own(p, dur), p, dur);
  if (FOOTWORK[kind]) FOOTWORK[kind] = { ...FOOTWORK[kind], lean: 0 };
}
