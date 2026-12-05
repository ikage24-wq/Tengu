// Whirl Dance, the Thief's fifth hotbar skill (2026-12-05, the player picked it, then "whirl dance
// is a hold down skill"; remade the same day, the player: "she stands in place spinning so fast, and
// throws multiple daggers around her, shes a bit blur'd cuz of how fast she is"): up on the ball of
// her foot she spins on the spot, so fast she's a blur (render/scene.js), for as long as the key is
// held (up to WDANCE.most), throwing daggers out all round her as she turns, to both sides, level
// and up on the slant; each flies out spinning, curves in on a monster or boss near enough (tracking),
// and cuts everything it passes. Let go: one last turn,
// a ring of daggers bursts out all round her at once, and she strikes a pose. A hotbar skill with a
// cooldown (data/skills.js whirldance); its clock is data/whirldance.js, shared with the drawing
// (render/moves.js tfwhirl; render/thief-fx.js the daggers in flight).
import { WDANCE, wdanceDur, wdanceFling, wdanceSpin } from '../data/whirldance.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { groundAt } from './physics.js';
import { outgoing } from './melee.js';

// The thrown daggers: how often one goes, how fast and far they fly (px), where from (up off her
// feet), how many burst out at the end, and how the cuts feel.
export const WD_FEEL = { every: 0.075, speed: 560, range: 180, hand: 26, ring: 10, hs: 10, knock: 30, ringKnock: 160, ringLaunch: 320, seek: 340, turn: 13, turnIn: 0.1, most: 560 };
// The way each one goes, turn and turn about to either side (radians off level, up negative).
const AIMS = [0, -0.42, 0.16, -0.8, -0.18, -1.1, 0.08, -0.6, -0.28, -0.95];

export function startWdance(world, skillId, params) {
  const dur = wdanceDur(WDANCE.rise + WDANCE.tap);
  const s = { skillId, params, dir: world.body.facing < 0 ? -1 : 1, letGo: false, flung: false, next: WDANCE.rise + WDANCE.ramp * 0.45, thrown: 0, knives: [], aimed: new Map() };
  world.wdance = s;
  world.pose = { from: outgoing(world), kind: 'tfwhirl', t: dur, dur, since: world.now, wdance: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = dur - WDANCE.end;
}

const keyHeld = (world, held, skillId) => Boolean(held) && Object.entries(world.char.hotkeys).some(([code, b]) => b?.skill === skillId && held.has(code));

// How fast she's whirling, 0 (still) to 1 (flat out), for the blur (render/scene.js).
export const wdanceSpinning = (world) => {
  const s = world.wdance;
  const pose = world.pose;
  if (!s || pose?.wdance !== s) return 0;
  return Math.min(1, wdanceSpin(pose.dur - pose.t, pose.dur).v / WDANCE.speed);
};

// Every frame (world/world.js): keeps a held dance going, throws, the daggers in flight, the end.
export function tickWdance(world, held, intent = null, dt = 1 / 60) {
  const s = world.wdance;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.wdance === s;
  // (The daggers already out fly on whatever happens to her.)
  fly(world, s, dt);
  if (!mine) {
    if (!s.knives.length) world.wdance = null;
    return;
  }
  const b = world.body;
  const e = pose.dur - pose.t;
  if (!s.letGo) {
    // (Held, the stop kept just out ahead, so it never ends the frame she's still holding it.)
    const need = wdanceDur(e + 0.05);
    if (keyHeld(world, held, s.skillId) && e < WDANCE.most && need > pose.dur) {
      pose.t += need - pose.dur;
      pose.dur = need;
    } else if (!keyHeld(world, held, s.skillId) || e >= WDANCE.most) s.letGo = true;
  }
  world.lockTimer = Math.max(0, pose.t - WDANCE.end);
  // (Rooted: spinning on the spot.)
  if (b.onGround) b.vx = 0;
  const fl = wdanceFling(pose.dur);
  // (Thrown while she's going fast: from partway into the wind-up to partway into the wind-down.)
  while (e >= s.next && s.next < fl - WDANCE.fin * 0.6) {
    s.next += WD_FEEL.every;
    const side = s.thrown % 2 ? -s.dir : s.dir;
    // (Each side gets every height in turn.)
    throwKnife(world, s, side, AIMS[Math.floor(s.thrown / 2) % AIMS.length], false);
    s.thrown++;
  }
  if (!s.flung && e >= fl - 0.02) {
    s.flung = true;
    // The ring: all round her at once, both sides, level and up.
    for (let i = 0; i < WD_FEEL.ring; i++) {
      const u = i / (WD_FEEL.ring - 1);
      const ang = -Math.PI - 0.2 + u * (Math.PI + 0.4);
      throwKnife(world, s, Math.cos(ang) < 0 ? -1 : 1, Math.atan2(Math.sin(ang), Math.abs(Math.cos(ang))), true);
    }
  }
  // From the fling on, walking or jumping ends the pose at once (eased out of).
  if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    return;
  }
  if (pose.t <= 1 / 120 && !s.knives.length) world.wdance = null;
}

// One dagger thrown out from her hands: `side` -1/1, `ang` radians off level (up negative).
// (Fluid, the player 2026-12-05: "thrown daggers needs to be fluid": each one grows in out of her
// hand, flies out fast and slows as it goes, turning over smoothly, and shrinks away as it fades at
// the end of its reach, never popping in or out.)
function throwKnife(world, s, side, ang, ring) {
  const b = world.body;
  const ux = side * Math.cos(ang);
  const uy = Math.sin(ang);
  const k = { x: b.x + ux * 8, y: b.y - WD_FEEL.hand + uy * 8, ux, uy, vx: ux * WD_FEEL.speed, vy: uy * WD_FEEL.speed, gone: 0, age: 0, hit: new Set(), ring, side, spin: Math.atan2(uy, ux) + Math.PI / 2, reach: WD_FEEL.range };
  k.fx = { kind: 'tfknife', x: k.x, y: k.y, dir: side, spin: k.spin, t: 0, dur: 1e6, trail: [], small: true, grow: 0, fade: 0 };
  seek(world, s, k, true);
  world.fx.push(k.fx);
  s.knives.push(k);
}

// Where a monster's middle is (the daggers fly at it).
const middle = (m) => ({ x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2 });
const alive = (m) => m.hp > 0 && !m.dying && !m.held;

// Each dagger picks a monster or boss to fly at (the player 2026-12-05: "the thrown daggers needs to
// have monster or boss tracking"): the nearest within reach, the ones on the side it's thrown to
// first, shared out so they don't all go at one; none in reach, it flies straight out as thrown.
// (Its reach stretches to get there, curving round if it set off the other way.)
function seek(world, s, k, fresh) {
  let best = null;
  let bestScore = Infinity;
  for (const m of world.mobs) {
    if (!alive(m) || k.hit.has(m)) continue;
    const c = middle(m);
    const d = Math.hypot(c.x - k.x, c.y - k.y);
    if (d > WD_FEEL.seek) continue;
    const behind = (c.x - k.x) * k.ux < 0 ? 140 : 0;
    const score = d + behind + 90 * (s.aimed.get(m) ?? 0);
    if (score < bestScore) {
      bestScore = score;
      best = m;
    }
  }
  k.target = best;
  if (!best) return;
  if (fresh) s.aimed.set(best, (s.aimed.get(best) ?? 0) + 1);
  const c = middle(best);
  k.reach = Math.min(WD_FEEL.most, Math.max(k.reach, k.gone + Math.hypot(c.x - k.x, c.y - k.y) * 1.25 + 140));
}

// The daggers in flight: on out, spinning, cutting what they pass, gone at the end of their reach
// (or into the floor).
function fly(world, s, dt) {
  for (const k of s.knives) {
    // (Its monster gone, it looks for another.)
    if (k.target && (!alive(k.target) || !world.mobs.includes(k.target))) seek(world, s, k, false);
    // (Tracking: it sets off the way it was thrown, then curves in on its monster, turning harder as
    // it goes, a smooth arc, never a snap.)
    if (k.target) {
      const c = middle(k.target);
      const want = Math.atan2(c.y - k.y, c.x - k.x);
      const now = Math.atan2(k.uy, k.ux);
      let diff = want - now;
      diff -= Math.round(diff / (2 * Math.PI)) * 2 * Math.PI;
      const most = WD_FEEL.turn * Math.min(1, k.age / WD_FEEL.turnIn) * dt;
      const a = now + Math.max(-most, Math.min(most, diff));
      k.ux = Math.cos(a);
      k.uy = Math.sin(a);
    }
    // (Fast out of her hand, easing off to half speed by the end of its reach; a tracking one keeps
    // most of its pace till it gets there.)
    const sp = WD_FEEL.speed * (1 - (k.target ? 0.25 : 0.5) * Math.min(1, k.gone / k.reach));
    k.vx = k.ux * sp;
    k.vy = k.uy * sp;
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.gone += sp * dt;
    k.age += dt;
    // (Turning end over end at a pace the eye can follow, slowing with it.)
    // (One way round the whole flight, the way it was thrown, so a curving one never jerks.)
    k.spin += (sp / WD_FEEL.speed) * 15 * dt * k.side;
    const end = Math.max(0, (k.gone - k.reach + 54) / 54);
    Object.assign(k.fx, { x: k.x, y: k.y, spin: k.spin, grow: Math.min(1, k.age / 0.07), fade: end * end * (3 - 2 * end) });
    k.fx.trail.push([k.x, k.y]);
    if (k.fx.trail.length > 9) k.fx.trail.shift();
    for (const m of world.mobs) {
      if (k.hit.has(m) || m.hp <= 0 || m.held || m.dying) continue;
      const half = (m.def.w ?? 30) / 2;
      const feet = m.y - (m.air ?? 0);
      const top = feet - (m.def.h ?? 30);
      if (Math.abs(m.x - k.x) > half + 8 || k.y < top - 8 || k.y > feet + 8) continue;
      k.hit.add(m);
      const way = Math.sign(k.vx) || 1;
      const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct * (k.ring ? 2 : 1)), world.stats, m.def, world.char.level);
      const boss = Boolean(m.def.boss);
      world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: m.x - way * 10, knock: boss ? 0 : k.ring ? WD_FEEL.ringKnock : WD_FEEL.knock, launch: boss || !k.ring ? 0 : WD_FEEL.ringLaunch, hs: WD_FEEL.hs, nostop: true, big: k.ring || undefined });
      world.fx.push({ kind: k.ring ? 'tfhitbig' : 'tfhit', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, dir: way, t: 0, dur: 0.5, seed: Math.random() });
      // (Its monster struck, it's spent: it melts away from there.)
      if (m === k.target) {
        k.target = null;
        k.reach = Math.min(k.reach, k.gone + 54);
      }
    }
    if (k.gone >= k.reach || k.y > groundAt(world.map, k.x) - 2 || k.x < 0 || k.x > world.map.width) k.done = true;
  }
  for (const k of s.knives) if (k.done) k.fx.t = k.fx.dur;
  s.knives = s.knives.filter((k) => !k.done);
}
