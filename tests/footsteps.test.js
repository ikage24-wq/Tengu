// Footsteps match what's underfoot on every remade map (2026-12-12, the remake audit: a map's theme gave one sound
// everywhere, so a wooden bough on a grassy map, or the Mochi Garden's grass island on a "town" map, sounded wrong).
// Each remade map says what its places are (`underfoot`, audio/listen.js groundOf); this walks every ledge and the floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { gardenMap } from '../src/world/garden.js';

// every ledge kind (by art; '-' a ledge with no art, by its style or the map's own `ledge`) and what you hear on it,
// and floor points [x, kind]
const WANT = {
  dawnbeach: { ledges: { shelf: 'stone', headland: 'grass', deck: 'wood', nest: 'wood', jetty: 'wood', lookout: 'wood' }, floor: [[500, 'sand'], [1600, 'sand'], [1900, 'stone']] },
  trainfield: { floor: [[100, 'grass'], [600, 'sand'], [1000, 'grass'], [1900, 'grass']], ledges: { bough: 'wood', roost: 'wood', top: 'wood', den: 'wood' } },
  dock: { floor: [[100, 'grass'], [600, 'wood'], [2300, 'wood']], ledges: { cabin: 'wood', spar: 'wood', nest: 'wood', bridge: 'wood', step: 'wood', gallery: 'stone' } },
  sprout: { ledges: { '-': 'wood', planks: 'wood' }, floor: [[1000, 'stone']] },
  meadow1: { ledges: { bough: 'wood', leaf: 'grass', lookout: 'wood', jetty: 'wood' }, floor: [[600, 'grass']] },
  meadow2: { ledges: { roof: 'grass', hay: 'grass', loft: 'wood', stage: 'wood', sail: 'wood', basket: 'wood', crates: 'wood', carrot: 'wood', jetty: 'wood' }, floor: [[300, 'grass'], [1500, 'grass'], [2360, 'wood'], [2700, 'grass']] },
  harbor: { ledges: { boatroof: 'wood', balcony: 'wood', lootnet: 'wood', yard: 'wood', nest: 'wood', poop: 'wood', flagbridge: 'wood', shedroof: 'wood', mothyard: 'wood', boom: 'wood', deck: 'wood', gallery: 'wood', keel: 'wood', lightgallery: 'stone' }, floor: [[100, 'stone'], [600, 'wood'], [2400, 'wood'], [3700, 'stone']] },
  // (its pans go up and down: tests/coinbridge.test.js)
  coinbridge: { ledges: { gatetop: 'stone', awning: 'grass', shoproof: 'wood', tilltop: 'stone', gallery: 'wood', towertop: 'stone', teasign: 'wood', kettlelid: 'crystal', bunshelf: 'wood', benchroof: 'wood', plankway: 'wood', guildtop: 'stone', scaffold: 'wood', deck: 'stone' }, floor: [[300, 'stone'], [2200, 'wood'], [3500, 'stone'], [3950, 'grass']] },
  // (its ray swims and its jellyfish rises: tests/lanternlagoon.test.js)
  lagoon: { ledges: { conch: 'stone', netloft: 'wood', angler: 'cloud', whale: 'cloud', rib: 'wood', fluke: 'cloud', tray: 'wood', octopus: 'cloud', hammock: 'cloud', nautilus: 'cloud', balcony: 'stone', gallery: 'stone' }, floor: [[100, 'wood'], [400, 'sand'], [1000, 'wood'], [3300, 'stone'], [4060, 'wood']] },
  // (its snail creeps: tests/slowmoss.test.js)
  woods: { ledges: { leaner: 'grass', bracket: 'wood', bough: 'grass', deck: 'grass', back: 'grass', limb: 'grass', sheet: 'cloud', stump: 'grass', twig: 'wood', jetty: 'wood' }, floor: [[300, 'grass']] },
  glade: { ledges: { loot: 'wood', bough: 'wood' }, floor: [[1200, 'grass']] },
  // (its kite flies: tests/stonewind.test.js)
  canyon: { ledges: { wave: 'stone', cloud: 'cloud', devil: 'stone', door: 'wood', boat: 'wood', band: 'stone', bath: 'stone', bed: 'cloud', swirl: 'stone', shelf: 'stone' }, floor: [[100, 'sand']] },
  crag: { ledges: { shield: 'wood', horn: 'stone', dome: 'stone', fist: 'stone', file: 'stone', rung: 'stone', ingot: 'stone', chain: 'stone', rock: 'stone', guard: 'stone', pommel: 'stone', handle: 'wood', face: 'stone', crucible: 'stone', back: 'stone', wing: 'wood', joint: 'stone', tail: 'stone' }, floor: [[300, 'sand'], [1900, 'stone'], [3000, 'sand']] },
  grove: { ledges: { book: 'wood', shelf: 'wood', porch: 'wood', broom: 'wood', bough: 'wood', perch: 'wood', crest: 'wood', saucer: 'stone', brim: 'cloud', dream: 'cloud', chime: 'wood' }, floor: [[1000, 'grass']] },
  ruins: { ledges: { gatetop: 'stone', wall: 'stone', lost: 'stone', belfry: 'stone', hover: 'stone', shoulder: 'stone', crown: 'stone', cornice: 'stone', buttress: 'stone', keeptop: 'stone', keephall: 'stone', keeparms: 'stone', yard: 'stone', slab: 'stone' } },
  // (its leaves drift: tests/ninegates.test.js)
  shrine: { ledges: { gatetop: 'wood', booth: 'wood', pad: 'grass', cedar: 'wood', lantern: 'wood', straw: 'grass', leaf: 'grass', eaves: 'stone' }, floor: [[200, 'stone'], [2200, 'stone'], [4000, 'stone']] },
  // (its lemon goes up and down and its cup goes across: tests/onepot.test.js)
  tea: { ledges: { step: 'stone', terrace: 'grass', summit: 'stone', board: 'wood', cube: 'stone', garnish: 'stone', spoon: 'stone' }, floor: [[200, 'stone'], [2500, 'stone']] },
  // (its chandelier goes up and down: tests/sunpipes.test.js)
  cave: { ledges: { shelf: 'crystal', pipe: 'crystal', slab: 'crystal', dock: 'crystal' } },
  ridge: { ledges: { street: 'stone', top: 'stone', crag: 'stone', bridge: 'wood', lid: 'wood' }, floor: [[400, 'grass']] },
  // (its pail goes up and down: tests/serpentsprings.test.js)
  springs: { ledges: { bath: 'stone', stool: 'wood', pole: 'wood', hut: 'wood', bridge: 'wood', tub: 'wood', sheet: 'cloud', soap: 'stone', rock: 'stone', roof: 'stone', snow: 'snow', tap: 'stone' }, floor: [[500, 'stone']] },
  peak: { ledges: { foam: 'snow', ledge: 'snow', block: 'crystal', cube: 'crystal', roof: 'crystal', spray: 'crystal', hammock: 'wood', summit: 'snow', cloud: 'cloud' }, floor: [[200, 'sand'], [1000, 'crystal'], [2000, 'crystal']], room: [[600, 'snow'], [1000, 'grass'], [2000, 'grass'], [2350, 'snow']] },
  sky: { ledges: { soil: 'grass', moss: 'grass', bank: 'grass', dock: 'wood', step: 'cloud', terrace: 'cloud' } },
  starfall: { ledges: { half: 'stone', boat: 'stone', dome: 'stone', sliver: 'stone', ring: 'wood', arc: 'stone', shelf: 'wood', drawer: 'wood', cabinet: 'wood', pedal: 'wood', deck: 'wood', board: 'wood' }, floor: [[200, 'sand'], [2300, 'sand']] },
  garden: { ledges: { bridge: 'wood', jetty: 'wood', lookout: 'grass', glide: 'wood', cloudstep: 'cloud', perch: 'cloud' }, floor: [[1500, 'grass']] },
};

const mapOf = (id) => (id === 'garden' ? gardenMap().map : MAPS[id]);

test('footsteps: every ledge and floor of every remade map sounds like what it is', async () => {
  await import('../src/world/world.js');
  const { groundOf } = await import('../src/audio/listen.js');
  const { surfacesOf } = await import('../src/world/physics.js');
  const bad = [];
  for (const [id, want] of Object.entries(WANT)) {
    const map = mapOf(id);
    const S = surfacesOf(map);
    const hear = (x, s) => groundOf({ map, body: { x, y: s.yAt(x), surface: s } });
    for (const p of map.platforms) {
      if (p.walk === false || p.drift) continue;
      const kind = p.art ?? (p.style === 'planks' ? 'planks' : '-');
      const w = want.ledges?.[kind];
      if (!w) continue;
      const x = p.x + Math.min(p.w / 2, 30);
      const s = S.find((q) => (p.pts ? q.pts === p.pts : !q.ground && q.y === p.y && x >= q.x1 && x <= q.x2));
      if (!s) { bad.push(`${id} ${kind} at ${p.x},${p.y}: no floor found`); continue; }
      const got = hear(x, s);
      if (got !== w) bad.push(`${id} ${kind} at ${p.x},${p.y}: ${got}, want ${w}`);
    }
    for (const [x, w] of want.floor ?? []) {
      const s = S.find((q) => q.ground && x >= q.x1 && x <= q.x2);
      const got = hear(x, s);
      if (got !== w) bad.push(`${id} floor at ${x}: ${got}, want ${w}`);
    }
    for (const [x, w] of want.room ?? []) {
      const p = map.platforms.find((q) => q.art === 'room');
      const s = S.find((q) => !q.ground && q.y === p.y && x >= q.x1 && x <= q.x2);
      const got = hear(x, s);
      if (got !== w) bad.push(`${id} room at ${x}: ${got}, want ${w}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('footsteps: every remade map lists its kinds of ground, and every kind is one the game has a sound for', () => {
  const SOUNDS = new Set(['grass', 'stone', 'wood', 'sand', 'cloud', 'crystal', 'snow']);
  for (const id of Object.keys(WANT)) {
    const map = mapOf(id);
    const all = Object.values(WANT[id].ledges ?? {}).concat((WANT[id].floor ?? []).map((f) => f[1]));
    for (const k of all) assert.ok(SOUNDS.has(k), `${id}: ${k}`);
    if (['ruins'].includes(id)) continue; // one ground all over: the theme's own is right
    assert.ok(map.underfoot, `${id} says what's underfoot`);
    assert.ok(!Array.isArray(map.underfoot), `${id}: underfoot is by place, not the painted floor's material list`);
  }
});
