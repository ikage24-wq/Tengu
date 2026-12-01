// Quests made in the studio's Quest maker (`made`, by `giver`) are offered by their giver even though they aren't on
// the giver's own list (core/quests.js ownQuests), in step order; and the maker's prices stay on the game's scales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTS } from '../src/data/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { ownQuests } from '../src/core/quests.js';
import { questPay, dropPrice } from '../tools/studio/core/makerkit.js';
import { expToNext } from '../src/core/exp.js';

test('a made chain is offered by its giver, in step order, after their own quests', () => {
  const base = { giver: 'marlowe', minLevel: 16, text: '…', objectives: [], rewards: { exp: 1, gold: 1, items: [] }, made: true, chain: 't' };
  QUESTS.t_2 = { ...base, id: 't_2', name: 'Two', step: 2, prereq: 't_1' };
  QUESTS.t_1 = { ...base, id: 't_1', name: 'One', step: 1 };
  try {
    const own = NPCS.marlowe.quests ?? [];
    assert.deepEqual(ownQuests('marlowe'), [...own, 't_1', 't_2']);
    assert.deepEqual(ownQuests('mira'), NPCS.mira.quests, 'nobody else gets them');
  } finally {
    delete QUESTS.t_1;
    delete QUESTS.t_2;
  }
});

test('the maker prices quests under a level and drops on the money scale', () => {
  for (const lv of [10, 25, 45]) {
    const p = questPay(lv, 8);
    assert.ok(p.exp > 0 && p.exp <= 0.8 * expToNext(lv) + 1, `lv ${lv}: at most 80% of a level`);
    assert.ok(p.gold > 0 && p.gold < 100000, `lv ${lv}: gold on the scale`);
  }
  assert.ok(dropPrice(40, 0.05) > dropPrice(40, 0.5), 'a rarer drop is worth more');
});
