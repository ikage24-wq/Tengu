// Painted Sprout Village (render/sproutvillage/) stays in step with its map (data/maps.js sprout): the painted ground
// is the ground you walk on, each painted door, stove, bench, machine and lamp stands where the game has it, and the
// watchtower's and windmill's decks are where you land. (2026-12-02: the painting kept the square's old end after the
// square grew, and the wall stopped short of the ramp. 2026-12-16: laid out afresh on its hill, with the way over the
// roofs and the flour line.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { GROUND, WIDTH, SQUARE, BRIDGE, RIVER } from '../src/render/sproutvillage/ground.js';
import { PLACES, LAMPS, CUSHIONS, CELLARS, DECK, PLANKS, PORCH, HOIST, LINE, TREES, TREE_REACH, LINE_POSTS, groundY } from '../src/render/sproutvillage/layout.js';
import { groundAt } from '../src/world/physics.js';
import { ESCORTS } from '../src/world/escort.js';
import { MILL, FOUNTAIN, TOWER } from '../src/render/sproutvillage/buildings.js';

const M = MAPS.sprout;
const door = (id) => M.portals.find((p) => p.id === id)?.x;

test('the painted ground is the map ground', () => {
  assert.deepEqual(GROUND, M.terrain);
  assert.equal(WIDTH, M.width);
  assert.equal(groundY(SQUARE[0]), groundY(SQUARE[1]));
  assert.ok(SQUARE.every((x) => M.terrain.some((t) => t[0] === x)), 'the square begins and ends where its flat does');
  for (let x = 0; x <= WIDTH; x += 13) assert.ok(Math.abs(groundY(x) - groundAt(M, x)) < 0.01, `the ground at ${x}`);
  assert.deepEqual(RIVER, [M.water[0].x1, M.water[0].x2]);
  const br = M.platforms.find((p) => p.walkOn);
  assert.deepEqual(BRIDGE, [br.x, br.x + br.w]);
});

test('every painted door, stove, bench, machine and lamp stands where the game has it', () => {
  assert.equal(PLACES.palace, door('palace'));
  assert.equal(PLACES.arch, door('dawnpalace'));
  assert.equal(PLACES.road, door('coin'));
  assert.equal(PLACES.market, door('garden'));
  assert.equal(PLACES.east, door('east'));
  assert.equal(PLACES.bakery, SWEETHEARTS.poppy.house);
  assert.equal(PLACES.stove, M.stove);
  assert.equal(PLACES.shed, M.bench);
  assert.equal(PLACES.gacha, M.gacha);
  assert.equal(PLACES.fountain, M.fountain);
  assert.equal(FOUNTAIN.x, M.fountain);
  assert.equal(PLACES.mill, MILL.x);
  assert.equal(PLACES.tower, TOWER.x);
  assert.deepEqual(LAMPS, M.lamps.slice(2).filter((l) => !l.always).map((l) => l.x));
  // each shopkeeper at their own stall
  const at = (id) => M.npcs.find((n) => n.id === id)?.x;
  assert.equal(at('lulu'), PLACES.lulu);
  assert.equal(at('pip'), PLACES.pip);
});

test('the windmill balcony and the watchtower deck are where you land', () => {
  const bal = M.platforms.find((p) => p.y === MILL.balcony);
  assert.ok(bal && Math.abs(bal.x + bal.w / 2 - MILL.x) <= 2, 'the balcony round the windmill');
  const deck = M.platforms.find((p) => p.y === TOWER.deck);
  assert.ok(deck && Math.abs(deck.x + deck.w / 2 - TOWER.x) <= 2, 'the deck on the watchtower');
});

test('the little Mochi from chapter 1 goes home to its painted cushion by Mira', () => {
  const home = ESCORTS.story_1_baby.home;
  assert.equal(home.map, 'sprout');
  assert.ok(CUSHIONS.some(([x]) => x === home.x), 'a cushion is painted where it sleeps');
  const mira = M.npcs.find((n) => n.id === 'mira');
  assert.ok(Math.abs(home.x - mira.x) < 80, 'by Mira');
});

test('it is easy to run: no slope steeper than a gentle ramp, and every house stands on the flat', () => {
  const T = M.terrain;
  for (let i = 1; i < T.length; i++) {
    const k = Math.abs((T[i][1] - T[i - 1][1]) / Math.max(1, T[i][0] - T[i - 1][0]));
    const inStream = T[i][0] > RIVER[0] && T[i - 1][0] < RIVER[1];
    assert.ok(inStream || k <= 0.65, `the slope at ${T[i][0]}`);
  }
  for (const id of ['arch', 'kiosk', 'road', 'farm', 'bakery', 'gacha', 'lulu', 'pip', 'mill', 'stove', 'fountain', 'board', 'shed', 'malvina', 'market', 'lodge']) {
    assert.equal(groundY(PLACES[id] - 40), groundY(PLACES[id] + 30), `${id} stands level`);
  }
  for (const p of M.portals) assert.ok(Math.abs(p.y - groundY(p.x)) < 2, `${p.id}'s door is on the ground`);
});

test('the way over the roofs is all one deck, reached by the hoist, and the rope ride comes down on it', () => {
  assert.equal(DECK.y, PLANKS.y);
  assert.equal(PLANKS.y, PORCH.y);
  assert.equal(PLANKS.x + PLANKS.w, DECK.x);
  assert.equal(PORCH.x + PORCH.w, PLANKS.x);
  assert.equal(HOIST.top, DECK.y);
  assert.equal(HOIST.bottom, groundY(HOIST.x));
  assert.ok(HOIST.x > DECK.x && HOIST.x < DECK.x + DECK.w);
  // the line: grabbed from the mill's balcony, let go over the bakery's deck, clear of every roof and crown on the way
  assert.equal(LINE.y1 + LINE.hang, MILL.balcony);
  assert.equal(LINE.y2 + LINE.hang, DECK.y);
  assert.ok(LINE.x2 > DECK.x && LINE.x2 < DECK.x + DECK.w);
  const rideY = (x) => LINE.y1 + LINE.hang + ((LINE.y2 - LINE.y1) * (x - LINE.x1)) / (LINE.x2 - LINE.x1);
  for (const [x, s] of TREES) for (const dx of [-1, 0, 1]) {
    const tx = x + dx * TREE_REACH * s * 0.6;
    if (tx > DECK.x + DECK.w && tx < LINE.x1) assert.ok(groundY(x) - 190 * s > rideY(tx), `the blossom at ${x} clear of the ride`);
  }
  for (const id of ['lulu', 'pip', 'gacha']) assert.ok(groundY(PLACES[id]) - 112 > rideY(PLACES[id]), `${id} clear of the ride`); // (your toes may brush the sprout on the capsule machine)
  // its posts stand in the gaps between the stalls
  for (const x of LINE_POSTS) for (const id of ['gacha', 'lulu', 'pip']) assert.ok(Math.abs(x - PLACES[id]) > 50, `the post at ${x} clear of ${id}`);
});

test('each cellar lies under a shelf, none running into the next or under the stream', () => {
  const C = [...CELLARS].sort((a, b) => a.x - b.x);
  C.forEach((c, i) => {
    const [a, b] = [c.x - c.w / 2, c.x + c.w / 2];
    assert.ok(Math.max(...[a, c.x, b].map(groundY)) - Math.min(...[a, c.x, b].map(groundY)) < 22, `${c.id} under level ground`);
    assert.ok(b < RIVER[0] || a > RIVER[1], `${c.id} clear of the stream`);
    if (i) assert.ok(a - (C[i - 1].x + C[i - 1].w / 2) > 30, `${c.id} clear of ${C[i - 1].id}`);
  });
});
