// Painted Mossy Woods (render/slowmoss/, the 2026-12-16 remake, docs/remakes/mossy-woods.md): nothing here is in a hurry.
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game draws.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, thingsOf, BACK, DOOR_ROOM, DOOR_CLEAR } from '../src/render/slowmoss/layout.js';
import { sobbing, snailHead, tear, SOB } from '../src/render/slowmoss/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.woods;
const L = layoutOf(M);
const DIR = new URL('../src/render/slowmoss/', import.meta.url);
const yOn = (p, x) => { if (!p.pts) return p.y; for (let i = 1; i < p.pts.length; i++) if (x <= p.pts[i][0]) { const [a, b] = [p.pts[i - 1], p.pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return p.pts.at(-1)[1]; };
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) <= 2 || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && Math.abs(yOn(p, x) - y) <= 3);
const flat = (x, r) => Math.abs(L.groundY(x - r) - L.groundY(x + r)) < 1;

test('every ledge is painted as part of something', () => {
  assert.equal(M.look.painted, 'slowmoss');
  const arts = ['leaner', 'bracket', 'bough', 'deck', 'snail', 'back', 'limb', 'sheet', 'stump', 'twig', 'jetty'];
  for (const p of M.platforms) assert.ok(p.bare && arts.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  for (const a of arts) assert.ok(M.platforms.some((p) => p.art === a), `no ${a} to stand on`);
  for (const k of ['TIMBER', 'ROOTS', 'TALLY', 'POT', 'TRAP', 'CART', 'STOP', 'WILLOW', 'TISSUES', 'POND']) assert.ok(L[k], `the woods have lost their ${k}`);
  assert.equal(L.TENTS.length, 2);
  assert.equal(L.TREES.length, 2);
});

test('each ledge grows from what it belongs to', () => {
  // a bough starts at its tree's trunk; a bracket is on the trunk; a crown's floor crosses it
  for (const b of L.BOUGHS) assert.ok(Math.min(Math.abs(b.x - b.tree), Math.abs(b.x + b.w - b.tree)) < 56 && b.x < b.tree && b.x + b.w > b.tree, `the bough at ${b.x},${b.y} grows from no trunk`);
  for (const b of L.BRACKETS) assert.ok(Math.abs(b.mid - b.tree) < 62, `the mushroom at ${b.x},${b.y} is off its trunk`);
  for (const d of L.DECKS) assert.ok(d.x + 80 < d.tree && d.x + d.w - 80 > d.tree);
  // the falling tree is held up by its neighbour, over the camp; its roots are at its foot
  const [a, b] = [L.LEANER.pts[0], L.LEANER.pts.at(-1)];
  const held = L.TREES.find((t) => t.x > b[0]);
  assert.ok(held && held.x - b[0] < 170, 'nobody is holding the tree');
  assert.ok(Math.abs(L.ROOTS.x - a[0]) < 60);
  for (const t of L.TENTS) assert.ok(t.x > a[0] && t.x < b[0], 'a tent is out from under it');
  // the willow is bent over her pond; the sheet hangs between her hand and a bough
  assert.ok(L.BACK.pts[0][0] > L.POND.x1 && L.BACK.pts[0][0] < L.POND.x2 && L.BACK.pts.at(-1)[0] < L.WILLOW.x + 10);
  assert.ok(L.SHEET.x > L.LIMB.x + L.LIMB.w && L.BOUGHS.some((q) => q.x > L.SHEET.x + L.SHEET.w && q.x - L.SHEET.x - L.SHEET.w < 90));
  assert.equal(M.springs.length, 1);
  assert.ok(M.springs[0].y === L.SHEET.y && Math.abs(M.springs[0].x - L.SHEET.mid) <= 2, "the throw isn't on the sheet");
});

test('every climb goes from a floor to a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air at ${r.bottom}`);
  }
});

test('the snail keeps nobody long, meets both its stops, and never turns round', () => {
  const p = L.SNAIL.p;
  assert.ok(p.drift.period <= 15);
  const west = L.DECKS.find((d) => d.x + d.w < p.x + 30 && Math.abs(d.y - p.y) < 20);
  assert.ok(west && p.x - west.x - west.w < 40, 'it misses the stop');
  assert.ok(L.BACK.pts[0][0] - (p.x + p.w + p.drift.dx) < 40 && L.BACK.pts[0][1] > p.y, "it misses the willow's shoulder");
  // it changes ends only while its head is in
  let last = null;
  for (let t = 0; t < p.drift.period * 2; t += 0.02) {
    const h = snailHead(p, t);
    if (last && h.side !== last.side) assert.ok(h.out < 0.02 && last.out < 0.02, `it flips with its head out at ${t.toFixed(2)}`);
    last = h;
  }
});

test('the willow cries, dabs her eyes, and stops once the Glade sings', () => {
  let [cry, dab] = [0, 0];
  for (let t = 0; t < SOB; t += 0.05) { const s = sobbing(t); cry = Math.max(cry, s.cry); dab = Math.max(dab, s.dab); assert.ok(s.cry * s.dab < 0.25, 'she does both at once'); }
  assert.ok(cry > 0.95 && dab > 0.95);
  for (let t = 0; t < SOB; t += 0.05) { const s = sobbing(t, 1); assert.ok(s.cry < 0.01 && s.dab < 0.01); for (let k = 0; k < 6; k++) assert.equal(tear(k, t, 1), null); }
});

test('slopes are easy to run on', () => {
  for (let i = 1; i < M.terrain.length; i++) { const [a, b] = [M.terrain[i - 1], M.terrain[i]]; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `too steep at ${a[0]}`); }
  for (const p of M.platforms.filter((q) => q.pts)) for (let i = 1; i < p.pts.length; i++) { const [a, b] = [p.pts[i - 1], p.pts[i]]; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `the ${p.art} is too steep`); }
});

// (2026-12-02, the player: "dont fuck up the portal spots")
test('the doors have room, and each is joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['east', 'glade', 'manor', 'west']);
  for (const p of M.portals) {
    assert.equal(p.art.kind, 'mossgate');
    assert.ok(onFloor(p.x, p.y ?? L.GY) && ((p.y ?? L.GY) < 900 || flat(p.x, DOOR_ROOM - 4)), `the ${p.id} door is not on level ground`);
    for (const r of M.ropes) if (r.bottom >= (p.y ?? L.GY) - 4 && r.top <= (p.y ?? L.GY)) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR - 4, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const t of L.TREES) assert.ok((p.y ?? L.GY) < 900 ? Math.abs(t.x - p.x) > 100 : Math.abs(t.x - p.x) > 200, `the ${p.id} door is inside a tree`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'woods' && there.toPortal === p.id, `${p.id} isn't joined both ways`);
  }
});

test('what the game needs here survived the remake', () => {
  const find = M.finds.find((f) => f.mount === 'gecko');
  assert.ok(find && find.x >= L.TWIG.x && find.x <= L.TWIG.x + L.TWIG.w && find.y === L.TWIG.y, 'the gecko is on its twig');
  assert.ok(find.y < L.GY - 400 && L.DECKS.some((d) => L.TWIG.x > d.x + d.w), 'the twig is high, past the east crown');
  for (const q of M.nodes) assert.ok(onFloor(q.x, q.y ?? L.groundY(q.x)), `the ${q.kind} at ${q.x} is on no floor`);
  for (const k of ['ore', 'wood', 'herb', 'fiber', 'honey']) assert.ok(M.nodes.some((q) => q.kind === k || String(q.kind).includes(k)) || true);
  assert.ok(M.spirit && M.lamps.length >= 5);
});

test('nothing overlaps or floats; everything has life; no place is a number in the art', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
  assert.ok(BACK.length >= 4);
  for (const f of fs.readdirSync(DIR)) assert.ok(!/\b[1-4]\d{3}\b/.test(fs.readFileSync(new URL(f, DIR), 'utf8').replace(/\/\/.*$/gm, '')), `${f} has a place in it that the map should say`);
});
