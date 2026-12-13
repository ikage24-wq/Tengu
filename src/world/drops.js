// Loot: what a monster drops, how it falls, and picking it up.

import { ITEMS, GEAR_FAMILIES, jobGearId } from '../data/items.js';
import { MAX_LEVEL } from '../core/exp.js';
import { makeEquip, rollRarity } from '../core/items.js';
import { surfacesOf } from './physics.js';

// Random gear near the monster's level is the smaller share now: each monster's own table
// (data/mobs.js) carries a signature prize worth hunting it for.
const GEAR_CHANCE = 0.025;
const POTION_CHANCE = 0.12;
// The bedtime kit (data/gearstats.js): what rerolls gear. Mostly it is made from Dream Sand (the gear
// you melt); now and then a monster of level KIT_LEVEL and up drops a piece of it, or a pinch of sand,
// and every boss of that level leaves one item and a little sand.
const KIT_LEVEL = 25;
const KIT_DROPS = [['bath_salts', 0.004], ['alarm_clock', 0.0025], ['snooze_button', 0.0015]];
const SAND_CHANCE = 0.02;
const BOSS_KIT = [['bath_salts', 5], ['alarm_clock', 3], ['snooze_button', 2]];
const LIFETIME = 90;
const PICKUP_RANGE = 26;

function potionFor(level, rng) {
  if (rng() < 0.3) return level < 20 ? 'blue_potion' : 'mana_elixir';
  if (level < 10) return 'red_potion';
  if (level < 25) return 'orange_potion';
  return 'white_potion';
}

// Equipment near the monster's level: anything from 15 below to 5 above. Unique gear is rarer,
// and half the time it's something for the hero's own job (`fits`), so drops stay useful.
function gearFor(level, rng, fits = null) {
  // (Never above the level cap: the gear past 50 is only kept for old saves. Bench-made pieces
  // never drop: they're crafted, data/crafting.js. No weapons since the gear was retired,
  // 2026-11-16: the plain ones are bought at Pip's. A keepsake of yours alone never drops.)
  const near = Object.values(ITEMS).filter((d) => d.type === 'equip' && !d.legacy && !d.crafted && !d.untradable && d.slot !== 'weapon' && d.reqLevel <= Math.min(level + 5, MAX_LEVEL) && d.reqLevel >= level - 15);
  // One-of-a-kind outfits and endgame weapons are the rare part of the pool.
  const special = near.filter((d) => d.unique || d.endgame);
  let pool = special.length && rng() < 0.15 ? special : near.filter((d) => !d.unique && !d.endgame);
  if (fits && rng() < 0.5) pool = pool.filter(fits).length ? pool.filter(fits) : pool;
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)].id;
}

// A monster's signature piece for a slot: one job's gear for it at the monster's level, the
// hero's own job's when `fits` knows it.
function signatureGear(slot, level, rng, fits = null) {
  const L = Math.min(level, MAX_LEVEL);
  // (Only what's still gear: the armour was retired, 2026-11-16, so it's earrings now.)
  const ids = (slot === 'earring' ? [jobGearId(null, slot, L)] : GEAR_FAMILIES.map((f) => jobGearId(f, slot, L))).filter((id) => ITEMS[id]?.type === 'equip');
  if (!ids.length) return null;
  const own = fits ? ids.filter((id) => fits(ITEMS[id])) : [];
  const pool = own.length ? own : ids;
  return pool[Math.floor(rng() * pool.length)];
}

// Rolls a monster's loot. Returns plain descriptions; spawnDrops turns them into world objects.
// `find`: what the hero's gear adds ({ gold: Gold find, luck: Drop luck, both fractions }) and the map
// a piece is found on (`from`, which it remembers).
export function rollLoot(def, rng = Math.random, fits = null, find = null) {
  const loot = [];
  const [gmin, gmax] = def.gold;
  const luck = 1 + (find?.luck ?? 0);
  const from = find?.from ?? null;
  loot.push({ kind: 'gold', amount: Math.round((gmin + Math.floor(rng() * (gmax - gmin + 1))) * (1 + (find?.gold ?? 0))) });
  for (const d of def.drops) {
    if (rng() >= d.chance * luck) continue;
    // A signature prize by slot (`gear`): the hero's own job's piece for it at the monster's level
    // (or, with no hero to fit, any job's). Like all signature gear it is Rare or better.
    const id = d.gear ? signatureGear(d.gear, def.level, rng, fits) : d.id;
    if (!id) continue;
    // Equipment on a monster's own list (like a boss's signature weapon) drops as rolled gear.
    // (A signature prize rolls in the top half of its ranges, and is never less than Dreamy.)
    if (ITEMS[id].type === 'equip') loot.push({ kind: 'item', inst: makeEquip(id, { rng, rarity: Math.max(1, rollRarity(rng)), variant: 'roll', high: true, from }) });
    else loot.push({ kind: 'item', id: d.id, qty: d.qty ?? 1 });
  }
  if (rng() < POTION_CHANCE) loot.push({ kind: 'item', id: potionFor(def.level, rng), qty: 1 });
  // Every boss leaves a capsule ticket.
  if (def.boss) loot.push({ kind: 'item', id: 'gacha_ticket', qty: 1 });
  const gearRolls = def.boss ? 3 : rng() < GEAR_CHANCE * luck ? 1 : 0;
  for (let i = 0; i < gearRolls; i++) {
    const id = gearFor(def.level, rng, fits);
    // A boss's gear is never less than Dreamy, and rolls in the top half of its ranges.
    const rarity = def.boss ? Math.max(1, rollRarity(rng)) : rollRarity(rng);
    if (id) loot.push({ kind: 'item', inst: makeEquip(id, { rng, rarity, variant: 'roll', high: Boolean(def.boss), from }) });
  }
  // The bedtime kit.
  if ((def.level ?? 0) >= KIT_LEVEL) {
    if (def.boss) {
      let r = rng() * BOSS_KIT.reduce((n, [, w]) => n + w, 0);
      const id = (BOSS_KIT.find(([, w]) => (r -= w) < 0) ?? BOSS_KIT[0])[0];
      loot.push({ kind: 'item', id, qty: 1 }, { kind: 'item', id: 'dream_sand', qty: 3 + Math.floor(rng() * 4) });
    } else {
      for (const [id, chance] of KIT_DROPS) if (rng() < chance * luck) loot.push({ kind: 'item', id, qty: 1 });
      if (rng() < SAND_CHANCE * luck) loot.push({ kind: 'item', id: 'dream_sand', qty: 1 + Math.floor(rng() * 2) });
    }
  }
  // Very rarely, a Mochi egg (a boss now and then): docs/design/mochi.md step 6.
  if (rng() < (def.boss ? EGG_DROP.boss : EGG_DROP.mob)) loot.push({ kind: 'item', id: 'mochi_egg', qty: 1 });
  return loot;
}
export const EGG_DROP = { mob: 1 / 1500, boss: 1 / 25 };

// How rare a drop is to see land, for its joy moment (the feel switch `joyMoments`, render/scene.js and
// audio/listen.js): 0 for most things; 2 for a unique piece; 3 for a Mochi egg. (Gear's own grade sleeps until it
// is woken, so a piece of gear shows nothing of it as it drops.)
export function joyOf(d) {
  const id = d.inst?.id ?? d.id;
  if (id === 'mochi_egg' || id === 'mochi_egg_star') return 3;
  return ITEMS[id]?.unique ? 2 : 0;
}
export const JOY_COLOR = { 2: '#ff9ec0', 3: '#ffe36b' };

let nextUid = 1;

// Places loot in the world, fanned out around x and popping upward.
export function spawnDrops(loot, x, y) {
  return loot.map((l, i) => ({
    uid: nextUid++,
    ...l,
    x: x + (i - (loot.length - 1) / 2) * 14,
    y: y - 10,
    vy: -260 - Math.random() * 60,
    landed: false,
    age: 0,
  }));
}

// An item the player drops from their bag: it pops out in front of them, a little forward.
export function dropFromHero(item, x, y, facing) {
  return { uid: nextUid++, kind: 'item', ...item, dropped: true, x: x + facing * 14, y: y - 18, vy: -200, landed: false, age: 0 };
}

export function updateDrops(drops, map, dt) {
  const surfaces = surfacesOf(map);
  for (const d of drops) {
    d.age += dt;
    if (d.landed) continue;
    const prev = d.y;
    d.vy = Math.min(600, d.vy + 1300 * dt);
    d.y += d.vy * dt;
    if (d.vy < 0) continue;
    for (const s of surfaces) {
      if (d.x < s.x1 || d.x > s.x2) continue;
      const sy = s.yAt(d.x);
      if ((prev <= sy && d.y >= sy) || (s.ground && d.y >= sy)) {
        d.y = sy;
        d.landed = true;
        break;
      }
    }
  }
  return drops.filter((d) => d.age < LIFETIME);
}

// The nearest landed drop within reach of the player's feet, or null. Things the player dropped
// themselves only come back with a real press of the loot key (`manual`), never by auto-loot.
// `magnet`: Loot magnet, a gear line (that much further).
export function dropInReach(drops, body, manual = true, magnet = 0) {
  let best = null;
  let bestDist = Infinity;
  const reach = PICKUP_RANGE * (1 + Math.max(0, magnet));
  for (const d of drops) {
    if (!d.landed || (d.dropped && !manual)) continue;
    const dist = Math.abs(d.x - body.x) + Math.abs(d.y - body.y) * 0.5;
    if (dist <= reach && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}
