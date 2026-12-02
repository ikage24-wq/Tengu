// The Tengu Maker (docs/studio/maker-plan.md): what the makers save is what the game plays, with no code.
//   phase 0: painted maps read every position from their data; gadgets remember (tests/gadgets.test.js)
//   phase 2: people's days made in the People maker are laid over the town's own; their pages pick their words
//   phase 3: quests held back by a story flag, and setting flags when taken and done
//   phase 4: the world map grid reads each map's own place and region (the World maker writes them)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter } from '../src/core/character.js';
import { QUESTS } from '../src/data/quests.js';
import { questState, acceptQuest, completeQuest } from '../src/core/quests.js';
import { holds } from '../src/world/gadgets.js';

test('a quest waits for a story flag, and sets flags when taken and when done', () => {
  const id = 'zz_maker_flagquest';
  QUESTS[id] = { id, name: 'Flag Quest', giver: 'mira', minLevel: 1, text: '…', objectives: [], rewards: { exp: 1, gold: 1, items: [] }, needs: { flag: 'metTheFox' }, flags: { accept: ['onTheTrail'], done: ['foxHelped', '!onTheTrail'] } };
  try {
    const c = createCharacter('Tester', {});
    assert.equal(questState(c, id), 'locked', 'held back until the flag is on');
    c.flags = { metTheFox: true };
    assert.equal(questState(c, id), 'available');
    acceptQuest(c, id);
    assert.equal(c.flags.onTheTrail, true, 'taking it sets its flag');
    assert.ok(completeQuest(c, id));
    assert.equal(c.flags.foxHelped, true, 'finishing it sets its flag');
    assert.equal(c.flags.onTheTrail, false, '!name clears one');
  } finally {
    delete QUESTS[id];
  }
});

test("conditions read flags and quests the way pages and rules use them", () => {
  const w = { char: createCharacter('Tester', {}), map: { id: 'x' } };
  w.char.flags = { a: true };
  assert.ok(holds(w, { flag: 'a' }));
  assert.ok(!holds(w, { flag: 'a', not: true }));
  assert.ok(holds(w, { flag: 'b', not: true }));
  assert.ok(holds(w, { quest: { id: 'story_1_1', state: questState(w.char, 'story_1_1') } }));
});

test("a person's day made in the People maker joins the town's brain", async () => {
  const E = (await import('../src/data/edits/townlife.js')).TOWNLIFE_EDITS;
  const { TOWN_LIFE } = await import('../src/data/townlife/sprout.js');
  // (the overlay runs when the town loads; anything already there was laid over it)
  for (const [town, e] of Object.entries(E)) for (const id of Object.keys(e.people ?? {})) assert.ok(TOWN_LIFE[town]?.people[id], `${id} lives in ${town}`);
});

test('the island: every place on its own spot, in a real region; a map can place itself', async () => {
  const { SPOT, REGION, REGION_OF, COL, ROW } = await import('../src/data/worldgrid.js');
  const seen = new Map();
  for (const [id, p] of Object.entries(SPOT)) {
    const key = `${p.x},${p.y}`;
    assert.ok(!seen.has(key), `${id} and ${seen.get(key)} share a spot on the island`);
    seen.set(key, id);
    assert.ok(COL.includes(p.x) && Object.values(ROW).includes(p.y), `${id} is off the grid`);
  }
  for (const [id, r] of Object.entries(REGION_OF)) assert.ok(REGION[r]?.ids.includes(id), `${id}'s region ${r} doesn't list it`);
  const { MAPS } = await import('../src/data/maps.js');
  for (const m of Object.values(MAPS)) if (m.world?.col !== undefined) assert.deepEqual(SPOT[m.id], { x: COL[m.world.col], y: ROW[m.world.row] }, `${m.id} isn't where its layout puts it`);
});
