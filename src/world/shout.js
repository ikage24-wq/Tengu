// Battle Shout, the Warrior's taunt (2026-12-04, the player: "its a taunt agro move"; picked: pull
// them all in (every monster in range, even a peaceful one, turns and runs straight at her for a
// while; in a dungeon they stick to her over the party), she takes less damage while they come, and
// an angry little yell). A hotbar skill with a cooldown (data/skills.js battleshout); its clock is
// data/shout.js, shared with the drawing (render/moves.js wrshout). No hit, no stun: only who
// they're after.
import { SHOUT, waveAt } from '../data/shout.js';
import { SKILLS } from '../data/skills.js';
import { outgoing } from './melee.js';
import { provoke } from './dungeon.js';

// How far above and below her the yell reaches (px), and how much faster a taunted monster runs.
export const SHOUT_FEEL = { up: 150, down: 60, rush: 1.3 };

export function startShout(world, skillId, params) {
  const s = { skillId, params, dir: world.body.facing < 0 ? -1 : 1, yelled: false };
  world.shout = s;
  world.pose = { from: outgoing(world), kind: 'wrshout', t: SHOUT.dur, dur: SHOUT.dur, since: world.now, shout: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = SHOUT.free;
}

// Every frame (world/world.js): the yell, then the end (cut short by walking once she's free).
export function tickShout(world, intent = null) {
  reach(world);
  const s = world.shout;
  if (!s) return;
  const pose = world.pose;
  if (!pose || pose.shout !== s) {
    world.shout = null;
    return;
  }
  const e = pose.dur - pose.t;
  world.lockTimer = Math.max(0, SHOUT.free - e);
  if (!s.yelled && e >= SHOUT.yell) {
    s.yelled = true;
    yell(world, s);
  }
  if (s.yelled && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    world.shout = null;
    return;
  }
  if (pose.t <= 1 / 120) world.shout = null;
}

// The dust wave reaching each one: it turns on her there and then, with a little hop of dust at its
// feet (and its "!" pops, render/monsters.js drawEmote). Runs on after the pose is cut short.
function reach(world) {
  const list = world.shoutWave;
  if (!list?.length) return;
  const { now } = world;
  world.shoutWave = list.filter(({ m, at, taunt }) => {
    if (now < at) return true;
    if (m.hp <= 0 || m.dying) return false;
    m.tauntUntil = now + taunt;
    m.aggroUntil = Math.max(m.aggroUntil ?? 0, now + taunt);
    m.tauntAt = now;
    // (A peaceful one forgets running off or napping: it's coming for her.)
    m.habit = null;
    m.dir = Math.sign(world.body.x - m.x) || m.dir;
    // (A companion's yell turns it on her, not on you: world/mobs.js runs at `tauntBody`.)
    m.tauntBody = world.ally ? world.body : null;
    world.fx.push({ kind: 'wrsplash', x: m.x, y: m.y - (m.air ?? 0), dir: Math.sign(m.x - world.body.x) || 1, size: 0.5, t: 0, dur: 0.4, seed: Math.random() });
    return false;
  });
}

// Whether a monster hears it: on her floor or near it, within the yell's reach.
function hears(world, m, r) {
  if (m.hp <= 0 || m.dying || m.held) return false;
  const dy = m.y - (m.air ?? 0) - world.body.y;
  return Math.abs(m.x - world.body.x) <= r + (m.def.w ?? 30) / 2 && dy >= -SHOUT_FEEL.up && dy <= SHOUT_FEEL.down;
}

// The yell: she takes less damage for a while, and everything in reach turns on her.
function yell(world, s) {
  const { body, now, char } = world;
  const p = s.params;
  char.buffs[s.skillId] = { until: now + p.duration, since: now, values: { dmgCut: p.dmgCut }, name: SKILLS[s.skillId]?.name ?? 'Battle Shout' };
  // (In a dungeon the monsters' threat turns on her too, over the party: world/dungeon.js. Its own
  // spiky cry effect left out: the yell has its own.)
  if (world.dungeon) {
    // (A companion's, world/companions/twin.js: on her, in your run.)
    const host = world.ally?.host ?? world;
    provoke(host, world.ally ? world.ally.id : 'you', body, p.radius, p.taunt, world.ally ? 'steel' : undefined);
    const i = world.fx.findLastIndex((f) => f.kind === 'roar');
    if (i >= 0) world.fx.splice(i, 1);
  }
  // (Each one turns on her as the dust wave gets to it: reach above.)
  world.shoutWave = (world.shoutWave ?? []).filter((q) => !world.mobs.includes(q.m) || !hears(world, q.m, p.radius));
  for (const m of world.mobs) {
    if (!hears(world, m, p.radius)) continue;
    // (A boss out in the open keeps to its own fight.)
    if (m.def.boss && !world.dungeon) continue;
    world.shoutWave.push({ m, at: now + waveAt(Math.max(0, Math.abs(m.x - body.x) - (m.def.w ?? 30) / 2), p.radius), taunt: p.taunt });
  }
  world.fx.push({ kind: 'wrshoutring', x: body.x, y: body.y, r: p.radius, dir: s.dir, t: 0, dur: SHOUT.wave + 0.45, seed: Math.random() });
}
