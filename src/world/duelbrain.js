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

import { WR_KIT, WR_SKILLS } from './melee.js';
import { DODGE, canDoubleJump } from './feel.js';
import { BREAK } from './duel.js';
import { GUARD } from './guard.js';

// The skill keys both fighters have (world/duel.js puts them on both).
export const DUEL_HOTKEYS = { KeyQ: { skill: 'wrrush' }, KeyW: { skill: 'wrrising' }, KeyE: { skill: 'wrwhirl' }, KeyA: { skill: 'wrwave' }, KeyS: { skill: 'wrcrash' }, KeyD: { skill: 'wrcrescent' }, KeyF: { skill: 'wrpetal' }, KeyG: { skill: 'wrbreaker' }, KeyT: { skill: 'wrcomet' } };
const SKILL_KEY = Object.fromEntries(Object.entries(DUEL_HOTKEYS).map(([k, b]) => [b.skill, k]));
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
  jabRise: { open: 'jab', then: [Z(), SK('wrrising'), Z('N', true), Z(), Z()] },
  jabGale: { open: 'jab', then: [Z(), SK('wrwhirl'), Z(), Z(), Z()] },
  fwdRush: { open: 'ftilt', then: [SK('wrrush'), Z('U', true), Z('U'), Z('U'), Z('U'), Z('U')] },
  upRise: { open: 'utilt', then: [Z('U'), SK('wrrising'), Z('N', true), Z(), Z()] },
  dnCrash: { open: 'dtilt', then: [Z('D'), Z('D'), SK('wrcrash'), Z('U', true), Z('U'), Z('U')] },
  rush: { open: 'rush', then: [Z('U', true), Z('U'), Z('U'), Z('U'), Z('U')] },
  slideUp: { open: 'slide', then: [{ d: 'N', k: 'jump', c: true }, Z('U'), Z('N'), Z(), Z()] },
  // (The launcher, then after her: a jump in toward her the moment it lands (world/melee.js
  // wrCommitted) and the air string, its spike to finish.)
  upAir: { open: 'utilt', then: [{ d: 'F', k: 'jump', c: true, full: true }, { ...Z('N'), w: 7 }, Z('N'), Z('N')] },
  // (Comet Dive from a jump: the string picked up where she lands, if it hit.)
  comet: { open: 'comet', then: [Z('N', true), Z(), Z(), Z()] },
  // (Crescent Rise caught her jumping in: after her as she falls, if there's time.)
  crescent: { open: 'crescent', then: [Z('U', true), Z('U'), Z('U')] },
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
const NEUTRAL = ['poke', 'jabIn', 'slideIn', 'rushIn', 'wave', 'jumpIn', 'plungeIn', 'cometIn', 'grab', 'wait', 'bait', 'guard', 'dashIn'];
// The ones that sit back, and how many quiet seconds before she drops them and goes in.
const SITTING = new Set(['wave', 'wait', 'bait', 'guard']);
const QUIET = 2.5;
// (How often she guards a blow she could dodge.)
const GUARD_P = 0.5;
// (How often, when guarding, she holds it back to raise it just as the blow lands, for a perfect
// guard (world/guard.js), times her skill; and her punish out of it when it comes off.)
const PERFECT_P = 0.5;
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
const PETAL_P = 0.18;
// (And as she gets up off the floor with her close by: the wake-up reversal, once a knockdown.)
const WAKE_PETAL = { p: 0.35, near: 64, within: 0.3 };
const BREAK_P = 0.45;
// (Against a guard seen up: how often she goes the other way up from it, low or over.)
const MIXUP_P = 0.25;

// (`only`: the choices in the open it may pick from, to test one plan against the full brain.)
export function createBrain(duel, side, { skill = 1, seed = 1, only = null } = {}) {
  const me = side === 0 ? duel.a : duel.b;
  const foe = side === 0 ? duel.b : duel.a;
  me.char.hotkeys = { ...DUEL_HOTKEYS };
  return {
    duel, side, me, foe, skill, rng: rand(seed),
    react: Math.round(22 - 12 * skill),
    plan: null, route: null, only,
    weights: Object.fromEntries(NEUTRAL.map((k) => [k, 1])),
    routeW: Object.fromEntries(Object.keys(ROUTES).map((k) => [k, 1])),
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
  const late = b.react * TICK;
  const pose = f.pose && f.now - (f.pose.since ?? -9) >= late ? f.pose : null;
  const dodge = f.dodge && f.now - f.dodge.at >= late ? f.dodge : null;
  // (The blows of hers still to come, from a move she's seen: when and how far.)
  const blows = pose ? f.strikes.filter((s) => s.serial == null || s.serial === f.stepSerial).map((s) => ({ due: s.due - f.now, reach: (s.reach ?? s.range ?? 70) + stepOf(s.key), h: s.h ?? 60, shot: s.shot, low: Boolean(s.low), over: Boolean(s.over) || !f.body.onGround })) : [];
  return { pose, dodge, blows, x: f.body.x, y: f.body.y, ground: f.body.onGround, vy: f.body.vy, reel: f.reel, busyFor: Math.max(0, (f.recoverAt ?? -9) - f.now), readyIn: Math.max(0, (f.basicReadyAt ?? -9) - f.now) };
}
function stepOf(key) {
  if (!key) return 0;
  const k = key.replace(/^basic/, '');
  const st = WR_SKILLS[key] ?? KIT[k] ?? (/^\d$/.test(k) ? KIT['jab' + k] : null);
  return Math.max(0, st?.step ?? 0);
}

// (How often she breaks a throw: a base and how much her skill adds; and the latest frame after the
// catch she presses it, inside world/grab.js THROW_TECH.tech, 13 frames.)
const THROW_ESCAPE = { p: [0.2, 0.35], late: 9 };

// Caught in a combo: break out once the rules let her (world/duel.js BREAK), a reaction's time after
// she could, away from the attacker; not always at once, or a top attacker would just wait for it.
// Thrown up and coming down near the floor: the tech, to roll up instead of lying there.
function escapeKeys(b, held, pressed) {
  const { me, foe } = b;
  const r = me.reel;
  const away = Math.sign(me.body.x - foe.body.x) || -me.body.facing;
  const canBreak = (me.duelCombo?.hits ?? 0) >= BREAK.hits && me.now >= (me.breakReadyAt ?? 0) && r.kind !== 'held' && r.kind !== 'ko';
  if (!canBreak) b.breakAt = null;
  else {
    b.breakAt ??= b.frame + Math.round(b.react * (0.5 + b.rng() * (b.rng() < 0.25 ? 3 : 0.7)));
    if (b.frame >= b.breakAt) {
      held.add(away > 0 ? 'ArrowRight' : 'ArrowLeft');
      pressed.add('ShiftLeft');
      b.breakAt = null;
      b.log.breaks = (b.log.breaks ?? 0) + 1;
      return;
    }
  }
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
  const { me, foe } = b;
  b.frame += 1;
  const held = new Set();
  const pressed = new Set();
  const out = { held, pressed, locked: false };
  if (b.duel.phase !== 'fight') {
    b.plan = null;
    b.route = null;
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
  b.breakAt = null;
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
  const press = (k) => pressed.add(k === 'Z' ? 'KeyZ' : k === 'jump' ? 'Space' : k === 'dodge' ? 'ShiftLeft' : k === 'grab' ? 'KeyC' : SKILL_KEY[k] ?? k);
  const v = seen(b);

  // 1. A combo of hers running: the next press once the move before it has begun (the game keeps a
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
    const missed = r.cur != null && r.seenAt == null && me.stepSerial === r.cur && me.recoverAt != null && me.now > me.recoverAt + 0.05;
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
  if (b.plan?.[0]?.guardUp && me.guard?.hits && !v.blows.length && Math.min(v.busyFor, v.readyIn) > 0.08) b.plan = null;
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
  const used = (id) => (me.skillsUsed?.get(id) ?? -9) >= (me.comboSince ?? -9) && me.now - (me.hitsAt ?? -9) <= 0.9;
  const over = me.body.y - v.y;
  if (!v.ground && v.vy > 0 && Math.abs(dx) < ANTI_AIR.near && over > ANTI_AIR.over[0] && over < ANTI_AIR.over[1] && me.body.onGround && free(me) && !me.guard && me.body.facing === toward && !used('wrcrescent')) {
    if (b.airPick?.at !== foe.leftFloorAt) b.airPick = { at: foe.leftFloorAt, go: b.rng() < ANTI_AIR.p * b.skill };
    if (b.airPick.go) {
      b.airPick.go = false;
      press('wrcrescent');
      startRoute(b, 'crescent');
      b.log.picks.antiAir = (b.log.picks.antiAir ?? 0) + 1;
      return out;
    }
  }
  // (Up off the floor with her close: Petal Flip, untouchable through its start, beats whatever
  // she's pressing on her getting up, the fighting games' wake-up reversal.)
  if (b.wake?.go && me.now - (me.rose ?? -9) < WAKE_PETAL.within && Math.abs(dx) < WAKE_PETAL.near && me.body.onGround && free(me) && me.body.facing === toward && !used('wrpetal')) {
    b.wake.go = false;
    press('wrpetal');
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
  if (th && b.defPick?.serial !== foe.stepSerial) b.defPick = { serial: foe.stepSerial, guard: b.rng() < GUARD_P, petal: b.rng() < PETAL_P, perfect: b.rng() < PERFECT_P * b.skill, read: b.rng() < READ_P[0] + READ_P[1] * b.skill };
  // (Which way up: crouched against a low, standing against one from above, as she was against the
  // rest; read right most of the time, guessed wrong the rest.)
  const lowGuard = th && (th.low || th.over) ? th.low === (b.defPick?.read !== false) : Boolean(me.guard?.low);
  // (Or flip out of it with Petal Flip: untouchable through its start, so it's timed to the blow
  // landing in those frames, the up-cut catching her as she comes.)
  if (th && !th.shot && b.defPick?.petal && th.due <= 0.18 && Math.abs(dx) < 64 && me.body.onGround && free(me) && !me.guard && me.body.facing === toward && !used('wrpetal')) {
    b.defPick.petal = false;
    press('wrpetal');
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
  const pressure = v.blows.length > 0 && Math.abs(dx) < 140 && v.ground;
  if (canGuard && ((th && th.due <= 0.3 && (b.defPick?.guard || me.now < (me.dodgeReadyAt ?? 0))) || (me.guard && pressure))) {
    held.add('KeyX');
    if (lowGuard) held.add('ArrowDown');
    me.brainMode = 'guard';
    return out;
  }
  // (Her string over and her still in reach of a grab: straight out of the guard into one.)
  if (me.guard && !pressure && Math.abs(dx) < 46 && Math.min(v.busyFor, v.readyIn) > 0.08) {
    press('grab');
    b.log.punish += 1;
    return out;
  }
  if (th) {
    const canDodge = me.now >= (me.dodgeReadyAt ?? 0) && !(me.wrStep && me.now < (me.recoverAt ?? -9));
    me.brainMode = 'threat';
    if (canDodge && th.due <= DODGE.perfect - 0.02) {
      // (Through her when she's close and stuck in a long move: the punish is behind her.)
      const through = Math.abs(dx) < 70 && v.busyFor > 0.2 && b.rng() < 0.5;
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
  // 4. She's open: tied up in a move she can't cut (her blow's out and missed), lying down, or at the
  // end of a dodge. The fastest blow that reaches, straight into a combo.
  const open = v.reel ? (v.reel.kind === 'down' ? 0.3 : 0) : Math.min(v.busyFor, v.readyIn);
  const dodgeEnd = foe.dodge && foe.invuln <= 0 && foe.now - foe.dodge.at < DODGE.dur + 0.05;
  if ((open > 0.12 || dodgeEnd) && dist < 160) {
    const r = bestRoute(b, dist, open, v);
    if (r) {
      faceAnd(b, held, toward, r, v);
      b.log.punish += 1;
      return out;
    }
  }
  if (v.reel) {
    // (Lying down or reeling: close in, but not into a blow.)
    if (dist > 70) held.add(arrow(toward));
    return out;
  }
  // (Her guard seen up and close: walk in and grab through it, half the time; a top player grabs a
  // turtle. world/guard.js.)
  if (foe.guard && foe.now - foe.guard.at >= b.react * TICK && dist < 90 && b.grabTry !== foe.guard.at) {
    b.grabTry = foe.guard.at;
    const r = b.rng();
    if (r < 0.35) {
      b.plan = [...(dist > 40 ? [{ hold: ['T'], n: Math.ceil((dist - 36) / 2.4), cancelOnThreat: true }] : []), { hold: ['T'], press: ['grab'], n: 1 }];
      b.log.picks.guardGrab = (b.log.picks.guardGrab ?? 0) + 1;
      return out;
    }
    // (Or the other way up from her guard: a low cut under a standing one, a jump-in over a
    // crouched one. world/guard.js wrongWay.)
    if (r < 0.35 + MIXUP_P) {
      if (!foe.guard.low) b.plan = [...(dist > 44 ? [{ hold: ['T'], n: Math.ceil((dist - 40) / 2.4), cancelOnThreat: true }] : []), ...(me.body.facing !== toward ? [{ hold: ['T'], n: 1 }] : []), { hold: ['D'], press: ['Z'], n: 1 }];
      else b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: 1 }, { hold: ['J', ...(dist > 50 ? ['T'] : [])], n: 31 }, { press: ['Z'], n: 1 }];
      b.log.picks.mixup = (b.log.picks.mixup ?? 0) + 1;
      return out;
    }
    // (Or Guard Breaker: slow, but her bubble shatters if she keeps it up. world/guard.js.)
    if (r < 0.35 + MIXUP_P + BREAK_P * 0.6 && !used('wrbreaker')) {
      b.plan = [...(dist > 56 ? [{ hold: ['T'], n: Math.ceil((dist - 52) / 2.4), cancelOnThreat: true }] : []), ...(me.body.facing !== toward ? [{ hold: ['T'], n: 1 }] : []), { press: ['wrbreaker'], n: 1 }];
      b.log.picks.guardBreak = (b.log.picks.guardBreak ?? 0) + 1;
      return out;
    }
  }
  // 5. In the open: pick something, weighted by what's worked.
  if (b.pace > 0 && !engage) {
    b.pace -= 1;
    spacing(b, held, dist, toward, arrow);
    return out;
  }
  const ok = NEUTRAL.filter((k) => (!b.only || b.only.includes(k)) && usable(b, k, dist, v) && !(engage && SITTING.has(k)));
  if (!ok.length && engage) {
    held.add(arrow(toward));
    return out;
  }
  const choice = ok.length ? pick(b.rng, b.weights, ok) : 'wait';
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
  const used = (id) => (me.skillsUsed?.get(id) ?? -9) >= (me.comboSince ?? -9) && me.now - (me.hitsAt ?? -9) <= 0.9;
  if (k === 'poke') return dist < 150;
  if (k === 'jabIn') return dist < 120;
  if (k === 'slideIn') return dist > 90 && dist < 230;
  if (k === 'rushIn') return dist > 120 && dist < 300 && !used('wrrush');
  if (k === 'wave') return dist > 180 && !used('wrwave');
  if (k === 'cometIn') return dist > 100 && dist < 220 && !used('wrcomet');
  if (k === 'jumpIn' || k === 'plungeIn') return dist > 60 && dist < (canDoubleJump(me) ? 300 : 220);
  if (k === 'grab') return dist < 56 && v.ground;
  if (k === 'guard') return dist < 150 && v.ground;
  if (k === 'dashIn') return dist > 120 && dist < 280 && v.ground;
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

// Keeping just outside her reach, edging in and out.
function spacing(b, held, dist, toward, arrow) {
  const want = 128 + Math.sin(b.frame / 23) * 18;
  if (dist > want + 10) held.add(arrow(toward));
  else if (dist < want - 10) held.add(arrow(-toward));
}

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
    const r = pick(b.rng, b.routeW, ['jab', 'jabRise', 'jabGale', 'up', 'upRise', 'upAir', 'dn', 'dnCrash']);
    const o = OPENERS[ROUTES[r].open];
    const px = Math.max(0, dist - o.reach + 6);
    faceAnd(b, held, T, r, v);
    if (px > 0) b.plan.unshift(...approach(px));
  } else if (choice === 'slideIn') {
    // (A run first: the slide cut comes out of a run, world/melee.js.)
    b.plan = [{ hold: ['T'], n: 14 }, { hold: ['T'], press: ['Z'], n: 1, route: 'slideUp' }];
  } else if (choice === 'rushIn') {
    b.plan = [...(b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }] : []), { press: ['wrrush'], n: 1, route: 'rush' }];
  } else if (choice === 'wave') {
    b.plan = b.me.body.facing !== T ? [{ hold: ['T'], n: 1 }, { press: ['wrwave'], n: 1 }] : [{ press: ['wrwave'], n: 1 }];
  } else if (choice === 'jumpIn' || choice === 'plungeIn') {
    // (A jump toward her, the blow on the way down, as she comes into reach.)
    const air = Math.max(10, Math.min(30, Math.round(dist / 6)));
    const blow = choice === 'plungeIn' ? { hold: ['D'], press: ['Z'], n: 1 } : { hold: ['T'], press: ['Z'], n: 1 };
    // (From further out, the double jump carries her the rest of the way in (world/feel.js): up,
    // then again off the top of the first, the blow on the way down.)
    if (dist > 150 && canDoubleJump(b.me)) b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: 16, cancelOnThreat: true }, { hold: ['T', 'J'], press: ['jump'], n: Math.max(8, air - 10), cancelOnThreat: true }, blow];
    else b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: air, cancelOnThreat: true }, blow];
  } else if (choice === 'cometIn') {
    // (Up toward her, and from near the top of it Comet Dive slants down onto her. world/melee.js.)
    const up = Math.max(10, Math.min(20, Math.round((dist - 60) / 7)));
    b.plan = [{ hold: ['T', 'J'], press: ['jump'], n: up, cancelOnThreat: true }, { hold: ['T'], press: ['wrcomet'], n: 1, route: 'comet' }];
  } else if (choice === 'grab') {
    b.plan = [{ hold: ['T'], press: ['grab'], n: 1 }, { n: 22 }, { hold: ['T'], press: ['grab'], n: 1 }];
  } else if (choice === 'dashIn') {
    // (A double tap toward her: the dash (world/dash.js) closes a third of the screen in a few
    // frames, then a blow as it lands her in reach.)
    const tap = T > 0 ? 'ArrowRight' : 'ArrowLeft';
    const r = pick(b.rng, b.routeW, ['jab', 'jabRise', 'up', 'dn', 'fwd']);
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
  } else b.pace = 6 + Math.floor(b.rng() * 14);
}

// What worked: a choice that dealt more than it took is picked more, and the other way about. The
// same for combos, by the damage each did.
function learn(b) {
  const { me, foe } = b;
  const L = b.last;
  if (L && me.now - L.at > 1.2) {
    const dealt = L.foeHp - foe.duelHp;
    const took = L.hp - me.duelHp;
    const k = Math.exp(Math.max(-1.5, Math.min(1.5, (dealt - took * 1.2) / 300)) * 0.35);
    b.weights[L.choice] = Math.max(0.15, Math.min(6, b.weights[L.choice] * k));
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
