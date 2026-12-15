// Rootwood Hollow's repainted rooms: each one's list of what stands where (its layout.js) holds to the room itself, so
// nothing is drawn off its floor and everything in it lives.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import hollow1 from '../src/data/maps/hollow1.js';
import hollow2 from '../src/data/maps/hollow2.js';
import hollow3 from '../src/data/maps/hollow3.js';
import hollow4 from '../src/data/maps/hollow4.js';
import hollow5 from '../src/data/maps/hollow5.js';
import hollow6 from '../src/data/maps/hollow6.js';
import * as AH from '../src/render/alderheart/layout.js';
import * as BT from '../src/render/brambletunnels/layout.js';
import * as CD from '../src/render/canopydoor/layout.js';
import * as KG from '../src/render/kitchengarden/layout.js';
import * as WL from '../src/render/watchloft/layout.js';
import * as RG from '../src/render/rootgate/layout.js';

test('the Canopy Door: everything stands on a floor, the doors and veins match the room, and everything lives', () => {
  const on = (x, y) => y === CD.GROUND || hollow1.platforms.some((p) => p.y === y && !p.drift && x >= p.x + 8 && x <= p.x + p.w - 8);
  for (const [name, list] of Object.entries({ CAPS: CD.CAPS, FERNS: CD.FERNS, BELLS: CD.BELLS })) {
    for (const [x, y] of list) assert.ok(on(x, y), `${name} at ${x},${y} stands on nothing`);
  }
  assert.ok(on(CD.NEST.x, CD.NEST.y), 'the nest stands on a limb');
  const portal = (id) => hollow1.portals.find((p) => p.id === id);
  assert.equal(portal('out').x, CD.DOOR.x);
  assert.deepEqual([portal('east').x, portal('east').y], [CD.OUT.x, CD.OUT.y]);
  // a vein of sap to every trumpet
  assert.deepEqual(hollow1.objects.map((o) => o.x).sort(), CD.VEINS.map((v) => v.to).sort());
  // no vine hangs across the root door or through the sap well
  for (const r of hollow1.ropes) {
    assert.ok(Math.abs(r.x - CD.OUT.x) > 76, `the vine at ${r.x} crosses the root door`);
    if (r.bottom === CD.GROUND) assert.ok(Math.abs(r.x - CD.WELL.x) > CD.WELL.rx, `the vine at ${r.x} hangs in the well`);
  }
  for (const thing of [CD.DOOR, CD.OUT, CD.NEST, CD.WELL, ...CD.HOLES, ...CD.RINGS]) assert.ok(thing.life, `${thing.word ?? thing.id ?? 'a thing'} says how it lives`);
  assert.equal(CD.RINGS.map((r) => r.word.slice(1)).join(' '), 'the rain was nice today');
});

test('the Kitchen Garden: the doors and ledges are where they are drawn, nothing stands across them, and everything lives', () => {
  const portal = (id) => hollow2.portals.find((p) => p.id === id);
  assert.deepEqual([portal('west').x, portal('west').y], [KG.WEST.x, KG.WEST.y]);
  assert.deepEqual([portal('east').x, portal('east').y], [KG.EAST.x, KG.EAST.y]);
  for (const [style, L] of [['kgShelf', KG.SHELF], ['kgRack', KG.RACK]]) {
    const p = hollow2.platforms.find((q) => q.style === style);
    assert.deepEqual([p.x, p.y, p.w], [L.x, L.y, L.w], `${style} stands where it's drawn`);
    for (const d of [KG.WEST, KG.EAST]) assert.ok(d.x + d.hw < p.x || d.x - d.hw > p.x + p.w, `${style} hangs across the door at ${d.x}`);
  }
  assert.ok(KG.EAST.x + KG.EAST.hw + 26 <= hollow2.width, 'the root arch is inside the room');
  // each tier of her beds steps in from the one under it, with good and bad in all of them
  KG.BEDS.tiers.forEach(([inset, h, n, , , good], i, all) => {
    if (i) assert.ok(inset > all[i - 1][0] && h > all[i - 1][1]);
    assert.ok(good > 0 && good < n);
  });
  for (const t of [KG.WEST, KG.EAST, KG.SHED, KG.HOG, KG.TEA, KG.NICHE, KG.BARROW, KG.SHELF, KG.RACK, KG.BEDS, KG.POLE]) assert.ok(t.life, `the thing at ${t.x ?? t.x0} says how it lives`);
});

test("Nightquill's Watch Loft: the doors, ledges and lanterns are where they are drawn, nothing stands across a door, and everything lives", () => {
  const portal = (id) => hollow4.portals.find((p) => p.id === id);
  assert.deepEqual([portal('west').x, portal('west').y], [WL.WEST.x, WL.WEST.y]);
  assert.deepEqual([portal('east').x, portal('east').y], [WL.EAST.x, WL.EAST.y]);
  for (const [style, L] of [['nqDesk', WL.DESK], ['nqPerch', WL.PERCH]]) {
    const p = hollow4.platforms.find((q) => q.style === style);
    assert.deepEqual([p.x, p.y, p.w], [L.x, L.y, L.w], `${style} stands where it's drawn`);
    for (const d of [WL.WEST, WL.EAST]) assert.ok(d.x + d.hw < p.x || d.x - d.hw > p.x + p.w, `${style} hangs across the door at ${d.x}`);
  }
  assert.ok(WL.EAST.x + WL.EAST.hw + 30 <= hollow4.width, 'the root arch is inside the room');
  // Curfew's light falls from the lanterns, and the bell-ringer's rope hangs clear of the door and the desk
  assert.deepEqual(hollow4.nqPosts, WL.LAMPS);
  assert.ok(WL.BELL.rope - 10 > WL.WEST.x + WL.WEST.hw + 20 && WL.BELL.rope + 10 < WL.DESK.x);
  // her two limbs grow up round the window, one the mirror of the other
  WL.FRAME[0].forEach(([x, y], i) => assert.deepEqual(WL.FRAME[1][i], [2 * WL.KNOT.x - x, y]));
  for (const t of [WL.WEST, WL.EAST, WL.KNOT, WL.BELL, WL.DESK, WL.PERCH, WL.SHELF, WL.COUNT, WL.CHART, WL.SIGN, WL.SILL, WL.CLOCK, WL.ROLLS, WL.LOGS, WL.BAT, WL.ROOST, WL.CAP]) assert.ok(t.life, `the thing at ${t.x} says how it lives`);
});

test('the Bramble Tunnels: everything stands on a floor, nothing worked with Up has a rope through it, and everything lives', () => {
  const floors = [...hollow3.platforms.map((p) => p.y), BT.GROUND];
  const on = (x, y) => y === BT.GROUND || hollow3.platforms.some((p) => p.y === y && x >= p.x + 8 && x <= p.x + p.w - 8);
  const things = { LEAVES: BT.LEAVES, TUFTS: BT.TUFTS, HOUSE: [[BT.HOUSE.x, BT.HOUSE.y]], SIGN: [[BT.SIGN.x, BT.SIGN.y]], BURROWS: BT.BURROWS.map((b) => [b.x, b.y]) };
  for (const [name, list] of Object.entries(things)) for (const [x, y] of list) assert.ok(on(x, y), `${name} at ${x},${y} stands on nothing`);
  const portal = (id) => hollow3.portals.find((p) => p.id === id);
  assert.deepEqual([portal('west').x, portal('west').y], [BT.WEST.x, BT.WEST.y]);
  assert.deepEqual([portal('east').x, portal('east').y], [BT.EAST.x, BT.EAST.y]);
  // a pool under every rising column of spores
  assert.deepEqual(hollow3.updrafts.map((u) => u.x), BT.POOLS.map((p) => p.x));
  for (const r of hollow3.ropes) {
    const spans = (y) => y >= r.top - 4 && y <= r.bottom + 4;
    for (const o of hollow3.objects) if (spans(o.y)) assert.ok(Math.abs(r.x - o.x) >= 50, `the rope at ${r.x} runs through the Sprout at ${o.x}`);
    for (const d of [BT.WEST, BT.EAST]) if (spans(d.y)) assert.ok(Math.abs(r.x - d.x) > 62, `the rope at ${r.x} crosses a door`);
    for (const [x, , cap] of BT.GIANTS) if (r.bottom === BT.GROUND) assert.ok(Math.abs(r.x - x) > cap + 8, `the rope at ${r.x} hangs through the glowcap at ${x}`);
    // and no bramble grows across it
    if (r.top === 560) for (const s of BT.STEMS) for (const [x] of s) assert.ok(Math.abs(x - r.x) > 22, `bramble at ${x} crosses the rope at ${r.x}`);
  }
  assert.ok(floors.length === 5);
  // a window for every Sprout
  assert.equal(BT.WINDOWS.length, hollow3.objects.filter((o) => o.kind === 'cage').length);
  for (const t of [BT.WEST, BT.EAST, BT.HOUSE, BT.GRANNY, BT.HAMMOCK, ...BT.BURROWS, ...BT.POOLS, ...BT.FAR, ...BT.PASSAGES]) assert.ok(t.life, `${t.id ?? t.who ?? t.x} says how it lives`);
});

test('the Root Gate: everything stands on a floor, the door has a lock and a word for every key, the vines hang clear, and everything lives', () => {
  const on = (x, y) => y === RG.GROUND || hollow5.platforms.some((p) => p.y === y && x >= p.x + 8 && x <= p.x + p.w - 8);
  const stands = { TUFTS: RG.TUFTS, STALL: [[RG.STALL.x - 60, RG.STALL.y], [RG.STALL.x + 76, RG.STALL.y]], SNAIL: [[RG.SNAIL.x, RG.SNAIL.y]], BARRELS: [[RG.BARRELS.x, RG.BARRELS.y]], TAP: [[RG.TAP.x, RG.TAP.foot]] };
  for (const [name, list] of Object.entries(stands)) for (const [x, y] of list) assert.ok(on(x, y), `${name} at ${x},${y} stands on nothing`);
  const portal = (id) => hollow5.portals.find((p) => p.id === id);
  assert.deepEqual([portal('west').x, portal('west').y], [RG.WEST.x, RG.WEST.y]);
  assert.deepEqual([portal('east').x, portal('east').y], [RG.DOOR.x, RG.DOOR.y]);
  // a lock in the bar and a word round the arch for each key, and one word still to come
  assert.equal(RG.LOCKS.length, hollow5.task.count);
  assert.equal(RG.WORDS.length, hollow5.task.count + 1);
  assert.equal(hollow5.spawns.filter((s) => s.key).length, hollow5.task.count);
  assert.equal(hollow5.updrafts[0].x, RG.VENT.x);
  // nothing grows, pools or hangs where somebody climbs
  for (const r of hollow5.ropes) {
    const spans = (y) => y > r.top + 4 && y <= r.bottom + 4;
    for (const [x, y] of RG.TUFTS) if (spans(y)) assert.ok(Math.abs(x - r.x) >= 24, `the vine at ${r.x} hangs through the tuft at ${x},${y}`);
    for (const p of RG.POOLS) if (r.bottom === RG.GROUND) assert.ok(Math.abs(p.x - r.x) > p.w / 2 + 8, `the vine at ${r.x} hangs in the pool at ${p.x}`);
    for (const [x, top, drop] of RG.PODS) if (top + drop > r.top && top < r.bottom) assert.ok(Math.abs(x - r.x) > 30, `the vine at ${r.x} brushes the pod at ${x}`);
    for (const t of [RG.SNAIL, RG.STALL]) if (spans(t.y)) assert.ok(Math.abs(t.x - r.x) > 40, `the vine at ${r.x} hangs through what's at ${t.x}`);
  }
  for (const t of [RG.STALL, RG.TAP, RG.SNAIL, RG.BARRELS, RG.VENT, ...RG.NOOKS, ...RG.POOLS, ...RG.ROOTS]) assert.ok(t.life, `${t.id ?? t.x ?? 'a root'} says how it lives`);
});

test("the Heart of the Hollow: the doors, seats and lanterns are where they are drawn, nothing stands across a door, and everything lives", () => {
  const portal = (id) => hollow6.portals.find((p) => p.id === id);
  assert.deepEqual([portal('west').x, portal('west').y], [AH.WEST.x, AH.WEST.y]);
  assert.deepEqual([portal('out').x, portal('out').y], [AH.EAST.x, AH.EAST.y]);
  assert.equal(hollow6.spawns[0].x, AH.ME, 'she sleeps under her cradle, the rings round her');
  for (const d of [AH.WEST, AH.EAST]) {
    for (const p of hollow6.platforms) assert.ok(d.x + d.hw + 20 < p.x || d.x - d.hw - 20 > p.x + p.w, `a balcony at ${p.x} crosses the door at ${d.x}`);
    assert.ok(d.x - d.hw - 20 > 0 && d.x + d.hw + 20 < hollow6.width, 'the door is inside the room');
  }
  // every lantern the fight lights is drawn once, and lit once
  assert.equal(AH.STRINGS.reduce((n, s) => n + s.xs.length, 0), hollow6.alLanterns);
  assert.deepEqual([...AH.LIGHT_ORDER].sort((a, b) => a - b), [...Array(hollow6.alLanterns).keys()]);
  // a line of the lullaby for each seat, a count on each seat, and each seat on a floor
  assert.equal(AH.VERSE.length, hollow6.alSeats.length);
  for (const [x, y] of hollow6.alSeats) {
    assert.ok(AH.MARKS[x], `the seat at ${x} has its number`);
    assert.ok(y === AH.G || hollow6.platforms.some((p) => p.y === y && x >= p.x + 20 && x <= p.x + p.w - 20), `the seat at ${x} stands on nothing`);
  }
  // no bed is behind a balcony or a door, and no lantern hangs over one
  for (const [x, y] of AH.BEDS) {
    for (const p of hollow6.platforms) assert.ok(p.x - 8 > x + 24 || p.x + p.w + 8 < x - 24 || p.y - 8 > y + 10 || p.y + 16 < y - 56, `the bed at ${x},${y} is behind the balcony at ${p.x}`);
    for (const s of AH.STRINGS) for (const lx of s.xs) {
      const u = (lx - s.a[0]) / (s.b[0] - s.a[0]);
      const ly = s.a[1] + (s.b[1] - s.a[1]) * u + s.sag * 4 * u * (1 - u);
      assert.ok(Math.abs(lx - x) > 30 || ly + 36 < y - 50, `the lantern at ${lx} hangs over the bed at ${x}`);
    }
  }
  for (const t of [AH.HEART, AH.KNOT, AH.WEST, AH.EAST, AH.BOWER, AH.LAMPER, AH.GAZER, AH.HEIGHTS, AH.SLIPS, AH.CAPS, AH.HOPS, ...AH.STRINGS]) assert.ok(t.life, `the thing at ${t.x} says how it lives`);
  assert.ok(AH.BEDLIFE);
});
