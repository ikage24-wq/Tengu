// Combos. Basic attacks with a blade, axe, spear, dagger, bare fists, bow, crossbow, or gauntlet
// (throwing stars) chain into a combo (each step its own move, reach, and weight, ending in a heavy finisher),
// and the warrior's and archer's skills are built the same way.
//
// A step is one move that plays for `dur` seconds, with one or more strikes landing at set moments
// of it (`at`, 0-1, timed to where the blade cuts). You step into each swing (`step` px forward,
// carried until the first strike lands, or through `carry` of the move), and a strike picks its
// targets when it lands, from where you are by then. Strike fields:
//   pct        damage, % of a basic hit       reach, h   the hit box in front (or `around` you)
//   targets    how many it can hit (1)        knock      push (px/s); `launch` pops them up
//   arc        the smear: [start, sweep] in degrees, 0 = forward, -90 = straight up
//   thick      smear width                    pierce     a thrust's straight spike instead
//   big        a heavy blow (bigger flash)    stop       hit-stop seconds; `shake` the screen
//   crack      the floor cracks open          pull       draws monsters in instead (Gale Fan)
// Ranged strikes fire instead of cutting: `shot` (the projectile's look) flies `speed` px/s up to
// `range` px (in a box `h` tall), and hits when it arrives. `fan` fires that many at once, one per
// monster (the rest fly off at an angle); `pierce` goes through up to `targets` in a line. `rain`
// drops that many arrows from the sky on monsters in the `rainW` px starting `rainFrom` ahead,
// over `span` seconds. A step's `step` can be negative (hop back as you shoot), and `guard` makes
// you untouchable for that long (dodges).
// A blow can also leave something on what it hits: `stun` (seconds), `bleed` ({ pct, secs }),
// `provoke` (seconds they stick to you, the tank's taunt), and `fx` (an effect on each monster hit,
// like a pillar of light). `burst` is one effect where the blow lands (a ring, a bolt, a splash),
// `burstAt` how far out along the reach (0 = on you).
// Pressing again while a step plays carries on to the next one; wait too long and it starts over.

import { stringScale, countString, staleScale, noteMove, duelStale } from './brawl.js';
import { onlyFlinches } from './mobs.js';
import { HITBOXES } from './hitboxes.js';
import { thrownStars } from '../core/items.js';
import { physicalRange, magicRange, rollHit } from '../core/formulas.js';
import { JOBS, jobChain } from '../data/jobs.js';
import { SKILLS } from '../data/skills.js';
import { pickTargets, hitBox, weaponElement, procOf, applyBuff } from './combat.js';
import { moveAt } from '../render/moves.js';
import { hitPause, takeJust } from './feel.js';
import { landBlow } from './blow.js';
import { guardBlow } from './guard.js';
import { strikePose } from '../render/hero.js';
import { wornGear } from '../core/character.js';
import { launchWisp } from './foxwheel.js';
import { GRAVITY, groundAt, JUMP_SPEED, keepOut } from './physics.js';
import { provoke, healMembers } from './dungeon.js';

// Basic attacks in a duel hit this much harder (2026-12-04, the player: "basic attacks should
// probably do more dmg since they encourage combos"); the string's own scaling (world/brawl.js
// SCALE) still eases a long one off.
// How long Z must be down before the blows it repeats stop stepping her forward (a tap still steps).
export const HOLD_PLANT = 0.15;
export const DUEL_BASIC = 1.33;

// The longest freeze a blow gets; anything heavier turns the rest into slow motion.
export const MAX_STOP = 0.1;

// How long after a step ends you can still carry the combo on.
const WINDOW = 0.45;
// A step can be cut short into the next one this far through (heavy finishers play out longer).
const CANCEL = 0.76;

// The beat of recovery after a move before the next one can start (a real game's action delay),
// by its weight: a skill plays out its whole motion and then this; steps inside one skill's own
// chain flow on almost at once; a basic combo's finisher and the command moves end with a beat
// too. So nothing can be mashed out faster than it can be seen (CLAUDE.md, combat rules).
export const AFTER = { chain: 0.06, skill: 0.2, heavy: 0.3, finisher: 0.45, basicFinisher: 0.22, command: 0.12 };
const heavyStep = (step) => step.dur >= 0.7 || step.strikes.some((st) => st.big || st.launch);

// How high the hands are above the feet (where bows are held and stars thrown from).
const HAND_Y = 15;

// Smear colors: steel blue for a cut, gold for a heavy blow; a Paladin's light cuts in pale gold
// and a Berserker's rage in red.
const BLADE = '#8fb8ff';
const HEAVY = '#ffb347';
const TINTS = { holy: ['#ffe9a0', '#ffd24f'], rage: ['#c0102e', '#ff4a1f'] };

// The colour the Warrior's own effects come in ('warrior'); anyone else's plain steel.
export const pathSchool = (char) => (isWarrior(char) ? 'warrior' : 'steel');
export const schoolFor = (char, school) => (school === 'steel' ? pathSchool(char) : school);
// The colour a pop-up word comes in, by its school.
export const SCHOOL_TEXT = { warrior: '#eef6ff', steel: '#bfe0ff', holy: '#ffe9a0', rage: '#ff6a5a', thunder: '#fff3b0', redstorm: '#ffc2c8', indigo: '#ffe9a8' };

export const COMBOS = {
  sword: [
    { move: 'slash', dur: 0.4, step: 7, strikes: [{ at: 0.45, pct: 85, reach: 66, h: 56, knock: 35, arc: [-115, 205] }] },
    { move: 'slash2', dur: 0.4, step: 7, strikes: [{ at: 0.45, pct: 90, reach: 66, h: 60, knock: 35, arc: [100, -215] }] },
    { move: 'thrust', dur: 0.38, step: 16, strikes: [{ at: 0.42, pct: 100, reach: 86, h: 44, knock: 70, pierce: true, targets: 2 }] },
    { move: 'cleave', dur: 0.62, step: 12, finisher: true, strikes: [{ at: 0.5, pct: 190, reach: 92, h: 76, targets: 3, knock: 240, launch: 300, arc: [-170, 330], thick: 13, big: true, stop: 0.09, shake: 3 }] },
  ],
  axe: [
    { move: 'slash', dur: 0.44, step: 6, strikes: [{ at: 0.45, pct: 95, reach: 64, h: 58, knock: 35, arc: [-110, 200], thick: 9 }] },
    { move: 'slash2', dur: 0.44, step: 6, strikes: [{ at: 0.45, pct: 100, reach: 64, h: 62, knock: 35, arc: [100, -210], thick: 9 }] },
    { move: 'overhead', dur: 0.68, step: 12, finisher: true, strikes: [{ at: 0.47, pct: 240, reach: 96, h: 72, targets: 3, knock: 220, arc: [-105, 190], thick: 14, big: true, crack: true, stop: 0.1, shake: 4 }] },
  ],
  spear: [
    { move: 'thrust', dur: 0.36, step: 12, strikes: [{ at: 0.42, pct: 80, reach: 94, h: 40, knock: 35, pierce: true, targets: 2 }] },
    { move: 'thrust', dur: 0.34, step: 12, strikes: [{ at: 0.42, pct: 85, reach: 94, h: 40, knock: 35, pierce: true, targets: 2 }] },
    { move: 'slash2', dur: 0.44, step: 6, strikes: [{ at: 0.45, pct: 100, reach: 86, h: 66, knock: 35, launch: 240, targets: 3, arc: [100, -215], thick: 9 }] },
    { move: 'dash', dur: 0.5, step: 46, finisher: true, strikes: [{ at: 0.4, pct: 190, reach: 112, h: 46, targets: 4, knock: 260, pierce: true, big: true, stop: 0.08, shake: 3 }] },
  ],
  dagger: [
    { move: 'thrust', dur: 0.28, step: 8, strikes: [{ at: 0.42, pct: 80, reach: 56, h: 44, knock: 35, pierce: true }] },
    { move: 'slash', dur: 0.3, step: 6, strikes: [{ at: 0.45, pct: 85, reach: 56, h: 52, knock: 35, arc: [-100, 190], thick: 5 }] },
    { move: 'cross', dur: 0.46, step: 10, finisher: true, strikes: [{ at: 0.22, pct: 80, reach: 60, h: 54, knock: 60, arc: [-110, 200], thick: 6 }, { at: 0.72, pct: 110, reach: 60, h: 56, knock: 160, arc: [100, -210], thick: 7, big: true, stop: 0.06 }] },
  ],
  bow: [
    { move: 'quickshot', dur: 0.46, strikes: [{ at: 0.5, shot: 'arrow', pct: 90, range: 290, h: 60, knock: 25 }] },
    { move: 'quickshot', dur: 0.44, strikes: [{ at: 0.5, shot: 'arrow', pct: 95, range: 290, h: 60, knock: 25 }] },
    { move: 'draw', dur: 0.62, step: -10, finisher: true, strikes: [{ at: 0.62, shot: 'bigarrow', pct: 170, range: 330, h: 60, targets: 3, pierce: true, speed: 900, knock: 200, big: true, stop: 0.06, shake: 2 }] },
  ],
  crossbow: [
    { move: 'quickshot', dur: 0.5, strikes: [{ at: 0.5, shot: 'arrow', pct: 100, range: 300, h: 56, knock: 50, speed: 820 }] },
    { move: 'quickshot', dur: 0.5, strikes: [{ at: 0.5, shot: 'arrow', pct: 105, range: 300, h: 56, knock: 50, speed: 820 }] },
    { move: 'aimshot', dur: 0.66, step: -12, finisher: true, strikes: [{ at: 0.68, shot: 'bigarrow', pct: 190, range: 340, h: 56, targets: 3, pierce: true, speed: 1000, knock: 240, big: true, stop: 0.07, shake: 3 }] },
  ],
  gauntlet: [
    { move: 'throw', dur: 0.4, strikes: [{ at: 0.5, shot: 'star', pct: 85, range: 270, h: 60, knock: 25 }] },
    { move: 'throw', dur: 0.4, strikes: [{ at: 0.5, shot: 'star', pct: 90, range: 270, h: 60, knock: 25 }] },
    { move: 'barrage', dur: 0.56, step: -6, finisher: true, strikes: [0.2, 0.5, 0.8].map((at) => ({ at, shot: 'star', pct: 70, range: 280, h: 70, knock: 60, fan: 1 })) },
  ],
  none: [
    { move: 'thrust', dur: 0.3, step: 6, strikes: [{ at: 0.42, pct: 90, reach: 50, h: 44, knock: 60 }] },
    { move: 'thrust', dur: 0.3, step: 6, strikes: [{ at: 0.42, pct: 95, reach: 50, h: 44, knock: 60 }] },
    { move: 'rising', dur: 0.46, step: 8, finisher: true, strikes: [{ at: 0.4, pct: 150, reach: 56, h: 60, knock: 120, launch: 260, big: true, stop: 0.07, shake: 2 }] },
  ],
};

export const hasCombo = (weaponType) => Boolean(COMBOS[weaponType]);
// Whether a basic attack plays a job's own combo (a Mage's wand has no plain combo of its own).
export const hasPathCombo = (world) => Boolean(PATH_COMBOS[pathOf(world)]);

// The first jobs fight their own way too. The Warrior (who fights with his basic attacks, his
// skills going off on their own from them): a quick cut, the return cut, a stepping cross-cut
// that catches a few, then a heavy two-handed cleave that knocks them flying. The Archer: a snap
// shot, a double shot (two gold arrows a beat apart), then a full draw whose hawk arrow tears
// through the line.
export const PATH_COMBOS = {
  // The Warrior (the base job, made from scratch 2026-12-02): plain classic steel, all about the
  // feel. A rising cut up from the floor, a backhand chop with her whole weight, a stamping thrust
  // through the line, then a leaping slam that cracks the floor and throws them. Every blow lands a
  // steel impact star (`wrhit`), the heavy ones in forge orange.
  warrior: [
    { move: 'wrrise', dur: 0.38, step: 4, strikes: [{ at: 0.42, pct: 90, reach: 70, h: 66, knock: 40, launch: 60, arc: [60, -150], thick: 9, fx: 'wrhit' }] },
    { move: 'wrchop', dur: 0.4, step: 4, strikes: [{ at: 0.43, pct: 95, reach: 72, h: 62, knock: 50, arc: [-100, 200], thick: 10, fx: 'wrhit' }] },
    { move: 'wrthrust', dur: 0.42, step: 6, strikes: [{ at: 0.42, pct: 105, reach: 94, h: 44, knock: 45, pierce: true, targets: 2, fx: 'wrhit', stop: 0.04, shake: 1 }] },
    // (Out of the string since the player's 2026-12-02 call, "the ground smash kinda ruins it": the
    // swings loop for as long as you keep going. Kept for the skills.)
    { move: 'wrslam', dur: 0.74, step: 22, finisher: true, strikes: [{ at: 0.5, pct: 210, reach: 96, h: 80, targets: 4, knock: 250, launch: 220, arc: [-120, 210], thick: 15, fx: 'wrhitbig', crack: true, burst: 'wrdust', burstAt: 0.55, burstDur: 0.5, big: true, stop: 0.1, shake: 5 }] },
  ],
};


// A path's combo with a choice of swings at each step, so holding attack doesn't play the same
// string over and over: each time the combo starts, one swing is drawn for every step, and never
// the same whole string twice in a row (see planCombo). The first choice at each step is the
// path's own combo above; the others keep its rhythm (an opener, a quick second blow, a medium or
// heavy third, a heavy finisher) and land with power to match their weight: fast ones hit
// lightly but quickly, heavy ones hold a longer stop, shake the screen and throw monsters far.

// Bare hands (a Novice, or anyone without a weapon): a jab, another, and an uppercut; or a
// headbutt to open, a flying kick second, and a haymaker or a cartwheel kick to finish.
PATH_COMBOS.fists = COMBOS.none;
const FISTS = {
  headbutt: { move: 'headbutt', dur: 0.5, step: 6, strikes: [{ at: 0.42, pct: 100, reach: 46, h: 50, knock: 90, stun: 0.4, stop: 0.06, shake: 1 }] },
  flyingkick: { move: 'flyingkick', dur: 0.5, step: 18, carry: 0.45, strikes: [{ at: 0.45, pct: 105, reach: 58, h: 56, knock: 120, stop: 0.05 }] },
  haymaker: { move: 'haymaker', dur: 0.62, step: 8, finisher: true, strikes: [{ at: 0.5, pct: 170, reach: 56, h: 56, knock: 260, launch: 120, big: true, stop: 0.09, shake: 3 }] },
  cartwheel: { move: 'cartwheel', dur: 0.6, step: 16, carry: 0.5, finisher: true, strikes: [{ at: 0.48, pct: 150, reach: 60, h: 70, knock: 160, launch: 220, big: true, stop: 0.07, shake: 2 }] },
};

// The Mage's Z string, Spell Volley (2026-12-04; the player, after a bonk-and-bolt string: "i dont
// like the current basic attacks, suggest new ones, all ranged", then picked "Spell Volley" and
// "Mid range"): every hit a spell flown its own way, fire, frost and lightning in turn. A fireball
// lobbed in an arc that bursts where it lands, catching those beside it; a fan of three ice crystals
// flicked off the staff, one at each of three (all at one, if one is all there is); a spark that
// jumps on from what it hits to two more near it; and the finisher, a big three-element orb bowled
// along the floor that rolls through everything in its way (render/mage-fx.js). About 280 px.
// (Never stepping her back, never a freeze or a stun.)
const MG_SHOT = { magic: true };
// (Played slower, 2026-12-05, the player: "the mage animation string attack is too fast": was 0.52,
// 0.54, 0.58 and 0.8 long.)
const MG_STRING = [
  { move: 'mglob', dur: 0.7, step: 2, strikes: [{ ...MG_SHOT, at: 0.46, shot: 'mgfireball', pct: 84, range: 280, h: 90, targets: 3, knock: 40, speed: 520, burst: 'mgfireburst', blast: 56, blastFx: 'mghitfire' }] },
  { move: 'mgfan', dur: 0.72, step: 2, strikes: [{ ...MG_SHOT, at: 0.42, shot: 'mgcrystal', fan: 3, spread: true, pct: 34, range: 280, h: 90, knock: 20, speed: 760, burst: 'mghitice' }] },
  { move: 'mgchain', dur: 0.78, step: 2, strikes: [{ ...MG_SHOT, at: 0.44, shot: 'mgspark', pct: 84, range: 280, h: 90, knock: 40, speed: 1400, burst: 'mghitzap', chain: 2, hop: 150 }] },
  { move: 'mgroll', dur: 1.05, step: 3, finisher: true, strikes: [{ ...MG_SHOT, at: 0.56, ground: true, shot: 'mgrollorb', pct: 150, range: 300, h: 44, targets: 5, knock: 200, launch: 160, speed: 460, burst: 'mghittri', big: true, stop: 0.07 }] },
];
PATH_COMBOS.tidemage = MG_STRING;

// The Thief's Z string, Shadow Clones (2026-12-05, the player's picks: "Speedy shadow", "Two big
// daggers"; then, of the first string's dash through them, "she shouldnt move with the z string",
// and "Shadow clones"): she stays where she stands, cutting with a dagger from each hand every step,
// and each step a shadow of her pops out of a puff of smoke behind them (or over them) and cuts too,
// so the cuts come from every side. A cut down and the back dagger after it; a rising cut and a
// back-hand stab; a flurry of four; then the finisher: she crosses her daggers and flings them out
// wide, and three shadows cut at once from behind, from above behind and from above in front. Every
// cut of hers a soft shadow-violet ribbon along the blade that made it (`offhand`: the back hand's);
// a shadow's blow is `clone` (world/melee.js callShadow, drawn in render/scene.js drawShadows).
const TF = (st) => ({ fx: 'tfhit', ...st });
// (A shadow's cut: its own move and where it stands, `side` 1 behind them, -1 in front, `over` right
// over them, `lift` how high it appears (dropping as it cuts); it lands on the one it was called on.)
const SHADOW = (move, at, st = {}) => TF({ at, pct: 44, reach: 170, h: 80, knock: 30, ...st, clone: { move, side: 1, lift: 0, ...st.clone } });
const TF_STRING = [
  { move: 'tfcut', dur: 0.3, step: 0, strikes: [TF({ at: 0.36, pct: 46, reach: 66, h: 56, knock: 15, arc: [-80, 170], thick: 6 }), SHADOW('tfcut', 0.5), TF({ at: 0.64, offhand: true, pct: 42, reach: 62, h: 52, knock: 25, arc: [-40, 130], thick: 6 })] },
  { move: 'tfrise', dur: 0.3, step: 0, strikes: [TF({ at: 0.36, pct: 46, reach: 66, h: 64, knock: 15, arc: [100, -190], thick: 6 }), SHADOW('tfrise', 0.5, { clone: { lift: 16 } }), TF({ at: 0.66, offhand: true, pct: 46, reach: 64, h: 52, knock: 25, arc: [-30, 120], thick: 6 })] },
  { move: 'tfflurry', dur: 0.46, step: 0, strikes: [
    TF({ at: 0.2, pct: 26, reach: 64, h: 56, knock: 8, arc: [-60, 140], thick: 5 }),
    TF({ at: 0.38, offhand: true, pct: 26, reach: 62, h: 56, knock: 8, arc: [60, -140], thick: 5 }),
    SHADOW('tfcut', 0.47, { pct: 30, knock: 10 }),
    TF({ at: 0.56, pct: 26, reach: 64, h: 56, knock: 8, arc: [40, -130], thick: 5 }),
    TF({ at: 0.74, offhand: true, pct: 30, reach: 62, h: 56, knock: 35, arc: [-60, 150], thick: 5 }),
  ] },
  { move: 'tfcall', dur: 0.66, step: 0, finisher: true, strikes: [
    SHADOW('tfcut', 0.52, { fx: 'tfhitbig', pct: 70, knock: 30 }),
    SHADOW('tfrise', 0.56, { fx: 'tfhitbig', pct: 70, knock: 30, clone: { lift: 30, near: -18 } }),
    SHADOW('tfcut', 0.6, { fx: 'tfhitbig', pct: 100, knock: 220, launch: 140, big: true, stop: 0.07, clone: { side: -1, over: true, lift: 46 } }),
  ] },
];
PATH_COMBOS.moonmoth = TF_STRING;

// The Archer's Z string (2026-12-05, the player's picks: "3 quick + power", "Plain quick, trick
// finisher", "Pierces the whole line"): three snappy quick shots, each its own little act (a snap
// from the hip with a squint down the arrow, a dip low into a crouch, a hop shooting at the top of
// it), then the power shot: feet planted wide, a long full draw of the giant bow with the arrowhead
// gathering light, loosed as a big glowing arrow that runs through the whole line, knocking every one
// back (render/archer-fx.js). Mid to long range; her feet stay where they are (never stepping her
// back). Clean arrows, no element: the trick arrows are her hotbar skills.
const QV_SHOT = { school: 'quiver' };
const QV_STRING = [
  { move: 'qvsnap', dur: 0.42, step: 0, strikes: [{ ...QV_SHOT, at: 0.52, shot: 'qvarrow', pct: 72, range: 320, h: 64, knock: 20, speed: 1150, burst: 'qvhit' }] },
  { move: 'qvdip', dur: 0.44, step: 0, strikes: [{ ...QV_SHOT, at: 0.54, shot: 'qvarrow', pct: 74, range: 320, h: 64, knock: 20, speed: 1150, burst: 'qvhit' }] },
  { move: 'qvhop', dur: 0.5, step: 0, strikes: [{ ...QV_SHOT, at: 0.5, shot: 'qvarrow', pct: 80, range: 320, h: 70, knock: 30, speed: 1150, burst: 'qvhit' }] },
  { move: 'qvpower', dur: 1, step: 0, finisher: true, tip: ['quiver', 0.28, 0.6], strikes: [{ ...QV_SHOT, at: 0.6, shot: 'qvbig', muzzle: 'qvloose', ahead: 24, pierce: true, pct: 180, range: 400, h: 70, targets: 8, knock: 230, speed: 1000, burst: 'qvhitbig', hitDur: 0.7, big: true, stop: 0.07 }] },
];
PATH_COMBOS.sunfeather = QV_STRING;
export const PATH_VARIANTS = {
  fists: [
    [COMBOS.none[0], FISTS.headbutt],
    [COMBOS.none[1], FISTS.flyingkick],
    [COMBOS.none[2], FISTS.haymaker, FISTS.cartwheel],
  ],
  // The Warrior. Openers: a cut, a hip-height sweep, three lightning jabs, or a flash cut that
  // blurs through the line. Second: the return cut, a spinning backhand, a shoulder check, or a
  // driving stab through the line. Third: the cross-cut, a rising diagonal that pops them up, or
  // a wound-up home-run swing that sends them flying. Finisher: the cleave, a leaping chop, or a
  // sky-splitter that leaps high and splits the ground in slow motion.
};

// Picks one swing for each step of a combo with choices, never the same string as `last`. The
// very first string is the path's own combo, so it opens the way you know it.
export function planCombo(variants, last = null, rng = Math.random) {
  if (!last) return variants.map(() => 0);
  for (let i = 0; i < 12; i++) {
    const plan = variants.map((v) => Math.floor(rng() * v.length));
    if (!last || plan.some((c, k) => c !== last[k])) return plan;
  }
  // Out of luck with the dice: change the first step that has a choice.
  const plan = [...last];
  const k = variants.findIndex((v) => v.length > 1);
  plan[k] = (plan[k] + 1) % variants[k].length;
  return plan;
}

// The ranged paths' command moves (the Tide Mage's line). Up + attack: something thrown up under
// whatever flies, knocking it higher. In the air: blows that hold you up (`hang`) and come down at
// them. Running: one out of the run.
const ARCHER_COMMANDS = {
  // The Archer's command moves (2026-12-05, the player's picks: "Bounce arrow", "Two shots + split",
  // "Vault shot"), trick arrows like her Z string. Up + attack: she snaps an arrow into the floor
  // just short of the nearest monster ahead and it bounces up off the ground into it, popping it up
  // (`spot`: see spotSpell; drawn render/archer-fx.js). In the air, hanging: two quick shots down at
  // them, then the finisher, an arrow that splits into three in flight and fans down over them, its
  // kick hopping her up a little (`recoil`). Out of a run: she plants the giant bow and vaults over it,
  // loosing a big arrow down through the line from the top of the vault.
  sunfeather: {
    up: { move: 'qvbounce', dur: 0.62, step: 0, strikes: [{ ...QV_SHOT, at: 0.44, spot: 'qvbounce', pct: 105, range: 280, h: 200, dy: -50, r: 30, tall: 150, wait: 0.19, ahead: 120, targets: 2, knock: 20, launch: 440, burst: 'qvhit', hitDur: 0.7, big: true, stop: 0.04 }] },
    air: [
      { move: 'qvairsnap', dur: 0.4, hang: true, strikes: [{ ...QV_SHOT, at: 0.46, shot: 'qvarrow', pct: 78, range: 280, h: 230, drop: 80, knock: 30, speed: 1100, burst: 'qvhit', hitDur: 0.7 }] },
      { move: 'qvairflick', dur: 0.4, hang: true, strikes: [{ ...QV_SHOT, at: 0.46, shot: 'qvarrow', pct: 80, range: 280, h: 230, drop: 80, knock: 30, speed: 1100, burst: 'qvhit', hitDur: 0.7 }] },
      { move: 'qvairsplit', dur: 0.58, hang: true, finisher: true, tip: ['quiver', 0.2, 0.5], strikes: [{ ...QV_SHOT, at: 0.5, shot: 'qvsplit', fan: 3, spread: true, muzzle: 'qvloose', pct: 42, range: 300, h: 240, drop: 90, knock: 120, speed: 1000, burst: 'qvhitbig', hitDur: 0.7, big: true, stop: 0.05, recoil: 150 }] },
    ],
    dash: { move: 'qvvault', dur: 0.74, step: 96, carry: 0.6, guard: 0.3, strikes: [{ ...QV_SHOT, at: 0.5, shot: 'qvbig', muzzle: 'qvloose', ahead: 10, pierce: true, pct: 125, range: 320, h: 120, targets: 4, knock: 170, speed: 1000, burst: 'qvhitbig', hitDur: 0.7, big: true, stop: 0.05 }] },
  },
  // The Mage's command moves (2026-12-05, the player's picks: "Flame Geyser", "Two shots + drop",
  // "Ice Skid Shot"), all ranged like her Z string, about 280 px. Up + attack: she thumps the giant
  // staff on the floor and a pillar of fire erupts under the nearest monster ahead (in the air too),
  // throwing it up (`spot`: see spotSpell). In the air, hanging: a fire dart flung down at them, a
  // burst of three ice crystals, then the finisher, a bolt of lightning hammered down onto the floor
  // under them. Out of a run: she skids on along a strip of ice she freezes under her feet and slings
  // a big ice shard that runs through the line (render/mage-fx.js).
  tidemage: {
    up: { move: 'mggeyser', dur: 0.62, step: 2, tip: ['fire', 0.08, 0.44], strikes: [{ ...MG_SHOT, at: 0.44, spot: 'mggeyser', pct: 110, range: 280, h: 260, dy: -70, r: 32, tall: 150, wait: 0.1, targets: 4, knock: 20, launch: 440, burst: 'mghitfire', hitDur: 0.8, big: true, stop: 0.05 }] },
    air: [
      { move: 'mgairfire', dur: 0.44, hang: true, tip: ['fire', 0.04, 0.46], strikes: [{ ...MG_SHOT, at: 0.46, muzzle: 'mgcastfire', shot: 'mgdart', pct: 78, range: 280, h: 230, drop: 80, knock: 30, speed: 820, burst: 'mgfireburst', hitDur: 0.8, blast: 44, blastFx: 'mghitfire' }] },
      { move: 'mgairice', dur: 0.46, hang: true, tip: ['ice', 0.04, 0.44], strikes: [{ ...MG_SHOT, at: 0.44, muzzle: 'mgcastice', shot: 'mgfrostgem', fan: 3, spread: true, pct: 32, range: 280, h: 230, drop: 80, knock: 20, speed: 760, burst: 'mghitice', hitDur: 0.8 }] },
      { move: 'mgairbolt', dur: 0.58, hang: true, finisher: true, tip: ['zap', 0.1, 0.5], strikes: [{ ...MG_SHOT, at: 0.5, spot: 'mgskybolt', pct: 120, range: 280, h: 280, drop: 100, r: 56, tall: 96, wait: 0.04, targets: 4, knock: 130, launch: 140, burst: 'mghitzap', hitDur: 0.8, big: true, stop: 0.06 }] },
    ],
    dash: { move: 'mgskid', dur: 0.64, step: 92, carry: 0.52, floorFx: 'mgicetrail', tip: ['ice', 0.08, 0.5], strikes: [{ ...MG_SHOT, at: 0.5, muzzle: 'mgcastice', shot: 'mgshard', pierce: true, flat: true, pct: 125, range: 300, h: 70, targets: 4, knock: 170, speed: 760, burst: 'mghitice', hitDur: 0.8, big: true, stop: 0.05 }] },
  },
};

// The command variants of a melee basic combo (any blade, axe, spear, dagger or bare hands).
const MELEE = new Set(['sword', 'axe', 'spear', 'dagger', 'none']);
// Up + attack: a rising launcher that throws them up and hops you after them (`hop`, px/s).
const LAUNCHER = { move: 'rising', dur: 0.46, step: 13, strikes: [{ at: 0.4, pct: 120, reach: 72, h: 86, targets: 3, knock: 30, launch: 480, hop: 400, arc: [80, -175], thick: 11, big: true, stop: 0.06 }] };
// In the air: two cuts that keep you hanging (`hang`), then a dive that slams into the ground
// and lands its blow on touchdown (`dive`: the fall speed; the strike marked `onLand`).
const AIR = [
  { move: 'airslash', dur: 0.34, hang: true, strikes: [{ at: 0.45, pct: 90, reach: 68, h: 80, targets: 2, knock: 15, launch: 150, arc: [-115, 205] }] },
  { move: 'airslash2', dur: 0.34, hang: true, strikes: [{ at: 0.45, pct: 95, reach: 68, h: 84, targets: 2, knock: 15, launch: 170, arc: [100, -215] }] },
  { move: 'meteor', dur: 0.46, dive: 760, finisher: true, strikes: [{ onLand: true, pct: 210, reach: 84, h: 70, around: true, targets: 4, knock: 220, crack: true, big: true, stop: 0.09, shake: 4 }] },
];
// Running into an attack: a lunging thrust through the line.
const DASH = { move: 'dashstab', dur: 0.46, step: 44, carry: 0.55, strikes: [{ at: 0.38, pct: 140, reach: 84, h: 52, targets: 3, pierce: true, knock: 200, big: true, stop: 0.05, shake: 1 }] };
// ---- The Warrior's kit, built on fighting-game frame data (2026-12-03, the player: "can you
// actually look at fighting games combos and how attacks works and then redo it? this is so boring
// and attacking just pushes me back"). How fighting games make a combo, and how this kit does it:
//   - Every move is written in frames (60 a second): `F(startup, total, link)`. Startup is the
//     frame its blow lands on (the press's own frame is frame 1), total the whole move. Modelled on Smash Ultimate's greatsword
//     fighters (Cloud: jab 4 of 29, forward tilt 9 of 35, up tilt 6 of 32, down tilt 7 of 40),
//     a touch quicker to recover, as a hack and slash wants.
//   - A blow that lands holds the monster in hitstun (`hs`, frames) for longer than the rest of her
//     move plus the next move's startup, so a string really combos: a monster in a string can't
//     act or walk out of it (fighting games' frame advantage on hit; checked in tests/feel.test.js).
//   - Push-back goes on the one that's hit, never on her (fighting games only push the attacker when
//     the one hit is against a wall). Light blows barely move it, and she steps into every blow
//     (`step`), so a string stays in reach; the ender is what sends it away, up or down.
//   - Chains: the jab and the forward string carry on in their own rhythm from their `link` frame,
//     hit or miss (Smash's jab, "transitions to jab 2 as early as frame 8"), and only then: so
//     mashing a string runs no faster on a monster than at nothing. A blow that lands can be cut,
//     the moment it connects, into any other move not used yet in that string (a gatling), so it
//     never loops. The uppercut that lands can be cut into a jump, and in the air each move
//     once per jump, given back on landing.
//   - What stops it running forever: strings knock down after a few ground hits, juggles fade, and
//     damage falls off the longer a string runs or the more one move repeats (world/brawl.js). A
//     whiff plays out in full (wrCommitted): only her own chain's next blow, or a dodge, comes out
//     of it early.
//   ground  Z        jab: two quick cuts, then a spinning cut that knocks it down a step away
//           > + Z    thrust, wheel cut, then a leaping cleave that slams it flat (< + Z turns her)
//           ^ + Z    uppercut: launches; jump after it if it landed
//           v + Z    low sweep: trips it flat
//           run + Z  slide cut: pops it up; very open if it misses
//   air     Z        neutral air: quick, light
//           > + Z    forward air: a heavy chop that sends it flying
//           < + Z    back air: she whips round, a heavy blow behind
//           ^ + Z    up air: a rising cut that juggles it higher
//           v + Z    down air: the plunge
// (A basic move plays at 0.9 of its written length, world/melee.js playStep, so 54 written frames a
// second make 60 played ones.)
// (Counted as Smash counts them: the press's own frame is frame 1, so a startup-5 blow is out four
// frames after it, and a link-10 move's next blow starts on its frame 10. Counted from 0 they all
// came a frame late, 2026-12-03.)
const TICK_SLACK = 1e-6;
// (`more`: a move with several blows (the cross cuts, the twin stab) lists the frames of the ones
// after its first.)
const F = (startup, total, link = null, more = []) => ({ dur: total / 54, at: (startup - 1) / total, more: more.map((h) => (h - 1) / total), ...(link ? { link: (link - 1) / total } : null) });
export const WR_FRAMES = {
  jab0: [5, 22, 10], jab1: [5, 22, 10], jab2: [6, 34, 22, [12, 18]], jab3: [8, 36, 18], jab4: [14, 46],
  // (The thrust, her longest reach: 38 frames, so a miss at the tip can be punished, as the longest
  // poke always can in top play; on a hit the string still links at 14. 30 before, 2026-12-03.)
  ftilt: [8, 38, 14], fwd1: [7, 28, 13], fwd2: [7, 30, 17, [13]], fwd3: [7, 28, 14], fwd4: [11, 40],
  // (The up and down strings and the air string, 2026-12-03: each first move is the old single
  // move, given a link frame.)
  utilt: [6, 32, 16], up1: [7, 30, 15], up2: [5, 30, 16, [11]], up3: [8, 30, 15], up4: [9, 46],
  dtilt: [6, 28, 15], dn1: [7, 30, 15], dn2: [5, 30, 16, [11]], dn3: [7, 32, 16], dn4: [12, 46],
  nair: [5, 26, 11], air1: [6, 26, 11], air2: [10, 40],
  fair: [9, 32], bair: [8, 30], uair: [6, 28],
};
const fr = (k) => F(...WR_FRAMES[k]);
// (A move's blows, one per frame its frame data gives. The blows after a move's first don't count
// toward a string's knockdown (`nochain`, world/brawl.js CHAIN): a three-cut move is one step of
// the string, so the jab's five steps run to their finisher before it.)
const mk = (k, move, extra, ...strikes) => {
  const f = fr(k);
  const ats = [f.at, ...f.more];
  if (ats.length !== strikes.length) throw new Error(`${k}: ${ats.length} blows in its frame data, ${strikes.length} written`);
  return { move, dur: f.dur, ...(f.link ? { link: f.link } : null), ...extra, strikes: strikes.map((s, i) => ({ at: ats[i], ...(i ? { nochain: true } : null), ...(extra.vsMob ? { vsMob: extra.vsMob } : null), ...(extra.onFoot ? { onFoot: extra.onFoot } : null), ...s })) };
};
// Z mashed (2026-12-03, the player: "need more combos, new animations, simple tho no hard combos,
// mostly spamming z"): the direction held on a string's first press picks it, then Z alone runs it
// on, five steps to a big finisher. Nothing held: the jab's cuts, ending in a crescent that throws
// it up and away. Forward: the thrusts, ending in the leaping cleave that slams it flat.
const WR_MOVES = {
  jab: [
    mk('jab0', 'wrchop', { step: 7 }, { pct: 34, reach: 66, h: 62, knock: 20, hs: 24, arc: [-100, 200], thick: 9, fx: 'wrhit' }),
    mk('jab1', 'wrrise', { step: 7 }, { pct: 36, reach: 66, h: 66, knock: 20, hs: 24, arc: [60, -150], thick: 9, fx: 'wrhit' }),
    // (Three quick cuts on the spot: forehand down, backhand up, a bigger forehand. Each its own
    // short smear (`span`), laid along that cut alone.)
    mk('jab2', 'wrxcut', { step: 6 },
      { pct: 18, reach: 70, h: 66, targets: 2, knock: 8, hs: 22, arc: [-60, 190], thick: 8, span: 0.12, fx: 'wrhit' },
      { pct: 18, reach: 70, h: 70, targets: 2, knock: 8, hs: 22, arc: [130, -150], thick: 8, span: 0.13, fx: 'wrhit' },
      { pct: 26, reach: 74, h: 66, targets: 2, knock: 20, hs: 22, arc: [-70, 190], thick: 10, span: 0.12, fx: 'wrhit', stop: 0.04 }),
    mk('jab3', 'wrheavy', { step: 8 }, { pct: 44, reach: 82, h: 64, targets: 3, knock: 24, hs: 26, arc: [100, -215], thick: 10, fx: 'wrhit', stop: 0.04, shake: 1 }),
    // (The finisher, the launcher (2026-12-04, each string's ender its own job): straight up, near
    // where she stands, for a jump or an up string after; left alone it lands flat, world/mobs.js
    // tickAir.)
    mk('jab4', 'wrskybreak', { step: 10, after: 0.08, finisher: true }, { pct: 78, reach: 84, h: 116, dy: -14, targets: 3, knock: 36, launch: 480, arc: [128, -160], thick: 14, span: 0.2, fx: 'wrhitbig', big: true, stop: 0.09, shake: 3 }),
  ],
  // (Forward + Z is a string of its own: the thrust, a stepping wheel cut, a twin stab, a shoulder
  // bash, then a leaping cleave that slams it flat, an ender like the jab's crescent. 2026-12-03.)
  // (`vsMob`, on this string and the Up string: how hard each blow hits a monster. Monsters only flinch since
  // 2026-12-12 (world/mobs.js onlyFlinches), so these two no longer lose time throwing it out of reach, and
  // mashed at full strength they out-damaged the jab by a third and more (tests/feel.test.js). In the duel,
  // where they still launch, and on bosses, who never went up, they hit as ever.)
  ftilt: mk('ftilt', 'wrthrust', { vsMob: 0.85, step: 16 }, { pct: 56, reach: 104, h: 46, pierce: true, targets: 2, knock: 40, hs: 28, fx: 'wrhitbig', big: true, stop: 0.05, shake: 1 }),
  fwd1: mk('fwd1', 'wrwheel', { vsMob: 0.85, step: 14 }, { pct: 40, reach: 80, h: 70, targets: 2, knock: 40, hs: 28, arc: [20, 200], thick: 11, fx: 'wrhit', stop: 0.04 }),
  fwd2: mk('fwd2', 'wrtwinstab', { vsMob: 0.85, step: 8 },
    { pct: 26, reach: 96, h: 46, pierce: true, targets: 2, knock: 10, hs: 24, fx: 'wrhit' },
    { pct: 30, reach: 100, h: 46, pierce: true, targets: 2, knock: 24, hs: 24, fx: 'wrhit', stop: 0.04 }),
  // (Struck with her shoulder: no blade smear.)
  fwd3: mk('fwd3', 'wrbump', { vsMob: 0.85, step: 12 }, { pct: 38, reach: 58, h: 60, targets: 2, knock: 30, hs: 26, fx: 'wrhitbig', stop: 0.05, shake: 1 }),
  // (Its ender carries her to the wall (2026-12-04): a long low flight (`fly`: no drag on it,
  // world/mobs.js) that splats her on it when it's near (WALL_SPLAT), and lands her flat when it isn't.)
  fwd4: mk('fwd4', 'wrcleave', { vsMob: 0.85, step: 16, after: 0.08, finisher: true }, { pct: 74, reach: 86, h: 70, targets: 3, knock: 400, launch: 190, fly: true, arc: [-150, 168], thick: 13, fx: 'wrhitbig', big: true, stop: 0.08, shake: 3 }),
  // Up + Z, then Z (2026-12-03): keep it up. The uppercut throws it up; then blows aimed up over her
  // head keep popping it up there like a ball (a halo cut over her head, two stabs straight up, a
  // hopping rising cut), and the ender throws it sky-high with her leaping up after it, straight
  // into the air string.
  utilt: mk('utilt', 'wrupper', { vsMob: 0.75, step: 8 }, { pct: 60, reach: 74, h: 96, targets: 2, knock: 20, launch: 290, arc: [80, -175], thick: 11, fx: 'wrhit', stop: 0.05 }),
  up1: mk('up1', 'wrhalo', { vsMob: 0.75, step: 6 }, { pct: 32, reach: 66, h: 120, dy: -34, targets: 2, knock: 8, juggle: 22, hs: 28, arc: [100, -220], thick: 10, fx: 'wrhit' }),
  up2: mk('up2', 'wrpogo', { vsMob: 0.75, step: 2 },
    { pct: 16, reach: 58, h: 124, dy: -38, targets: 2, knock: 4, juggle: 24, hs: 24, arc: [24, -48], thick: 8, span: 0.1, fx: 'wrhit' },
    { pct: 20, reach: 58, h: 124, dy: -38, targets: 2, knock: 4, juggle: 26, hs: 24, arc: [24, -48], thick: 8, span: 0.1, fx: 'wrhit', stop: 0.04 }),
  up3: mk('up3', 'wrhopcut', { vsMob: 0.75, step: 5 }, { pct: 32, reach: 70, h: 120, dy: -34, targets: 2, knock: 10, juggle: 24, hs: 28, arc: [120, -210], thick: 11, fx: 'wrhit', stop: 0.04 }),
  // (`onFoot`: Ascend hops her up after what it sent up, for the air string; with nothing sent up (a monster only
  // flinches, a boss never goes up, a miss in the field) she stays on her feet, drawn as this. The duel as ever.)
  up4: mk('up4', 'wrascend', { vsMob: 0.75, step: 6, after: 0.06, finisher: true, toAir: true, onFoot: 'wrascendground' }, { pct: 64, reach: 78, h: 124, dy: -36, targets: 3, knock: 20, launch: 470, hop: 470, arc: [110, -250], thick: 14, span: 0.2, fx: 'wrhitbig', big: true, stop: 0.09, shake: 3 }),
  // Down + Z, then Z (2026-12-03): on the floor. The low sweep trips it flat; a stab down into it
  // where it lies bounces it back up off the floor (world/mobs.js, once a knockdown); two quick low
  // cuts and a crouching spin keep it bobbing low, and the ender drives the blade into the ground,
  // the floor cracking, and leaves it flat and dazed.
  dtilt: mk('dtilt', 'wrsweep', { step: 8 }, { pct: 46, reach: 86, h: 36, dy: 5, targets: 3, knock: 30, trip: true, arc: [150, -110], thick: 9, fx: 'wrhit', stop: 0.04 }),
  dn1: mk('dn1', 'wrfloorstab', { step: 8 }, { pct: 40, reach: 74, h: 44, dy: 12, targets: 2, knock: 4, juggle: 0, hs: 28, arc: [150, -50], thick: 10, fx: 'wrhit', stop: 0.04 }),
  dn2: mk('dn2', 'wrlowx', { step: 5 },
    { pct: 18, reach: 74, h: 56, dy: 6, targets: 2, knock: 6, juggle: 0, hs: 22, arc: [160, -70], thick: 8, span: 0.12, fx: 'wrhit' },
    { pct: 24, reach: 76, h: 56, dy: 6, targets: 2, knock: 10, juggle: 0, hs: 24, arc: [100, 70], thick: 8, span: 0.12, fx: 'wrhit', stop: 0.04 }),
  dn3: mk('dn3', 'wrkneeflick', { step: 10 }, { pct: 40, reach: 80, h: 58, dy: 6, targets: 4, knock: 16, juggle: 0, hs: 28, arc: [150, -215], thick: 10, fx: 'wrhit', stop: 0.04, shake: 1 }),
  // (No floor crack or dust cloud on the Warrior's ground smashes (Quake, Crash Down, the plunge):
  // the player, 2026-12-03, "the ground smash effect needs to be gone". The hit spark, shake and
  // bounce carry the impact.)
  dn4: mk('dn4', 'wrquake', { step: 4, after: 0.08, finisher: true }, { pct: 80, reach: 98, h: 64, dy: 8, targets: 4, knock: 20, spike: true, down: 4, stun: 0.9, arc: [-40, 190], thick: 13, fx: 'wrhitbig', big: true, stop: 0.09, shake: 4 }),
  // Z in the air, then Z (2026-12-03, the player picked "a short air Z string ... slam/send-off,
  // never a hover"): the air cut, a backhand cut up, a somersault cut, then an overhead smash that
  // spikes it into the floor.
  // (The air string is short, three steps, quick links: no blow of it stops her falling (the player
  // removed the hovering air string), so all three fit in one jump as they are. Its middle blow holds
  // what it hits level with her (`hold`), where the meteor's blade comes down on it. 2026-12-03.)
  nair: mk('nair', 'wraircut', { lag: 0.1 }, { pct: 44, reach: 66, h: 80, targets: 2, knock: 60, launch: 120, arc: [-115, 205], thick: 9, fx: 'wrhit' }),
  air1: mk('air1', 'wrairback', { lag: 0.1 }, { pct: 40, reach: 66, h: 84, targets: 2, knock: 30, hold: true, arc: [140, -200], thick: 9, fx: 'wrhit' }),
  air2: mk('air2', 'wrmeteor', { lag: 0.18, finisher: true }, { pct: 80, reach: 76, h: 92, dy: -2, targets: 3, knock: 30, spike: true, arc: [-20, 170], thick: 14, fx: 'wrhitbig', big: true, stop: 0.09, shake: 3 }),
  fair: mk('fair', 'wrfair', { lag: 0.16 }, { pct: 80, reach: 80, h: 96, targets: 2, knock: 300, launch: 80, arc: [-12, 158], thick: 13, fx: 'wrhitbig', big: true, stop: 0.08, shake: 3 }),
  // (Back air: the cross-up (2026-12-04, the duel lab found the old send-off hit 2% of the time).
  // Jumped over her, she turns and slashes back, and the cut drags her in (`pull`) and holds her
  // level (`hold`), facing her now, for a string after.)
  bair: mk('bair', 'wrbair', { turn: true, lag: 0.12 }, { pct: 66, reach: 78, h: 92, targets: 2, knock: 0, pull: 110, hold: true, hs: 30, arc: [-150, 112], thick: 13, fx: 'wrhitbig', big: true, stop: 0.07, shake: 2 }),
  uair: mk('uair', 'wrairup', { lag: 0.1 }, { pct: 56, reach: 70, h: 96, targets: 2, knock: 10, launch: 320, arc: [80, -175], thick: 10, fx: 'wrhit', stop: 0.04 }),
};
// The direction strings' steps, in order (the direction held on the first press picks one; Z alone
// runs it on), and the air string's (Z in the air with nothing held).
// (Its blows hit lighter than the forward string's: it runs on into the air string, so mashed it
// lands more of them; tests/feel.test.js keeps every mashed direction near the jab.)
// (The down string's keep it low (`juggle: 0`, a little pop off the floor), at its blades' height.)
// (The up string's middle blows keep what they hit bobbing at her head height (`juggle`, px off the
// floor, held as an air string's `hold` is), never thrown up out of her blade's reach; its ender
// throws it up as far as she hops after it, so the air string meets it. 2026-12-03, the player's
// rule: the hit is where the blade is.)
const STRINGS = {
  fwd: ['ftilt', 'fwd1', 'fwd2', 'fwd3', 'fwd4'],
  up: ['utilt', 'up1', 'up2', 'up3', 'up4'],
  dn: ['dtilt', 'dn1', 'dn2', 'dn3', 'dn4'],
  air: ['nair', 'air1', 'air2'],
};
// What a move that landed can be cut into: warriorCancelOK (any ground move not used yet this
// string; in the air, any air move not used yet this jump).
const AIR_KEYS = new Set(['basicnair', 'basicair1', 'basicair2', 'basicfair', 'basicbair', 'basicuair', 'basicdair']);
// How long an air move cut short by landing leaves her crouched, unless its own `lag` says.
export const LAND_LAG = 0.16;

// The move her press would make now (no side effects): its step, its key, whether she turns first.
function warriorPick(world) {
  const { body, intent } = world;
  const own = STORM_COMMANDS;
  const fwd = (intent?.right && body.facing > 0) || (intent?.left && body.facing < 0);
  const back = (intent?.left && body.facing > 0) || (intent?.right && body.facing < 0);
  // (A string still going: the next step of it, or null.)
  const going = world.str && world.now <= (world.strUntil ?? -9) ? world.str : null;
  const next = (name) => {
    if (going?.name !== name) return null;
    const i = (going.i + 1) % STRINGS[name].length;
    return i ? { step: WR_MOVES[STRINGS[name][i]], key: `basic${STRINGS[name][i]}`, str: name, si: i } : null;
  };
  if (!body.onGround && !body.rope) {
    // (Out of the up string's ender, which hops her up after them, Z with up still held runs on into
    // the air string, as every string runs on with its own arrow held. 2026-12-03.)
    // (And with up still held it carries on through the air string, which the up arrow alone would
    // otherwise turn into the up air.)
    const upHeld = !intent?.down && !fwd && !back;
    if (world.stepToAir && going?.name === 'up' && upHeld) return { step: WR_MOVES.nair, key: 'basicnair', str: 'air', si: 0, up: true };
    const onUp = going?.name === 'air' && going.up && upHeld ? next('air') : null;
    if (onUp) return { ...onUp, up: true };
    if (intent?.down) return { step: own.airDown, key: 'basicdair' };
    if (intent?.up) return { step: WR_MOVES.uair, key: 'basicuair' };
    if (back) return { step: WR_MOVES.bair, key: 'basicbair', turn: true };
    if (fwd) return { step: WR_MOVES.fair, key: 'basicfair' };
    return next('air') ?? { step: WR_MOVES.nair, key: 'basicnair', str: 'air', si: 0 };
  }
  // (A string still going carries on with Z alone, its own arrow let go or still held (the direction
  // picks the string on its first press), and even if she walked a step between presses, before a
  // run's slide cut. Another arrow starts that one's string instead, when the blow lands.)
  const dir = intent?.up ? 'up' : intent?.down ? 'dn' : fwd || back ? 'fwd' : null;
  const on = going && going.name !== 'air' && (dir == null || dir === going.name) ? next(going.name) : null;
  if (on) return on;
  if (dir === 'up') return { step: WR_MOVES.utilt, key: 'basicutilt', str: 'up', si: 0 };
  if (dir === 'dn') return { step: WR_MOVES.dtilt, key: 'basicdtilt', str: 'dn', si: 0 };
  // (Nor is a press right after a move, with a step or two walked out of it, a run's slide cut.)
  const fresh = world.wrStep && world.now <= (world.basicReadyAt ?? -9) + WINDOW;
  if (!fresh && (world.runFor ?? 0) >= DASH_AFTER) return { step: own.dash, key: 'basicdash' };
  if (dir === 'fwd') return { step: WR_MOVES.ftilt, key: 'basicftilt', turn: back, str: 'fwd', si: 0 };
  const flowing = world.now <= (world.jabUntil ?? -9);
  const n = flowing ? ((world.jab ?? -1) + 1) % WR_MOVES.jab.length : 0;
  return { step: WR_MOVES.jab[n], key: `basic${n}`, jab: n };
}

// Whether the move she's in, having landed, may be cut into the move her press would make now
// (world/combat.js castBlocker).
export function warriorCancelOK(world) {
  const pick = warriorPick(world);
  const next = pick.key;
  const was = world.stepKey ?? '';
  if (world.routeUsed?.has(next)) return false;
  // (Out of one of her skills Z goes on only from the skill's link frame: wrSkillLinkOK.)
  if (isWrSkill(was)) return false;
  // (A string's own next blow (the jab's second and third, the forward string's wheel and cleave)
  // comes only at its link frame (warriorLinkOK), hit or miss, as Smash's jabs do: cut in the
  // moment the first landed, mashing a string on a monster ran faster than in the air, and
  // mashing beat thinking. 2026-12-03.)
  if (pick.jab > 0 || pick.si > 0) return false;
  // (In the air: into any air move not used yet this jump, out of an air move, or out of a ground
  // move that throws her up after it (the up string's ender, `toAir`).)
  if (AIR_KEYS.has(next)) return (AIR_KEYS.has(was) || Boolean(world.stepToAir)) && !world.airUsed?.has(next);
  // (On the ground, any move not used yet this string (2026-12-03, the player: "the z right flows
  // into" nothing; the routes were too narrow and strings dead-ended). Each once, so it never loops.)
  return !AIR_KEYS.has(was) && next !== 'basic0';
}

// The Warrior's moves commit her: nothing cuts one short before its blow is out; after it a dodge
// can, and a jump or a walk only if the blow landed. (world/world.js, world/feel.js)
// (Moving loosened 2026-12-03, the player: "combat feels so stiff": once the blow is out she can
// walk, jump or dodge away a beat later (FREE) even off a whiff; only her next attack waits out the
// end lag. Off a blow that landed, at once.)
export const FREE = 0.08;
// (Less lock in a duel, 2026-12-04, the player: "i want as little animation lock as possible for a
// human player": a missed move can be walked, jumped or dodged out of sooner, and a string's big
// last blow ends with half its beat. What a miss costs is still there, only shorter.)
export const DUEL_LOCK = { free: 0.03, after: 0.5 };
export function wrCommitted(world, what) {
  // (A duel grab is a commitment too: its reach and a missed one's lag can't be jumped, dodged or
  // walked out of. A human could jump out two frames into it, so a miss cost nothing, 2026-12-04.)
  if (world.duel && (world.grab?.phase === 'reach' || world.now < (world.grabLagUntil ?? -9))) return true;
  if (!world.wrStep || !world.pose || world.now >= (world.basicReadyAt ?? -9)) return false;
  if (world.recoverAt == null) return false;
  const landed = world.confirmStep === world.stepSerial;
  // (Jump-cancel: a launcher that's landed lets her jump straight after the one she sent up, the
  // moment it connects, as the fighting games' launchers do (the player's pick, 2026-12-03).)
  if (what === 'jump' && world.launchedStep === world.stepSerial) return false;
  if (what === 'dodge') return world.now < world.recoverAt;
  return world.now < world.recoverAt + (landed ? 0 : world.duel ? DUEL_LOCK.free : FREE);
}

// The Warrior's attack press: the move the direction held picks (above).
function warriorMove(world) {
  const { body } = world;
  const pick = warriorPick(world);
  // (Each air move once per jump: a press for one already used does nothing.)
  if (AIR_KEYS.has(pick.key) && world.airUsed?.has(pick.key)) return;
  // (A new string unless this cuts a landed blow short, or carries the jab's own rhythm.)
  const cancel = world.confirmStep === world.stepSerial && world.now < (world.stepEndAt ?? -9) + 0.05;
  if ((!cancel && pick.jab == null && !pick.si) || pick.jab === 0) world.routeUsed = new Set();
  (world.routeUsed ??= new Set()).add(pick.key);
  if (pick.turn) body.facing = -body.facing;
  const air = AIR_KEYS.has(pick.key);
  if (air) {
    world.airMove = true;
    (world.airUsed ??= new Set()).add(pick.key);
    world.landLag = pick.step.lag ?? LAND_LAG;
  } else {
    world.airMove = false;
    world.combo = -1;
  }
  playStep(world, pick.step, 100, pick.key);
  // Z held down (not a fresh press): she stays planted where she stands, the string's steps and
  // darts left out, the player's pick 2026-12-04. (Not in the duel: its combos were timed on them.)
  if (!air && !world.duel && body.onGround && world.basicHeld && world.now - (world.zDownAt ?? world.now) >= HOLD_PLANT) {
    world.lunge = null;
    world.owed = 0;
  }
  smoothStep(world);
  world.wrStep = true;
  world.moveAt = world.now;
  // (The whole move (its recovery is in its frames), then any end lag of its own, before a fresh
  // press: a whiff plays out in full. Her own chain's next blow can come from its `link` frame.)
  const after = (pick.step.after ?? 0) * (world.duel ? DUEL_LOCK.after : 1);
  // (A hair early (TICK_SLACK): worked out in fractions of a second, a time due on a frame can come
  // out a millionth past it, and the move it frees for then came a whole frame late.)
  world.basicReadyAt = world.now + world.pose.dur + after - TICK_SLACK;
  world.attackTimer = world.pose.dur - TICK_SLACK;
  world.lockTimer = (air ? world.pose.dur * 0.85 : world.pose.dur + after) - TICK_SLACK;
  // (The drawing's follow-through stretches over the end lag, so being open reads on screen
  // instead of her standing idle but stuck: render/scene.js poseProgress.)
  if (!air) {
    world.pose.lag = after;
    world.pose.t += after;
  }
  // (The jab and the forward string each keep their own rhythm; any other move ends it.)
  world.jabUntil = pick.jab != null ? world.stepEndAt + WINDOW : -9;
  if (pick.jab != null) world.jab = pick.jab;
  world.strUntil = pick.str ? (world.basicReadyAt ?? world.stepEndAt) + WINDOW : -9;
  world.str = pick.str ? { name: pick.str, i: pick.si, up: Boolean(pick.up) } : null;
  world.stepToAir = Boolean(pick.step.toAir);
  world.linkAt = pick.step.link != null ? world.now + world.pose.dur * pick.step.link - TICK_SLACK : null;
}

// Whether her press now carries on her own chain (the jab's next cut, the forward string's next
// blow) from the move's `link` frame, hit or miss (world/combat.js castBlocker).
export function warriorLinkOK(world) {
  if (!world.wrStep || world.linkAt == null || world.now < world.linkAt) return false;
  const pick = warriorPick(world);
  // (On the ground a ground string's next blow; in the air the air string's.)
  const air = !world.body.onGround && !world.body.rope;
  if (air !== AIR_KEYS.has(pick.key)) return false;
  return (pick.jab > 0 || pick.si > 0) && !world.routeUsed?.has(pick.key) && !world.airUsed?.has(pick.key);
}

// The Warrior's two command moves the moveset (WR_MOVES above) borrows: the plunge (down air) and
// the slide cut (out of a run).
const STORM_COMMANDS = {
  // The plunge: down + attack in the air, any time: the blade flipped point-down, dropping on them
  // like a stone, dust rolling off where she lands.
  airDown: { move: 'wrplunge', dur: 0.48, dive: 820, finisher: true, after: 0.2, strikes: [{ onLand: true, pct: 150, reach: 88, h: 70, around: true, targets: 4, knock: 230, launch: 160, fx: 'wrhitbig', big: true, stop: 0.09, shake: 4 }] },
  // The dash attack: the slide cut pops what it hits up to chest height, so a jump straight after
  // can carry on with an up air.
  // (Frames: 9 of 40, then a beat of end lag: very open if it misses.)
  dash: { move: 'wrslide', dur: 40 / 54, step: 96, carry: 0.6, guard: 0.2, after: 0.12, strikes: [{ at: (9 - 1) / 40, pct: 90, reach: 90, h: 56, targets: 3, knock: 120, launch: 360, arc: [120, -170], thick: 11, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }] },
};
// (Every Warrior blow, for the checks that her effects and hit boxes follow the blade: tests/anim.test.js.)
export const WR_KIT = () => ({ ...WR_MOVES, jab: undefined, ...Object.fromEntries(WR_MOVES.jab.map((st, i) => [`jab${i}`, st])), dair: STORM_COMMANDS.airDown, dash: STORM_COMMANDS.dash, ...WR_SKILLS, wrcrashair: WR_CRASH_AIR, wrpetalcut: WR_PETAL_CUT, wrhookair: WR_HOOK_AIR });

// ---------- The Warrior's skills (2026-12-03) ----------
// The player: "now do the skills, so they flow into combos", and picked each part: the combo
// toolkit (Rush, Rising Edge, Gale Fan, Sword Wave, Crash Down), on the skill bar keys, cut in
// the moment a Z blow lands, Z picking the string back up after; MP and once each per combo, no
// cooldowns. Written in frames like WR_FRAMES, but played frames (a skill plays at its written
// length, not 0.9 of it): startup, total, `link` (from that frame, if it landed, Z carries on).
const SF = (startup, total, link, more = []) => ({ dur: total / 60, at: (startup - 1) / total, more: more.map((h) => (h - 1) / total), link: (link - 1) / total });
export const WR_SKILL_FRAMES = {
  wrrush: [12, 40, 26], wrrising: [8, 44, 22], wrwhirl: [9, 52, 36, [17, 25]], wrwave: [12, 40, 24], wrcrash: [20, 48, 34],
  // (The second four, the player's picks 2026-12-03: "Build 1, 2, 3 and 5".)
  wrcrescent: [8, 42, 26], wrpetal: [5, 48, 36], wrbreaker: [27, 58, 42], wrcomet: [7, 34, 22, [12]],
  // (The specials, Smash style, 2026-12-04: one key and a direction. `link` here is only from when a
  // special that landed lets her act again, starting fresh: a special never picks a string back up.
  // (Skylark and Reel Cut, the up and down specials remade from scratch 2026-12-04: short, so
  // a human is never stuck long in them.)
  wrsteel: [16, 50, 44], wrlunge: [11, 42, 40], wrskylark: [5, 38, 24, [15]], wrhook: [10, 38, 26], wrhookair: [9, 34, 22],
};
// Petal Flip's stance (frames): how long all of it, and the frames it catches a blow in.
export const PETAL_STANCE = { total: 46, catch: [3, 22] };
// (Every skill blow is `nochain`: a skill holds the string open, it never counts toward its
// knockdown, so Z after it still runs on to the string's own finisher.)
const sk = (id, move, extra, ...strikes) => {
  const f = SF(...WR_SKILL_FRAMES[id]);
  const ats = [f.at, ...f.more];
  if (ats.length !== strikes.length) throw new Error(`${id}: ${ats.length} blows in its frame data, ${strikes.length} written`);
  return { move, dur: f.dur, link: f.link, ...extra, strikes: strikes.map((s, i) => ({ at: ats[i], nochain: true, ...s })) };
};
export const WR_SKILLS = {
  // Rush: low and fast along the floor into whatever's ahead (the body boxes stop her at it), and a
  // rising draw-cut as she arrives: the gap closer. It barely moves the monster, so Z goes on.
  wrrush: sk('wrrush', 'wrrush', { step: 240, guard: 0.3 }, { pct: 100, reach: 80, h: 64, targets: 4, knock: 12, hs: 34, arc: [150, -170], thick: 12, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }),
  // Rising Edge: crouch, then a leaping up-cut that carries her up with it (`hop`, as high as the
  // monster flies): an air string straight after.
  wrrising: sk('wrrising', 'wrrising', { step: 4 }, { pct: 110, reach: 76, h: 112, dy: -12, targets: 3, knock: 40, launch: 500, hop: 430, arc: [80, -175], thick: 12, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }),
  // Gale Fan (the skill once called Whirlwind; its id stays for old saves): two great fanning
  // swings over her head, forward and back, whose gusts drag everything near into her (`pull`), then
  // a heavier chop in front. Swung in the picture's plane, never a flat spin (2026-12-03); so it
  // hits in front (`around` draws the flat spinning ring) and drags in what's there.
  wrwhirl: sk('wrwhirl', 'wrgale', { step: 4 },
    { pct: 36, reach: 96, h: 72, targets: 5, pull: 130, hs: 30, arc: [100, -215], thick: 11, fx: 'wrhit' },
    { pct: 36, reach: 96, h: 72, targets: 5, pull: 90, hs: 30, arc: [100, -215], thick: 11, fx: 'wrhit' },
    { pct: 56, reach: 92, h: 72, targets: 5, knock: 30, hs: 34, arc: [100, -215], thick: 13, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }),
  // Sword Wave: a big flat swing that throws a crescent of steel down the line, through four, and
  // holds them there long enough to Rush in.
  wrwave: sk('wrwave', 'wrwave', { step: 6 }, { shot: 'wrwave', pct: 84, range: 340, h: 76, speed: 640, pierce: true, targets: 4, knock: 16, hs: 50, burst: 'wrhit', big: true, stop: 0.04, shake: 1 }),
  // Crash Down: a hop and a plunge with the blade point-down; what it lands on bounces back up to her
  // chest, ready for more. In the air it drops at once. It dives forward (`diveX`, 2026-12-04: the
  // duel lab found the straight drop missed 73% of the time); its landing hits both ways (`around`),
  // with no floor crack (the player had the ground smash effect taken off).
  wrcrash: sk('wrcrash', 'wrcrash', { step: 84, swing: true, carry: 0.36, rise: 380, diveAt: 0.3, dive: 900, diveX: 330 }, { onLand: true, pct: 120, reach: 96, h: 76, around: true, targets: 5, knock: 10, launch: 300, hs: 30, fx: 'wrhitbig', big: true, stop: 0.08, shake: 4 }),
  // ---- The second four (2026-12-03, the player's picks from the suggestions: "Build 1, 2, 3 and 5") ----
  // Crescent Rise: the anti-air. She springs up off the floor sweeping a great crescent from low in
  // front up over her head, so the blade really goes up to meet them jumping in (her sword can't
  // reach over her head from the floor: hit boxes fitted to the blade, 2026-12-03), untouchable
  // for its first frames (`guard`). It knocks them up and away.
  wrcrescent: sk('wrcrescent', 'wrcrescent', { step: 4, rise: 330, guard: 6 / 60, untouchable: true }, { pct: 105, reach: 78, h: 150, dy: -40, targets: 3, knock: 150, launch: 380, arc: [120, -220], thick: 13, fx: 'wrhitbig', big: true, stop: 0.07, shake: 2 }),
  // Petal Flip: the counter (2026-12-04, the player picked it from the duel lab's findings; the old
  // flip-out was a reversal nobody needed). She sinks into the petal stance, blade low at her hip
  // and her free hand out open, waiting: a blow that lands in its catch window (`counter`, 0-1 of
  // the stance) is caught, both freeze a beat, and she darts in with the petal up-cut
  // (WR_PETAL_CUT: her old flip's up-cut, kicked off the floor into the backflip). A grab goes
  // straight through it (world/grab.js), and nothing caught leaves her standing in it, slow to
  // come out: a read, punished when wrong. world/duel.js counterCatch.
  wrpetal: { move: 'wrpetalstance', dur: PETAL_STANCE.total / 60, link: 1, carry: 0, counter: [(PETAL_STANCE.catch[0] - 1) / PETAL_STANCE.total, (PETAL_STANCE.catch[1] - 1) / PETAL_STANCE.total], strikes: [] },
  // Guard Breaker: hauled up high in both hands, held there a long readable beat, then brought
  // straight down. A guard it meets shatters (`crush`, world/guard.js) and the blow goes through.
  // Slow: a jab or a step back beats it. Strong only through a guard (2026-12-04, the duel lab: it
  // was the best combo ender): on anyone not guarding it lands `plain`, a light knock.
  wrbreaker: sk('wrbreaker', 'wrbreaker', { step: 10 }, { crush: true, pct: 135, reach: 86, h: 92, targets: 3, knock: 90, hs: 40, arc: [-10, 175], thick: 15, fx: 'wrhitbig', big: true, stop: 0.1, shake: 4, plain: { pct: 55, knock: 60, hs: 16, stop: 0.05, shake: 2 } }),
  // Comet Dive: air only (after a jump, or the double jump). She tips over and shoots down and
  // forward on a slant (`comet`: the drop; `step` along), the blade leading: knocks one in the air
  // down into the floor (`spike`), staggers one on it. A short crouch where she lands. Its blade
  // keeps cutting down the slant (a second blow lower down), as a dive kick's is out till it lands.
  // (`missLag`: the crouch is long when nothing took the blade, a miss or a guard, 2026-12-04: the
  // duel lab found it safe to throw out every time.)
  wrcomet: sk('wrcomet', 'wrcomet', { step: 160, swing: true, carry: 0.5, comet: 560, airOnly: true, lag: 11 / 60, missLag: 26 / 60 },
    { pct: 55, reach: 82, h: 96, dy: 26, targets: 3, knock: 30, hs: 30, spike: true, arc: [60, 140], thick: 12, fx: 'wrhit', stop: 0.04, shake: 1 },
    { pct: 55, reach: 82, h: 96, dy: 26, targets: 3, knock: 40, hs: 32, spike: true, fx: 'wrhitbig', stop: 0.06, shake: 2 }),
  // ---- The specials (2026-12-04, the player: "Skills right now are badly made, need to remake them
  // from scratch, how smash skills are made is better"). One Special key and the arrow held, four
  // moves with one job each; no MP, no cooldowns, no once a combo: what they cost is the commitment,
  // a long end on a whiff. Neutral, side and down once per jump; up leaves her spent till she lands. ----
  // Steel Wave (neutral): a big flat swing that sends one crescent of steel along the floor. Slow to
  // come out, one out at a time; in the air she hangs a beat as she throws it.
  wrsteel: sk('wrsteel', 'wrsteel', { step: 4, special: true, hang: true }, { shot: 'wrsteel', ground: true, pct: 60, range: 300, h: 36, hLate: 22, speed: 460, targets: 3, knock: 210, hs: 30, burst: 'wrhit', stop: 0.04, shake: 1 }),
  // Lunge (side): bursts forward low and finishes in a rising draw-cut that pops them up a little for
  // a follow-up. Back held as it's pressed turns her round first (world/world.js). In the air it
  // carries her across, held up as she goes.
  wrlunge: sk('wrlunge', 'wrlunge', { step: 150, carry: 10 / 42, swing: true, special: true, hang: true }, { pct: 55, reach: 76, h: 64, targets: 3, knock: 150, launch: 260, hs: 32, arc: [150, -170], thick: 12, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }),
  // Skylark (up, 2026-12-04, remade from scratch; the player: "remake rising arc riposte to
  // actually fit this and the game"): untouchable for its first frames, she whips the blade up from
  // low behind her and springs off it into a forward somersault, the blade tracing one big circle:
  // its upswing catches them on the floor and carries them up with her (`ride`), the top of the
  // flip launches them up and ahead. It takes her up onto a ledge too, out of her guard
  // (world/guard.js) or the air (`riseAir`). Landed, she's free in the air to chase them (a
  // combo's way to finish high); missed, she's spent, only drifting till she lands (`spent`), and
  // lands in a long crouch (SPECIAL_FALL).
  wrskylark: sk('wrskylark', 'wrskylark', { step: 34, carry: 0.6, rise: 600, riseAt: 4 / 60, riseAir: true, guard: 6 / 60, untouchable: true, special: true, spent: true },
    { pct: 32, reach: 70, h: 100, dy: -20, targets: 3, knock: 20, launch: 620, ride: 40, hs: 20, arc: [150, -190], thick: 11, fx: 'wrhit' },
    // (The top of the flip: the blade's circle all round her, `circle`, not fitted to one blade pose.)
    { around: true, circle: true, pct: 58, reach: 66, h: 120, dy: -36, targets: 3, knock: 150, launch: 720, hs: 34, fx: 'wrhitbig', big: true, stop: 0.07, shake: 2 }),
  // Reel Cut (down, 2026-12-04, from scratch; first drawn as a stab into the floor, but the player
  // wants no ground smash and no spin): she drops into a deep low reach, hooks the blade behind
  // their ankles and yanks it back toward her, tipping them flat on their back and sliding them in
  // to her feet (`down` negative: the knockdown's slide runs back toward her, world/world.js). A low (LOWS): guarded crouching, or jumped. A combo's way to finish with them lying
  // right in front of her (the get-up is hers to read); Lunge sends them far instead.
  wrhook: sk('wrhook', 'wrhook', { step: 10, special: true },
    { pct: 95, reach: 96, h: 36, dy: 6, targets: 3, knock: 0, down: -26, hs: 30, arc: [70, 60], thick: 11, fx: 'wrhitbig', big: true, stop: 0.07, shake: 2 }),
};
// Reel Cut in the air: she hangs a beat, hauls the blade over her head and chops it straight
// down in front of her, driving whoever's under it into the floor (`spike`), flat.
export const WR_HOOK_AIR = sk('wrhookair', 'wrhookair', { special: true, hang: true },
  { pct: 80, reach: 74, h: 90, dy: 10, targets: 3, knock: 40, spike: true, hs: 30, arc: [-110, 200], thick: 13, fx: 'wrhitbig', big: true, stop: 0.07, shake: 2 });
// The Special key's four, by the arrow held as it's pressed (up and down before a side, as a stick's
// angle picks in Smash).
export const SPECIALS = { neutral: 'wrsteel', side: 'wrlunge', up: 'wrskylark', down: 'wrhook' };
export const isSpecial = (id) => Boolean(id && WR_SKILLS[id]?.special);
export function specialOf(intent) {
  if (intent.up && !intent.down) return SPECIALS.up;
  if (intent.down && !intent.up) return SPECIALS.down;
  if (intent.left !== intent.right) return SPECIALS.side;
  return SPECIALS.neutral;
}
// Spent after a missed Skylark: how long she crouches where she lands, if it hit or if it missed.
export const SPECIAL_FALL = { hit: 8 / 60, miss: 22 / 60 };
// The counter stances and their answers: the stance's drawing, and the move it answers with.
export const COUNTERS = { wrpetal: { stance: 'wrpetalstance', id: 'wrpetal' } };
// Petal Flip's answer to a blow it caught: the up-cut kicked off the floor into a backflip, darting
// in first (`step`, set to the gap when it's played), untouchable through its start (`guard`).
export const WR_PETAL_CUT = sk('wrpetal', 'wrpetal', { swing: true, carry: 4 / 48, rise: 330, guard: 14 / 60, untouchable: true }, { pct: 100, reach: 72, h: 100, dy: -14, targets: 3, knock: 110, launch: 420, arc: [140, -170], thick: 12, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 });
// Every blade blow's box fitted to its drawn blade (world/hitboxes.js, written by
// tools/hitcheck.mjs --write; the player, 2026-12-03: "please polish the hitboxes they seem
// horrible": they reached 20-50 px past the blade and up to 100 px over it). The `reach`, `h` and
// `dy` written on the blows above are only what they started as.
// High and low (the combat remake, 2026-12-03, the player picked it; world/guard.js): her lows,
// the cuts along the floor, must be guarded crouching; blows from above (anything swung in the air,
// a dive's landing) must be guarded standing. The rest, either way.
export const LOWS = new Set(['dtilt', 'dn1', 'dn2', 'dn4', 'dash', 'wrhook']);
function fitBoxes() {
  for (const [key, st] of Object.entries(WR_KIT())) {
    st?.strikes?.forEach((s, i) => {
      const b = HITBOXES[i ? `${key}#${i}` : key];
      if (b && !s.circle) Object.assign(s, { reach: b[0], h: b[1], dy: b[2], ...(b[3] ? { rear: b[3] } : null) });
      if (LOWS.has(key)) s.low = true;
      if (s.onLand) s.over = true;
    });
  }
}
// (Crash Down's landing: Z carries on from CRASH_LINK after touchdown if it landed, anything from
// CRASH_LAND.)
const CRASH_LINK = 7 / 60;
// (A missed plunge's crouch in a duel, from its touchdown, s.)
export const PLUNGE_WHIFF = 0.42;
const CRASH_LAND = 16 / 60;
// (In the air, Crash Down falls at once.)
const WR_CRASH_AIR = { ...WR_SKILLS.wrcrash, move: 'wrcrashair', dur: 30 / 60, step: 0, rise: 0, diveAt: 0 };
fitBoxes();
// How long after her last blow landed a combo still counts as going (each skill once per combo).
export const SKILL_GAP = 0.9;
export const isWrSkill = (key) => Boolean(key && WR_SKILLS[key]);
// Whether this Warrior skill can go now (world/combat.js castBlocker): null if so, else why not.
// It cuts the move she's in short the moment one of its blows has landed (once that blow is out),
// even another skill, but each skill once a combo.
// Whether her combo is still going: in a duel, until the other has had a free moment (FREE_GAP in
// world/duel.js) out of her hit reel; elsewhere, a blow within SKILL_GAP of the last.
export function comboLive(world) {
  const f = world.duelFoe;
  if (f) return Boolean(f.reel) || world.now - (f.reelEnd ?? -9) <= 0.25;
  return world.now - (world.hitsAt ?? -9) <= SKILL_GAP;
}
// Whether a skill now would come straight after another in the same combo, with no Z blow landed
// between (2026-12-04, the player: "never skill into skill"; waited out, a launcher's hang let
// them link one after another just the same).
// (In a duel only: against monsters the skills chain as they were built to, Sword Wave into Rush.)
export function skillChained(world) {
  return Boolean(world.duel) && comboLive(world) && world.skillAt != null && world.skillAt >= (world.comboSince ?? -9) && (world.zHitAt ?? -9) < world.skillAt;
}
export function wrSkillBlock(world, skillId) {
  if (world.grab || world.dive) return 'busy';
  // (Spent after a missed Skylark: nothing more till she lands.)
  if (world.spent) return 'spent';
  // (Comet Dive goes from the air only.)
  if (WR_SKILLS[skillId]?.airOnly && (world.body.onGround || world.body.rope)) return 'ground';
  if (isSpecial(skillId)) {
    // (A special once per jump; the floor gives them back. One Steel Wave out at a time.)
    if (!world.body.onGround && !world.body.rope && world.airSpecials?.has(skillId)) return 'air';
    if (skillId === SPECIALS.neutral && world.fx.some((f) => f.kind === 'projectile' && f.shot === 'wrsteel' && f.t < f.dur)) return 'busy';
  } else {
    // (Used this combo: since the combo's first blow landed, counted from the move that landed it.
    // world/world.js sets comboSince.)
    if (comboLive(world) && (world.skillsUsed?.get(skillId) ?? -9) >= (world.comboSince ?? -9)) return 'used';
    if (skillChained(world)) return 'chain';
  }
  // (A landed Z move cancels into a skill; in a duel a skill never cancels into another skill,
  // 2026-12-04: the duel lab found skill chains, each skill straight out of the last, were the
  // whole game. Against monsters they chain as built.)
  const landed = world.confirmStep != null && world.confirmStep === world.stepSerial && world.recoverAt != null && world.now >= world.recoverAt;
  // (Nor does a special cut into anything: what it sets up is followed by hand.)
  if (landed && world.wrStep && !(world.duel && isWrSkill(world.stepKey)) && !isSpecial(world.stepKey)) return null;
  if (world.attackTimer > 0 || world.lockTimer > 0 || world.now < (world.basicReadyAt ?? 0) || world.now < (world.skillReadyAt ?? 0)) return 'busy';
  return null;
}
// Plays a Warrior skill (world/combat.js cast). `power` is its level's damage, 100 = as written.
// (`as`: another step played as this skill, Petal Flip's answer.)
export function warriorSkill(world, skillId, power = 100, as = null) {
  const { body } = world;
  (world.skillsUsed ??= new Map()).set(skillId, world.now);
  world.moveAt = world.now;
  world.skillAt = world.now;
  const air = !body.onGround && !body.rope;
  const step = as ?? (skillId === 'wrcrash' && air ? WR_CRASH_AIR : skillId === 'wrhook' && air ? WR_HOOK_AIR : WR_SKILLS[skillId]);
  // (Petal Flip's stance: when it catches, in world time. world/duel.js.)
  world.counter = step.counter ? { from: world.now + step.counter[0] * step.dur, until: world.now + step.counter[1] * step.dur, power } : null;
  // (A string it cut into waits for it: Z after it carries on with that string's next step. Not after
  // a special: it's its own move, and Z after it starts afresh.)
  const special = Boolean(WR_SKILLS[skillId]?.special);
  if (special) {
    world.jabUntil = -9;
    world.strUntil = -9;
    if (air) (world.airSpecials ??= new Set()).add(skillId);
  }
  const jabOn = world.now <= (world.jabUntil ?? -9);
  const strOn = world.now <= (world.strUntil ?? -9);
  world.airMove = air;
  world.combo = -1;
  if (step.rise && (body.onGround || step.riseAir)) {
    // (`riseAt`: a beat crouched first, then up, just before its first blow, so that blow still
    // catches someone standing on the floor and carries them up with her: Skylark.)
    if (step.riseAt) world.riseAt = { at: world.now + step.riseAt, v: step.rise, key: skillId };
    else springUp(world, step.rise);
  }
  // (Comet Dive: tipped straight over into a slanting drop, landing in a short crouch.)
  if (step.comet) {
    body.vy = step.comet;
    body.fastFall = false;
    world.hangUntil = 0;
    // (`lag`: the short crouch where she lands, world/feel.js landing lag.)
    world.landLag = step.lag;
    world.missLag = step.missLag;
  }
  playStep(world, step, power, skillId, null, 0);
  smoothStep(world);
  world.wrStep = true;
  world.basicReadyAt = world.now + world.pose.dur - TICK_SLACK;
  world.skillReadyAt = world.basicReadyAt;
  world.attackTimer = world.pose.dur - TICK_SLACK;
  world.lockTimer = world.pose.dur * (air || step.dive ? 0.85 : 1) - TICK_SLACK;
  world.linkAt = null;
  world.skillLinkAt = world.now + world.pose.dur * step.link - TICK_SLACK;
  if (jabOn) world.jabUntil = world.basicReadyAt + WINDOW;
  if (strOn) world.strUntil = world.basicReadyAt + WINDOW;
  world.stepToAir = false;
  // (Crash Down's blow comes when she lands: Z goes on a few frames after that.)
  if (world.dive) world.dive.strike.serial = world.stepSerial;
  // (Skylark: spent from here till she lands unless it lands a blow, world/feel.js and world/world.js.)
  if (step.spent) world.spent = { serial: world.stepSerial, at: world.now };
}
// Whether Z now carries on out of a Warrior skill that landed (from its `link` frame).
export function wrSkillLinkOK(world) {
  if (!world.wrStep || !isWrSkill(world.stepKey) || world.skillLinkAt == null || world.now < world.skillLinkAt) return false;
  if (world.dive || world.confirmStep !== world.stepSerial) return false;
  const pick = warriorPick(world);
  return !(AIR_KEYS.has(pick.key) && world.airUsed?.has(pick.key));
}
// The Thief's command moves (2026-12-05, the player's picks: "Rising twin cut", "Two cuts, dive
// finish", "Dash-through"). Up + attack: she springs up crossing both daggers up through them, the
// front one popping them up and the back one carrying her up after them. In the air, hanging: two
// quick crossing cuts (a dagger from each hand), then the finisher, a dive down at an angle straight
// through them, landing past them in a crouch (`tfland`). Out of a run: she zips through the whole
// line, leaving a row of after-images (`streak`), skids to a stop past them with her back to them,
// and the cuts open on everything she passed, behind her (`rear`), with no trail of their own.
const TF_COMMANDS = {
  up: { move: 'tfup', dur: 0.44, step: 6, strikes: [
    TF({ at: 0.3, pct: 62, reach: 66, h: 90, targets: 3, knock: 20, launch: 340, hop: 300, arc: [80, -175], thick: 6 }),
    TF({ at: 0.5, offhand: true, pct: 70, reach: 66, h: 110, targets: 3, knock: 30, launch: 440, rise: 240, arc: [60, -150], thick: 6, stop: 0.04 }),
  ] },
  air: [
    { move: 'tfaira', dur: 0.28, hang: true, strikes: [TF({ at: 0.34, pct: 46, reach: 66, h: 80, targets: 2, knock: 15, launch: 150, arc: [-115, 205], thick: 6 }), TF({ at: 0.6, offhand: true, pct: 44, reach: 62, h: 80, targets: 2, knock: 15, launch: 130, arc: [100, -200], thick: 6 })] },
    { move: 'tfairb', dur: 0.28, hang: true, strikes: [TF({ at: 0.34, pct: 46, reach: 66, h: 80, targets: 2, knock: 15, launch: 150, arc: [100, -200], thick: 6 }), TF({ at: 0.6, offhand: true, pct: 44, reach: 62, h: 80, targets: 2, knock: 15, launch: 130, arc: [-115, 205], thick: 6 })] },
    { move: 'tfdive', dur: 0.5, hang: true, finisher: true, diveAt: 0.26, dive: 640, diveX: 520, strikes: [TF({ onLand: true, fx: 'tfhitbig', pct: 130, reach: 84, h: 72, around: true, targets: 4, knock: 180, launch: 160, big: true, stop: 0.06 })] },
  ],
  dash: { move: 'tfdash', dur: 0.62, step: 190, carry: 0.3, guard: 0.3, streak: [0.15, 0.75, 3], strikes: [
    TF({ at: 0.66, fx: 'tfhitbig', pct: 135, reach: 220, rear: 210, h: 72, targets: 5, knock: 140, launch: 120, big: true, stop: 0.05 }),
  ] },
};

// How long you must have been running for an attack to become a dash attack.
const DASH_AFTER = 0.22;
// How slowly you sink while an air cut hangs you up (px/s).
const HANG_FALL = 60;
// How long after a blow lands in the air the string keeps her hovering (a beat longer than a cut).
const AIR_KEEP = 0.5;
// A monster in the air hit by a blow from the ground (no launcher): held about chest height, so a
// ground string juggles it in reach rather than knocking it ever higher.
const GROUND_JUGGLE = 18;
// (A blow that throws them this fast up counts as a launcher: a jump straight out of it. Was 300; the
// up-tilt throws lower since the hit boxes were fitted to the blades, 2026-12-03.)
const LAUNCH_MIN = 250;

// The Warrior's step into a blow eases in and out over the same time and distance: at a constant
// speed from its first frame, Lunge went from standing to 15 px a frame at once and read as a
// teleport. 2026-12-04, the player: "the teleport issue it's still there in some skills";
// tools/popcheck.mjs.
function smoothStep(world) {
  const L = world.lunge;
  if (!L || L.dist != null || L.since != null) return;
  Object.assign(L, { dist: L.v * (L.until - world.now), since: world.now, smooth: true });
}

// The pose a new move starts from: whatever move is still playing (or just ended), so the drawing
// can ease out of it over a few frames instead of snapping (see render/hero.js `blendMove`).
export function outgoing(world) {
  const p = world.pose ?? world.lastPose;
  if (!p || (!world.pose && world.now - p.endedAt > 0.1)) return null;
  // (With when its blow lands, `hit`, whether it's an ender, `fin`, and whether it began on guard,
  // `home` (render/scene.js): the drawing times its cut
  // round them, and without them the move it cut into was drawn at another moment of its swing, a
  // jump of 30 px the frame the next move began: tools/jumpcheck.mjs.)
  return { kind: p.kind, progress: world.pose ? 1 - p.t / p.dur : p.progress ?? 1, dur: p.dur, hit: p.hit, last: p.last, fin: p.fin, home: p.home };
}

// Which line a character is on: the four base jobs (the old paths were retired into them).
export const hasTide = (char) => jobChain(char.job).includes('tidemage');
export const thiefLine = (char) => jobChain(char.job).includes('moonmoth');
export const sunLine = (char) => jobChain(char.job).includes('sunfeather');
export const isWarrior = (char) => jobChain(char.job).includes('warrior');
// Heals you and the party members within `r` of (x, y) by `pct` of max HP (a heal, like the
// Paladin's Judgment).
export function healAround(world, x, y, pct, r) {
  const { char, body, stats } = world;
  // (Healing power, a gear number: the rules remake, 2026-12-07.)
  pct *= 1 + (stats.healBoost ?? 0);
  const near = Math.abs(body.x - x) <= r && Math.abs(body.y - y) < 160 && !world.dead;
  if (near && char.hp < stats.maxHp) {
    const amount = Math.max(1, Math.round(stats.maxHp * pct));
    char.hp = Math.min(stats.maxHp, char.hp + amount);
    world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: `+${amount}`, color: '#7ee0b0', t: 0 });
    world.fx.push({ kind: 'healglow', x: body.x, y: body.y, t: 0, dur: 0.7 });
  }
  if (world.dungeon) healMembers(world, pct, { x: x - r, y: y - 160, w: r * 2, h: 320 });
}
// The thrown stars a gauntlet uses up (one each from the set in your bag).
const STAR_SHOTS = new Set(['star', 'moonstar']);
// The path a basic attack fights in: a warrior path with a blade, an archer path with its bow.
export function pathOf(world) {
  const { char } = world;
  const w = world.stats.weaponType;
  // (The Archer's own string since 2026-12-05: any bow on her line.)
  if (w === 'bow' && sunLine(char)) return 'sunfeather';
  // (The Thief's own string since 2026-12-05: any dagger on her line.)
  if (w === 'dagger' && thiefLine(char)) return 'moonmoth';
  if (MELEE.has(w) && w !== 'none') return isWarrior(char) ? 'warrior' : null;
  if (w === 'none') return 'fists';
  if (w === 'staff' && hasTide(char)) return 'tidemage';
  return null;
}

// Basic attack with a melee weapon: the next step of its combo.
export function basicCombo(world) {
  const { body } = world;
  // (The Warrior: a platform fighter's moveset, one move per direction: warriorMove.)
  if (pathOf(world) === 'warrior' && MELEE.has(world.stats.weaponType) && world.stats.weaponType !== 'none') return warriorMove(world);
  // Blades, axes, spears, daggers and fists have command variants: in the air, an air combo;
  // Up + attack on the ground, a launcher that follows them up; running, a dash attack. (The Thief's
  // own: TF_COMMANDS.)
  if (MELEE.has(world.stats.weaponType)) {
    const own = pathOf(world) === 'moonmoth' ? TF_COMMANDS : null;
    const air = own?.air ?? AIR;
    if (!body.onGround && !body.rope) {
      // (The count starts at nothing until you first land: an attack in the air before that read
      // an empty step and crashed.)
      // (The rave loops for as long as you keep pressing: the player wants combos to run on.)
      const i = world.airCombo ?? 0;
      playStep(world, air[i % air.length], 100, `basicair${i % air.length}`);
      world.airCombo = i + 1;
      return;
    }
    if (world.intent?.up) {
      playStep(world, own?.up ?? LAUNCHER, 100, 'basiclaunch');
      world.combo = -1;
      return;
    }
    if ((world.runFor ?? 0) >= DASH_AFTER) {
      playStep(world, own?.dash ?? DASH, 100, 'basicdash');
      world.combo = -1;
      return;
    }
  }
  // The paths fight their own way: warriors with any blade, axe or spear, archers with their own
  // bow, and the archer paths have their own command shots.
  const path = pathOf(world);
  const cmd = ARCHER_COMMANDS[path];
  if (cmd) {
    if (!body.onGround && !body.rope && cmd.air.length) {
      const i = world.airCombo ?? 0;
      if (i >= cmd.air.length) return;
      playStep(world, cmd.air[i], 100, `basicair${i}`);
      world.airCombo = i + 1;
      return;
    }
    if (world.intent?.up) {
      playStep(world, cmd.up, 100, 'basiclaunch');
      world.combo = -1;
      return;
    }
    if (world.intent?.down && cmd.down) {
      playStep(world, cmd.down, 100, 'basicdown');
      world.combo = -1;
      return;
    }
    if ((world.runFor ?? 0) >= DASH_AFTER) {
      playStep(world, cmd.dash, 100, 'basicdash');
      world.combo = -1;
      return;
    }
  }
  const steps = PATH_COMBOS[path] ?? COMBOS[world.stats.weaponType];
  const flowing = world.now <= (world.comboUntil ?? -9);
  if (!flowing) world.owed = 0;
  // A path with a choice of swings draws a fresh string each time the combo starts over.
  const variants = PATH_VARIANTS[path];
  world.combo = flowing ? ((world.combo ?? -1) + 1) % (variants ?? steps).length : 0;
  // (And afresh when the path changes mid-string - a weapon swapped or put away between swings: the
  // old path's plan is shorter than the Thunderguard's four swings, and its fourth read nothing and
  // crashed, the 2026-11-21 playthrough.)
  if (variants && (world.combo === 0 || !world.comboPlan || world.comboPath !== path)) {
    world.comboPlan = planCombo(variants, world.comboPath === path ? world.comboPlan : null);
    world.comboPath = path;
  }
  const next = variants ? variants[world.combo][world.comboPlan[world.combo]] : steps[world.combo];
  playStep(world, next, 100, `basic${world.combo}`);
}

// A combo skill: each use plays its next step (a one-step skill just plays it).
export function skillCombo(world, skillId, params, scale = 100) {
  const chain = (world.chains ??= {});
  const c = chain[skillId];
  const i = c && world.now <= c.until ? (c.i + 1) % params.combo.length : 0;
  const step = params.combo[i];
  chain[skillId] = { i, until: world.now + step.dur + WINDOW };
  const last = i === params.combo.length - 1;
  const after = !last ? AFTER.chain : step.finisher ? AFTER.finisher : heavyStep(step) ? AFTER.heavy : AFTER.skill;
  playStep(world, step, scale, skillId, params.school, after);
}


export function playStep(world, step, scale, key, school = null, after = 0) {
  const { body, now, stats } = world;
  // Basic swings run a touch quicker than their written timing.
  // Shots need the whole draw and loose, so they hold you a little longer than a cut.
  const ranged = step.strikes.some((s) => s.shot || s.rain || s.spot);
  const dur = step.dur * (key.startsWith('basic') ? 0.9 : 1) * (1 - (stats.attackSpeed ?? 0));
  const busy = dur * (step.finisher ? 0.92 : ranged ? 0.86 : CANCEL);
  world.attackTimer = busy;
  world.lockTimer = Math.max(world.lockTimer ?? 0, busy);
  // The drawing is told when the first blow lands (`hit`) and whether it's a finisher, so each
  // weapon's own timing bends around that moment without moving it (render/moves.js `feel`).
  const timed = step.strikes.filter((st) => !st.onLand);
  // (And when the last one lands, `last`: after it the drawing eases on into the guard, render/hero.js homeward.)
  world.pose = { from: outgoing(world), kind: step.move, t: dur, dur, since: world.now, hit: timed[0]?.at, last: timed[timed.length - 1]?.at, fin: Boolean(step.finisher) };
  world.comboUntil = now + dur + WINDOW;
  world.stepEndAt = now + dur;
  // (Each step its own number, so a blow that connects marks its own step: hit-confirm cancels.)
  world.stepSerial = (world.stepSerial ?? 0) + 1;
  world.stepKey = key;
  world.wrStep = false;
  // Once the last blow lands, moving, jumping, or a skill can cut the follow-through short.
  world.recoverAt = now + (timed.length ? timed.at(-1).at : 1) * dur + 0.03;
  world.recoverKind = key.startsWith('basic') ? 'basic' : 'skill';
  if (key.startsWith('basic')) {
    // Basic attacks keep their rhythm; a finisher or a command move ends with a beat.
    const own = /^basic(air)?\d$/.test(key);
    // A stream of shots (Wild Hunt) goes on with no beat at all.
    world.basicReadyAt = now + (step.stream ? dur : busy + (step.finisher ? AFTER.basicFinisher : own ? 0 : AFTER.command));
  } else {
    // A skill plays out its whole motion, then its beat; a basic attack can follow once the
    // motion is nearly over.
    world.skillReadyAt = now + dur + after;
    world.basicReadyAt = Math.max(world.basicReadyAt ?? 0, now + dur * 0.9);
  }
  // Step into it (or hop back from it): carried until the first strike lands (or through `carry`).
  // A combo's back flips come mid-string, and the next blow darts straight back in over the
  // ground the flip gave up (`owed`), so the string flows on in reach instead of stopping.
  const ownStep = /^basic\d$/.test(key);
  let dx = step.step ?? 0;
  if (ownStep && world.owed && body.onGround && dx > -15) {
    dx += world.owed;
    world.fx.push({ kind: 'chargetrail', school: school ?? pathSchool(world.char), x: body.x, y: body.y, tx: body.x + body.facing * dx, dir: body.facing, t: 0, dur: 0.4 });
  }
  world.owed = ownStep && dx <= -15 ? -dx : 0;
  const first = (step.carry ?? step.strikes[0].at) * dur;
  // (`swing`: Silk Swing carries her on through the air, off the floor.)
  if (dx) world.lunge = { v: (body.facing * dx) / Math.max(0.05, first), until: now + first, air: Boolean(step.swing) };
  if (step.guard) world.invuln = Math.max(world.invuln, step.guard);
  // (`untouchable`: in a duel too, where only a dodge's frames pass blows through her otherwise:
  // Petal Flip's and Crescent Rise's starts. world/duel.js.)
  if (step.guard && step.untouchable) world.untouchableUntil = now + step.guard;
  // A dash leaves speed lines and a shock cone along its path.
  // Shield Rush's wall of light, carried before her as she marches.
  // A blink (Backstab) leaves a puff of smoke where she melts away and another where she steps out.
  if (step.blink) for (const [at, dx] of [[0.11, 0], [0.4, step.step]]) world.fx.push({ kind: 'blinksmoke', x: body.x + body.facing * dx, y: body.y, dir: body.facing, t: -at * dur, dur: 0.7 });
  // (`tip`: [element, from, to], the Mage's staff head gathering its element from `from` to `to` of
  // the move, then flaring as the spell goes: render/mage-fx.js drawMageTip.)
  if (step.tip) world.fx.push({ kind: 'mgtip', el: step.tip[0], from: step.tip[1] * dur, to: step.tip[2] * dur, x: body.x, y: body.y, body, owner: world, at: now, move: step.move, moveDur: dur, hit: timed[0]?.at, dir: body.facing, t: 0, dur: step.tip[2] * dur + 0.22, seed: Math.random() });
  // (`floorFx`: something left on the floor along the step, the Mage's strip of ice under her skid.)
  if (step.floorFx) world.fx.push({ kind: step.floorFx, x: body.x, y: body.y, tx: body.x + body.facing * (step.step ?? 0), dir: body.facing, t: 0, dur: (step.carry ?? 0.5) * dur + 1.1, grow: (step.carry ?? 0.5) * dur, seed: Math.random() });
  if (step.trail) world.fx.push({ kind: 'chargetrail', school: school ?? pathSchool(world.char), x: body.x, y: body.y, tx: body.x + body.facing * step.step, dir: body.facing, t: 0, dur: 0.5 });
  // Warrior paths put their weight into big moves: a stomp that kicks up dust as the move starts,
  // and power gathering at the weapon until the first blow lands.
  const heavy = isWarrior(world.char);
  if (heavy && body.onGround && (step.finisher || step.strikes.some((st) => st.big))) {
    world.juice.push({ type: 'stomp', school: school ?? pathSchool(world.char), x: body.x, y: body.y, dir: body.facing, big: !key.startsWith('basic') });
    const lead = (step.strikes.find((st) => !st.onLand)?.at ?? 0.4) * dur;
    if (!key.startsWith('basic') && lead > 0.18) world.fx.push({ kind: 'gather', school: school ?? pathSchool(world.char), x: body.x, y: body.y, dir: body.facing, t: 0, dur: lead, big: lead > 0.5 });
  }
  // A marked shot locks on first: the world dims, and a sight pops onto each monster in its line,
  // nearest first, one after another (Rez, Red Dead's Dead Eye; research/archery.md 26-27), each
  // closing in until the shot fires.
  if (step.mark) {
    const s0 = step.strikes.find((st) => st.shot);
    const lead = s0.at * dur;
    world.fx.push({ kind: 'aimdim', x: body.x, y: body.y, t: 0, dur: lead + 0.3 });
    pickTargets(world.mobs, body, { w: s0.range, h: s0.h ?? 60 }, s0.targets ?? 1).forEach((m, i) => {
      world.fx.push({ kind: 'reticle', school, mob: m, n: i, x: m.x, y: m.y, h: m.def.h, t: -i * 0.075, dur: lead + 0.1 });
    });
  }
  // A charging shot glows at the weapon as it winds up, stepping brighter (Monster Hunter's
  // charge levels; research/archery.md 25).
  if (step.charge) {
    const lead = (step.strikes.find((st) => st.shot)?.at ?? 0.5) * dur;
    world.fx.push({ kind: 'chargeglow', school: school ?? 'focus', x: body.x + body.facing * 16, y: body.y - HAND_Y - 2, dir: body.facing, t: 0, dur: lead });
  }
  world.hangUntil = step.hang ? now + dur + 0.15 : 0;
  // (Each blow of an air string stops her falling, so a long one drifts down slowly. It used to lift
  // her too, and a mashed string climbed her into the sky, away from what she was hitting.)
  if (step.hang && !world.body.onGround && !world.body.rope) {
    world.body.vy = Math.min(world.body.vy, 0);
    world.body.fastFall = false;
  }
  if (step.dive) {
    // (`diveAt`: she rises first and only turns over into the dive that far through the move.)
    if (!step.diveAt) body.vy = step.dive;
    world.dive = { strike: { ...step.strikes.find((st) => st.onLand), n: 0, of: 1, dir: body.facing, scale, key, school, finisher: step.finisher, move: step.move, dur, at: 1 }, from: step.diveAt ? now + step.diveAt * dur : 0, speed: step.dive, vx: step.diveX ?? 0, until: now + (step.diveAt ?? 0) * dur + 1.2 };
  }
  // `hide`: [from, to] of the move she is gone from sight (drawn hidden, render/scene.js).
  if (step.hide) world.vanish = { since: now + step.hide[0] * dur, until: now + step.hide[1] * dur };
  // (`streak`: [from, to, n] of the step's carry: a row of her after-images left along a dash, each
  // a still of the move where she passed it, fading away: drawn with her shadows, render/scene.js.)
  if (step.streak) {
    const [f0, f1, k] = step.streak;
    for (let i = 0; i < k; i++) {
      const f = f0 + ((f1 - f0) * i) / Math.max(1, k - 1);
      const t = now + f * first;
      (world.shadows ??= []).push({ x: body.x + body.facing * dx * f, y: body.y, lift: 0, facing: body.facing, move: step.move, hold: (f * first) / dur, moveDur: dur, since: t, until: t + 0.22 });
    }
  }
  step.strikes.forEach((s, n) => {
    if (s.onLand) return;
    // The blade's whoosh starts during the wind-up, so it peaks as the blow lands (audio cue).
    if (!s.shot && !s.rain && !s.spot && !s.quiet) world.juice.push({ type: 'swing', in: s.at * dur, big: s.big || step.finisher, thick: s.thick ?? 7, pierce: Boolean(s.pierce && !s.arc), school, weapon: stats.weaponType });
    const st = s.clone ? callShadow(world, s, n, now + s.at * dur) : s;
    world.strikes.push({ ...st, n, of: step.strikes.length, due: now + s.at * dur + (s.delay ?? 0), dir: body.facing, scale, key, school, finisher: step.finisher, move: step.move, dur, hit: timed[0]?.at, serial: world.stepSerial });
  });
}

// The Thief's shadows (her Z string, TF_STRING): a strike with a `clone` calls a shadow of her onto
// one of the monsters ahead (the `n`th of those it can reach, round again if there are fewer), standing
// behind it facing her (`side` 1), in front facing on (-1) or right over it (`over`), dropping from
// `lift` above the floor to land as it vanishes, timed so its
// own move's cut falls on the blow (`at`, a moment in seconds); the blow lands on that monster only.
// Nothing ahead: the shadow cuts the air in front of her, and the blow is her own (`reach` from her).
const SHADOW_SPAN = 0.42;
function callShadow(world, s, n, at) {
  const { body } = world;
  const dir = body.facing;
  const ahead = pickTargets(world.mobs, body, { w: s.reach, h: s.h }, 3);
  const c = s.clone;
  const m = ahead.length ? ahead[(c.pick ?? n) % ahead.length] : null;
  const half = m ? (m.def.w ?? 30) / 2 : 0;
  const x = !m ? body.x + dir * 56 : c.over ? m.x - dir * 4 : m.x + dir * c.side * (half + 14 - (c.near ?? 0));
  const y = m ? m.y : body.y;
  const hit = moveHit(c.move);
  const facing = m ? -dir * c.side : -dir;
  (world.shadows ??= []).push({ x, y, lift: c.lift, facing, move: c.move, dur: SHADOW_SPAN, since: at - hit * SHADOW_SPAN, until: at - hit * SHADOW_SPAN + SHADOW_SPAN });
  world.fx.push({ kind: 'tfpoof', x, y: y - c.lift - 6, dir: facing, t: -Math.max(0, at - hit * SHADOW_SPAN - world.now), dur: 0.45, seed: Math.random() });
  world.fx.push({ kind: 'tfpoof', x, y: y - 6, dir: facing, t: -Math.max(0, at - hit * SHADOW_SPAN + SHADOW_SPAN * 0.82 - world.now), dur: 0.45, seed: Math.random(), small: true });
  return m ? { ...s, only: m, targets: 1 } : { ...s, reach: 70 };
}
// (Where a shadow's move cuts, 0-1: its first blow in the string.)
const moveHit = (move) => TF_STRING.find((st) => st.move === move)?.strikes.find((st) => !st.clone)?.at ?? 0.4;

// How far she can step on before her body meets the nearest monster standing in front of her (just
// short of touching, as close as two fighters get). One lying down blocks too (she'd step over it
// and knock it down behind her); ones up in the air or flying don't.
// (Was half overlapped: five steps of a Z string stepped her right over a small monster, hiding it
// behind her, 2026-12-03, seen on film.)
export const PRESS = 0.9;
const LUNGE_OPEN = 140;
// (How fast it closes, px a second, and from how far past the room when it was open.)
const LUNGE_CLOSE = 600;
const LUNGE_FAR = 30;
// (Her drawing's room to lunge, or null when nothing's in the way.)
export const lungeRoom = (world) => (Number.isFinite(world.lungeRoom) ? world.lungeRoom : null);
// (A monster juggled no higher than her body still blocks her steps: after Crash Down's bounce
// her Z steps walked in under it and it hung over her head, 2026-12-03 on film.)
const JUGGLE_BLOCK = 48;
// (`over`: from up in the air too, a dive coming down in front of them: any height.)
export function roomAhead(world, over = false) {
  const b = world.body;
  let room = Infinity;
  for (const m of world.mobs) {
    if (m.hp <= 0 || m.def.fly || m.air > JUGGLE_BLOCK || m.held || (!over && Math.abs(m.y - b.y) > 24)) continue;
    const ahead = (m.x - b.x) * b.facing;
    if (ahead < 0) continue;
    room = Math.min(room, Math.max(0, ahead - ((m.def.w ?? 30) / 2 + b.w / 2) * PRESS));
  }
  return room;
}

// Every tick: the step-in, and strikes landing.
export function tickMelee(world, dt) {
  const b = world.body;
  // (The Thief's shadows, gone once they've cut.)
  if (world.shadows?.length) world.shadows = world.shadows.filter((sh) => world.now < sh.until);
  // How far her drawing may lunge on ahead of her body in a move: the room before the monster in
  // front of her (`roomAhead`), eased back open when it
  // goes (knocked away, thrown up), so a lunge never pops forward. Her body already stops at the
  // monster; the drawn lunge didn't, and five steps of a Z string lunged her sprite right over a
  // small one, its hit sparks on her face (2026-12-03, seen on film). render/hero.js.
  const room = world.wrStep && world.pose && b.onGround ? roomAhead(world) : Infinity;
  // (Closing too, it closes over a few frames, never at once: a fighter landing in front of her
  // mid-lunge cut her drawn lunge 20 px short in one frame, a pop. tools/popcheck.mjs.)
  const cur = world.lungeRoom ?? Infinity;
  if (room >= cur) world.lungeRoom = Math.min(room, cur + LUNGE_OPEN * dt);
  // (A move just begun takes its room at once: it hasn't lunged anywhere yet.)
  else if (world.pose && world.now - (world.pose.since ?? -9) < 0.05) world.lungeRoom = room;
  else world.lungeRoom = Number.isFinite(cur) ? Math.max(room, cur - LUNGE_CLOSE * dt) : room + LUNGE_FAR;
  if (world.dead) {
    world.strikes.length = 0;
    world.lunge = null;
    return;
  }
  if (world.lunge) {
    if (world.now >= world.lunge.until || (!b.onGround && !world.lunge.air)) world.lunge = null;
    else {
      // (An eased lunge, the dodge's: `dist` covered on an ease-out from `since` to `until`.)
      const L = world.lunge;
      let dx = L.v * dt;
      if (L.dist != null) {
        const u = Math.max(0, Math.min(1, (world.now - L.since) / (L.until - L.since)));
        const at = L.smooth ? L.dist * u * u * (3 - 2 * u) : L.dist * (1 - (1 - u) ** 2);
        dx = at - (L.done ?? 0);
        L.done = at;
        // (The air dodge up or down: the same ease, as a speed so the floor still stops her.)
        if (L.vdist) {
          const u2 = Math.max(0, Math.min(1, (world.now + dt - L.since) / (L.until - L.since)));
          const vy = (L.vdist * ((1 - u) ** 2 - (1 - u2) ** 2)) / dt;
          if (!b.onGround || vy < 0) b.vy = vy;
        }
      }
      // (A Warrior blow's step-in stops against what's in front of her, as fighting games' body
      // boxes do: she presses up to it and never through it, so a string keeps it in front of her
      // blade. The slide cut is meant to go through.)
      // (Crash Down's forward dive too, so it comes down on them, not past them.)
      if (world.wrStep && (b.onGround || world.dive) && world.stepKey !== 'basicdash' && dx * b.facing > 0) dx = b.facing * Math.min(Math.abs(dx), roomAhead(world, Boolean(world.dive)));
      b.x = keepOut(world.map, b, Math.max(b.w / 2, Math.min(world.map.width - b.w / 2, b.x + dx)));
    }
  }
  // Air cuts hold you up; landing ends the air combo, and a dive lands its blow on touchdown.
  // (A blow of it that landed holds her where she is, level with what she's juggling; a whiff
  // lets her drift down.)
  if (!b.onGround && world.now < (world.hangUntil ?? 0)) b.vy = Math.min(b.vy, world.now - (world.airHitAt ?? -9) < AIR_KEEP ? -GRAVITY * dt : HANG_FALL);
  if (b.onGround || b.rope) world.airCombo = 0;
  if (world.dive && world.now < world.dive.from) {
    // (Still rising into it.)
  } else if (world.dive) {
    if (world.dive.from && !world.dive.fired) {
      world.dive.fired = true;
      b.vy = world.dive.speed;
      world.hangUntil = 0;
    }
    if (b.onGround) {
      const strike = world.dive.strike;
      world.dive = null;
      // (The Warrior's plunge lands in her own crouch.)
      const landKind = /^(wrplunge|wrcrash|wrcrashair)$/.test(world.pose?.kind ?? '') ? 'wrplungeland' : world.pose?.kind === 'tfdive' ? 'tfland' : 'landslam';
      world.pose = { from: outgoing(world), kind: landKind, t: 0.34, dur: 0.34, since: world.now };
      world.attackTimer = Math.max(world.attackTimer, 0.22);
      world.recoverAt = world.now + 0.08;
      // (Crash Down: Z carries on a few frames after she lands, if it landed; otherwise a beat.)
      if (isWrSkill(world.stepKey)) {
        world.attackTimer = CRASH_LAND;
        world.lockTimer = CRASH_LAND;
        world.basicReadyAt = world.skillReadyAt = world.now + CRASH_LAND;
        world.skillLinkAt = world.now + CRASH_LINK;
        world.stepEndAt = world.now + CRASH_LAND;
      }
      land(world, strike);
      // (In a duel the plunge that misses is stuck in its crouch a while, open, as Smash's down airs
      // are: it was safe whatever it did (free again in 5 frames) and the brain's second favourite.
      // Checked a moment on, when its blow has had time to land: PLUNGE_WHIFF.)
      if (world.duel && !isWrSkill(world.stepKey)) world.plungeCheck = { serial: world.stepSerial, at: world.now };
    } else if (world.now > world.dive.until || b.rope) world.dive = null;
    else {
      b.vy = Math.max(b.vy, 600);
      if (world.dive.vx) world.lunge = { v: world.dive.strike.dir * world.dive.vx, until: world.now + 0.05, air: true };
    }
  }
  const pc = world.plungeCheck;
  if (pc && world.now - pc.at >= 2 / 60) {
    world.plungeCheck = null;
    if (world.confirmStep !== pc.serial && world.stepSerial === pc.serial) {
      const left = PLUNGE_WHIFF - (world.now - pc.at);
      world.lockTimer = Math.max(world.lockTimer ?? 0, left);
      world.attackTimer = Math.max(world.attackTimer ?? 0, left);
      world.recoverAt = Math.max(world.recoverAt ?? 0, world.now + left);
      world.basicReadyAt = Math.max(world.basicReadyAt ?? 0, world.now + left);
      world.skillReadyAt = Math.max(world.skillReadyAt ?? 0, world.now + left);
      world.dashReadyAt = Math.max(world.dashReadyAt ?? 0, world.now + left);
      if (world.pose?.kind === 'wrplungeland') world.pose.t = Math.max(world.pose.t, left);
    }
  }
  playQueued(world);
  const ra = world.riseAt;
  if (ra && world.now + TICK_SLACK >= ra.at) {
    world.riseAt = null;
    // (Still in that move: one cut off by a blow cleared it, world/feel.js cancelMove.)
    if (ra.key === world.stepKey) {
      springUp(world, ra.v);
      // (A special that takes her up off the floor is her special for that time in the air, as
      // Smash's up special is: Skylark from the floor can't be thrown again till she lands, so a
      // landed one chases with air moves, not another Skylark. 2026-12-04, the combo finder found
      // Skylark, air blow, Skylark loops doing 40% of a life bar.)
      if (world.duel && isSpecial(ra.key)) (world.airSpecials ??= new Set()).add(ra.key);
    }
  }
  if (!world.strikes.length) return;
  // (A hair of slack: a blow due on a frame, worked out in fractions of a second, can come out a
  // millionth past it, and then it landed a whole frame late. 2026-12-03.)
  const by = world.now + TICK_SLACK;
  const due = world.strikes.filter((s) => s.due <= by);
  if (!due.length) return;
  world.strikes = world.strikes.filter((s) => s.due > by);
  for (const s of due) land(world, s);
}

// A skill's own damage tuning (`dmg` in data/skills.js), for every hit it makes: its combo's
// strikes, its shots, and the hits it calls down (a proc's key is 'proc' and the skill's id).
export const tuneOf = (key) => (key ? SKILLS[key]?.dmg ?? SKILLS[key.replace(/^proc/, '')]?.dmg ?? 1 : 1);

function land(world, s) {
  const { char, stats, body, now } = world;
  // Kami's Favour mending allies where a spell landed (queued for the moment it lands).
  if (s.healAt) return healAround(world, s.x, s.y, s.amount, 150);
  // Strikes follow the way you were facing when the step began; a `turn` strike (Backstab) turns
  // round to hit what you just passed.
  if (s.turn) s = { ...s, dir: -s.dir, turn: false };
  // A proc's extra cuts land where they were aimed, but never turn you round: you may already be
  // swinging the other way.
  if (!s.keepFacing) body.facing = s.dir;
  if (s.rain) return rain(world, s);
  if (s.shot) return fire(world, s);
  if (s.spot) return spotSpell(world, s);
  // (`dy`: a box set lower (or higher) than her middle, as a low sweep's along the floor.)
  const range = s.around ? { w: s.reach * 2, h: s.h, dy: s.dy, around: true } : { w: s.reach, h: s.h, dy: s.dy, rear: s.rear };
  let targets = s.only ? (s.only.hp > 0 ? [s.only] : []) : pickTargets(world.mobs, body, range, s.targets ?? 1);
  // (A duel fighter with her guard up stops the blow: world/guard.js. It met something, so it's no
  // whiff.)
  // (In a duel, each blow's box is kept a moment for the hit box view: tools/zz-duel.html, H.)
  if (world.duel) {
    const log = (world.boxLog ??= []);
    log.push({ box: hitBox(body, range), at: now, hit: targets.length > 0 });
    if (log.length > 8) log.shift();
  }
  // (Only those it really stopped: a low under a standing guard, or a blow over a crouched one,
  // goes on through though the guard's up.)
  const guarded = world.duel ? targets.filter((m) => guardBlow(world, s, m)) : [];
  if (guarded.length) {
    targets = targets.filter((m) => !guarded.includes(m));
    if (s.serial != null) world.stepHit = s.serial;
  }
  // (Guard Breaker on anyone not guarding: its `plain` blow. world/guard.js breakGuard sets crushAt.)
  if (s.plain && world.crushAt !== now) s = { ...s, ...s.plain };
  const tune = tuneOf(s.key);
  const dmgRange = s.magic ? magicRange(stats, (s.pct * s.scale * tune) / 100) : physicalRange(stats, stats.weaponType, (s.pct * s.scale * tune) / 100);
  const cy = body.y - body.h / 2;
  // The smear, spike, or whirl of the blow. (The Thunderguard's and the Tempest's thrusts draw their
  // own streaks of lightning, so the old steel spike and its star burst stay off them.)
  if (s.pierce && isWarrior(char) && !s.school) {
    // (From her hand along the blade, where the drawing has it at the blow (bladeAt): it used to sit
    // at a set height, over her head while the blade was low. 2026-12-03.)
    const at = bladeAt(world, s);
    world.fx.push({ kind: 'wrthrust', x: body.x + (at ? at.hand[0] : s.dir * 4), y: at ? body.y + at.hand[1] : cy + 2, ang: at?.angle ?? 90, dir: s.dir, r: s.reach - (at ? Math.abs(at.hand[0]) : 0), t: 0, dur: 0.3 });
  } else if (s.pierce) {
    const x = s.dir > 0 ? body.x - 6 : body.x + 6 - s.reach;
    world.fx.push({ kind: 'pierce', school: s.school ? schoolFor(char, s.school) : pathSchool(char), x: body.x, y: body.y, dir: s.dir, box: { x, y: cy - 10, w: s.reach, h: 20 }, t: 0, dur: s.big ? 0.35 : 0.25, move: s.move, at: s.at, moveDur: s.dur, hit: s.hit, fin: s.finisher, aloft: !body.onGround, room: lungeRoom(world) });
  }
  if (s.arc) {
    world.fx.push({ kind: 'arc', weapon: world.stats.weaponType, snd: s.school ? schoolFor(char, s.school) : undefined, path: isWarrior(char) ? 'warrior' : thiefLine(char) ? 'thief' : null, x: body.x + s.dir * (s.around ? 0 : 10), y: cy - 2, bx: body.x, by: body.y, offhand: s.offhand, move: s.move, at: s.at, moveDur: s.dur, hit: s.hit, span: s.span, fin: s.finisher, aloft: !body.onGround, room: lungeRoom(world), dir: s.dir, r: s.around ? s.reach * 0.8 : s.reach * 0.52, start: s.arc[0], sweep: s.arc[1], thick: s.thick ?? 7, big: s.big, flat: s.around, color: TINTS[s.school]?.[s.big ? 1 : 0] ?? (s.big ? HEAVY : BLADE), element: s.key.startsWith('basic') ? weaponElement(char) : null, t: 0, dur: s.big ? 0.32 : 0.24 });
  }

  if (s.crack) {
    world.fx.push({ kind: 'crack', school: s.school ? schoolFor(char, s.school) : pathSchool(char), x: body.x + s.dir * s.reach * 0.55, y: body.y, w: s.around ? s.reach * 2 : s.reach * 1.4, t: 0, dur: 0.7, seed: Math.random() });
    world.juice.push({ type: 'slam', school: s.school ? schoolFor(char, s.school) : pathSchool(char), x: body.x + s.dir * s.reach * 0.5, y: body.y, range: s.reach });
  }
  if (s.burst) {
    // (`floor`: on the ground she took off from, for the Sky Dancer's tornado while she's up in the air.)
    world.fx.push({ kind: s.burst, school: s.school, x: body.x + s.dir * s.reach * (s.burstAt ?? (s.around ? 0.3 : 0.45)), y: s.floor && !body.onGround ? world.skyFloor ?? body.y : body.y, r: s.reach, dir: s.dir, t: 0, dur: s.burstDur ?? 0.7, seed: Math.random(), follow: s.follow || undefined });
  }
  // A support skill lands with the cast: a buff on her and the party round her (`grant`).
  if (s.grant) grantSpell(world, s.grant);
  let crits = 0;
  const just = targets.length > 0 && !s.phantom && takeJust(world);
  // Brawl rules (world/brawl.js): damage falls off the longer the string runs and the more this
  // move has been repeated lately.
  const basic = s.key.startsWith('basic') && !s.phantom;
  // (In a duel Smash's own queue does this instead, at the hit just below: world/brawl.js duelStale.)
  if (basic && !world.duel && s.serial != null && world.scaleSerial !== s.serial) {
    world.scaleSerial = s.serial;
    world.staleK = staleScale(world, s.key);
    noteMove(world, s.key);
  }
  // (In a duel a special scales with the string it ends too, as every hit does in the fighting
  // games: full on its own, softer at the end of a long one. 2026-12-04, the combo finder's
  // Skylark juggles took 40% of a life bar.)
  const special = world.duel && isSpecial(s.key);
  const scaleK = basic ? stringScale(world) * (s.serial != null && !world.duel ? world.staleK ?? 1 : 1) : special ? stringScale(world) : 1;
  if ((basic || special) && targets.length) countString(world);
  // (No recoil on her: push-back goes on what's hit, never the attacker (2026-12-03, the player:
  // "attacking just pushes me back"). She steps into every blow and keeps it in reach.)
  targets.forEach((m, i) => {
    // (Every hit lands: core/formulas.js.)
    const miss = false;
    let roll = rollHit(dmgRange, stats, m.def, char.level, Math.random, s.crit || just ? 1 : 0);
    if (roll && basic) roll = { ...roll, damage: Math.max(1, Math.round(roll.damage * scaleK * (world.duel ? DUEL_BASIC : 1))) };
    else if (roll && special) roll = { ...roll, damage: Math.max(1, Math.round(roll.damage * scaleK)) };
    // (A blow that hits a monster softer than a fighter, `vsMob`: the Forward and Up strings, WR_MOVES.)
    if (roll && s.vsMob && onlyFlinches(m)) roll = { ...roll, damage: Math.max(1, Math.round(roll.damage * s.vsMob)) };
    // A backstab hits harder on a monster that isn't facing you.
    const behind = Math.sign(m.dir || 1) === Math.sign(m.x - body.x);
    const stab = s.backstab ?? 0;
    if (roll && stab && behind) roll = { ...roll, damage: Math.round(roll.damage * stab), crit: true };
    // (A duel's stale moves: a move she's landed lately hits softer, pushes less and holds for less.)
    const st = world.duel && !miss && !s.phantom ? duelStale(world, s.key, s.serial) : 1;
    if (roll && st < 1) roll = { ...roll, damage: Math.max(1, Math.round(roll.damage * st)) };
    const knock = (s.pull ? -Math.sign(m.x - body.x) * s.pull : s.knock) * st;
    world.pending.push({
      at: now, mob: m, miss, damage: roll?.damage ?? 0, crit: roll?.crit ?? false, fromX: body.x, stack: s.n % 3, knock, launch: s.ride != null ? Math.max(0, -body.vy) + s.ride : just && !m.def.boss ? Math.max(s.launch ?? 0, 420) : s.launch == null ? s.launch : s.launch * st, ride: s.ride != null || undefined, spike: s.spike, hold: s.hold && !body.onGround && !just ? Math.max(0, m.y - body.y) : s.juggle != null && body.onGround && !just ? s.juggle : body.onGround && m.air > 0 && !s.launch && !s.spike && !just ? GROUND_JUGGLE : null, big: s.big || just, small: s.around && !s.big,
      stun: miss ? undefined : s.stun, hs: miss || s.hs == null ? undefined : s.hs * st, fly: miss ? undefined : s.fly, nochain: s.nochain, down: miss ? undefined : s.down, crumple: miss ? undefined : s.crumple, trip: miss ? undefined : s.trip, freeze: miss ? undefined : s.freeze, bleed: miss ? undefined : s.bleed, burn: miss ? undefined : s.burn, burnLook: s.burnLook, school: s.school, via: s.via ?? 'blade', weapon: stats.weaponType, gauge: s.gauge, el: s.el, rxAll: miss ? undefined : s.rxAll,
      // (A blade's blow met her guard, or got past it, as it landed, just above: not again.)
      guardChecked: Boolean(world.duel) || undefined,
    });
    if (roll?.crit) crits++;
    // (In a duel, which way the blow took her, for her reaction (render/duel.js): a low one folds
    // her, a high one or one from above snaps her head back, the rest rock her back.)
    if (world.duel && m.duel && !miss) m.hitKind = { kind: s.low || (s.dy ?? 0) >= 8 ? 'low' : (s.dy ?? 0) <= -6 || !body.onGround ? 'high' : 'mid', at: world.duel.t, big: Boolean(s.big) };
    // (A blow of the move she's in that connects: the rest of the move can be cancelled, combat.js.)
    if (!miss && s.serial === world.stepSerial) world.confirmStep = s.serial;
    // (A Skylark that lands a blow leaves her free in the air to chase them: spent only on a miss.)
    if (!miss && world.duel && world.spent && s.serial === world.spent.serial) world.spent = null;
    // (A launcher that lands: she may jump after it at once, world/melee.js wrCommitted.)
    if (!miss && s.serial === world.stepSerial && (s.launch ?? 0) >= LAUNCH_MIN) world.launchedStep = s.serial;
  if (!miss && !world.body.onGround) world.airHitAt = world.now;
    // (`mob`: a mark that rides on the monster it hit, knocked back or thrown up, never left behind.)
    // (In a duel the blow's own burst stands in for it: world/blow.js.)
    if (s.fx && !world.duel) world.fx.push({ kind: s.fx, school: s.school, x: m.x, y: m.y, h: m.def.h, mob: m, dir: s.dir, t: -i * 0.03, dur: 0.6, seed: Math.random() });
  });
  // A tank's taunting blow: everything it hits turns on you (in a dungeon, sticking for a while).
  if (s.provoke && targets.length) {
    if (world.dungeon) provoke(world, 'you', body, s.reach, s.provoke);
    else for (const m of targets) {
      m.aggroUntil = now + 6;
      m.dir = Math.sign(body.x - m.x) || m.dir;
    }
  }
  // Valor builds faster the more monsters a blow catches at once (half again for each extra one).
  // A healing blow mends you and the party around you.
  // (A finisher's heal, built to build nothing (`gauge: 0`), doesn't refill the gauge it spent.)
  if (s.heal) healAround(world, body.x, body.y, s.heal, s.healR ?? 220);
  // A Thief's finisher springs her back out of the blow in a backflip (`flipback`, px), hit or miss.
  if (s.flipback && body.onGround && !s.phantom) {
    world.lunge = { v: (-s.dir * s.flipback) / 0.3, until: world.now + 0.3 };
    if (/^basic\d$/.test(s.key)) world.owed = (world.owed ?? 0) + s.flipback;
  }
  // A launcher hops you up after them, ready for an air combo.
  if (s.rise && !body.onGround) body.vy = Math.min(body.vy, -s.rise);
  // (Ascend, `onFoot`: only after something it sent up, or in the duel; else she stays on her feet. 2026-12-12.)
  const stay = s.onFoot && !world.duel && !targets.some((m) => !onlyFlinches(m) && !m.def.boss);
  if (stay && body.onGround && world.pose?.kind === WR_MOVES.up4.move) {
    world.pose.kind = s.onFoot;
    world.stepToAir = false;
  }
  if (s.hop && body.onGround && !stay) {
    body.vy = -s.hop;
    body.onGround = false;
    world.airCombo = 0;
    world.launchHopAt = world.now;
  }
  // A finisher that connects opens a moment to Link a skill onto it (see combat.js).
  if (s.finisher && targets.length) world.finisherAt = { at: now, key: s.key };
  // A whiff (platform-fighter balance, 2026-12-02): her own swing that caught nothing by its last blow
  // leaves her open, and a monster close by can hit back at once (world/world.js WHIFF).
  if (s.serial != null) {
    if (targets.length) world.stepHit = s.serial;
    else if (s.n === s.of - 1 && world.stepHit !== s.serial && world.dive == null) world.whiffAt = world.now;
  }
  if (targets.length) {
    // Weight climbs a ladder: a light blow just stops; a heavy one stops, shakes, and kicks the
    // view along the blow; the heaviest add a moment of slow motion after the stop instead of a
    // longer freeze (past about 0.1 s a freeze starts to feel choppy). The middle blows of a
    // flurry don't stop at all, so it flows into the hits that do. A strike hitting many
    // monsters still stops once (the longest, never the sum).
    const mid = s.of > 2 && s.n > 0 && s.n < s.of - 1 && !s.big;
    const pct = ((s.pct ?? 100) * (s.scale ?? 100)) / 100;
    const stop = Math.max(s.stop ?? 0, hitPause(pct, { big: s.big, finisher: s.finisher }));
    for (const m of targets) {
      m.shakeT = Math.min(MAX_STOP, stop) + 0.05;
      m.shakeDir = s.dir;
    }
    // (A duel's blows land as the fighting games' do: every one freezes, by its weight, with its
    // burst where the blade met her. world/blow.js.)
    if (world.duel) landBlow(world, s, targets);
    else if (!mid) world.hitstop = Math.max(world.hitstop, Math.min(MAX_STOP, stop));
    // (No shake, view kick, camera punch, slow motion or screen tint on a blow: none in fights, the
    // player 2026-12-04 and 2026-12-06. Only the short per-blow freeze.)
  }
}

// ---------- Blade procs ----------
// The warrior paths' skills set themselves off from their basic swings, hit or miss (see
// data/skills.js). Any swing may rush on into extra blows: Aegis Smite's pillar of light (Paladin),
// Ravage's bleeding cleaves (Berserker). (The Thunderguard's skills are all his to press.) Proc
// strikes aren't basic swings, so they never set off procs.

// The fields every proc strike shares: aimed the way the swing was, never turning you round.
const procStrike = (world, s, key, delay, fields) => ({
  at: s.at, due: world.now + delay, n: 0, of: 1, dir: s.dir, scale: 100, key, move: s.move, dur: s.dur, finisher: false, quiet: true, keepFacing: true, ...fields,
});

// A move lifting her off the floor (or on up through the air) at `v` px/s.
function springUp(world, v) {
  const body = world.body;
  body.vy = -v;
  body.onGround = false;
  body.fastFall = false;
  // (A move's rise is no jump of hers: letting go of Jump doesn't cut it short, world/feel.js.)
  world.hopRising = false;
}

// A proc's own move, a beat after the blow that set it off (on the ground, and still standing).
function playQueued(world) {
  const q = world.queuedStep;
  if (!q || world.now < q.at) return;
  world.queuedStep = null;
  if (world.dead || !world.body.onGround) return;
  playStep(world, q.step, 100, q.key, q.school ?? pathSchool(world.char), AFTER.finisher);
}

// How a shot would hit a monster: rolled now, landing when it arrives.
// A strike marked `crit` always crits. Each archer path's own spark lands with every shot (a
// burst of gold, a swirl of leaves), unless the shot
// bursts with its own (`burst`). Shots that land build the path's gauge (`gauge`, or 3 for a basic
// shot and 5 for a skill's).
function shotHit(world, s, m, delay, stack = 0, element = null, rank = 0) {
  const { char, stats, body } = world;
  const sure = s.crit;
  const miss = false;
  const extraCrit = sure ? 1 : 0;
  const range = s.magic ? magicRange(stats, (s.pct * s.scale * tuneOf(s.key)) / 100) : physicalRange(stats, stats.weaponType, (s.pct * s.scale * tuneOf(s.key)) / 100);
  const rolled = rollHit(range, stats, m.def, char.level, Math.random, extraCrit);
  // (A duel's stale moves, as for her blows: world/brawl.js duelStale.)
  const st = world.duel && !miss ? duelStale(world, s.key, s.serial) : 1;
  // (A spell of her air string that finds its mark holds her up level with them, as a blow in the
  // air does: the Mage's three casts ran her down to the floor before the bolt.)
  if (!miss && s.magic && !body.onGround && s.key?.startsWith('basicair')) world.airHitAt = world.now;
  const roll = rolled && st < 1 ? { ...rolled, damage: Math.max(1, Math.round(rolled.damage * st)) } : rolled;
  world.pending.push({
    at: world.now + delay, mob: m, miss, damage: roll?.damage ?? 0, crit: roll?.crit ?? false, fromX: s.fromX ?? body.x, stack, knock: s.knock == null ? s.knock : s.knock * st, launch: s.launch == null ? s.launch : s.launch * st, big: s.big, stop: s.stop, shake: s.shake, element,
    via: s.shot ?? (s.rain ? 'rain' : undefined), stun: miss ? undefined : s.stun, burn: miss ? undefined : s.burn, freeze: miss ? undefined : s.freeze, burst: s.burst, hitDur: s.hitDur, dir: s.dir,
    rank,
    pin: miss ? undefined : s.pin, sleep: miss ? undefined : s.sleep,
    // (The Warrior's Sword Wave holds what it hits like a blow (`hs`), and counts as her move landing.)
    hs: miss || s.hs == null ? undefined : s.hs * st, nochain: s.nochain, serial: miss ? undefined : s.serial,
  });
}

// A support skill's buff as it lands: on her, and on the party in `range` (applyBuff does both for
// a `party` skill).
function grantSpell(world, g) {
  if (world.dead) return;
  applyBuff(world, g.id, { duration: g.duration, buff: g.buff, range: g.range });
}


// Where the blade is at a blow (offsets from her feet, facing the blow's way: hand, tip, angle),
// exactly as the drawing has it; null where the figure can't be worked out.
export function bladeAt(world, s) {
  try {
    return strikePose(world.char.appearance, wornGear(world.char), s.move, s.at, s.dur, s.dir, 1, { hit: s.hit, fin: s.finisher, aloft: !world.body.onGround, room: lungeRoom(world) });
  } catch {
    return null;
  }
}

// Where the wand's tip is (from her feet, facing right) at the moment a shot leaves it; null where
// the figure can't be worked out (no drawing, as in the tests' bare worlds).
function wandTip(world, s) {
  try {
    return strikePose(world.char.appearance, wornGear(world.char), s.move, s.at, s.dur, 1, 1, { hit: s.hit, fin: s.finisher })?.tip ?? null;
  } catch {
    return null;
  }
}

// A shot (or a fan of them, or one that pierces a line) leaves the bow or hand.
function fire(world, strike) {
  // (A shot that mends as it goes, the Great Wave: you and the party round you, as it breaks.)
  if (strike.heal && !strike.split) healAround(world, world.body.x, world.body.y, strike.heal, strike.healR ?? 220);
  let s = strike;
  const { body } = world;
  // A gauntlet throws its own stars (their look and element).
  const star = STAR_SHOTS.has(s.shot) && !s.phantom && !s.free ? thrownStars(world.char) : null;
  // Shots leave from the bow hand (chest high), lifted with the pose (a backflip is mid-air).
  // (A copy's arrow leaves from where the copy stands.)
  // (`ahead`: a big arrow leaves that much further out, so its long shaft never lies across her.)
  let ox = (s.from?.x ?? body.x) + s.dir * (10 + (s.ahead ?? 0));
  let oy = (s.from?.y ?? body.y) - HAND_Y - (moveAt(s.move, s.at, s.dur)?.lift ?? 0) + (s.oy ?? 0);
  // A wand's spell leaves its tip, where the pose points it at the moment it's cast (not her chest).
  // (Worked out exactly as the figure is drawn, render/hero.js `strikePose`.)
  const tip = !s.from && s.move && (world.stats.weaponType === 'wand' || world.stats.weaponType === 'staff') && world.char.appearance ? wandTip(world, s) : null;
  if (tip) {
    ox = body.x + s.dir * tip[0];
    oy = body.y + tip[1] + (s.oy ?? 0);
  }
  // Wild Hunt's arrows peel off the leaf swinging round toward them.
  if (s.leaf && world.barrage) {
    const run = world.barrage;
    const wisp = launchWisp(run.heat, world.now - run.since, s.dir, false);
    ox = body.x + wisp.x;
    oy = body.y + wisp.y;
    world.fx.push({ kind: 'leaflaunch', x: ox, y: oy, dir: s.dir, t: 0, dur: 0.25 });
  }
  // A recoiling shot kicks you back (`recoil` in the air hops you up; `kickback` shoves you on
  // the ground), and some burst at the bow as they go (`muzzle`).
  if (s.recoil) body.vy = Math.min(body.vy, -s.recoil);
  if (s.kickback && body.onGround) world.lunge = { v: (-s.dir * s.kickback) / 0.14, until: world.now + 0.14 };
  if (s.muzzle) world.fx.push({ kind: s.muzzle, school: s.school, x: ox, y: oy, dir: s.dir, t: 0, dur: 0.6, seed: Math.random() });
  if (s.ground) return groundSlash(world, s);
  const speed = s.speed ?? 680;
  // (It looks for its mark in a cone that opens out ahead of her, not a flat band: world/combat.js
  // pickTargets. A piercing shot's is narrower, since it can only tip a little off level.)
  const box = { w: s.range, h: s.h ?? 60, cone: s.flat ? 0 : s.pierce ? 0.2 : 0.4 };
  const element = star?.element ?? (s.key.startsWith('basic') ? weaponElement(world.char) : null);
  // A twin arrow trails its first a beat behind (`lag`).
  const lag = s.lag ?? 0;
  // A shot aimed at a monster follows it in flight (`mob`; see world.js): it homes in on where the
  // monster is now, and a piercing one keeps its line through it out to `reach`.
  const fly = (tx, ty, mob = null, reach = 0) => {
    const travel = Math.max(0.06, Math.hypot(tx - ox, ty - oy) / speed);
    world.fx.push({ kind: 'projectile', weapon: world.stats.weaponType, shot: s.shot, swell: s.swell, school: s.school, element, starColor: star?.color, bend: s.lob ? -s.lob * s.dir : s.bend, illusion: s.illusion, phantom: s.phantom, x: ox, y: oy, tx, ty, mob, reach, t: -lag, dur: travel });
    return travel + lag;
  };
  // A little snap of the string (or flick of the wrist) as it goes; a heavy shot kicks back.
  // (The Tide Mage's water carries its own splash: no flash off her staff.)
  if (!hasTide(world.char) && !thiefLine(world.char) && !sunLine(world.char)) world.fx.push({ kind: 'spark', x: ox, y: oy, t: 0, dur: 0.16, muzzle: true });
  // Heavy shots kick the view back (research/archery.md 37).
  // Shots aimed up or down (`lift`, `drop`) look for monsters above or below you.
  if (s.lift || s.drop) box.dy = (s.drop ?? 0) - (s.lift ?? 0);
  // A finisher shot that finds a mark opens a Link too (see land).
  if (s.finisher && pickTargets(world.mobs, body, box, 1).length) world.finisherAt = { at: world.now, key: s.key };
  if (s.pierce) {
    let line = pickTargets(world.mobs, body, box, s.targets ?? 1);
    // It flies at the first monster in its line (up or down to it, from the air or onto a slope)
    // and on through, out to its full range; each one it passes is hit as the bolt gets there.
    const first = line[0];
    let aim = first ? Math.atan2(first.y - (first.air ?? 0) - first.def.h / 2 - oy, first.x - ox) : s.dir > 0 ? 0 : Math.PI;
    // A level shot keeps close to level (it may tip to meet a monster a little above or below, never
    // dive steeply because she loosed it from the top of a jump); a shot aimed up or down keeps its
    // aim.
    // (`flat`: dead level, the Mage's bolts: chasing a monster her swat had popped up sent them up
    // into the sky, 2026-12-04.)
    if (s.flat) aim = s.dir > 0 ? 0 : Math.PI;
    else if (!s.drop && !s.lift) {
      const level = s.dir > 0 ? 0 : Math.PI;
      const off = Math.atan2(Math.sin(aim - level), Math.cos(aim - level));
      aim = level + Math.max(-PIERCE_TIP, Math.min(PIERCE_TIP, off));
    }
    const ux = Math.cos(aim);
    const uy = Math.sin(aim);
    // (Only what the arrow really passes: with the cone, one above her line and one below it could
    // both be picked, and one straight arrow can't run through both.)
    line = line.filter((m) => m === first || Math.abs((m.x - ox) * uy - (m.y - (m.air ?? 0) - m.def.h / 2 - oy) * ux) <= box.h / 2 + m.def.h / 2);
    // A whirling shot keeps cutting what it passes (`ticks` more times, `tickGap` apart).
    line.forEach((m, i) => {
      const at = Math.max(0, (m.x - ox) * ux + (m.y - (m.air ?? 0) - m.def.h / 2 - oy) * uy) / speed + lag;
      // Each monster it passes through lands a little bigger than the last (Piercing Arrow).
      shotHit(world, s, m, at, i % 3, element, i);
      for (let k = 1; k <= (s.ticks ?? 0); k++) shotHit(world, { ...s, knock: 10, stop: 0, shake: 0, big: false, gauge: 1 }, m, at + k * s.tickGap, (i + k) % 3, element);
    });
    // A blast bolt bursts round each monster it tears through, catching those close beside the
    // line too, spreading outward from each hit.
    if (s.blast) {
      const hit = new Set(line);
      line.forEach((m) => {
        const at = Math.max(0, (m.x - ox) * ux + (m.y - (m.air ?? 0) - m.def.h / 2 - oy) * uy) / speed + lag;
        world.mobs.filter((o) => !hit.has(o) && o.hp > 0 && Math.abs(o.x - m.x) <= s.blast && Math.abs(o.y - m.y) < 70).forEach((o, k) => {
          hit.add(o);
          shotHit(world, { ...s, burst: s.blastFx ?? 'spark', pct: s.pct * 0.7 }, o, at + 0.05 + Math.abs(o.x - m.x) / 400, (k + 1) % 3, element);
        });
      });
    }
    let len = Math.max(s.range, first ? Math.hypot(first.x - ox, first.y - oy) + 60 : 0);
    // (Tipped downward it ends at the floor under the line, never flying on into the ground.)
    if (uy > 0.02) len = Math.min(len, Math.max(40, (groundAt(world.map, ox + ux * len) - 4 - oy) / uy));
    fly(ox + ux * len, oy + uy * len, s.flat ? null : first, len);
    return;
  }
  const n = s.fan ?? 1;
  const targets = pickTargets(world.mobs, body, box, n);
  for (let i = 0; i < n; i++) {
    // (`spread`: a fan with fewer to aim at than shots sends the spare ones at those it has.)
    const m = targets[i] ?? (s.spread && targets.length ? targets[i % targets.length] : null);
    if (m) {
      const travel = fly(m.x, m.y - (m.air ?? 0) - m.def.h / 2, m);
      shotHit(world, s, m, travel, 0, element);
      // A blast bolt bursts where it lands, catching everything close around it too.
      if (s.blast) {
        const near = world.mobs.filter((o) => o !== m && o.hp > 0 && Math.abs(o.x - m.x) <= s.blast && Math.abs(o.y - m.y) < 70).slice(0, (s.targets ?? 4) - 1);
        // It spreads outward from the hit rather than catching them all at once (archery.md 23).
        near.forEach((o, k) => shotHit(world, { ...s, burst: s.blastFx ?? 'spark', pct: s.pct * 0.7 }, o, travel + 0.05 + Math.abs(o.x - m.x) / 400, (k + 1) % 3, element));
      }
      // A chain spark jumps on from what it hits to the nearest it hasn't, `chain` more times, each
      // within `hop` of the last, an arc of lightning drawn between them (render/mage-fx.js).
      if (s.chain) {
        const done = [m];
        let from = m;
        let at = travel;
        const mid = (o) => o.y - (o.air ?? 0) - o.def.h / 2;
        for (let k = 0; k < s.chain; k++) {
          const next = world.mobs.filter((o) => o.hp > 0 && !done.includes(o) && Math.abs(o.x - from.x) <= (s.hop ?? 140) && Math.abs(o.y - from.y) < 80).sort((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))[0];
          if (!next) break;
          at += 0.09;
          world.fx.push({ kind: 'mgchainarc', x: from.x, y: mid(from), tx: next.x, ty: mid(next), t: -at, dur: 0.34, seed: Math.random() });
          shotHit(world, { ...s, pct: s.pct * 0.8 }, next, at, (k + 1) % 3, element);
          done.push(next);
          from = next;
        }
      }
    } else {
      // Nothing to aim at: it flies off at its place in the fan (angled down from the air).
      const a = (n > 1 ? (i / (n - 1) - 0.5) * 0.7 : 0) + (s.drop ? 0.45 : s.lift ? -0.6 : 0);
      fly(ox + s.dir * Math.cos(a) * s.range, oy + Math.sin(a) * s.range);
    }
  }
}


// A ground slash (Steel Wave; 2026-12-04, the player: "the wave needs to be grounded, like a ground
// slash, it keeps tracking to rival and spazzing out"): it leaves the floor at her feet and runs
// straight along it the way she faced, never turning after anyone, and nothing is booked as it
// leaves: it hits only what it really meets on its way (sweepGround, each tick), so jumping over it,
// or rolling through it, gets past it. Cut from the air it runs along the floor under her.
// As Cloud's Blade Beam in Smash Ultimate does it (SmashWiki: its hitbox stands from the floor to
// his chest and shrinks to his waist by the end of its 50 frames; clean 8%, late 6% after frame 18 of
// 50): it stands `h` tall as it leaves, sinks to `hLate` by the end of its run (feet higher than that
// clear it), and after its first third (SLASH_CLEAN) it hits for 3/4.
export const SLASH_CLEAN = 0.36;
export const slashHeight = (sw, p) => sw.h + (sw.hLate - sw.h) * Math.max(0, Math.min(1, p));
function groundSlash(world, s) {
  const { body } = world;
  const x0 = body.x + s.dir * 18;
  const y0 = groundAt(world.map, x0);
  world.fx.push({ kind: 'projectile', shot: s.shot, x: x0, y: y0, tx: x0 + s.dir * s.range, ty: y0, t: -(s.lag ?? 0), dur: s.range / (s.speed ?? 460), slash: { s, hit: [], h: s.h ?? 36, hLate: s.hLate ?? s.h ?? 36, w: 16 } });
}
// Each tick: a ground slash in flight hits what stands in it (up to its `targets`; in a duel the one
// hit ends it, as a projectile in Smash breaks on the one it strikes).
export function sweepGround(world) {
  for (const f of world.fx) {
    const sw = f.kind === 'projectile' && f.slash;
    if (!sw || f.t < 0 || f.t >= f.dur) continue;
    const p = f.t / f.dur;
    const x = f.x + (f.tx - f.x) * p;
    for (const m of world.mobs) {
      if (m.hp <= 0 || sw.hit.includes(m)) continue;
      if (Math.abs(m.x - x) > sw.w + (m.def.w ?? 30) / 2) continue;
      if ((m.air ?? 0) > slashHeight(sw, p) || Math.abs(m.y - f.y) > 30) continue;
      const s = p < SLASH_CLEAN ? sw.s : { ...sw.s, pct: sw.s.pct * 0.75, knock: sw.s.knock * 0.75, hs: sw.s.hs == null ? null : sw.s.hs * 0.85 };
      shotHit(world, s, m, 0, sw.hit.length % 3, null, sw.hit.length);
      sw.hit.push(m);
      if (world.duel || sw.hit.length >= (sw.s.targets ?? 1)) {
        f.dur = f.t;
        break;
      }
    }
  }
}

// How far a level piercing shot may tip toward a monster above or below its line (radians).
const PIERCE_TIP = 0.28;

// A spell called down on a spot (the Mage's Flame Geyser and her Sky Bolt from the air): it bursts
// under the nearest monster in reach (up in the air too: the box `h` tall, moved by `dy`/`drop`), or
// on open floor `ahead` of her if nothing's there, and `wait` later catches everything within `r` of
// the spot, from its floor up to `tall` (a flyer hovering over it as well). A pillar of fire stands
// up out of the floor; a bolt is hammered down to it from the staff's head.
function spotSpell(world, s) {
  const { body } = world;
  const m = pickTargets(world.mobs, body, { w: s.range, h: s.h ?? 120, dy: (s.dy ?? 0) + (s.drop ?? 0) }, 1)[0];
  const x = m ? m.x : body.x + s.dir * (s.ahead ?? 150);
  // (Its floor: where the monster stands; under a flyer or open ground, the floor there, or hers.)
  const y = m && !m.def.fly ? m.y : body.onGround ? body.y : groundAt(world.map, x);
  const tip = s.move && world.char.appearance ? wandTip(world, s) : null;
  const ox = body.x + s.dir * (tip ? tip[0] : 16);
  const oy = body.y + (tip ? tip[1] : -HAND_Y);
  world.fx.push({ kind: s.spot, x, y, ox, oy, dir: s.dir, r: s.r, tall: s.tall, wait: s.wait, t: 0, dur: s.spot === 'mggeyser' ? 1.6 : s.spot === 'qvbounce' ? 0.6 : 1.3, seed: Math.random() });
  // (The bolt cracks off the staff's head; the geyser's own flash is at the spot, under them.)
  if (s.spot === 'mgskybolt') world.fx.push({ kind: 'mgcastzap', x: ox, y: oy, dir: s.dir, t: 0, dur: 0.5, seed: Math.random() });
  const caught = pickTargets(world.mobs, { x, y, h: 0, facing: s.dir }, { w: (s.r ?? 40) * 2, h: s.tall ?? 120, dy: -(s.tall ?? 120) / 2, around: true }, s.targets ?? 3);
  if (s.finisher && caught.length) world.finisherAt = { at: world.now, key: s.key };
  caught.forEach((o, i) => shotHit(world, s, o, (s.wait ?? 0) + i * 0.03, i % 3, null, i));
}

// Arrows rain down on the monsters in an area ahead, one after another.
function rain(world, s) {
  const { body } = world;
  // `around` rains on both sides of you at once.
  const x0 = s.around ? body.x - s.rainW / 2 : s.dir > 0 ? body.x + s.rainFrom : body.x - s.rainFrom - s.rainW;
  const area = world.mobs.filter((m) => m.hp > 0 && m.x >= x0 && m.x <= x0 + s.rainW && Math.abs(m.y - body.y) < 120);
  // (`rainCap`: no monster takes more than that many; the rest fall on open ground.)
  for (let k = 0; k < s.rain; k++) {
    const delay = 0.12 + (k * s.span) / s.rain;
    const m = area.length && !(s.rainCap && k >= s.rainCap * area.length) ? area[k % area.length] : null;
    const x = m ? m.x + ((k * 13) % 17) - 8 : x0 + ((k * 37) % s.rainW);
    world.fx.push({ kind: s.rainFx ?? 'rain', variant: s.variant ?? 'arrow', school: s.school ?? 'wind', x, y: m ? m.y : body.y, h: m ? m.def.h : 20, dir: s.dir, t: -delay, dur: 0.45, seed: k });
    if (m) shotHit(world, s, m, delay + 0.18, k % 3);
  }
}

// The command moves a character of this job would play (up + attack, in the air, on the run), for
// the bots that fight with them (world/botfight.js): the same moves you get, never someone else's.
export function commandsOf(char, weaponType) {
  const path = pathOf({ char, stats: { weaponType } });
  if (ARCHER_COMMANDS[path]) return ARCHER_COMMANDS[path];
  if (!MELEE.has(weaponType)) return null;
  // (The Warrior's own: her uppercut, her neutral and up airs, her slide.)
  if (path === 'warrior') return { up: WR_MOVES.utilt, air: [WR_MOVES.nair, WR_MOVES.uair], dash: STORM_COMMANDS.dash };
  const own = path === 'moonmoth' ? TF_COMMANDS : null;
  const dash = own?.dash ?? DASH;
  return { up: own?.up ?? LAUNCHER, air: own?.air ?? AIR, dash };
}

