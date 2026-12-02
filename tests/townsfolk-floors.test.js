// The townsfolk stand on real floors (2026-12-02, the player on Pastel Harbor: "how did u not catch these 2 floating?
// find others in this map also"; a napping cat was left on the old warehouse roof's spot, in empty sky, when the
// harbour was remade). Every place a townsperson or pet is pinned to (a nap, a chat, a spot of their own) and every
// stroll's ends stand on a floor of their town, so a remade map can't leave anyone in the air.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { TOWNSFOLK } from '../src/data/townsfolk.js';

const floorsOf = (m) => [...(m.platforms ?? []).filter((p) => !p.drift).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y })), { x0: 0, x1: m.width, y: m.groundY }];

test('every townsperson and pet stands on a real floor of their town', () => {
  for (const [town, folk] of Object.entries(TOWNSFOLK)) {
    const m = MAPS[town];
    if (!m) continue;
    const F = floorsOf(m);
    for (const f of folk) {
      const a = f.act ?? {};
      const xs = [a.x, a.a, a.b].filter((v) => typeof v === 'number');
      for (const x of xs) {
        assert.ok(x >= 0 && x <= m.width, `${town}: ${f.id} is pinned off the map at ${x}`);
        if (a.y != null) assert.ok(F.some((fl) => Math.abs(fl.y - a.y) <= 4 && x >= fl.x0 && x <= fl.x1), `${town}: ${f.id} at ${x},${a.y} stands on nothing`);
      }
    }
  }
});
