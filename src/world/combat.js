// Using attacks and skills: checks, target selection, hit rolls, buffs, heals, and visual effects.
// Hits are queued with a delay (projectile travel, multi-hit spacing) and applied by the world.

import { startWhirl } from './whirl.js';
import { startRush } from './rush.js';
import { startSplit } from './split.js';
import { startShout } from './shout.js';
import { startBoomer, swordAway } from './boomer.js';
import { startLeap } from './leap.js';
import { startMeteor } from './meteor.js';
import { startGolf } from './golf.js';
import { startBomb } from './bomb.js';
import { startRain } from './rain.js';
import { startGrapple } from './grapple.js';
import { startBalloon } from './balloon.js';
import { startRicochet } from './ricochet.js';
import { startBackflip } from './backflip.js';
import { startPhantom } from './phantom.js';
import { startFlash } from './flashstorm.js';
import { startTwin, twinAway } from './twinboom.js';
import { startSdash } from './sdash.js';
import { startWdance } from './whirldance.js';
import { startRod } from './rod.js';
import { startBlizzard } from './blizzard.js';
import { startTblink } from './tblink.js';
import { startHwave } from './hwave.js';
import { thrownStars } from '../core/items.js';
import { SKILLS, skillAt } from '../data/skills.js';
import { JOBS } from '../data/jobs.js';
import { WEAPON_TYPES, physicalRange, magicRange, rollHit } from '../core/formulas.js';
import { mobBox } from './mobs.js';
import { keepOut } from './physics.js';
import { ITEMS } from '../data/items.js';
import { MOVE_MIN, basicMove, defaultMove } from '../render/moves.js';
import { healMembers, buffMembers, reviveTarget, reviveMember, provoke } from './dungeon.js';
import { hasCombo, hasPathCombo, basicCombo, skillCombo, outgoing, AFTER, pathSchool, schoolFor, SCHOOL_TEXT, healAround, warriorCancelOK, warriorLinkOK, isWrSkill, wrSkillBlock, wrSkillLinkOK, warriorSkill } from './melee.js';

// The element of the player's weapon (endgame weapons only); attack effects take it on.
export function weaponElement(char) {
  const w = char.equipment.weapon;
  return w ? ITEMS[w.id]?.element ?? null : null;
}

// Hit-stop for a spell or shot landing: shots stop half as long as a blow, an ultimate longest.
function spellStop(params, ultimate) {
  return ultimate ? 0.09 : params.projectile ? 0.02 : 0.035;
}

const BASE_DELAY = 0.5; // seconds between attacks at normal speed
// Linking a skill onto a finisher: how soon after it connects, and the bonus (% damage).
export const LINK_WINDOW = 0.7;
const LINK_BONUS = 25;
// Shots and spells leave from the hands, chest high above the feet.
const HAND_Y = 17;
const PROJECTILE_SPEED = 620;

const BASIC_MELEE = { pct: 100, hits: 1, targets: 1, range: { w: 62, h: 52 }, mp: 0 };
const BASIC_RANGED = { pct: 100, hits: 1, targets: 1, range: { w: 260, h: 52 }, mp: 0, projectile: true };

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// The skill's hit box in world space, in front of the player (or around them).
export function hitBox(body, range) {
  const cy = body.y - body.h / 2;
  // (`dy` for one all round her too: a landing blow's box down at the floor, where the blade lands.)
  if (range.around) return { x: body.x - range.w / 2, y: cy - range.h / 2 + (range.dy ?? 0), w: range.w, h: range.h };
  // A dash's path: the stretch just crossed, behind where the player now stands.
  if (range.back) return { x: body.facing > 0 ? body.x + 20 - range.w : body.x - 20, y: cy - range.h / 2, w: range.w, h: range.h };
  // (`rear`: how far it starts behind her, 6 px unless a blade sweeps on further back.)
  const rear = range.rear ?? 6;
  const x = body.facing > 0 ? body.x - rear : body.x + rear - range.w;
  // `dy` shifts the box down (or up), for shots aimed below or above you.
  return { x, y: cy - range.h / 2 + (range.dy ?? 0), w: range.w, h: range.h };
}

// A monster's box where it really is, up in the air with it when it's been knocked up. (It used to
// stretch down to the floor under it, so a swing on the ground hit a monster high in the sky: the
// player, 2026-12-02, "hitbox when attacking raising them to the sky follows it hitbox is broken".)
export function airBox(m) {
  const b = mobBox(m);
  const air = Math.max(0, m.air ?? 0);
  return air ? { ...b, y: b.y - air } : b;
}

// (A duel's fighter inside her dodge: the blow passes through her, noted for a just dodge: world/duel.js.)
const dodgedBy = (m) => {
  if (!m.ghost) return false;
  m.ghostHit = m.duel.world.now;
  return true;
};
// Live monsters in the box, nearest first, up to `targets`.
// (`range.cone`, shots only, 2026-12-14, the player: "ranged attacks arrows for example have bad
// tracking": a shot looked only in a flat band level with her, 60 px tall, so a monster a little up a
// slope or down a step was never aimed at and the arrow flew level past it. With a cone the band opens
// out with distance: that much higher or lower per pixel ahead.)
export function pickTargets(mobs, body, range, targets) {
  const box = hitBox(body, range);
  const cy = box.y + box.h / 2;
  const inCone = (m) => {
    if (!range.cone) return false;
    const dx = (m.x - body.x) * body.facing;
    if (dx < 0 || dx > range.w) return false;
    return Math.abs(m.y - Math.max(0, m.air ?? 0) - m.def.h / 2 - cy) <= box.h / 2 + m.def.h / 2 + range.cone * dx;
  };
  return mobs
    // (A monster down on the floor that's already been popped up once is out of reach till it stands: world/brawl.js.)
    .filter((m) => m.hp > 0 && !(m.downT > 0 && m.otgUsed) && (overlaps(box, airBox(m)) || inCone(m)) && !dodgedBy(m))
    .sort((a, b) => Math.abs(a.x - body.x) - Math.abs(b.x - body.x))
    .slice(0, targets);
}

// Once a move's blows have landed it can be cut short (see `recovering`): walking or jumping ends
// it, a basic attack can flow straight into a skill, and a skill into a basic attack. But every
// skill plays out its own motion before the next skill can start (moving doesn't skip that), and
// basic attacks keep their own rhythm.
export function recovering(world) {
  return world.recoverAt != null && world.now >= world.recoverAt;
}
// The press would only be the jab's next cut: on the ground in the jab, no direction held, not running.
const jabAgain = (world) => {
  const i = world.intent ?? {};
  return /^basic\d$/.test(world.stepKey ?? '') && world.body.onGround && !i.up && !i.down && !i.left && !i.right;
};
export const confirmed = (world) => world.confirmStep != null && world.confirmStep === world.stepSerial && recovering(world) && !world.grab;

// Why a skill can't be used right now, or null if it can.
// Cooldowns (the player's change, 2026-11-07: cooldowns are allowed now). A skill whose level
// gives it a `cooldown` (seconds, from its at() in data/skills.js) can't be cast again until that
// long after the last cast. The timers live on the world, by skill id.
// (Skill haste, a gear number since the rules remake of 2026-12-07, takes its share off: pass the
// hero's worked-out `stats` for the cooldown she really waits.)
export const cooldownOf = (char, skillId, stats = null) => {
  const lv = char.skills?.[skillId] ?? 0;
  return (lv > 0 && SKILLS[skillId] ? skillAt(skillId, lv).cooldown ?? 0 : 0) * (1 - (stats?.skillHaste ?? 0));
};
export const cooldownLeft = (world, skillId) => Math.max(0, (world.cooldowns?.[skillId] ?? 0) - world.now);

export function castBlocker(world, skillId) {
  const { char, stats } = world;
  // (Spent after a missed Skylark, the up special: only drifting till she lands. world/melee.js wrskylark.)
  if (world.spent) return 'spent';
  // (Her sword is out flying, world/boomer.js: nothing to swing till it's back. Her yell needs none.)
  if (swordAway(world) && skillId !== 'battleshout') return 'busy';
  // (Or the Thief's daggers, world/twinboom.js.)
  if (twinAway(world)) return 'busy';
  // Hit-confirm cancels (DMC): once a blow of the move she's in has connected and its last blow is
  // out, any attack press cuts the rest of it short and goes straight into the next move.
  // (A whiff plays out in full.)
  // (Into another move only: the jab keeps its own rhythm, so mashing it is never the strongest
  // thing to do. The player, 2026-12-02: "spamming feels so boring".)
  // (The Warrior's kit: on hit into any move not used yet this string; hit or miss, her own chain's
  // next blow from its link frame. world/melee.js warriorCancelOK, warriorLinkOK.)
  if (!skillId && confirmed(world) && (world.wrStep ? warriorCancelOK(world) : !jabAgain(world))) return null;
  if (!skillId && warriorLinkOK(world)) return null;
  // (Z out of one of the Warrior's skills that landed, from its link frame. world/melee.js.)
  if (!skillId && wrSkillLinkOK(world)) return null;
  // (The Warrior's skills cut in the moment a blow lands, each once a combo: world/melee.js
  // wrSkillBlock. Her other limits (learned, MP) still apply below.)
  const wr = skillId && isWrSkill(skillId);
  if (wr) {
    const b = wrSkillBlock(world, skillId);
    if (b) return b;
  } else {
    if (world.attackTimer > 0 || world.lockTimer > 0) {
      if (!recovering(world) || world.recoverKind === (skillId ? 'skill' : 'basic')) return 'busy';
    }
    if (!skillId && world.now < (world.basicReadyAt ?? 0)) return 'busy';
    if (skillId && world.now < (world.skillReadyAt ?? 0)) return 'busy';
  }
  if (!skillId) return null;
  const s = SKILLS[skillId];
  const lv = char.skills[skillId] ?? 0;
  if (!s || lv <= 0) return 'unlearned';
  if (s.type === 'passive') return 'passive';
  if (s.weapons && !s.weapons.includes(stats.weaponType)) return 'weapon';
  if (char.mp < skillAt(skillId, lv).mp) return 'mp';
  if (cooldownLeft(world, skillId) > 0) return 'cooldown';
  if (s.type === 'revive' && !reviveTarget(world, hitBox(world.body, skillAt(skillId, lv).range))) return 'noone';
  return null;
}

// Puts a buff skill's bonuses on you for its `duration` (from a cast, or set off by a proc): a
// war cry also turns the monsters in range on you, and party buffs land on the party around you.
export function applyBuff(world, skillId, params) {
  const { char, stats, body, now } = world;
  const s = SKILLS[skillId];
  char.buffs[skillId] = { until: now + params.duration, since: now, values: params.buff, name: s.name };
  if (params.buff.barrier) char.buffs[skillId].shield = Math.round(stats.maxHp * params.buff.barrier);
  world.fx.push({ kind: 'buffcast', skill: skillId, name: s.name, school: schoolFor(char, s.school), x: body.x, y: body.y, dir: body.facing, t: 0, dur: 1.1 });
  if (params.guard) world.invuln = Math.max(world.invuln, params.guard);
  if (params.lose) {
    for (const m of world.mobs) if (m.hp > 0 && Math.abs(m.x - body.x) < params.lose) m.aggroUntil = 0;
  }
  if (params.taunt) {
    if (world.dungeon) provoke(world, 'you', body, params.range.w / 2, params.taunt);
    else {
      const box = hitBox(body, params.range);
      for (const m of world.mobs) {
        if (m.hp <= 0 || !overlaps(box, mobBox(m))) continue;
        m.aggroUntil = now + 6;
        m.dir = Math.sign(body.x - m.x) || m.dir;
      }
    }
  }
  if (s.party && world.dungeon) buffMembers(world, skillId, s.name, params, hitBox(body, params.range));
  world.log(`${s.name} is active.`, '#ffe36b');
}

// ---------- Procs: skills that set themselves off ----------
// A proc skill (`proc` in data/skills.js) goes off on its own from what happens in a fight. The
// blade ones (Blade Rush, Whirlwind) live with the combos in world/melee.js; these two answer to
// the fight itself.

// The proc values of a learned proc skill, or null.
export function procOf(char, skillId) {
  const lv = char.skills?.[skillId] ?? 0;
  return lv > 0 ? skillAt(skillId, lv).proc ?? null : null;
}


// Divine Aegis (Paladin): a hit that leaves you under `low` of your max HP makes you raise your
// blade, guarding and mending you and the party around you (not while it's already up).
export function rallyOnHit(world) {
  const p = procOf(world.char, 'divineaegis');
  const { char, stats } = world;
  if (!p || world.dead || char.hp >= stats.maxHp * p.low) return;
  if ((char.buffs.divineaegis?.until ?? 0) > world.now) return;
  applyBuff(world, 'divineaegis', p);
  world.fx.push({ kind: 'powerup', school: 'holy', x: world.body.x, y: world.body.y, t: 0, dur: 0.6, big: true });
}

// Everything that answers a hit you take.
export function hurtProcs(world, dmg) {
  rallyOnHit(world);
}

// Uses a skill (or a basic attack when skillId is null). Returns { ok, reason }.
export function cast(world, skillId, rng = Math.random) {
  const blocker = castBlocker(world, skillId);
  if (blocker) return { ok: false, reason: blocker };

  const { char, stats, body, now } = world;
  const s = skillId ? SKILLS[skillId] : null;
  const element = weaponElement(char);
  const ranged = WEAPON_TYPES[stats.weaponType]?.ranged;
  let params = s ? skillAt(skillId, char.skills[skillId]) : ranged ? BASIC_RANGED : BASIC_MELEE;
  const type = s ? s.type : 'attack';

  char.mp -= params.mp ?? 0;
  // (Its cooldown starts the moment it's cast.)
  if (s && params.cooldown) (world.cooldowns ??= {})[skillId] = now + params.cooldown * (1 - (stats.skillHaste ?? 0));

  // Melee basic attacks and combo skills play out as timed strikes (see melee.js).
  if (!s && (hasCombo(stats.weaponType) || hasPathCombo(world))) {
    basicCombo(world);
    return { ok: true };
  }
  // The Warrior's skills: frame data, cut in on a landed blow (world/melee.js warriorSkill).
  if (s && isWrSkill(skillId)) {
    let power = params.power ?? 100;
    // (A Link off a finisher, as for every skill below.)
    const f = world.finisherAt;
    if (f && world.now - f.at <= LINK_WINDOW && f.key !== skillId) {
      power *= 1 + LINK_BONUS / 100;
      world.finisherAt = null;
      world.numbers.push({ x: body.x, y: body.y - body.h - 18, text: 'LINK!', color: '#ffd24f', t: 0, link: true });
      world.fx.push({ kind: 'powerup', school: pathSchool(char), x: body.x, y: body.y, t: 0, dur: 0.4 });
    }
    warriorSkill(world, skillId, power);
    return { ok: true };
  }
  // A held skill with its own clock: the Warrior's spin (world/whirl.js).
  if (s && skillId === 'whirligig') {
    startWhirl(world, skillId, params);
    return { ok: true };
  }
  // (And the Warrior's charge: world/rush.js.)
  if (s && skillId === 'bullrush') {
    startRush(world, skillId, params);
    return { ok: true };
  }
  // (And her one big chop: world/split.js.)
  if (s && skillId === 'earthsplitter') {
    startSplit(world, skillId, params);
    return { ok: true };
  }
  // (And her taunt: world/shout.js.)
  if (s && skillId === 'battleshout') {
    startShout(world, skillId, params);
    return { ok: true };
  }
  // (And her sword boomerang: world/boomer.js.)
  if (s && skillId === 'swordboomerang') {
    startBoomer(world, skillId, params);
    return { ok: true };
  }
  // (And her leap: world/leap.js.)
  if (s && skillId === 'leapslam') {
    startLeap(world, skillId, params);
    return { ok: true };
  }
  // (The Mage's meteor: world/meteor.js.)
  if (s && skillId === 'meteorbonk') {
    startMeteor(world, skillId, params);
    return { ok: true };
  }
  // (And her Fireball Golf: world/golf.js.)
  if (s && skillId === 'fireballgolf') {
    startGolf(world, skillId, params);
    return { ok: true };
  }
  // (The Archer's Bomb Arrow: world/bomb.js.)
  if (s && skillId === 'bombarrow') {
    startBomb(world, skillId, params);
    return { ok: true };
  }
  // (And her Arrow Rain: world/rain.js.)
  if (s && skillId === 'arrowrain') {
    startRain(world, skillId, params);
    return { ok: true };
  }
  // (And her Grapple Arrow: world/grapple.js.)
  if (s && skillId === 'grapplearrow') {
    startGrapple(world, skillId, params);
    return { ok: true };
  }
  // (And her Balloon Arrow: world/balloon.js.)
  if (s && skillId === 'balloonarrow') {
    startBalloon(world, skillId, params);
    return { ok: true };
  }
  // (And her Ricochet Arrow: world/ricochet.js.)
  if (s && skillId === 'ricochetarrow') {
    startRicochet(world, skillId, params);
    return { ok: true };
  }
  // (The Thief's Phantom Rush: world/phantom.js.)
  if (s && skillId === 'phantomrush') {
    startPhantom(world, skillId, params);
    return { ok: true };
  }
  // (And her Whirl Dance: world/whirldance.js.)
  if (s && skillId === 'whirldance') {
    startWdance(world, skillId, params);
    return { ok: true };
  }
  // (And her Shadow Dash: world/sdash.js.)
  if (s && skillId === 'shadowdash') {
    startSdash(world, skillId, params);
    return { ok: true };
  }
  // (And her Twin Boomerang: world/twinboom.js.)
  if (s && skillId === 'twinboomerang') {
    startTwin(world, skillId, params);
    return { ok: true };
  }
  // (And her Flash Storm: world/flashstorm.js.)
  if (s && skillId === 'flashstorm') {
    startFlash(world, skillId, params);
    return { ok: true };
  }
  // (And the Archer's Backflip Shot: world/backflip.js.)
  if (s && skillId === 'backflipshot') {
    startBackflip(world, skillId, params);
    return { ok: true };
  }
  // (And her Lightning Rod: world/rod.js.)
  if (s && skillId === 'lightningrod') {
    startRod(world, skillId, params);
    return { ok: true };
  }
  // (And her Blizzard, held: world/blizzard.js.)
  if (s && skillId === 'blizzard') {
    startBlizzard(world, skillId, params);
    return { ok: true };
  }
  // (And her Thunder Blink: world/tblink.js.)
  if (s && skillId === 'thunderblink') {
    startTblink(world, skillId, params);
    return { ok: true };
  }
  // (And her Healing Spring: world/hwave.js.)
  if (s && skillId === 'healingwave') {
    startHwave(world, skillId, params);
    return { ok: true };
  }
  if (params.combo) {
    if (s.school && params.flare) world.fx.push({ kind: 'powerup', school: s.school, x: body.x, y: body.y, t: 0, dur: 0.5, big: true });
    let scale = 100;
    // A Link: a skill started right after a combo finisher connects (a basic combo's last blow, or
    // another skill's) hits harder.
    const f = world.finisherAt;
    if (f && world.now - f.at <= LINK_WINDOW && f.key !== skillId) {
      scale += LINK_BONUS;
      world.finisherAt = null;
      world.numbers.push({ x: body.x, y: body.y - body.h - 18, text: 'LINK!', color: '#ffd24f', t: 0, link: true });
      world.fx.push({ kind: 'powerup', school: s.school, x: body.x, y: body.y, t: 0, dur: 0.4 });
    }
    // Hallowed Ground's warmth mends you and the party around you.
    if (params.mend) healAround(world, body.x, body.y, params.mend, 260);
    skillCombo(world, skillId, { ...params, school: schoolFor(char, s.school) }, scale);
    return { ok: true };
  }

  const delay = BASE_DELAY * (1 - stats.attackSpeed);
  world.attackTimer = type === 'buff' ? 0.35 : delay;
  // Big skills plant you for their wind-up and play their pose slower, as one heavy motion.
  const lock = s?.lock ?? 0;
  world.lockTimer = Math.max(world.lockTimer ?? 0, lock);
  // The move to play: the skill's own, or the next step of the weapon's basic-attack combo
  // (the combo resets after a short pause).
  let pose;
  if (s) pose = params.anim ?? s.anim ?? defaultMove(type, stats.weaponType, params);
  else {
    world.combo = now - (world.lastBasic ?? -9) < 0.9 ? (world.combo ?? 0) + 1 : 0;
    world.lastBasic = now;
    pose = basicMove(stats.weaponType, world.combo);
  }
  const poseDur = Math.max(lock, s ? MOVE_MIN[pose] ?? 0 : 0, Math.min(0.35, world.attackTimer));
  if (s && !lock) world.lockTimer = Math.max(world.lockTimer ?? 0, poseDur * 0.8);
  world.pose = { from: outgoing(world), kind: pose, t: poseDur, dur: poseDur, since: world.now };
  // Free to move (or use something else) once the move has done its thing.
  world.recoverAt = now + (lock || (s ? poseDur * 0.55 : Math.min(0.2, world.attackTimer)));
  world.recoverKind = s ? 'skill' : 'basic';
  if (!s) world.basicReadyAt = now + world.attackTimer;
  else {
    // A skill plays out its whole motion, then a beat of recovery (AFTER, melee.js): a quick
    // buff or dash a short one, a big wind-up a long one.
    const after = type === 'buff' || type === 'blink' ? AFTER.command : lock >= 1 ? AFTER.finisher : AFTER.skill;
    world.skillReadyAt = now + Math.max(world.attackTimer, world.lockTimer, poseDur) + after;
    world.basicReadyAt = Math.max(world.basicReadyAt ?? 0, now + poseDur * 0.9);
  }
  // Spells glow with a magic circle at your feet in their school's color; big weapon skills
  // flare with a burst of power instead.
  const magical = type === 'magic' || type === 'heal' || JOBS[s?.job]?.family === 'mage';
  if (s?.school && magical) world.fx.push({ kind: 'castcircle', school: s.school, x: body.x, y: body.y, t: 0, dur: Math.max(0.5, lock + 0.2), big: lock >= 1 });
  // (The Wind Dancer's big skills bring their own spotlight and ribbons, never another job's pillar.)
  // (Showstopper drops a spotlight on her instead of a glow.)
  else if (s?.id === 'snacktime') world.fx.push({ kind: 'ptshowfx', x: body.x, y: body.y, t: 0, dur: 1.6 });
  // (Overclock spins a great brass gear up behind her.)
  else if (s?.id === 'overclock') world.fx.push({ kind: 'aeclockfx', x: body.x, y: body.y, t: 0, dur: 1.4 });
  else if (s?.school && (lock || type === 'buff')) world.fx.push({ kind: 'powerup', school: schoolFor(char, s.school), x: body.x, y: body.y, t: 0, dur: Math.max(0.5, lock + 0.15), big: lock >= 1 });

  let area = params.range;
  if (type === 'blink') {
    // Vanish (or dash), reappear ahead, and shake off monsters for a moment. A negative
    // distance flips you backward. Dashes with `pct` hit everything along the way.
    const from = body.x;
    // (never through a shut room's door: world/physics.js keepOut)
    body.x = keepOut(world.map, body, Math.max(body.w / 2, Math.min(world.map.width - body.w / 2, body.x + body.facing * params.distance)));
    world.invuln = Math.max(world.invuln, 0.4);
    if (s.fx === 'charge') {
      world.fx.push({ kind: 'chargetrail', school: s.school, x: from, y: body.y, tx: body.x, dir: body.facing, t: 0, dur: 0.5 });
    } else {
      world.fx.push({ kind: 'blink', school: s.school, x: from, y: body.y, tx: body.x, dir: body.facing, t: 0, dur: 0.45 });
      world.fx.push({ kind: 'blinkin', school: s.school, x: body.x, y: body.y, t: 0, dur: 0.4 });
    }
    if (!params.pct) return { ok: true };
    area = { w: Math.abs(body.x - from) + 40, h: 64, back: true };
  }

  // (A skill with a move of its own lands on that move's moment, `landAt`, not on the press.)
  const onMove = (run) => (s?.landAt ? (world.later ??= []).push({ at: now + poseDur * s.landAt, run }) : run());

  if (type === 'buff') {
    onMove(() => {
      applyBuff(world, skillId, params);
    });
    return { ok: true };
  }

  if (type === 'revive') {
    reviveMember(world, reviveTarget(world, hitBox(body, params.range)), params.healPct);
    world.fx.push({ kind: 'heal', x: body.x, y: body.y, t: 0, dur: 1 });
    return { ok: true };
  }

  if (type === 'heal') {
    // (Healing power, a gear number: the rules remake, 2026-12-07.)
    const mend = params.healPct * (1 + (stats.healBoost ?? 0));
    const amount = Math.round(stats.maxHp * mend);
    char.hp = Math.min(stats.maxHp, char.hp + amount);
    world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: `+${amount}`, color: '#7ee081', t: 0, big: false });
    world.fx.push({ kind: 'heal', x: body.x, y: body.y, t: 0, dur: 1 });
    if (world.dungeon) healMembers(world, mend, hitBox(body, area));
  }

  const targets = pickTargets(world.mobs, body, area, params.targets);
  const tune = s?.dmg ?? 1;
  const range = params.pct != null ? physicalRange(stats, stats.weaponType, params.pct * tune) : magicRange(stats, params.power * tune);
  const fxKind = s?.fx ?? (ranged ? 'arrow' : 'swing');
  const ultimate = Boolean(s?.ultimate);
  const look = { school: s?.school, variant: s?.variant };

  if (!params.projectile && type !== 'blink') {
    const box = hitBox(body, area);
    world.fx.push({ kind: fxKind, ...look, x: body.x, y: body.y, dir: body.facing, box, t: 0, dur: ultimate ? 0.9 : 0.3, element });
    if (ultimate) {
      world.fx.push({ kind: 'ultcue', school: s.school, x: body.x, y: body.y, t: 0, dur: 0.7 });
    }
  }

  // Thrown stars are the gauntlet's own, and carry their look and element.
  const star = params.projectile && fxKind === 'star' ? thrownStars(char) : null;
  const shotElement = star?.element ?? element;

  targets.forEach((m, ti) => {
    const dist = Math.abs(m.x - body.x);
    const travel = params.projectile ? dist / PROJECTILE_SPEED : params.delay ?? 0.1;
    for (let n = 0; n < params.hits; n++) {
      const at = now + travel + n * 0.09 + ti * 0.02;
      const miss = false;
      const roll = rollHit(range, stats, m.def, char.level, rng, params.critRate ?? 0);
      // Spells land with weight too: the first blow (and a long string's last) stops the world
      // for a moment, but the hits in between don't, so a multi-hit flows.
      const weighty = ti === 0 && type !== 'heal' && (n === 0 || (n === params.hits - 1 && params.hits > 2));
      world.pending.push({
        at, mob: m, miss, damage: roll?.damage ?? 0, crit: roll?.crit ?? false, fromX: body.x, stack: n, knock: params.knock, launch: params.launch,
        stop: weighty ? spellStop(params, ultimate) : undefined,
        freeze: params.freeze, poison: params.poison, stun: params.stun, bleed: params.bleed,
        school: s?.school, element: star?.element,
        // What landed (for its sound): the shot, a spell, or a blade.
        via: params.projectile || fxKind === 'rain' ? fxKind : type === 'magic' || type === 'heal' ? 'spell' : 'blade',
      });
      if (params.projectile) {
        world.fx.push({
          kind: 'projectile', shot: fxKind, school: s?.school, x: body.x + body.facing * 10, y: body.y - HAND_Y,
          tx: m.x, ty: m.y - m.def.h / 2, t: -(n * 0.09 + ti * 0.02), dur: Math.max(0.08, travel), element: shotElement, starColor: star?.color,
        });
      }
    }
    // An effect on each monster hit: the skill's own `hitFx`, or the spell itself landing.
    const hitKind = s?.hitFx ?? ((type === 'magic' || type === 'heal' || ultimate) && !params.projectile ? fxKind : null);
    if (hitKind) {
      const t = ultimate ? -ti * 0.025 : type === 'blink' ? -0.05 - ti * 0.04 : -(params.delay ?? 0) * 0.5;
      world.fx.push({ kind: hitKind, ...look, x: m.x, y: m.y, h: m.def.h, t, dur: ultimate ? 0.9 : 0.55, seed: rng() });
    }
  });

  // A projectile with nothing in range still flies, so the shot doesn't feel swallowed.
  if (params.projectile && !targets.length) {
    world.fx.push({
      kind: 'projectile', shot: fxKind, x: body.x + body.facing * 10, y: body.y - HAND_Y,
      tx: body.x + body.facing * params.range.w, ty: body.y - HAND_Y, t: 0, dur: params.range.w / PROJECTILE_SPEED, element, school: s?.school,
    });
  }
  return { ok: true, targets: targets.length };
}

// Things a skill set off for a moment of its move (`landAt`): each goes off when its time comes.
export function tickLater(world) {
  const list = world.later;
  if (!list?.length) return;
  world.later = [];
  for (const x of list) {
    if (x.at <= world.now) x.run();
    else world.later.push(x);
  }
}
