// The duel: two Warriors, one on one, best of three (2026-12-03, the player: "play a 1v1 fight pvp,
// vs a simulated player, to see how fun it is, ai must be insanely good. Then we can see the
// weaknesses"; HP bars, best of 3, the dodge as her defence).
//
// Each fighter is a whole world of her own (world/world.js createWorld): her own body, moves, frame
// data, skills, grabs and dodge, exactly as she plays against monsters, on the same arena. Her blows
// land on a stand-in for the other fighter in her own world's monster list (`m.duel`), which takes
// them as a monster does (hitstun, launches, juggles, knockdowns, grabs and throws: world/mobs.js,
// world/grab.js). While it reels, the other fighter's body is carried along with it, out of her own
// control; otherwise it simply stands where she stands. So the rival has nothing the player hasn't,
// and anything that changes how she fights changes both of them.

import { createWorld, updateWorld, loadMap } from './world.js';
import { spawnMob } from './mobs.js';
import { cancelMove, dodging, perfectWindow, justDodge, tryDodge, DODGE } from './feel.js';
import { DUEL_HOTKEYS } from './duelbrain.js';
import { KO_STOP } from './blow.js';
import { guardInput, guardSlide } from './guard.js';
import { dashInput, dashTick } from './dash.js';
import { THROW_TECH } from './grab.js';
import { outgoing } from './melee.js';

// `hp`: each fighter's health for a round (the duel's own, not her character's); `wins`: rounds to
// take the duel; `intro`/`ko`: the beats before a round starts and after it's won; `gap`: how far
// apart they start; `time`: a round's clock (more HP left wins when it runs out).
export const DUEL = { hp: 7200, wins: 2, intro: 1.4, ko: 2.4, gap: 240, time: 99 };
// (How long free between blows before the next one starts a new combo: a quarter second, enough for
// a dodge to come out.)
const FREE_GAP = 0.25;
// How near the arena's ends a fighter may stand (px).
const EDGE = 30;
const NOTHING = { held: new Set(), pressed: new Set(), locked: false };

// The way out of a combo (2026-12-03, from watching top play: in Brawlhalla the hit fighter dodges
// out as soon as her hitstun lets her, in Guilty Gear she can burst, in Smash every launch hands her
// back control; a combo is a few sure hits and then a guess, never a wait).
// - Break: from the `hits`th blow of a combo on, Dodge bursts her free, out of the air too, as her
//   own dodge (untouchable for its first moments, then open, so a sharp attacker chases it). Once in
//   `cool` seconds.
// - Tech: Dodge pressed `tech` seconds or less before she'd land flat, or right as she does, and she
//   rolls up off the floor instead of lying there.
// (Petals after a combo: how many hits it took, the most petals, how long they drift.)
export const LINGER = { hits: 3, max: 9, dur: 1.4 };
export const BREAK = { hits: 3, cool: 4, tech: 0.25, techLate: 0.1 };
// Each blow of a combo after the `from`th does `per` less of its damage, down to `min` of it: long
// strings pay less, the opening and the guess after it are what count (Guilty Gear's proration).
export const COMBO_SCALE = { from: 2, per: 0.08, min: 0.35 };
// Her ways out of a knock (the combat remake from the pro footage, the player's pick, 2026-12-03),
// so the one who knocked her down has to guess where she'll be:
// - Wake-up: knocked flat, an arrow held as she gets up rolls her that way along the floor (toward
//   the other fighter, through and past her; or away), untouchable all the roll. Nothing held: up
//   where she lies (the tucked roll up, render/duel.js).
// - Drift: knocked away and coming down on her feet, an arrow held steers her a little toward or
//   away (`accel` px/s each second, up to `max` px/s of her own).
export const RECOVER = { accel: 700, max: 140 };
const arrowOf = (input) => (input?.held.has('ArrowLeft') !== input?.held.has('ArrowRight') ? (input.held.has('ArrowLeft') ? -1 : 1) : 0);
const dodgePressed = (input) => input.pressed.has('ShiftLeft') || input.pressed.has('ShiftRight');

// A duel on `mapId` between two characters (both stay as they are: the duel keeps its own HP).
export function createDuel(charA, charB, mapId) {
  charA.mapId = mapId;
  charB.mapId = mapId;
  const a = createWorld(charA);
  const b = createWorld(charB);
  const duel = { a, b, mapId, round: 0, score: [0, 0], phase: 'intro', t: 0, clock: DUEL.time, winner: null, stats: newStats(), calls: [] };
  for (const w of [a, b]) {
    // (Both with the Warrior's five combo skills on the same keys: Q Rush, W Rising Edge, E Gale Fan,
    // A Sword Wave, S Crash Down.)
    w.char.hotkeys = { ...DUEL_HOTKEYS };
    w.log = () => {};
    w.god = true;
    w.duel = duel;
  }
  a.duelFoe = b;
  b.duelFoe = a;
  startRound(duel);
  return duel;
}

function newStats() {
  return { rounds: [], opens: [], combos: [], hits: [0, 0], moves: [{}, {}], dodges: [0, 0], justs: [0, 0], whiffs: [0, 0], breaks: [0, 0], techs: [0, 0], throwTechs: [0, 0], blocks: [0, 0] };
}

// Both back to their marks at full health, facing each other.
export function startRound(duel) {
  duel.round += 1;
  duel.phase = 'intro';
  duel.t = 0;
  duel.clock = DUEL.time;
  for (const [w, side] of [[duel.a, -1], [duel.b, 1]]) {
    loadMap(w, duel.mapId, 'west');
    w.spawner.slots = [];
    w.scene = null;
    w.cine = null;
    cancelMove(w);
    w.dodge = null;
    w.guard = null;
    w.guardSlide = null;
    w.guardWear = 0;
    w.guardBrokenUntil = null;
    w.guardPerfectUntil = null;
    w.guardKept = null;
    w.invuln = 0;
    w.hitstop = 0;
    w.slowmo = 0;
    w.reel = null;
    w.rose = null;
    w.duelCombo = null;
    w.reelEnd = null;
    w.duelHp = DUEL.hp;
    w.char.mp = w.stats?.maxMp ?? w.char.mp;
    w.skillsUsed = null;
    w.fx = [];
    w.numbers = [];
    w.juice = [];
    duel.buffer = null;
    const x = w.map.width / 2 + (side * DUEL.gap) / 2;
    Object.assign(w.body, { x, y: w.map.groundY, vx: 0, vy: 0, facing: -side, onGround: true, fastFall: false });
  }
  duel.a.mobs = [standIn(duel.a, duel.b)];
  duel.b.mobs = [standIn(duel.b, duel.a)];
  duel.a.foeMob = duel.a.mobs[0];
  duel.b.foeMob = duel.b.mobs[0];
}

// The other fighter as a monster in `w`'s world.
function standIn(w, other) {
  const m = spawnMob(w.map, { mob: 'mosstort', x: other.body.x, y: other.map.groundY });
  m.def = {
    ...m.def, id: 'duelist', name: other.char.name, level: other.char.level, hp: DUEL.hp, def: 0, eva: 0, atk: 0, acc: 0, exp: 0, gold: [0, 0],
    drops: [], moves: [], special: null, aggro: false, speed: 0, w: other.body.w, h: other.body.h,
  };
  m.special = null;
  m.hp = other.duelHp;
  m.dir = other.body.facing;
  m.state = 'idle';
  m.duel = { world: other };
  // (The arena's ends: its walls stay walls, a little inside the map's own ends, see EDGE.)
  m.x1 = Math.max(m.x1, EDGE);
  m.x2 = Math.min(m.x2, w.map.width - EDGE);
  return m;
}

// Who a world's fighter is: 0 for the first, 1 for the second.
const sideOf = (duel, w) => (w === duel.a ? 0 : 1);

// One tick of the duel: both fighters (each with her own keys), then each carried by her stand-in
// in the other's world if she's reeling from a blow. Hitlag stops both.
export function tickDuel(duel, dt, inputA, inputB) {
  const { a, b } = duel;
  duel.t += dt;
  const stop = Math.max(a.hitstop ?? 0, b.hitstop ?? 0);
  // (A hair over nothing is nothing: a rounding slip mustn't freeze one more frame.)
  if (stop > 1e-6) {
    for (const w of [a, b]) {
      w.hitstop = stop - dt > 1e-6 ? stop - dt : 0;
      for (const f of w.fx) if (f.t >= 0) f.t += dt;
    }
    // (Keys pressed in the freeze are kept and read as it ends, as the fighting games buffer them:
    // a punish or an escape mashed during a hit's freeze still comes out.)
    duel.buffer ??= [new Set(), new Set()];
    for (const k of inputA?.pressed ?? []) duel.buffer[0].add(k);
    for (const k of inputB?.pressed ?? []) duel.buffer[1].add(k);
    return;
  }
  if (duel.buffer) {
    inputA = { ...inputA, pressed: new Set([...inputA.pressed, ...duel.buffer[0]]) };
    inputB = { ...inputB, pressed: new Set([...inputB.pressed, ...duel.buffer[1]]) };
    duel.buffer = null;
  }
  const fight = duel.phase === 'fight';
  if (fight) {
    // (`b.foeMob` is A's stand-in, in B's world.)
    // (A tech pressed a moment early rolls her up now, as if pressed now.)
    if (escape(duel, a, b.foeMob, inputA)) inputA = withDodge(inputA);
    if (escape(duel, b, a.foeMob, inputB)) inputB = withDodge(inputB);
    drift(a, b.foeMob, inputA, dt);
    drift(b, a.foeMob, inputB, dt);
  }
  // (The arrows she holds, read as she gets up off the floor: her wake-up roll, carry.)
  a.duelArrow = fight ? arrowOf(inputA) : 0;
  b.duelArrow = fight ? arrowOf(inputB) : 0;
  // (Her guard, held on X: world/guard.js.)
  inputA = guardInput(a, inputA, fight);
  inputB = guardInput(b, inputB, fight);
  // (A double tap: the dash or the back hop, world/dash.js.)
  dashInput(a, inputA, fight);
  dashInput(b, inputB, fight);
  updateWorld(a, dt, fight && !a.reel ? inputA : NOTHING);
  updateWorld(b, dt, fight && !b.reel ? inputB : NOTHING);
  guardSlide(a, dt);
  guardSlide(b, dt);
  // (Every effect in a duel is marked as one: the duel draws some of the shared ones quieter, or not
  // at all, render/wr-fx.js and render/warrior-fx.js. The player, 2026-12-03: "the effects still look
  // bad, they need to be toned down and polished".)
  for (const w of [a, b]) for (const f of w.fx) f.duel ??= true;
  for (const w of [a, b]) {
    dashTick(w);
    kickDust(w);
  }
  announceSkill(a);
  announceSkill(b);
  carry(duel, a, b.foeMob);
  carry(duel, b, a.foeMob);
  push(a, b);
  // (Never closer to the arena's ends than `EDGE`: a fighter in the corner stays whole on screen,
  // as the pros' cornered fighter does, her hair and blade too. Reeling, her stand-in keeps to it.)
  for (const w of [a, b]) if (!w.reel) w.body.x = Math.max(EDGE, Math.min(w.map.width - EDGE, w.body.x));
  if (duel.phase === 'intro' && duel.t >= DUEL.intro) {
    duel.phase = 'fight';
    duel.t = 0;
  } else if (duel.phase === 'fight') {
    duel.clock = Math.max(0, duel.clock - dt);
    const down = [a, b].filter((w) => w.duelHp <= 0);
    if (down.length || duel.clock <= 0) endRound(duel, down.length ? (down.includes(a) ? (down.includes(b) ? -1 : 1) : 0) : a.duelHp === b.duelHp ? -1 : a.duelHp > b.duelHp ? 0 : 1);
  } else if (duel.phase === 'ko' && duel.t >= DUEL.ko) {
    if (duel.score.some((s) => s >= DUEL.wins)) duel.phase = 'over';
    else startRound(duel);
  }
}

// Dust off the floor where she comes down (the combat remake: in the fighting games every landing
// and every fall puffs up a cloud that rolls out and hangs a moment): a jump's landing, a small one
// both ways; knocked flat, a big one.
function kickDust(w) {
  const b = w.body;
  const down = w.reel && (w.reel.kind === 'down' || w.reel.kind === 'ko');
  if (b.onGround && w.wasAir && !down) w.fx.push({ kind: 'puff', x: b.x, y: b.y, dir: 0, n: 4, size: 0.7, t: 0, dur: 0.8, seed: Math.random() });
  if (down && !w.wasDown) w.fx.push({ kind: 'puff', x: b.x, y: b.y, dir: 0, n: 6, size: 1.15, t: 0, dur: 1.05, seed: Math.random() });
  w.wasAir = !b.onGround;
  w.wasDown = down;
}

// A skill starting: the stage dims behind them a moment and both freeze a few frames, so the other
// fighter sees the commitment (the fighting games' flash before a special; the combat remake from
// the pro footage, 2026-12-03). Drawn by render/blow-fx.js drawSkillDim.
export const SKILL_FLASH = { stop: 4 / 60, dur: 0.34 };
const DUEL_SKILLS = new Set(Object.values(DUEL_HOTKEYS).map((b) => b.skill));
// (And every big blow, the strings' enders and the skills: a glint swells on the blade's tip through
// its wind-up, render/blow-fx.js drawGlintAt.)
const ENDERS = new Set(['basicjab4', 'basicfwd4', 'basicup4', 'basicdn4', 'basicair2']);
function announceSkill(w) {
  if (w.stepSerial === w.seenSerial) return;
  w.seenSerial = w.stepSerial;
  if (w.pose && (ENDERS.has(w.stepKey) || DUEL_SKILLS.has(w.stepKey))) {
    const due = Math.min(...w.strikes.filter((s) => s.serial == null || s.serial === w.stepSerial).map((s) => s.due ?? Infinity));
    const cut = due - w.now;
    if (cut > 0.04 && cut < 1) w.fx.push({ kind: 'glint', x: w.body.x, y: w.body.y, body: w.body, move: w.pose.kind, moveDur: w.pose.dur, hit: w.pose.hit, lead: w.now - w.pose.since, owner: w, at: w.now, cut, dir: w.body.facing, side: w === w.duel.a ? 0 : 1, t: 0, dur: cut + 0.7 });
  }
  if (!DUEL_SKILLS.has(w.stepKey)) return;
  w.fx.push({ kind: 'skilldim', x: w.body.x, y: w.body.y, side: w === w.duel.a ? 0 : 1, t: 0, dur: SKILL_FLASH.dur });
  for (const o of [w, w.duelFoe]) o.hitstop = Math.max(o.hitstop ?? 0, SKILL_FLASH.stop);
}

function endRound(duel, winner) {
  duel.phase = 'ko';
  duel.t = 0;
  if (winner >= 0) duel.score[winner] += 1;
  duel.stats.rounds.push({ winner, hp: [duel.a.duelHp, duel.b.duelHp], time: DUEL.time - duel.clock });
  if (duel.score.some((s) => s >= DUEL.wins)) duel.winner = duel.score[0] > duel.score[1] ? 0 : 1;
  // (The round's last blow: the long freeze, then the slow motion. world/blow.js.)
  for (const w of [duel.a, duel.b]) {
    w.hitstop = Math.max(w.hitstop ?? 0, KO_STOP);
    w.slowmo = 0.9;
  }
}

// `w`'s fighter and her stand-in `m` (in the other world): while it reels from a blow, it carries
// her; once it's free, it follows her again.
function carry(duel, w, m) {
  if (!m) return;
  const hpBefore = w.duelHp;
  // (A blow landing: her stand-in flashed or lost health. Only a blow or a grab starts a reel; her
  // own jump lifts the stand-in too, and that's no reel.)
  const hit = m.flash > (w.lastFlash ?? 0) + 1e-4 || m.hp < hpBefore - 1e-6;
  if (hit) scaleCombo(w, m, hpBefore);
  w.duelHp = Math.max(0, m.hp);
  // (Up off the floor, she's up: what was left of the landing's stagger doesn't hold her a moment
  // more, so her wake-up (a roll, or up in place) starts the instant she rises.)
  if (w.reel?.kind === 'down' && !(m.downT > 0) && !hit && m.hp > 0) {
    m.stagger = 0;
    m.crumpleT = 0;
  }
  const stunned = m.hp <= 0 || m.held || m.yank || m.air > 0 || m.airV > 0 || m.downT > 0 || m.crumpleT > 0 || m.stagger > 0;
  const reeling = stunned && Boolean(w.reel || hit || m.held || m.yank || m.hp <= 0);
  m.duelFree = !reeling;
  const b = w.body;
  if (reeling) {
    if (!w.reel) {
      // (What landed and what she was doing when it did: the duel's notes, for finding what's too
      // strong and what loses.)
      const f = w.duelFoe;
      const was = w.dodge && w.now - w.dodge.at < 0.3 ? 'dodging' : w.grab ? 'grabbing' : w.pose ? (w.now < (w.recoverAt ?? -9) ? 'attacking' : 'recovering') : !w.body.onGround ? 'jumping' : Math.abs(w.body.vx) > 8 ? 'walking' : 'standing';
      duel.stats.opens.push({ side: sideOf(duel, w), by: f.grab ? 'grab' : f.stepKey ?? '?', was, her: w.pose?.kind ?? null, mind: w.brainMode ?? null, hp: w.duelHp });
      // (One combo: every blow until she's had a moment (`FREE_GAP`) to act between them. What it took
      // off, how many times it caught her again, and what opened it.)
      if (!w.duelCombo || w.now - (w.reelEnd ?? -9) > FREE_GAP) {
        w.duelCombo = { side: sideOf(duel, w), by: f.grab ? 'grab' : f.stepKey ?? '?', hp0: hpBefore, dmg: 0, catches: 0, hits: 0, at: w.now, keys: [] };
        duel.stats.combos.push(w.duelCombo);
      }
      w.duelCombo.catches += 1;
      // Hit: whatever she was doing is cut off (a dodge too), and her own blows still waiting are lost.
      cancelMove(w);
      w.dodge = null;
      w.reel = { since: w.now, spin: 0 };
      duel.stats.hits[1 - sideOf(duel, w)] += 1;
    }
    const r = w.reel;
    // (Each blow that lands flashes her stand-in white: one more hit in the combo.)
    if (w.duelCombo && m.flash > (w.lastFlash ?? 0) + 1e-4) {
      w.duelCombo.hits += 1;
      w.duelCombo.at = w.now;
    }
    w.lastFlash = m.flash ?? 0;
    if (w.duelCombo) {
      w.duelCombo.dmg = w.duelCombo.hp0 - w.duelHp;
      const k = w.duelFoe.stepKey;
      if (k && w.duelCombo.keys.at(-1) !== k) w.duelCombo.keys.push(k);
    }
    const kind = m.hp <= 0 && !(m.air > 0) ? 'ko' : m.held ? 'held' : m.downT > 0 ? 'down' : m.air > 0 || m.airV > 0 ? 'air' : m.crumpleT > 0 ? 'crumple' : 'stun';
    // (When each kind of reel began, and the one before it, for the drawing: render/duel.js.)
    if (kind !== r.kind) Object.assign(r, { was: r.kind ?? null, kind, at: w.now });
    r.tumble = m.tumble ?? 0;
    r.spin += (m.tumble ?? 0) * (1 / 60);
    r.fallDir = m.fallDir ?? 1;
    b.x = m.x;
    b.y = m.y - Math.max(0, m.air ?? 0);
    b.vx = 0;
    b.vy = 0;
    b.onGround = !(m.air > 0);
    // (Facing the one who hit her.)
    b.facing = Math.sign(w.duelFoe.body.x - b.x) || b.facing;
    m.ghost = false;
  } else {
    // (Back on her feet from lying down: the drawing has her get up, render/duel.js; or, an arrow
    // held, she rolls that way instead.)
    const rising = w.reel && (w.reel.kind === 'down' || w.reel.kind === 'ko');
    if (rising) w.rose = w.now;
    if (w.reel) w.reelEnd = w.now;
    // (A combo of three or more over: a few petals in the attacker's colour drift down where it
    // ended, and linger a moment. The combat remake's polish batch, 2026-12-03: lingering effects.)
    if (w.reel && (w.duelCombo?.hits ?? 0) >= LINGER.hits && !w.duelCombo.petals) {
      w.duelCombo.petals = true;
      const side = sideOf(duel, w) === 0 ? 1 : 0;
      w.fx.push({ kind: 'petals', x: w.body.x, y: w.body.y - 30, side, n: Math.min(LINGER.max, 3 + w.duelCombo.hits), t: 0, dur: LINGER.dur, seed: Math.random() });
    }
    w.reel = null;
    if (rising && w.duelArrow && duel.phase === 'fight') wakeRoll(duel, w, w.duelArrow);
    w.lastFlash = m.flash ?? 0;
    m.x = b.x;
    m.y = w.map.groundY;
    m.air = Math.max(0, w.map.groundY - b.y);
    m.airV = 0;
    m.knockVx = 0;
    m.tumble = 0;
    m.dir = b.facing;
    m.state = Math.abs(b.vx) > 8 ? 'walk' : 'idle';
    // Inside her dodge, blows pass through her; one that would have landed right at its start is a
    // just dodge (world/feel.js), as against a monster.
    m.ghost = (dodging(w) && w.invuln > 0) || w.now < (w.untouchableUntil ?? -9);
    if (m.ghostHit != null && m.ghostHit >= w.now - 1 / 30) {
      if (perfectWindow(w) && justDodge(w, { x: w.duelFoe.body.x })) duel.stats.justs[sideOf(duel, w)] += 1;
      m.ghostHit = null;
    }
  }
}

// Her wake-up roll `dir` (-1 left, 1 right): her own dodge along the floor, facing the other
// fighter, drawn as a tucked roll (render/moves.js wrroll), untouchable all the way.
function wakeRoll(duel, w, dir) {
  const b = w.body;
  b.facing = Math.sign(w.duelFoe.body.x - b.x) || b.facing;
  w.dodgeReadyAt = 0;
  if (!tryDodge(w, { left: dir < 0, right: dir > 0 }, new Set(['ShiftLeft']))) return;
  w.pose.kind = dir === b.facing ? 'wrroll' : 'wrrollback';
  w.invuln = Math.max(w.invuln ?? 0, DODGE.dur);
  // (The tucked roll up from the floor isn't drawn over it: render/duel.js.)
  w.rose = w.now - 1;
  const side = sideOf(duel, w);
  duel.stats.rolls ??= [0, 0];
  duel.stats.rolls[side] += 1;
}

// Knocked away and coming down on her feet (not laid flat), an arrow held steers her a little.
function drift(w, m, input, dt) {
  if (w.reel?.kind !== 'air' || !m || m.flat) return;
  const dir = arrowOf(input);
  if (!dir) return;
  const v = (m.knockVx ?? 0) + dir * RECOVER.accel * dt;
  if (Math.abs(v) <= RECOVER.max || Math.sign(v) !== dir) m.knockVx = v;
}

const withDodge = (input) => ({ ...input, pressed: new Set([...input.pressed, 'ShiftLeft']) });

// The way out (`BREAK`): `w` reeling, her keys `input` (she can't act, but she can break or tech).
// True when she's out and her dodge should come out this tick.
function escape(duel, w, m, input) {
  const r = w.reel;
  if (!r || !m || m.hp <= 0) return false;
  const dodge = dodgePressed(input);
  if (dodge && r.kind === 'air') w.techAt = w.now;
  if (r.kind === 'down' && w.now - r.at <= BREAK.techLate && (dodge || (w.techAt != null && r.at - w.techAt <= BREAK.tech))) {
    release(duel, w, m, 'tech');
    return true;
  }
  // (Caught: grab pressed back in time breaks it, world/grab.js THROW_TECH.)
  if (r.kind === 'held' && input.pressed.has('KeyC')) {
    const o = w === duel.a ? duel.b : duel.a;
    if (o.grab?.phase === 'hold' && o.grab.mob === m && o.now - o.grab.caught <= THROW_TECH.tech) throwTech(duel, w, m, o);
    return false;
  }
  if (!dodge || r.kind === 'held' || r.kind === 'ko') return false;
  if ((w.duelCombo?.hits ?? 0) < BREAK.hits || w.now < (w.breakReadyAt ?? 0)) return false;
  w.breakReadyAt = w.now + BREAK.cool;
  release(duel, w, m, 'break');
  return true;
}

// The throw escape: `w`, caught by `o`, pressed grab back in time. Her hands knock the hold away and
// both bounce apart a short hop, facing each other, a clap of light between them; nobody's hurt and
// nobody's ahead. (The pros' throw tech: both pushed back to a fresh neutral.)
export const TECH = { push: 54, dur: 0.3, stop: 5 / 60, ready: 0.12 };
function throwTech(duel, w, m, o) {
  release(duel, w, m, 'throwtech');
  for (const x of [w, o]) {
    const away = Math.sign(x.body.x - x.duelFoe.body.x) || -x.body.facing;
    const from = outgoing(x);
    cancelMove(x);
    x.body.facing = -away;
    x.body.vx = 0;
    x.lunge = { v: 0, dist: away * TECH.push, since: x.now, until: x.now + TECH.dur * 0.55, air: true };
    x.pose = { from, kind: 'dodgeback', t: TECH.dur, dur: TECH.dur, since: x.now };
    x.basicReadyAt = x.now + TECH.dur * 0.6;
    x.grabReadyAt = x.now + TECH.dur;
    x.dashReadyAt = x.now + TECH.ready;
    x.hitstop = Math.max(x.hitstop ?? 0, TECH.stop);
  }
  const mx = (w.body.x + o.body.x) / 2;
  const my = Math.min(w.body.y, o.body.y) - 26;
  o.fx.push({ kind: 'throwtech', x: mx, y: my, t: 0, dur: 0.42, seed: Math.random() });
  o.juice.push({ type: 'shake', mag: 1.5, dur: 0.12 });
}

// Out of the blow's hold, where she is: her stand-in lets go, and her Dodge, still pressed this tick,
// comes out as her own (world/feel.js tryDodge), in the air or on the floor.
function release(duel, w, m, how) {
  Object.assign(m, { airV: 0, stagger: 0, crumpleT: 0, downT: 0, knockVx: 0, tumble: 0, yank: null, juggleHits: 0, bounced: false, spiked: false, floatT: 0 });
  m.duelFree = true;
  const b = w.body;
  b.onGround = !(m.air > 0);
  b.vx = 0;
  b.vy = 0;
  w.reel = null;
  w.reelEnd = w.now;
  w.techAt = null;
  w.dodgeReadyAt = 0;
  w.airDodged = false;
  const side = sideOf(duel, w);
  duel.stats[how === 'tech' ? 'techs' : how === 'throwtech' ? 'throwTechs' : 'breaks'][side] += 1;
  if (w.duelCombo) w.duelCombo.out = how;
  duel.calls.push({ how, side, at: duel.t, round: duel.round });
  if (how === 'throwtech') return;
  // (A ring of light bursting off her.)
  w.juice.push({ type: 'shockring', x: b.x, y: b.y - (how === 'tech' ? 2 : 22), r0: 6, r1: how === 'tech' ? 28 : 40, thick: 3, flat: how === 'tech' ? 0.3 : 1, life: 0.3, color: '#ffffff' });
}

// The blow that just landed on `w` (her stand-in `m` went from `hpBefore` down to its health now),
// lighter the longer the combo it's part of has run (`COMBO_SCALE`), its number too.
function scaleCombo(w, m, hpBefore) {
  const n = w.reel && w.duelCombo ? w.duelCombo.hits : 0;
  const k = n < COMBO_SCALE.from ? 1 : Math.max(COMBO_SCALE.min, 1 - COMBO_SCALE.per * (n - COMBO_SCALE.from + 1));
  const raw = hpBefore - m.hp;
  if (k < 1 && raw > 0 && m.hp > 0) m.hp = hpBefore - raw * k;
  for (const num of w.duelFoe.numbers) {
    if (num.duelScaled || num.mob !== m.uid) continue;
    num.duelScaled = true;
    const v = Number(String(num.text).replace(/,/g, ''));
    if (k < 1 && Number.isFinite(v)) num.text = String(Math.max(1, Math.round(v * k)));
  }
}

// Standing toe to toe they don't walk into each other: on the floor, two fighters' bodies push
// each other apart, half each. (Not through a dodge, which passes through, nor while either reels
// or is in the air: a jump can cross over.)
// (38: their big heads just touching, never one inside the other, as in every fighting game; the
// combat remake from the pro footage, 2026-12-03. 24, then 30, which still left the heads half
// inside each other on film.)
const BODY_GAP = 38;
function push(a, b) {
  const A = a.body;
  const B = b.body;
  if (!A.onGround || !B.onGround || dodging(a) || dodging(b)) return;
  // (One of them reeling on her feet from a blow: the other can't walk into her. Only her own step
  // in is stopped at the touch; nothing pushes her back off a hit. Lying on the floor or thrown up,
  // either can pass over the other.)
  if (a.reel || b.reel) {
    if (a.reel && b.reel) return;
    const [free, hit] = a.reel ? [B, A] : [A, B];
    const r = (a.reel ?? b.reel).kind;
    if (r === 'down' || r === 'ko' || r === 'air') return;
    const d = free.x - hit.x;
    if (Math.abs(d) < BODY_GAP) free.x = Math.max(8, Math.min(a.map.width - 8, hit.x + (Math.sign(d) || -free.facing) * BODY_GAP));
    return;
  }
  const d = B.x - A.x;
  if (Math.abs(d) >= BODY_GAP) return;
  const side = Math.sign(d) || A.facing;
  const over = (BODY_GAP - Math.abs(d)) / 2;
  const W = a.map.width;
  A.x = Math.max(8, Math.min(W - 8, A.x - side * over));
  B.x = Math.max(8, Math.min(W - 8, B.x + side * over));
  // (Against a wall, the other one gets all of it.)
  if (Math.abs(B.x - A.x) < BODY_GAP) {
    if (A.x <= 8 || A.x >= W - 8) B.x = A.x + side * BODY_GAP;
    else A.x = B.x - side * BODY_GAP;
  }
}
