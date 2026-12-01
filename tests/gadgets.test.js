// Gadgets and room rules (world/gadgets.js, made in the easy studio): a lever pulled with Up shows a bridge, which
// is a real ledge while it's up and gone again when you leave; a plate fires when stood on and when left; "the room
// is clear" fires once its monsters are beaten; a sign reads its words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { makeBotCharacter } from '../src/world/bots.js';
import { MAPS } from '../src/data/maps.js';
import { useGadget, tickGadgets, gadgetOn } from '../src/world/gadgets.js';

const idle = { held: new Set(), pressed: new Set(), locked: false };
function world(mapId) {
  let n = 7;
  const rng = () => ((n = (n * 1664525 + 1013904223) % 4294967296), n / 4294967296);
  const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: 10, jobs: ['tidemage'] });
  char.mapId = mapId;
  const w = createWorld(char);
  w.god = true;
  return w;
}

test('a lever shows a bridge (a real ledge), and leaving takes it down', () => {
  const map = MAPS.meadow1;
  const keep = { gadgets: map.gadgets, rules: map.rules, platforms: map.platforms.slice() };
  const G = map.groundY;
  map.gadgets = [{ id: 'lv', kind: 'lever', x: 300, y: G }, { id: 'br', kind: 'bridge', x: 600, y: G - 80, w: 140, on: false }];
  map.rules = [{ id: 'r1', when: { type: 'use', of: 'lv' }, do: [{ type: 'show', of: 'br' }, { type: 'say', text: 'A bridge creaks down.' }] }];
  try {
    const w = world('meadow1');
    loadMap(w, 'meadow1');
    tickGadgets(w);
    assert.ok(!map.platforms.some((p) => p.gadget === 'br'), 'the bridge starts hidden');
    Object.assign(w.body, { x: 305, y: G, onGround: true });
    assert.equal(useGadget(w), true, 'Up next to the lever uses it');
    assert.equal(gadgetOn(w, 'lv'), true);
    assert.ok(map.platforms.some((p) => p.gadget === 'br' && p.w === 140), 'the bridge is a ledge now');
    loadMap(w, 'meadow2' in MAPS ? 'meadow2' : 'sprout');
    tickGadgets(w);
    assert.ok(!map.platforms.some((p) => p.gadget === 'br'), 'leaving the room takes the bridge down');
  } finally {
    Object.assign(map, keep);
  }
});

test('a plate fires when stood on and when left; a sign reads; a cleared room fires once', () => {
  const map = MAPS.meadow1;
  const keep = { gadgets: map.gadgets, rules: map.rules };
  const G = map.groundY;
  map.gadgets = [{ id: 'pl', kind: 'plate', x: 400, y: G, w: 40 }, { id: 'sg', kind: 'sign', x: 200, y: G, text: 'Mind the step!' }];
  map.rules = [
    { id: 'a', when: { type: 'step', of: 'pl' }, do: [{ type: 'say', text: 'click' }] },
    { id: 'b', when: { type: 'leave', of: 'pl' }, do: [{ type: 'say', text: 'unclick' }], once: false },
    { id: 'c', when: { type: 'clear' }, do: [{ type: 'say', text: 'all clear' }] },
  ];
  try {
    const w = world('meadow1');
    loadMap(w, 'meadow1');
    const said = [];
    w.log = (t) => said.push(t);
    Object.assign(w.body, { x: 400, y: G, onGround: true });
    tickGadgets(w);
    assert.ok(said.includes('click'));
    Object.assign(w.body, { x: 500 });
    tickGadgets(w);
    assert.ok(said.includes('unclick'));
    Object.assign(w.body, { x: 205, y: G, onGround: true });
    useGadget(w);
    assert.ok(said.includes('Mind the step!'));
    for (const m of w.mobs) m.hp = 0;
    tickGadgets(w);
    tickGadgets(w);
    assert.equal(said.filter((t) => t === 'all clear').length, 1, 'fires once');
    updateWorld(w, 1 / 60, idle);
  } finally {
    Object.assign(map, keep);
  }
});
