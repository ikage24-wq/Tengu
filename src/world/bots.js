// The people you meet in the world, as bodies: the Adventurers' Guild's adventurers (their minds
// are world/adventurers/; world/adventurers/bodies.js says where each one is) and your own other
// heroes from this save file, walking the towns as themselves. Nobody made up: the made-up players
// who used to log in, chat, run shops, hunt beside you and join your party are gone for good
// (2026-12-06, the player: "the adventurers can become ur companions, and only them, no other
// person can appear"). Friends online come through net/together.js, not here.
//
// In town: they walk about near what they're doing, work the stove, the bench or a fishing nook
// (world/botlife.js), go over to each other for a word, emote, and now and then come over to say
// hi to you. Out on a field map: the ones hunting it fight its monsters (world/party.js
// tickHunter). With you: party members (world/party.js).
// This runs alongside the world (main.js calls updateBots), not inside updateWorld, so the game
// rules stay deterministic for tests.

import { MAX_LEVEL } from '../core/exp.js';
import { createCharacter, gainExp, advanceJob, spendAp, STAT_KEYS } from '../core/character.js';
import { computeStats } from '../core/stats.js';
import { expToNext } from '../core/exp.js';
import { makeEquip, makeCash, rollRarity } from '../core/items.js';
import { CASH_ITEMS } from '../data/cash.js';
import { ITEMS, EQUIP_SLOTS } from '../data/items.js';
import { JOBS, FAMILY_STATS, FIRST_JOB_LEVEL } from '../data/jobs.js';
import { MAPS, TOWNS } from '../data/maps.js';
import { HAIR_STYLES, PICKABLE_EYE_STYLES, OUTFIT_STYLES, FACE_STYLES, BROW_STYLES } from '../render/hero.js';
import { updateParty, tickHunter, fieldDownOver } from './party.js';
import { updateEvents } from './events.js';
import { updateWeather } from './weather.js';
import { botChat } from './chatlog.js';
import { SETS, SET_SLOTS, setPieceId } from '../data/sets.js';
import { GEAR_FAMILIES } from '../data/items.js';
import { MOBS } from '../data/mobs.js';
import { createBody } from './physics.js';
import { navOf, surfaceBelow } from './nav.js';
import { rollLife, fieldLife, fieldLifeAfter, nightTip, townPastime, tickTownLife, stopTown } from './botlife.js';
import { updateTownMoves, walkSpeed } from './townmoves.js';

const pick = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];
const between = (a, b, rng = Math.random) => a + rng() * (b - a);

// The towns people walk: the four, Lantern Lagoon across the sea and Coinbridge, the trading town.
const BOT_TOWNS = [...TOWNS, 'lagoon', 'coinbridge'];
// Where town folk stroll in a map (`walkSpan` keeps them off a town's cliff), and the ways in and
// out they use: the town's paths and its ferry, never someone's front door.
const spanOf = (map) => map.walkSpan ?? [140, map.width - 140];
const waysOf = (map) => {
  const [a, b] = spanOf(map);
  return map.portals.filter((p) => (p.ferry || !p.hidden) && !p.door && p.x >= a - 20 && p.x <= b + 20);
};
const WALK = 46;
const PRO_RATE = 0.05;

// ---------- Characters ----------

const HAIR = ['#e9ebfa', '#ff9ec0', '#f5c95c', '#b9a7ff', '#7a5238', '#3b3650', '#9be08f', '#ffb38a', '#8fd3ff', '#ff6b6b', '#ffffff'];
const SKIN = ['#fff0e6', '#fbd9bf', '#e7b48f', '#c98e66', '#8a5a3c'];
const EYES = ['#4fcfb8', '#9b6cff', '#5aa8ff', '#e8a23c', '#7a4a2b', '#ff6b8a', '#3f9f5f'];
const CLOTHES = ['#ffc2d6', '#bfe0ff', '#bff0dc', '#fff3a6', '#e0cfff', '#ffd0a8', '#ffffff', '#5d5285', '#3b3650', '#ff9b7a'];

function makeLook(rng) {
  return {
    hairStyle: pick(HAIR_STYLES, rng), hairColor: pick(HAIR, rng), skinTone: pick(SKIN, rng), eyeColor: pick(EYES, rng),
    eyeStyle: pick(PICKABLE_EYE_STYLES, rng), face: pick(FACE_STYLES, rng), outfit: pick(OUTFIT_STYLES, rng), outfitColor: pick(CLOTHES, rng),
    // About one player in five plays an elf.
    browStyle: pick(BROW_STYLES, rng), earStyle: rng() < 0.2 ? pick(['elf', 'long'], rng) : 'round',
  };
}

// (Pros are at the level cap, 50, in endgame gear.)
function rollLevel(pro, rng) {
  if (pro) return MAX_LEVEL;
  const r = rng();
  if (r < 0.3) return Math.floor(between(1, 12, rng));
  if (r < 0.8) return Math.floor(between(12, 40, rng));
  return Math.floor(between(40, MAX_LEVEL, rng));
}

// The job path a character of this level would be on. Warriors advance to a level 30 path; the Tide
// Mage (the new Mage, 2026-11-09) to the Maelstrom or the Tidecaller; the Moon Moth (the new Thief,
// 2026-11-16) to the Eclipse or the Silkweaver. (The Archer line was wiped 2026-11-16.)
function jobPath(level, rng) {
  if (level < FIRST_JOB_LEVEL) return ['novice'];
  const first = pick(['warrior', 'tidemage', 'moonmoth', 'sunfeather'], rng);
  // (The Warrior's paths are retired for now, 2026-12-04: Warriors stay Warriors. The draw is kept so
  // every other player rolls just as before.)
  if (first === 'warrior' && level >= 30) {
    pick(['tempest', 'stormwall'], rng);
    return [first];
  }
  // (The Mage's paths are retired for now too, 2026-12-04.)
  if (first === 'tidemage' && level >= 30) {
    pick(['maelstrom', 'tidecaller'], rng);
    return [first];
  }
  // (And the Thief's, 2026-12-05.)
  if (first === 'moonmoth' && level >= 30) {
    pick(['eclipse', 'silkweaver'], rng);
    return [first];
  }
  // (And the Archer's, 2026-12-05.)
  if (first === 'sunfeather' && level >= 30) {
    pick(['phoenix', 'songbird'], rng);
    return [first];
  }
  return [first];
}

const BUILDS = [
  { id: 'standard', weight: 0.6 },
  { id: 'pure', weight: 0.25 },
  { id: 'hybrid', weight: 0.15 },
];

function spendBuild(char, build, rng) {
  const { primary, secondary } = FAMILY_STATS[JOBS[char.job].family];
  if (char.job === 'novice') {
    while (char.ap > 0) spendAp(char, pick(STAT_KEYS, rng));
    return;
  }
  const need = build === 'pure' ? 4 + Math.floor(char.level * 0.35) : build === 'hybrid' ? Math.floor(char.level * 2.2) : 4 + Math.floor(char.level * 0.8);
  while (char.ap > 0) spendAp(char, char.base[secondary] < need ? secondary : primary);
}

export function buildLabel(char) {
  if (char.job === 'novice') return 'Beginner';
  const { primary, secondary } = FAMILY_STATS[JOBS[char.job].family];
  const p = char.base[primary];
  const s = char.base[secondary];
  if (s <= 4 + char.level * 0.4) return `Pure ${primary.toUpperCase()}`;
  if (s >= p * 0.6) return `${primary.toUpperCase()} / ${secondary.toUpperCase()} hybrid`;
  return `${primary.toUpperCase()} main`;
}

// The best few items a character could wear in a slot, picked with some luck: their own job's
// set at their level, a weapon they can use, or now and then a unique outfit. `variant` is the
// color they're going for (most players match their outfit).
// (The item list by slot, worked out once: a new player showing up on the map rolls a full set,
// and going through every item for each slot made that a visible hitch.)
let bySlot = null;
function itemsIn(slot) {
  if (!bySlot) {
    bySlot = new Map();
    // (Gear only: the retired gear is a look now, data/items.js.)
    for (const d of Object.values(ITEMS)) if (d.slot && d.type === 'equip') (bySlot.get(d.slot) ?? bySlot.set(d.slot, []).get(d.slot)).push(d);
  }
  return bySlot.get(slot) ?? [];
}

function gearFor(char, slot, pro, rng, variant) {
  const job = JOBS[char.job];
  const weapons = job.weapons ?? [];
  const wearable = (d) => !d.legacy && !d.crafted && (!d.family || d.family === job.family || (d.starter && char.job === 'novice'));
  let pool = itemsIn(slot).filter((d) => d.reqLevel <= char.level && wearable(d) && (slot !== 'weapon' || weapons.includes(d.weaponType)));
  if (!pro) pool = pool.filter((d) => !d.endgame);
  else if (slot === 'weapon' && rng() < 0.75 && pool.some((d) => d.endgame)) pool = pool.filter((d) => d.endgame);
  if (!pool.length) return null;
  pool.sort((a, b) => b.reqLevel - a.reqLevel);
  // Uniques show up now and then for flair.
  const uniques = pool.filter((d) => d.unique);
  const def = uniques.length && rng() < 0.2 ? pick(uniques, rng) : pick(pool.slice(0, 2), rng);
  const rarity = pro ? Math.max(2, rollRarity(rng)) : rollRarity(rng);
  const own = def.slot === 'earring' ? 'roll' : rng() < 0.7 ? variant : 'roll';
  return makeEquip(def.id, { rng, rarity, variant: own });
}

// `level` and `jobs` (the job path, first job on) pick them instead of rolling. `life` ('keen' or
// 'casual') picks how much they're into life skills (world/botlife.js; rolled otherwise).
export function makeBotCharacter(rng = Math.random, { pro = rng() < PRO_RATE, name, level = rollLevel(pro, rng), jobs = null, life = null } = {}) {
  const char = createCharacter(name, makeLook(rng));
  while (char.level < Math.min(level, MAX_LEVEL)) gainExp(char, expToNext(char.level));
  for (const job of jobs ?? jobPath(char.level, rng)) {
    if (job === 'novice') continue;
    // Anyone past a job's trial has passed it.
    if (JOBS[job].trial) char.quests[JOBS[job].trial] = { state: 'done', kills: {} };
    advanceJob(char, job);
  }
  let r = rng();
  const build = BUILDS.find((b) => (r -= b.weight) < 0)?.id ?? 'standard';
  spendBuild(char, build, rng);
  // An outfit color: some go plain, most pick a color, and top players love Gilded and Dark.
  const variant = pro ? pick(['gilded', 'dark', 'dark', 'white', 'crimson', null], rng) : pick([null, null, 'dark', 'white', 'crimson', 'azure', 'gilded'], rng);
  for (const slot of EQUIP_SLOTS) {
    if (!pro && slot !== 'weapon' && rng() < (char.level < 15 ? 0.35 : 0.1)) continue;
    char.equipment[slot] = gearFor(char, slot, pro, rng, variant);
  }
  // Some players dress up in cash outfits (top players most of all), often in one color.
  if (rng() < (pro ? 0.75 : 0.3)) {
    const color = pick([null, 'dark', 'white', 'crimson', 'azure', 'gilded'], rng);
    const count = 1 + Math.floor(rng() * (pro ? 6 : 3));
    for (let i = 0; i < count; i++) {
      const def = ITEMS[pick(CASH_ITEMS, rng)];
      char.outfit[def.slot] = makeCash(def.id, def.slot === 'earring' ? null : color);
    }
  }
  // Plenty of players past level 15 wear pieces of a gear set (the top ones the whole thing).
  const family = JOBS[char.job].family;
  const sets = Object.entries(SETS).filter(([, set]) => set.level <= char.level);
  if (GEAR_FAMILIES.includes(family) && sets.length && rng() < (pro ? 0.8 : 0.4)) {
    const [key] = rng() < 0.6 ? sets.sort((a, b) => b[1].level - a[1].level)[0] : pick(sets, rng);
    const n = pro || rng() < 0.45 ? 4 : 2 + Math.floor(rng() * 2);
    for (const slot of [...SET_SLOTS].sort(() => rng() - 0.5).slice(0, n)) char.equipment[slot] = makeEquip(setPieceId(key, family, slot), { rng, rarity: rollRarity(rng) });
  }
  // Life skill levels of their own (a few keen ones, most casual).
  rollLife(char, life);
  const s = computeStats(char);
  char.hp = s.maxHp;
  char.mp = s.maxMp;
  return char;
}

// ---------- The people ----------

// `clock`: the real time by default (tests pin it). `alts`: the other heroes in your save file, who
// walk the towns as themselves (see addAlts). The adventurers come in through
// world/adventurers/bodies.js attachGuild.
export function createBots(world, rng = Math.random, { clock = () => new Date(), alts = [] } = {}) {
  const bots = { list: [], names: new Set(), waveIn: between(70, 140, rng), replies: [], rng, clock };
  // (Saves from the made-up players' days drop what was kept of them: friends, memories of you,
  // rivals, regulars, photos, a made-up guild.)
  for (const k of ['buddies', 'botMemory', 'rival', 'regulars', 'photos']) delete world.char[k];
  addAlts(bots, world, alts);
  return bots;
}

// Your other heroes in this world are out and about too, as they were when you last played them:
// their own look, gear, job and level, in the town they were last in (or one that suits their
// level), with "Your hero" under their name. They stay all session. (A copy of each, without the
// world's shared island and book, so nothing they do touches yours.)
export function addAlts(bots, world, alts) {
  const rng = bots.rng;
  for (const a of alts) {
    if (!a || bots.names.has(a.name.toLowerCase())) continue;
    bots.names.add(a.name.toLowerCase());
    const char = structuredClone({ ...a, home: null, book: null });
    const town = MAPS[a.mapId]?.isTown && BOT_TOWNS.includes(a.mapId) ? a.mapId : pick(TOWNS, rng);
    const map = MAPS[town];
    bots.list.push({
      id: `alt-${a.name}`, name: a.name, char, level: char.level, pro: char.level >= MAX_LEVEL, alt: true, title: 'Your hero',
      map: town, x: freeX(map, bots, rng), facing: rng() < 0.5 ? 1 : -1, state: 'idle', timer: between(1, 4, rng),
      session: Infinity, stay: between(70, 200, rng), bubble: null, waved: false, appear: 0,
    });
  }
}

// A town for someone of this level to wander to: usually one whose band fits them.
const TOWN_LEVELS = { sprout: [1, 12], coinbridge: [8, 99], crag: [10, 25], harbor: [15, 35], grove: [30, 99], lagoon: [15, 99] };
function townFor(bots, level, not = null) {
  const open = BOT_TOWNS.filter((t) => t !== not);
  const fits = open.filter((t) => level >= TOWN_LEVELS[t][0] && level <= TOWN_LEVELS[t][1]);
  return pick(fits.length && bots.rng() < 0.9 ? fits : open, bots.rng);
}

function freeX(map, bots, rng) {
  for (let i = 0; i < 20; i++) {
    const x = between(...spanOf(map), rng);
    const clear = !map.npcs.some((n) => Math.abs(n.x - x) < 60) && !map.portals.some((p) => Math.abs(p.x - x) < 60)
      && Math.abs((map.plaza ?? -999) - x) > 50 && !bots.list.some((b) => b.map === map.id && Math.abs(b.x - x) < 50);
    if (clear) return x;
  }
  return between(...spanOf(map), rng);
}

// Dresses someone for a festival: their outfit (or a piece of one) in its colour.
export function dress(bot, color) {
  const outfit = (bot.char.outfit ??= {});
  if (!Object.keys(outfit).length) {
    const def = ITEMS[pick(CASH_ITEMS)];
    outfit[def.slot] = makeCash(def.id, def.slot === 'earring' ? null : color);
    return;
  }
  for (const [slot, inst] of Object.entries(outfit)) if (inst && slot !== 'earring') outfit[slot] = makeCash(inst.id, color);
}

// The dungeon finder's seat: an adventurer who fits it (world/adventurers/bodies.js), or no one.
// (Only a test world without the guild gets a nameless stand-in of the level and job asked for, so
// the party machinery can be tested on its own; the game always has the guild.)
export function recruitBot(bots, world, { level, jobs, role = null, lo = level, hi = level }) {
  if (bots.guild) return bots.advRecruit?.({ role, lo, hi, level }) ?? null;
  const rng = bots.rng;
  const name = `Tester${bots.list.length + 1}`;
  const char = makeBotCharacter(rng, { name, pro: false, level, jobs });
  const bot = {
    id: `test${bots.list.length}-${Math.floor(rng() * 1e6)}`, name, char, level: char.level, pro: false,
    map: world.map.id, x: world.body.x - 40 - rng() * 40, facing: 1, state: 'idle', timer: 2,
    session: 1800, stay: 600, nextLine: between(20, 50, rng), bubble: null, waved: true, appear: 1,
  };
  bots.list.push(bot);
  return bot;
}

// Advances everyone: comings and goings, walking, their moments, and the occasional wave.
export function updateBots(bots, world, dt) {
  if (!bots) return;
  bots.clock ??= () => new Date();
  // (Online, your other heroes step aside for a real player with the same name, so no name is ever
  // on two people at once.)
  const taken = world.net?.names?.();
  if (taken?.size) for (const b of bots.list) if (!b.party && !b.adv && taken.has(b.name.toLowerCase())) b.gone = true;
  const rng = bots.rng;
  const here = world.map.id;
  for (const bot of bots.list) {
    bot.stay -= dt;
    if (bot.bubble && (bot.bubble.t -= dt) <= 0) bot.bubble = null;
    if (bot.emote && (bot.emote.t += dt) >= bot.emote.dur) bot.emote = null;
    // Party members follow you instead (see party.js), and hunters fight (huntersHere).
    if (bot.party || bot.hunter) continue;
    if (bot.appear > 0) bot.appear = Math.max(0, bot.appear - dt * 1.5);
    if (bot.state === 'transit') {
      bot.timer -= dt;
      if (bot.timer <= 0) arrive(bot, bots, world);
      continue;
    }
    const map = MAPS[bot.map];
    if (bot.map !== here) {
      // Off screen, only the comings and goings matter (an adventurer's are their mind's).
      if (bot.stay <= 0 && !bot.adv) depart(bot, bots);
      continue;
    }
    // Your other heroes wander between towns now and then (an adventurer goes where their mind says).
    if (!bot.adv && bot.stay <= 0 && !['leave', 'approach', 'wave', 'life'].includes(bot.state)) goToPortal(bot, map, 'travel');
    behave(bot, bots, world, map, dt);
    // A word now and then, in an adventurer's own voice (data/adventurer-lines.js), at a relaxed
    // pace that slows the busier the town.
    if (!bot.adv) continue;
    bot.nextLine = (bot.nextLine ?? between(20, 60, rng)) - dt;
    if (bot.nextLine <= 0 && !bot.bubble && bot.state !== 'leave') {
      bot.nextLine = between(70, 160, rng) * Math.max(1, botsIn(bots, here).length / 3);
      botChat(world, bot, bots.advLine?.(bot), { voiced: true });
    }
  }
  // Now and then someone comes over to say hi. Never often, and each only once.
  bots.waveIn -= dt;
  if (bots.waveIn <= 0) {
    bots.waveIn = 25;
    const b = world.body;
    if (world.map.isTown && b.onGround && !world.dead) {
      const near = bots.list.filter((x) => x.map === here && !x.waved && !x.party && !x.life && ['idle', 'walk'].includes(x.state) && Math.abs(x.x - b.x) < 300);
      if (near.length) {
        const bot = pick(near, rng);
        bot.state = 'approach';
        bot.waved = true;
        bots.waveIn = between(160, 320, rng);
      }
    }
  }
  updateParty(bots, world, dt);
  // (Your finisher brings the members by you in: world/teamwork.js.)
  huntersHere(bots, world, dt);
  // The world's own goings-on: Double EXP hours and festivals, and the weather.
  updateEvents(bots, world, dt, { dress });
  updateWeather(bots, world, dt);
  // (In town, the little moments: look-arounds and hops.)
  updateTownMoves(bots, world, dt);
  deliverReplies(bots, world);
  bots.list = bots.list.filter((b) => !b.gone);
}

// Off through the nearest way out: to another town (`travel`), or gone (`away`).
export function goToPortal(bot, map, why) {
  const portals = waysOf(map);
  if (!portals.length) {
    bot.gone = why === 'away';
    return;
  }
  const p = portals.reduce((a, c) => (Math.abs(c.x - bot.x) < Math.abs(a.x - bot.x) ? c : a));
  stopTown(bot, map);
  bot.state = 'leave';
  bot.target = p.x;
  bot.why = why;
}

function depart(bot, bots) {
  const rng = bots.rng;
  if (rng() < 0.45) {
    bot.state = 'transit';
    bot.timer = between(15, 45, rng);
    bot.from = bot.map;
    bot.map = null;
  } else bot.stay = between(60, 180, rng);
}

function arrive(bot, bots, world) {
  const rng = bots.rng;
  const town = bot.dest ?? townFor(bots, bot.level, bot.from);
  bot.dest = null;
  const map = MAPS[town];
  bot.map = town;
  bot.stay = between(70, 200, rng);
  bot.waved = bot.waved && rng() < 0.7;
  // Walk in through a portal if you're there to see it.
  const portal = pick(waysOf(map), rng);
  if (town === world.map.id && portal) {
    bot.x = portal.x;
    bot.state = 'walk';
    bot.target = freeX(map, bots, rng);
  } else {
    bot.x = freeX(map, bots, rng);
    bot.state = 'idle';
    bot.timer = between(1, 3, rng);
  }
}

function behave(bot, bots, world, map, dt) {
  const rng = bots.rng;
  // (the steps taken this frame: the walking pose and the way they face go with them, render/town.js drawBot)
  bot.stepped = 0;
  // (Eased in and out, with a pause now and then to look around: world/townmoves.js.)
  const walkTo = (target) => {
    const d = target - bot.x;
    if (!bot.pause) bot.facing = Math.sign(d) || bot.facing;
    const step = Math.min(Math.abs(d), walkSpeed(bot, d, dt, WALK, world.now) * dt);
    bot.x += Math.sign(d) * step;
    bot.stepped = step;
    bot.stepFacing = Math.sign(d) || bot.facing;
    if (Math.abs(d) <= 1) bot.speed = 0;
    return Math.abs(d) <= 1;
  };
  // (Called away from the stove or bench by something else: a wave.)
  if (bot.life && !['life', 'walk'].includes(bot.state)) stopTown(bot, map);
  switch (bot.state) {
    case 'life':
      if (!tickTownLife(bot, bots, world, map, dt)) {
        stopTown(bot, map);
        bot.state = 'idle';
        bot.timer = between(2, 6, rng);
      }
      break;
    case 'idle':
      bot.timer -= dt;
      if (bot.timer <= 0 && !pastime(bot, bots, world, map)) {
        bot.state = 'walk';
        // (An adventurer keeps near what they're doing here: their anchor.)
        if (bot.anchor != null) {
          const [lo, hi] = bot.anchorSpan ?? [bot.anchor - 90, bot.anchor + 90];
          bot.target = Math.max(lo, Math.min(hi, bot.anchor + between(-35, 35, rng)));
        } else bot.target = Math.max(spanOf(map)[0] - 20, Math.min(spanOf(map)[1] + 20, bot.x + between(-260, 260, rng)));
      }
      break;
    case 'walk':
      if (walkTo(bot.target)) {
        const then = bot.then;
        bot.then = null;
        bot.state = 'idle';
        bot.timer = between(2, 8, rng);
        then?.();
      }
      break;
    case 'leave':
      if (walkTo(bot.target)) {
        if (bot.why === 'away') bot.gone = true;
        else {
          bot.state = 'transit';
          bot.timer = between(15, 45, rng);
          bot.from = bot.map;
          bot.map = null;
        }
      }
      break;
    case 'approach': {
      const px = world.body.x;
      const side = bot.x < px ? -1 : 1;
      if (walkTo(px + side * 44) || Math.abs(bot.x - px) < 46) {
        bot.facing = px < bot.x ? -1 : 1;
        bot.state = 'wave';
        bot.timer = 1.6;
        // (An adventurer says hello in their own words; your other heroes just wave.)
        if (bot.adv) botChat(world, bot, bot.hello ?? bots.advLine?.(bot), { important: true, voiced: true });
        bot.hello = null;
      }
      break;
    }
    case 'wave':
      bot.facing = world.body.x < bot.x ? -1 : 1;
      bot.timer -= dt;
      if (bot.timer <= 0) {
        bot.state = 'idle';
        bot.timer = between(3, 6, rng);
      }
      break;
  }
}

// ---------- Town life ----------

// A moment in town instead of a stroll. An adventurer's comes from what their mind has them doing:
// at their hobby (the stove, the bench, the fishing nook), over to a friend for a word (each in
// their own voice, about what's really on their mind), or a little emote. Your other heroes now
// and then work a town spot or look about. Returns whether they took one up.
function pastime(bot, bots, world, map) {
  const rng = bots.rng;
  const r = rng();
  if (!bot.adv) {
    if (r < 0.16 && townPastime(bot, bots, world, map)) return true;
    if (r < 0.4) {
      bot.emote = { pose: pick(['lookaround', 'wave', 'cheer'], rng), t: 0, dur: 1.3 };
      bot.timer = between(3, 7, rng);
      return true;
    }
    return false;
  }
  const here = botsIn(bots, map.id);
  if (bot.advState === 'hobby' && r < 0.7 && townPastime(bot, bots, world, map)) return true;
  if ((bot.advState === 'social' || bot.advState === 'eat') && r < 0.6) {
    const mate = here.find((b) => b !== bot && b.adv && b.state === 'idle' && Math.abs(b.x - bot.x) < 300 && Math.abs(b.x - world.body.x) > 30);
    if (mate) {
      bot.state = 'walk';
      bot.target = mate.x + (bot.x < mate.x ? -28 : 28);
      mate.timer = Math.max(mate.timer, 6);
      bot.then = () => {
        bot.facing = mate.x < bot.x ? -1 : 1;
        mate.facing = -bot.facing;
        botChat(world, bot, bots.advLine?.(bot, { aloud: true }), { voiced: true });
        queueReply(bots, world, mate, bots.advLine?.(mate, { aloud: true }), { delay: 1.5, voiced: true });
      };
      return true;
    }
  }
  if (r < 0.75) {
    const pose = bot.advState === 'train' ? pick(['showoff', 'cheer'], rng) : pick(['lookaround', 'wave', 'cheer'], rng);
    bot.emote = { pose, t: 0, dur: pose === 'showoff' ? 1.3 : pose === 'lookaround' ? 1.4 : 1.2 };
    bot.timer = between(4, 9, rng);
    return true;
  }
  return false;
}

// A line said a beat from now (an answer in a chat between two).
export function queueReply(bots, world, bot, text, { pose = null, delay = 0, voiced = false } = {}) {
  if (!text || bots.replies.some((r) => r.bot === bot)) return;
  bots.replies.push({ bot, text, pose, voiced, at: world.now + delay + 1 + bots.rng() * 1.8 + Math.min(2, text.length * 0.035) });
}

function deliverReplies(bots, world) {
  const due = bots.replies.filter((r) => r.at <= world.now);
  bots.replies = bots.replies.filter((r) => r.at > world.now && !r.bot.gone);
  for (const { bot, text, pose, voiced } of due) {
    if (bot.gone || bot.map !== world.map.id) continue;
    const bx = bot.body?.x ?? bot.x;
    if (bot.body) bot.body.facing = world.body.x < bx ? -1 : 1;
    if (!botChat(world, bot, text, { prefix: bot.party ? '[Party] ' : '', color: bot.party ? '#9fe0b0' : '#e6dcff', important: true, voiced })) continue;
    if (pose) {
      if (bot.body) bot.attack ??= { pose, t: 0, dur: 1 };
      else bot.emote = { pose, t: 0, dur: 1.1 };
    }
  }
}

// ---------- Adventurers hunting your map ----------

// An adventurer out hunting the map you're on (`who`: their name and character, from
// world/adventurers/bodies.js), on a ledge away from you, or walking in through a portal (`walkIn`).
export function addHunter(bots, world, walkIn = false, who = null) {
  if (!who) return null;
  const rng = bots.rng;
  const map = world.map;
  const char = who.char;
  if (char.job === 'novice') return null;
  const nav = navOf(map);
  let x;
  let y;
  const portal = walkIn ? pick(map.portals.filter((p) => !p.hidden && !p.dungeon && !p.homestone), rng) : null;
  if (portal) {
    x = portal.x;
    y = portal.y;
  } else {
    for (let i = 0; i < 12; i++) {
      const s = pick(nav.surfaces, rng);
      x = between(Math.max(40, s.x1 + 20), Math.min(map.width - 40, s.x2 - 20), rng);
      y = s.yAt(x);
      if (Math.abs(x - world.body.x) > 260) break;
    }
  }
  const bot = {
    id: `hunter-${who.name}-${Math.floor(rng() * 1e6)}`, name: who.name, char, level: char.level, pro: false, hunter: true,
    title: who.title ?? null, map: map.id, x, facing: 1, state: 'hunt', body: createBody(x, y),
    stay: 999, nextLine: between(15, 50, rng), bubble: null, waved: true, appear: 1, lifer: Boolean(who.lifer),
  };
  bots.list.push(bot);
  return bot;
}

// The adventurers hunting the map you're on: each fights (world/party.js tickHunter), works a life
// spot on the way now and then (world/botlife.js), and, knocked out, goes back to town.
function huntersHere(bots, world, dt) {
  const rng = bots.rng;
  const map = world.map;
  if (bots.huntMap !== map.id) {
    bots.huntMap = map.id;
    for (const b of bots.list) if (b.hunter && !b.adv) b.gone = true;
  }
  const hunters = bots.list.filter((b) => b.hunter && !b.gone);
  world.onStrangerKill = (id) => {
    const bot = hunters.find((b) => b.id === id);
    if (bot) bot.kills = (bot.kills ?? 0) + 1;
  };
  // At night, someone points you at the map's night-only find (a look every few seconds).
  bots.tipIn = (bots.tipIn ?? 4) - dt;
  if (bots.tipIn <= 0) {
    bots.tipIn = 5;
    nightTip(bots, world, hunters, rng);
  }
  if (world.botPops?.length) world.botPops = world.botPops.filter((p) => world.now - p.at < 1);
  for (const bot of hunters) {
    if (bot.appear > 0) bot.appear = Math.max(0, bot.appear - dt * 1.5);
    // Done here (their mind has them off elsewhere): they walk out through the nearest way.
    if (bot.session <= 0 && !bot.leaving) {
      const nav = navOf(map);
      const p = map.portals.filter((q) => !q.hidden && !q.dungeon).sort((a, c) => Math.abs(a.x - bot.body.x) - Math.abs(c.x - bot.body.x))[0];
      if (p) bot.leaving = { x: p.x, y: p.y, mode: 'leave', surface: surfaceBelow(nav, p.x, p.y - 4) };
      else bot.gone = true;
    }
    // Knocked out here: a few seconds under the tombstone, then back to town (their mind is told).
    if (fieldDownOver(bot, world)) {
      bot.char.hp = computeStats(bot.char).maxHp;
      bot.life = null;
      bots.advDown?.(bot);
      bot.gone = true;
      continue;
    }
    if (bot.leaving && Math.abs(bot.body.x - bot.leaving.x) < 12 && Math.abs(bot.body.y - bot.leaving.y) < 30) {
      bot.gone = true;
      continue;
    }
    fieldLife(bot, world, dt, rng);
    tickHunter(bot, world, hunters, dt, rng);
    fieldLifeAfter(bot, rng);
  }
}

// The people standing in a map right now (for drawing and clicking).
export function botsIn(bots, mapId) {
  return bots ? bots.list.filter((b) => b.map === mapId && b.state !== 'transit' && !b.party && !b.hunter) : [];
}

// Everyone on the map with a body of their own (party members and hunters), for drawing and clicks.
export function bodiedIn(bots, mapId) {
  return bots ? bots.list.filter((b) => (b.party || b.hunter) && b.body && b.map === mapId) : [];
}
