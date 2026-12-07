// The rules remake (2026-12-07): gear is the build. No stat points; every hit lands and deals the
// same; every skill of a job is unlocked at once and they can all be maxed exactly at level 30;
// gear rolls its plain numbers inside ranges, sleeps on a potential of three lines (a few prime ones,
// a lot of fodder), and is enhanced to +15; old saves convert.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEMS } from '../src/data/items.js';
import { JOBS, FIRST_JOB_LEVEL } from '../src/data/jobs.js';
import { SKILLS } from '../src/data/skills.js';
import { MOBS } from '../src/data/mobs.js';
import { createCharacter, gainExp, advanceJob, learnSkill, ownSkills, jobSkills, spNeed, settleSkills, applyDeath, SKILLS_MAXED_AT } from '../src/core/character.js';
import { expToNext } from '../src/core/exp.js';
import { computeStats, ATTACK_SPEED_CAP, SKILL_HASTE_CAP } from '../src/core/stats.js';
import { rollHit, physicalRange, magicRange, momentBonus, damageTaken, critMultiplier, moveDamage, levelShare } from '../src/core/formulas.js';
import { makeEquip, hasPotential, linesOf, gearBonus, itemName, useBath, useAlarm, useSnooze, tuckIn, takeNew, keepOld, wake, sureIn, snoozeCost, melt, meltSand, makeKit, handOver, enhance, enhanceCost, enhanceNext, tidyGear, ENHANCE_MAX } from '../src/core/items.js';
import { plainRanges, linePool, LINE_KINDS, SLOT_PRIMES, TIERS, LINES, KIT, SAND, TUCK_COST, DREAM_COST, POTENTIAL_LEVEL, STATS, ENHANCE_CHANCE, enhanceGain } from '../src/data/gearstats.js';
import { addItem, countItem } from '../src/core/inventory.js';
import { repairSave } from '../src/core/save.js';
import { rollLoot } from '../src/world/drops.js';
import { cooldownOf } from '../src/world/combat.js';
import { DISHES } from '../src/data/cooking.js';

// A steady dice.
const dice = (seed = 1) => {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};
const FIRST_JOBS = Object.values(JOBS).filter((j) => j.tier === 1 && !j.retired).map((j) => j.id);
const EQUIPS = Object.values(ITEMS).filter((d) => d.type === 'equip');
const hero = (job, level) => {
  const c = createCharacter('Tester', {});
  const up = () => gainExp(c, expToNext(c.level) - c.exp);
  while (c.level < Math.min(level, FIRST_JOB_LEVEL)) up();
  if (job && c.level >= FIRST_JOB_LEVEL) advanceJob(c, job);
  while (c.level < level) up();
  return c;
};
const maxAll = (c) => {
  let moved = true;
  while (moved) {
    moved = false;
    for (const s of ownSkills(c)) if (learnSkill(c, s.id)) moved = true;
  }
};

// ---------- Skills ----------

test('the four first jobs are the ones the rules are built for', () => {
  assert.deepEqual([...FIRST_JOBS].sort(), ['moonmoth', 'sunfeather', 'tidemage', 'warrior']);
});

test('every skill of a job is unlocked the moment you take it', () => {
  for (const job of FIRST_JOBS) {
    const c = hero(job, FIRST_JOB_LEVEL);
    for (const s of jobSkills(job)) assert.ok(c.skills[s.id] >= 1, `${job}: ${s.id} is unlocked`);
    for (const s of jobSkills(job).filter((k) => k.type !== 'passive')) assert.ok(Object.values(c.hotkeys).some((b) => b?.skill === s.id), `${job}: ${s.id} is on a key`);
  }
});

test('every skill can be maxed at level 30, and not a level sooner', () => {
  assert.equal(SKILLS_MAXED_AT, 30);
  for (const job of FIRST_JOBS) {
    const c = hero(job, 30);
    maxAll(c);
    for (const s of ownSkills(c)) assert.equal(c.skills[s.id], s.maxLevel, `${job}: ${s.id} is maxed at 30`);
    assert.equal(c.sp, 0, `${job}: no point is left over at 30`);
    const b = hero(job, 29);
    maxAll(b);
    assert.ok(ownSkills(b).some((s) => b.skills[s.id] < s.maxLevel), `${job}: something is still short at 29`);
    assert.equal(b.sp, 0);
  }
});

test('skill points come steadily with every level, never in a lump', () => {
  for (const job of FIRST_JOBS) {
    const c = hero(job, FIRST_JOB_LEVEL);
    let last = c.sp;
    const need = spNeed(job);
    const most = Math.ceil(need / (30 - FIRST_JOB_LEVEL)) + 1;
    for (let lv = FIRST_JOB_LEVEL + 1; lv <= 30; lv++) {
      gainExp(c, expToNext(c.level) - c.exp);
      assert.ok(c.sp >= last && c.sp - last <= most, `${job}: level ${lv} hands out ${c.sp - last}`);
      last = c.sp;
    }
  }
});

test('ranks that hold more than the level has earned go back to rank 1 (an old save)', () => {
  const c = hero('warrior', 12);
  for (const s of ownSkills(c)) c.skills[s.id] = s.maxLevel;
  settleSkills(c);
  for (const s of jobSkills('warrior')) assert.equal(c.skills[s.id], 1);
  assert.ok(c.sp > 0);
});

// ---------- Fights ----------

test('every hit lands and deals the same; only a crit differs', () => {
  const c = hero('warrior', 20);
  c.equipment.weapon = makeEquip('sword_20', { quality: 0.5 });
  const s = computeStats(c);
  const r = physicalRange(s, s.weaponType, 100);
  assert.equal(r.min, r.max);
  assert.equal(magicRange(s, 100).max, r.max);
  const mob = MOBS.wisp;
  const seen = new Set();
  const rng = dice(7);
  for (let i = 0; i < 400; i++) {
    const h = rollHit(r, s, mob, c.level, rng);
    assert.ok(h.damage >= 1 && !h.miss);
    seen.add(`${h.crit}:${h.damage}`);
  }
  assert.equal(seen.size, 2, 'one number for a hit, one for a crit');
});

test('a level counts for Attack, gear for the rest', () => {
  const a = hero('warrior', 20);
  const b = hero('warrior', 21);
  a.equipment.weapon = makeEquip('sword_20', { quality: 0.5 });
  b.equipment.weapon = { ...a.equipment.weapon };
  assert.ok(computeStats(b).attack > computeStats(a).attack);
  assert.ok(Math.abs(computeStats(a).attack - a.equipment.weapon.stats.watk * levelShare(20)) <= 1);
  assert.equal(moveDamage({ attack: 100, power: 2 }, 150), 300);
});

test('the moment lines: boss, juggle, counter, and a combo ten hits deep', () => {
  const s = { bossDamage: 0.2, juggle: 0.1, counter: 0.3, combo: 0.01 };
  assert.equal(momentBonus(s, {}), 1);
  assert.ok(Math.abs(momentBonus(s, { boss: true, air: true, counter: true }) - 1.6) < 1e-9);
  assert.ok(Math.abs(momentBonus(s, { hits: 4 }) - 1.03) < 1e-9);
  assert.ok(Math.abs(momentBonus(s, { hits: 40 }) - 1.1) < 1e-9);
  assert.equal(critMultiplier({ critDamage: 0.25 }), 1.75);
});

test('a monster\'s hit is the same every time, and Guard takes its edge off', () => {
  assert.equal(damageTaken(100, 0), 100);
  assert.equal(damageTaken(100, 100), 50);
  assert.ok(damageTaken(100, 300) < damageTaken(100, 100));
  assert.equal(damageTaken(0, 0), 1);
});

test('fainting costs no EXP', () => {
  const c = hero('warrior', 20);
  c.exp = 500;
  applyDeath(c);
  assert.equal(c.exp, 500);
});

test('a fresh hero of every job has whole numbers to fight with', () => {
  for (const job of [null, ...FIRST_JOBS]) {
    for (const lv of [1, 10, 30, 50]) {
      const s = computeStats(hero(job, lv));
      for (const [k, v] of Object.entries(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${job} Lv ${lv}: ${k}`);
      assert.ok(s.attack >= 1 && s.maxHp > 0 && s.maxMp > 0);
    }
  }
});

test('Attack speed and Skill haste stop at their caps; haste shortens a cooldown', () => {
  const c = hero('warrior', 30);
  c.buffs.test = { until: Infinity, values: { attackSpeed: 0.9, skillHaste: 0.9 } };
  const s = computeStats(c, 0);
  assert.equal(s.attackSpeed, ATTACK_SPEED_CAP);
  assert.equal(s.skillHaste, SKILL_HASTE_CAP);
  const timed = ownSkills(c).find((k) => cooldownOf(c, k.id) > 0);
  assert.ok(timed, 'a Warrior has a skill with a cooldown');
  assert.ok(Math.abs(cooldownOf(c, timed.id, s) - cooldownOf(c, timed.id) * (1 - SKILL_HASTE_CAP)) < 1e-9);
});

// ---------- Gear: plain numbers ----------

test('no piece of gear and no dish carries a number the rules no longer have', () => {
  for (const d of EQUIPS) for (const k of Object.keys(d.stats ?? {})) assert.ok(STATS[k], `${d.id}: ${k}`);
  const known = new Set([...Object.keys(STATS), 'jump', 'regenPct']);
  for (const d of DISHES) for (const k of Object.keys(d.values)) assert.ok(known.has(k), `${d.id}: ${k}`);
});

test('every piece rolls each of its numbers inside its range', () => {
  const rng = dice(3);
  for (const def of EQUIPS) {
    const { any, ...ranges } = plainRanges(def);
    for (let i = 0; i < 12; i++) {
      const it = makeEquip(def.id, { rng });
      const keys = Object.keys(it.stats);
      if (any) assert.equal(keys.length, 1, `${def.id}: an accessory carries one number`);
      else assert.deepEqual(keys.sort(), Object.keys(ranges).sort(), def.id);
      for (const k of keys) {
        const [lo, hi] = ranges[k];
        assert.ok(it.stats[k] >= Math.floor(lo) - 1e-9 && it.stats[k] <= Math.ceil(hi * 1000) / 1000 + 1e-9, `${def.id}: ${k} ${it.stats[k]} in ${lo}~${hi}`);
        assert.ok(it.roll[k] >= 0 && it.roll[k] <= 1);
      }
    }
    const low = makeEquip(def.id, { rng, quality: 0 });
    const top = makeEquip(def.id, { rng, quality: 1 });
    if (!any) for (const k of Object.keys(ranges)) assert.ok(top.stats[k] >= low.stats[k], `${def.id}: ${k} is no worse at the top`);
  }
});

test('each slot carries its own numbers', () => {
  const keys = (id) => Object.keys(makeEquip(id, { quality: 0.5 }).stats).sort();
  assert.deepEqual(keys('sword_30'), ['critRate', 'watk']);
  assert.deepEqual(keys('staff_30'), ['critRate', 'watk']);
  const slot = (s) => EQUIPS.find((d) => d.slot === s && (d.reqLevel ?? 0) >= 30 && !d.unique);
  assert.deepEqual(Object.keys(plainRanges(slot('gloves'))).sort(), ['attackSpeed', 'watk']);
  assert.deepEqual(Object.keys(plainRanges(slot('hat'))).sort(), ['hp', 'skillHaste']);
  assert.deepEqual(Object.keys(plainRanges(slot('top'))).sort(), ['hp', 'wdef']);
  assert.deepEqual(Object.keys(plainRanges(slot('shoes'))).sort(), ['speed', 'wdef']);
  assert.equal(plainRanges(slot('earring')).any, true);
});

test('a boss\'s gear rolls in the top half', () => {
  const rng = dice(11);
  for (let i = 0; i < 60; i++) {
    const it = makeEquip('sword_30', { rng, high: true });
    for (const r of Object.values(it.roll)) assert.ok(r >= 0.5);
  }
});

// ---------- Gear: potential ----------

test('gear of level 30 and up sleeps on a potential; lower gear has none', () => {
  for (const def of EQUIPS) {
    const it = makeEquip(def.id);
    assert.equal(Boolean(it.pot), hasPotential(def), def.id);
    if (it.pot) {
      assert.equal(it.pot.asleep, true);
      assert.ok((def.reqLevel ?? 0) >= POTENTIAL_LEVEL);
      assert.deepEqual(gearBonus(it), Object.fromEntries(Object.entries(it.stats)), `${def.id}: a sleeping piece gives only its plain numbers`);
    }
  }
});

test('an Alarm Clock wakes three lines of the slot\'s own pool, and the piece takes its name', () => {
  const c = hero('warrior', 30);
  const it = makeEquip('sword_30', { rarity: 2 });
  assert.equal(useAlarm(c, it).ok, false, 'no clock, no waking');
  addItem(c.inventory, 'alarm_clock', 1);
  const r = useAlarm(c, it, dice(5));
  assert.equal(r.ok, true);
  assert.equal(r.tier, 2);
  assert.equal(it.pot.asleep, undefined);
  assert.equal(it.pot.lines.length, LINES);
  assert.equal(it.rarity, 2);
  assert.equal(countItem(c.inventory, 'alarm_clock'), 0);
  const pool = new Set(linePool('weapon').map(([id]) => id));
  for (const l of it.pot.lines) assert.ok(pool.has(l.id) && l.t <= 2 && l.t >= 1);
  assert.equal(it.pot.lines[0].t, 2, 'the first line is as awake as the piece');
  assert.equal(linesOf(it).length, LINES);
  const words = linesOf(it).filter((l) => l.word).map((l) => l.word);
  if (words.length) assert.ok(itemName(it).startsWith(words[0]));
  assert.equal(useAlarm(c, it).why, 'awake');
});

test('fodder lines turn up far more often than prime ones, in every slot', () => {
  for (const slot of Object.keys(SLOT_PRIMES)) {
    const pool = linePool(slot);
    const prime = pool.filter(([id]) => !LINE_KINDS[id].fodder).reduce((n, [, w]) => n + w, 0);
    const fodder = pool.filter(([id]) => LINE_KINDS[id].fodder).reduce((n, [, w]) => n + w, 0);
    assert.ok(fodder > prime * 1.5, `${slot}: fodder ${fodder} against prime ${prime}`);
    assert.ok(prime > 0);
    for (const id of SLOT_PRIMES[slot]) assert.ok(LINE_KINDS[id] && !LINE_KINDS[id].fodder, `${slot}: ${id}`);
  }
  // Three prime lines at once is a long chase.
  const rng = dice(9);
  const it = makeEquip('sword_30');
  let all = 0;
  for (let i = 0; i < 4000; i++) {
    wake(it, rng);
    if (linesOf(it).every((l) => l.prime)) all++;
  }
  assert.ok(all / 4000 < 0.08, `three prime lines came up ${all} times in 4000`);
  assert.ok(all > 0, 'but they do come up');
});

test('how awake a drop is: mostly Drowsy, Wide Awake a rare thing', () => {
  assert.deepEqual(TIERS.map((t) => t.name), ['Drowsy', 'Dreamy', 'Lucid', 'Wide Awake']);
  for (let i = 1; i < TIERS.length; i++) assert.ok(TIERS[i].chance < TIERS[i - 1].chance * 0.3);
  assert.ok(TIERS[3].chance <= 0.005);
});

test('a Snooze shows old beside new, and you keep whichever you like', () => {
  const c = hero('warrior', 30);
  const it = wake(makeEquip('sword_30'), dice(2));
  const before = JSON.stringify(it.pot.lines);
  assert.equal(useSnooze(c, it).why, 'item');
  addItem(c.inventory, 'snooze_button', 3);
  assert.equal(useSnooze(c, it, dice(4)).ok, true);
  assert.equal(it.wait.kind, 'snooze');
  assert.equal(JSON.stringify(it.pot.lines), before, 'nothing changes until you choose');
  assert.equal(useSnooze(c, it).why, 'wait');
  const fresh = JSON.stringify(it.wait.lines);
  keepOld(it);
  assert.equal(JSON.stringify(it.pot.lines), before);
  assert.equal(it.wait, undefined);
  useSnooze(c, it, dice(6));
  const next = JSON.stringify(it.wait.lines);
  takeNew(it);
  assert.equal(JSON.stringify(it.pot.lines), next);
  assert.notEqual(fresh, undefined);
  assert.equal(countItem(c.inventory, 'snooze_button'), 1);
});

test('a tucked-in line stays through a Snooze, which then costs two buttons; a dream costs sand', () => {
  const c = hero('warrior', 30);
  const it = wake(makeEquip('sword_30'), dice(2));
  assert.equal(tuckIn(it, 1), true);
  assert.deepEqual(snoozeCost(it), { buttons: TUCK_COST, sand: 0 });
  assert.deepEqual(snoozeCost(it, 'fight'), { buttons: TUCK_COST, sand: DREAM_COST });
  addItem(c.inventory, 'snooze_button', 1);
  assert.equal(useSnooze(c, it).why, 'item', 'one button is not enough with a line tucked in');
  addItem(c.inventory, 'snooze_button', 1);
  assert.equal(useSnooze(c, it, dice(3), { dream: 'fight' }).why, 'sand');
  addItem(c.inventory, SAND, DREAM_COST);
  const kept = JSON.stringify(it.pot.lines[1]);
  assert.equal(useSnooze(c, it, dice(3), { dream: 'fight' }).ok, true);
  assert.equal(JSON.stringify(it.wait.lines[1]), kept);
  assert.equal(countItem(c.inventory, 'snooze_button'), 0);
  assert.equal(countItem(c.inventory, SAND), 0);
  takeNew(it);
  assert.equal(tuckIn(it, null), true);
  assert.deepEqual(snoozeCost(it), { buttons: 1, sand: 0 });
});

test('the luck meter: enough Snoozes without a lift and the next one is sure', () => {
  const c = hero('warrior', 30);
  const it = wake(makeEquip('sword_30'), dice(2));
  addItem(c.inventory, 'snooze_button', TIERS[0].sure + 5);
  assert.equal(sureIn(it), TIERS[0].sure);
  const never = () => 0.999;
  for (let i = 0; i < TIERS[0].sure - 1; i++) {
    assert.equal(useSnooze(c, it, never).lifted, false);
    keepOld(it);
  }
  assert.equal(sureIn(it), 1);
  assert.equal(useSnooze(c, it, never).lifted, true);
  assert.equal(it.pot.tier, 1, 'the lift sticks at once, whichever lines you keep');
  assert.equal(it.rarity, 1);
  keepOld(it);
  assert.equal(sureIn(it), TIERS[1].sure);
  assert.ok(TIERS[0].sure >= 50 && TIERS[2].sure >= 400, 'the meter is long: the game is a grind');
});

test('Bath Salts roll the plain numbers again, and you keep whichever you like', () => {
  const c = hero('warrior', 30);
  const it = makeEquip('sword_30', { quality: 0.5 });
  const before = JSON.stringify(it.stats);
  assert.equal(useBath(c, it).why, 'item');
  addItem(c.inventory, 'bath_salts', 2);
  assert.equal(useBath(c, it, () => 0.99).ok, true);
  assert.equal(JSON.stringify(it.stats), before);
  keepOld(it);
  assert.equal(JSON.stringify(it.stats), before);
  useBath(c, it, () => 0.99);
  takeNew(it);
  const [, hi] = plainRanges(ITEMS.sword_30).watk;
  assert.ok(it.stats.watk > JSON.parse(before).watk && it.stats.watk <= Math.ceil(hi));
  assert.equal(countItem(c.inventory, 'bath_salts'), 0);
});

test('gear melts into Dream Sand, and the kit is made of it', () => {
  const c = hero('warrior', 30);
  const low = makeEquip('sword_10');
  const high = wake(makeEquip('sword_30', { rarity: 2 }), dice(1));
  assert.ok(meltSand(high) > meltSand(low) && meltSand(low) >= 1);
  c.inventory.equip.push(low, high);
  const got = melt(c, c.inventory.equip.indexOf(high));
  assert.equal(got, meltSand(high));
  assert.equal(countItem(c.inventory, SAND), got);
  assert.ok(!c.inventory.equip.includes(high));
  assert.equal(makeKit(c, 'snooze_button'), got >= KIT.snooze_button.sand);
  addItem(c.inventory, SAND, 100);
  const sand = countItem(c.inventory, SAND);
  assert.equal(makeKit(c, 'alarm_clock'), true);
  assert.equal(countItem(c.inventory, SAND), sand - KIT.alarm_clock.sand);
  assert.equal(countItem(c.inventory, 'alarm_clock'), 1);
  // (A reroll is dearer than a wake, and a wake dearer than a bath.)
  assert.ok(KIT.snooze_button.sand > KIT.alarm_clock.sand && KIT.alarm_clock.sand > KIT.bath_salts.sand);
});

test('a hand-me-down moves a woken potential to another piece of the same slot, for sand', () => {
  const c = hero('warrior', 40);
  const from = wake(makeEquip('sword_30', { rarity: 1 }), dice(1));
  const to = makeEquip('sword_40');
  const hat = makeEquip(EQUIPS.find((d) => d.slot === 'hat' && d.reqLevel >= 30).id);
  assert.equal(handOver(c, from, hat).why, 'slot');
  assert.equal(handOver(c, from, to).why, 'sand');
  addItem(c.inventory, SAND, 500);
  const lines = JSON.stringify(from.pot.lines);
  assert.equal(handOver(c, from, to).ok, true);
  assert.equal(JSON.stringify(to.pot.lines), lines);
  assert.equal(to.pot.tier, 1);
  assert.equal(from.pot.asleep, true);
  assert.equal(from.pot.tier, 0);
  assert.ok(countItem(c.inventory, SAND) < 500);
});

// ---------- Gear: enhancement ----------

test('enhancement goes to +15, lifts the plain Attack, Guard and Life, and a miss costs only the gold', () => {
  assert.equal(ENHANCE_MAX, 15);
  assert.equal(ENHANCE_CHANCE.length, 15);
  for (let i = 1; i < 15; i++) assert.ok(ENHANCE_CHANCE[i] <= ENHANCE_CHANCE[i - 1]);
  const c = hero('warrior', 30);
  c.gold = 1e9;
  const it = makeEquip('sword_30', { quality: 0.5 });
  const plain = it.stats.watk;
  assert.ok(Object.keys(enhanceNext(it)).includes('watk'));
  // A miss: the gold is gone, the piece and its steps are not.
  const gold = c.gold;
  assert.equal(enhance(c, it, () => 0.9999).ok, false);
  assert.equal(c.gold, gold - enhanceCost(it));
  assert.equal(it.enh ?? 0, 0);
  for (let i = 0; i < ENHANCE_MAX; i++) assert.equal(enhance(c, it, () => 0).ok, true);
  assert.equal(it.enh, 15);
  assert.equal(enhance(c, it, () => 0).why, 'max');
  assert.equal(it.stats.watk, plain, 'the rolled number itself stays');
  assert.equal(gearBonus(it).watk, plain + enhanceGain(plain, 15));
  assert.ok(enhanceGain(plain, 15) >= Math.round(plain * 0.5));
  assert.equal(gearBonus(it).critRate, it.stats.critRate, 'crit is not enhanced');
  // A late miss never takes a step back.
  const two = makeEquip('sword_30');
  two.enh = 9;
  enhance(c, two, () => 0.9999);
  assert.equal(two.enh, 9);
});

// ---------- Drops ----------

test('monsters of level 25 and up drop the bedtime kit now and then; bosses always do', () => {
  const rng = dice(21);
  const counts = {};
  const field = Object.values(MOBS).find((m) => !m.boss && m.level >= 30 && m.level <= 34);
  for (let i = 0; i < 20000; i++) for (const d of rollLoot(field, rng)) if (d.id && (KIT[d.id] || d.id === SAND)) counts[d.id] = (counts[d.id] ?? 0) + (d.qty ?? 1);
  assert.ok(counts[SAND] > 150, `sand: ${counts[SAND]}`);
  assert.ok(counts.bath_salts > 20 && counts.alarm_clock > 10 && counts.snooze_button > 5, JSON.stringify(counts));
  assert.ok(counts.snooze_button < counts.alarm_clock && counts.alarm_clock < counts.bath_salts, 'the rarer the dearer');
  assert.ok(counts.snooze_button < 80, 'a Snooze Button is a real find');
  const low = Object.values(MOBS).find((m) => !m.boss && m.level < 20);
  for (let i = 0; i < 3000; i++) for (const d of rollLoot(low, rng)) assert.ok(!KIT[d.id] && d.id !== SAND);
  const boss = Object.values(MOBS).find((m) => m.boss && m.level >= 30);
  for (let i = 0; i < 20; i++) {
    const loot = rollLoot(boss, rng);
    assert.ok(loot.some((d) => KIT[d.id]), 'a boss always leaves one of the kit');
    assert.ok(loot.some((d) => d.id === SAND));
  }
});

// ---------- Old saves ----------

test('gear from before the remake converts: fresh numbers by its old rarity, polish kept as enhancement', () => {
  const old = (rarity, extra = {}) => ({ uid: 4000 + rarity, id: 'sword_30', stats: { watk: 61, str: 3, acc: 4 }, rarity, ...extra });
  const plain = tidyGear(old(0));
  const legend = tidyGear(old(3, { polish: 7 }));
  for (const it of [plain, legend]) {
    assert.deepEqual(Object.keys(it.stats).sort(), ['critRate', 'watk']);
    assert.ok(it.roll && it.polish === undefined);
  }
  assert.ok(legend.stats.watk > plain.stats.watk);
  assert.equal(legend.enh, 7);
  assert.equal(plain.pot.asleep, true);
  assert.equal(legend.pot.tier, 3);
  assert.equal(legend.pot.lines.length, LINES, 'a rare old piece wakes as a gift');
  assert.equal(legend.rarity, 3);
  // The same piece converts the same way every time, and a converted piece is left alone.
  assert.deepEqual(tidyGear(old(3, { polish: 7 })), legend);
  const again = JSON.stringify(legend);
  assert.equal(JSON.stringify(tidyGear(legend)), again);
  // Lower gear has no potential to wake, whatever it was.
  const small = tidyGear({ uid: 9, id: 'sword_10', stats: { watk: 20 }, rarity: 2, polish: 99 });
  assert.equal(small.pot, undefined);
  assert.equal(small.rarity, 0);
  assert.equal(small.enh, ENHANCE_MAX);
});

test('a hero from before the remake loads without stat points and with her skills unlocked', () => {
  const c = hero('warrior', 25);
  c.base = { str: 80, dex: 20, int: 4, luk: 4 };
  c.ap = 6;
  c.equipment.weapon = { uid: 77, id: 'sword_20', stats: { watk: 44 }, rarity: 1, polish: 3 };
  c.inventory.equip.push({ uid: 78, id: 'sword_10', stats: { watk: 21, str: 2 }, rarity: 0 });
  repairSave(c);
  assert.equal(c.base, undefined);
  assert.equal(c.ap, undefined);
  assert.equal(c.rulesNews, true);
  assert.equal(c.equipment.weapon.enh, 3);
  assert.ok(c.equipment.weapon.roll && c.inventory.equip[0].roll);
  const s = computeStats(c);
  for (const [k, v] of Object.entries(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), k);
  for (const k of jobSkills('warrior')) assert.ok(c.skills[k.id] >= 1);
});

test('damaged gear in a save never breaks a hero\'s numbers', () => {
  const junk = [{ stats: 'x' }, { stats: { watk: 'many' }, roll: {} }, { roll: 5 }, { pot: 7 }, { pot: { tier: 9, lines: 'no' } }, { enh: -4 }, { wait: { kind: 'bath' } }, { pot: { tier: 1, lines: [{ id: 'nope', t: 0 }, {}, null] } }];
  junk.forEach((j, i) => {
    const c = hero('warrior', 30);
    c.equipment.weapon = { ...makeEquip('sword_30'), ...j, uid: 500 + i };
    repairSave(c);
    const s = computeStats(c);
    for (const [k, v] of Object.entries(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${JSON.stringify(j)}: ${k}`);
    assert.ok(c.equipment.weapon.stats.watk > 0);
  });
});
