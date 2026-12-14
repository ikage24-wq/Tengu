// Bull Rush, the Warrior's charge (2026-12-04, the player picked it, then: hold to keep going, the
// monsters pile up and get flung off at the end, a wall or a boss crashes them into it and bounces
// her back). A hotbar skill with a cooldown (data/skills.js bullrush); its clock is data/rush.js,
// shared with the drawing (render/moves.js wrbull, wrbullfling, wrbullbonk).
//
// She scrapes the floor twice, then charges on her own feet (world/world.js runs her body at RUSH
// speed, so slopes, ledges and walls work as walking does). Every monster in her way is cut once
// and scooped up onto her blade, carried along in a wobbly pile in front of her (held: no turn of
// its own, no blows of its own). Let go (or after RUSH.most) and she skids and heaves the pile off,
// flying. A wall, a boss in her way or a ledge's edge ends it at once: a wall or a boss crushes the
// pile into it with a big hit and she bounces back off it, seeing stars.
import { RUSH, rushDur } from '../data/rush.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

// How the blows push. (The crash pops them back off the wall toward her; the boss is never moved.)
export const RUSH_FEEL = { scoopHs: 22, flingKnock: 560, flingLaunch: 260, flingUp: 40, crashKnock: 150, crashLaunch: 180, crashStop: 0.07, flingStop: 0.04 };

export function startRush(world, skillId, params) {
  const dir = world.body.facing < 0 ? -1 : 1;
  const r = { skillId, params, dir, since: world.now, letGo: false, run: false, phase: 'wind', pile: [], puffAt: 0, scrapes: 0 };
  world.rush = r;
  const dur = rushDur(RUSH.tap);
  world.pose = { from: outgoing(world), kind: 'wrbull', t: dur, dur, since: world.now, rush: r };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = dur;
}

const keyHeld = (world, held, skillId) => Object.entries(world.char.hotkeys).some(([code, b]) => b?.skill === skillId && held.has(code));

// Every frame, before she moves (world/world.js): the hold, the clock, the end of the charge.
export function tickRush(world, held, intent = null) {
  const r = world.rush;
  if (!r) return;
  const pose = world.pose;
  // (Cut short: knocked out of it. The pile drops where it is.)
  if (!pose || pose.rush !== r) {
    endRush(world);
    return;
  }
  const e = world.now - r.since;
  if (r.phase === 'wind' || r.phase === 'run') {
    if (!r.letGo) {
      if (keyHeld(world, held, r.skillId) && e - RUSH.wind < RUSH.most) {
        const need = rushDur(Math.max(RUSH.tap, e - RUSH.wind + 0.05));
        if (need > pose.dur) {
          pose.t += need - pose.dur;
          pose.dur = need;
        }
      } else r.letGo = true;
    }
    world.lockTimer = pose.t + 0.1;
    // Scraping the floor with her back foot, twice: a puff of dust each time.
    const scrape = Math.floor((e / RUSH.wind) * 2 + 0.35);
    if (r.phase === 'wind' && scrape > r.scrapes && r.scrapes < 2) {
      r.scrapes = scrape;
      world.fx.push({ kind: 'wrsplash', x: world.body.x - r.dir * 10, y: world.body.y, dir: -r.dir, size: 0.7, t: 0, dur: 0.45, seed: Math.random() });
    }
    if (e >= RUSH.wind && r.phase === 'wind') r.phase = 'run';
    r.run = r.phase === 'run';
    // Let go (and past a tap's run), or run out: the fling, at once. (Its pose never runs out
    // first, or the pile just dropped.)
    if (r.run && r.letGo && e - RUSH.wind >= RUSH.tap) return fling(world, r);
    if (pose.t < 0.1) {
      pose.dur += 0.1 - pose.t;
      pose.t = 0.1;
    }
    return;
  }
  // The fling or the crash: she can act again partway in; walking or jumping then ends it at once
  // (eased out of), never sliding along under a standing pose (as Whirligig's settle).
  world.lockTimer = Math.max(0, pose.t - (pose.dur - pose.free));
  world.recoverAt = world.now + world.lockTimer;
  if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    endRush(world);
    return;
  }
  if (pose.t <= 1 / 120) endRush(world);
}

// Her run speed now (px a second), easing up to RUSH.speed.
export function rushSpeed(world) {
  const r = world.rush;
  if (!r?.run) return 0;
  const u = Math.min(1, (world.now - r.since - RUSH.wind) / RUSH.ramp);
  return RUSH.speed * (0.35 + 0.65 * u * (2 - u));
}

// Every frame, once she has moved (world/world.js): what she ran into, the pile carried along.
export function rushAfter(world, wasX, dt) {
  const r = world.rush;
  if (!r) return;
  const b = world.body;
  b.facing = r.dir;
  if (r.run) {
    const moved = (b.x - wasX) * r.dir;
    const ran = world.now - r.since - RUSH.wind;
    // (Off a ledge: the charge ends as she drops, the pile flung off. Not over a bump at speed: only
    // once she's been off the floor a moment.)
    r.airT = b.onGround ? 0 : (r.airT ?? 0) + dt;
    if (r.airT > 0.1) return fling(world, r), placePile(world, r);
    // A wall (she got nowhere this frame), or the map's edge.
    if (ran > 0.06 && moved < rushSpeed(world) * dt * 0.3) return crash(world, r, null), placePile(world, r);
    // A boss (or anything too big to scoop) square in her way.
    const front = b.x + r.dir * (b.w / 2);
    for (const m of world.mobs) {
      if (m.hp <= 0 || m.held || !m.def.boss || !sameFloor(b, m)) continue;
      const gap = (m.x - front) * r.dir - (m.def.w ?? 60) / 2;
      if (gap < 4 && gap > -(m.def.w ?? 60)) return crash(world, r, m), placePile(world, r);
    }
    // Scooping up what's in her way.
    for (const m of world.mobs) {
      if (r.pile.length >= Math.min(RUSH.pile, r.params.targets ?? RUSH.pile)) break;
      if (m.hp <= 0 || m.held || m.dying || m.def.boss || !sameFloor(b, m)) continue;
      const ahead = (m.x - b.x) * r.dir;
      if (ahead < -4 || ahead > b.w / 2 + 16 + (m.def.w ?? 30) / 2) continue;
      m.held = true;
      m.airV = 0;
      m.knockVx = 0;
      r.pile.push(m);
      blow(world, m, r.params.pct, { fromX: b.x, knock: 0, hs: RUSH_FEEL.scoopHs, stop: 0 });
      world.fx.push({ kind: 'wrhit', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: r.dir, t: 0, dur: 0.25, seed: Math.random() });
    }
    // Dust kicked up behind her running feet.
    if (world.now >= r.puffAt) {
      r.puffAt = world.now + 0.11;
      world.fx.push({ kind: 'wrsplash', x: b.x - r.dir * 8, y: b.y, dir: -r.dir, size: 0.6, t: 0, dur: 0.4, seed: Math.random() });
    }
  }
  placePile(world, r);
}

// (On her floor: feet about level with hers, a monster up in the air too.)
const sameFloor = (b, m) => Math.abs(m.y - b.y) < 30 && (m.air ?? 0) < 60;

// The pile, pushed along on her blade out in front of her: all of them bunched together on the
// floor, overlapping, each nudged a little off the others (never stacked into a tower, the player:
// "shouldnt stack monsters it might look weird on some, just put them on each other"), bouncing
// a little with her steps.
const CLUMP = [0, 7, -5, 12, -9, 4];
function placePile(world, r) {
  const b = world.body;
  const ran = world.now - r.since - RUSH.wind;
  const step = r.run ? Math.abs(Math.sin(ran * RUSH.stride * Math.PI)) : 0;
  const wide = r.pile.reduce((w, m) => Math.max(w, (m.def.w ?? 30) / 2), 0);
  r.pile.forEach((m, i) => {
    m.x = b.x + r.dir * (b.w / 2 + 8 + wide + CLUMP[i % CLUMP.length]);
    m.y = b.y;
    // (Each bobs on its own beat, so the bunch jostles rather than moving as one block.)
    m.air = 2 + 3 * step * (i % 2 ? 0.6 : 1);
    m.facing = -r.dir;
  });
}

function blow(world, m, pct, extra) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, ...extra });
}

const letGoOf = (r) => {
  for (const m of r.pile) m.held = false;
  const pile = r.pile;
  r.pile = [];
  return pile;
};

// Let go, or run out: she skids to a stop and heaves the whole pile off, flying on ahead.
function fling(world, r) {
  r.run = false;
  r.phase = 'fling';
  const b = world.body;
  // (Heels dug in: she skids only a little way, the pile flying on.)
  b.vx *= 0.3;
  // (Flung together: the bunch never bowls itself over, world/grab.js sendFlying, or the one at
  // the back was knocked flying back past her.)
  const pile = letGoOf(r);
  const together = new Set(pile);
  pile.forEach((m, i) => {
    blow(world, m, r.params.finPct ?? r.params.pct, { bowlSet: together, fromX: b.x - r.dir * 20, knock: RUSH_FEEL.flingKnock + 30 * i, launch: RUSH_FEEL.flingLaunch + RUSH_FEEL.flingUp * (i % 3), big: true, stop: RUSH_FEEL.flingStop });
    world.fx.push({ kind: 'wrhitbig', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: r.dir, t: 0, dur: 0.3, seed: Math.random() });
  });
  world.fx.push({ kind: 'wrsplash', x: b.x + r.dir * 6, y: b.y, dir: r.dir, size: 1.6, t: 0, dur: 0.65, seed: Math.random() });
  world.pose = { from: outgoing(world), kind: 'wrbullfling', t: RUSH.fling, dur: RUSH.fling, since: world.now, rush: r, free: RUSH.flingFree };
  world.lockTimer = RUSH.flingFree;
  world.recoverAt = world.now + RUSH.flingFree;
}

// Into a wall or a boss: the pile crushed into it (a big hit), popped back off it; the boss hit
// too; and she bounces back off it, dizzy.
function crash(world, r, boss) {
  r.run = false;
  r.phase = 'bonk';
  const b = world.body;
  // (Stopped dead: nothing of the run carries on into the wall.)
  b.vx = 0;
  const wallX = boss ? boss.x - r.dir * (boss.def.w ?? 60) / 2 : b.x + r.dir * (b.w / 2 + 6);
  const pile = letGoOf(r);
  const together = new Set(pile);
  pile.forEach((m) => {
    blow(world, m, r.params.crashPct ?? r.params.pct, { bowlSet: together, fromX: wallX + r.dir * 40, knock: RUSH_FEEL.crashKnock, launch: RUSH_FEEL.crashLaunch, big: true, stop: RUSH_FEEL.crashStop });
    world.fx.push({ kind: 'wrhitbig', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: -r.dir, t: 0, dur: 0.3, seed: Math.random() });
  });
  if (boss) blow(world, boss, r.params.crashPct ?? r.params.pct, { fromX: b.x, knock: 0, big: true, stop: RUSH_FEEL.crashStop });
  world.fx.push({ kind: 'wrsplash', wall: true, x: wallX, y: b.y - 24, dir: -r.dir, size: 1.3, t: 0, dur: 0.5, seed: Math.random() });
  // Bounced back off it, eased out (an arc up and down: render/moves.js wrbullbonk).
  world.lunge = { v: 0, dist: -r.dir * RUSH.bounce, since: world.now, until: world.now + 0.36 };
  world.pose = { from: outgoing(world), kind: 'wrbullbonk', t: RUSH.bonk, dur: RUSH.bonk, since: world.now, rush: r, free: RUSH.bonkFree };
  world.lockTimer = RUSH.bonkFree;
  world.recoverAt = world.now + RUSH.bonkFree;
}

export function endRush(world) {
  const r = world.rush;
  if (!r) return;
  // (Anything still on her blade drops where it is.)
  for (const m of letGoOf(r)) m.airV = 0;
  world.rush = null;
}
