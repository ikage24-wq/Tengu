// Grabs (2026-12-02; the player: "add grabs also. creative"). Smash's grab game with a DMC flair,
// shared by every job:
//
//   C            grab: a quick reach in front of her (in the air too). Bosses are too big to hold.
//   Z (held one) a knee to it, up to GRAB.pummels times.
//   C again      throw it, the way you hold:
//     forward      the bowling throw: hurled along the floor, bowling over anything in its way.
//     back         the suplex: swung over her shoulder and slammed down behind her, bouncing.
//     up           the sky toss: heaved straight up, high, for her to jump after (Enemy Step on it).
//     down         the pile-driver: slammed into the floor at her feet so it bounces back up to
//                  her waist, ready for another string.
//   In the air, down is a meteor: driven into the floor below like a spike.
//   Hold too long and she throws it forward anyway.
//
// A move that cancels (dodge, jump) lets go of it.

import { playStep } from './melee.js';
import { cancelMove } from './feel.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { strikePose } from '../render/hero.js';
import { moveAt } from '../render/moves.js';
import { wornGear } from '../core/character.js';

// (`reach` 58 to 68, and a short step in, 2026-12-04: the duel lab saw 81% of grabs whiff.)
// (`reachAt` 7 frames, a Smash standing grab's: at 5 it beat every blow up close, 2026-12-04.)
export const GRAB = { reachAt: 0.11, reachEnd: 0.22, reach: 68, hold: 1.8, pummels: 4, pummelGap: 0.26, bowl: 0.7, whiff: 0.3 };
// The throw escape (the combat remake, 2026-12-03, the player picked it): in a duel, the one caught
// can press grab back within `tech` of the catch and both bounce apart (world/duel.js throwTech).
// A throw pressed inside that window waits for its end, as the fighting games' throws hold a few
// frames before they go, so there is a window to break it.
export const THROW_TECH = { tech: 0.22 };
// How fast a held one eases onto the blade's point (s, the time constant): holdAt.
export const HOLD_EASE = 0.04;

const REACH = { move: 'wrgrab', dur: 0.36, step: 10, carry: 0.3, strikes: [] };
const PUMMEL = (m) => ({ move: 'wrpummel', dur: 0.26, strikes: [{ at: 0.45, only: m, sure: true, pct: 28, reach: 60, h: 80, knock: 0, fx: 'wrhit', stop: 0.03 }] });
// Each throw: its pose, when in it she lets go (`at`), and its blow (only ever on the one she holds).
const THROWS = {
  forward: (m) => ({ move: 'wrthrowf', dur: 0.46, strikes: [{ at: 0.42, only: m, sure: true, pct: 120, reach: 80, h: 90, knock: 0, fx: 'wrhitbig', big: true, stop: 0.06, shake: 2 }] }),
  back: (m) => ({ move: 'wrthrowb', dur: 0.56, strikes: [{ at: 0.52, only: m, sure: true, pct: 150, reach: 80, h: 90, knock: 0, fx: 'wrhitbig', big: true, stop: 0.08, shake: 4 }] }),
  up: (m) => ({ move: 'wrthrowu', dur: 0.46, strikes: [{ at: 0.4, only: m, sure: true, pct: 110, reach: 80, h: 90, knock: 0, fx: 'wrhit', stop: 0.05, shake: 1 }] }),
  down: (m) => ({ move: 'wrthrowd', dur: 0.5, strikes: [{ at: 0.48, only: m, sure: true, pct: 140, reach: 80, h: 90, knock: 0, fx: 'wrhitbig', big: true, stop: 0.08, shake: 3 }] }),
};

// (Nor a duel's fighter inside her dodge: world/duel.js.)
// (Petal Flip's stance is no dodge: a grab takes her out of it.)
const grabbable = (m) => m.hp > 0 && !m.def.boss && !m.held && (!m.ghost || m.counter);

// The grab key (C): grab, or with one held, throw it. Returns true when the grab took the press.
export function grabPress(world, intent) {
  const g = world.grab;
  if (world.dead || world.body.rope || world.riding || world.spent) return false;
  if (g?.phase === 'hold') {
    // (Inside the escape window, a duel's throw waits for its end.)
    if (g.mob?.duel && world.now < g.caught + THROW_TECH.tech) {
      g.queued = { ...intent };
      return true;
    }
    return throwIt(world, intent);
  }
  if (g || world.now < (world.grabReadyAt ?? 0)) return true;
  // (It cuts the swing she's in short, like a dodge: grabs are a combo tool.)
  world.strikes = [];
  world.attackTimer = 0;
  world.lockTimer = 0;
  playStep(world, REACH, 100, 'grab');
  world.grab = { phase: 'reach', at: world.now, air: !world.body.onGround };
  return true;
}

// Z while holding one: a knee.
export function grabPummel(world) {
  const g = world.grab;
  if (g?.phase !== 'hold') return false;
  if (g.pummels >= GRAB.pummels || world.now < g.nextPummel) return true;
  g.pummels += 1;
  g.nextPummel = world.now + GRAB.pummelGap;
  playStep(world, PUMMEL(g.mob), 100, 'grabpummel');
  // (The hold waits for her knees.)
  g.until = Math.max(g.until, world.now + 0.6);
  return true;
}

function throwIt(world, intent) {
  const g = world.grab;
  const { body } = world;
  // (The way she faced when she caught it: holding Back mustn't turn her round first.)
  const dir = g.dir ?? body.facing;
  body.facing = dir;
  const back = (intent.left && dir > 0) || (intent.right && dir < 0);
  const kind = intent.up ? 'up' : intent.down ? 'down' : back ? 'back' : 'forward';
  const step = THROWS[kind](g.mob);
  playStep(world, step, 100, `throw${kind}`);
  g.phase = 'throw';
  g.kind = kind;
  g.dir = dir;
  // (Let go just after its blow lands, so the blow's own push never cancels the flight.)
  g.releaseAt = world.now + step.dur * step.strikes[0].at + 0.02;
  return true;
}

// Lets go of whatever she holds (a dodge, a jump, a hit, a rope), dropping it where it is.
export function dropGrab(world) {
  const g = world.grab;
  if (!g) return;
  if (g.mob) g.mob.held = false;
  world.grab = null;
}

// Her blade at a moment of a move: its tip (from her feet) and angle, exactly as it's drawn. Where
// there's no drawing (the tests' and simulations' bare worlds), worked out from the pose's own arm
// and blade angles instead.
function bladeAt(world, kind, progress, dur, dir) {
  try {
    const at = strikePose(world.char.appearance, wornGear(world.char), kind, progress, dur, dir);
    if (at) return at;
  } catch {
    // (no canvas to measure the weapon with)
  }
  const mv = moveAt(kind, progress, dur, { weapon: world.stats.weaponType });
  if (!mv || mv.arm == null || mv.weapon == null) return null;
  const ar = (mv.arm * Math.PI) / 180;
  const wr = (mv.weapon * Math.PI) / 180;
  const hand = [2 + (mv.lunge ?? 0) + Math.sin(ar) * 8.6, -28 - (mv.lift ?? 0) + Math.cos(ar) * 8.6];
  return { tip: [dir * (hand[0] + Math.sin(wr) * 26), hand[1] - Math.cos(wr) * 26], angle: mv.weapon };
}

// Where a held monster hangs: run through on the tip of her blade, wherever the pose has the blade
// (the throws swing it round on the end of it).
function holdAt(world, m, dt) {
  const { body } = world;
  const dir = world.grab.dir ?? body.facing;
  const p = world.pose;
  const at = p ? bladeAt(world, p.kind, 1 - p.t / p.dur, p.dur, dir) : null;
  const mh = m.def.h ?? 30;
  // (Skewered on the point: its middle just out past the tip along the blade, so up over her head
  // it clears her, and the point shows through.)
  const [tx, ty] = at?.tip ?? [dir * 34, -26];
  const a = ((at?.angle ?? 76) * Math.PI) / 180;
  const out = Math.max(0, mh / 2 - 3);
  const x = body.x + tx + Math.sin(a) * dir * out;
  const air = m.y - (body.y + ty - Math.cos(a) * out + mh / 2);
  // (Eased onto the point, never put there: the frame she's caught she's wherever the reach found
  // her, and each new pose (a knee, the throw) starts its blade somewhere else while the drawing
  // eases into it. Put straight on the point, the held one jumped 20-60 px in one frame, a teleport
  // (2026-12-04, the player: "the teleport issue it's still there in some skills";
  // tools/popcheck.mjs). The jump is kept as an offset that dies away over HOLD_EASE.)
  const e = (world.grab.ease ??= { dx: m.x - x, da: (m.air ?? 0) - air, pose: p?.since, x, air });
  if (e.pose !== p?.since) Object.assign(e, { dx: e.dx + e.x - x, da: e.da + e.air - air, pose: p?.since });
  const k = Math.exp(-(dt ?? 1 / 60) / HOLD_EASE);
  e.dx *= k;
  e.da *= k;
  Object.assign(e, { x, air });
  m.x = x + e.dx;
  m.air = Math.max(0, air + e.da);
  m.airV = 0;
  m.knockVx = 0;
  m.stagger = Math.max(m.stagger ?? 0, 0.3);
  m.dir = -dir;
}

const aloftNow = (body) => !body.onGround;

export function tickGrab(world, dt) {
  const g = world.grab;
  // A thrown one bowling along: it bowls over anything it runs into.
  for (const m of world.mobs) if (m.bowl) bowl(world, m);
  if (!g) return;
  const { body, now } = world;
  if (world.dead || body.rope) return dropGrab(world);
  if (g.phase === 'reach') {
    const t = now - g.at;
    if (t >= GRAB.reachAt) {
      const x0 = body.facing > 0 ? body.x : body.x - GRAB.reach;
      const top = body.y - body.h - 10;
      const m = world.mobs.find((m) => {
        if (!grabbable(m)) return false;
        const w = m.def.w ?? 30;
        const mt = m.y - (m.air ?? 0) - (m.def.h ?? 30);
        const mb = m.y - (m.air ?? 0);
        return m.x + w / 2 > x0 && m.x - w / 2 < x0 + GRAB.reach && mb > top && mt < body.y + 6;
      });
      if (m) {
        Object.assign(g, { phase: 'hold', mob: m, dir: body.facing, caught: now, until: now + GRAB.hold, pummels: 0, nextPummel: now + 0.12 });
        m.held = true;
        m.shakeT = Math.max(m.shakeT ?? 0, 0.1);
        world.hitstop = Math.max(world.hitstop, 0.05);
        // (Straight from the reach into the hold, easing out of it: cleared first, the hold had
        // nothing to ease from and her arm jumped. tools/jumpcheck.mjs.)
        playStep(world, { move: 'wrhold', dur: GRAB.hold + 1, carry: 0.5, strikes: [] }, 100, 'grabhold');
      } else if (t >= GRAB.reachEnd) {
        // A miss: a beat to recover, so it's not a free tool.
        world.grab = null;
        world.grabReadyAt = now + 0.25;
        // (In a duel a missed grab is stuck out there a while, open, as Smash's are: grabs were the
        // brain's favourite thing by far (2000 a 60 duels, a miss punished only a quarter of the
        // time), as they cost nothing missed. 2026-12-04, the player: "fix all". GRAB.whiff.)
        if (world.duel) {
          world.lockTimer = Math.max(world.lockTimer ?? 0, GRAB.whiff);
          world.grabLagUntil = now + GRAB.whiff;
          world.attackTimer = Math.max(world.attackTimer ?? 0, GRAB.whiff);
          world.basicReadyAt = Math.max(world.basicReadyAt ?? 0, now + GRAB.whiff);
          world.skillReadyAt = Math.max(world.skillReadyAt ?? 0, now + GRAB.whiff);
          world.dashReadyAt = Math.max(world.dashReadyAt ?? 0, now + GRAB.whiff);
          if (world.pose?.kind === 'wrgrab') world.pose.t = Math.max(world.pose.t, GRAB.whiff);
        }
      }
    }
    return;
  }
  const m = g.mob;
  if (!m || m.hp <= 0) return dropGrab(world);
  // Holding: rooted (in the air, she hangs).
  if (body.onGround) body.vx = 0;
  else world.hangUntil = Math.max(world.hangUntil ?? 0, now + 0.1);
  world.lockTimer = Math.max(world.lockTimer, 0.05);
  body.facing = g.dir;
  if (g.phase === 'hold') {
    holdAt(world, m, dt);
    // (Between knees, back to the hold.)
    if (!world.pose || (world.pose.kind !== 'wrhold' && world.pose.kind !== 'wrpummel')) playStep(world, { move: 'wrhold', dur: g.until - now + 1, carry: 0.5, strikes: [] }, 100, 'grabhold');
    if (g.queued && now >= g.caught + THROW_TECH.tech) throwIt(world, g.queued);
    else if (now >= g.until) throwIt(world, {});
    return;
  }
  // Throwing: hers until she lets go, then it flies.
  if (now < g.releaseAt) {
    holdAt(world, m, dt);
    // (The pile-driver lets go as it hits the floor ahead of her: held on, the rest of the swing
    // dragged it back in to her feet, and it bounced up out of her.)
    if (g.kind === 'down' && !aloftNow(body)) {
      if (m.air > 15) g.wasUp = true;
      else if (g.wasUp && m.air <= 2) g.releaseAt = now;
    }
    if (now < g.releaseAt) return;
  }
  m.held = false;
  world.grab = null;
  world.grabReadyAt = now + 0.15;
  // (In a duel she's free the moment she lets go, as Smash's throws hand the thrower the next move
  // (2026-12-04, the player: "faster grabs"): before, the throw's follow-through held her while
  // the thrown one was already up, 11 to 37 frames, so no throw ever led on to anything.)
  // (Her basic attacks too: the hold plays as one long move and set them ready only past its end, so
  // Z did nothing for ~2 s after every throw but the up one. 2026-12-04, the player: "after throw
  // clicking z does nothing".)
  if (m.duel) {
    cancelMove(world);
    world.basicReadyAt = now;
  }
  // (Off the floor as it goes, so a throw down still has a floor to hit and bounce off.)
  m.air = Math.max(m.air ?? 0, 3);
  const d = g.dir;
  const aloft = !body.onGround;
  // (In a duel a throw lays her flat, as in the fighting games, all but the up throw, which hands
  // her a juggle instead: world/mobs.js tickAir.)
  if (m.duel) m.flat = g.kind !== 'up' && g.kind !== 'down';
  if (g.kind === 'forward') {
    m.knockVx = d * 560;
    m.airV = aloft ? 60 : 160;
    m.bowl = { until: now + GRAB.bowl, dir: d, hit: new Set([m]) };
    m.tumble = d * 10;
  } else if (g.kind === 'back') {
    m.knockVx = -d * 60;
    m.air = Math.max(4, m.air ?? 0);
    m.airV = -900;
    m.spiked = true;
    m.tumble = -d * 8;
  } else if (g.kind === 'up') {
    m.knockVx = 0;
    // (It goes up floating, light, off the throw's own blow, so this is about 250 px up. It was 640,
    // about 360 px: "waaay to high ... reduce it by a little", the player 2026-12-03.)
    m.airV = 500;
    m.airSince = now;
    m.tumble = d * 6;
  } else if (aloft) {
    // The meteor: down from the air.
    m.knockVx = d * 30;
    m.airV = -1100;
    m.spiked = true;
  } else {
    m.knockVx = 0;
    m.airV = -800;
    m.spiked = true;
  }
  m.stagger = Math.max(m.stagger ?? 0, 0.6);
}

// Monster ping-pong (2026-12-02, the player picked it): any monster sent flying hard (a heavy blow,
// or bounced back off a wall) bowls over the ones it runs into, a lighter knock than a throw's, and
// those it hits fly on and can bowl over the next ones in turn. (`by`: what sent it, never hit back.)
// Each step down the chain knocks softer (`fade`, `gen` = steps from her own blow), so it dies out
// after a few monsters (2026-12-04: on a packed map it ran across the whole map and lagged).
export const PING = { speed: 180, time: 0.6, pct: 60, launch: 220, carry: 1.5, hop: 180, fade: 0.55 };
// (`hit`: the monsters this chain has already bowled over, shared down the chain, so in a packed
// group each one takes a single knock-on hit, not one from every monster flying past it.)
export function sendFlying(world, m, by = null, gen = 0, chainSet = null) {
  // (Never a monster: it only flinches, world/mobs.js onlyFlinches.)
  if (!m.duel || m.def.boss || m.held || m.hp <= 0 || Math.abs(m.knockVx ?? 0) < PING.speed) return;
  m.pingGen = gen;
  // (Knocked off its feet: a low, fast arc through the air, which carries it into the next one;
  // along the floor it would scrape to a stop before it got there.)
  // (Lifted off the floor only a little by the blow itself counts as on it.)
  if (!(m.air > 4) && !(m.airV > PING.hop) && !m.def.fly) {
    m.knockVx *= PING.carry;
    m.airV = PING.hop;
  }
  const hit = chainSet ?? new Set();
  hit.add(m);
  if (by) hit.add(by);
  m.bowl = { until: world.now + PING.time, dir: Math.sign(m.knockVx), hit, pct: PING.pct, launch: PING.launch, gen };
}

// A bowled monster: anything it hits takes a hit and is thrown up and on.
// (No freeze and no shake on these: a dozen of them in half a second froze the game, 2026-12-04.)
function bowl(world, m) {
  const b = m.bowl;
  if (world.now > b.until || m.hp <= 0 || (!(m.air > 0) && Math.abs(m.knockVx ?? 0) < 80)) {
    m.bowl = null;
    return;
  }
  const w = (m.def.w ?? 30) / 2;
  for (const o of world.mobs) {
    if (b.hit.has(o) || o.hp <= 0 || o.held) continue;
    const ow = (o.def.w ?? 30) / 2;
    // (Measured on screen, feet to feet: comparing only the height off its own floor hit monsters
    // on every ledge above and below, the whole map's column, 2026-12-04.)
    if (Math.abs(o.x - m.x) > w + ow || Math.abs((o.y - (o.air ?? 0)) - (m.y - (m.air ?? 0))) > 40) continue;
    b.hit.add(o);
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, b.pct ?? 90), world.stats, o.def, world.char.level);
    const soft = PING.fade ** (b.gen ?? 0);
    world.pending.push({ at: world.now, mob: o, miss: false, damage: roll.damage, crit: roll.crit, fromX: m.x - b.dir * 10, knock: 300 * soft, launch: o.def.boss ? 0 : (b.launch ?? 300) * soft, big: true, via: 'blade', weapon: world.stats.weaponType, bowledBy: m, bowlSet: b.hit, gen: (b.gen ?? 0) + 1 });
    world.fx.push({ kind: 'wrhitbig', x: (o.x + m.x) / 2, y: o.y - (o.air ?? 0) - (o.def.h ?? 30) / 2, dir: b.dir, t: 0, dur: 0.3, seed: Math.random() });
  }
}
