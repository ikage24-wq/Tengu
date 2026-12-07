// The player character: progression, skills, equipment, and consumables.
// Pure state changes, no rendering. Game time is passed in where buffs care about it.
// (The rules remake, 2026-12-07: no stat points. A hero's numbers come from her level and her gear,
// core/stats.js; her skills are all hers from the day she takes the job, and her skill points raise them.)

import { MAX_LEVEL, expToNext } from './exp.js';
import { JOBS, FIRST_JOB_LEVEL, jobChain, nextJobs } from '../data/jobs.js';
import { SKILLS } from '../data/skills.js';
import { ITEMS, plainWeaponId } from '../data/items.js';
import { STARTING_CASH, CASH_PER_LEVEL } from '../data/cash.js';
import { computeStats } from './stats.js';
import { createInventory, addItem, removeItem } from './inventory.js';
import { makeEquip } from './items.js';

// Which gold scale a character's purse is in (2: the rebalance where 100 is little, 1,000 is
// decent and 100,000 is a lot). core/save.js brings older saves up to it.
export const ECON = 2;

// Each family by its first job, for "for ... only" (the families' ids are older than the jobs' names).
const FAMILY_PLURAL = { warrior: 'Warriors', mage: 'Mages', thief: 'Thieves', archer: 'Archers' };
export function createCharacter(name, appearance) {
  const char = {
    name,
    appearance,
    job: 'novice',
    level: 1,
    exp: 0,
    sp: 0,
    baseHp: 50,
    baseMp: 5,
    hp: 50,
    mp: 5,
    gold: 0,
    econ: ECON,
    skills: {},
    // Dressed in the outfit picked in the creator (pieces that come off; see items.js).
    equipment: { weapon: null, hat: null, top: makeEquip('outfit_top'), bottom: makeEquip('outfit_bottom'), shoes: makeEquip('outfit_shoes'), gloves: null, cape: null, earring: null, ring: null, charm: null },
    gotOutfit: true,
    // Cash outfit pieces worn over the gear, by slot, and the Cash to buy them with.
    outfit: {},
    cash: STARTING_CASH,
    inventory: createInventory(),
    quests: {},
    buffs: {},
    hotkeys: {},
    mapId: 'sprout',
  };
  settleSkills(char);
  return char;
}

export function stats(char, now = 0) {
  return computeStats(char, now);
}

// Keeps HP/MP inside their (possibly changed) maximums.
export function clampVitals(char, now = 0) {
  const s = computeStats(char, now);
  char.hp = Math.min(char.hp, s.maxHp);
  char.mp = Math.min(char.mp, s.maxMp);
  return s;
}

// Adds EXP and applies level-ups. Returns the number of levels gained.
export function gainExp(char, amount) {
  let gained = 0;
  char.exp += Math.max(0, Math.round(amount));
  while (char.level < MAX_LEVEL && char.exp >= expToNext(char.level)) {
    char.exp -= expToNext(char.level);
    char.level += 1;
    gained += 1;
    const job = JOBS[char.job];
    char.baseHp += job.hp;
    char.baseMp += job.mp;
    char.cash = (char.cash ?? 0) + CASH_PER_LEVEL;
  }
  if (char.level >= MAX_LEVEL) char.exp = 0;
  if (gained) {
    settleSkills(char);
    const s = computeStats(char);
    char.hp = s.maxHp;
    char.mp = s.maxMp;
  }
  return gained;
}

export function canAdvance(char, jobId) {
  return nextJobs(char.job, char.level, char.quests).some((j) => j.id === jobId);
}

export function advanceJob(char, jobId) {
  if (!canAdvance(char, jobId)) return false;
  const job = JOBS[jobId];
  char.job = jobId;
  char.baseHp += job.advanceHp;
  char.baseMp += job.advanceMp;
  // Every skill of the new job is hers at once, each on a key of its own.
  settleSkills(char);
  const s = computeStats(char);
  char.hp = s.maxHp;
  char.mp = s.maxMp;
  return true;
}

// A skill of an earlier job that one of yours takes the place of (Quick Step, once Haste is yours).
export function replaced(char, skillId) {
  const chain = jobChain(char.job);
  return REPLACERS[skillId]?.some((r) => chain.includes(r.job)) ?? false;
}
const REPLACERS = {};
for (const s of Object.values(SKILLS)) if (s.replaces) (REPLACERS[s.replaces] ??= []).push(s);

// ---------- Skills ----------
// (The player, 2026-12-07: "all skills are unlocked, and make sure they can be maxed at 30".)
// Every skill of a job is yours from the day you take it, at rank 1. Skill points raise them: a job
// hands its points out level by level so that the last one comes exactly at the level its skills are
// meant to be maxed by (a Novice's by her first job, a first job's by 30, where the branches open).
// Nothing is ever spent for good: the points you hold are always what your level has earned less
// what your ranks hold, worked out here.
export const SKILLS_MAXED_AT = 30;

// The skills of a job that rank up with points. (The duel's specials are the duel's own, not ranked
// in the game: 2026-12-04; a stat-only `grows` skill grows by itself.)
export function jobSkills(jobId) {
  return Object.values(SKILLS).filter((s) => s.job === jobId && !s.special && !s.grows);
}
// The skills a character has: every job's in their chain, less the ones a later job replaced.
export function ownSkills(char) {
  return jobChain(char.job).flatMap(jobSkills).filter((s) => !replaced(char, s.id));
}
// The points it takes to max a job's skills from rank 1.
export const spNeed = (jobId) => jobSkills(jobId).reduce((n, s) => n + s.maxLevel - 1, 0);
// The level a job starts handing points out at, and the level its last one comes at.
function spSpan(job) {
  if (job.tier === 0) return [1, FIRST_JOB_LEVEL];
  if (job.tier === 1) return [job.level ?? FIRST_JOB_LEVEL, SKILLS_MAXED_AT];
  return [job.level ?? SKILLS_MAXED_AT, MAX_LEVEL];
}
// The skill points a character's level has earned, over every job in their chain.
export function spEarned(char) {
  let n = 0;
  // (A save with no level in it counts as level 1.)
  const level = Math.max(1, Math.floor(Number(char.level) || 1));
  for (const id of jobChain(char.job)) {
    const job = JOBS[id];
    const [from, to] = spSpan(job);
    // (A job with no level of its own, the Game Master's: all of them at once.)
    const share = job.tier > 2 ? 1 : Math.max(0, Math.min(1, (level - from) / Math.max(1, to - from)));
    n += Math.ceil(spNeed(id) * share - 1e-9);
  }
  // (Points a Game Master handed out, world/gm.js: for testing.)
  return n + Math.max(0, Math.floor(Number(char.spGift) || 0));
}
export const spSpent = (char) => ownSkills(char).reduce((n, s) => n + Math.max(0, (char.skills[s.id] ?? 1) - 1), 0);

// Puts a character's skills in order: every skill of their jobs unlocked at rank 1 (and on a free key,
// if it is one you press), anything that isn't theirs any more gone (and its keys cleared), and their
// points worked out afresh. Ranks that hold more points than the level has earned (an old save's)
// all go back to rank 1, to be raised again.
export function settleSkills(char) {
  char.skills ??= {};
  char.hotkeys ??= {};
  const own = ownSkills(char);
  const mine = new Set(own.map((s) => s.id));
  for (const id of Object.keys(char.skills)) {
    if (mine.has(id)) continue;
    delete char.skills[id];
    const by = REPLACERS[id]?.find((r) => jobChain(char.job).includes(r.job));
    for (const b of Object.values(char.hotkeys)) if (b?.skill === id) b.skill = by?.id ?? null;
    for (const [code, b] of Object.entries(char.hotkeys)) if (b && 'skill' in b && !b.skill) char.hotkeys[code] = null;
  }
  for (const s of own) {
    const had = char.skills[s.id] ?? 0;
    char.skills[s.id] = Math.max(1, Math.min(s.maxLevel, Math.floor(Number(had) || 0)));
    // A skill that's new to her drops onto the first free hotkey.
    if (had < 1 && s.type !== 'passive') bindFreeHotkey(char, { skill: s.id });
  }
  if (spSpent(char) > spEarned(char)) for (const s of own) char.skills[s.id] = 1;
  char.sp = spEarned(char) - spSpent(char);
  return char;
}

export function canLearn(char, skillId) {
  const s = SKILLS[skillId];
  if (!s || char.sp <= 0 || s.grows || s.special || replaced(char, skillId)) return false;
  if (!jobChain(char.job).includes(s.job)) return false;
  return (char.skills[skillId] ?? 0) < s.maxLevel;
}

// Raises a skill one rank with a skill point.
export function learnSkill(char, skillId) {
  if (!canLearn(char, skillId)) return false;
  char.skills[skillId] = (char.skills[skillId] ?? 0) + 1;
  char.sp -= 1;
  clampVitals(char);
  return true;
}

// Puts points in until the skill is maxed or SP runs out. Returns how many went in.
export function maxSkill(char, skillId) {
  let n = 0;
  while (learnSkill(char, skillId)) n++;
  return n;
}

export const HOTKEYS = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'Digit1', 'Digit2', 'Digit3', 'Digit4'];

export function bindFreeHotkey(char, binding) {
  const taken = (b) => Object.values(char.hotkeys).some((h) => JSON.stringify(h) === JSON.stringify(b));
  if (taken(binding)) return null;
  const key = HOTKEYS.find((k) => !char.hotkeys[k]);
  if (key) char.hotkeys[key] = binding;
  return key ?? null;
}

// Your first tonics go on a key by themselves, as new skills do: HP tonics on 1, MP on 2 (or the
// first free key), once each, so a new hero who never found the drag-to-key still drinks one in a
// pinch. A key you clear stays clear. Returns what it said, or null.
const TONIC_KEYS = { hp: 'Digit1', mp: 'Digit2' };
export function bindFirstTonics(char) {
  const said = [];
  char.tonicKeys ??= {};
  for (const kind of ['hp', 'mp']) {
    if (char.tonicKeys[kind]) continue;
    const id = (char.inventory.use ?? []).find((it) => it && ITEMS[it.id]?.effect?.[kind] && !ITEMS[it.id].effect?.[kind === 'hp' ? 'mp' : 'hp'])?.id;
    if (!id) continue;
    char.tonicKeys[kind] = true;
    if (Object.values(char.hotkeys).some((b) => b?.item && ITEMS[b.item]?.effect?.[kind])) continue;
    const code = !char.hotkeys[TONIC_KEYS[kind]] ? TONIC_KEYS[kind] : HOTKEYS.find((k) => !char.hotkeys[k]);
    if (!code) continue;
    char.hotkeys[code] = { item: id };
    said.push(`${ITEMS[id].name} is on key ${code.replace(/^Digit|^Key/, '')}: press it to ${kind === 'hp' ? 'heal' : 'get MP back'}.`);
  }
  return said.length ? said : null;
}

// ---------- Equipment ----------

export function equipBlocker(char, inst) {
  const def = ITEMS[inst.id];
  if (def.type !== 'equip') return 'not equipment';
  if (JOBS[char.job].family === 'gm') return null;
  if (char.level < def.reqLevel) return `needs level ${def.reqLevel}`;
  // Starter job sets fit a Novice too, so they can dress for the job they're aiming at.
  if (def.family && JOBS[char.job].family !== def.family && !(def.starter && char.job === 'novice')) return `for ${FAMILY_PLURAL[def.family] ?? `${def.family}s`} only`;
  if (def.slot === 'weapon' && !JOBS[char.job].weapons.includes(def.weaponType)) return `${JOBS[char.job].name}s can't use this`;
  return null;
}

// Equips the bag item at `index`, swapping out whatever was in that slot.
// A first job comes with its first weapon: the instructor hands over the plain weapon of the job's
// own kind (the only weapons left since the gear was retired, 2026-11-16) and it goes straight into
// your hands (what you held goes to your bag; with the bag
// full, you keep holding the old one and the new one goes to the bag instead). Returns its id.
export function giveStarterWeapon(char, jobId) {
  const job = JOBS[jobId];
  if (job?.tier !== 1) return null;
  const id = plainWeaponId(job.weapons[0]);
  if (ITEMS[id]?.type !== 'equip') return null;
  const inst = makeEquip(id);
  const held = char.equipment.weapon;
  if (held && !addItem(char.inventory, held)) {
    addItem(char.inventory, inst);
    return id;
  }
  char.equipment.weapon = inst;
  return id;
}

export function equipFromBag(char, index) {
  const inst = char.inventory.equip[index];
  if (!inst || equipBlocker(char, inst)) return false;
  const slot = ITEMS[inst.id].slot;
  char.inventory.equip.splice(index, 1);
  if (char.equipment[slot]) char.inventory.equip.push(char.equipment[slot]);
  char.equipment[slot] = inst;
  clampVitals(char);
  return true;
}

export function unequip(char, slot) {
  const inst = char.equipment[slot];
  if (!inst || !addItem(char.inventory, inst)) return false;
  char.equipment[slot] = null;
  clampVitals(char);
  return true;
}

// ---------- Outfits ----------

// Wears the cash item at `index` in the Cash tab, putting back whatever was in that outfit slot.
export function wearOutfit(char, index) {
  const inst = char.inventory.cash[index];
  if (!inst) return false;
  const def = ITEMS[inst.id];
  char.outfit ??= {};
  char.inventory.cash.splice(index, 1);
  // Anything worn that dresses the same slots comes off (a onesie and a pair of shorts don't mix).
  const dresses = (d) => [d.slot, ...Object.keys(d.covers ?? {})];
  for (const [slot, worn] of Object.entries(char.outfit)) {
    if (worn && dresses(ITEMS[worn.id]).some((s) => dresses(def).includes(s))) {
      char.inventory.cash.push(worn);
      char.outfit[slot] = null;
    }
  }
  char.outfit[def.slot] = inst;
  return true;
}

export function removeOutfit(char, slot) {
  const inst = char.outfit?.[slot];
  if (!inst || !addItem(char.inventory, inst)) return false;
  char.outfit[slot] = null;
  return true;
}

// What a hero looks like they're wearing: their gear, with each outfit piece covering the look of
// its slot (a weapon cover reskins the weapon they hold, which keeps its type). Stats always come
// from the gear itself. `over` previews outfit pieces on top (the Cash Shop's fitting room).
export function wornGear(char, over = null) {
  const outfit = over ? { ...char.outfit, ...over } : char.outfit;
  if (!outfit) return char.equipment;
  let g = null;
  for (const [slot, inst] of Object.entries(outfit)) {
    if (!inst) continue;
    const def = ITEMS[inst.id];
    g ??= { ...char.equipment };
    if (def.cover) {
      if (g.weapon) g.weapon = { ...g.weapon, cover: def.cover, coverVariant: inst.variant ?? null };
      continue;
    }
    g[slot] = { id: def.skin, variant: inst.variant ?? null };
    for (const [s, look] of Object.entries(def.covers ?? {})) g[s] = { id: look, variant: inst.variant ?? null };
  }
  return g ?? char.equipment;
}

// ---------- Consumables ----------

// Uses a potion. Returns false if there isn't one. Return scrolls are handled by the game.
export function usePotion(char, id, now = 0) {
  const def = ITEMS[id];
  if (!def?.effect || def.effect.returnTown) return false;
  if (removeItem(char.inventory, id, 1) < 1) return false;
  const s = computeStats(char, now);
  const e = def.effect;
  // (Tonic power, a gear line: tonics and food give back that much more.)
  const more = 1 + (s.tonic ?? 0);
  char.hp = Math.min(s.maxHp, char.hp + Math.round(((e.hp ?? 0) + (e.hpPct ?? 0) * s.maxHp) * more));
  char.mp = Math.min(s.maxMp, char.mp + Math.round(((e.mp ?? 0) + (e.mpPct ?? 0) * s.maxMp) * more));
  return true;
}

// Falling: nothing is lost but your buffs and the walk back. You come back with half HP.
export function applyDeath(char) {
  const s = computeStats(char);
  char.hp = Math.ceil(s.maxHp * 0.5);
  char.mp = Math.ceil(s.maxMp * 0.5);
  char.buffs = {};
  return 0;
}
