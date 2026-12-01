// Fights made in the studio's Fight maker (world/fightmaker.js): every mechanic in the library is a card, a made
// fight's phases turn into rotations in health order, the phase follows the boss's health, and every saved fight
// only uses cards that exist (a card renamed or retired in the library would leave a hole in a boss's fight).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fightCards, madeLists, phaseAt, loopSecs, SHELVES } from '../src/world/fightmaker.js';
import { MECH_TRAINER } from '../src/world/mechanics.js';
import { MADE_FIGHTS } from '../src/data/fights/made/index.js';

test('every mechanic is a card, on a shelf, with a run and its own fair cast time', () => {
  const C = fightCards();
  assert.ok(Object.keys(C).length >= MECH_TRAINER.length, 'the whole library');
  const shelves = new Set(SHELVES.map(([id]) => id));
  for (const c of Object.values(C)) {
    assert.ok(shelves.has(c.shelf), `${c.id} sits on a shelf`);
    assert.equal(typeof c.run, 'function', `${c.id} does something`);
    assert.ok(c.dur > 0 && c.gap > 0, `${c.id} has its timing`);
    assert.ok(c.icon && c.name && c.sub, `${c.id} has a picture, a name and a callout`);
  }
});

test('phases run in health order and follow the health', () => {
  const spec = {
    id: 't',
    phases: [
      { at: 0.4, steps: [{ card: 'towers', cast: 'Last Stand', gap: 2 }] },
      { at: 1, steps: [{ card: 'tank-hit', cast: 'Bonk', sub: 'Ow!', gap: 1.5 }, { card: 'nope' }] },
    ],
  };
  const ps = madeLists(spec);
  assert.deepEqual(ps.map((p) => p.at), [1, 0.4]);
  assert.equal(ps[0].list.length, 1, 'a missing card is skipped, not a crash');
  assert.equal(ps[0].list[0].cast, 'Bonk');
  assert.equal(ps[0].list[0].sub, 'Ow!');
  assert.equal(madeLists(spec), ps, 'the same lists every time (a phase restarts only when it changes)');
  assert.equal(phaseAt(ps, 1).at, 1);
  assert.equal(phaseAt(ps, 0.41).at, 1);
  assert.equal(phaseAt(ps, 0.4).at, 0.4);
  assert.equal(phaseAt(ps, 0.05).at, 0.4);
  assert.ok(loopSecs(ps[0].list) > 1.5);
});

test('every saved fight uses only cards that exist', () => {
  const C = fightCards();
  for (const [id, f] of Object.entries(MADE_FIGHTS)) {
    for (const p of f.phases ?? []) for (const s of p.steps ?? []) assert.ok(C[s.card], `${id}: the card "${s.card}" exists`);
  }
});

test('a person can get out of every saved made fight, and the check catches a crowded one', async () => {
  const { checkMadeFight } = await import('../tools/studio/core/fightfair.js');
  for (const [id, f] of Object.entries(MADE_FIGHTS)) {
    const r = checkMadeFight(f);
    assert.ok(r.ok, `${id}: ${r.problems.map((q) => q.what).join('; ')}`);
  }
  // (and it catches an impossible one: a test card laying two floor-wide blasts a breath apart, too close to jump both;
  // the card library's own cards are all fair, so the impossible one is made here and taken away again)
  const { addZone } = await import('../src/world/dungeon.js');
  const C = fightCards();
  C.__twoFloors = { ...C['tank-hit'], id: '__twoFloors', cast: 'Two Floors', dur: 2.3, run: (w, m) => {
    addZone(w, { kind: 'floor', x: 0, w: w.map.width, warn: 2, damage: 50, from: m });
    addZone(w, { kind: 'floor', x: 0, w: w.map.width, warn: 2.3, damage: 50, from: m });
  } };
  try {
    const r = checkMadeFight({ id: 'impossible', phases: [{ at: 1, steps: [{ card: '__twoFloors' }] }] });
    assert.equal(r.ok, false, 'two floor blasts a breath apart: no one can jump both');
  } finally {
    delete C.__twoFloors;
  }
});
