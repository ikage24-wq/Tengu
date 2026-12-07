// The tutorial island (world/tutorial.js): a new character can walk, jump, climb, fight and loot
// their way through every lesson and off the island on the boat. The window lessons (talking,
// the bag, stats, skills, hotkeys) are done the way their windows do them.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, updateWorld, loadMap, useItem } from '../src/world/world.js';
import { createCharacter, learnSkill, equipFromBag } from '../src/core/character.js';
import { acceptQuest, completeQuest, noteVisit } from '../src/core/quests.js';
import { addItem, countItem } from '../src/core/inventory.js';
import { LESSONS, currentLesson, ISLAND_LESSONS, skipLesson } from '../src/world/tutorial.js';
import { MAPS } from '../src/data/maps.js';

const DT = 1 / 60;
const keys = (...k) => ({ held: new Set(k), pressed: new Set(k), locked: false });
const idle = keys();
const run = (w, input, secs) => {
  for (let i = 0; i < secs * 60; i++) updateWorld(w, DT, typeof input === 'function' ? input(i) : input);
};
const step = (w) => w.char.tutorial.step;

test('a new character can play the tutorial island from the beach to Sprout Village', () => {
  const c = createCharacter('Tutee', {});
  Object.assign(c, { mapId: 'dawnbeach', portal: 'start', tutorial: { step: 0 } });
  const w = createWorld(c);
  assert.equal(w.map.id, 'dawnbeach');
  assert.equal(currentLesson(c).step, 0);
  // Walk, then hop up onto the dune by the boat (part of the ground since the cove remake, 2026-12-01).
  run(w, keys('ArrowRight'), 1);
  run(w, idle, 0.2);
  assert.ok(step(w) >= 1, 'walking done');
  w.body.x = 545;
  run(w, (i) => (i < 20 ? keys('ArrowRight', 'Space') : keys('ArrowRight')), 0.35);
  run(w, idle, 1);
  assert.ok(step(w) >= 2, `onto the dune (at ${Math.round(w.body.x)}, ${Math.round(w.body.y)})`);
  // Climb the rope.
  w.body.x = MAPS.dawnbeach.ropes[0].x;
  w.body.y = MAPS.dawnbeach.ropes[0].bottom;
  run(w, keys('ArrowUp'), 0.5);
  assert.ok(step(w) >= 3, 'climbing done');
  w.body.rope = null;
  // Kuro's first quest: a practice sword, then a word on gear (it was the stat points' lesson
  // until the rules remake of 2026-12-07: it passes by itself after a few seconds).
  acceptQuest(c, 'tut_hello');
  assert.ok(completeQuest(c, 'tut_hello'));
  run(w, idle, 0.1);
  assert.ok(step(w) >= 4, 'talked to Kuro');
  const bag = c.inventory.equip;
  equipFromBag(c, bag.findIndex((e) => e?.id === 'sword_0'));
  run(w, idle, 0.1);
  assert.equal(step(w), 5, 'equipped: the lesson on gear shows');
  run(w, idle, 7.5);
  assert.ok(step(w) >= 6, 'and passes');
  // Kuro's second: climb the cliff to the lookout: the rope, then shelf to shelf, then the top.
  acceptQuest(c, 'tut_lookout');
  run(w, idle, 0.1);
  assert.equal(step(w), 7, 'took the lookout quest');
  const rope = MAPS.dawnbeach.ropes[0];
  w.body.x = rope.x;
  w.body.y = rope.bottom;
  run(w, keys('ArrowUp'), 2.5);
  run(w, idle, 0.3);
  const hop = () => {
    run(w, (i) => (i < 14 ? keys('ArrowRight', 'Space') : keys('ArrowRight')), 0.4);
    run(w, idle, 0.5);
  };
  hop();
  hop();
  hop();
  // (The game marks a visit from its screen loop, ui/manager.js.)
  noteVisit(c, w.map.id, w.body);
  run(w, idle, 0.1);
  assert.equal(step(w), 8, `up at the lookout (at ${Math.round(w.body.x)}, ${Math.round(w.body.y)})`);
  // On to the practice field, and tell Kuro.
  loadMap(w, 'trainfield', 'west');
  run(w, idle, 0.1);
  assert.equal(step(w), 9);
  assert.ok(completeQuest(c, 'tut_lookout'));
  run(w, idle, 0.1);
  assert.equal(step(w), 10, 'told Kuro');
  acceptQuest(c, 'tut_practice');
  run(w, idle, 0.1);
  assert.equal(step(w), 11, 'took the practice quest');
  // Fight the Blossom Kits and pick up their fluff.
  for (let n = 0; n < 40 && step(w) < 13; n++) {
    const m = w.mobs.find((o) => o.hp > 0);
    if (m) w.body.x = m.x - 20 * (w.body.facing || 1);
    run(w, keys('KeyZ', 'KeyX'), 0.5);
    for (const d of w.drops) w.body.x = d.x;
    run(w, keys('KeyX'), 0.3);
  }
  // (Fluff drops by chance; top it up if the dice were stingy.)
  if (step(w) < 13) {
    addItem(c.inventory, 'fluff', 3);
    run(w, idle, 0.1);
  }
  assert.ok(step(w) >= 13, `fought and looted (lesson ${step(w)})`);
  const before = { step: step(w), n: countItem(c.inventory, 'red_potion'), ready: w.itemReadyAt, now: w.now, scratch: JSON.stringify(c.tutorial.scratch) };
  const drank = useItem(w, 'red_potion');
  run(w, idle, 0.1);
  assert.ok(step(w) >= 14, `drank a potion (${JSON.stringify({ ...before, drank, after: countItem(c.inventory, 'red_potion'), stepAfter: step(w) })})`);
  completeQuest(c, 'tut_practice');
  run(w, idle, 0.1);
  assert.ok(c.level >= 2 && c.sp > 0, `levelled up with a skill point (Lv ${c.level}, ${c.sp} SP)`);
  learnSkill(c, 'quickstep');
  c.hotkeys.KeyQ = { skill: 'quickstep' };
  run(w, idle, 0.1);
  assert.equal(step(w), 17, 'learned and bound a skill');
  loadMap(w, 'dock', 'west');
  acceptQuest(c, 'tut_farewell');
  completeQuest(c, 'tut_farewell');
  run(w, idle, 0.1);
  assert.equal(step(w), 18, 'said goodbye');
  // The boat.
  const boat = MAPS.dock.portals.find((p) => p.to === 'sprout');
  w.body.x = boat.x;
  run(w, keys('ArrowUp'), 0.3);
  assert.equal(w.map.id, 'sprout', 'sailed to Sprout Village');
  assert.equal(step(w), LESSONS.length, 'tutorial over');
  assert.equal(currentLesson(c), null);
});

test('any lesson can be skipped', () => {
  const c = createCharacter('Skippy', {});
  Object.assign(c, { mapId: 'dawnbeach', portal: 'start', tutorial: { step: 0 } });
  const w = createWorld(c);
  run(w, idle, 0.1);
  assert.equal(step(w), 0);
  skipLesson(w);
  assert.equal(step(w), 1);
  assert.equal(currentLesson(c).step, 1);
});

test('every lesson has a hint for the phone controls too', () => {
  for (const l of LESSONS) assert.ok(l.phone, l.hint);
});

test('a character who skips the island has no island lessons', () => {
  const c = createCharacter('Skipper', {});
  const w = createWorld(c);
  assert.equal(w.map.id, 'sprout');
  run(w, idle, 0.2);
  assert.equal(currentLesson(c), null);
  // (New characters who skip it start past every lesson.)
  c.tutorial = { step: ISLAND_LESSONS };
  run(w, idle, 0.1);
  assert.equal(currentLesson(c), null);
});

test('leaving the island partway through ends the lessons without a hitch', () => {
  const c = createCharacter('Leaver', {});
  Object.assign(c, { mapId: 'dawnbeach', portal: 'start', tutorial: { step: 2 } });
  const w = createWorld(c);
  run(w, idle, 0.1);
  loadMap(w, 'meadow1', 'west');
  run(w, idle, 0.2);
  assert.equal(currentLesson(c), null);
});
