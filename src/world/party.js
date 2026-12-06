// Parties: invite other players (right-click them), and those around your level or below can
// join. Party members come along from map to map. In town they hang around near you; out in
// the field each one goes off hunting on their own, finding their way over ledges and ropes to
// monsters anywhere on the map (their kills give you a share of the EXP, count for your quests,
// and drop loot for you). They chat and level up alongside you, until you leave the party (or
// they log off).

import { rideKeys } from './botride.js';
import { createBody, stepBody, groundAt, knockBack } from './physics.js';
import { computeStats } from '../core/stats.js';
import { gainExp, autoAssignAp } from '../core/character.js';
import { mobHitChance, avoid, damageTaken } from '../core/formulas.js';
import { mobBox, MOB_ATTACK_GAP } from './mobs.js';
import { JOBS } from '../data/jobs.js';
import { WEAPON_TYPES } from '../core/formulas.js';
import { botChat, sayOver } from './chatlog.js';
import { navOf, findPath, followPath, surfaceBelow, surfaceOf } from './nav.js';
import { roleThink, jumpNow, dangerFor, cutOf, goalAt } from './dungeon.js';
import { inZone } from './story.js';
import { helpGoal, tickHelpers, tickBotBuffs } from './coop-life.js';
import { evade, focusOf, catchable, standBy, drink, tickCallouts, callout, holdFire } from './botfight.js';
import { coopAfterThink } from './coop.js';
import { stepTwin, twinBusy, untouchable } from './companions/twin.js';
import { dodgeKeys, intoDanger, bracing } from './companions/sense.js';
import { fightKeys, walkKeys, letGo, supportKeys, queuedKeys } from './companions/brain.js';
import { landed, tickLessons } from './companions/lessons.js';
import { stanceFor, regrouping, closeIn } from './orders.js';
import { byYou, tickWithYou, tickCheer } from './companions/life.js';
import { ADVENTURER_BY_ID } from '../data/adventurers.js';

export const PARTY_MAX = 5; // members besides you
export const LEVEL_GAP = 5; // they can be at most this many levels above you
const FOLLOW_GAP = 26;

const between = (a, b, rng) => a + rng() * (b - a);

export function partyMembers(bots) {
  return bots ? bots.list.filter((b) => b.party) : [];
}

// Everything they say goes through the chat gate (world/chatlog.js): no line twice in ten minutes.
// `important` for answers to something you did (skips their own half-minute wait).
// `voiced`: an adventurer's own line (world/chatlog.js lets nothing else through for them).
function say(world, bot, text, important = false, voiced = false) {
  if (text) sayOver(world, bot, text, { important, voiced });
}

// Why a player can't be invited right now, or null.
export function inviteBlocker(bots, bot, world) {
  if (bot.party) return 'Already in your party';
  const pending = bots.list.filter((b) => b.invite).length;
  if (partyMembers(bots).length + pending >= PARTY_MAX) return 'Your party is full';
  if (bot.invite) return 'Waiting for an answer';
  if (['leave', 'logout', 'transit'].includes(bot.state)) return 'They are leaving';
  return null;
}

// Sends an invite; they answer after a moment (see updateParty).
export function invite(bots, bot, world) {
  const why = inviteBlocker(bots, bot, world);
  if (why) return why;
  bot.invite = { at: between(1, 2.4, bots.rng) };
  world.log(`You invited ${bot.name} to your party.`, '#bff0dc');
  return null;
}

function answer(bots, bot, world) {
  const rng = bots.rng;
  const ctx = { player: world.char.name, level: bot.level };
  bot.invite = null;
  // The party may have filled up while they were thinking it over.
  if (partyMembers(bots).length >= PARTY_MAX) {
    say(world, bot, 'aw party full', true);
    world.log(`${bot.name} couldn't join: your party is full.`, '#ffb3c6');
    return;
  }
  // (An adventurer answers for real: asleep, hurt, worn out or not keen yet, they say no.)
  if (bot.adv && bots.advAnswer) {
    const r = bots.advAnswer(bot);
    if (!r.yes) {
      say(world, bot, r.line, true, true);
      world.log(`${bot.name} can't join right now.`, '#ffb3c6');
      return;
    }
    joinParty(bots, bot, world);
    say(world, bot, r.line, true, true);
    world.log(`${bot.name} joined your party!`, '#bff0dc');
    return;
  }
  joinParty(bots, bot, world);
  world.log(`${bot.name} joined your party!`, '#bff0dc');
}

export function joinParty(bots, bot, world) {
  const b = world.body;
  bot.party = true;
  bot.shop = null;
  // (A player out hunting this map joins from right where they are.)
  bot.hunter = false;
  bot.leaving = null;
  bot.state = 'party';
  bot.map = world.map.id;
  // They stay as long as you keep them.
  bot.session = Infinity;
  bot.body = bot.body && bot.map === world.map.id ? bot.body : createBody(bot.x, groundAt(world.map, bot.x));
  bot.stats = computeStats(bot.char);
  bot.stuck = 0;
  bot.ai = makeAI(bot, bots.rng);
  bot.brain = { think: 0, goal: null, target: null, settled: false, still: 0, habitIn: between(4, 10, bots.rng), healIn: between(5, 10, bots.rng) };
}

// They leave the party: in town they go back to wandering; out in the field they head home.
export function dismiss(bots, bot, world, { quiet = false } = {}) {
  if (!bot.party) return;
  bot.party = false;
  if (bot.adv) bots.advLeft?.(bot);
  bot.body = null;
  bot.attack = null;
  if (!quiet) say(world, bot, bot.adv ? bots.advLine?.(bot, { aloud: false }) : null, false, Boolean(bot.adv));
  if (world.map.isTown && bot.map === world.map.id) {
    bot.state = 'idle';
    bot.timer = between(2, 5, bots.rng);
    bot.stay = between(60, 160, bots.rng);
  } else {
    bot.state = 'logout';
    bot.timer = 1.2;
  }
}

export function leaveParty(bots, world) {
  const members = partyMembers(bots);
  if (!members.length) return;
  for (const bot of members) dismiss(bots, bot, world);
  world.log('You left the party.', '#d4cbe8');
}

export function kick(bots, bot, world) {
  dismiss(bots, bot, world, { quiet: true });
  say(world, bot, 'aw ok', true);
  world.log(`${bot.name} was removed from the party.`, '#d4cbe8');
}

// ---------- Playstyles ----------
// Every member plays their own way, from their class and a roll of personality:
//   Rusher    goes for packs, fast swings, big spin moves
//   Guardian  steady and tough, picks off monsters closer to you
//   Sniper    fights from range, shooting up and down ledges
//   Healer    heals you from anywhere on the map, chips in with spells
// Each also has its own reaction speed, rhythm, walking pace, and idle habits.

function weaponStyle(bot) {
  const type = bot.stats.weaponType;
  // The Tidecaller flicks pearls and crescents of moonlit water.
  if (bot.char.job === 'tidecaller') return { reach: 220, lift: 100, pose: pick2(['tcpearl', 'tccrescent', 'tcribbon', 'tcchain']), shot: 'tcpearl', ranged: true };
  // The Maelstrom throws spears of the deep.
  if (bot.char.job === 'maelstrom') return { reach: 220, lift: 100, pose: pick2(['msspear', 'msbolt', 'mscross', 'msjet']), shot: 'msspear', ranged: true };
  // The Eclipse stabs low and rakes in close.
  if (bot.char.job === 'eclipse') return { reach: 46, lift: 30, pose: pick2(['ecjab', 'ecslice']), shot: null, ranged: false };
  // The Silkweaver cuts trailing thread and winds silk round her.
  if (bot.char.job === 'silkweaver') return { reach: 50, lift: 30, pose: pick2(['svcut', 'svwrap']), shot: null, ranged: false };
  // The Moon Moth flicks and spins in close with her two daggers.
  if (bot.char.job === 'moonmoth') return { reach: 46, lift: 30, pose: pick2(['mmflick', 'mmhook']), shot: null, ranged: false };
  // The Tide Mage sends her water.
  // The Songbird shoots arrows trailing notes.
  if (bot.char.job === 'songbird') return { reach: 210, lift: 100, pose: pick2(['sbnote', 'sbtrill', 'sbtwirl']), shot: 'sbarrow', ranged: true };
  // The Phoenix fires burning bolts from her crossbow.
  if (bot.char.job === 'phoenix') return { reach: 220, lift: 100, pose: pick2(['phbolt', 'phtwin', 'phkick']), shot: 'phbolt', ranged: true };
  // The Sunfeather skips and shoots light arrows.
  if (bot.char.job === 'sunfeather') return { reach: 210, lift: 100, pose: pick2(['sfshot', 'sfskip', 'sfdouble', 'sfhop']), shot: 'sfarrow', ranged: true };
  if (bot.char.job === 'tidemage') return { reach: 200, lift: 100, pose: pick2(['tmwhip', 'tmroll', 'tmbubbles', 'tmgeyser']), shot: 'tmwave', ranged: true };
  if (WEAPON_TYPES[type]?.ranged) return { reach: 190, lift: 100, pose: type === 'gauntlet' ? 'throw' : 'draw', shot: type === 'gauntlet' ? 'star' : 'arrow', ranged: true };
  return { reach: 42, lift: 30, pose: type === 'spear' ? 'thrust' : pick2(['slash', 'slash2']), shot: null, ranged: false };
}
function pick2(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function makeAI(bot, rng, kind = null) {
  const st = weaponStyle(bot);
  const family = JOBS[bot.char.job].family;
  kind ??= st.ranged ? 'sniper'
    : bot.char.job === 'stormwall' ? (rng() < 0.8 ? 'guardian' : 'rusher')
    : bot.char.job === 'tempest' ? 'rusher'
    : rng() < 0.55 ? 'rusher' : 'guardian';
  const base = {
    rusher: { keep: 0.6, react: [0.12, 0.25] },
    guardian: { keep: 0.7, react: [0.15, 0.3] },
    sniper: { keep: 0.85, react: [0.18, 0.35] },
    healer: { keep: 0.9, react: [0.2, 0.4] },
  }[kind];
  return {
    kind, ...base, weapon: st,
    // Their own spot beside you: which side, and how far.
    side: rng() < 0.5 ? -1 : 1,
    spot: between(24, 60, rng),
    // (how long she'll put up with being stuck below you before catching up)
    patience: between(0.8, 1.3, rng),
  };
}

// A monster they've stood by for UNREACH_SECS without being able to hit it (a flyer hovering out
// of reach over them, one up a cliff they can't climb) is given up on, and left be for
// UNREACH_SKIP seconds, so they go hunt something else instead of staring up at it.
const UNREACH_SECS = 3;
const UNREACH_SKIP = 15;
function giveUpOutOfReach(bot, world, m, canHit, dt, giveUp) {
  const br = bot.brain;
  const body = bot.body;
  if (br.outOfReach) br.outOfReach = br.outOfReach.filter((o) => world.now < o.until && o.mob.hp > 0);
  if (!m || m.hp <= 0 || canHit || world.map.isTown || world.dungeon || !body.onGround || (br.stopped ?? 0) < 0.4) {
    if (!m || canHit || br.unreach?.mob !== m) br.unreach = null;
    return;
  }
  if (br.unreach?.mob !== m) br.unreach = { mob: m, t: 0 };
  br.unreach.t += dt;
  if (br.unreach.t < UNREACH_SECS) return;
  (br.outOfReach ??= []).push({ mob: m, until: world.now + UNREACH_SKIP });
  br.unreach = null;
  br.target = null;
  br.fightOn = null;
  br.goal = giveUp ?? null;
  br.path = null;
  br.think = Math.min(br.think ?? 0, 0.2);
}

// ---------- In the field: hunting on their own ----------

// The monster a member hunts: one near them that no partymate is already on, anywhere on the
// map. They stick with it until it's dead (or turns out to be out of reach), so they don't flip
// between two. Guardians lean toward monsters near you, rushers toward packs.
const helping = (bot, world) => Boolean(bot.helping && world.now < bot.helping);
const braveOf = (bot) => ADVENTURER_BY_ID[bot.adv]?.traits.bravery ?? 0.5;
// How far from you a companion's hunting goes: round you, on your floor or the ones by it.
const LEASH = { x: 380, y: 200 };
const leashed = (world, m) => Math.abs(m.x - world.body.x) < LEASH.x && Math.abs(m.y - world.body.y) < LEASH.y;

function huntTarget(bot, world, members) {
  const br = bot.brain;
  const body = bot.body;
  const skip = (m) => (br.skip?.mob === m && world.now < br.skip.until) || br.outOfReach?.some((o) => o.mob === m && world.now < o.until);
  const cur = br.target;
  // Called to a "Here!" marker: they head there first, and fight once they've arrived.
  const spot = bot.pingSpot && world.now < bot.pingSpot.until ? bot.pingSpot : null;
  if (spot && body && (Math.abs(body.x - spot.x) > 60 || Math.abs(body.y - spot.y) > 40)) return null;
  if (spot) bot.pingSpot = null;
  // In your party: a monster thrown up nearby to catch, then whatever you're fighting (or pinged).
  if (bot.party) {
    const up = catchable(bot, world);
    if (up) return up;
    const f = focusOf(world);
    // (Your monster, unless it's All out! (each on her own, a boss excepted) or she's a bold one and it
    // already has two of you on it: she picks her own. A Focus! ping holds them all, world/grouping.js.)
    const on = f ? members.filter((o) => o !== bot && o.brain?.target === f).length : 0;
    const own = f && !f.def.boss && !bot.pingFocus && (stanceFor(bot, world) === 'allout' || (on >= 2 && braveOf(bot) > 0.65));
    if (f && !own && !skip(f) && Math.abs(f.x - body.x) < 520 && Math.abs(f.y - body.y) < 200) return f;
  }
  if (cur && cur.hp > 0 && world.mobs.includes(cur) && !skip(cur) && !(helping(bot, world) && !br.rescuing)) return cur;
  br.rescuing = helping(bot, world);
  let best = null;
  let bestScore = Infinity;
  const you = world.body;
  // You're in trouble: whoever came to help (and your party) go for the monsters around you.
  const rescue = helping(bot, world) || (bot.party && !world.dungeon && world.char.hp < world.stats.maxHp * 0.3);
  for (const m of world.mobs) {
    if (m.hp <= 0 || skip(m)) continue;
    // (Your companions hunt round you, not off across the map: life with you, 2026-12-06.)
    if (bot.party && !world.dungeon && !m.def.boss && !leashed(world, m)) continue;
    // Players out hunting on their own (not in your party) leave the monsters by you alone, so
    // nobody steals your kills; a queen back for a rematch draws them all in.
    if (!bot.party && !rescue && !m.def.boss && Math.abs(m.x - you.x) < 170 && Math.abs(m.y - you.y) < 90) continue;
    let score = Math.abs(m.x - body.x) + Math.abs(m.y - body.y) * 3;
    if (rescue) score = (Math.abs(m.x - you.x) + Math.abs(m.y - you.y) * 3) * 2 + score * 0.2;
    if (!bot.party && m.def.boss) score -= 600;
    if (members.some((o) => o !== bot && o.brain?.target === m)) score += 300;
    if (Math.sign(m.x - body.x) === -body.facing) score += 40;
    if (bot.ai.kind === 'guardian') score += (Math.abs(m.x - world.body.x) + Math.abs(m.y - world.body.y) * 3) * 0.5;
    if (bot.ai.kind === 'rusher') score -= 40 * world.mobs.filter((o) => o !== m && o.hp > 0 && Math.abs(o.x - m.x) < 120 && Math.abs(o.y - m.y) < 30).length;
    if (score < bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}

// Decides what to do in the field: pick a monster, choose a spot to fight it from on its ledge
// (or, for ranged fighters, anywhere in range), and when the map is clear, wander off to look
// somewhere else. Goals carry the surface they're on, so the path finder can get there.
function hunt(bot, world, members, rng) {
  const ai = bot.ai;
  const br = bot.brain;
  const body = bot.body;
  const st = ai.weapon;
  const nav = navOf(world.map);
  // Someone in the party is down: whoever's helping goes and stands by them.
  const by = bot.party ? standBy(bot, world, members, rng) : null;
  if (by) {
    const s = surfaceBelow(nav, by.x, by.y - 4);
    if (s >= 0) {
      br.target = null;
      br.goal = { x: by.x, y: nav.surfaces[s].yAt(by.x), mode: 'follow', surface: s };
      return;
    }
  }
  const target = huntTarget(bot, world, members);
  br.target = target;
  // Come to help with nothing to fight by you: they run over to you.
  if (!target && helping(bot, world) && !bot.gave) {
    // (A "Here!" ping calls them to the marker, not to wherever you've gone since.)
    const spot = bot.pingSpot && world.now < bot.pingSpot.until ? bot.pingSpot : null;
    const you = spot ? { x: spot.x, y: spot.y } : world.body;
    const s = spot ? surfaceBelow(nav, spot.x, spot.y - 4) : surfaceOf(nav, you);
    if (s >= 0) {
      const x = you.x + (Math.sign(body.x - you.x) || 1) * 30;
      br.goal = { x, y: you.y, mode: 'fight', surface: s };
      return;
    }
  }
  if (target) {
    if (br.fightOn !== target) {
      br.fightOn = target;
      br.fightSide = Math.sign(body.x - target.x) || ai.side;
    }
    const near = st.ranged ? 60 : 4;
    const along = (body.x - target.x) * br.fightSide;
    br.fought = world.now;
    // In a good spot already (ranged fighters can shoot up or down a ledge): hold it.
    if (body.onGround && along >= near && along <= st.reach * 0.95 && Math.abs(target.y - body.y) < st.lift) {
      br.goal = { x: body.x, y: body.y, mode: 'fight', surface: surfaceOf(nav, body) };
      return;
    }
    const s = surfaceBelow(nav, target.x, target.y);
    const surf = nav.surfaces[s];
    // (How far back a ranged one stands: a brave one closer in; All out! close, Stay back! far.)
    const stance = stanceFor(bot, world);
    const keep = Math.min(0.95, ai.keep * (stance === 'allout' ? 0.7 : stance === 'back' ? 1.15 : st.ranged ? 1.15 - braveOf(bot) * 0.3 : 1));
    const off = Math.max(near + 8, st.reach * keep);
    // Their side of it, unless that runs off the ledge.
    let x = target.x + br.fightSide * off;
    if (x < surf.x1 + 8 || x > surf.x2 - 8) {
      br.fightSide = -br.fightSide;
      x = target.x + br.fightSide * off;
    }
    // The goal's height is the ground's height right there: on a slope, a piece's `y` is only its
    // highest point, and a goal that looks higher than it is sends them jumping onto ledges.
    const gx = Math.max(surf.x1 + 8, Math.min(surf.x2 - 8, x));
    br.goal = { x: gx, y: surf.yAt(gx), mode: 'fight', surface: s };
    return;
  }
  br.fightOn = null;
  // Just finished one off: a moment to look around for the next.
  if (world.now - (br.fought ?? -9) < 0.9) return;
  // Your companion, with nothing to fight round you: she comes along with you (world/companions/life.js
  // has what she does by you when you stop).
  if (bot.party) {
    br.goal = byYou(bot, world);
    return;
  }
  if (br.goal?.mode === 'wander' && world.now < br.wanderUntil) return;
  wander(bot, world, nav, rng);
}

// Off to a random spot on a random ledge, for a while.
function wander(bot, world, nav, rng) {
  const br = bot.brain;
  const s = Math.floor(rng() * nav.surfaces.length);
  const surf = nav.surfaces[s];
  const x = between(Math.max(24, surf.x1 + 12), Math.min(world.map.width - 24, surf.x2 - 12), rng);
  br.goal = { x, y: surf.yAt(x), mode: 'wander', surface: s };
  br.wanderUntil = world.now + between(4, 9, rng) * bot.ai.patience;
}

// Walks a member to its goal in the field along a path over ledges and ropes, planned again
// when the goal moves to another surface, the body ends up somewhere unexpected, or every so
// often. A goal they can't reach is given up on for a while.
function fieldSteer(bot, world, members) {
  const br = bot.brain;
  const body = bot.body;
  const g = br.goal;
  const none = { left: false, right: false, up: false, down: false, jump: false };
  if (!body.rope) br.climbOff = 0;
  // On a rope with no way planned (a goal dropped or a path cleared mid-climb, or one that can't
  // be planned from a rope): finish the climb to a ledge, toward the goal when there is one, or
  // the nearer end, and plan again from there, rather than hang on the rope.
  const climbOff = () => {
    const r = body.rope;
    if (!r) return none;
    if (!br.climbOff) br.climbOff = g && g.y != null && Math.abs(g.y - body.y) > 8 ? Math.sign(g.y - body.y) : body.y - r.top < r.bottom - body.y ? -1 : 1;
    return { ...none, up: br.climbOff < 0, down: br.climbOff > 0 };
  };
  if (!g || g.surface < 0) return climbOff();
  const nav = navOf(world.map);
  const here = surfaceOf(nav, body);
  if (here >= 0 && (!br.path || br.pathTo !== g.surface || world.now > br.replanAt)) {
    br.path = findPath(nav, here, body.x, g.surface, g.x);
    br.pathTo = g.surface;
    br.replanAt = world.now + 1.5;
    if (!br.path) {
      if (br.target) br.skip = { mob: br.target, until: world.now + 8 };
      br.target = null;
      br.goal = null;
      return climbOff();
    }
  }
  if (!br.path) return climbOff();
  // On the goal's ledge: the usual calm approach (stop near it, keep apart from partymates),
  // walking only: the path finder already brought them to the right surface, so a goal that
  // looks a little higher (a slope) is no reason to jump or drop.
  if (!br.path.length && here === g.surface) return steerTo(bot, world, members, true);
  br.settled = false;
  const { intent, lost } = followPath(nav, body, br.path, g.x);
  if (lost) br.path = null;
  return intent;
}

// ---------- In town: hanging around near you ----------

// Decides where to be. Runs every few tenths of a second (each member's own reaction time), not
// every frame, which keeps movement calm.
function think(bot, world, members, rng) {
  // Off to stand by a fallen partymate and get them up (world/teamwork.js).
  if (bot.reviveGoal) {
    bot.brain.target = null;
    bot.brain.goal = bot.reviveGoal;
    return;
  }
  // Orders (world/orders.js): Regroup! brings her back to you before anything else.
  // (Back with you, she stays by you for the rest of it, fighting only what comes at you.)
  if (regrouping(bot, world)) {
    const you = world.body;
    if (Math.abs(bot.body.x - you.x) < 80 && Math.abs(bot.body.y - you.y) < 40) bot.regroup.back = true;
    if (!bot.regroup.back) {
      bot.brain.target = null;
      bot.brain.goal = goalAt(world, you.x - (you.facing || 1) * (44 + bot.slot * 24), you.y, 'follow');
      return;
    }
  }
  if (world.dungeon) roleThink(bot, world, rng);
  else if (!world.map.isTown) hunt(bot, world, members, rng);
  else return townThink(bot, world, rng);
  // Stay back: only what's at you or at her (a dungeon's tank still holds the monsters); otherwise by
  // your side, on the side away from the fight.
  if ((stanceFor(bot, world) === 'back' || regrouping(bot, world)) && !bot.down && !(world.dungeon && world.dungeon.roles?.[bot.id] === 'tank')) {
    const br = bot.brain;
    if (br.target && !closeIn(world, bot, br.target)) br.target = null;
    if (!br.target && !br.task) {
      const you = world.body;
      const fight = world.mobs.find((m) => m.hp > 0 && Math.abs(m.x - you.x) < 400 && Math.abs(m.y - you.y) < 120);
      const away = fight ? Math.sign(you.x - fight.x) || 1 : -(you.facing || 1);
      br.goal = goalAt(world, you.x + away * (34 + bot.slot * 20), you.y, 'fight');
    }
  }
}

// In town: hanging around near you.
function townThink(bot, world, rng) {
  const ai = bot.ai;
  const br = bot.brain;
  const b = world.body;
  const body = bot.body;
  const off = ai.spot * (1 + bot.slot * 0.35);
  // Their spot is on their own side of you, unless that's past the edge of the map.
  const mine = b.x + ai.side * off;
  const home = clampX(world.map, mine) === mine ? mine : b.x - ai.side * off;
  br.target = null;
  // They settle into their spot by you, with a little drift.
  const drift = br.still > 4 ? Math.sin(world.now * 0.4 + bot.slot) * 16 : 0;
  br.goal = { x: home + drift, y: b.y, mode: 'follow' };
}

const clampX = (map, x) => Math.max(24, Math.min(map.width - 24, x));

// Walks toward (tx, ty): ropes up, jumps to ledges, drops through them to get down.
function steer(bot, map, tx, ty) {
  const body = bot.body;
  const intent = { left: false, right: false, up: false, down: false, jump: false };
  const dx = tx - body.x;
  if (body.rope) {
    intent.up = ty < body.y - 2;
    intent.down = ty > body.y + 2;
    if (Math.abs(ty - body.y) < 3) {
      intent.jump = true;
      intent.right = dx > 0;
      intent.left = dx <= 0;
    }
    return intent;
  }
  const above = ty < body.y - 12;
  const below = ty > body.y + 12;
  if (above && body.onGround) {
    // A rope leading up toward the target?
    const rope = map.ropes.find((r) => r.bottom >= body.y - 2 && r.top <= body.y - 12 && r.top >= ty - 30 && Math.abs(r.x - body.x) < 160);
    if (rope && body.y - ty > 90) {
      if (Math.abs(rope.x - body.x) > 6) {
        intent.right = rope.x > body.x;
        intent.left = rope.x < body.x;
      } else intent.up = true;
      return intent;
    }
    // Otherwise jump up, moving toward the target.
    if (Math.abs(dx) < 70) intent.jump = true;
  } else if (below && body.onGround && body.surface && !body.surface.ground && Math.abs(dx) < 60) {
    intent.down = true;
    intent.jump = true;
  }
  if (Math.abs(dx) > 4) {
    intent.right = dx > 0;
    intent.left = dx < 0;
  }
  return intent;
}

// Gentle steering toward the goal: they stop inside a small radius and only start again once the
// goal has moved well away (no jitter), and keep a little space from each other. `level`: they're
// on the goal's surface already, so only walk along it.
function steerTo(bot, world, members, level = false) {
  const body = bot.body;
  const br = bot.brain;
  const g = br.goal;
  if (!g) return { left: false, right: false, up: false, down: false, jump: false };
  let tx = g.x;
  for (const o of members) {
    if (o === bot || !o.body) continue;
    const d = body.x - o.body.x;
    if (Math.abs(d) < 18 && Math.abs(body.y - o.body.y) < 10) tx += (d >= 0 ? 1 : -1) * (18 - Math.abs(d));
  }
  tx = clampX(world.map, tx);
  const dx = tx - body.x;
  const dy = level ? 0 : g.y - body.y;
  const startAt = g.mode === 'fight' ? 10 : 22;
  if (br.settled && Math.abs(dx) < startAt && Math.abs(dy) < 12) return { left: false, right: false, up: false, down: false, jump: false };
  br.settled = Math.abs(dx) < 6 && Math.abs(dy) < 12;
  if (br.settled) return { left: false, right: false, up: false, down: false, jump: false };
  const intent = steer(bot, world.map, tx, level ? body.y : g.y);
  // No twitchy turnarounds: a small correction the other way (or any in mid-air) waits until
  // they've come to a stop.
  const back = (intent.left && body.vx > 20) || (intent.right && body.vx < -20);
  if (back && (Math.abs(dx) < 16 || !body.onGround) && !body.rope) {
    intent.left = false;
    intent.right = false;
  }
  return intent;
}

// ---------- Raids: a queen's moves ----------
// Her moves are drawn on the ground a moment before they land (world/story.js). Most players see
// them coming and step out or jump (most of the time); whoever's standing in one when it goes
// off takes the hit.

function dodge(bot, world, intent, rng) {
  const body = bot.body;
  if (bot.dodge && world.now < bot.dodge.until) {
    Object.assign(intent, bot.dodge.intent);
    return;
  }
  bot.dodge = null;
  for (const z of world.zones ?? []) {
    if (z.hit || z.t < z.warn - 0.6 || !inZone(world, z, body)) continue;
    bot.dodged ??= new WeakSet();
    if (bot.dodged.has(z)) continue;
    bot.dodged.add(z);
    if (rng() > 0.8) continue;
    const away = Math.sign(body.x - (z.kind === 'lane' ? z.x + z.w / 2 : z.x)) || 1;
    const jump = z.kind === 'lane' && z.low;
    bot.dodge = { until: world.now + (jump ? 0.25 : 0.7), intent: { left: !jump && away < 0, right: !jump && away > 0, jump, up: false, down: false } };
    Object.assign(intent, bot.dodge.intent);
    return;
  }
}

// A field boss's warning landing on a member standing in it, as it lands on you (world/story.js): her
// dodge's i-frames take it, as yours do (hurtBot).
function fieldZoneHits(bot, world, rng) {
  for (const z of world.zones ?? []) {
    if (!z.hit || !z.damage || (z.from && z.from.hp <= 0)) continue;
    const seen = (bot.zonesHit ??= new WeakSet());
    if (seen.has(z)) continue;
    seen.add(z);
    if ((z.after ?? 0) > 0.05) continue;
    const on = inZone(world, z, bot.body);
    // (Seen land, and felt if it caught her: world/companions/lessons.js.)
    landed(bot, world, z, on && !untouchable(bot));
    if (on) hurtBot(bot, world, z.damage, z.from?.x ?? z.x, rng);
  }
}

// Something big (a queen's move) hitting a member out in the field.
export function hurtBot(bot, world, raw, fromX, rng = Math.random, by = null) {
  if (bot.down || !bot.body || !bot.stats || untouchable(bot)) return;
  bot.hp ??= bot.stats.maxHp;
  const dmg = Math.round(damageTaken(raw, bot.stats.wdef, rng) * (1 - cutOf(bot.buffs, world.now)));
  bot.hp = Math.max(0, bot.hp - dmg);
  bot.hurt = 0.3;
  bot.lunge = null;
  knockBack(bot.body, fromX);
  world.numbers.push({ x: bot.body.x, y: bot.body.y - bot.body.h - 6, text: `${dmg}`, color: '#ff8fa8', t: 0, small: true });
  if (bot.hp <= 0) fall(bot, world, rng, by);
}

// ---------- Monsters fight back (out in the field) ----------
// A monster a member hits goes after them (world.js), and touching them hurts as it hurts you.
// They drink a potion when they get low, while they have any; out of them and out of HP, they
// fall, a tombstone drops on them, and a few seconds later they're off back to town (a player
// hunting on their own logs back in a while later, a party member walks back in to you).

const BOT_INVULN = 0.7;
const DOWN_FOR = 4.5;

function takeHits(bot, world, dt, rng) {
  const body = bot.body;
  const max = bot.stats.maxHp;
  bot.hp ??= max;
  bot.potions ??= 1 + Math.floor(rng() * 5);
  if (bot.hurt > 0) bot.hurt = Math.max(0, bot.hurt - dt);
  bot.invuln = Math.max(0, (bot.invuln ?? 0) - dt);
  if (bot.down) return;
  // Resting between fights, they get their HP back slowly.
  if (bot.hp > 0 && !bot.brain?.target) bot.hp = Math.min(max, bot.hp + max * 0.03 * dt);
  if (bot.invuln <= 0 && !untouchable(bot)) {
    const box = { x: body.x - body.w / 2, y: body.y - body.h, w: body.w, h: body.h };
    const m = world.mobs.find((o) => o.hp > 0 && !(o.frozenUntil > world.now) && world.now - (o.attackAt ?? -9) >= MOB_ATTACK_GAP && touches(box, mobBox(o)));
    if (m) {
      m.attackAt = world.now;
      bot.invuln = BOT_INVULN;
      if (rng() < mobHitChance(m.def.acc, avoid(bot.stats))) {
        const dmg = Math.round(damageTaken(m.def.atk, bot.stats.wdef, rng) * (1 - cutOf(bot.buffs, world.now)));
        bot.hp = Math.max(0, bot.hp - dmg);
        bot.hurt = 0.3;
        bot.lunge = null;
        knockBack(body, m.x);
        bot.hitBy = { def: m.def, at: world.now };
        world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: `${dmg}`, color: '#ff8fa8', t: 0, small: true });
      } else world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: 'MISS', color: '#d4cbe8', t: 0, small: true });
    }
  }
  // A potion when they get low.
  if (bot.hp > 0 && bot.hp < max * 0.35 && world.now >= (bot.potionAt ?? 0) ) {
    bot.potionAt = world.now + 1.5;
    if (bot.potions > 0) {
      bot.potions -= 1;
      const add = Math.round(max * 0.5);
      bot.hp = Math.min(max, bot.hp + add);
      world.fx.push({ kind: 'heal', x: body.x, y: body.y, t: 0, dur: 1 });
      world.numbers.push({ x: body.x, y: body.y - body.h - 14, text: `+${add}`, color: '#7ee081', t: 0, small: true });
      // (in her own words: world/botfight.js callout)
      callout(world, bot, 'drink');
    }
  }
  if (bot.hp <= 0) fall(bot, world, rng, bot.hitBy && world.now - bot.hitBy.at < 3 ? bot.hitBy.def : null);
}

const touches = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// They fall, and say so: about what actually got them (`by`, the monster's def), when they know:
// a field monster by its kind ("that warg"), a boss or queen by her own name ("Tamamo got me").
function fall(bot, world, rng, by = null) {
  bot.down = true;
  if (bot.adv) world.bots?.advDown?.(bot);
  bot.tomb = true;
  bot.downAt = world.now;
  bot.attack = null;
  bot.lunge = null;
  bot.brain.target = null;
  const named = by && (by.boss || by.queen || /,/.test(by.name));
  const k = by ? (named ? by.name.split(',')[0] : by.name.toLowerCase()) : null;
  const lines = !by ? ['x_x', 'noooo', 'rip me', 'i died lol', 'how', 'brb dying']
    : named ? [`${k} got me x_x`, `rip me, ${k} wins`, `${k} hits so hard wtf`, `${k}: 1 me: 0`, `how is ${k} this strong`]
    : [`that ${k} hits hard wtf`, `${k} got me x_x`, `rip me, ${k} wins`, `how did the ${k} do that much`, `killed by a ${k} lol`];
  // (An adventurer is only ever knocked out, the guild's rule, and says so in their own words.)
  say(world, bot, bot.adv ? world.bots?.advFight?.(bot, 'dgDown') ?? 'Ow...' : pick2(lines), true, Boolean(bot.adv));
  if (bot.party) world.log(bot.adv ? `${bot.name} is knocked out! They'll be back on their feet in a bit.` : `${bot.name} died! They'll be back in a bit.`, '#ff8fa8');
}

// Down in the field: lying there under the tombstone, then off to town after a few seconds.
export const fieldDownOver = (bot, world) => bot.down && bot.tomb && world.now - bot.downAt > DOWN_FOR;

// ---------- Other players hunting the same map ----------
// A player out hunting on their own (world/bots.js keeps a few on the map you're on): the same
// hunting as a party member in the field (finding monsters, paths over ledges and ropes, their
// own weapon and playstyle), but they never take the monsters by you, their kills give you
// nothing, and they don't heal you.
// The brain every other player runs, out hunting on their own, in your party, or in a dungeon
// group: think at their own pace (`o.think` decides where to be and what to fight: hunting the map,
// staying by you in town, or their role in a dungeon run), walk there over ledges and ropes, dodge
// (or hop the Root Slam), fight what they're after with their own moves and skills, and, with
// nothing to do, fall into their idle habits. `o.canThink` and `o.canFight` hold them back (someone
// on the way out), `o.giveUp` is where they head after giving up on a goal, and `o.beforeFight`
// lets a caller drop a target first (a hunter leaves your monsters to you).
function live(bot, world, peers, dt, rng, o) {
  const map = world.map;
  const br = bot.brain;
  const body = bot.body;
  const none = () => ({ left: false, right: false, up: false, down: false, jump: false });
  br.think -= dt;
  if (br.think <= 0 && o.canThink !== false) {
    br.think = between(bot.ai.react[0], bot.ai.react[1], rng);
    o.think();
  }
  o.afterThink?.();
  const busy = bot.attack && ['pray', 'cheer', 'flip', 'roar', 'guard', 'aimshot'].includes(bot.attack.pose) && !bot.attack.fighting;
  const intent = busy ? none() : map.isTown ? steerTo(bot, world, peers) : fieldSteer(bot, world, peers);
  // In a dungeon, hop over the Root Slam; out in the field, out of a queen's way.
  if (world.dungeon && jumpNow(world, body)) intent.jump = true;
  else if (!map.isTown) dodge(bot, world, intent, rng);
  // Out of a heavy blow winding up at them.
  if (!map.isTown) evade(bot, world, intent, rng, world.dungeon?.roles?.[bot.id] ?? null);
  // Walking into something and getting nowhere: plan again, and give up on that monster.
  const pushing = (intent.left || intent.right) && body.onGround;
  br.stall = pushing && Math.abs(body.x - (br.lastX ?? body.x)) < 0.3 ? (br.stall ?? 0) + dt : 0;
  br.lastX = body.x;
  if (br.stall > 1.5) {
    br.path = null;
    if (br.target) br.skip = { mob: br.target, until: world.now + 6 };
    br.target = null;
    br.goal = o.giveUp ?? null;
    br.stall = 0;
  }
  // A companion fights as you do, in a fighter world of her own: her brain's keys, your body and
  // moves (world/companions/).
  return liveTwin(bot, world, intent, dt, rng, o, peers);
}

// A companion's tick, after the party's thinking and steering: walking where the steering says, and
// once her target's in her reach, her brain's fighting keys instead (world/companions/brain.js), all
// played by her fighter world (world/companions/twin.js).
function liveTwin(bot, world, intent, dt, rng, o, peers) {
  const br = bot.brain;
  const body = bot.body;
  const w = bot.twin;
  const m = br.target;
  const st = bot.ai.weapon;
  const aloft = !body.onGround && !body.rope;
  // (Never from a rope: she climbs off first, as you would.)
  const inReach = m && m.hp > 0 && (body.onGround || aloft) && Math.abs(m.x - body.x) <= st.reach + m.def.w / 2 + (aloft ? 30 : 0) && Math.abs(m.y - body.y) < (aloft ? 170 : Math.max(50, st.lift));
  giveUpOutOfReach(bot, world, m, inReach, dt, o.giveUp);
  // (Mid-move she keeps her hands on it till it's done: a held skill held, a string played out.)
  // (A spot she has to be on first, a mechanic's (the Root Seal, a side of a shield) or a friend
  // to stand by or a step back when low ('follow'): she gets there, then fights from it.)
  const g = br.goal;
  const away = g && (g.coop || g.mode === 'follow') && (Math.abs(g.x - body.x) > 10 || (g.y != null && Math.abs(g.y - body.y) > 14));
  // (Standing in a dungeon warning: out of it first, never a swing more.)
  const inDanger = Boolean(world.dungeon && dangerFor(world, body, bot));
  const fighting = o.canFight !== false && !away && !inDanger && (inReach || (bot.hands?.queue?.length && twinBusy(bot) && m && m.hp > 0));
  // (Her dodge, pressed the moment something's about to land on her: world/companions/sense.js.)
  const dodge = dodgeKeys(bot, world, w, rng);
  // (Her support: the heal, a tank's yell, whenever it's needed: world/companions/brain.js.)
  const goTo = dodge ? null : supportKeys(bot, world, w, rng);
  const support = !dodge && !fighting ? queuedKeys(bot) : null;
  // (The healer heading over to someone hurt: she makes her way there, over ledges and all; the
  // fight can wait.)
  const heading = Boolean(goTo) && !support && !world.map.isTown && (Math.abs(goTo.x - body.x) > 30 || Math.abs(goTo.y - body.y) > 40);
  if (heading) {
    br.goal = goalAt(world, goTo.x, goTo.y, 'fight');
    br.target = null;
    Object.assign(intent, fieldSteer(bot, world, peers));
  }
  let keys;
  if (dodge) {
    letGo(bot);
    keys = dodge;
  } else if (support) keys = support;
  else if (fighting && bracing(bot, world, w) && !twinBusy(bot)) {
    // (Something she's read is about to land on her: no new move, her dodge kept for it.)
    letGo(bot);
    keys = new Set();
  }
  else if (heading) {
    letGo(bot);
    keys = walkKeys(intent);
  } else if (fighting && !(bot.evade && world.now < bot.evade.until) && !(bot.dodge && world.now < bot.dodge.until)) keys = fightKeys(bot, world, w ?? { body, char: bot.char }, m, rng);
  else {
    letGo(bot);
    keys = walkKeys(intent);
    o.idle?.();
  }
  // (Out of a dungeon warning, she waits at its edge till it's gone off: no step, no lunging move back in.)
  if (!dodge && world.dungeon) {
    for (const [k, way] of [['ArrowLeft', -1], ['ArrowRight', 1]]) if (keys.has(k) && intoDanger(world, body, way, bot)) keys.delete(k);
    if (fighting && intoDanger(world, body, body.facing, bot)) {
      letGo(bot);
      keys = new Set();
    }
  }
  // (Her mount, when she has one: on to get about, off to fight or stand about: world/botride.js.)
  keys = rideKeys(bot, world, bot.twin, keys, intent, dt, { fighting: fighting || (Boolean(br.target) && !world.map.isTown), busy: Boolean(dodge || support || heading) });
  stepTwin(world, bot, dt, keys);
  bot.riding = bot.twin.riding?.id ?? null;
  // (What the moment taught her: world/companions/lessons.js.)
  tickLessons(bot, world, bot.twin, dt);
  br.stopped = body.onGround && Math.abs(body.vx) < 8 ? (br.stopped ?? 0) + dt : 0;
  bot.attack = null;
  bot.x = body.x;
}

export function tickHunter(bot, world, hunters, dt, rng) {
  const map = world.map;
  bot.stats ??= computeStats(bot.char);
  bot.ai ??= makeAI(bot, rng);
  bot.brain ??= { think: between(0.2, 0.8, rng), goal: null, target: null, settled: false, still: 0, habitIn: between(4, 10, rng), healIn: 99 };
  bot.stuck ??= 0;
  const br = bot.brain;
  const body = bot.body;
  takeHits(bot, world, dt, rng);
  if (bot.down) {
    stepBody(body, map, { left: false, right: false, up: false, down: false, jump: false }, dt, { speed: 0, jump: 0 });
    bot.attack = null;
    bot.x = body.x;
    return;
  }
  live(bot, world, hunters, dt, rng, {
    // (Out on their own they fight as you do too, in a fighter world of their own; their kills
    // are their own, `stranger`.)
    think: () => hunt(bot, world, hunters, rng),
    canThink: !bot.leaving,
    // (At a life spot, or on the way to one, they leave the monsters be: world/botlife.js.)
    afterThink: () => {
      if (bot.leaving) br.goal = bot.leaving;
      else if (bot.life?.goal) {
        br.goal = bot.life.goal;
        br.target = null;
      }
    },
    giveUp: bot.leaving ?? null,
    canFight: !bot.leaving && !bot.life,
    // (A monster that's wandered over to you is yours now.)
    beforeFight: () => {
      const m = br.target;
      if (m && !m.def.boss && !helping(bot, world) && Math.abs(m.x - world.body.x) < 150 && Math.abs(m.y - world.body.y) < 90) br.target = null;
    },
  });
}

// Back from town after dying: in through the portal nearest you, a little sheepish.
function walkBackIn(bot, world) {
  const b = world.body;
  const portals = world.map.portals.filter((p) => !p.hidden && !p.dungeon).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x));
  const p = world.map.isTown || world.dungeon ? null : portals[0];
  bot.away = null;
  bot.map = world.map.id;
  bot.body = createBody(p ? p.x : b.x - b.facing * FOLLOW_GAP, p ? p.y : b.y);
  bot.appear = 1;
  Object.assign(bot.brain, { goal: null, target: null, path: null });
  if (bot.adv) say(world, bot, world.bots?.advFight?.(bot, 'dgUp'), false, true);
  world.log(`${bot.name} is back.`, '#9fe0b0');
}

// Members level up from the party's kills too.
export function shareKill(bots, world, mob) {
  for (const bot of partyMembers(bots)) {
    if (bot.map !== world.map.id) continue;
    // (An adventurer's EXP goes to their own life in the guild, by its growth rules, and their
    // body catches up with them: world/adventurers/bodies.js.)
    if (bot.adv) {
      bots.advExp?.(bot, Math.round(mob.def.exp * 0.5));
      continue;
    }
    const before = bot.char.level;
    gainExp(bot.char, Math.round(mob.def.exp * 0.5));
    if (bot.char.level > before) {
      autoAssignAp(bot.char);
      bot.level = bot.char.level;
      bot.stats = computeStats(bot.char);
      world.fx.push({ kind: 'levelup', x: bot.body?.x ?? bot.x, y: bot.body?.y ?? groundAt(world.map, bot.x), t: 0, dur: 1.6 });
      world.log(`${bot.name} reached level ${bot.level}!`, '#ffe36b');
    }
  }
}

export function updateParty(bots, world, dt) {
  const rng = bots.rng;
  // Answers to invites.
  for (const bot of bots.list) {
    if (!bot.invite) continue;
    bot.invite.at -= dt;
    if (bot.invite.at <= 0) answer(bots, bot, world);
  }
  const members = partyMembers(bots);
  world.partySize = members.length;
  const b = world.body;
  const map = world.map;
  const youStill = Math.abs(b.vx) < 8 && b.onGround;
  members.forEach((bot, i) => {
    bot.slot = i;
    bot.ai ??= makeAI(bot, rng);
    bot.brain ??= { think: 0, goal: null, target: null, settled: false, still: 0, habitIn: 6, healIn: 6 };
    const br = bot.brain;
    // (While a scene plays on a set - the Queen's bedchamber - they wait where they are.)
    if (world.cine?.home) return;
    // Died out in the field and gone back to town for a bit: then they walk back in to you.
    if (bot.away) {
      if (world.now < bot.away && !world.dungeon) return;
      walkBackIn(bot, world);
    }
    // Following you to a new map: they arrive right behind you, a beat apart.
    if (bot.map !== map.id || !bot.body) {
      bot.map = map.id;
      bot.body = createBody(b.x - b.facing * (FOLLOW_GAP + i * 14), b.y);
      bot.body.onGround = b.onGround;
      bot.appear = 1 + i * 0.25;
      br.goal = null;
      br.target = null;
      br.think = 0.2 + i * 0.15;
    }
    const body = bot.body;
    // (Frozen in time, world/twins.js: held right where they are.)
    if (body.frozenUntil > world.now) {
      body.vx = 0;
      body.vy = 0;
      return;
    }
    bot.stats ??= computeStats(bot.char);
    if (!world.dungeon && !map.isTown) {
      takeHits(bot, world, dt, rng);
      fieldZoneHits(bot, world, rng);
    }
    // Fallen in the field, a few seconds under the tombstone, then off to town.
    if (fieldDownOver(bot, world)) {
      Object.assign(bot, { down: false, tomb: false, hp: bot.stats.maxHp, potions: 1 + Math.floor(rng() * 5), away: world.now + between(20, 40, rng), body: null, bubble: null });
      return;
    }
    // Fallen (in a dungeon they lie where they fell until someone gets them up).
    if (bot.down) {
      bot.attack = null;
      stepBody(body, map, { left: false, right: false, up: false, down: false, jump: false }, dt, { speed: 0, jump: 0 });
      bot.x = body.x;
      return;
    }
    // In town, lost or stuck: catch up with a shimmer, as if they'd taken a shortcut. (In the
    // field they're off on their own.)
    const far = map.isTown && (Math.abs(body.x - b.x) > 480 || Math.abs(body.y - b.y) > 220);
    bot.stuck = far ? bot.stuck + dt : Math.max(0, bot.stuck - dt);
    const below = map.isTown && !b.rope && body.onGround && b.onGround && Math.abs(body.y - b.y) > 40;
    bot.lowFor = below ? (bot.lowFor ?? 0) + dt : 0;
    if (bot.stuck > 3 || bot.lowFor > 6 * bot.ai.patience) {
      Object.assign(body, { x: b.x - b.facing * (FOLLOW_GAP + i * 14), y: b.y, vx: 0, vy: 0, rope: null, onGround: b.onGround, surface: b.surface });
      bot.stuck = 0;
      bot.lowFor = 0;
      bot.appear = 1;
      br.goal = null;
    }
    // The shared brain: what to do comes from think() (hunting, by you in town, or their role in
    // a dungeon run).
    br.still = youStill ? br.still + dt : 0;
    live(bot, world, members, dt, rng, {
      // (Every companion fights in a fighter world of her own: world/companions/twin.js.)
      think: () => think(bot, world, members, rng),
      // (Helping you at a life spot, they head for their place beside it: world/coop-life.js.)
      afterThink: () => {
        const help = helpGoal(bot);
        if (help) {
          br.goal = help;
          br.target = null;
          return;
        }
        // (Boss mechanics and party quests: world/coop.js.)
        coopAfterThink(bot, world);
      },
      // (In a dungeon, the tank gets the monster first.)
      canFight: !bot.lifeHelp && !holdFire(bot, world),
      idle: () => {
        // Standing about in town: look where you're headed if you're on the move, or at you if not.
        if (map.isTown && br.stopped > 0.35 && br.goal?.mode !== 'fight') body.facing = youStill ? (b.x < body.x ? -1 : 1) : b.facing;
      },
    });
    // Healers patch you up between fights (or mid-fight if you're in trouble).
    if (world.dungeon) {
      const healerUp = members.some((o) => o !== bot && !o.down && world.dungeon.roles[o.id] === 'healer');
      drink(bot, world, healerUp, rng);
    }
    // (Healers heal with their own Healing Wave, in a run or out: world/companions/brain.js supportKeys.)
    // (Her life with you between fights: world/companions/life.js.)
    tickWithYou(bot, world, dt, rng);
    tickCheer(bot, world);
    if (bot.appear > 0) bot.appear = Math.max(0, bot.appear - dt * 1.5);
    // Party chat.
    bot.nextLine -= dt;
    if (bot.nextLine <= 0 && !bot.bubble) {
      bot.nextLine = between(70, 150, rng) * Math.max(1, members.length / 2);
      const line = bot.adv ? bots.advLine?.(bot, { aloud: false }) : null;
      botChat(world, bot, line, { prefix: '[Party] ', color: '#9fe0b0', voiced: Boolean(bot.adv) });
    }
  });
  // Co-op life skills: helpers at your spot, and feasts wearing off (world/coop-life.js).
  tickHelpers(bots, world, dt);
  tickBotBuffs(bots, world);
  // What's coming, called out by whoever sees it.
  if (members.length && !map.isTown) tickCallouts(world, members);
}
