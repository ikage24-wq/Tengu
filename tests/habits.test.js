// Monsters living on a field (world/habits.js): out of a fight they wander, play and visit their favourite spot, but
// they never end up in a heap. (2026-12-02, the player: "check the spawn packs in field maps, needs to spawn them
// correctly", after every snail on Petal Meadow's long field walked to the one flower and stood in a pile of five.)
// Every field with habitats is run for a few game minutes with you standing out of the way; on every floor, no three
// monsters of a kind stand bunched together, and the monsters still spread over the field instead of gathering.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, loadMap, updateWorld, fixClock, NOON, MIDNIGHT } from './support/world.js';
import { createCharacter } from '../src/core/character.js';
import { MAPS } from '../src/data/maps.js';

const input = { held: new Set(), pressed: new Set(), locked: false };
const DT = 1 / 30;
const fields = Object.values(MAPS).filter((m) => m.habitats && !m.dungeon && m.spawns?.length && !m.isTown);

// (on a fixed game clock, at noon and again at midnight: by day they roam and play, by night some nap; run on the real
// clock this went red or green by the hour it ran, support/world.js)
for (const map of fields) for (const [when, at] of [['by day', NOON], ['by night', MIDNIGHT]]) {
  test(`${map.id}: its monsters never gather in a heap (${when})`, () => {
    // (the rolls fixed before the map loads, so its monsters start in the same spots every run too)
    let seed = 7;
    const rnd = Math.random;
    Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    try {
      const w = fixClock(createWorld(createCharacter('Hana', {})), at);
      w.log = () => {};
      loadMap(w, map.id, map.portals[0].id);
      w.god = true;
      let worst = null;
      // (a heap is the same ones still bunched three samples running: a pair playing chase may run past a third)
      let last = new Map();
      for (let i = 0; i < 180 / DT; i++) {
        // (you, out of everyone's way: nobody is chasing you into a bunch)
        Object.assign(w.body, { x: -5000, y: map.groundY ?? w.body.y, vx: 0, vy: 0 });
        updateWorld(w, DT, input);
        if (i % 30) continue;
        const live = w.mobs.filter((m) => m.hp > 0 && !m.def.boss && !m.def.fly && !(m.def.aggro && w.now < m.aggroUntil));
        const seen = new Map();
        for (const m of live) {
          // (three or more of a kind inside one 36 px stretch of a floor, starting at this one)
          const near = live.filter((o) => o.def === m.def && Math.abs(o.y - m.y) < 4 && o.x >= m.x && o.x - m.x < 36);
          if (near.length < 3) continue;
          const key = near.map((o) => o.uid).sort().join(',');
          const runs = (last.get(key) ?? 0) + 1;
          seen.set(key, runs);
          if (runs >= 3 && (!worst || near.length > worst.n)) worst = { n: near.length, mob: m.def.id, x: Math.round(m.x), y: Math.round(m.y), t: Math.round(w.now) };
        }
        last = seen;
      }
      assert.equal(worst, null, worst && `${worst.n} ${worst.mob} in a heap at ${worst.x},${worst.y} after ${worst.t}s`);
    } finally {
      Math.random = rnd;
    }
  });
}
