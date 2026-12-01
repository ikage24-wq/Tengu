// Tables edited in Tengu Studio's data editor (docs/studio.md, "Data"; data/edits/): an edit is laid over its
// entry by field (a dotted path reaches into stats or rewards), and every saved edit is for an entry that exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyEdits, getPath, setPath } from '../src/data/edits/apply.js';
import { ITEMS } from '../src/data/items.js';
import { MOBS } from '../src/data/mobs.js';
import { QUESTS } from '../src/data/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { ITEM_EDITS } from '../src/data/edits/items.js';
import { MOB_EDITS } from '../src/data/edits/mobs.js';
import { QUEST_EDITS } from '../src/data/edits/quests.js';
import { NPC_EDITS } from '../src/data/edits/npcs.js';

test('an edit is laid over its entry, field by field', () => {
  const table = { a: { price: 10, stats: { watk: 3 } }, b: { price: 1 } };
  applyEdits(table, { a: { price: 12, 'stats.watk': 5, 'stats.matk': 2 }, zz_gone: { price: 1 } });
  assert.deepEqual(table.a, { price: 12, stats: { watk: 5, matk: 2 } });
  assert.equal(getPath(table, 'a.stats.watk'), 5);
  setPath(table.b, 'price', undefined);
  assert.deepEqual(table.b, {});
});

test('every saved data edit is for an entry that exists, and the game has it', () => {
  for (const [table, edits] of [[ITEMS, ITEM_EDITS], [MOBS, MOB_EDITS], [QUESTS, QUEST_EDITS], [NPCS, NPC_EDITS]]) {
    for (const [id, patch] of Object.entries(edits)) {
      assert.ok(table[id], `${id} exists`);
      // (`$new`: a whole new entry made in the studio, in the game as made, under any later edits)
      if (patch.$new) assert.equal(table[id].id ?? id, patch.$new.id ?? id, `${id} is in the game as made`);
      for (const [path, v] of Object.entries(patch)) if (path !== '$new') assert.deepEqual(getPath(table[id], path), v, `${id}.${path} is in the game as edited`);
    }
  }
});
