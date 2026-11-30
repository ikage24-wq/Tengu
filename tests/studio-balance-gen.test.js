// Tengu Studio's fight and balance tools (docs/studio.md, "Generators"): the telegraph sheets are made of the game's
// own telegraph kinds in time order; the balance numbers cover every ordinary monster and hunting map, with the
// odd ones out named; a saved fight pace is two sensible factors.
import test from 'node:test';
import assert from 'node:assert/strict';
import { telegraphSheet } from '../tools/studio/core/telegraphs.js';
import { statCurves, moneyPerHour, levelPace, STATS, isHelper } from '../tools/studio/core/balance.js';
import { FIGHT_TUNES } from '../src/data/fights/index.js';
import { MOBS } from '../src/data/mobs.js';

const KINDS = new Set(['band', 'circle', 'donut', 'stack', 'spread', 'buster', 'raid']);

test('a telegraph sheet is the game’s own telegraphs, in time order, across the floor', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const pats = telegraphSheet(seed, { width: 900, n: 6 });
    assert.equal(pats.length, 6);
    assert.equal(new Set(pats.map((p) => p.name)).size, 6, 'six different ideas');
    for (const p of pats) {
      assert.ok(p.say && p.hits.length >= 2);
      for (const h of p.hits) {
        assert.ok(KINDS.has(h.kind), h.kind);
        assert.ok(h.t >= 0 && h.warn > 0);
        if (h.kind === 'band') assert.ok(h.x1 > h.x0 && h.x0 >= -1 && h.x1 <= 901, `${p.name}: a band off the floor`);
      }
    }
  }
});

test('the balance numbers cover every ordinary monster and hunting map', () => {
  const curves = statCurves();
  const ordinary = Object.values(MOBS).filter((m) => !m.boss && m.level != null && m.hp > 1 && !isHelper(m)).length;
  for (const id of ['gearmole', 'keepsake', 'sapling']) if (MOBS[id]) assert.ok(isHelper(MOBS[id]), `${id}: a boss's helper, not judged with the ordinary monsters`);
  for (const k of Object.keys(STATS)) {
    assert.equal(curves[k].points.length, ordinary);
    for (const o of curves[k].off) assert.ok(o.by > 1.6 || o.by < 1 / 1.6, `${k}: ${o.name}`);
    assert.ok(curves[k].curve(20) > 0);
  }
  const money = moneyPerHour({ kpm: 4 });
  assert.ok(money.rows.length >= 10);
  for (const r of money.rows) assert.ok(Number.isFinite(r.perHour) && r.perHour >= 0, r.name);
  const pace = levelPace({ kpm: 4 });
  assert.equal(pace.levels.length, 49);
});

test('a saved fight pace is two sensible factors', () => {
  for (const [id, t] of Object.entries(FIGHT_TUNES)) {
    if (!t._pace) continue;
    assert.ok(t._pace.gapK > 0.3 && t._pace.gapK < 3 && t._pace.durK > 0.3 && t._pace.durK < 3, `${id}: its pace`);
  }
});
