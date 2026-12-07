import { test } from 'node:test';
import assert from 'node:assert/strict';

import { expToNext, MAX_LEVEL } from '../src/core/exp.js';
import { physicalRange, magicRange, rollHit } from '../src/core/formulas.js';
import {
  createCharacter, gainExp, advanceJob, giveStarterWeapon, jobSkills, spNeed, learnSkill, maxSkill, equipFromBag, stats, usePotion, applyDeath,
} from '../src/core/character.js';
import { addItem, countItem, removeItem, STACK_MAX, sortTab, createInventory, moveItem } from '../src/core/inventory.js';
import { makeEquip } from '../src/core/items.js';
import { ITEMS } from '../src/data/items.js';

const fresh = () => createCharacter('Tester', {});

test('EXP curve: quick first levels, then a steady climb to about 34 hours at 50', () => {
  assert.equal(expToNext(1), 60);
  assert.equal(expToNext(10), 3900);
  assert.equal(expToNext(30), 440000);
  // Every level asks more than the one before, never a sudden wall.
  for (let l = 2; l < MAX_LEVEL; l++) {
    assert.ok(expToNext(l) > expToNext(l - 1), `level ${l} asks more than ${l - 1}`);
    if (l > 10) assert.ok(expToNext(l) / expToNext(l - 1) < 1.5, `level ${l} is a step, not a wall`);
  }
  // About 31 million EXP from 1 to 50 (the 34-hour pace, timed by tools/playthrough.mjs).
  let total = 0;
  for (let l = 1; l < MAX_LEVEL; l++) total += expToNext(l);
  assert.ok(total > 30e6 && total < 32e6, `total ${total}`);
  assert.equal(expToNext(MAX_LEVEL), Infinity);
});

// (The rules remake, 2026-12-07: no stat points, no accuracy or avoid, no damage range. The rest of
// the new rules is covered in tests/rules.test.js.)
test('every move deals one steady number, a share of Attack', () => {
  const s = { attack: 200, power: 1.5 };
  const basic = physicalRange(s, 'sword');
  assert.equal(basic.min, basic.max);
  assert.equal(basic.max, 300);
  assert.equal(physicalRange(s, 'sword', 250).max, 750);
  assert.equal(magicRange(s, 150).max, 450, 'spells run on the same Attack');
  assert.ok(physicalRange({ attack: 400, power: 1.5 }, 'sword').max > basic.max);
});

test('every hit lands: no accuracy, no avoid, no level gap', () => {
  const s = { critRate: -1, critDamage: 0 };
  const near = rollHit({ min: 100, max: 100 }, s, { level: 1, def: 0, eva: 0 }, 1, () => 0.5);
  const far = rollHit({ min: 100, max: 100 }, s, { level: 90, def: 0, eva: 999 }, 1, () => 0.5);
  assert.equal(near.damage, 100);
  assert.equal(far.damage, 100, 'a monster far above you is hit as hard');
  assert.ok(!near.miss && !far.miss);
});

test('rollHit respects defense and reports crits', () => {
  const s = { critRate: 1, critDamage: 0 };
  const hit = rollHit({ min: 100, max: 100 }, s, { level: 1, def: 0 }, 1, () => 0.5);
  assert.equal(hit.crit, true);
  assert.equal(hit.damage, 150, 'a crit deals +50%');
  const armored = rollHit({ min: 100, max: 100 }, { critRate: -1, critDamage: 0 }, { level: 1, def: 100 }, 1, () => 0.5);
  assert.equal(armored.damage, 50);
  const pierced = rollHit({ min: 100, max: 100 }, { critRate: -1, pierce: 0.5 }, { level: 1, def: 100 }, 1, () => 0.5);
  assert.equal(pierced.damage, 66, 'Pierce ignores that share of its Guard');
});

test('leveling gives a Novice her skill points by level 5 (the first job), HP growth, and no stat points', () => {
  const c = fresh();
  gainExp(c, 1e9);
  assert.equal(c.level, MAX_LEVEL);
  assert.equal(c.sp, spNeed('novice'), "a Novice's points all come by level 5");
  assert.ok(c.ap === undefined && c.base === undefined, 'no stat points: gear is the build');
  assert.ok(c.baseHp > 50);
});

test('job advancement needs the level, adds HP and MP, and unlocks every skill of the job', () => {
  const c = fresh();
  assert.equal(advanceJob(c, 'warrior'), false);
  gainExp(c, 110000);
  assert.ok(c.level >= 10);
  const hpBefore = c.baseHp;
  assert.equal(advanceJob(c, 'ilwizard'), false, 'second job needs the first');
  assert.equal(advanceJob(c, 'warrior'), true);
  assert.equal(c.baseHp, hpBefore + 350);
  for (const s of jobSkills('warrior')) assert.equal(c.skills[s.id], 1, `${s.id} is unlocked at rank 1`);
  gainExp(c, 1e9);
  assert.equal(c.sp, spNeed('novice') + spNeed('warrior'), 'by 30 her level has earned every point her skills can hold');
});

test("skills: your job's are yours from the start at rank 1, on a key; points raise them", () => {
  const c = fresh();
  assert.equal(c.skills.pebble, 1, 'unlocked from the start');
  assert.deepEqual(c.hotkeys.KeyQ, { skill: 'pebble' });
  assert.equal(learnSkill(c, 'pebble'), false, 'no points yet at level 1');
  gainExp(c, 160);
  assert.ok(c.sp >= 1);
  assert.equal(learnSkill(c, 'bladerush'), false, "not a Novice's skill");
  const sp = c.sp;
  assert.equal(learnSkill(c, 'pebble'), true);
  assert.equal(c.skills.pebble, 2);
  assert.equal(c.sp, sp - 1);
});

test('max puts every point a skill can take in at once, stopping when SP runs out', async () => {
  const { SKILLS } = await import('../src/data/skills.js');
  const c = fresh();
  c.sp = 100;
  assert.equal(maxSkill(c, 'pebble'), SKILLS.pebble.maxLevel - 1, 'from rank 1 to the top');
  assert.equal(c.skills.pebble, SKILLS.pebble.maxLevel);
  assert.equal(c.sp, 100 - (SKILLS.pebble.maxLevel - 1));
  assert.equal(maxSkill(c, 'pebble'), 0, 'nothing more once mastered');
  c.sp = 1;
  const other = Object.values(SKILLS).find((s) => s.job === 'novice' && s.id !== 'pebble' && s.maxLevel > 2).id;
  assert.equal(maxSkill(c, other), 1);
  assert.equal(c.skills[other], 2);
  assert.equal(c.sp, 0);
  assert.equal(maxSkill(c, 'bladerush'), 0, 'not for another job');
});

test('equipping checks level', () => {
  const c = fresh();
  // (Earrings: the armour was retired, 2026-11-16, to make way for new gear.)
  // (An earring carries a little of any one number: which one is part of its roll.)
  addItem(c.inventory, makeEquip('earring_0'));
  addItem(c.inventory, makeEquip('ear_20'));
  assert.equal(equipFromBag(c, 1), false, 'silver hoops need level 20');
  assert.equal(equipFromBag(c, 0), true);
  assert.equal(c.equipment.earring.id, 'earring_0');
  const rolled = Object.values(c.equipment.earring.stats);
  assert.ok(rolled.length === 1 && rolled[0] > 0);
});

test('inventory stacks consumables and removes them', () => {
  const c = fresh();
  addItem(c.inventory, 'red_potion', STACK_MAX + 5);
  assert.equal(c.inventory.use.length, 2);
  assert.equal(countItem(c.inventory, 'red_potion'), STACK_MAX + 5);
  assert.equal(removeItem(c.inventory, 'red_potion', 10), 10);
  assert.equal(countItem(c.inventory, 'red_potion'), STACK_MAX - 5);
});

test('potions heal and are consumed', () => {
  const c = fresh();
  c.hp = 10;
  addItem(c.inventory, 'red_potion', 1);
  assert.equal(usePotion(c, 'red_potion'), true);
  assert.equal(c.hp, 50);
  assert.equal(usePotion(c, 'red_potion'), false);
});

test('fainting costs no EXP and never a level', () => {
  const c = fresh();
  gainExp(c, 5000);
  const lvl = c.level;
  c.exp = 1;
  assert.equal(applyDeath(c), 0);
  assert.equal(c.level, lvl);
  assert.equal(c.exp, 1);
});

test('sorting a bag tab merges split stacks and orders gear by slot and level', () => {
  const inv = createInventory();
  inv.use.push({ id: 'blue_potion', qty: 5 }, { id: 'red_potion', qty: 150 }, { id: 'red_potion', qty: 120 }, { id: 'blue_potion', qty: 3 });
  sortTab(inv, 'use');
  assert.equal(countItem(inv, 'red_potion'), 270);
  assert.equal(countItem(inv, 'blue_potion'), 8);
  assert.deepEqual(inv.use.filter((e) => e.id === 'red_potion').map((e) => e.qty), [STACK_MAX, 70]);
  assert.equal(inv.use.filter((e) => e.id === 'blue_potion').length, 1);

  const gear = Object.values(ITEMS).filter((d) => d.type === 'equip');
  const hat = gear.filter((d) => d.slot === 'hat').sort((a, b) => a.reqLevel - b.reqLevel);
  const weapon = gear.find((d) => d.slot === 'weapon');
  inv.equip.push(makeEquip(hat[0].id), makeEquip(weapon.id), makeEquip(hat.at(-1).id));
  sortTab(inv, 'equip');
  assert.deepEqual(inv.equip.map((e) => e.id), [weapon.id, hat.at(-1).id, hat[0].id]);
});

test('moving bag items swaps, merges stacks, and moves past the end', () => {
  const inv = createInventory();
  inv.use.push({ id: 'red_potion', qty: 150 }, { id: 'blue_potion', qty: 5 }, { id: 'red_potion', qty: 120 });
  assert.ok(moveItem(inv, 'use', 0, 1));
  assert.deepEqual(inv.use.map((e) => e.id), ['blue_potion', 'red_potion', 'red_potion']);
  // Same item: the dragged stack tops up the other and keeps what's left.
  moveItem(inv, 'use', 2, 1);
  assert.deepEqual(inv.use.map((e) => e.qty), [5, STACK_MAX, 70]);
  moveItem(inv, 'use', 0, 30);
  assert.deepEqual(inv.use.map((e) => e.id), ['red_potion', 'red_potion', 'blue_potion']);
  assert.equal(moveItem(inv, 'use', 5, 0), false);
  assert.equal(countItem(inv, 'red_potion'), 270);
});

test('Sell junk sells monster drops, but keeps what quests and known recipes need', async () => {
  const { junkOf, sellJunk } = await import('../src/ui/shop.js');
  const { createCharacter } = await import('../src/core/character.js');
  const { addItem: add, countItem: count } = await import('../src/core/inventory.js');
  const c = createCharacter('Seller', {});
  add(c.inventory, 'bone_shard', 7);
  add(c.inventory, 'sprout_leaf', 4);
  add(c.inventory, 'fish_minnow', 2);
  add(c.inventory, 'fishing_rod', 1);
  assert.deepEqual(junkOf(c).map((o) => o.id), ['bone_shard'], 'the leaf goes in a recipe; fish and the rod are not junk');
  const gold = c.gold;
  const got = sellJunk(c);
  assert.equal(got, ITEMS.bone_shard.price * 7);
  assert.equal(c.gold, gold + got);
  assert.equal(count(c.inventory, 'bone_shard'), 0);
  assert.equal(count(c.inventory, 'sprout_leaf'), 4);
  assert.equal(count(c.inventory, 'fish_minnow'), 2);
});

test('a first job comes with its first weapon, straight into your hands', () => {
  for (const [job, weapon] of [['warrior', 'sword_0'], ['tidemage', 'staff_0']]) {
    const c = fresh();
    gainExp(c, 2000);
    const held = c.equipment.weapon;
    assert.ok(advanceJob(c, job), `${job} at level ${c.level}`);
    assert.equal(giveStarterWeapon(c, job), weapon);
    assert.equal(c.equipment.weapon.id, weapon, `a ${job} holds a ${weapon}`);
    if (held) assert.ok(c.inventory.equip.some((e) => e === held), 'what you held is in your bag');
  }
});
