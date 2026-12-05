// Flash Storm, the Thief's second hotbar skill (2026-12-05, the player picked it): she crouches
// with her daggers crossed, eyes shut, and blinks out in a puff of her smoke; a storm of quick cuts
// flashes in on everything round the middle of them, each one a shadow of her there for a blink,
// from a different side (some from above); she comes back in the middle of them, low with both
// blades out wide, and slowly slides them home: on the click every one of them is cut at once and
// popped up. Untouchable while she is gone. Its clock is data/flashstorm.js, shared with the drawing
// (render/moves.js tfstorm).
import { FLASH } from '../data/flashstorm.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// The storm's cuts: a nudge and a stagger each, so they stay in it; the click pops them up.
export const FLASH_FEEL = { knock: 6, hs: 8, lastKnock: 60, lastLaunch: 300 };
// The shadows' cuts: a move of her own and the moment in it that cuts (render/moves.js).
const SHADOW_CUTS = [['tfcut', 0.36], ['tfrise', 0.38], ['tfcut', 0.64], ['tfrise', 0.66]];
const SHADOW_AIR = [['tfaira', 0.34], ['tfairb', 0.34]];

const live = (m) => m.hp > 0 && !m.held && !m.dying;
const rnd = (seed, i) => {
  const v = Math.sin(seed * 9301 + i * 49.297) * 233280;
  return v - Math.floor(v);
};

export function startFlash(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const ahead = world.mobs.filter((m) => live(m) && (m.x - b.x) * dir > -10 && Math.abs(m.x - b.x) <= FLASH.look && Math.abs(m.y - b.y) < 90);
  ahead.sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x));
  // (The storm's middle: the middle of the group ahead (no further than she looks), or a little
  // ahead with nobody there; never where there is no floor to come back to.)
  const near = ahead.filter((m) => Math.abs(m.x - ahead[0].x) <= FLASH.radius * 1.4);
  let cx = near.length ? near.reduce((t, m) => t + m.x, 0) / near.length : b.x + dir * FLASH.ahead;
  cx = Math.max(20, Math.min(world.map.width - 20, cx));
  const floor = footingAt(world.map, cx, b.y - 4).y;
  if (Math.abs(floor - b.y) > 24) cx = b.x;
  const s = { skillId, params, dir, at: world.now, from: { x: b.x, y: b.y }, cx, y: Math.abs(floor - b.y) > 24 ? b.y : floor, gone: false, back: false, clicked: false, cut: 0, seed: Math.random() };
  world.flash = s;
  world.pose = { from: outgoing(world), kind: 'tfstorm', t: FLASH.dur, dur: FLASH.dur, since: world.now, flash: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = FLASH.click;
  world.invuln = Math.max(world.invuln ?? 0, FLASH.appear + 0.1);
}

// Every frame (world/world.js): gone, the storm, back, and the click.
export function tickFlash(world, intent = null) {
  const s = world.flash;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.flash === s;
  const e = world.now - s.at;
  const b = world.body;
  // (Knocked out of it before she goes: she just stops. Once she's gone it plays out.)
  if (!mine && !s.gone) {
    world.flash = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, FLASH.click - e);
  if (!s.gone && e >= FLASH.vanish) {
    s.gone = true;
    world.fx.push({ kind: 'tfpoof', x: b.x, y: b.y - 22, t: 0, dur: 0.5, seed: Math.random() });
    world.vanish = { since: world.now, until: s.at + FLASH.appear };
  }
  if (s.gone && !s.back) {
    // (Held where she will come back while she's gone: the camera drifts on over to it.)
    Object.assign(b, { x: s.cx, y: s.y, vx: 0, vy: 0, onGround: true, rope: null });
    const t0 = FLASH.vanish + 0.06;
    const span = FLASH.appear - 0.08 - t0;
    while (s.cut < FLASH.cuts && e >= t0 + (span * s.cut) / (FLASH.cuts - 1)) {
      shadowCut(world, s, s.cut);
      s.cut++;
    }
  }
  if (s.gone && !s.back && e >= FLASH.appear) {
    s.back = true;
    world.fx.push({ kind: 'tfpoof', x: s.cx, y: s.y - 22, t: 0, dur: 0.5, seed: Math.random() });
  }
  if (s.back && !s.clicked && e >= FLASH.click) {
    s.clicked = true;
    for (const m of world.mobs) {
      if (!live(m) || Math.abs(m.x - s.cx) > FLASH.radius + 10 || Math.abs(m.y - (m.air ?? 0) - s.y) > 100) continue;
      // (Popped up and away from her, outwards.)
      cut(world, s, m, m.x >= s.cx ? 1 : -1, true);
    }
  }
  // Done: moving or jumping cuts her grin short (eased out of).
  if (mine && s.clicked && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (e >= FLASH.dur || (!mine && s.clicked)) world.flash = null;
}

// One cut of the storm: a shadow of her flashes in on one of them from a side (turn and turn about,
// now and then from above) and cuts it; nobody there, it cuts the air somewhere in the storm.
function shadowCut(world, s, k) {
  const inside = world.mobs.filter((m) => live(m) && Math.abs(m.x - s.cx) <= FLASH.radius && Math.abs(m.y - (m.air ?? 0) - s.y) < 100);
  const m = inside.length ? inside[k % inside.length] : null;
  const side = (k % 2 ? 1 : -1) * (rnd(s.seed, k) < 0.25 ? -1 : 1);
  const high = rnd(s.seed, k + 20) < 0.3;
  const [move, hold] = high ? SHADOW_AIR[k % 2] : SHADOW_CUTS[k % SHADOW_CUTS.length];
  const half = m ? (m.def.w ?? 30) / 2 : 0;
  const x = m ? m.x + side * (half + 14) : s.cx + (rnd(s.seed, k + 40) * 2 - 1) * FLASH.radius;
  const y = m ? m.y - (m.air ?? 0) : s.y;
  (world.shadows ??= []).push({ x, y, lift: high ? 26 : 0, facing: m ? -side : side, move, hold, moveDur: 0.3, since: world.now, until: world.now + FLASH.flash });
  if (m) cut(world, s, m, -side, false);
}

// (`face`: the way it is knocked.)
function cut(world, s, m, face, last) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct * (last ? FLASH.last : 1)), world.stats, m.def, world.char.level);
  const boss = Boolean(m.def.boss);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: m.x - face * 10, knock: boss ? 0 : last ? FLASH_FEEL.lastKnock : FLASH_FEEL.knock, launch: boss || !last ? 0 : FLASH_FEEL.lastLaunch, hs: FLASH_FEEL.hs, stop: last ? 0.06 : 0.025, big: last || undefined });
  world.fx.push({ kind: last ? 'tfhitbig' : 'tfhit', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, dir: face, t: 0, dur: 0.5, seed: Math.random() });
}
