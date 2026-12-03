// Painted Mossy Woods (render/woods/, the 2026-12-02 remake, docs/remakes/mossy-woods.md, "B, Sad Is Catching").
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game
// draws. These hold the woods together: every ledge painted as what it grows from, every climb from a floor to a floor,
// the door rules (the player: "dont fuck up the portal spots"), what the game needs still there (the gecko's twig,
// the gathering spots, the spring, the spirit), and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, DOOR_ROOM, DOOR_CLEAR, OAK_TRUNK, WILLOW_TRUNK } from '../src/render/woods/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.woods;
const L = layoutOf(M);
const floors = [...M.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w })), { x: 0, y: L.GY, w: L.WIDTH }];
const floorUnder = (x, y) => floors.find((f) => f.y === y && x >= f.x && x <= f.x + f.w);
const onFloor = (x, y) => !!floorUnder(x, y);

test('every ledge is painted as what it is, and grows from something', () => {
  assert.equal(M.look.painted, 'woods');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the woods paint their own ledges');
    assert.ok(['branch', 'canopy', 'willowtop', 'limb', 'bridge', 'twig', 'dock'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // a branch or canopy deck crosses its tree's trunk (the ladder up the trunk stops at every one)
  for (const [a, b, y, t] of [...L.BRANCHES, ...L.CANOPIES]) {
    assert.ok(a < t && b > t, `the branch at ${a}-${b} (y ${y}) doesn't grow from the trunk at ${t}`);
    assert.ok(L.LADDERS.some(([x, top, bottom]) => x === t && (top === y || bottom === y)), `the trunk ladder at ${t} doesn't stop at the branch at y ${y}`);
  }
  // the willow's limbs grow from it; its top limb crosses its trunk
  const [wa, wb] = L.WILLOWTOP;
  assert.ok(wa < L.WILLOW.x && wb > L.WILLOW.x, 'the willow top crosses its trunk');
  for (const [a, b] of L.LIMBS) assert.ok(Math.min(Math.abs(a - L.WILLOW.x), Math.abs(b - L.WILLOW.x)) < WILLOW_TRUNK, `the limb at ${a}-${b} grows from the willow`);
  // each rope bridge joins two crowns end to end (no end in the air)
  const crowns = [...L.CANOPIES, L.WILLOWTOP];
  for (const [a, b, y] of L.BRIDGES) {
    assert.ok(crowns.some(([, cb, cy]) => cy === y && Math.abs(cb - a) <= 2), `the bridge at ${a} starts in the air`);
    assert.ok(crowns.some(([ca, , cy]) => cy === y && Math.abs(ca - b) <= 2), `the bridge at ${a} ends in the air`);
  }
});

test('every climb starts on a floor and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air at ${r.bottom}`);
  }
});

// (2026-12-02, the player: "dont fuck up the portal spots")
test('the door rules: every door on a floor with room, nothing crowding its doorway, never inside a trunk', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const f = floorUnder(p.x, y);
    assert.ok(f, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const edgeW = p.x < DOOR_ROOM, edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - f.x >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - f.x})`);
    if (!edgeE) assert.ok(f.x + f.w - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${f.x + f.w - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && Math.abs((q.y ?? L.GY) - y) < 100) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
    for (const s of M.springs ?? []) if (s.y === y) assert.ok(Math.abs(s.x - p.x) >= 120, `the spring crowds the ${p.id} door`);
    for (const o of L.OAKS) assert.ok(Math.abs(o.x - p.x) >= OAK_TRUNK * o.s + 30, `the ${p.id} door is inside the tree at ${o.x}`);
    assert.ok(Math.abs(L.WILLOW.x - p.x) >= WILLOW_TRUNK + 30, `the ${p.id} door is inside the willow`);
    for (const [a, b, ty] of [L.TWIG]) assert.ok(!(p.x > a - 40 && p.x < b + 40 && Math.abs(ty - y) < 80), `the gecko's twig crowds the ${p.id} door`);
  }
});

test('the doors are painted root arches, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['east', 'glade', 'manor', 'west']);
  for (const p of M.portals) {
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind === 'rootarch', `${p.id} is a painted root arch`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'woods', `${p.to}'s ${p.toPortal} leads back to the woods`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the woods' ${p.id}`);
  }
  // the side ways up in the canopy, the roads along the floor
  assert.equal(M.portals.find((p) => p.id === 'manor').y, L.CANOPIES[0][2]);
  assert.equal(M.portals.find((p) => p.id === 'glade').y, L.CANOPIES[1][2]);
  for (const id of ['west', 'east']) assert.equal(M.portals.find((p) => p.id === id).y, L.GY);
});

test('what the game needs here survived the remake', () => {
  // the gecko suns itself high on its twig, past the east crown
  const find = M.finds.find((f) => f.mount === 'gecko');
  assert.ok(find && L.TWIG && find.x >= L.TWIG[0] && find.x <= L.TWIG[1] && find.y === L.TWIG[2], 'the gecko is on its twig');
  assert.ok(find.y < L.GY - 400, 'the gecko is high up');
  assert.ok(L.TWIG[0] > L.CANOPIES[1][1], 'the twig is past the east crown, half hidden');
  // every gathering spot on a floor; the spring, the lamps, the spirit
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.deepEqual(M.nodes.map((n) => n.kind).sort(), ['herb', 'herb', 'fiber', 'honey', 'ore', 'wood', 'wood'].sort());
  for (const s of M.springs) assert.ok(onFloor(s.x, s.y), 'the spring is on the floor');
  assert.ok(M.spirit && M.lamps.length >= 3);
  // the jars hang just under a crown
  for (const j of L.JARS) assert.ok([...L.CANOPIES, L.WILLOWTOP].some(([a, b, y]) => j.x > a && j.x < b && j.y > y && j.y < y + 40), `the jar at ${j.x} hangs from nothing`);
  // the spawn rule makes monsters on every floor kind, at least as many per screen as before (1800 wide, 13 spots)
  assert.ok(M.spawns.length / L.WIDTH >= 13 / 1800, `only ${M.spawns.length} monsters`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
});

test('nothing in the woods overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/woods/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/woods/${f}`, import.meta.url), 'utf8');
    for (const n of ['560', '2240', '1400', '2470', '2562', '1700']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

// (2026-12-02, the player: "animation gets weird here when player gets close find out why so it doesnt happen again":
// the tears fell at `time * (a speed that grew with the sob)`, so every change in the sob made every tear jump, and
// the face jittered over still bark.) Stepped frame by frame at 60 fps through several sobs: nothing visible jumps.
test("the willow's crying moves smoothly: no tear, sob or shudder ever jumps between frames", async () => {
  const { willowStep, TEAR_SLOTS } = await import('../src/render/woods/index.js');
  const st = {};
  let prev = null;
  for (let f = 0; f < 60 * 40; f++) {
    const t = 1000 + f / 60;
    willowStep(st, t);
    const now = { sob: st.sob, shake: st.shake, drops: st.drops.map((d) => ({ ...d })) };
    if (prev) {
      assert.ok(Math.abs(now.sob - prev.sob) < 0.12, `the sob jumps at ${t.toFixed(2)}s`);
      assert.ok(Math.abs(now.shake - prev.shake) < 0.5, `the shudder jumps at ${t.toFixed(2)}s`);
      assert.equal(now.drops.length, TEAR_SLOTS * 2, 'a fixed set of tear slots');
      for (const [i, d] of now.drops.entries()) {
        const p = prev.drops[i];
        if (d.a > 0.1 && p.a > 0.1) assert.ok(Math.abs(d.u - p.u) < 0.03, `a tear jumps at ${t.toFixed(2)}s (${p.u.toFixed(3)} to ${d.u.toFixed(3)})`);
        assert.ok(Math.abs(d.a - p.a) < 0.3, `a tear pops in or out at ${t.toFixed(2)}s`);
      }
    }
    prev = now;
  }
});
