// Gear numbers: every number a piece of gear can carry, what each slot rolls, and its potential.
// (The rules remake, 2026-12-07. The player: "I want gear to matter but not skills, gear should have
// potential stats, that u can use an item to reroll the potential, and each gear can roll stats, can be
// rerolled also, i dont want skills on gear"; "gear should have, crit change crit dmg, attack, attack
// speed, etc"; "gear lines should have fodder lines also or this will be so easy to get"; "the game is
// meant to be a grind"; "also need gear enhancement".)
//
// A piece has three layers, all of them plain numbers, never a skill:
//   1. Its PLAIN numbers: what its slot always carries (a weapon Attack and Crit chance, a top Life and
//      Guard...), each rolled inside a range when the piece is made. Bath Salts roll them again.
//   2. Its POTENTIAL (pieces of level 30 and up): it drops asleep; an Alarm Clock wakes it to three
//      lines, a Snooze Button rolls them again. How awake it is (Drowsy, Dreamy, Lucid, Wide Awake) sets
//      how strong its lines are. Each slot has a few PRIME lines worth chasing and a lot of small FODDER
//      ones that turn up far more often.
//   3. Its ENHANCEMENT (+1 to +15, Tora's forge): every step lifts its plain Attack, Guard and Life.
// core/items.js rolls and changes pieces; core/stats.js adds them up; this file is only the tables, so
// balance lives in one place (and comes later: the player's rule).

// ---------- Every number ----------
// `name` as the player reads it; `pct` prints as a percentage (the value is a fraction); `pts` prints as
// a percentage but the value is in points (Move speed 4 = 4%); `word` is what a piece calls itself when a
// prime line of it wakes ("Pointy Brave Comet Staff").
export const STATS = {
  watk: { name: 'Attack' },
  wdef: { name: 'Guard' },
  hp: { name: 'Life' },
  mp: { name: 'Mana' },
  critRate: { name: 'Crit chance', pct: true },
  critDamage: { name: 'Crit damage', pct: true },
  attackSpeed: { name: 'Attack speed', pct: true },
  speed: { name: 'Move speed', pts: true },
  skillHaste: { name: 'Skill haste', pct: true },
  watkPct: { name: 'Attack', pct: true },
  wdefPct: { name: 'Guard', pct: true },
  maxHpPct: { name: 'Life', pct: true },
  maxMpPct: { name: 'Mana', pct: true },
  bossDamage: { name: 'Boss damage', pct: true },
  pierce: { name: 'Pierce', pct: true },
  combo: { name: 'Combo', pct: true },
  counter: { name: 'Counter', pct: true },
  juggle: { name: 'Juggle', pct: true },
  lifeOnHit: { name: 'Life on hit', pct: true, fine: true },
  healBoost: { name: 'Healing power', pct: true },
  expPct: { name: 'EXP', pct: true },
  goldFind: { name: 'Gold find', pct: true },
  dropLuck: { name: 'Drop luck', pct: true },
  tonic: { name: 'Tonic power', pct: true },
  mpRegen: { name: 'Mana regen' },
  lootMagnet: { name: 'Loot magnet', pct: true },
  earlyBird: { name: 'Early bird', pct: true },
  nightOwl: { name: 'Night owl', pct: true },
  partyCheer: { name: 'Party cheer', pct: true },
};

// What each number does, in a line (tooltips and the stats page).
export const STAT_HELP = {
  watk: 'How hard every move of yours hits.',
  wdef: 'Takes the edge off every hit you take.',
  hp: 'How much you can take.',
  mp: 'What your skills are cast with.',
  critRate: 'How often a hit is a crit. A counter always crits.',
  critDamage: 'How much harder a crit hits (on top of +50%).',
  attackSpeed: 'Your normal attacks come out faster (20% at most).',
  speed: 'You run faster.',
  skillHaste: 'Your skills come back sooner (30% at most).',
  bossDamage: 'More damage to bosses.',
  pierce: "Your hits ignore that share of a monster's Guard.",
  combo: 'Each hit of a combo hits that much harder than the last, ten hits deep.',
  counter: 'More damage when you hit a monster out of its own attack.',
  juggle: 'More damage to a monster you keep in the air.',
  lifeOnHit: 'Each hit of yours gives back that share of your Life.',
  healBoost: 'Your heals mend more.',
  expPct: 'More EXP from everything you defeat.',
  goldFind: 'Monsters drop more gold.',
  dropLuck: 'Monsters drop things more often.',
  tonic: 'Tonics and food give back more.',
  mpRegen: 'Mana comes back faster.',
  lootMagnet: 'You pick things up from further away.',
  earlyBird: 'More Attack while it is day.',
  nightOwl: 'More Attack while it is night.',
  partyCheer: 'More Attack for each friend adventuring with you.',
};

// Prints a number of `key`: "+6%", "+91", "+3.7%" (percentages to a tenth).
export function statText(key, v, { sign = true } = {}) {
  const s = STATS[key];
  const plus = sign && v >= 0 ? '+' : '';
  if (s?.pct) return `${plus}${Math.round(v * 1000) / 10}%`;
  if (s?.pts) return `${plus}${Math.round(v)}%`;
  return `${plus}${Math.round(v)}`;
}
export const statName = (key) => STATS[key]?.name ?? key;

// ---------- 1. Plain numbers ----------
// Weapons of every kind sit on one Attack curve now (a staff's too: magic is Attack); what sets the
// jobs apart is each job's own `power` (data/jobs.js).
export const weaponAttack = (level) => Math.round(14 + 1.4 * level);
// A whole set's Guard and Life at a level, split over the slots that carry them. Each job leans its
// own way (a Warrior's plate, a Mage's cloth); gear for everyone (`null`) sits in the middle.
const setGuard = (level) => 10 + level * 3.2;
const GUARD_LEAN = { warrior: 1.65, mage: 0.65, thief: 0.95, archer: 0.9, null: 0.9 };
const LIFE_LEAN = { warrior: 8, mage: 5, thief: 6, archer: 6, null: 6 };
const GUARD_SHARE = { top: 0.45, bottom: 0.35, shoes: 0.2 };
const LIFE_SHARE = { hat: 0.25, top: 0.35, bottom: 0.25, cape: 0.15 };

// A flat number rolls from a tenth under its middle to a tenth over (at least one either way once it
// is 3 or more, so even a small number has a roll worth looking at).
const around = (mid) => {
  const m = Math.max(1, Math.round(mid));
  const d = Math.max(m >= 3 ? 1 : 0, Math.round(m * 0.1));
  return [m - d, m + d];
};

// What an accessory (earring, ring, charm) can carry: "a little of any one". Which one is part of its
// roll, so Bath Salts can turn a Life ring into a Crit ring.
const ANY = (L) => ({
  watk: around(1 + L / 12),
  wdef: around(2 + L * 0.45),
  hp: around(8 + L * 2.2),
  mp: around(8 + L * 1.6),
  critRate: [0.01, 0.02],
  speed: [1, 3],
});

// The ranges a piece's plain numbers roll in: { key: [low, high] }; `any: true` means one of them,
// picked by the roll. `def` is the item (data/items.js).
export function plainRanges(def) {
  const L = def.reqLevel ?? 0;
  const lean = def.family ?? null;
  // (The outfit a hero starts in is only clothes.)
  if (def.starterOutfit) return {};
  if (def.slot === 'weapon') return { watk: around(weaponAttack(L) * (def.crafted ? 1.06 : 1)), critRate: [0.03, 0.05] };
  if (def.slot === 'gloves') return { watk: around(1 + weaponAttack(L) * 0.045), attackSpeed: [0.01, 0.03] };
  const out = {};
  // (A one-of-a-kind outfit, a guild cape, a bench-made piece: a little better than a shop's.)
  const fine = def.unique || def.crafted ? 1.08 : 1;
  if (LIFE_SHARE[def.slot]) out.hp = around(L * (LIFE_LEAN[lean] ?? 6) * LIFE_SHARE[def.slot] * fine + 4);
  if (GUARD_SHARE[def.slot]) out.wdef = around(setGuard(L) * (GUARD_LEAN[lean] ?? 0.9) * GUARD_SHARE[def.slot] * fine);
  if (def.slot === 'hat') out.skillHaste = [0.01, 0.03];
  if (def.slot === 'shoes') out.speed = [2, 5];
  if (def.slot === 'earring' || def.slot === 'ring' || def.slot === 'charm') return { any: true, ...ANY(L) };
  return out;
}

// A roll (0 to 1) turned into the number: whole for flat numbers and Move speed, to a tenth of a
// percent for the percentages.
export function rolled(key, [lo, hi], r) {
  const v = lo + (hi - lo) * r;
  return STATS[key]?.pct ? Math.round(v * 1000) / 1000 : Math.round(v);
}

// ---------- 2. Potential ----------
// Pieces of this level and up carry one.
export const POTENTIAL_LEVEL = 30;
// How awake a piece is. `chance`: of a dropped piece being at least this (bosses never drop below
// Dreamy); `up`: of a Snooze lifting it to the next; `sure`: Snoozes on one piece without a lift after
// which the next lift is certain (the luck meter: long, the game is a grind).
export const TIERS = [
  { key: 'drowsy', name: 'Drowsy', color: '#a9a0c8', chance: 1, up: 0.05, sure: 60 },
  { key: 'dreamy', name: 'Dreamy', color: '#4fa8e8', chance: 0.14, up: 0.015, sure: 180 },
  { key: 'lucid', name: 'Lucid', color: '#a66bff', chance: 0.025, up: 0.004, sure: 500 },
  { key: 'wide', name: 'Wide Awake', color: '#f0a020', chance: 0.004, up: 0, sure: 0 },
];
// Three lines. The first is always as strong as the piece is awake; each of the others is too only
// this often, and otherwise one step sleepier.
export const LINES = 3;
export const FULL_LINE_CHANCE = 0.15;

// The lines. `key`: the number it gives; `v`: its value at each of the four steps; `per: 'level'`: the
// value is for each level of the piece (flat numbers keep pace with the gear they are on); `family`:
// what a "Dream about..." leans to (fight, tough, lucky); `word`: a prime line's nickname.
export const LINE_KINDS = {
  // Prime: fight.
  atkp: { key: 'watkPct', v: [0.02, 0.04, 0.06, 0.09], family: 'fight', word: 'Mighty' },
  crit: { key: 'critRate', v: [0.02, 0.04, 0.06, 0.08], family: 'fight', word: 'Pointy' },
  critd: { key: 'critDamage', v: [0.05, 0.1, 0.16, 0.24], family: 'fight', word: 'Spicy' },
  aspd: { key: 'attackSpeed', v: [0.01, 0.02, 0.03, 0.05], family: 'fight', word: 'Zippy' },
  boss: { key: 'bossDamage', v: [0.04, 0.08, 0.12, 0.18], family: 'fight', word: 'Brave' },
  pierce: { key: 'pierce', v: [0.03, 0.06, 0.09, 0.14], family: 'fight', word: 'Prickly' },
  combo: { key: 'combo', v: [0.004, 0.008, 0.012, 0.018], family: 'fight', word: 'Rolling' },
  counter: { key: 'counter', v: [0.06, 0.12, 0.18, 0.26], family: 'fight', word: 'Cheeky' },
  juggle: { key: 'juggle', v: [0.05, 0.1, 0.15, 0.22], family: 'fight', word: 'Bouncy' },
  haste: { key: 'skillHaste', v: [0.02, 0.04, 0.06, 0.09], family: 'fight', word: 'Eager' },
  // Prime: tough.
  hpp: { key: 'maxHpPct', v: [0.02, 0.04, 0.06, 0.09], family: 'tough', word: 'Hearty' },
  defp: { key: 'wdefPct', v: [0.03, 0.06, 0.09, 0.13], family: 'tough', word: 'Sturdy' },
  loh: { key: 'lifeOnHit', v: [0.001, 0.002, 0.003, 0.0045], family: 'tough', word: 'Snacking' },
  heal: { key: 'healBoost', v: [0.04, 0.08, 0.12, 0.18], family: 'tough', word: 'Kind' },
  move: { key: 'speed', v: [2, 3, 4, 6], family: 'tough', word: 'Breezy' },
  // Prime: lucky.
  exp: { key: 'expPct', v: [0.02, 0.04, 0.06, 0.09], family: 'lucky', word: 'Studious' },
  gold: { key: 'goldFind', v: [0.04, 0.08, 0.12, 0.18], family: 'lucky', word: 'Greedy' },
  drop: { key: 'dropLuck', v: [0.03, 0.06, 0.09, 0.13], family: 'lucky', word: 'Lucky' },
  // Prime, and only this game has them (accessories).
  early: { key: 'earlyBird', v: [0.03, 0.05, 0.08, 0.12], family: 'lucky', word: 'Chirpy' },
  night: { key: 'nightOwl', v: [0.03, 0.05, 0.08, 0.12], family: 'lucky', word: 'Hooting' },
  cheer: { key: 'partyCheer', v: [0.01, 0.02, 0.03, 0.045], family: 'lucky', word: 'Friendly' },
  magnet: { key: 'lootMagnet', v: [0.2, 0.4, 0.6, 0.9], family: 'lucky', word: 'Grabby' },
  // Fodder: small, and far more common. They always work for your job; they are only not much.
  fhp: { key: 'hp', v: [0.5, 1, 1.5, 2.2], per: 'level', fodder: true, family: 'tough' },
  fmp: { key: 'mp', v: [0.5, 1, 1.5, 2.2], per: 'level', fodder: true, family: 'tough' },
  fdef: { key: 'wdef', v: [0.08, 0.16, 0.24, 0.36], per: 'level', fodder: true, family: 'tough' },
  fatk: { key: 'watk', v: [0.03, 0.05, 0.08, 0.12], per: 'level', fodder: true, family: 'fight' },
  ftonic: { key: 'tonic', v: [0.04, 0.08, 0.12, 0.18], fodder: true, family: 'lucky' },
  fmpr: { key: 'mpRegen', v: [1, 2, 3, 5], fodder: true, family: 'tough' },
};
// A line's weight in the roll: each prime of a slot, and each fodder. With four primes and six fodder
// that is one line in four prime; three primes at once about one roll in sixty.
export const PRIME_WEIGHT = 6;
export const FODDER_WEIGHT = 12;
// A "Dream about..." makes its family's lines this much likelier.
export const DREAM_LEAN = 2;
export const FAMILIES = { fight: 'a fight', tough: 'being tough', lucky: 'treasure' };

// Each slot's prime lines: its own, so no one line is best everywhere.
export const SLOT_PRIMES = {
  weapon: ['atkp', 'crit', 'boss', 'pierce'],
  gloves: ['aspd', 'critd', 'combo'],
  hat: ['haste', 'heal', 'exp'],
  top: ['hpp', 'defp', 'loh', 'counter'],
  bottom: ['hpp', 'defp', 'loh', 'counter'],
  shoes: ['move', 'juggle'],
  cape: ['critd', 'boss', 'drop'],
  earring: ['gold', 'drop', 'early', 'night', 'cheer', 'magnet'],
  ring: ['gold', 'drop', 'early', 'night', 'cheer', 'magnet'],
  charm: ['gold', 'drop', 'early', 'night', 'cheer', 'magnet'],
};
const FODDER = ['fhp', 'fmp', 'fdef', 'ftonic', 'fmpr'];
// (Small flat Attack is fodder on the two slots that hit.)
const FODDER_HITS = ['weapon', 'gloves'];

// The lines a slot can roll, with their weights: [[kind, weight], ...].
export function linePool(slot, dream = null) {
  const lean = (kind) => (dream && LINE_KINDS[kind].family === dream ? DREAM_LEAN : 1);
  const fodder = FODDER_HITS.includes(slot) ? [...FODDER, 'fatk'] : FODDER;
  return [
    ...(SLOT_PRIMES[slot] ?? []).map((k) => [k, PRIME_WEIGHT * lean(k)]),
    ...fodder.map((k) => [k, FODDER_WEIGHT * lean(k)]),
  ];
}

// What a line gives on a piece of `level`: { key, v }.
export function lineValue(line, level) {
  const kind = LINE_KINDS[line.id];
  if (!kind) return null;
  const raw = kind.v[Math.max(0, Math.min(3, line.t ?? 0))];
  const v = kind.per === 'level' ? Math.max(1, Math.round(raw * Math.max(POTENTIAL_LEVEL, level))) : raw;
  return { key: kind.key, v };
}

// ---------- 3. Enhancement ----------
// +1 to +15 at Tora's forge. Each try costs gold (and an ore, a gem or a stone makes it likelier); one
// that doesn't take costs only that, never the piece and never a step. Every step lifts the piece's
// plain Attack, Guard and Life by ENHANCE_STEP of what it rolled (a small number still gains one every
// third step).
export const ENHANCE_MAX = 15;
export const ENHANCE_CHANCE = [0.95, 0.9, 0.85, 0.8, 0.7, 0.6, 0.5, 0.42, 0.36, 0.3, 0.25, 0.2, 0.16, 0.13, 0.1];
export const ENHANCE_STEP = 0.04;
export const ENHANCED_KEYS = ['watk', 'wdef', 'hp'];
export function enhanceGain(base, steps) {
  if (!base || !steps) return 0;
  return Math.max(Math.floor(steps / 3), Math.round(base * ENHANCE_STEP * steps));
}

// ---------- The bedtime kit ----------
// Three items, one job each, and the sand they are made from. Dream Sand is what any piece you don't
// want melts into (core/items.js meltSand), so no drop is ever wasted.
export const KIT = {
  bath_salts: { name: 'Bath Salts', sand: 6, color: '#8fd8e8', desc: "A good soak: one piece's plain numbers roll again. You see old beside new and keep whichever you like." },
  alarm_clock: { name: 'Alarm Clock', sand: 10, color: '#ff8a7a', desc: "Wakes a sleeping piece's potential: three lines, and you find out how awake it is. (Gear of level 30 and up.)" },
  snooze_button: { name: 'Snooze Button', sand: 15, color: '#b9a6ff', desc: 'Back to sleep: a woken piece wakes again with different lines, and now and then more awake. You see old beside new and keep whichever you like.' },
};
export const SAND = 'dream_sand';
// What a tucked-in line costs: a Snooze with one line tucked in takes this many buttons.
export const TUCK_COST = 2;
// What a "Dream about..." costs on top, in sand.
export const DREAM_COST = 5;
// Moving a woken potential onto another piece of the same slot (a hand-me-down): sand for each step
// it is awake, and the old piece goes back to sleep, Drowsy.
export const HANDOVER_SAND = [20, 45, 90, 160];
