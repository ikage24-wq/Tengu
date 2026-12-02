// Painted Sprout Village (render/sproutvillage/) stays in step with its map (data/maps.js sprout): the painted ground
// is the ground you walk on, each painted door, stove, bench, machine and lamp stands where the game has it, and the
// watchtower's and windmill's decks are where you land. (2026-12-02: the painting kept the square's old end after the
// square grew, and the wall stopped short of the ramp.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { GROUND, WIDTH, SQUARE, BRIDGE, RIVER } from '../src/render/sproutvillage/ground.js';
import { PLACES, LAMPS, CUSHIONS } from '../src/render/sproutvillage/layout.js';
import { ESCORTS } from '../src/world/escort.js';
import { MILL, FOUNTAIN, TOWER } from '../src/render/sproutvillage/buildings.js';

const M = MAPS.sprout;
const door = (id) => M.portals.find((p) => p.id === id)?.x;

test('the painted ground is the map ground', () => {
  assert.deepEqual(GROUND, M.terrain);
  assert.equal(WIDTH, M.width);
  assert.deepEqual(SQUARE, [M.terrain[5][0], M.terrain[6][0], M.terrain[7][0], M.terrain[8][0]]);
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
  assert.deepEqual(LAMPS, M.lamps.filter((l) => l.y > 380).map((l) => l.x));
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
