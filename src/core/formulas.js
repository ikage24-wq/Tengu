// Combat math. Pure functions; pass `rng` (returns a number in [0, 1)) for deterministic tests.
//
// The rules (remade 2026-12-07; the old ones were a 2005 side-scroller's: four stats, accuracy and
// avoid, a damage spread, a level penalty, a ceiling):
//   - Every hit lands. If it touched, it counts: yours and a monster's alike.
//   - A move always hits the same. What changes it is your level and your gear.
//   - A hit deals Attack x your job's power x the move's percent, less the monster's Guard.
//     Attack (core/stats.js) is what your gear gives times what your level gives.
//   - A crit comes from your Crit chance (5% to start) and deals +50% and your Crit damage.
//     A counter (hitting a monster out of its own attack) always crits.
//   - What depends on the moment is added as the blow lands (world/world.js): Boss damage, Juggle on a
//     monster in the air, Counter, Combo.
//   - No penalty for a monster's level, no ceiling, and nothing is lost when you fall.

// Which weapons shoot (the rest swing).
export const WEAPON_TYPES = {
  none: { ranged: false }, sword: { ranged: false }, axe: { ranged: false }, spear: { ranged: false },
  wand: { ranged: false }, staff: { ranged: false }, bow: { ranged: true }, crossbow: { ranged: true },
  dagger: { ranged: false }, gauntlet: { ranged: true },
};

export const BASE_CRIT_RATE = 0.05;
export const BASE_CRIT_DAMAGE = 0.5; // a crit deals +50%
// What each level adds to every hit: 7% of your gear's Attack.
export const LEVEL_SHARE = 0.07;
export const levelShare = (level) => 1 + LEVEL_SHARE * Math.max(0, level ?? 0);
// How much of a monster's Guard Pierce can ever ignore.
export const PIERCE_CAP = 0.75;
// How deep a combo's bonus runs (hits).
export const COMBO_DEPTH = 10;

// What a move of `pct` percent deals before the monster's Guard (100 = a basic attack).
export function moveDamage(stats, pct = 100) {
  return Math.max(1, (stats.attack ?? 1) * (stats.power ?? 1) * (pct / 100));
}

// (The many moves that ask for a damage range still do: both ends are the same number now. Swings
// and spells run on the one Attack.)
export function physicalRange(stats, weaponType, skillPct = 100) {
  const d = moveDamage(stats, skillPct);
  return { min: d, max: d };
}
export function magicRange(stats, skillPower) {
  const d = moveDamage(stats, skillPower);
  return { min: d, max: d };
}

export function afterDefense(raw, def) {
  return (raw * 100) / (Math.max(0, def) + 100);
}

// How much harder a crit hits for these stats.
export const critMultiplier = (stats, extra = 0) => 1 + BASE_CRIT_DAMAGE + (stats.critDamage ?? 0) + extra;

// Rolls one hit against a monster. Returns { damage, crit }. `mob` is its definition (its Guard is
// `def`); `extraCrit` and `extraCritDamage` are a move's own.
export function rollHit(range, stats, mob, playerLevel, rng = Math.random, extraCrit = 0, extraCritDamage = 0) {
  let dmg = range.max;
  const crit = rng() < BASE_CRIT_RATE + (stats.critRate ?? 0) + extraCrit;
  if (crit) dmg *= critMultiplier(stats, extraCritDamage);
  dmg = afterDefense(dmg, (mob.def ?? 0) * (1 - Math.min(PIERCE_CAP, stats.pierce ?? 0)));
  return { damage: Math.trunc(Math.max(1, dmg)), crit };
}

// What the moment adds to a blow of yours as it lands, as a multiplier. `on`: { boss, air, counter,
// hits } (a boss; a monster in the air; one hit out of its own attack; the hit's place in your combo).
export function momentBonus(stats, on) {
  let k = 1;
  if (on.boss) k += stats.bossDamage ?? 0;
  if (on.air) k += stats.juggle ?? 0;
  if (on.counter) k += stats.counter ?? 0;
  if (on.hits > 1) k += (stats.combo ?? 0) * Math.min(COMBO_DEPTH, on.hits - 1);
  return k;
}

// Damage a monster deals to you after your Guard: the same every time.
export function damageTaken(mobAtk, guard) {
  return Math.max(1, Math.round((mobAtk * 100) / (100 + Math.max(0, guard ?? 0))));
}
