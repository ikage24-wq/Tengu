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
import { spawnMob, AIR_GRAVITY, FLOAT } from './mobs.js';
import { cancelMove, dodging, perfectWindow, justDodge, tryDodge, DODGE, DOUBLE_JUMP, FAST_FALL } from './feel.js';
import { JUMP_SPEED, DUEL_AIR } from './physics.js';
import { DUEL_HOTKEYS } from './duelbrain.js';
import { guardInput, guardSlide } from './guard.js';
import { dashInput, dashTick } from './dash.js';
import { THROW_TECH } from './grab.js';
import { outgoing, warriorSkill, WR_PETAL_CUT, COUNTERS, isSpecial } from './melee.js';

// `hp`: each fighter's health for a round (the duel's own, not her character's); `wins`: rounds to
// take the duel; `intro`/`ko`: the beats before a round starts and after it's won; `gap`: how far
// apart they start; `time`: a round's clock (more HP left wins when it runs out).
// (hp 12000, was 7200, 2026-12-04, the player: "I think dmg is to high to have combos": the best
// combo off a grab took 55% of a bar. Knockback grows with the share lost (world/brawl.js duelGrow),
// so it also keeps her in reach of a combo's next blow for longer.)
export const DUEL = { hp: 12000, wins: 2, intro: 1.4, ko: 2.4, gap: 240, time: 99 };
// (How long free between blows before the next one starts a new combo: a quarter second, enough for
// a dodge to come out.)
const FREE_GAP = 0.25;
// How near the arena's ends a fighter may stand (px).
const EDGE = 30;
const NOTHING = { held: new Set(), pressed: new Set(), locked: false };

// The way out of a combo, Smash's way: no combo breaker (dropped 2026-12-04, the player: "Drop
// combo breaker"; it let her burst out of any combo from its 3rd, later 5th, blow). A combo ends on its
// own: stale moves and knockback growing with damage (world/brawl.js) send her out of reach, her
// steering in the air and her landing tech get her out, and the attacker's drops do the rest.
// - Tech: Dodge pressed `tech` seconds or less before she'd land flat, or right as she does, and she
//   rolls up off the floor instead of lying there.
export const BREAK = { tech: 0.25, techLate: 0.1 };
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
    w.skillAt = null;
    w.zHitAt = null;
    w.counter = null;
    // (A fresh round, a fresh stale-move queue: world/brawl.js duelStale.)
    w.staleQ = null;
    w.staleSeen = null;
    w.spent = null;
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
// Laid flat by her last blow (`m.flat`), she comes down onto her back: the turn she's drawn at
// (`r.turn`, render/duel.js) spins with the blow on the way up, and on the way down is steered so
// she touches down lying exactly as the floor pose lays her (render/town.js drawFallen, a quarter
// turn back from her facing), never on her head, drawn tumbling above the floor through the
// bounce, or snapping flat after. (The player 2026-12-04, a launch landing upside down: "check why
// she falls above ground".) Each tick it works out how long she has left to the floor and turns
// at the rate that lands her there on the lying angle nearest where her spin would take her.
const TAU = Math.PI * 2;
function layTurn(r, m, facing, kind) {
  const dt = 1 / 60;
  if (kind !== 'air' || !m.flat) {
    r.turn = r.layTo = null;
    r.laid = false;
    r.airV = null;
    r.lay = 0;
    return;
  }
  const spin = (m.tumble ?? 0) * (m.fallDir ?? 1);
  // (A blow sending her up again, gravity alone only ever slows her: she's off on a new arc.)
  if (r.airV != null && m.airV > r.airV + 40) {
    r.laid = false;
    r.layTo = null;
  }
  r.airV = m.airV;
  const a = r.turn ?? 0;
  const lie = (-facing * Math.PI) / 2;
  // (Touched down and bouncing: lying.)
  if (r.laid || (m.bounced && !(m.air > 0))) {
    r.laid = true;
    r.turn = r.layTo ?? lie + TAU * Math.round((a - lie) / TAU);
    r.layTo = r.turn;
    r.lay = 1;
    return;
  }
  if (!(m.airV < 0)) {
    // Going up: turning with the blow's spin, or leaning back from it.
    r.turn = spin ? a + spin * dt : a + (-facing * 0.45 - a) * Math.min(1, 10 * dt);
    r.layTo = null;
    r.lay = Math.max(0, (r.lay ?? 0) - 5 * dt);
    return;
  }
  // Coming down: the time left to the floor.
  const g = AIR_GRAVITY * (m.floatT > 0 ? FLOAT.gravity : 1);
  const h = Math.max(0, m.air ?? 0);
  const left = Math.max(dt, (m.airV + Math.sqrt(m.airV * m.airV + 2 * g * h)) / g);
  if (r.layTo == null) {
    // (The lying angle nearest where her spin would have her at the floor, never back against it.)
    let to = lie + TAU * Math.round((a + spin * left - lie) / TAU);
    if (spin > 0 && to < a) to += TAU;
    if (spin < 0 && to > a) to -= TAU;
    r.layTo = to;
  } else r.layTo = lie + TAU * Math.round((r.layTo - lie) / TAU);
  r.turn = a + ((r.layTo - a) * dt) / left;
  // (And how far she's drawn moved over to where the floor pose has her body, 0 to 1 by the floor.)
  r.lay = (r.lay ?? 0) + ((1 - (r.lay ?? 0)) * dt) / left;
}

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
  // (Jump pressed over her head: a footstool off it, world/duel.js footstool.)
  inputA = footstool(duel, a, b, inputA, fight);
  inputB = footstool(duel, b, a, inputB, fight);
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
  push(a, b, dt);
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

// (The duel's skills: the four specials, world/melee.js SPECIALS.)
const DUEL_SKILLS = { has: (key) => isSpecial(key) };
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
  // (No dim at a skill's start since 2026-12-04, the player: "no screen shake slowdown or darkening
  // the screen". The blade's glint above announces the big ones.)
}

function endRound(duel, winner) {
  duel.phase = 'ko';
  duel.t = 0;
  if (winner >= 0) duel.score[winner] += 1;
  duel.stats.rounds.push({ winner, hp: [duel.a.duelHp, duel.b.duelHp], time: DUEL.time - duel.clock });
  if (duel.score.some((s) => s >= DUEL.wins)) duel.winner = duel.score[0] > duel.score[1] ? 0 : 1;
  // (No long freeze or slow motion on the round's last blow since 2026-12-04, the player: "no screen
  // shake slowdown or darkening the screen".)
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
      // (The pose she was hit out of, for the drawing to ease out of into her reaction: snapped, a
      // blow landing on her mid-lunge jumped her body back 20-30 px in one frame. render/duel.js.)
      const from = outgoing(w);
      cancelMove(w);
      w.dodge = null;
      w.reel = { since: w.now, spin: 0, from };
      // (Hit out of the spent fall after a missed Skylark: free again, as in Smash.)
      w.spent = null;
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
    // (Held out on the blade's point, still inside the arena's ends: held out past them, she was
    // put back inside the frame she was let go, a 28 px jump. tools/popcheck.mjs.)
    if (m.held) m.x = Math.max(EDGE, Math.min(w.map.width - EDGE, m.x));
    b.x = m.x;
    b.y = m.y - Math.max(0, m.air ?? 0);
    b.vx = 0;
    b.vy = 0;
    b.onGround = !(m.air > 0);
    // (Facing the one who hit her. Not once she's lying, or laid flat on her way down: she's drawn
    // turned about her feet then, so a turn flipped her whole body over to the far side of them in
    // one frame, a jump of a body's length. 2026-12-04, the player: "when she falls she teleports",
    // the other fighter's Rising Edge crossing over her as she lay in the air.)
    const lying = kind === 'down' || kind === 'ko' || (kind === 'air' && m.flat);
    if (!lying) b.facing = Math.sign(w.duelFoe.body.x - b.x) || b.facing;
    layTurn(r, m, b.facing, kind);
    m.ghost = false;
  } else {
    // (Back on her feet from lying down: the drawing has her get up, render/duel.js; or, an arrow
    // held, she rolls that way instead.)
    const rising = w.reel && (w.reel.kind === 'down' || w.reel.kind === 'ko');
    if (rising) w.rose = w.now;
    if (w.reel) w.reelEnd = w.now;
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
    // (Or a blow caught in Petal Flip's stance: she answers it. counterCatch below.)
    if (m.ghostHit != null && m.ghostHit >= w.now - 1 / 30) {
      if (m.counter) counterCatch(duel, w);
      else if (perfectWindow(w) && justDodge(w, { x: w.duelFoe.body.x })) duel.stats.justs[sideOf(duel, w)] += 1;
      m.ghostHit = null;
    }
    const c = w.counter;
    m.counter = Boolean(c && COUNTERS[w.stepKey] && w.pose?.kind === COUNTERS[w.stepKey].stance && w.now >= c.from && w.now <= c.until);
    m.ghost = (dodging(w) && w.invuln > 0) || w.now < (w.untouchableUntil ?? -9) || m.counter;
  }
}

// A blow caught in Petal Flip's stance (world/melee.js wrpetal): the other's move loses whatever of
// it was still to land, both freeze a beat on the catch, and she darts in (up to `dart` px, her body
// stopping at the other's) with the petal up-cut.
export const PETAL_CATCH = { stop: 0.12, dart: 110 };
function counterCatch(duel, w) {
  const f = w.duelFoe;
  const dir = Math.sign(f.body.x - w.body.x) || w.body.facing;
  const power = w.counter?.power ?? 100;
  f.strikes.length = 0;
  for (const o of [w, f]) o.hitstop = Math.max(o.hitstop ?? 0, PETAL_CATCH.stop);
  // (Petal Flip's stance caught it: its answer darts in.)
  const id = COUNTERS[w.stepKey]?.id ?? 'wrpetal';
  const answer = WR_PETAL_CUT;
  cancelMove(w);
  w.counter = null;
  w.body.facing = dir;
  warriorSkill(w, id, power, { ...answer, step: Math.min(PETAL_CATCH.dart, Math.max(0, Math.abs(f.body.x - w.body.x) - BODY_GAP + 6)) });
  w.fx.push({ kind: 'wrpetalcatch', x: w.body.x + dir * 14, y: w.body.y - 34, dir, t: 0, dur: 0.55, seed: Math.random() });
  const st = duel.stats;
  st.counters ??= [0, 0];
  st.counters[sideOf(duel, w)] += 1;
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

// The way out (`BREAK`): `w` reeling, her keys `input` (she can't act, but she can tech a landing or
// a throw).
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
  return false;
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
    // (The push starts once the freeze is over: started at once, its first frame's 10 px jumped and
    // then froze, a pop. tools/popcheck.mjs.)
    x.lunge = { v: 0, dist: away * TECH.push, since: x.now + TECH.stop, until: x.now + TECH.stop + TECH.dur * 0.55, air: true };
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

// The footstool (2026-12-04, the player: "I meant jump on her head like super smash ultimate"):
// coming down from a jump onto the other fighter's head bounces her up off it on its own (see
// below), a full jump that doesn't use up her second one; the one stood on is squashed into a crouch a beat if she's on the floor
// (her guard knocked down with it), or driven down to it if she's in the air, unable to act either
// way for `FOOT.lock` s. No damage: an opening, Smash's footstool. `reach`: how far off her middle
// (px), `head`: her head's top over her feet, `over`/`under`: how far above or below it her feet
// may be.
// (`up`: the bounce as a share of a jump's speed, so from her head it peaks about as high as a jump
// from the floor: a whole one left the camera.)
// Automatic (the player 2026-12-04: "the footstool should just be automatic when falling from a
// jump"): coming down from a jump onto her head, her feet touching it (in the window, or gone past it
// this frame) bounce her off it with no key, every time (then: "i dont want to fall down and clip
// the other player to the right or left"): never dropped through her and slid out to a side. Its
// reach is the bodies' gap, so any fall that would come down inside her lands on her head instead;
// clearing her (a jump right over) still lands on her far side. Not out of an air move.
// Smash Ultimate's own rules (2026-12-04, from the combat study's reading of SmashWiki's footstool
// page): on the floor it only "briefly freezes" the one stood on (`ground` s, shorter than `lock`, her
// lock driven down out of the air); it never cancels a move of hers already going (she keeps
// swinging, so an up swing timed under a falling jump beats it); and none for `after` s once her own
// attack's over (Ultimate's 16 frames), so an air move doesn't flow straight into one.
export const FOOT = { head: 40, over: 7, under: 14, lock: 0.32, ground: 0.2, after: 16 / 60, up: 0.78, hop: 0.5, off: 170 };
function footstool(duel, w, other, input, fight) {
  const B = w.body;
  const O = other.body;
  const lastY = w.stoolY ?? B.y;
  w.stoolY = B.y;
  if (w.attackTimer > 0) w.stoolAfter = w.now + FOOT.after;
  // (One real footstool a time in the air: falling straight back onto her head, she bounced there for
  // good, and each bounce squashed the one under her: a lock with no way out, 2026-12-04, found by the
  // AI beating a dummy that stood still. Until a landing, coming down on her head again is only a
  // small hop off it to her own side: still never dropped through her, nothing done to her, and she
  // comes down clear beside her rather than bouncing up there for good.)
  if (B.onGround) w.stoolAir = false;
  if (!fight || w.reel || other.reel || w.grab || dodging(other)) return input;
  if (B.onGround || B.vy <= 0 || w.attackTimer > 0 || w.lockTimer > 0 || w.now < (w.stoolAfter ?? -9) || Math.abs(B.x - O.x) >= BODY_GAP) return input;
  const top = O.y - FOOT.head;
  if (B.y < top - FOOT.over || lastY > top + FOOT.under) return input;
  const now = w.now;
  // Up off her head.
  const again = w.stoolAir;
  w.stoolAir = true;
  const from = outgoing(w);
  cancelMove(w);
  B.y = top;
  B.vy = -JUMP_SPEED * DUEL_AIR.jump * FOOT.up * Math.sqrt((w.stats?.jump ?? 100) / 100);
  B.fastFall = false;
  w.airUsed = null;
  w.airMove = false;
  w.hopRising = false;
  w.pose = { from, kind: 'wrairjump', t: DOUBLE_JUMP.flip, dur: DOUBLE_JUMP.flip, since: now, look: true };
  if (again) {
    const side = Math.sign(B.x - O.x) || -(B.facing || 1);
    B.vy *= FOOT.hop;
    B.vx = side * FOOT.off;
    return input;
  }
  // The one stood on: squashed down where she stands, or driven down out of the air; mid-swing,
  // her move goes on.
  // (A swing: a move of hers playing, not a landing's lag or being squashed by the last one.)
  const swinging = other.attackTimer > 0 && Boolean(other.pose) && !/land/.test(other.pose.kind) && other.now - (other.stooledAt ?? -9) > FOOT.lock;
  other.stooledAt = other.now;
  if (swinging) {
    // (Nothing to her.)
  } else if (O.onGround) {
    const was = outgoing(other);
    cancelMove(other);
    other.guard = null;
    other.lockTimer = Math.max(other.lockTimer ?? 0, FOOT.ground);
    other.attackTimer = Math.max(other.attackTimer ?? 0, FOOT.ground);
    other.basicReadyAt = Math.max(other.basicReadyAt ?? 0, other.now + FOOT.ground);
    other.pose = { from: was, kind: 'wrland', t: FOOT.ground, dur: FOOT.ground, since: other.now };
  } else {
    cancelMove(other);
    other.guard = null;
    other.lockTimer = Math.max(other.lockTimer ?? 0, FOOT.lock);
    other.attackTimer = Math.max(other.attackTimer ?? 0, FOOT.lock);
    other.basicReadyAt = Math.max(other.basicReadyAt ?? 0, other.now + FOOT.lock);
    O.vy = Math.max(O.vy, FAST_FALL.speed);
    O.fastFall = true;
  }
  w.fx.push({ kind: 'puff', x: O.x, y: top + 2, dir: 0, n: 3, size: 0.55, t: 0, dur: 0.5, seed: Math.random() });
  w.fx.push({ kind: 'airring', x: B.x, y: B.y + 2, side: sideOf(duel, w), t: 0, dur: 0.42, seed: Math.random() });
  duel.stats.stools ??= [0, 0];
  duel.stats.stools[sideOf(duel, w)] += 1;
  return input;
}

// Standing toe to toe they don't walk through each other, but never stop dead either (2026-12-04,
// the player: "they body block each other ... right now feels restrictive", then "not pass each
// other"): on the floor each body keeps the other `BODY_GAP` off, and walking into her pushes her
// back along the floor at a slowed walk, as the fighting games' pushboxes do. An overlap is eased out
// (`SEP` px/s at most), never snapped. In the air there's no body: a jump sails over her, and landing
// past her middle she comes down on her far side (a cross-up), slid out of her. Not through a dodge,
// which passes through.
// (38: their big heads just touching, never one inside the other, as in every fighting game; the
// combat remake from the pro footage, 2026-12-03. 24, then 30, which still left the heads half
// inside each other on film.)
const BODY_GAP = 38;
// How fast an overlap is eased out (px/s), and the share of it the one walking in takes (the rest
// pushes the other back).
const SEP = 330;
const PUSHER = 0.35;
function push(a, b, dt) {
  const A = a.body;
  const B = b.body;
  if (!A.onGround || !B.onGround || dodging(a) || dodging(b)) return;
  const W = a.map.width;
  const d = B.x - A.x;
  const over = BODY_GAP - Math.abs(d);
  if (over <= 0) return;
  // (Right on top of her: out the way she was going.)
  const side = Math.sign(d) || Math.sign(A.vx - B.vx) || A.facing;
  const step = Math.min(over, Math.max(SEP * dt, over > BODY_GAP * 0.75 ? over * 0.25 : 0));
  // (One of them reeling on her feet from a blow: the other can't walk into her, and nothing pushes
  // her back off a hit. Lying on the floor or thrown up, either can pass over the other.)
  let shareA;
  if (a.reel || b.reel) {
    if (a.reel && b.reel) return;
    const r = (a.reel ?? b.reel).kind;
    if (r === 'down' || r === 'ko' || r === 'air') return;
    shareA = a.reel ? 0 : 1;
  } else {
    // (The one walking in pushes: she takes `PUSHER` of it, the other is pushed back the rest.)
    const inA = A.vx * side;
    const inB = -B.vx * side;
    shareA = inA > inB + 5 ? PUSHER : inB > inA + 5 ? 1 - PUSHER : 0.5;
  }
  let nA = A.x - side * step * shareA;
  let nB = B.x + side * step * (1 - shareA);
  // (Against a wall, the other one gets all of it.)
  if (nA < 8 || nA > W - 8) {
    nA = Math.max(8, Math.min(W - 8, nA));
    nB = nA + side * (Math.abs(d) + step);
  } else if (nB < 8 || nB > W - 8) {
    nB = Math.max(8, Math.min(W - 8, nB));
    nA = nB - side * (Math.abs(d) + step);
  }
  A.x = Math.max(8, Math.min(W - 8, nA));
  B.x = Math.max(8, Math.min(W - 8, nB));
}
