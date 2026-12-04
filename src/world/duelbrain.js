// The duel's rival (world/duel.js, 2026-12-03, the player: "ai must be insanely good"). It plays
// a duel the way a top player would, through the same keys a player has and nothing else: arrows,
// Z, Space, Shift, C and the skill keys, pressed into the real game every tick.
//
// What makes it strong is what makes a strong player: it knows every move's frames (when each blow
// comes out, how far it reaches, how long it leaves her open), keeps just outside the rival's reach,
// dodges blows on reaction and punishes what it dodged, and when a blow of its own lands it runs a
// whole combo, frame-perfect, picking skills in only once it's seen the blow land. It learns as the
// duel goes: what keeps working it does more, what gets punished less.
//
// What keeps it fair: it sees a new move of the rival's only `react` frames after it starts (a top
// player's reaction, 10 frames at skill 1), and it can't do anything the keys can't.

import { WR_KIT, WR_SKILLS, WR_FRAMES, comboLive, skillChained } from './melee.js';
import { DODGE, canDoubleJump } from './feel.js';
import { DUEL } from './duel.js';
import { GUARD } from './guard.js';
import { LEARNED, GAPS, CONFIRM } from './duel-routes.js';
import { PRACTICED } from './duel-practice.js';

// The skill keys both fighters have (world/duel.js puts them on both).
// The Special key both fighters have (world/duel.js puts it on both): one key, the arrow held picks
// which special (world/melee.js SPECIALS). 2026-12-04, the specials remake.
export const DUEL_HOTKEYS = { KeyA: { special: true } };
// (How the brain presses a special: the Special key with the arrow that picks it held that tick,
// any other arrow let go, as a player's hand would. `think` puts them on, so no plan or route can
// press one the wrong way.)
const SPECIAL_ARROW = { wrsteel: 'N', wrlunge: 'F', wrskylark: 'U', wrhook: 'D' };
const KIT = WR_KIT();
const TICK = 1 / 60;

// Its combos, each the presses after the blow that opened it: `d` the arrow held (F toward, U, D,
// N nothing), `k` the key ('Z' or a skill's id), `c` only once the blow before it is seen to land.
const Z = (d = 'N', c = false) => ({ d, k: 'Z', c });
const SK = (id) => ({ d: 'N', k: id, c: true });
const ROUTES = {
  jab: { open: 'jab', then: [Z(), Z(), Z(), Z()] },
  fwd: { open: 'ftilt', then: [Z('F'), Z('F'), Z('F'), Z('F')] },
  up: { open: 'utilt', then: [Z('U'), Z('U'), Z('U'), Z('U'), Z('U', true), Z('U'), Z('U')] },
  dn: { open: 'dtilt', then: [Z('D'), Z('D'), Z('D'), Z('D')] },
  fwdRush: { open: 'ftilt', then: [SK('wrlunge'), Z('U', true), Z('U'), Z('U'), Z('U'), Z('U')] },
  rush: { open: 'rush', then: [Z('U', true), Z('U'), Z('U'), Z('U'), Z('U')] },
  slideUp: { open: 'slide', then: [{ d: 'N', k: 'jump', c: true }, Z('U'), Z('N'), Z(), Z()] },
  // (The launcher, then after her: a jump in toward her the moment it lands (world/melee.js
  // wrCommitted) and the air string, its spike to finish.)
  upAir: { open: 'utilt', then: [{ d: 'F', k: 'jump', c: true, full: true }, { ...Z('N'), w: 7 }, Z('N'), Z('N')] },
  // (Comet Dive from a jump: the string picked up where she lands, if it hit.)
  comet: { open: 'comet', then: [Z('N', true), Z(), Z(), Z()] },
  // (Crescent Rise caught her jumping in: after her as she falls, if there's time.)
  crescent: { open: 'crescent', then: [Z('U', true), Z('U'), Z('U')] },
  // (Reel Cut from the open, 2026-12-04: flat at her feet, then the learned follow-up.)
  hook: { open: 'hook', then: [Z('D', true), Z('D'), Z('D')] },
};
// The first blow of each opener: how far it reaches (with the step she takes into it) and when it's out.
// (Read off the blows themselves, so it follows their boxes: fitted to the drawn blades, 2026-12-03.)
const openerOf = (key, out, carry = 1) => ({ reach: KIT[key].strikes[0].reach + (KIT[key].step ?? 0) * carry, out });
const OPENERS = {
  jab: openerOf('jab0', 5),
  ftilt: openerOf('ftilt', 8),
  utilt: openerOf('utilt', 6),
  dtilt: openerOf('dtilt', 6),
  slide: openerOf('dash', 9, 0.6),
};

// A small seeded random, so a duel plays the same twice.
function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Its choices in the open (neutral): each with a weight it learns.
const NEUTRAL = ['poke', 'jabIn', 'slideIn', 'rushIn', 'hookIn', 'wave', 'jumpIn', 'plungeIn', 'cometIn', 'grab', 'wait', 'bait', 'guard', 'dashIn', 'stoolIn'];
// The ones that sit back, and how many quiet seconds before she drops them and goes in.
const SITTING = new Set(['wave', 'wait', 'bait', 'guard']);
// How a top player's time in the open is shared out, before what she's learned tilts it: mostly
// trading space at the edge of reach ('wait' is the footsies), stepping in to draw a blow, guarding;
// the committed moves (a jump in, a dive, Comet Dive, onto her head, a dash or slide in) are reads,
// now and then, never the habit. (The player 2026-12-04: "they need to trade space guard dodge not
// just brainless fighting".)
// (wait 3 and bait 1.4 before 2026-12-04, the player: "there isn't a lot of combat between the ai's":
// a third of her choices were standing or stepping in and out.)
const BIAS = { wait: 1.2, bait: 0.8, guard: 1.1, poke: 1, jabIn: 0.7, rushIn: 1, hookIn: 0.5, wave: 0.6, grab: 0.6, dashIn: 0.45, slideIn: 0.3, jumpIn: 0.3, plungeIn: 0.25, cometIn: 0.3, stoolIn: 0.35 };
// (Long enough for the two to trade space a while, as top players do, before she presses in: the
// player 2026-12-04, "they need to trade space guard dodge not just brainless fighting".)
const QUIET = 6;
// (How often she guards a blow she could dodge.)
const GUARD_P = 0.6;
// (Guarding first in her reach: how far past her poke's reach it starts, how often she picks it, and
// how long (frames) she holds it before choosing again.)
const GUARD_ZONE = { reach: 30, p: 0.6, hold: [16, 40] };
// The guarder's read on a grab (2026-12-04, the study's pro guides: a guard loses to a throw, a jump
// beats a throw): some guard-first holds (`p`, by skill) are a bait, she jumps straight out of it
// (world/guard.js lets a jump out at once) when the other walks inside `near` px with nothing
// swinging, so a grab whiffs under her, and she comes down on her.
const GUARD_JUMP = { p: 0.25, near: 62 };
// Which way up she guards ahead of a blow (2026-12-04, the study's pro guides: "crouch block by
// default, stand when they jump"): crouched against someone on the floor (it stops her lows, the
// slide, and every other blow from the floor; only blows from the air go over it), standing the
// moment she leaves the floor. Crouched first with `low` (by skill), standing first the rest.
const GUARD_WAY = { low: [0.5, 0.4] };
// Her walking straight in at full pace, from out past her poke (the slide comes out of it, and
// her dash-ins): read once an approach (`p`, by skill) after `seen` frames of it, inside `near` px:
// mostly a crouched guard held for it (`guard`), else a poke to stuff it on its way in.
const RUN_READ = { p: 0.65, seen: 8, near: 190, pace: 100, guard: 0.75, hold: [20, 36] };
// (Out of a guard into a punish when she's still stuck in her blow at least this long (s).)
const BLOCK_PUNISH = { min: 8 / 60 };
// (How often, when guarding, she holds it back to raise it just as the blow lands, for a perfect
// guard (world/guard.js), times her skill; and her punish out of it when it comes off.)
const PERFECT_P = 0.5;
// Clutch (2026-12-04, the player: "clutch plays"): with her life low (under `hp` of it), she plays
// her sharpest: perfect guards and right-way-up reads come `sharp` times as often (capped), and she
// reacts a few frames faster, as a top player locks in when one more mistake ends the round.
const CLUTCH = { hp: 0.3, sharp: 1.5, react: 3 };
// The knockdown chase: how far off her she waits, how often she hits her where she lies instead, and
// how often she guards her getting up (against a reversal) before going in.
const CHASE = { at: 72, otg: 0.3, guard: 0.45 };
const clutch = (b) => b.me.duelHp < DUEL.hp * CLUTCH.hp;
// (How often she reads a low or a blow from above right and guards it the right way up: a base
// and how much her skill adds.)
const READ_P = [0.6, 0.3];
// (A combo's press that hasn't come out yet: pressed again every `every` s, given up after `give`.)
const REPRESS = { every: 0.2, give: 0.9 };
// (The second four skills, 2026-12-03: how often she meets a jump in with Crescent Rise (once a
// jump), flips out of a blow coming with Petal Flip (once a blow), and breaks a guard she sees with
// Guard Breaker rather than grab it.)
// (Distances to the honest reaches: the hit boxes fitted to the drawn blades, 2026-12-03.)
const ANTI_AIR = { p: 0.6, near: 70, over: [12, 80] };
// Her jump coming down on her head, a footstool (world/duel.js FOOT) on its way (2026-12-04, the
// study's pro guides: a guard loses to it, so pros answer a jump with an anti-air or by not being
// under it): read once a jump with `p` (by skill), seen inside `near` px and `over` px above, she lets
// go of her guard-first hold and rolls out of her guard (straight out, Smash's roll out of shield),
// or with no guard up steps out from under it, unless her Crescent Rise is lined up to meet it.
const STOOL_READ = { p: 0.7, near: 56, over: [20, 130] };
const PETAL_P = 0.18;
// (And as she gets up off the floor with her close by: the wake-up reversal, once a knockdown.)
const WAKE_PETAL = { p: 0.35, near: 64, within: 0.3 };
const BREAK_P = 0.45;
// (Against a guard seen up: how often she goes the other way up from it, low or over.)
const MIXUP_P = 0.15;
// (A guard seen up: how often she grabs it, and the share of BREAK_P she breaks it with; the rest
// of the time she swings on into it as she meant to. 2026-12-04: answered 87% of the time, guarding
// never paid and the coach taught it away (0.2 guards a round); about half now.)
const GUARD_READ = { grab: 0.22, breaker: 0.3 };

// Its learned combos (2026-12-04, the player: "practice spacing, combing, juggling, throwing into
// wall and keeping the combo up ... learning in a way that looks insanely pro", then "make it player
// realistic plays, that a real player can do"): found by tools/combofinder.mjs, played back with a
// player's hands: the opening blow seen to land before she goes on (`CONFIRM` frames, her reaction),
// each press a frame or two off (`SLOP`), and dropped the moment she sees one miss.
const LACT = {
  Z: [[], 'KeyZ'], fZ: [['F'], 'KeyZ'], uZ: [['U'], 'KeyZ'], dZ: [['D'], 'KeyZ'],
  // (Lunge held toward her, not the way she faces: it turns her to its arrow, so after landing past
  // her it still goes at her. A player holds toward.)
  nB: [[], 'KeyA'], sB: [['T'], 'KeyA'], uB: [['U'], 'KeyA'], dB: [['D'], 'KeyA'],
  grab: [[], 'KeyC'], thF: [['F'], 'KeyC'], thB: [['B'], 'KeyC'], thU: [['U'], 'KeyC'], thD: [['D'], 'KeyC'], jump: [['T'], 'Space', 14], hop: [['T'], 'Space', 2], jumpUp: [[], 'Space', 14], jump2: [['T'], 'Space', 10],
  nair: [[], 'KeyZ'], fair: [['F'], 'KeyZ'], bair: [['B'], 'KeyZ'], uair: [['U'], 'KeyZ'], dair: [['D'], 'KeyZ'],
};
const SLOP = 2;
// (Which learned opener each old route's opening blow is.)
const OPENER_OF = { jab: 'Z', fwd: 'fZ', fwdRush: 'fZ', up: 'uZ', upAir: 'uZ', dn: 'dZ', rush: 'sB', crescent: 'uB', hook: 'dB' };

// (`only`: the choices in the open it may pick from, to test one plan against the full brain.)
// (`start`: the weights she starts from; by default what her practice duels taught her,
// world/duel-practice.js, written by tools/duelcoach.mjs.)
export function createBrain(duel, side, { skill = 1, seed = 1, only = null, start = PRACTICED } = {}) {
  const me = side === 0 ? duel.a : duel.b;
  const foe = side === 0 ? duel.b : duel.a;
  me.char.hotkeys = { ...DUEL_HOTKEYS };
  return {
    duel, side, me, foe, skill, rng: rand(seed),
    // (A top player's reaction, about a quarter second: 15 frames at skill 1. Was 10, faster than a
    // person: the player 2026-12-04, "make it player realistic plays".)
    react: Math.round(24 - 9 * skill),
    plan: null, route: null, only,
    weights: Object.fromEntries(NEUTRAL.map((k) => [k, Math.min(HABIT, start?.neutral?.[k] ?? 1)])),
    routeW: Object.fromEntries(Object.keys(ROUTES).map((k) => [k, start?.routes?.[k] ?? 1])),
    last: null, frame: 0, pace: 0,
    log: { picks: {}, routes: {}, dodges: 0, punish: 0, routeDmg: {} },
  };
}

const pick = (rng, weights, keys) => {
  const total = keys.reduce((s, k) => s + weights[k], 0);
  let r = rng() * total;
  for (const k of keys) if ((r -= weights[k]) <= 0) return k;
  return keys.at(-1);
};

// What she can see of the other fighter: a move of hers is seen `react` frames after it starts.
function seen(b) {
  const f = b.foe;
  const late = (b.react - (clutch(b) ? CLUTCH.react : 0)) * TICK;
  const pose = f.pose && f.now - (f.pose.since ?? -9) >= late ? f.pose : null;
  const dodge = f.dodge && f.now - f.dodge.at >= late ? f.dodge : null;
  // (The blows of hers still to come, from a move she's seen: when and how far.)
  const blows = pose ? f.strikes.filter((s) => s.serial == null || s.serial === f.stepSerial).map((s) => ({ due: s.due - f.now, reach: (s.reach ?? s.range ?? 70) + stepOf(s.key), h: s.h ?? 60, shot: s.shot, low: Boolean(s.low), over: Boolean(s.over) || !f.body.onGround })) : [];
  // (How long she's stuck in a move is known only once the move's been seen: 2026-12-04, it was
  // read the frame she pressed it, so a guard dropped to punish a slide before it had even come.)
  const hidden = Boolean(f.pose) && !pose;
  // (`readyIn`: how long till she can act again. `busyFor` runs out once her move's last blow is
  // out, so it is no measure of how long she's stuck: 2026-12-04, the punishes read it and so
  // only ever fired before the blow, on a move not yet seen.)
  return { pose, dodge, blows, x: f.body.x, y: f.body.y, ground: f.body.onGround, vy: f.body.vy, reel: f.reel, busyFor: hidden ? 0 : Math.max(0, (f.recoverAt ?? -9) - f.now), readyIn: hidden ? 0 : Math.max(0, (f.basicReadyAt ?? -9) - f.now) };
}
function stepOf(key) {
  if (!key) return 0;
  const k = key.replace(/^basic/, '');
  const st = WR_SKILLS[key] ?? KIT[k] ?? (/^\d$/.test(k) ? KIT['jab' + k] : null);
  return Math.max(0, st?.step ?? 0);
}

// (How often she breaks a throw: a base and how much her skill adds; and the latest frame after the
// catch she presses it, inside world/grab.js THROW_TECH.tech, 13 frames.)
// (p [0.15, 0.2], was [0.2, 0.35], 2026-12-04: she broke half of all throws, so a grab rarely led
// on to anything; the player wants grabs and juggles.)
const THROW_ESCAPE = { p: [0.15, 0.2], late: 9 };

// Caught in a combo (no combo breaker since 2026-12-04): steer in the air, escape a throw, tech the
// landing to roll up instead of lying there.
function escapeKeys(b, held, pressed) {
  const { me, foe } = b;
  const r = me.reel;
  const away = Math.sign(me.body.x - foe.body.x) || -me.body.facing;
  // (Caught: the throw escape, grab pressed back (world/grab.js THROW_TECH). The pros tech on a
  // guess as much as a read, so a sharp brain often makes it and a dull one mostly doesn't; inside
  // the window either way.)
  if (r.kind === 'held') {
    if (b.techFor !== r.at) {
      b.techFor = r.at;
      b.techPress = b.rng() < THROW_ESCAPE.p[0] + THROW_ESCAPE.p[1] * b.skill ? b.frame + 2 + Math.floor(b.rng() * THROW_ESCAPE.late) : null;
    }
    if (b.techPress != null && b.frame >= b.techPress) {
      pressed.add('KeyC');
      b.techPress = null;
      b.log.throwTechs = (b.log.throwTechs ?? 0) + 1;
    }
    return;
  }
  // (Her stand-in in the other's world: how high she is and whether she's falling.)
  const m = foe.foeMob;
  // (Her ways out, mixed so they can't be read (world/duel.js RECOVER): once per knock she picks a
  // drift (mostly away, sometimes in toward the attacker) and a wake-up (a roll back, a roll
  // through and past, or up where she lies).)
  if (b.recoverFor !== r) {
    b.recoverFor = r;
    const u = b.rng();
    b.driftWay = u < 0.55 ? away : u < 0.8 ? -away : 0;
    const v = b.rng();
    b.rollWay = v < 0.35 ? away : v < 0.65 ? -away : 0;
  }
  const way = r.kind === 'air' && !m?.flat ? b.driftWay : r.kind === 'down' ? b.rollWay : 0;
  if (way) held.add(way > 0 ? 'ArrowRight' : 'ArrowLeft');
  if (r.kind === 'air' && m && m.airV < 0 && m.air < 22 && !b.techTried) {
    b.techTried = true;
    if (b.rng() < 0.55 + 0.35 * b.skill) {
      pressed.add('ShiftLeft');
      b.log.techs = (b.log.techs ?? 0) + 1;
    }
  }
  if (r.kind !== 'air') b.techTried = false;
}

// Whether she can act now (not reeling, not tied up in her own move).
const free = (w) => !w.reel && !w.grab && !(w.dodge && w.now - w.dodge.at < DODGE.dur) && (!w.pose || w.now >= (w.basicReadyAt ?? -9));

// One tick's keys.
export function think(b, dt) {
  b.special = null;
  const out = thinkMoves(b, dt);
  // (A special pressed this tick: the arrow that picks it held, the others let go.)
  const want = b.special && SPECIAL_ARROW[b.special];
  if (want) {
    const { held } = out;
    // (Lunge goes the way its arrow says, turning her first: held toward her, as a player would, so
    // one that landed past her on the way down still lunges at her, not off the way she faced.)
    const toward = Math.sign(b.foe.body.x - b.me.body.x) || b.me.body.facing;
    const face = toward > 0 ? 'ArrowRight' : 'ArrowLeft';
    if (want !== 'U') held.delete('ArrowUp');
    if (want !== 'D') held.delete('ArrowDown');
    if (want === 'N' || want === 'F') for (const k of ['ArrowLeft', 'ArrowRight']) held.delete(k);
    if (want === 'F') held.add(face);
    if (want === 'U') held.add('ArrowUp');
    if (want === 'D') held.add('ArrowDown');
  }
  return out;
}
function thinkMoves(b, dt) {
  const { me, foe } = b;
  b.frame += 1;
  const held = new Set();
  const pressed = new Set();
  const out = { held, pressed, locked: false };
  if (b.duel.phase !== 'fight') {
    b.plan = null;
    b.route = null;
    b.lroute = null;
    return out;
  }
  learn(b);
  // (How long since either took a blow: after a few quiet seconds she stops sitting back and goes in,
  // as a top player does rather than let an even round run down trading shots from afar.)
  const hpNow = me.duelHp + foe.duelHp * 1e-4;
  if (b.hpSeen !== hpNow) {
    b.hpSeen = hpNow;
    b.quietAt = me.now;
  }
  const engage = me.now - (b.quietAt ?? me.now) > QUIET;
  if (me.reel) {
    b.plan = null;
    b.route = null;
    escapeKeys(b, held, pressed);
    // (Laid flat: picked once, whether she gets up flipping out (no roll, then) or as she would.)
    if (me.reel.kind === 'down') {
      if (b.wake?.down !== me.reel.at) b.wake = { down: me.reel.at, go: b.rng() < WAKE_PETAL.p * b.skill };
      if (b.wake.go) for (const k of ['ArrowLeft', 'ArrowRight']) held.delete(k);
    }
    return out;
  }
  b.techTried = false;
  const dx = foe.body.x - me.body.x;
  const toward = Math.sign(dx) || me.body.facing;
  const arrow = (d) => (d > 0 ? 'ArrowRight' : 'ArrowLeft');
  const dirKeys = (d) => {
    if (d === 'F') held.add(arrow(me.body.facing));
    else if (d === 'T') held.add(arrow(toward));
    else if (d === 'A') held.add(arrow(-toward));
    else if (d === 'U') held.add('ArrowUp');
    else if (d === 'D') held.add('ArrowDown');
    else if (d === 'J') held.add('Space');
    else if (d === 'G') held.add('KeyX');
  };
  const press = (k) => {
    if (SPECIAL_ARROW[k]) b.special = k;
    pressed.add(k === 'Z' ? 'KeyZ' : k === 'jump' ? 'Space' : k === 'dodge' ? 'ShiftLeft' : k === 'grab' ? 'KeyC' : SPECIAL_ARROW[k] ? 'KeyA' : k);
  };
  const v = seen(b);

  // 1. A learned combo running (LEARNED): its presses with a player's timing.
  if (b.lroute) {
    if (runLearned(b, held, pressed)) {
      me.brainMode = 'combo:' + b.lroute?.opener;
      return out;
    }
  }
  // Holding her: straight into a throw (2026-12-04, the player: "faster grabs, rn it holds the
  // grabs": only the neutral grab ever threw; every other catch sat out the whole hold and the throw
  // went off forward on its own). A combo learned off a catch if there is one (a throw and what
  // follows it, tools/combofinder.mjs), else a throw picked for where it leaves her. Pressed at
  // once, the game holds it to the end of her throw escape window (world/grab.js THROW_TECH).
  if (me.grab?.phase === 'hold' && !me.grab.queued) {
    b.route = null;
    b.plan = null;
    // (Not always the learned one: a throw picked by place 40% of the time, so every throw shows up and
    // she can't be read by it, 2026-12-04.)
    if (!b.lroute && b.rng() < 0.6 && startLearned(b, 'grab')) {
      Object.assign(b.lroute, { confirmed: true, hitSeen: b.frame });
      if (runLearned(b, held, pressed)) return out;
    }
    if (!b.lroute) {
      const k = pickThrow(b);
      held.add(k === 'U' ? 'ArrowUp' : k === 'D' ? 'ArrowDown' : arrow(k === 'B' ? -me.body.facing : me.body.facing));
      pressed.add('KeyC');
      b.log.picks['throw' + k] = (b.log.picks['throw' + k] ?? 0) + 1;
      return out;
    }
  }
  // A combo of hers running: the next press once the move before it has begun (the game keeps a
  // press a moment, so it comes out on time), the ones that need it only once the blow is seen.
  me.brainMode = b.route ? 'combo:' + b.route.name : b.plan?.length ? 'plan:' + (b.last?.choice ?? '') : 'neutral';
  if (b.route) {
    const r = b.route;
    const step = r.steps[r.i];
    // (`pre`: the move before the one pressed; `cur`: the one pressed, once it's begun.)
    if (r.cur == null && me.stepSerial !== r.pre) r.cur = me.stepSerial;
    const waited = me.now - r.at;
    // (Every press of a combo waits to see the blow before it land, as a top player's hit confirm:
    // a combo that missed stops there instead of running on into a punish. The string's next blow
    // can't come before its link frame anyway, and the game keeps the press till then.)
    // (Seen to land: from the frame it did, counted in frames as she sees them, hitlag too.)
    if (r.cur != null && r.seenAt == null && me.confirmStep === r.cur) r.seenAt = b.frame;
    const landed = r.seenAt != null && b.frame - r.seenAt >= Math.round(b.react * 0.6);
    const missed = r.cur != null && r.seenAt == null && ((me.stepSerial === r.cur && me.recoverAt != null && me.now > me.recoverAt + 0.05) || missedOver(b));
    // (After a jump, the air blow goes straight away, or after `w` frames, rising after the one
    // she launched.) (A full jump: Space held on a while after the press, or it's a short hop.)
    const blind = r.afterJump && waited >= (step?.w ?? 3) * TICK;
    // (Drifting in toward her through a full jump: the launcher left her a step away.)
    if (me.now < (r.holdJumpUntil ?? -9)) {
      held.add('Space');
      if (r.drift) dirKeys('F');
    }
    // (A press made while she's still tied up in a long move (Rush, a sweep) is only kept by the game
    // for a moment (world/world.js attackBuffer, 0.3 s) and can run out before the move lets her
    // go: pressed again, as a player times it or presses again, until it comes out. Before, a third
    // of its combos stopped there after one hit, 2026-12-03.)
    const last = r.steps[r.i - 1];
    if (r.cur == null && !r.afterJump && last && last.k !== 'jump' && waited < REPRESS.give && waited - (r.repressAt ?? 0) >= REPRESS.every && me.stepSerial === r.pre) {
      r.repressAt = waited;
      dirKeys(last.d);
      press(last.k);
      return out;
    }
    if (!step || missed || waited > 1.2 || (r.cur == null && !r.afterJump && waited > (r.i > 0 ? REPRESS.give : 0.3))) b.route = null;
    else if ((landed || blind) && turnFirst(me, foe, held, step.k === 'Z' ? 'KeyZ' : step.k === 'grab' ? 'KeyC' : SPECIAL_ARROW[step.k] ? 'KeyA' : '')) return out;
    else if (landed || blind) {
      dirKeys(step.d);
      press(step.k);
      r.i += 1;
      r.at = me.now;
      r.pre = me.stepSerial;
      r.cur = null;
      r.seenAt = null;
      r.repressAt = 0;
      r.afterJump = step.k === 'jump';
      if (step.full) {
        r.holdJumpUntil = me.now + 0.24;
        r.drift = step.d === 'F';
        held.add('Space');
      }
      return out;
    } else {
      // (Up the air string: the arrow stays held between presses.)
      if (step.d === 'U' || step.d === 'D') dirKeys(step.d);
      return out;
    }
  }
  // 2. A plan of a few ticks (a step in, a jump, a turn) playing out.
  // (Guarding ahead of her (the 'guard' choice) and her string's over with her still open: down
  // with it, to punish.)
  if (b.plan?.[0]?.guardUp && me.guard?.hits && !v.blows.some((s) => s.due > -0.02) && v.readyIn > 0.08) b.plan = null;
  // (A punish out of her guard waiting on it to come down (world/guard.js eats a swing pressed while
  // it's locked by the blow or coming down): nothing held, so it drops, then the swing the first
  // frame she can.)
  if (b.queued) {
    const q = b.queued;
    if (b.frame > q.until || me.reel || me.grab) b.queued = null;
    else if (!me.guard && me.now >= (me.guardDropUntil ?? -9) && free(me) && !(me.attackTimer > 0)) {
      b.queued = null;
      if (q.fwd) held.add(arrow(toward));
      startRoute(b, q.route);
      press('Z');
      return out;
    } else return out;
  }
  if (b.plan?.length) {
    const p = b.plan[0];
    // (A jump in: the air blow picked and pressed the moment it will reach her, as a pro spaces it,
    // not at a set count of frames after the jump. 2026-12-04, the player: "they seem so bad": her
    // forward air jumping in hit 15% of the time. Never in reach before she lands: no swing.)
    if (p.airBlow) {
      if (me.body.onGround && p.aloft) {
        b.plan.shift();
        return out;
      }
      p.aloft ||= !me.body.onGround;
      const k = p.aloft && free(me) ? airPick(b) : null;
      if (k) {
        if (k === 'fair') held.add(arrow(me.body.facing));
        else if (k === 'bair') held.add(arrow(-me.body.facing));
        else if (k === 'uair') held.add('ArrowUp');
        else if (k === 'dair') held.add('ArrowDown');
        press('Z');
        b.plan.shift();
        b.log.picks['air:' + k] = (b.log.picks['air:' + k] ?? 0) + 1;
        return out;
      }
      for (const d of p.hold ?? []) dirKeys(d);
      if (--p.n <= 0) b.plan.shift();
      if (!threat(b, v)) return out;
      b.plan = null;
    }
  }
  if (b.plan?.length) {
    const p = b.plan[0];
    for (const d of p.hold ?? []) dirKeys(d);
    if (!p.started) {
      for (const k of p.press ?? []) press(k);
      p.started = true;
      if (p.route) startRoute(b, p.route);
    }
    if (--p.n <= 0) b.plan.shift();
    if (!p.cancelOnThreat || !threat(b, v)) return out;
    b.plan = null;
  }
  // (Her jumping in at her, seen falling into reach: Crescent Rise to meet it, once a jump, its
  // box standing tall over her.)
  const used = (id) => (SPECIAL_ARROW[id] ? Boolean(me.spent || (!me.body.onGround && me.airSpecials?.has(id))) : ((me.skillsUsed?.get(id) ?? -9) >= (me.comboSince ?? -9) && comboLive(me)) || skillChained(me));
  const over = me.body.y - v.y;
  if (!v.ground && v.vy > 0 && Math.abs(dx) < STOOL_READ.near && over > STOOL_READ.over[0] && over < STOOL_READ.over[1] && me.body.onGround) {
    if (!b.stoolPick || b.stoolPick.at !== foe.leftFloorAt) b.stoolPick = { at: foe.leftFloorAt, go: b.rng() < STOOL_READ.p * b.skill };
    if (!b.airPick || b.airPick.at !== foe.leftFloorAt) b.airPick = { at: foe.leftFloorAt, go: b.rng() < ANTI_AIR.p * b.skill };
    const aaReady = free(me) && !me.guard && me.body.facing === toward && !used('wrskylark') && b.airPick?.at === foe.leftFloorAt && b.airPick.go;
    if (b.stoolPick.go && !aaReady) {
      b.guardHold = null;
      const away = arrow(-toward);
      if (me.guard && me.now >= (me.dodgeReadyAt ?? 0)) {
        b.stoolPick.go = false;
        held.add(away);
        press('dodge');
        b.log.dodges += 1;
        b.log.picks.stoolRoll = (b.log.picks.stoolRoll ?? 0) + 1;
        return out;
      }
      if (free(me) && !me.guard) {
        held.add(away);
        if (!b.stoolPick.counted) b.log.picks.stoolStep = (b.log.picks.stoolStep ?? 0) + 1;
        b.stoolPick.counted = true;
        return out;
      }
    }
  }
  if (!v.ground && v.vy > 0 && Math.abs(dx) < ANTI_AIR.near && over > ANTI_AIR.over[0] && over < ANTI_AIR.over[1] && me.body.onGround && free(me) && !me.guard && me.body.facing === toward && !used('wrskylark')) {
    if (!b.airPick || b.airPick.at !== foe.leftFloorAt) b.airPick = { at: foe.leftFloorAt, go: b.rng() < ANTI_AIR.p * b.skill };
    if (b.airPick.go) {
      b.airPick.go = false;
      press('wrskylark');
      startRoute(b, 'crescent');
      b.log.picks.antiAir = (b.log.picks.antiAir ?? 0) + 1;
      return out;
    }
  }
  // (Up off the floor with her close: Skylark's untouchable start, the wake-up reversal, read
  // against whatever she's pressing on her getting up (a grab or a guard beats it).)
  if (b.wake?.go && me.now - (me.rose ?? -9) < WAKE_PETAL.within && Math.abs(dx) < WAKE_PETAL.near && me.body.onGround && free(me) && me.body.facing === toward && !used('wrskylark')) {
    b.wake.go = false;
    press('wrskylark');
    b.log.picks.wakePetal = (b.log.picks.wakePetal ?? 0) + 1;
    return out;
  }
  // 3. A blow of hers coming that would reach: dodge it so it lands in the dodge's first frames
  // (a just dodge), back out of reach, or (if she's tied up) take it.
  const th = threat(b, v);
  // (Her guard (world/guard.js, X held): for each move of hers seen coming, guard or dodge, picked
  // once per move: guard it when the dodge isn't ready, else about as often as not. Up, it stays up
  // through the rest of her string and comes down when she's done.)
  const canGuard = me.guard || (me.body.onGround && !me.grab && !(me.attackTimer > 0) && !(me.lockTimer > 0) && !(me.dodge && me.now - me.dodge.at < DODGE.dur));
  const sharp = clutch(b) ? CLUTCH.sharp : 1;
  if (th && b.defPick?.serial !== foe.stepSerial) b.defPick = { serial: foe.stepSerial, guard: b.rng() < GUARD_P, petal: b.rng() < PETAL_P, perfect: b.rng() < Math.min(0.9, PERFECT_P * b.skill * sharp), read: b.rng() < Math.min(0.97, (READ_P[0] + READ_P[1] * b.skill) * sharp) };
  // (Which way up: crouched against a low, standing against one from above, as she was against the
  // rest; read right most of the time, guessed wrong the rest.)
  const lowGuard = th && (th.low || th.over) ? th.low === (b.defPick?.read !== false) : me.guard ? Boolean(me.guard.low) && v.ground : v.ground && b.rng() < GUARD_WAY.low[0] + GUARD_WAY.low[1] * b.skill;
  // (Or go straight through it with Skylark's untouchable start, the reversal (2026-12-04, the
  // counter stance's place): timed so the blow lands inside its untouchable frames, out of her guard.)
  const win = [1 / 60, 5 / 60];
  if (th && !th.shot && b.defPick?.petal && th.due >= win[0] && th.due <= win[1] && Math.abs(dx) < 90 && me.body.onGround && (free(me) || me.guard) && !used('wrskylark')) {
    b.defPick.petal = false;
    press('wrskylark');
    b.log.picks.petal = (b.log.picks.petal ?? 0) + 1;
    return out;
  }
  // (Perfect-guarded: straight out of it into a jab while the punish window's open.)
  if (me.guard && me.now < (me.guardPerfectUntil ?? -9) && Math.abs(dx) < 70) {
    held.add('KeyX');
    press('Z');
    b.log.picks.perfectPunish = (b.log.picks.perfectPunish ?? 0) + 1;
    return out;
  }
  // (Going for the perfect guard: nothing up until the blow's a few frames off.)
  if (canGuard && th && !th.shot && !me.guard && b.defPick?.guard && b.defPick.perfect && th.due > GUARD.perfect - 2 * TICK && th.due <= 0.3) {
    me.brainMode = 'guard';
    return out;
  }
  // (Blows of hers still to come: the ones already swung don't hold her guard up.)
  const blowsLeft = v.blows.some((s) => s.due > -0.02);
  const pressure = blowsLeft && Math.abs(dx) < 140 && v.ground;
  if (canGuard && ((th && th.due <= 0.3 && (b.defPick?.guard || me.now < (me.dodgeReadyAt ?? 0))) || (me.guard && pressure))) {
    held.add('KeyX');
    if (lowGuard) held.add('ArrowDown');
    me.brainMode = 'guard';
    return out;
  }
  // (Her string over and her still stuck in it: out of the guard and punish it, as every blow of
  // hers is well minus on a guard (tools/advantage.mjs: -7 to -23 frames). 2026-12-04: only a grab
  // from up close before, so a guard never paid and the coach taught it away. In grab reach a grab;
  // in a jab's, the jab string; out to a poke's, the forward thrust.)
  // (A blow pressed while her guard comes down (world/guard.js GUARD.drop) is lost: let go first,
  // the swing once it's down; a grab comes straight out of it. 2026-12-04: pressed at once before,
  // so out of a plain guard no punish ever came out.)
  const stuck = v.readyIn;
  if (me.guard?.hits && !blowsLeft && stuck > BLOCK_PUNISH.min && Math.abs(dx) < OPENERS.ftilt.reach + 6) {
    const d = Math.abs(dx);
    const swing = stuck > GUARD.drop + BLOCK_PUNISH.min;
    if (d < 46 && (b.rng() < 0.4 || !swing)) {
      if (me.body.facing !== toward) held.add(arrow(toward));
      press('grab');
    } else if (!swing) {
      held.add('KeyX');
      me.brainMode = 'guard';
      return out;
    } else if (d < OPENERS.jab.reach + 4) b.queued = { route: b.rng() < 0.5 ? 'jab' : 'up', until: b.frame + 30 };
    else b.queued = { route: 'fwd', fwd: true, until: b.frame + 30 };
    b.log.punish += 1;
    b.log.picks.blockPunish = (b.log.picks.blockPunish ?? 0) + 1;
    return out;
  }
  if (th) {
    const canDodge = me.now >= (me.dodgeReadyAt ?? 0) && !(me.wrStep && me.now < (me.recoverAt ?? -9));
    me.brainMode = 'threat';
    if (canDodge && th.due <= DODGE.perfect - 0.02) {
      // (Through her when she's close and stuck in a long move: the punish is behind her.)
      const through = Math.abs(dx) < 70 && v.readyIn > 0.2 && b.rng() < 0.5;
      held.add(arrow(through ? toward : -toward));
      press('dodge');
      b.log.dodges += 1;
      b.afterDodge = { at: me.now };
      return out;
    }
    if (th.due > DODGE.perfect && free(me)) {
      // (Out of reach on foot, if there's time and room.)
      held.add(arrow(-toward));
      return out;
    }
    return out;
  }
  if (!free(me)) return out;
  const dist = Math.abs(dx);
  // The knockdown chase (2026-12-04, the player: "they seem so bad, and not close to pro players"):
  // she's down, so a pro doesn't run in swinging into her get-up; she stands off a step (CHASE.at)
  // where every way up is covered: getting up in place (guarded a moment against a reversal, then
  // on her), rolling away or through (followed as she rolls, the punish as it ends: below). Now and
  // then (CHASE.otg) a hit on her where she lies instead, as before.
  if (v.reel?.kind === 'down') {
    if (b.chase?.for !== v.reel.at) b.chase = { for: v.reel.at, otg: b.rng() < CHASE.otg, guard: b.rng() < CHASE.guard };
    if (!b.chase.otg) {
      me.brainMode = 'chase';
      if (dist > CHASE.at + 14) held.add(arrow(toward));
      else if (dist < CHASE.at - 22) held.add(arrow(-toward));
      else if (b.chase.guard && foe.now - (v.reel.at ?? 0) > 0.35) held.add('KeyX');
      // (Not guarding: swaying a step in and out where she stands, as players do waiting on a get-up,
      // never planted stock-still.)
      else if (Math.floor((foe.now - (v.reel.at ?? 0)) * 4) % 2 === 0) {
        if (dist > CHASE.at - 14) held.add(arrow(toward));
      } else if (dist < CHASE.at + 8) held.add(arrow(-toward));
      b.log.picks.chase = (b.log.picks.chase ?? 0) + (b.chase.counted ? 0 : 1);
      b.chase.counted = true;
      return out;
    }
  }
  // (Rolling out of it: after her, to be there as the roll ends.)
  if (foe.dodge && foe.now - foe.dodge.at < DODGE.dur && foe.now - (foe.rose ?? -9) < 1 && dist > 46) {
    held.add(arrow(toward));
    return out;
  }
  // 4. She's open: tied up in a move she can't cut (her blow's out and missed), lying down, or at the
  // end of a dodge. The fastest blow that reaches, straight into a combo.
  const open = v.reel ? (v.reel.kind === 'down' ? 0.3 : 0) : v.readyIn;
  const dodgeEnd = foe.dodge && foe.invuln <= 0 && foe.now - foe.dodge.at < DODGE.dur + 0.05;
  if ((open > 0.12 || dodgeEnd) && dist < 160) {
    const r = bestRoute(b, dist, open, v);
    if (r) {
      faceAnd(b, held, toward, r, v);
      b.log.punish += 1;
      return out;
    }
  }
  // (Her long miss seen from afar: Rush across the gap into it, the whiff punish from range.)
  if (open > 0.3 && !v.reel && dist >= 120 && dist < 260 && me.body.facing === toward && !used('wrlunge')) {
    press('wrlunge');
    startRoute(b, 'rush');
    b.log.punish += 1;
    b.log.picks.rushPunish = (b.log.picks.rushPunish ?? 0) + 1;
    return out;
  }
  // (Her walking into the edge of her own reach: the forward thrust to meet her as she comes, the
  // footsies' check. Or a step back out of it.)
  const coming = foe.body.onGround && foe.body.vx * toward < -30 && !foe.pose;
  // (Not out of a guard she's holding for it: that was her read already, guard or this.)
  const holding = b.guardHold && b.frame < b.guardHold.until && me.guard;
  if (coming && !holding && dist < OPENERS.ftilt.reach + 18 && dist > 50 && b.checkFor !== foe.stepSerial + ':' + Math.round(foe.now * 2)) {
    b.checkFor = foe.stepSerial + ':' + Math.round(foe.now * 2);
    const u = b.rng();
    if (u < 0.4) {
      faceAnd(b, held, toward, 'fwd', v);
      b.log.picks.check = (b.log.picks.check ?? 0) + 1;
      return out;
    }
    if (u < 0.75) {
      b.pace = 10 + Math.floor(b.rng() * 12);
      b.backOff = me.now + 0.25;
    }
  }
  if (v.reel) {
    // (Lying down or reeling: close in, but not into a blow.)
    if (dist > 70) held.add(arrow(toward));
    // (Sent up high and coming down near her: never stood stock still under it (1.5 s, found
    // 2026-12-04 under a high launch): as a player waits on a juggle she steps in under where
    // she'll land (out from right under her), braces a beat, and faces her as she comes down, so the
    // anti-air is there to press.)
    else if (v.reel.kind !== 'down' && !foe.body.onGround) {
      const beat = Math.floor(me.now * 5) % 3;
      if (dist < 22 && beat !== 2) held.add(arrow(-toward));
      else if (me.body.facing !== toward) held.add(arrow(toward));
      else if (beat === 0 && dist > 34) held.add(arrow(toward));
      // (Lined up: braced behind her guard a beat, not stepping back, which turned her away and
      // back again every beat.)
      else if (beat === 1) held.add('KeyX');
    }
    return out;
  }
  // (Her guard seen up and close: walk in and grab through it, half the time; a top player grabs a
  // turtle. world/guard.js.)
  if (foe.guard && foe.now - foe.guard.at >= b.react * TICK && dist < 90 && b.grabTry !== foe.guard.at) {
    b.grabTry = foe.guard.at;
    const r = b.rng();
    if (r < GUARD_READ.grab) {
      b.plan = [...(dist > 40 ? [{ hold: ['T'], n: Math.ceil((dist - 36) / 2.4), cancelOnThreat: true }] : []), { hold: ['T'], press: ['grab'], n: 1 }];
      b.log.picks.guardGrab = (b.log.picks.guardGrab ?? 0) + 1;
      return out;
    }
    // (Or the other way up from her guard: a low cut under a standing one, a jump-in over a
    // crouched one. world/guard.js wrongWay.)
    if (r < GUARD_READ.grab + MIXUP_P) {
      if (!foe.guard.low) b.plan = [...(dist > 44 ? [{ hold: ['T'], n: Math.ceil((dist - 40) / 2.4), cancelOnThreat: true }] : []), ...(me.body.facing !== toward ? [{ hold: ['T'], n: 1 }] : []), { hold: ['D'], press: ['Z'], n: 1 }];
      else b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: 1 }, { hold: ['J', ...(dist > 50 ? ['T'] : [])], n: 31 }, { press: ['Z'], n: 1 }];
      b.log.picks.mixup = (b.log.picks.mixup ?? 0) + 1;
      return out;
    }
    // (Or Guard Breaker: slow, but her bubble shatters if she keeps it up. world/guard.js.)
    if (r < GUARD_READ.grab + MIXUP_P + BREAK_P * GUARD_READ.breaker && false) {
      b.plan = [...(dist > 56 ? [{ hold: ['T'], n: Math.ceil((dist - 52) / 2.4), cancelOnThreat: true }] : []), ...(me.body.facing !== toward ? [{ hold: ['T'], n: 1 }] : []), { press: ['wrbreaker'], n: 1, route: 'G' }];
      b.log.picks.guardBreak = (b.log.picks.guardBreak ?? 0) + 1;
      return out;
    }
  }
  // In her reach with her free to swing: her blows there come out faster than anyone can see them
  // coming (a jab is out in 5 frames, a reaction is 15), so a top player guards first, ahead of the
  // blow, a beat at a time (high, or low against her low cuts on a read), or rolls away or through her
  // on a guess; grabs and the other way up beat it. (The player 2026-12-04: "they need to trade space
  // guard dodge".)
  // (GUARD_ZONE, 2026-12-04: guarding first was a 40% pick inside her poke's reach and the duel lab
  // still saw her hit standing or walking about 440 times in 40 duels, 0.2 guards a round: now the
  // zone takes in a dash and a step, and guard is the usual pick in it.)
  // (Her walk in, read: RUN_READ.)
  const walkIn = v.ground && !v.pose && !v.reel && Math.sign(foe.body.vx) === -toward && Math.abs(foe.body.vx) >= RUN_READ.pace;
  b.runFor = walkIn ? (b.runFor ?? 0) + 1 : 0;
  if (walkIn && b.runFor === RUN_READ.seen && dist < RUN_READ.near && me.body.onGround && b.rng() < RUN_READ.p * b.skill) {
    if (b.rng() < RUN_READ.guard) {
      b.guardHold = { until: b.frame + RUN_READ.hold[0] + Math.floor(b.rng() * (RUN_READ.hold[1] - RUN_READ.hold[0])), low: true, jump: false };
      b.defNext = b.frame + RUN_READ.hold[1];
      b.log.picks.runGuard = (b.log.picks.runGuard ?? 0) + 1;
    } else if (free(me) && dist < OPENERS.ftilt.reach + 40) {
      held.add(arrow(toward));
      startRoute(b, b.rng() < 0.5 ? 'fwd' : 'fwdRush');
      press('Z');
      b.log.picks.runStuff = (b.log.picks.runStuff ?? 0) + 1;
      return out;
    }
  }
  const close = dist < OPENERS.ftilt.reach + GUARD_ZONE.reach && v.ground && !v.reel && !v.pose;
  if (close && b.frame >= (b.defNext ?? 0)) {
    b.defNext = b.frame + 16 + Math.floor(b.rng() * 26);
    const u = b.rng();
    if (u < GUARD_ZONE.p) b.guardHold = { until: b.frame + GUARD_ZONE.hold[0] + Math.floor(b.rng() * (GUARD_ZONE.hold[1] - GUARD_ZONE.hold[0])), low: b.rng() < GUARD_WAY.low[0] + GUARD_WAY.low[1] * b.skill, jump: b.rng() < GUARD_JUMP.p * b.skill };
    else if (u < GUARD_ZONE.p + 0.12 && me.now >= (me.dodgeReadyAt ?? 0) && me.body.onGround) {
      held.add(arrow(b.rng() < 0.6 ? -toward : toward));
      press('dodge');
      b.log.dodges += 1;
      b.log.picks.readDodge = (b.log.picks.readDodge ?? 0) + 1;
      return out;
    }
  }
  if (b.guardHold && b.frame < b.guardHold.until && canGuard && dist < OPENERS.ftilt.reach + GUARD_ZONE.reach + 26) {
    if (b.guardHold.jump && me.guard && dist < GUARD_JUMP.near && v.ground && !v.pose && !v.blows.length) {
      b.guardHold = null;
      if (b.rng() < 0.5) held.add(arrow(toward));
      press('Space');
      b.log.picks.guardJump = (b.log.picks.guardJump ?? 0) + 1;
      return out;
    }
    held.add('KeyX');
    // (Up the moment she leaves the floor.)
    if (b.guardHold.low && v.ground) held.add('ArrowDown');
    me.brainMode = 'guard';
    return out;
  }
  // 5. In the open: pick something, weighted by what's worked.
  if (b.pace > 0) {
    b.pace -= 1;
    spacing(b, held, dist, toward, arrow, engage);
    return out;
  }
  const ok = NEUTRAL.filter((k) => (!b.only || b.only.includes(k)) && usable(b, k, dist, v) && !(engage && SITTING.has(k)));
  if (!ok.length && engage) {
    held.add(arrow(toward));
    return out;
  }
  const choice = ok.length ? pick(b.rng, Object.fromEntries(ok.map((k) => [k, b.weights[k] * (BIAS[k] ?? 1)])), ok) : 'wait';
  b.log.picks[choice] = (b.log.picks[choice] ?? 0) + 1;
  b.last = { choice, at: me.now, hp: me.duelHp, foeHp: foe.duelHp };
  neutral(b, choice, dist, toward, held, v);
  return out;
}

// The blow coming at her soonest that would reach her, if any.
function threat(b, v) {
  const { me } = b;
  const dist = Math.abs(v.x - me.body.x);
  const dy = Math.abs(v.y - me.body.y);
  let best = null;
  for (const s of v.blows) {
    if (s.due < -0.02) continue;
    if (dist > s.reach + 14 || dy > s.h + 10) continue;
    if (!best || s.due < best.due) best = s;
  }
  // (A projectile in flight: world/combat.js keeps them on the world's `shots`.)
  // (Sword Wave's crescent in flight, world/melee.js fire: where it is, when it gets to her.)
  for (const f of b.foe.fx) {
    if (f.kind !== 'projectile' || f.t < 0 || f.t >= f.dur) continue;
    const k = f.t / f.dur;
    const x = f.x + (f.tx - f.x) * k;
    const vx = (f.tx - f.x) / f.dur;
    const ahead = (me.body.x - x) * Math.sign(vx || 1);
    if (ahead < -10 || ahead > 140) continue;
    const due = Math.max(0, ahead) / Math.max(1, Math.abs(vx));
    if (!best || due < best.due) best = { due, shot: true };
  }
  return best;
}

function usable(b, k, dist, v) {
  const { me } = b;
  const used = (id) => (SPECIAL_ARROW[id] ? Boolean(me.spent || (!me.body.onGround && me.airSpecials?.has(id))) : ((me.skillsUsed?.get(id) ?? -9) >= (me.comboSince ?? -9) && comboLive(me)) || skillChained(me));
  // (The poke from where she stands, at the tip of its reach: never walked in from afar into it.)
  if (k === 'poke') return dist < OPENERS.ftilt.reach + 10 && dist > 40;
  if (k === 'jabIn') return dist < 120;
  if (k === 'slideIn') return dist > 90 && dist < 230;
  // (Rush from the open only into her being busy: blind from afar it's a gamble a top player
  // doesn't take.)
  if (k === 'rushIn') return dist > 120 && dist < 300 && !used('wrlunge') && v.readyIn > 0.2;
  if (k === 'wave') return dist > 180 && !used('wrsteel');
  // (Reel Cut's long low reach, from just past a jab, her on the floor.)
  if (k === 'hookIn') return dist > 60 && dist < 120 && v.ground && !used('wrhook');
  if (k === 'cometIn') return false;
  if (k === 'jumpIn' || k === 'plungeIn') return dist > 60 && dist < (canDoubleJump(me) ? 300 : 220);
  if (k === 'grab') return dist < 56 && v.ground;
  if (k === 'guard') return dist < 150 && v.ground;
  if (k === 'dashIn') return dist > 120 && dist < 280 && v.ground;
  // (Onto her head (the footstool), from about a jump's distance, her on the floor.)
  if (k === 'stoolIn') return dist > 20 && dist < 170 && v.ground && LEARNED.mid?.stool;
  return true;
}

// Facing her, then the opener of a combo.
function faceAnd(b, held, toward, routeName, v) {
  const { me } = b;
  const r = ROUTES[routeName];
  const steps = [];
  const turn = me.body.facing !== toward;
  if (turn && r.open !== 'ftilt') steps.push({ hold: [toward > 0 ? 'R' : 'L'], n: 1 });
  const hold = r.open === 'ftilt' ? ['T'] : r.open === 'utilt' ? ['U'] : r.open === 'dtilt' ? ['D'] : [];
  steps.push({ hold, press: ['Z'], n: 1, route: routeName });
  b.plan = steps.map((s) => ({ ...s, hold: (s.hold ?? []).map((d) => (d === 'R' ? 'T' : d === 'L' ? 'T' : d)) }));
}

function startRoute(b, name) {
  const { me, foe } = b;
  if (name.startsWith('J:')) {
    startLearned(b, name.slice(2), { jump: true });
    return;
  }
  if (OPENER_OF[name] && startLearned(b, OPENER_OF[name])) return;
  if (!ROUTES[name]) return;
  b.route = { name, steps: ROUTES[name].then, i: 0, pre: me.stepSerial, cur: null, at: me.now, foeHp: foe.duelHp };
  b.log.routes[name] = (b.log.routes[name] ?? 0) + 1;
  b.routeOpen = { name, foeHp: foe.duelHp, at: me.now };
}

// The best combo for a gap this long at this distance (its opener must be out in time).
function bestRoute(b, dist, open, v) {
  const ok = Object.keys(ROUTES).filter((k) => {
    const o = OPENERS[ROUTES[k].open];
    if (!o || o.reach < dist) return false;
    if (ROUTES[k].open === 'slide' || ROUTES[k].open === 'rush') return false;
    if (v.reel?.kind === 'down' && ROUTES[k].open !== 'dtilt' && ROUTES[k].open !== 'jab') return false;
    return o.out * TICK <= Math.max(0.1, open) + 0.05;
  });
  if (!ok.length) return null;
  return pick(b.rng, b.routeW, ok);
}

// The footsies: just outside the tip of her forward thrust (her longest blow), edging in and out of
// it in an uneven rhythm so she can't time it, backing off as she walks in; after a quiet while,
// closer (pressing in), never walked straight into her.
function spacing(b, held, dist, toward, arrow, engage = false) {
  const reach = OPENERS.ftilt.reach;
  if (b.footAt == null || b.frame >= b.footAt) {
    b.footWant = reach + (engage ? -6 : 6) + b.rng() * 34;
    b.footAt = b.frame + 18 + Math.floor(b.rng() * 30);
  }
  if (b.me.now < (b.backOff ?? -9)) {
    held.add(arrow(-toward));
    return;
  }
  if (dist > b.footWant + 8) held.add(arrow(toward));
  else if (dist < b.footWant - 8) held.add(arrow(-toward));
  else {
    // (At her distance: never a dead stop, a little shuffle in and out at the edge of reach, as
    // footsies are played. 2026-12-04, the player: "sometimes they stand and do nothing".)
    if (b.shuffleAt == null || b.frame >= b.shuffleAt) {
      b.shuffle = b.rng() < 0.5 ? 1 : -1;
      b.shuffleFor = b.frame + SHUFFLE.step[0] + Math.floor(b.rng() * (SHUFFLE.step[1] - SHUFFLE.step[0]));
      b.shuffleAt = b.shuffleFor + SHUFFLE.rest[0] + Math.floor(b.rng() * (SHUFFLE.rest[1] - SHUFFLE.rest[0]));
    }
    if (b.frame < b.shuffleFor) held.add(arrow(b.shuffle * toward));
  }
}
// Footsies' shuffle at her spacing: steps of `step` frames, rests of `rest` between.
const SHUFFLE = { step: [5, 10], rest: [4, 14] };

function neutral(b, choice, dist, toward, held, v) {
  const T = toward;
  const walk = (n) => ({ hold: ['T'], n, cancelOnThreat: true });
  // (Closing more than a short step: a dash first, as the fighting games' players close in, then
  // what's left on foot. world/dash.js.)
  const tap = T > 0 ? 'ArrowRight' : 'ArrowLeft';
  const approach = (px) => (px > 45 && b.me.now >= (b.me.dashReadyAt ?? 0)
    ? [{ press: [tap], n: 2 }, { press: [tap], n: 8, cancelOnThreat: true }, ...(px - 118 > 6 ? [walk(Math.ceil((px - 118) / 2.4))] : [])]
    : [walk(Math.ceil(px / 2.4))]);
  if (choice === 'poke') {
    if (dist > OPENERS.ftilt.reach - 4) b.plan = [...approach(dist - OPENERS.ftilt.reach + 8), { hold: ['T'], press: ['Z'], n: 1, route: b.rng() < 0.5 ? 'fwd' : 'fwdRush' }];
    else faceAnd(b, held, T, b.rng() < 0.5 ? 'fwd' : 'fwdRush', v);
  } else if (choice === 'jabIn') {
    const r = pick(b.rng, b.routeW, ['jab', 'up', 'upAir', 'dn']);
    const o = OPENERS[ROUTES[r].open];
    const px = Math.max(0, dist - o.reach + 6);
    faceAnd(b, held, T, r, v);
    if (px > 0) b.plan.unshift(...approach(px));
  } else if (choice === 'slideIn') {
    // (A run first: the slide cut comes out of a run, world/melee.js.)
    b.plan = [{ hold: ['T'], n: 14 }, { hold: ['T'], press: ['Z'], n: 1, route: 'slideUp' }];
  } else if (choice === 'rushIn') {
    b.plan = [...(b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }] : []), { press: ['wrlunge'], n: 1, route: 'rush' }];
  } else if (choice === 'hookIn') {
    b.plan = [...(b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }] : []), { press: ['wrhook'], n: 1, route: 'hook' }];
  } else if (choice === 'wave') {
    b.plan = b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }, { press: ['wrsteel'], n: 1 }] : [{ press: ['wrsteel'], n: 1 }];
  } else if (choice === 'jumpIn' || choice === 'plungeIn') {
    // (A jump toward her, the blow on the way down, as she comes into reach.)
    const air = Math.max(10, Math.min(30, Math.round(dist / 6)));
    // (The blow: whichever air blow reaches her first, pressed as it will (airBlow, airPick); a
    // plunge in holds a little longer for her to be under.)
    const blow = { airBlow: true, hold: choice === 'plungeIn' ? ['T'] : ['T', 'J'], n: 60 };
    // (From further out, the double jump carries her the rest of the way in (world/feel.js): up,
    // then again off the top of the first, the blow on the way down.)
    if (dist > 150 && canDoubleJump(b.me)) b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: 16, cancelOnThreat: true }, { hold: ['T', 'J'], press: ['jump'], n: 4, cancelOnThreat: true }, blow];
    else b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: Math.min(air, 6), cancelOnThreat: true }, blow];
  } else if (choice === 'stoolIn' || (choice === 'jumpIn' && LEARNED.mid?.jumpin) || (choice === 'cometIn' && LEARNED.mid?.Tin)) {
    // (A learned jump in: from the distance it was found at, the jump and all after it as learned:
    // the footstool off her head, a jump-in blow, Comet Dive.)
    const op = choice === 'stoolIn' ? 'stool' : choice === 'jumpIn' ? 'jumpin' : 'Tin';
    const gap = GAPS[op] ?? 90;
    const off = dist - gap;
    b.plan = [...(off > 6 ? [walk(Math.ceil(off / 2.4))] : off < -6 ? [{ hold: ['A'], n: Math.ceil(-off / 2.4), cancelOnThreat: true }] : []), ...(b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }] : []), { n: 1, route: 'J:' + op }];
  } else if (choice === 'cometIn') {
    // (Up toward her, and from near the top of it Comet Dive slants down onto her. world/melee.js.)
    const up = Math.max(10, Math.min(20, Math.round((dist - 60) / 7)));
    b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: up, cancelOnThreat: true }, { hold: ['T'], press: ['wrcomet'], n: 1, route: 'comet' }];
  } else if (choice === 'grab') {
    // (The throw comes straight after the catch: thinkMoves, holding her.)
    b.plan = [{ hold: ['T'], press: ['grab'], n: 1 }];
  } else if (choice === 'dashIn') {
    // (A double tap toward her: the dash (world/dash.js) closes a third of the screen in a few
    // frames, then a blow as it lands her in reach.)
    const tap = T > 0 ? 'ArrowRight' : 'ArrowLeft';
    const r = pick(b.rng, b.routeW, ['jab', 'up', 'dn', 'fwd']);
    const o = OPENERS[ROUTES[r].open];
    const left = Math.max(0, dist - 118);
    b.plan = [{ press: [tap], n: 2 }, { press: [tap], n: 8, cancelOnThreat: true }, ...(left > o.reach - 6 ? [walk(Math.ceil((left - o.reach + 10) / 2.4))] : [])];
    const hold = ROUTES[r].open === 'ftilt' ? ['T'] : ROUTES[r].open === 'utilt' ? ['U'] : ROUTES[r].open === 'dtilt' ? ['D'] : [];
    b.plan.push({ hold, press: ['Z'], n: 1, route: r });
  } else if (choice === 'guard') {
    // (Guard up ahead of her as she comes into reach, waiting for her blow: strong against a blow
    // faster than she can see coming, beaten by a grab or by waiting.)
    b.plan = [{ hold: ['G'], n: 18 + Math.floor(b.rng() * 24), guardUp: true }];
  } else if (choice === 'bait') {
    // (Step in to her reach and straight back out: draws a blow to dodge and punish.)
    b.plan = [{ hold: ['T'], n: 8, cancelOnThreat: true }, { hold: ['A'], n: 10, cancelOnThreat: true }];
  } else b.pace = 20 + Math.floor(b.rng() * 40);
}

// What worked: a choice that dealt more than it took is picked more, and the other way about. The
// same for combos, by the damage each did.
// How far she lets one habit grow, learning what works (learn): times as likely as at the start.
export const HABIT = 2.5;
function learn(b) {
  const { me, foe } = b;
  const L = b.last;
  // (Judged over two seconds and what she took weighed heavier: a rush in that lands now and then but
  // gets her punished the rest of the time is learned as the gamble it is, not as damage.)
  if (L && me.now - L.at > 2) {
    const dealt = L.foeHp - foe.duelHp;
    const took = L.hp - me.duelHp;
    const k = Math.exp(Math.max(-1.5, Math.min(1.5, (dealt - took * 1.6) / 300)) * 0.35);
    // (Never more than HABIT times as likely as she started: a pro mixes it up, and her best tool
    // used every time is read and beaten. At 6 the grab came to be two in five of her choices,
    // 2000 grabs a 60 duels: 2026-12-04, the player: "fix all".)
    b.weights[L.choice] = Math.max(0.15, Math.min(HABIT, b.weights[L.choice] * k));
    b.last = null;
  }
  const R = b.routeOpen;
  if (R && !b.route && me.now - R.at > 0.4) {
    const dmg = R.foeHp - foe.duelHp;
    b.log.routeDmg[R.name] = (b.log.routeDmg[R.name] ?? []).concat(Math.round(dmg));
    if (dmg > 0) b.routeW[R.name] = Math.max(0.2, Math.min(8, b.routeW[R.name] * Math.exp((dmg - 250) / 600)));
    b.routeOpen = null;
  }
}

// Where she is: with her back near the arena's end ('wall'), or out in the open.
function placeOf(b) {
  const { me, foe } = b;
  const W = me.map.width;
  const behind = foe.body.x > me.body.x ? W - foe.body.x : foe.body.x;
  return behind < 170 ? 'wall' : 'mid';
}
// Starts a learned combo from `opener` (just pressed, or for a jump opener, about to be). `jump`: the
// jump itself is the route's first press.
// The air blow that will reach her (or null), pressed falling: where each one truly lands, measured
// on the duel itself (2026-12-04; each blow's drawn reach and when it comes out against how fast she
// falls): her height above the other's feet when it's pressed [from, to], and how far off she may be
// by the time it comes out. Below those heights she lands before it's out; above, it passes over.
// (Pressed by a fixed count of frames after the jump before, her forward air hit 15% of the time.)
const AIR_ZONE = { fair: [75, 105, 50], bair: [75, 105, 50], nair: [55, 85, 50], uair: [65, 95, 40], dair: [45, 155, 30] };
function airPick(b) {
  const { me, foe } = b;
  if (!(me.body.vy > 0)) return null;
  const dx = foe.body.x - me.body.x;
  const H = foe.body.y - me.body.y;
  const ahead = Math.sign(dx) === me.body.facing;
  // (The down air only with her nearly straight under: first in the list it was every other jump-in.)
  const under = Math.abs(dx) < 18;
  const ks = under ? ['dair', 'nair'] : ahead ? ['fair', 'nair', 'dair', 'uair'] : ['bair', 'nair', 'dair', 'uair'];
  for (const k of ks) {
    const [lo, hi, reach] = AIR_ZONE[k];
    const startup = WR_FRAMES[k]?.[0] ?? 8;
    const fx = Math.abs(dx + (((foe.body.vx ?? 0) - (me.body.vx ?? 0)) * startup) / 60);
    if (H >= lo && H <= hi && fx <= reach) return k;
  }
  return null;
}
// Which throw, with no learned combo off the catch: back with the wall behind her (into it), forward
// with the wall behind the other, else mostly up (to juggle) or down (bounced up for a string).
function pickThrow(b) {
  const { me, foe } = b;
  const W = me.map?.width ?? 960;
  const wallAt = (x, d) => (d > 0 ? W - x : x);
  if (wallAt(me.body.x, -me.body.facing) < 150) return 'B';
  if (wallAt(foe.body.x, me.body.facing) < 150) return 'F';
  const u = b.rng();
  return u < 0.45 ? 'U' : u < 0.8 ? 'D' : 'F';
}
export function startLearned(b, opener, { jump = false } = {}) {
  // (Only routes of presses she has: a route found for a kit since changed is passed over.)
  const known = (l) => l?.filter((r) => r.seq.every(([n]) => LACT[n]));
  const list = known(LEARNED[placeOf(b)]?.[opener]) ?? known(LEARNED.mid?.[opener]);
  if (!list?.length) return false;
  const u = b.rng();
  const r = list[Math.min(list.length - 1, u < 0.6 ? 0 : u < 0.85 ? 1 : 2)];
  const seq = jump ? [['jump', 0], ...r.seq] : r.seq;
  const confirmAt = (r.confirmAt ?? 0) + (jump ? 1 : 0);
  b.lroute = { opener, seq, confirmAt, i: 0, state: 'delay', since: b.me.now, from: b.frame, at: b.frame, hitSeen: null, freeFor: 0, baited: false, foeHp: b.foe.duelHp, opened: b.foe.duelCombo };
  b.route = null;
  b.log.routes['L:' + opener] = (b.log.routes['L:' + opener] ?? 0) + 1;
  b.routeOpen = { name: 'L:' + opener, foeHp: b.foe.duelHp, at: b.me.now };
  return true;
}
// One tick of a learned combo: true while it's going (its keys are in `held` / `pressed`).
// Her own move over, on the floor, nothing caught, for half a reaction: a whiff or a guarded blow
// seen for what it is.
function missedOver(b) {
  const { me } = b;
  const over = !me.pose && !(me.attackTimer > 0) && me.body.onGround;
  b.overFor = over ? (b.overFor ?? 0) + 1 : 0;
  return b.overFor > Math.round(b.react * 0.5);
}

// (Her rival behind her on the floor: turned round first, a frame, as a player taps toward her,
// never swinging the other way into empty air. 2026-12-04, the player: "why do they sometimes attack
// oppsite side of the rival?": after a back air crossed her over, a learned combo pressed Reel Cut and
// up tilt still facing away, 37% of all Reel Cuts. Not in the air (air blows are picked by side) and
// not a throw (thrown back on purpose).)
const TURN_GAP = 10;
function turnFirst(me, foe, held, key) {
  if (!me.body.onGround || me.grab || !/^Key[ZAC]$/.test(key)) return false;
  const dx = foe.body.x - me.body.x;
  if (Math.abs(dx) <= TURN_GAP || Math.sign(dx) === me.body.facing) return false;
  held.add(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  return true;
}

function runLearned(b, held, pressed) {
  const { me, foe } = b;
  const r = b.lroute;
  const stop = () => {
    b.lroute = null;
    return false;
  };
  if (me.reel || b.duel.phase !== 'fight') return stop();
  // (Seen: her caught, or let go. Free a reaction's time after a blow had caught her: dropped.)
  if (foe.reel) {
    r.hitSeen ??= b.frame;
    r.freeFor = 0;
  } else if (r.hitSeen != null && ++r.freeFor > b.react) return stop();
  if (r.i >= r.seq.length) return r.hitSeen != null && foe.reel && b.frame - r.at < 40 ? true : stop();
  const [name, delay] = r.seq[r.i];
  const [dirs, key, hold = 0] = LACT[name];
  const toward = Math.sign(foe.body.x - me.body.x) || me.body.facing;
  const arrow = (d) => (d > 0 ? 'ArrowRight' : 'ArrowLeft');
  const keys = dirs.map((d) => (d === 'F' ? arrow(me.body.facing) : d === 'B' ? arrow(-me.body.facing) : d === 'T' ? arrow(toward) : d === 'U' ? 'ArrowUp' : 'ArrowDown'));
  if (r.state === 'delay') {
    // (After the jump onto her head: off it first (world/duel.js footstool), then the rest.)
    if (r.opener === 'stool' && r.i === 1 && !r.stooled) {
      if (foe.stooledAt == null || foe.stooledAt < r.since) return b.frame - r.at < 80 && !(me.body.onGround && b.frame - r.at > 12) ? true : stop();
      r.stooled = true;
      r.at = b.frame;
    }
    // (The press that follows the opening blow waits to see it land, and a reaction after.)
    if (r.i === r.confirmAt && !r.confirmed) {
      // (Missed or guarded: once her move's over on the floor with nothing caught, seen a short
      // reaction after, dropped. 2026-12-04, the player: "sometimes they stand and do nothing":
      // she stood waiting up to 70 frames for a hit that never came.)
      if (r.hitSeen == null) {
        if (missedOver(b)) return stop();
        return b.frame - r.at < 70 ? true : stop();
      }
      if (r.confirmFrom == null) r.confirmFrom = Math.max(r.hitSeen, r.at) + CONFIRM + Math.floor(b.rng() * (SLOP + 1));
      if (b.frame < r.confirmFrom) return true;
      r.confirmed = true;
      r.at = b.frame;
    }
    if (r.slop == null) r.slop = Math.floor(b.rng() * (SLOP + 1));
    if (b.frame - r.at < delay + r.slop) {
      // (Up or down the air string: the arrow stays held between presses.)
      return true;
    }
    r.state = 'press';
    r.snap = { serial: me.stepSerial, ground: me.body.onGround, jumped: me.airJumped, grab: Boolean(me.grab), since: b.frame };
  }
  if (r.state === 'press') {
    const sn = r.snap;
    // (A throw (C again while holding): out once it's thrown, not when pressed: the game holds it to
    // the end of the throw escape window, and the next press must wait for it.)
    const started = key === 'Space' ? (sn.ground ? !me.body.onGround : me.airJumped && !sn.jumped) : key === 'KeyC' ? (sn.grab ? !me.grab || me.grab.phase === 'throw' : Boolean(me.grab)) : me.stepSerial !== sn.serial;
    if (!started) {
      if (b.frame - sn.since > 45) return stop();
      if (turnFirst(me, foe, held, key)) return true;
      for (const k of keys) held.add(k);
      if (key === 'Space') held.add('Space');
      pressed.add(key);
      return true;
    }
    r.state = 'hold';
    r.holdLeft = hold;
  }
  if (r.state === 'hold' && r.holdLeft > 0) {
    r.holdLeft -= 1;
    for (const k of keys) held.add(k);
    held.add('Space');
    return true;
  }
  r.i += 1;
  r.state = 'delay';
  r.at = b.frame;
  r.slop = null;
  return runLearned(b, held, pressed) || true;
}
