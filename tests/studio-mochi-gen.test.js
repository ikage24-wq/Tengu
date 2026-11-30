// Tengu Studio's Mochi lab (docs/studio.md, "Generators"; tools/studio/core/mochigen.js): eggs hatch at their
// rarities' odds; a coat passes on more often from two parents than one, and far more often than it turns up wild;
// a drafted race course keeps the course rules (walls a climb's step, never more than 470 up, glides off a height,
// left to right, the finish reached).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rollStats, breedOdds, courseDraft, courseCode, FOCI } from '../tools/studio/core/mochigen.js';

test('eggs hatch at their rarities’ odds', () => {
  const st = rollStats(4000, 7);
  const n = Object.values(st.byRarity).reduce((a, b) => a + b, 0);
  assert.equal(n, 4000);
  assert.ok(st.byRarity.common > st.byRarity.rare && st.byRarity.rare > st.byRarity.epic && st.byRarity.epic >= st.byRarity.legendary);
  assert.ok((st.byRarity.mythic ?? 0) + (st.byRarity.mutation ?? 0) <= 3, 'the rarest stay rare');
});

test('a coat passes on: rare, but reachable', () => {
  for (const o of breedOdds(800, 3)) {
    assert.ok(o.one > o.wild, `${o.tier}: from a parent beats finding one wild`);
    assert.ok(o.two >= o.one * 0.8, `${o.tier}: two parents at least as good as one`);
    assert.ok(o.waitOne == null || o.waitOne < o.waitWild, `${o.tier}: fewer eggs to wait`);
  }
});

test('a drafted course keeps the course rules', () => {
  for (const focus of Object.keys(FOCI)) {
    for (let seed = 1; seed <= 12; seed++) {
      const c = courseDraft({ focus, hard: (seed % 3) / 2, length: 1600 + seed * 80 }, seed);
      const G = c.terrain[0][1];
      for (let i = 1; i < c.terrain.length; i++) assert.ok(c.terrain[i][0] >= c.terrain[i - 1][0], `${focus} ${seed}: the ground runs left to right`);
      assert.ok(G - Math.min(...c.terrain.map((p) => p[1])) <= 470, `${focus} ${seed}: too high`);
      for (const l of c.legs) if (l.kind === 'climb') assert.ok(l.from - l.to >= 120 && l.from - l.to <= 170, `${focus} ${seed}: a wall off the climb's step`);
      assert.equal(c.legs.at(-1).to, c.finish, `${focus} ${seed}: the finish reached`);
      assert.ok(courseCode(c).includes('race: course('));
    }
  }
});
