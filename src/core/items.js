// Item instances: what a specific sword or hat in your bag is.
// Definitions live in data/items.js; an instance carries what it rolled (data/gearstats.js): its plain
// numbers, its potential, its enhancement, and its colour.
//
//   { uid, id, stats: { watk: 91, critRate: 0.04 },   its plain numbers, as rolled
//     roll: { watk: 0.72, critRate: 0.5 },            where each landed in its range (0 low, 1 high)
//     enh: 3,                                         enhancement steps (Tora's forge)
//     pot: { tier, asleep, lines: [{ id, t }], tuck, luck },   potential (pieces of level 30 and up)
//     rarity: 0-3,                                    how awake it shows (0 until woken): name colour, glow
//     wait: { kind, ... },                            a reroll waiting for "keep the old / take the new"
//     from: 'cave', variant: 'dark' }

import { ITEMS, variantsFor, gauntletStars } from '../data/items.js';
import { addItem, countItem, removeItem } from './inventory.js';
import { STONES } from '../data/crafting.js';
import {
  plainRanges, rolled, POTENTIAL_LEVEL, TIERS, LINES, FULL_LINE_CHANCE, LINE_KINDS, linePool, lineValue,
  ENHANCE_MAX, ENHANCE_CHANCE, ENHANCED_KEYS, enhanceGain, KIT, SAND, TUCK_COST, DREAM_COST, HANDOVER_SAND,
} from '../data/gearstats.js';

let nextUid = 1;

export function setNextUid(n) {
  nextUid = Math.max(nextUid, n);
}

// ---------- Making a piece ----------

// How awake a dropped piece's potential is: 0 Drowsy, 1 Dreamy, 2 Lucid, 3 Wide Awake.
export function rollTier(rng = Math.random) {
  const r = rng();
  for (let i = TIERS.length - 1; i > 0; i--) if (r < TIERS[i].chance) return i;
  return 0;
}
// (Its older name: dropped gear's rarity is how awake its potential is.)
export const rollRarity = rollTier;

// Picks a variant for dropped gear: most come in a color, rarer colors less often.
export function rollVariant(def, rng = Math.random, chance = 0.75) {
  const table = variantsFor(def);
  if (!table || rng() >= chance) return null;
  const entries = Object.entries(table);
  let r = rng() * entries.reduce((sum, [, v]) => sum + v.weight, 0);
  for (const [k, v] of entries) if ((r -= v.weight) < 0) return k;
  return entries[0][0];
}

// A cash outfit piece: no stats, just its look and color.
export function makeCash(id, variant = null) {
  if (variant && !variantsFor(ITEMS[id])?.[variant]) variant = null;
  return { uid: nextUid++, id, ...(variant ? { variant } : {}) };
}

// Does this kind of piece carry a potential?
export const hasPotential = (def) => def?.type === 'equip' && !def.starterOutfit && (def.reqLevel ?? 0) >= POTENTIAL_LEVEL;

// Rolls a piece's plain numbers. `quality` (0 to 1) fixes where every number lands; `high` keeps them
// in the top half (a boss's gear). Returns { stats, roll }.
export function rollPlain(def, rng = Math.random, { quality = null, high = false } = {}) {
  const { any, ...ranges } = plainRanges(def);
  const r = () => (quality != null ? quality : high ? 0.5 + rng() * 0.5 : rng());
  let keys = Object.keys(ranges);
  // (An accessory: a little of any one, and which one is part of the roll.)
  if (any) keys = [keys[Math.floor(rng() * keys.length) % keys.length]];
  const stats = {};
  const roll = {};
  for (const k of keys) {
    roll[k] = Math.round(r() * 1000) / 1000;
    stats[k] = rolled(k, ranges[k], roll[k]);
  }
  return { stats, roll };
}

// Creates an equipment instance. `rarity`: how awake its potential is (it still drops asleep);
// `variant: 'roll'` picks a colour at random; `quality`/`high`: see rollPlain; `from`: the map it was
// found on.
export function makeEquip(id, { rng = Math.random, rarity = 0, variant = null, quality = null, high = false, from = null } = {}) {
  const def = ITEMS[id];
  if (variant === 'roll') variant = rollVariant(def, rng);
  if (variant && !variantsFor(def)?.[variant]) variant = null;
  const { stats, roll } = rollPlain(def, rng, { quality, high });
  const inst = { uid: nextUid++, id, stats, roll, rarity: 0 };
  if (hasPotential(def)) inst.pot = { tier: Math.max(0, Math.min(3, rarity)), asleep: true };
  if (variant) inst.variant = variant;
  if (from) inst.from = from;
  return inst;
}

// ---------- Reading a piece ----------

// A piece's plain numbers with their ranges, for showing: [{ key, v, lo, hi, r, plus }] (`plus`: what
// its enhancement adds to that number).
export function plainOf(inst) {
  const def = ITEMS[inst?.id];
  if (!def || def.type !== 'equip') return [];
  const { any, ...ranges } = plainRanges(def);
  return Object.entries(inst.stats ?? {}).filter(([k]) => ranges[k]).map(([key, v]) => ({
    key, v, lo: ranges[key][0], hi: ranges[key][1], r: inst.roll?.[key] ?? 0.5,
    plus: ENHANCED_KEYS.includes(key) ? enhanceGain(v, inst.enh ?? 0) : 0,
  }));
}

// A woken piece's lines as numbers: [{ id, t, key, v, prime, word }].
export function linesOf(inst, lines = inst?.pot?.lines) {
  const def = ITEMS[inst?.id];
  if (!def || !lines) return [];
  return lines.map((l) => {
    const kind = LINE_KINDS[l.id];
    const got = lineValue(l, def.reqLevel ?? 0);
    return got ? { id: l.id, t: l.t ?? 0, key: got.key, v: got.v, prime: !kind.fodder, word: kind.word ?? null } : null;
  }).filter(Boolean);
}

// Everything a piece gives while worn: its plain numbers, its enhancement, its woken lines.
export function gearBonus(inst) {
  const out = {};
  if (!inst) return out;
  for (const [k, v] of Object.entries(inst.stats ?? {})) out[k] = (out[k] ?? 0) + v + (ENHANCED_KEYS.includes(k) ? enhanceGain(v, inst.enh ?? 0) : 0);
  if (inst.pot && !inst.pot.asleep) for (const l of linesOf(inst)) out[l.key] = (out[l.key] ?? 0) + l.v;
  return out;
}

// How loud a sleeping piece snores (0 to 3): how awake it will be. null for a piece that isn't asleep.
export const snore = (inst) => (inst?.pot?.asleep ? inst.pot.tier ?? 0 : null);
export const SNORES = ['a quiet snore', 'a soft snore', 'a loud snore', 'a snore that rattles the bag'];

// What a woken piece calls itself: the words of its first two prime lines ("Pointy Brave").
export function nickname(inst) {
  if (!inst?.pot || inst.pot.asleep) return '';
  const words = [];
  for (const l of linesOf(inst)) if (l.word && !words.includes(l.word)) words.push(l.word);
  return words.slice(0, 2).join(' ');
}

// An item's display name: its nickname, then its color or gem, then its own ("Pointy Brave Dark
// Comet Staff", "Ruby Pearl Drops").
export function itemName(idOrInst) {
  const inst = typeof idOrInst === 'string' ? null : idOrInst;
  const def = ITEMS[inst ? inst.id : idOrInst];
  if (!def) return '???';
  const v = inst?.variant ? variantsFor(def)?.[inst.variant] : null;
  const nick = inst ? nickname(inst) : '';
  return `${nick ? `${nick} ` : ''}${v ? `${v.name} ` : ''}${def.name}`;
}

// The colors an item is shown in: its variant's, or its own.
export function itemColors(idOrInst) {
  const inst = typeof idOrInst === 'string' ? null : idOrInst;
  const def = ITEMS[inst ? inst.id : idOrInst];
  const v = inst?.variant ? variantsFor(def)?.[inst.variant] : null;
  return { main: v?.main ?? def?.color ?? '#ffffff', accent: v?.accent ?? null, variant: v ? inst.variant : null };
}

// ---------- The bedtime kit ----------
// Every reroll shows old beside new and lets you keep whichever you like (a reroll never makes a
// piece worse): the new roll waits on the piece (`wait`) until takeNew or keepOld.

const pick = (pool, rng) => {
  let r = rng() * pool.reduce((n, [, w]) => n + w, 0);
  for (const [k, w] of pool) if ((r -= w) < 0) return k;
  return pool[pool.length - 1][0];
};

// Rolls a piece's lines at `tier`. `tuck`: the index of a line that stays as it is; `dream`: a family
// the roll leans to.
export function rollLines(def, tier, rng = Math.random, { old = null, tuck = null, dream = null } = {}) {
  const pool = linePool(def.slot, dream);
  const lines = [];
  for (let i = 0; i < LINES; i++) {
    if (tuck === i && old?.[i]) {
      lines.push({ ...old[i] });
      continue;
    }
    const t = i === 0 || rng() < FULL_LINE_CHANCE ? tier : Math.max(0, tier - 1);
    lines.push({ id: pick(pool, rng), t });
  }
  return lines;
}

const fail = (why) => ({ ok: false, why });
const done = (more = {}) => ({ ok: true, why: null, ...more });

// Bath Salts: the plain numbers roll again (an accessory may come out a different kind).
export function useBath(char, inst, rng = Math.random) {
  const def = ITEMS[inst?.id];
  if (def?.type !== 'equip' || !Object.keys(plainRanges(def)).length) return fail('plain');
  if (inst.wait) return fail('wait');
  if (removeItem(char.inventory, 'bath_salts', 1) < 1) return fail('item');
  inst.wait = { kind: 'bath', ...rollPlain(def, rng) };
  return done();
}

// Alarm Clock: wakes a sleeping potential. Nothing to choose: it had no lines before.
export function useAlarm(char, inst, rng = Math.random) {
  const def = ITEMS[inst?.id];
  if (!inst?.pot) return fail('none');
  if (!inst.pot.asleep) return fail('awake');
  if (removeItem(char.inventory, 'alarm_clock', 1) < 1) return fail('item');
  wake(inst, rng);
  return done({ tier: inst.pot.tier });
}
// (Wakes a piece without an item: the forge of old saves, tests, the studio.)
export function wake(inst, rng = Math.random) {
  const def = ITEMS[inst.id];
  inst.pot = { tier: inst.pot?.tier ?? 0, lines: rollLines(def, inst.pot?.tier ?? 0, rng), luck: 0 };
  inst.rarity = inst.pot.tier;
  return inst;
}

// What a Snooze on this piece costs right now: { buttons, sand }.
export function snoozeCost(inst, dream = null) {
  return { buttons: inst?.pot?.tuck != null ? TUCK_COST : 1, sand: dream ? DREAM_COST : 0 };
}
// How many more Snoozes until this piece's next lift is certain (the luck meter), or null at the top.
export function sureIn(inst) {
  const tier = TIERS[inst?.pot?.tier ?? 0];
  if (!inst?.pot || inst.pot.asleep || !tier?.sure) return null;
  return Math.max(0, tier.sure - (inst.pot.luck ?? 0));
}

// Snooze Button: a woken piece's lines roll again, and now and then it wakes a step more awake (a lift
// sticks at once, whichever lines you keep). `dream`: a family to lean to ('fight', 'tough', 'lucky').
export function useSnooze(char, inst, rng = Math.random, { dream = null } = {}) {
  const def = ITEMS[inst?.id];
  if (!inst?.pot) return fail('none');
  if (inst.pot.asleep) return fail('asleep');
  if (inst.wait) return fail('wait');
  const cost = snoozeCost(inst, dream);
  if (countItem(char.inventory, 'snooze_button') < cost.buttons) return fail('item');
  if (cost.sand && countItem(char.inventory, SAND) < cost.sand) return fail('sand');
  removeItem(char.inventory, 'snooze_button', cost.buttons);
  if (cost.sand) removeItem(char.inventory, SAND, cost.sand);
  const pot = inst.pot;
  const tier = TIERS[pot.tier];
  pot.luck = (pot.luck ?? 0) + 1;
  const lifted = pot.tier < TIERS.length - 1 && (rng() < tier.up || (tier.sure && pot.luck >= tier.sure));
  if (lifted) {
    pot.tier += 1;
    pot.luck = 0;
    inst.rarity = pot.tier;
  }
  inst.wait = { kind: 'snooze', lines: rollLines(def, pot.tier, rng, { old: pot.lines, tuck: pot.tuck ?? null, dream }), lifted };
  return done({ lifted });
}

// Tucks a line in (it stays through every Snooze, which then costs more), or with null lets it go.
export function tuckIn(inst, index) {
  if (!inst?.pot || inst.pot.asleep || inst.wait) return false;
  if (index == null) delete inst.pot.tuck;
  else if (index >= 0 && index < (inst.pot.lines?.length ?? 0)) inst.pot.tuck = index;
  else return false;
  return true;
}

// The choice after a reroll.
export function takeNew(inst) {
  const w = inst?.wait;
  if (!w) return false;
  if (w.kind === 'bath') {
    inst.stats = w.stats;
    inst.roll = w.roll;
  } else if (w.kind === 'snooze') inst.pot.lines = w.lines;
  delete inst.wait;
  return true;
}
export function keepOld(inst) {
  if (!inst?.wait) return false;
  delete inst.wait;
  return true;
}

// Dream Sand: what a piece melts into (more for a higher level, a more awake potential and its
// enhancement), and melting the piece at `index` of the bag.
export function meltSand(inst) {
  const def = ITEMS[inst?.id];
  if (def?.type !== 'equip' || def.starterOutfit || def.untradable) return 0;
  return Math.max(1, Math.floor((def.reqLevel ?? 0) / 10)) + (inst.pot ? (inst.pot.tier ?? 0) * 3 + (inst.pot.asleep ? 0 : 1) : 0) + Math.floor((inst.enh ?? 0) / 3);
}
export function melt(char, index) {
  const inst = char.inventory.equip[index];
  const sand = meltSand(inst);
  if (!sand) return 0;
  char.inventory.equip.splice(index, 1);
  if (!addItem(char.inventory, SAND, sand)) {
    char.inventory.equip.splice(index, 0, inst);
    return 0;
  }
  return sand;
}
// Makes a kit item out of sand. Returns false without enough sand (or room).
export function makeKit(char, id) {
  const k = KIT[id];
  if (!k || countItem(char.inventory, SAND) < k.sand) return false;
  removeItem(char.inventory, SAND, k.sand);
  if (addItem(char.inventory, id, 1)) return true;
  addItem(char.inventory, SAND, k.sand);
  return false;
}

// A hand-me-down: a woken potential moves from one piece onto another of the same slot (its lines keep
// their steps, a flat one keeps pace with the new piece's level). It costs sand, more the more awake
// it is; the old piece goes back to sleep, Drowsy.
export function handOverCost(inst) {
  return inst?.pot && !inst.pot.asleep ? HANDOVER_SAND[inst.pot.tier ?? 0] : 0;
}
export function handOver(char, from, to) {
  const a = ITEMS[from?.id];
  const b = ITEMS[to?.id];
  if (!from?.pot || from.pot.asleep || !to?.pot || from === to || from.wait || to.wait) return fail('pieces');
  if (a.slot !== b.slot) return fail('slot');
  const sand = handOverCost(from);
  if (countItem(char.inventory, SAND) < sand) return fail('sand');
  removeItem(char.inventory, SAND, sand);
  to.pot = { ...from.pot, lines: from.pot.lines.map((l) => ({ ...l })) };
  to.rarity = to.pot.tier;
  from.pot = { tier: 0, asleep: true };
  from.rarity = 0;
  return done();
}

// ---------- Enhancement (Tora's forge) ----------
// +1 to +15 (data/gearstats.js). Each try costs gold (more for higher levels and higher steps) and gets
// less likely to take; one that doesn't take only costs the gold and the boost, never the piece.
export { ENHANCE_MAX };
export const enhanceChance = (inst) => ENHANCE_CHANCE[inst.enh ?? 0] ?? 0;
export function enhanceCost(inst) {
  const L = ITEMS[inst.id].reqLevel ?? 0;
  return Math.round((75 + L * L * 1.5 + L * 20) * (1 + (inst.enh ?? 0) * 0.6));
}
// What one more step adds to each of its plain numbers: { key: gain }.
export function enhanceNext(inst) {
  const n = inst.enh ?? 0;
  const out = {};
  for (const k of ENHANCED_KEYS) {
    const v = inst.stats?.[k];
    if (!v) continue;
    const gain = enhanceGain(v, n + 1) - enhanceGain(v, n);
    if (gain) out[k] = gain;
  }
  return out;
}
// Can this piece be enhanced at all? (It needs a plain Attack, Guard or Life to lift.)
export const enhanceable = (inst) => ITEMS[inst?.id]?.type === 'equip' && ENHANCED_KEYS.some((k) => inst.stats?.[k]);
// Mined ore (data/gathering.js) makes a try likelier to take: ORE_USE of the ore for the piece's
// level, or one rare gem. Each tier of ore covers gear up to its `upTo` level.
export const ORE_USE = 2;
// One ore for each region (data/gathering.js): copper for low gear, then iron, silver, and mithril for
// anything above (the life-skills expansion); every gem works on any piece, the rarer the better.
export const ENHANCE_ORES = [{ id: 'copper_ore', upTo: 19, boost: 0.12 }, { id: 'iron_ore', upTo: 29, boost: 0.12 }, { id: 'silver_ore', upTo: 44, boost: 0.12 }, { id: 'mithril_ore', upTo: 999, boost: 0.12 }];
export const ENHANCE_GEMS = [{ id: 'rose_quartz', boost: 0.25 }, { id: 'amethyst', boost: 0.27 }, { id: 'sapphire', boost: 0.3 }, { id: 'starstone', boost: 0.34 }];
export const oreFor = (inst) => ENHANCE_ORES.find((o) => (ITEMS[inst.id].reqLevel ?? 0) <= o.upTo) ?? null;
// Polishing stones made at a craft bench (data/crafting.js): one stone in place of the ore, for
// gear up to the stone's level.
export const ENHANCE_STONES = STONES.map(({ id, upTo, boost }) => ({ id, upTo, boost }));
export const stonesFor = (inst) => ENHANCE_STONES.filter((s) => (ITEMS[inst.id].reqLevel ?? 0) <= s.upTo);
// The chance with a boost (an ore, gem or stone id, or null), capped so it's never certain.
export const boostedChance = (inst, boost) => {
  const b = ENHANCE_ORES.find((o) => o.id === boost)?.boost ?? ENHANCE_GEMS.find((o) => o.id === boost)?.boost ?? ENHANCE_STONES.find((o) => o.id === boost)?.boost ?? 0;
  return Math.min(0.98, enhanceChance(inst) + b);
};
// One try, with an optional boost (an ore or gem id). Returns { ok, why } (why: 'max', 'gold' or
// 'ore' when it couldn't be tried).
export function enhance(char, inst, rng = Math.random, boost = null) {
  if (!enhanceable(inst)) return fail('plain');
  if ((inst.enh ?? 0) >= ENHANCE_MAX) return fail('max');
  const cost = enhanceCost(inst);
  if (char.gold < cost) return fail('gold');
  const stone = stonesFor(inst).some((g) => g.id === boost);
  const gem = ENHANCE_GEMS.some((g) => g.id === boost) || stone;
  const need = gem ? 1 : ORE_USE;
  if (boost && ((!gem && oreFor(inst)?.id !== boost) || countItem(char.inventory, boost) < need)) return fail('ore');
  char.gold -= cost;
  if (boost) removeItem(char.inventory, boost, need);
  if (rng() >= boostedChance(inst, boost)) return fail(null);
  inst.enh = (inst.enh ?? 0) + 1;
  return done();
}

// The stars you throw: your gauntlet's own (by its level), or null without one.
export function thrownStars(char) {
  const w = char.equipment?.weapon;
  const def = w && ITEMS[w.id];
  return def?.weaponType === 'gauntlet' ? gauntletStars(def.reqLevel) : null;
}

// ---------- Old saves, and damaged ones ----------

// A steady dice from a number (a piece's uid), so bringing an old piece up to date gives the same
// result however often its save is opened before it is saved again.
function diceOf(seed) {
  let h = (Math.floor(Number(seed) || 0) * 2654435761) >>> 0 || 1;
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>>= 0) % 1000003) / 1000003;
  };
}

// Brings a piece from before the rules remake (2026-12-07) up to date: its numbers roll afresh for its
// slot and level, landing the higher the rarer it was (Rare, Epic, Legendary) or the better it was
// crafted; its polish becomes its enhancement; and a rare piece of level 30 or more wakes at once, as
// awake as it was rare (Rare: Dreamy, Epic: Lucid, Legendary: Wide Awake). A piece already up to date
// is only checked: anything in it that isn't the right shape is put right, so a damaged save never
// stops a hero's numbers being worked out.
export function tidyGear(inst) {
  const def = ITEMS[inst?.id];
  if (def?.type !== 'equip') return inst;
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const { any, ...ranges } = plainRanges(def);
  const fresh = !plain(inst.roll) || !plain(inst.stats) || Object.entries(inst.stats).some(([k, v]) => !ranges[k] || !num(v)) || (!any && Object.keys(ranges).some((k) => !num(inst.stats[k])));
  if (fresh) {
    const was = Math.max(0, Math.min(3, Math.floor(Number(inst.rarity) || 0)));
    const dice = diceOf(inst.uid);
    const quality = Math.max([0.5, 0.7, 0.85, 1][was], inst.crafted ? [0.5, 0.75, 1][inst.quality ?? 0] ?? 0.5 : 0);
    Object.assign(inst, rollPlain(def, dice, { quality }));
    inst.enh = Math.floor(Number(inst.polish ?? inst.enh) || 0);
    delete inst.polish;
    inst.rarity = 0;
    delete inst.pot;
    if (hasPotential(def)) {
      inst.pot = { tier: was, asleep: true };
      if (was > 0) wake(inst, dice);
    }
  }
  for (const k of Object.keys(inst.roll)) if (!num(inst.roll[k])) inst.roll[k] = 0.5;
  inst.enh = Math.max(0, Math.min(ENHANCE_MAX, Math.floor(Number(inst.enh) || 0)));
  if (!inst.enh) delete inst.enh;
  // Its potential: the right shape, or asleep again.
  if (!hasPotential(def)) delete inst.pot;
  else {
    const p = plain(inst.pot) ? inst.pot : (inst.pot = { tier: 0, asleep: true });
    p.tier = Math.max(0, Math.min(3, Math.floor(Number(p.tier) || 0)));
    const good = Array.isArray(p.lines) && p.lines.length === LINES && p.lines.every((l) => plain(l) && LINE_KINDS[l.id] && Number.isInteger(l.t) && l.t >= 0 && l.t <= 3);
    if (p.asleep || !good) inst.pot = { tier: p.tier, asleep: true };
    else {
      p.luck = Math.max(0, Math.floor(Number(p.luck) || 0));
      if (!(Number.isInteger(p.tuck) && p.tuck >= 0 && p.tuck < LINES)) delete p.tuck;
    }
  }
  inst.rarity = inst.pot && !inst.pot.asleep ? inst.pot.tier : 0;
  // A reroll that was waiting for its choice: kept only if it is whole.
  const w = inst.wait;
  const whole = plain(w) && ((w.kind === 'bath' && plain(w.stats) && plain(w.roll) && Object.entries(w.stats).every(([k, v]) => ranges[k] && num(v)))
    || (w.kind === 'snooze' && inst.pot && !inst.pot.asleep && Array.isArray(w.lines) && w.lines.length === LINES && w.lines.every((l) => plain(l) && LINE_KINDS[l.id] && Number.isInteger(l.t) && l.t >= 0 && l.t <= 3)));
  if (!whole) delete inst.wait;
  return inst;
}
