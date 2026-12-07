// Derived stats: level + equipment + passive skills + active buffs.
// Everything that needs "the player's real numbers" calls computeStats().
// (The rules remake, 2026-12-07: no STR, DEX, INT or LUK and no points to place. A hero's numbers are
// her level's and her gear's: core/formulas.js for the rules, data/gearstats.js for what gear carries.)

import { ITEMS } from '../data/items.js';
import { SETS } from '../data/sets.js';
import { SKILLS, skillAt } from '../data/skills.js';
import { jobChain, JOBS } from '../data/jobs.js';
import { gearBonus } from './items.js';
import { levelShare } from './formulas.js';

const FIST_ATTACK = 6; // bare hands still do a little damage
// What gear can add at most to the two numbers that reach into hand-timed moves and cooldowns.
export const ATTACK_SPEED_CAP = 0.2;
export const SKILL_HASTE_CAP = 0.3;

// Sums what every equipped piece gives (plain numbers, enhancement, woken potential lines).
export function equipmentBonus(equipment) {
  const total = {};
  for (const inst of Object.values(equipment ?? {})) {
    if (!inst) continue;
    for (const [k, v] of Object.entries(gearBonus(inst))) total[k] = (total[k] ?? 0) + v;
  }
  return total;
}

// Gear sets: how many pieces of each set are worn, and the bonuses they've reached.
export function setsWorn(equipment) {
  const count = {};
  for (const inst of Object.values(equipment ?? {})) {
    const set = inst && ITEMS[inst.id]?.set;
    if (set) count[set] = (count[set] ?? 0) + 1;
  }
  return count;
}
export function setBonus(equipment) {
  const out = {};
  for (const [set, n] of Object.entries(setsWorn(equipment))) {
    // (A retired set gives nothing: data/sets.js.)
    if (!SETS[set]) continue;
    for (const [at, bonus] of Object.entries(SETS[set].bonus)) {
      if (n < Number(at)) continue;
      for (const [k, v] of Object.entries(bonus)) out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

// A stat-only skill (`grows`, the masteries) comes with its job at level 1 and grows on its own
// to its top level GROW_LEVELS levels later (a first job's by 30, a second job's by 50).
const GROW_LEVELS = 20;
const GROWS = Object.values(SKILLS).filter((s) => s.grows);
export function grownLevel(char, s) {
  const from = JOBS[s.job]?.level ?? 1;
  if (char.level < from || !jobChain(char.job).includes(s.job)) return 0;
  return Math.min(s.maxLevel, 1 + Math.floor(((char.level - from) * s.maxLevel) / GROW_LEVELS));
}

// Passive bonuses from every learned passive in the character's job chain, and the ones that grow
// with your level. A weapon's own passive (`weapons`) only counts while that weapon is held.
export function passiveBonus(char) {
  const chain = new Set(jobChain(char.job));
  const weapon = char.equipment ? weaponTypeOf(char) : null;
  const out = {};
  const levels = { ...char.skills };
  for (const s of GROWS) levels[s.id] = grownLevel(char, s);
  for (const [id, lv] of Object.entries(levels)) {
    const s = SKILLS[id];
    if (!s || s.type !== 'passive' || lv <= 0 || !chain.has(s.job)) continue;
    if (s.weapons && weapon && !s.weapons.includes(weapon)) continue;
    for (const [k, v] of Object.entries(skillAt(id, lv).passive)) out[k] = (out[k] ?? 0) + v;
  }
  return out;
}

// Active buffs, as a merged bonus object. `now` is game time in seconds.
export function buffBonus(char, now) {
  const out = {};
  for (const b of Object.values(char.buffs ?? {})) {
    if (b.until <= now) continue;
    for (const [k, v] of Object.entries(b.values)) out[k] = (out[k] ?? 0) + v;
  }
  return out;
}

export function weaponTypeOf(char) {
  const w = char.equipment.weapon;
  return w ? ITEMS[w.id].weaponType : 'none';
}

// `around`: what the moment gives the lines that ask ({ day: true or false, friends: how many are
// adventuring with you }); the world passes it (world/world.js), a bare call leaves those lines out.
export function computeStats(char, now = 0, around = null) {
  const eq = equipmentBonus(char.equipment);
  const pas = passiveBonus(char);
  const buf = buffBonus(char, now);
  const set = setBonus(char.equipment);
  const get = (k) => (eq[k] ?? 0) + (pas[k] ?? 0) + (buf[k] ?? 0) + (set[k] ?? 0);

  const hasWeapon = Boolean(char.equipment.weapon);
  // (A gauntlet's stars are its look and its element only: every kind of weapon sits on one Attack
  // curve since the rules remake, so the stars add nothing on top.)
  const gearAttack = (hasWeapon ? 0 : FIST_ATTACK) + get('watk');
  // Lines that ask about the moment: the time of day, the friends with you.
  const moment = around ? (around.day ? get('earlyBird') : get('nightOwl')) + get('partyCheer') * Math.max(0, around.friends ?? 0) : 0;
  const attack = gearAttack * (1 + get('watkPct') + moment) * levelShare(char.level);

  return {
    // What every move of hers is measured in (core/formulas.js moveDamage), and its two halves for
    // the stats page.
    attack: Math.max(1, Math.round(attack)),
    watk: gearAttack,
    levelShare: levelShare(char.level),
    // Guard (its key is older than its name).
    wdef: Math.round(get('wdef') * (1 + get('wdefPct'))),
    maxHp: Math.round((char.baseHp + get('hp')) * (1 + get('maxHpPct'))),
    maxMp: Math.round((char.baseMp + get('mp')) * (1 + get('maxMpPct'))),
    speed: 100 + get('speed'),
    jump: 100 + get('jump'),
    // The job's damage tuning (data/jobs.js `power`): how hard it hits for its role.
    power: JOBS[char.job]?.power ?? 1,
    // How much of its damage carries to a crowd (world.js): hits on the monsters past the first.
    spread: JOBS[char.job]?.spread ?? 1,
    // The share of every hit the job actually takes (data/jobs.js `guard`): a tank's steadiness, a
    // thief's lightness on her feet.
    guard: JOBS[char.job]?.guard ?? 1,
    critRate: get('critRate'),
    critDamage: get('critDamage'),
    attackSpeed: Math.min(ATTACK_SPEED_CAP, get('attackSpeed')),
    skillHaste: Math.min(SKILL_HASTE_CAP, get('skillHaste')),
    bossDamage: get('bossDamage'),
    pierce: get('pierce'),
    combo: get('combo'),
    counter: get('counter'),
    juggle: get('juggle'),
    lifeOnHit: get('lifeOnHit'),
    healBoost: get('healBoost'),
    expPct: (eq.expPct ?? 0) + (pas.expPct ?? 0) + (set.expPct ?? 0),
    goldFind: get('goldFind'),
    dropLuck: get('dropLuck'),
    tonic: get('tonic'),
    lootMagnet: get('lootMagnet'),
    manaShield: buf.manaShield ?? 0,
    mpRegen: get('mpRegen'),
    weaponType: weaponTypeOf(char),
  };
}
