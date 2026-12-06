// A companion's hands (2026-12-06, the party remake): what she presses, tick by tick, to fight the way
// a good player of her job would, through the keys you have and nothing else (her fighter world,
// world/companions/twin.js, plays them exactly as it would play yours).
//
// Where she goes and what she's after is the party's thinking (world/party.js: hunting the map, her
// role in a dungeon run, standing by the fallen, a ping); this is the fight itself once she's there:
//   - facing it first (a tap of the arrow its way), never swinging at air;
//   - her job's Z string, tapped to its own rhythm, with the command moves mixed in (the launcher on
//     something light, then up after it for the air string; the dash attack running in);
//   - her hotbar, read like a player reads it: each skill kept for what it's good at (a pack round
//     her, a line ahead, a boss, closing a gap, getting out), only off cooldown and with the MP for it,
//     held for as long as a held one is worth, with a little of her own taste in which she likes;
//   - the blinks and the backflip as a way out (low, or something big winding up at her).
// Her personality (data/adventurers.js traits) shades all of it: a brave one closes in, a patient one
// waits for the right moment, a proud one reaches for the big skills, a driven one never lets up.
import { SKILLS } from '../../data/skills.js';
import { ADVENTURER_BY_ID } from '../../data/adventurers.js';
import { cooldownLeft, castBlocker } from '../combat.js';
import { skillAt } from '../../data/skills.js';
import { groupOf, isUp, hpOf, maxHpOf } from '../dungeon.js';
import { callout } from '../botfight.js';
import { passOdds, passed, healYouAt, tried, worked, careful } from './lessons.js';
import { stanceFor } from '../orders.js';

const between = (a, b, rng) => a + rng() * (b - a);
const alive = (m) => m && m.hp > 0 && !m.dying;
const TICK = 1 / 60;

// What each hotbar skill is for: `use` picks the moment (a score, 0 = not now) from the fight as she
// sees it (`f`: how far her target is ahead, the pack round her and in a line ahead, a boss, her HP),
// `hold` how long a held one is held (seconds), `aim` the arrows held with it (a blink's way).
const USE = {
  // The Warrior.
  whirligig: { use: (f) => (f.round >= 3 ? 3 : f.round >= 2 ? 1.6 : f.boss && f.dx < 70 ? 0.8 : 0), hold: [1.4, 2.6] },
  bullrush: { use: (f) => (f.line >= 3 && f.dx < 220 ? 3 : f.line >= 2 && f.dx < 180 ? 1.5 : 0), hold: [0.7, 1.4] },
  earthsplitter: { use: (f) => (f.boss && f.dx < 110 ? 2.6 : f.line >= 3 && f.dx < 160 ? 2 : f.tough && f.dx < 90 ? 1.2 : 0) },
  battleshout: { use: (f) => (f.tank && f.loose ? 3.5 : f.round >= 3 || (f.boss && f.dx < 200) ? (f.tank ? 3 : 1.2) : 0) },
  swordboomerang: { use: (f) => (f.dx > 90 && f.dx < 300 ? 2 : f.line >= 2 && f.dx < 260 ? 1.2 : 0) },
  leapslam: { use: (f) => (f.dx > 110 && f.dx < 260 && f.level ? 2.2 : f.round >= 3 ? 1.4 : 0) },
  // The Mage.
  meteorbonk: { use: (f) => (f.boss && f.dx < 260 ? 2.6 : f.pack >= 3 && f.dx < 260 ? 2.2 : 0), hold: [0.9, 1.8] },
  fireballgolf: { use: (f) => (f.dx < 300 ? (f.pack >= 2 ? 2 : 1.2) : 0) },
  lightningrod: { use: (f) => (f.dx < 170 ? (f.pack >= 3 ? 2.6 : f.pack >= 2 ? 1.4 : 0.6) : 0) },
  blizzard: { use: (f) => (f.pack >= 3 && f.dx < 200 ? 2.8 : f.boss && f.dx < 180 ? 1.4 : 0), hold: [1.4, 2.6] },
  // The Archer.
  bombarrow: { use: (f) => (f.dx < 320 ? (f.pack >= 3 ? 2.4 : f.boss ? 1.8 : 0.8) : 0) },
  arrowrain: { use: (f) => (f.pack >= 3 && f.dx < 300 ? 2.8 : f.boss && f.dx < 280 ? 1.2 : 0) },
  balloonarrow: { use: (f) => (!f.boss && f.dx < 300 && f.pack <= 2 ? 1.4 : 0) },
  ricochetarrow: { use: (f) => (f.pack >= 3 && f.dx < 300 ? 2.4 : f.pack >= 2 ? 1.2 : 0) },
  // The Thief.
  phantomrush: { use: (f) => (f.dx < 220 ? (f.pack >= 3 ? 2.4 : 1) : 0) },
  whirldance: { use: (f) => (f.pack >= 3 && f.dx < 200 ? 3 : f.boss && f.dx < 200 ? 2 : 0), hold: [1.4, 2.6] },
  twinboomerang: { use: (f) => (f.dx > 60 && f.dx < 240 ? 1.8 : 0) },
  flashstorm: { use: (f) => (f.boss && f.dx < 220 ? 2.6 : f.pack >= 3 && f.dx < 220 ? 2.6 : 0) },
  // Ways out (and in), not damage: used by `escape` and `close`, never as a blow.
  thunderblink: { move: true },
  shadowdash: { move: true },
  grapplearrow: { move: true },
  backflipshot: { use: (f) => (f.dx < 60 && !f.boss ? 1.4 : 0), out: true },
  healingwave: { heal: true },
};

// Her taste (from her traits): how often she reaches for her skills over the Z string, and how long
// she waits between presses (a mash or a measured beat).
function tasteOf(bot) {
  const t = ADVENTURER_BY_ID[bot.adv]?.traits ?? { bravery: 0.5, drive: 0.5, patience: 0.5, pride: 0.5, warmth: 0.5, curiosity: 0.5 };
  return {
    skills: 0.45 + t.pride * 0.35 + t.curiosity * 0.2,
    beat: 0.1 + t.patience * 0.06 - t.drive * 0.03,
    brave: t.bravery,
    t,
  };
}

// Her way of fighting, for the party panel and her profile: the trait that shapes her fight most
// (the same traits that shade every choice here and in her lessons), in a word and a line.
const WAYS = {
  bravery: { label: 'Bold', color: '#ff7a6b', text: 'Closes in, and picks her own monster when yours already has enough on it.' },
  pride: { label: 'Show-off', color: '#f08ac0', text: 'Reaches for her big skills.' },
  patience: { label: 'Steady', color: '#5aa8ff', text: 'Reads boss moves early, and waits for the right moment.' },
  drive: { label: 'Relentless', color: '#ffa04d', text: 'Keeps her eyes up and never lets up between blows.' },
  warmth: { label: 'Team player', color: '#3fc48a', text: 'Sends monsters up for you to catch.' },
  curiosity: { label: 'Curious', color: '#b48cff', text: 'Likes trying her skills.' },
};
export function fightWay(bot) {
  const t = ADVENTURER_BY_ID[bot?.adv]?.traits;
  if (!t) return null;
  return WAYS[Object.keys(WAYS).reduce((a, k) => (t[k] > t[a] ? k : a))];
}

// The fight as she sees it, round her target `m`.
function sizeUp(bot, world, w, m) {
  const b = w.body;
  const ahead = (o) => (o.x - b.x) * b.facing;
  const live = world.mobs.filter((o) => alive(o) && !o.held && Math.abs(o.y - b.y) < 80);
  return {
    dx: Math.abs(m.x - b.x),
    dy: m.y - b.y,
    level: Math.abs(m.y - b.y) < 30,
    boss: Boolean(m.def.boss),
    tough: m.hp > (bot.stats?.matk ?? 0) * 6 || (m.def.hp ?? 0) > 20 * (bot.level ?? 1),
    round: live.filter((o) => Math.abs(o.x - b.x) < 95).length,
    line: live.filter((o) => ahead(o) > -10 && ahead(o) < 260).length,
    pack: live.filter((o) => Math.abs(o.x - m.x) < 130).length,
    hp: (bot.hp ?? 1) / (bot.stats?.maxHp ?? 1),
    tank: tankOf(bot, world),
    loose: loose(bot, world, w).length,
  };
}

// Whether she's the group's tank: her seat in a dungeon run, or a guardian at heart out in the field.
const tankOf = (bot, world) => (world.dungeon ? world.dungeon.roles?.[bot.id] === 'tank' : bot.ai?.kind === 'guardian');
const healerOf = (bot, world) => (world.dungeon ? world.dungeon.roles?.[bot.id] === 'healer' : bot.ai?.kind === 'healer');

// The monsters near her going after someone else (a dungeon monster's top threat, or one in the field
// chasing you): what a tank's yell is for.
function loose(bot, world, w) {
  const b = w.body;
  const mine = (m) => (world.dungeon ? topThreat(m, world.now) === bot.id : m.tauntUntil > world.now && m.tauntBody === b);
  const after = (m) => (world.dungeon ? m.engaged && topThreat(m, world.now) != null : (m.def.aggro && world.now < m.aggroUntil) || m.tauntUntil > world.now);
  return world.mobs.filter((m) => alive(m) && Math.abs(m.x - b.x) < 230 && Math.abs(m.y - b.y) < 120 && after(m) && !mine(m));
}
function topThreat(m, now) {
  if (m.taunt && m.taunt.until > now && m.taunt.id) return m.taunt.id;
  let best = null;
  for (const [id, v] of Object.entries(m.threat ?? {})) if (!best || v > best.v) best = { id, v };
  return best?.id ?? null;
}

// Her support, whatever she's doing (out of reach of anything, between fights, mid-string): the
// heal when people by her are hurt (the group's healer reaches for it sooner, and goes over to someone
// hurt out of its reach), and a tank's yell when monsters near her go after someone else. Queues the
// press (played by fightKeys, or queuedKeys away from a fight); returns where she should go to heal
// someone ({ x, y }), or null.
export function supportKeys(bot, world, w, rng) {
  if (!w || w.dead || bot.down) return null;
  const me = (bot.hands ??= { queue: [], lastSkill: null, z: 0 });
  const healer = healerOf(bot, world);
  const hc = codeOf(w, 'healingwave');
  if (hc && ready(w, 'healingwave')) {
    const reach = (skillAt('healingwave', w.char.skills.healingwave).reach ?? 150) * 0.9;
    const b = w.body;
    const near = groupOf(world).filter((g) => isUp(world, g) && g.body && Math.abs(g.body.x - b.x) <= reach && Math.abs(g.body.y - b.y) < 60);
    const f = near.map((g) => hpOf(world, g) / Math.max(1, maxHpOf(world, g)));
    // (How low counts as hurt: for you, sooner if she's seen you take a beating, world/companions/lessons.js.)
    const youAt = (k) => (g) => (g.id === 'you' ? healYouAt(bot, world, k) : k);
    const low = (k) => f.filter((v, i) => v < youAt(k)(near[i])).length;
    const need = healer ? low(0.5) >= 1 || low(0.75) >= 2 || (low(0.7) >= 1 && !world.mobs.some((m) => alive(m) && Math.abs(m.x - b.x) < 300)) : low(0.35) >= 1 || low(0.6) >= 2;
    // (A beat of her own before she reacts, once per need.)
    if (need) {
      me.healSeen ??= world.now + between(0.15, 0.45, rng);
      if (world.now >= me.healSeen) {
        me.healSeen = null;
        me.queue = [{ keys: [hc], t: TICK * 3 }, { keys: [], t: TICK * 2 }];
        me.support = true;
        // (She says so, in her own words, when it's you or her in trouble.)
        const you = near.findIndex((g) => g.id === 'you');
        const self = near.findIndex((g) => g.bot === bot);
        if (you >= 0 && f[you] < 0.5) callout(world, bot, 'heal');
        else if (self >= 0 && f[self] < 0.5) callout(world, bot, 'healSelf');
        return null;
      }
    } else me.healSeen = null;
    // (The healer goes to whoever's hurt out of her reach, the lowest first.)
    if (!need && healer) {
      const far = groupOf(world)
        .filter((g) => isUp(world, g) && g.body && !(g.bot === bot) && Math.abs(g.body.y - b.y) < 140 && hpOf(world, g) / Math.max(1, maxHpOf(world, g)) < 0.6)
        .sort((a, c) => hpOf(world, a) / maxHpOf(world, a) - hpOf(world, c) / maxHpOf(world, c))[0];
      if (far) return { x: far.body.x, y: far.body.y };
    }
  }
  const sc = codeOf(w, 'battleshout');
  if (sc && tankOf(bot, world) && !(w.char.buffs?.battleshout?.until > world.now) && ready(w, 'battleshout') && loose(bot, world, w).length) {
    me.shoutSeen ??= world.now + between(0.2, 0.6, rng);
    if (world.now >= me.shoutSeen) {
      me.shoutSeen = null;
      me.queue = [{ keys: [sc], t: TICK * 3 }, { keys: [], t: TICK * 2 }];
      me.support = true;
    }
  } else me.shoutSeen = null;
  return null;
}

// Her hands' queue played out on its own (a support press queued above, away from any fight).
export function queuedKeys(bot) {
  const me = bot.hands;
  if (!me?.support || !me.queue.length) {
    if (me) me.support = false;
    return null;
  }
  const cur = me.queue[0];
  cur.t -= TICK;
  if (cur.t <= 0) me.queue.shift();
  return new Set(cur.keys);
}

// Whether her hotbar skill on `code` can go now: learned, off cooldown, the MP for it, nothing
// blocking it.
function ready(w, id) {
  const lv = w.char.skills[id] ?? 0;
  if (!lv || cooldownLeft(w, id) > 0) return false;
  const mp = skillAt(id, lv).mp ?? 0;
  return w.char.mp >= mp && !castBlocker(w, id);
}
const codeOf = (w, id) => Object.entries(w.char.hotkeys).find(([, b]) => b?.skill === id)?.[0] ?? null;

// The next thing she'll do with her hands: a list of { keys, t } (keys held for t seconds).
function plan(bot, world, w, m, rng) {
  const me = (bot.hands ??= { queue: [], lastSkill: null, z: 0 });
  const taste = (me.taste ??= tasteOf(bot));
  const b = w.body;
  const toward = m.x < b.x ? 'ArrowLeft' : 'ArrowRight';
  const way = m.x < b.x ? -1 : 1;
  // Facing it first: a tap of the arrow its way (on the floor that turns her where she stands).
  if (b.facing !== way && Math.abs(m.x - b.x) > 6) return [{ keys: [toward], t: TICK * 2 }];
  const f = sizeUp(bot, world, w, m);
  // Your order (world/orders.js): All out! (every skill, held full, never careful) or Stay back (short,
  // safe moves, nothing that sends her off after a launch).
  const stance = stanceFor(bot, world);
  const wary = stance === 'back' || (stance !== 'allout' && careful(bot, world));
  // Combos with you (world/teamwork.js Team Catch): one sent up high by someone else, she jumps up
  // after it and plays her air string on it; one by you and light enough, she sends it up for you.
  const up = m.air ?? 0;
  if (stance !== 'back' && m.lift && m.lift.by !== bot.id && up > 40 && !f.boss && b.onGround && f.dx < 80) {
    return [{ keys: ['Space'], t: TICK * Math.round(between(5, 9, rng)) }, { keys: [], t: between(0.06, 0.12, rng) }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.12 }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.12 }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.1 }];
  }
  const you = world.body;
  const byYou = bot.party && !world.dead && you.onGround && Math.abs(you.x - m.x) < 120 && Math.abs(you.y - m.y) < 40;
  // (More to you if you catch them, fewer if they keep falling: world/companions/lessons.js.)
  if (stance !== 'back' && byYou && !f.boss && !m.def.fly && !m.lift && f.dx < 60 && f.pack <= 2 && b.onGround && rng() < 0.25 * (0.6 + taste.t.warmth * 0.8) * passOdds(bot, world)) {
    // (Up it goes, and she leaves it to you: no chasing it up herself.)
    me.passAt = world.now;
    passed(bot, m, world.now);
    return [{ keys: ['ArrowUp', 'KeyZ'], t: TICK * 3 }, { keys: [], t: between(0.45, 0.7, rng) }];
  }
  // A hotbar skill, now and then, for what it's for.
  if (rng() < (stance === 'allout' ? Math.min(0.95, taste.skills * 1.5) : taste.skills * 0.5)) {
    const choices = [];
    for (const [code, bnd] of Object.entries(w.char.hotkeys)) {
      const id = bnd?.skill;
      const u = USE[id];
      if (!u?.use || !ready(w, id)) continue;
      let score = u.use(f);
      // (All out!: every skill she has, the moment it's back, whether or not it's the best moment.)
      if (score <= 0 && stance === 'allout' && !u.out) score = 0.4;
      if (score <= 0) continue;
      if (id === me.lastSkill && stance !== 'allout') score *= 0.35;
      // (What's worked for her on this kind of fight, world/companions/lessons.js.)
      score *= worked(bot, world, id, f);
      choices.push({ id, code, score: score * between(0.75, 1.25, rng) });
    }
    if (choices.length) {
      choices.sort((a, b2) => b2.score - a.score);
      const c = choices[0];
      me.lastSkill = c.id;
      const u = USE[c.id];
      // (Careful, hit again and again just now: nothing held long.)
      const hold = u.hold ? (stance === 'allout' ? u.hold[1] : Math.min(wary ? u.hold[0] * 0.5 : 9, between(u.hold[0], u.hold[1], rng))) : TICK * 3;
      tried(bot, w, c.id, f, hold);
      return [{ keys: [c.code], t: hold }, { keys: [], t: TICK * 2 }];
    }
  }
  // The launcher and up after it, on something light that can go up (not while careful).
  if (!wary && !f.boss && !m.def.fly && f.dx < 60 && f.pack <= 2 && b.onGround && rng() < 0.12) {
    return [{ keys: ['ArrowUp', 'KeyZ'], t: TICK * 3 }, { keys: [], t: 0.22 }, { keys: ['Space'], t: TICK * 4 }, { keys: [], t: 0.06 }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.12 }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.12 }, { keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: 0.1 }];
  }
  // Her Z string: a tap, then the beat to the next.
  return [{ keys: ['KeyZ'], t: TICK * 3 }, { keys: [], t: Math.max(TICK * 2, taste.beat + between(-0.02, 0.04, rng)) }];
}

// This tick's keys while she fights `m` (in reach: world/party.js decides that).
export function fightKeys(bot, world, w, m, rng) {
  const me = (bot.hands ??= { queue: [], lastSkill: null, z: 0 });
  if (!me.queue.length) {
    me.support = false;
    me.queue = plan(bot, world, w, m, rng);
  }
  const cur = me.queue[0];
  cur.t -= TICK;
  if (cur.t <= 0) me.queue.shift();
  return new Set(cur.keys);
}

// Dropping what her hands were doing (she's off somewhere else now): a held skill let go.
export function letGo(bot) {
  if (bot.hands) bot.hands.queue = [];
}

// The arrow keys for where she's walking (the party's steering, world/party.js `intent`).
export function walkKeys(intent) {
  const keys = new Set();
  if (intent.left) keys.add('ArrowLeft');
  if (intent.right) keys.add('ArrowRight');
  if (intent.up) keys.add('ArrowUp');
  if (intent.down) keys.add('ArrowDown');
  if (intent.jump) keys.add('Space');
  return keys;
}

export { USE as SKILL_USE };
export const skillName = (id) => SKILLS[id]?.name ?? id;
