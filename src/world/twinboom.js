// Twin Boomerang, the Thief's third hotbar skill (2026-12-05, the player picked it: "both daggers
// flung spinning out, cut through, curve back"). She cocks both daggers back and flings them
// together, one overhand, one underhand: they whirl out on two loops, one high, one skimming the
// floor, cross at the far end and come home each along the other's way, cutting everything they
// pass going and coming; she's free to run while they're out (they come home to wherever she is),
// and catches both with a twirl. A hotbar skill with a cooldown (data/skills.js twinboomerang); its
// clock is data/twinboom.js, shared with the drawing (render/moves.js tfboom, tfcatch;
// render/thief-fx.js the daggers). Until they're back she can't attack (combat.js castBlocker) and
// she's drawn empty-handed (render/scene.js `noWeapon`).
import { TWIN, TWIN_HAND_Y, loopAt, loopPoint } from '../data/twinboom.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

// Each cut: a nudge along the way it's flying and a stagger.
export const TWIN_FEEL = { knock: 26, hs: 10, stop: 0.035 };

export function startTwin(world, skillId, params) {
  const dir = world.body.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, away: false, blades: [] };
  world.twin = s;
  world.pose = { from: outgoing(world), kind: 'tfboom', t: TWIN.dur, dur: TWIN.dur, since: world.now, twin: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = TWIN.free;
}

// Whether her daggers are out of her hands.
export const twinAway = (world) => Boolean(world.twin?.away);

const hand = (world) => [world.body.x, world.body.y - TWIN_HAND_Y];

// Every frame (world/world.js): the throw, the loops, the catch.
export function tickTwin(world, intent = null) {
  const s = world.twin;
  if (!s) return;
  const { now } = world;
  const pose = world.pose;
  if (!s.away) {
    // (Knocked out of the throw before letting go: she keeps them.)
    if (!pose || pose.twin !== s) {
      world.twin = null;
      return;
    }
    const e = pose.dur - pose.t;
    world.lockTimer = Math.max(0, TWIN.free - e);
    if (e < TWIN.release) return;
    const [hx, hy] = hand(world);
    Object.assign(s, { away: true, at: now, x0: hx + s.dir * 8, y0: hy });
    // (The high one from her front hand, the low one from her back hand, spinning opposite ways.)
    s.blades = [1, -1].map((side) => {
      const b = { side, x: s.x0, y: s.y0, spin: side > 0 ? 0 : Math.PI, out: new Set(), home: new Set() };
      b.fx = { kind: 'tfdagger', b, x: b.x, y: b.y, side, dir: s.dir, spin: b.spin, t: 0, dur: 1e6, trail: [] };
      world.fx.push(b.fx);
      return b;
    });
  }
  if (pose?.twin === s) {
    const e = pose.dur - pose.t;
    world.lockTimer = Math.max(0, TWIN.free - e);
    if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
      world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: now };
      world.pose = null;
    }
  }
  const e = now - s.at;
  const u = loopAt(e);
  // (Home to wherever she's got to: the loop's middle drifts from where she threw over to her.)
  const [hx, hy] = hand(world);
  const w = u <= 0.5 ? 0 : ((u - 0.5) / 0.5) ** 2 * (3 - 2 * ((u - 0.5) / 0.5));
  const ox = s.x0 + (hx - s.x0) * w;
  const oy = s.y0 + (hy - s.y0) * w;
  for (const b of s.blades) {
    const [dx, dy] = loopPoint(u, b.side, s.dir, s.params.reach);
    const px = b.x;
    b.x = ox + dx;
    b.y = oy + dy;
    b.vx = (b.x - px) * 60;
    b.spin += TWIN.spin * Math.PI * 2 * (1 / 60) * s.dir * b.side;
    Object.assign(b.fx, { x: b.x, y: b.y, spin: b.spin, back: u > 0.5 });
    b.fx.trail.push([b.x, b.y]);
    if (b.fx.trail.length > 7) b.fx.trail.shift();
    cut(world, s, b, u > 0.5);
  }
  if (e >= TWIN.flight || e >= TWIN.late) caught(world, s);
}

// Each monster a dagger passes through takes a cut, once on the way out and once on the way home.
function cut(world, s, b, home) {
  const seen = home ? b.home : b.out;
  for (const m of world.mobs) {
    if (seen.has(m) || m.hp <= 0 || m.held || m.dying) continue;
    const half = (m.def.w ?? 30) / 2;
    const feet = m.y - (m.air ?? 0);
    const top = feet - (m.def.h ?? 30);
    if (Math.abs(m.x - b.x) > TWIN.hitR + half || b.y < top - TWIN.hitR || b.y > feet + TWIN.hitR) continue;
    seen.add(m);
    const along = Math.sign(b.vx) || s.dir;
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: m.x - along * 10, knock: m.def.boss ? 0 : TWIN_FEEL.knock, launch: 0, hs: TWIN_FEEL.hs, stop: TWIN_FEEL.stop });
    world.fx.push({ kind: 'tfhit', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, dir: along, t: 0, dur: 0.5, seed: Math.random() });
  }
}

// Back in her hands: a twirling double catch (free to walk out of it at once).
function caught(world, s) {
  for (const b of s.blades) b.fx.t = b.fx.dur;
  world.twin = null;
  // (Mid another move, they're simply back in her hands.)
  if (world.pose && world.pose.twin !== s) return;
  world.pose = { from: outgoing(world), kind: 'tfcatch', t: TWIN.catchDur, dur: TWIN.catchDur, since: world.now, catch: true };
  world.lockTimer = 0;
  world.attackTimer = 0;
}
