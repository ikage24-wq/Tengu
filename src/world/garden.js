// Your Mochi Garden (docs/design/mochi.md, step 4): a garden of your own where your Mochi live, built like your
// island (world/home.js): its map is made fresh each time you arrive from the garden's own record, and it's yours
// alone (no bots, no passers-by; friends come visiting: net/visit.js). Shared by every character in the world file, as
// the island is.
//
//   char.garden = { back: { map, x } (where the Mochi Bell takes you back to), mochi: [records]
//                   (data/mochi-raise.js), eggs: [{ seed }], unlocked: { dawn, dusk } }
//
// "Mind the Edge" (remade from scratch 2026-12-07): the garden floats. Its shape is world/garden-shape.js, one list
// read by the map, the Mochi and the painting (render/skygarden/): the Cloud Lift down to the Mochi Market, the rope
// bridge over the net, the home island (the nursery, the egg nest, the open meadow, the playground), the crater lake
// spilling off the edge into the rain-cloud pool, the Lookout up the beanstalk, the cloud steps to the Perch.

import { MAPS } from '../data/maps.js';
import { RACE_STAGES, RANK_ORDER } from '../data/mochi-race.js';
import { SPOTS } from '../data/fishing.js';
import { HOME_POND_POOL } from '../data/home.js';
import { seedGarden, syncGarden, mendGarden } from './garden-layout.js';
import { groundAt } from './physics.js';
import { SKY, DOCK, BRIDGE, NETS, LAKE, JETTY, LOOKOUT, STALK, GLIDE, POOL, SPRAY, STEPS, PERCH, NURSERY, NEST, FALLS, skyTerrain } from './garden-shape.js';
// (The way in is through the Mochi Market.)
import './market.js';
const NEST_KINAKO = NEST.x1 + 26;

// The garden's map, for the garden `g` (its unlocked areas).
export function gardenMap(g = {}) {
  const { W: width, TOP } = SKY;
  const terrain = skyTerrain();
  const platforms = [
    // the rope bridge from the cloud dock to the island (walked straight on; Down + Jump drops you into the net)
    { x: BRIDGE.x0, y: TOP, w: BRIDGE.x1 - BRIDGE.x0, art: 'bridge', walkOn: true, bare: true },
    // the little jetty out over the lake, level with the grass, to fish from
    { x: JETTY.x, y: JETTY.y, w: JETTY.w, art: 'jetty', dock: true, walkOn: true, bare: true },
    // the Lookout, and its glide board jutting out west (level with it: you walk straight on)
    { x: LOOKOUT.x0, y: LOOKOUT.y, w: LOOKOUT.x1 - LOOKOUT.x0, art: 'lookout', bare: true },
    { x: GLIDE.x0, y: GLIDE.y, w: GLIDE.x1 - GLIDE.x0, art: 'glide', walkOn: true, bare: true },
    // the cloud steps up to the Perch (every other one drifting)
    ...STEPS.map((s) => ({ x: s.x, y: s.y, w: s.w, art: 'cloudstep', bare: true, ...(s.dx ? { drift: { dx: s.dx, period: s.period } } : {}) })),
    { x: PERCH.x0, y: PERCH.y, w: PERCH.x1 - PERCH.x0, art: 'perch', bare: true },
  ];
  // the beanstalk up to the Lookout
  const ropes = [{ x: STALK.x, top: STALK.top, bottom: STALK.bottom, art: 'beanstalk' }];
  // the net bounces you back up through the bridge; the falls' spray lifts you out of the pool
  // (the whole net bounces you, wherever you land in it: a wide spring over its sagging width)
  const springs = [{ x: NETS.bounce, y: SKY.NET, sag: SKY.SAG + 4, w: NETS.x1 - NETS.x0 - 24, up: NETS.up, kind: 'net' }];
  const updrafts = [{ x: SPRAY.x, w: SPRAY.w, top: SPRAY.top, bottom: SPRAY.bottom, kind: 'spray' }];
  const spots = [{ x: JETTY.x + JETTY.w - 14, y: JETTY.y, face: 1, bx: JETTY.x + JETTY.w + 70, by: LAKE.water + 2, tier: 1, pool: HOME_POND_POOL }];
  const map = {
    id: 'garden', name: 'Mochi Garden', theme: 'town', isTown: true, private: true, garden: true, town: 'sprout',
    width, height: SKY.H, groundY: SKY.RIM,
    // (what's underfoot (audio/listen.js groundOf): the island and the Lookout are grass, the bridge, jetty and glide
    // board wood, the cloud steps and the Perch cloud; snow on a snowy day)
    underfoot: { floor: 'grass', ledge: 'grass', bridge: 'wood', jetty: 'wood', glide: 'wood', cloudstep: 'cloud', perch: 'cloud' },
    // The garden's own data (the crop bed). (The sweet kitchen is the nursery's hearth now.)
    gardenData: g,
    look: { painted: 'skygarden', floor: 'painted', ropes: 'painted', plant: true, props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#9fd4f2', '#cfe9f6', '#fff4e6'], far: '#bfe0f0', mid: '#d6ecf2', midTrim: '#b8d8e6', portal: 'mochi', propKeep: 1 },
    // (No birds or butterflies: the Garden's life is your Mochi.)
    cottages: [],
    terrain, platforms, ropes, springs, updrafts,
    water: [
      { x1: LAKE.x1, x2: LAKE.x2, y: LAKE.water, kind: 'skylake', lilies: false, reeds: false },
      { x1: POOL.x1, x2: POOL.x2, y: POOL.water, kind: 'cloudpool', lilies: false, reeds: false },
    ],
    nodes: [],
    zonesBy: 'x',
    zones: [
      { name: 'The Cloud Lift', from: 0, color: '#c8b8f0' },
      { name: 'Home Meadow', from: BRIDGE.x1, color: '#ff9ec0' },
      { name: 'The Playground', from: 2380, color: '#9fd87a' },
      { name: 'Crater Lake', from: LAKE.x1, color: '#6fc8e0' },
      { name: 'Rain-Cloud Pool', from: FALLS.x + 20, color: '#a8c8f0' },
    ],
    // The garden's pieces: the nursery is fixed (render/garden.js draws it, and its room inside matches); everything
    // else the island is made of is painted (render/skygarden/). The rest - the fences, the lantern string, the
    // mailbox, the vegetable patch, the flower beds, the well, the lantern, the see-saw, the trees, the toy box, the
    // slide, the mushroom - are the garden's own pieces, set out where you like in Decorate (world/garden-layout.js
    // puts them in `townPieces`: syncGarden).
    fixedPieces: [['mg_nursery', NURSERY]],
    townPieces: [],
    portals: [
      // The Cloud Lift down to the Mochi Market (and where the Mochi Bell sets you down), and the nursery's door.
      // (the lift is painted whole, basket, balloon and its own sign: render/skygarden; no stock gateway)
      { id: 'gate', x: DOCK.gate, y: TOP, to: 'mochi_market', toPortal: 'garden', label: 'Mochi Market', way: true, signed: true, labelAt: 104, wipe: ['#ffc6dd', '#fff6e6'] },
      { id: 'start', x: DOCK.start, y: TOP, hidden: true },
      { id: 'nursery', x: NURSERY, y: TOP, to: 'garden_in', toPortal: 'door', label: 'Nursery', door: true },
    ],
    // (The lift's lamp, the nursery's door, the Lookout's lantern; the pieces' own lamps are added: syncGarden.)
    fixedLamps: [{ x: DOCK.gate + 18, y: TOP - 42, c: '#ffd6a0' }, { x: NURSERY, y: TOP - 34, c: '#ffd27a' }, { x: LOOKOUT.x1 - 83, y: LOOKOUT.y - 38, c: '#ffd6a0' }],
    lamps: [],
    // (Kinako keeps shop in the Mochi Market now; she is only here in a friend's garden, by the
    // nest, to take the presents you leave them: refreshGarden.)
    npcs: [],
    spawns: [],
    deco: [],
  };
  return { map, spots };
}

// The nursery inside: one cosy room under the dome (render/garden.js): the hearth where the eggs
// rest in their mortars, little basket beds for the Mochi, a round window, a rug, a toy shelf.
export function gardenInside() {
  return {
    id: 'garden_in', name: 'The Nursery', theme: 'town', isTown: true, private: true, garden: true, indoor: true, town: 'sprout',
    // The sweet kitchen is the hearth: you cook at the kettle on its hearthstone (ui/cooking.js), and
    // the room draws its own fire and steam (`ownStove`: no town stove set down in front of it).
    stove: 250, ownStove: true,
    width: 760, height: 400, groundY: 360,
    look: { ceiling: true, floor: 'painted', sky: ['#ffe8e0', '#fff2ea', '#fff8f2'], material: 'parquet', propKeep: 1, critters: [] },
    cottages: [],
    terrain: [[0, 360], [760, 360]],
    platforms: [],
    ropes: [],
    townPieces: [['mg_nurseryroom', 380]],
    portals: [{ id: 'door', x: 80, y: 360, to: 'garden', toPortal: 'nursery', label: 'Outside', door: true }, { id: 'start', x: 80, y: 360, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [{ x: 300, y: 140, c: '#ffd27a' }, { x: 560, y: 160, c: '#ffd27a' }],
  };
}

// Puts the garden (and the nursery) into the map list, with its fishing spot. A visitor's `guest`
// is the friend whose garden it is (net/visit.js).
export function refreshGarden(char, guest = null) {
  const owner = guest ?? char;
  const { map, spots } = gardenMap(owner.garden ?? {});
  // (A garden gets its own pieces the first time, where they always stood: world/garden-layout.js;
  // none of them ever goes missing. A piece a save was made carrying is back already: createWorld.)
  seedGarden(owner.garden, (x) => groundAt(map, x));
  if (!guest) mendGarden(char);
  syncGarden(map, owner);
  MAPS.garden = map;
  MAPS.garden_in = gardenInside();
  // The nursery's trophy shelf: a cup for each course won, in its best rank's metal.
  MAPS.garden_in.trophies = trophiesOf(owner);
  MAPS.garden_in.showCup = showCupOf(owner);
  MAPS.garden_in.sumoCup = sumoCupOf(owner);
  if (guest) {
    map.guestOf = guest;
    // Kinako by the nest, minding your friend's garden: leave them an egg or some sweets.
    map.npcs = [{ id: 'kinako', x: NEST_KINAKO }];
    MAPS.garden_in.guestOf = guest;
    map.name = `${guest.name}'s Mochi Garden`;
    MAPS.garden_in.name = `${guest.name}'s Nursery`;
  }
  SPOTS.garden = spots;
  return map;
}
refreshGarden({});

export const hasGarden = (char) => Boolean(char.garden);

// The best rank of the Mochi Show `char` has won (world/mochi-show.js), or null: its cup stands at the
// end of the trophy shelf.
export function showCupOf(char) {
  return ['master', 'challenge', 'beginner'].find((r) => char.showWins?.[r]) ?? null;
}
// The best rank of Mochi Sumo `char` has been champion at (world/mochi-sumo.js), or null: its cup
// stands beside the show's.
export function sumoCupOf(char) {
  return ['master', 'challenge', 'beginner'].find((r) => char.sumoWins?.[r]) ?? null;
}
// Each race course and the best rank `char` has won it at (null if not yet), in the board's order.
export function trophiesOf(char) {
  const wins = char.raceWins ?? {};
  return Object.keys(RACE_STAGES).map((id) => ({ id, rank: [...RANK_ORDER].reverse().find((r) => wins[`${id}|${r}`]) ?? null }));
}

// The first time you walk in: the garden is yours, with two eggs waiting by the egg stall and a Mochi
// Bell to ring you back here from anywhere. Returns true if it was new.
export function grantGarden(char, seed = Date.now()) {
  if (char.garden) return false;
  char.garden = { back: null, mochi: [], eggs: [{ seed: Math.floor(seed % 1e9) }, { seed: Math.floor((seed * 7 + 13) % 1e9) }], unlocked: {} };
  return true;
}
