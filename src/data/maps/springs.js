import { SPOT } from '../gathering.js';

// Serpent Springs (remade from scratch 2026-12-07 from the player's pick "B", No Rent; docs/remakes/serpent-springs.md):
// painted (render/serpentsprings/, `painted: 'serpentsprings'`), tall, zones by height. Grandma's bathhouse is the
// whole map: a tower of bath floors beside the waterfall. The Lamias moved in years ago and do not pay rent (Marlo
// has asked: his notices are piled at the front door, and their answer is written on one, "no ♥"). The Hot Spring
// Pools on the ground: you come in from the Crystal Cave's tunnel, past the leaky valve of the serpent standpipe
// (Grandma's plumbing; its steam lifts you to the roof, Up to ride it), into the front hall (the desk and its bell,
// Grandma's prices, the gift shop), and east of the tower the quiet hot pool you fish in and the falls, with the rose
// arch into Lilith's Rose Grotto behind them. The Bath Floors: the small baths (every tub OCCUPIED), the games room
// (ping-pong, STAFF ONLY: "we are the staff now"), the sauna and the fruit milk. The Grand Bath on the roof, the
// standpipe's serpent head for its tap; a plank bridge goes on behind the falls to the cliff, whose ledges carry the
// Candy Volcano road and Lilith's rose ledge. The Snowmelt Top: the falls' brook and the road up to Frozen Peak.
export default {
  id: 'springs', name: 'Serpent Springs', theme: 'springs', town: 'grove', world: { x: 256, y: 40 }, perSpawn: 3,
  width: 2400, height: 2120, groundY: 2040,
  // (what's underfoot (audio/listen.js groundOf): stone, but the bathhouse's decks, the plank bridge and the jetty are wood and the top is snow)
  underfoot: { deck: 'wood', plank: 'wood', jetty: 'wood', top: 'snow' },
  look: { painted: 'serpentsprings', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#7cc6d6', '#c4e6e6', '#fff0e2'], far: '#8cbcc6', mid: '#a4d4cc', midTrim: '#7cbcb0', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky pales toward the Peak's snow)
  zones: [
    { name: 'Hot Spring Pools', from: Infinity, color: '#e0705a' },
    { name: 'Bath Floors', from: 1880, color: '#d8a050' },
    { name: 'The Grand Bath', from: 920, color: '#4fb0d8', look: { sky: ['#9fd8e8', '#cfeef0', '#fff4ea'] } },
    { name: 'Snowmelt Top', from: 580, color: '#8a86b0', look: { sky: ['#c8c4e0', '#e4e0f0', '#fff4f0'] } },
  ],
  // The yard, the quiet hot pool's bed sunk in it. (`noWade`: the Lamias turn at its banks, so the jetty is a quiet
  // place to fish.)
  terrain: [[0, 2040], [1400, 2040], [1424, 2080], [1576, 2080], [1600, 2040], [2400, 2040]],
  water: [{ x1: 1404, x2: 1596, y: 2050, kind: 'onsen', noWade: true }],
  // The bathhouse's floors (`room`: what stands on each), its roof with the Grand Bath (`basin`: the bath's stretch,
  // the dry deck either side; its west end is the valve balcony the steam lift lands on); the plank bridge behind
  // the falls; the cliff's ledges growing out of the east wall (`rose`: Lilith's, no other monster on it); the snowy
  // top the falls pour off; the fishing jetty.
  platforms: [
    { x: 520, y: 1720, w: 800, bare: true, art: 'deck', room: 'tubs' },
    { x: 520, y: 1400, w: 800, bare: true, art: 'deck', room: 'games' },
    { x: 520, y: 1080, w: 800, bare: true, art: 'deck', room: 'sauna' },
    { x: 400, y: 760, w: 920, bare: true, art: 'roof', basin: [700, 1200] },
    { x: 1320, y: 760, w: 520, bare: true, art: 'plank' },
    { x: 1840, y: 760, w: 560, bare: true, art: 'ledge', wall: 'east' },
    { x: 1900, y: 1080, w: 500, bare: true, art: 'ledge', wall: 'east', rose: true, noSpawn: true },
    { x: 1980, y: 1400, w: 420, bare: true, art: 'ledge', wall: 'east' },
    { x: 1930, y: 1720, w: 470, bare: true, art: 'ledge', wall: 'east' },
    { x: 1820, y: 400, w: 580, bare: true, art: 'top', wall: 'east' },
    { x: 1400, y: 2040, w: 84, bare: true, art: 'jetty', walkOn: true, noSpawn: true },
  ],
  // The bamboo ladders: up the bathhouse floor by floor, end to end (so you walk every floor), and up the cliff.
  ropes: [
    { x: 1260, top: 1720, bottom: 2040, ladder: true }, { x: 620, top: 1400, bottom: 1720, ladder: true },
    { x: 1260, top: 1080, bottom: 1400, ladder: true }, { x: 620, top: 760, bottom: 1080, ladder: true },
    { x: 2200, top: 1720, bottom: 2040, ladder: true }, { x: 2010, top: 1400, bottom: 1720, ladder: true },
    { x: 2110, top: 1080, bottom: 1400, ladder: true }, { x: 1960, top: 760, bottom: 1080, ladder: true },
    { x: 2100, top: 400, bottom: 760, ladder: true },
  ],
  // The leaky valve at the standpipe's foot: its steam rises straight up the tower's west wall to the valve balcony
  // on the roof (Up to ride it).
  updrafts: [{ x: 440, w: 50, top: 720, bottom: 2040, kind: 'boiler' }],
  // The painted scenery (render/serpentsprings/), each a thing the studio's Layout tool picks and drags: the serpent
  // standpipe, the falls, and room by room what the Lamias live among.
  scenery: [
    { kind: 'pipe', x: 500 },
    { kind: 'falls', x: 1760, w: 120 },
    { kind: 'sign', say: 'valve', x: 376 },
    { kind: 'frontdoor', x: 586 },
    { kind: 'desk', x: 760 },
    { kind: 'prices', x: 900 },
    { kind: 'shop', x: 1080 },
    { kind: 'tub', n: 1, x: 800, y: 1720 },
    { kind: 'tub', n: 2, x: 1040, y: 1720 },
    { kind: 'basket', x: 920, y: 1720 },
    { kind: 'line', x: 920, y: 1720 },
    { kind: 'buckets', x: 1170, y: 1720 },
    { kind: 'cubbies', x: 760, y: 1400 },
    { kind: 'pingpong', x: 940, y: 1400 },
    { kind: 'staff', x: 1130, y: 1400 },
    { kind: 'scale', x: 740, y: 1080 },
    { kind: 'sauna', x: 900, y: 1080 },
    { kind: 'milk', x: 1090, y: 1080 },
    { kind: 'sign', say: 'grand', x: 552, y: 760 },
    { kind: 'tray', x: 950, y: 760 },
    { kind: 'chimney', x: 1262, y: 760 },
    { kind: 'trellis', x: 2310, y: 1080 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Lamias in the yard and on every
  // bath floor, Bath Hamsters scurrying among them, hamsters alone up on the snowy top; none in the steam lift or
  // at the rose arch (`quiet`), none on Lilith's ledge.
  spawnRule: {
    monsters: 22,
    ground: 5,
    quiet: [[440, 2040, 70], [440, 760, 70], [1760, 2040, 100]],
    zones: [
      { name: 'Hot Spring Pools', mobs: ['lamiatrainee', 'lamia', 'shade'] },
      { name: 'Bath Floors', from: 1880, mobs: ['lamia', 'shade', 'saunalamia'] },
      { name: 'The Grand Bath', from: 920, mobs: ['lamia', 'lamiamanager', 'shade'] },
      { name: 'Snowmelt Top', from: 580, mobs: ['shade'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/serpentsprings/layout.js sourcesOf): bamboo at the foot of the cave mountain's
  // bluff, lotus on the fishing pool's bank and in a seep on a cliff ledge, steam ginger in the warm mist by the
  // falls and on a ledge, a mining rock up on the snowy top.
  nodes: [
    { ...SPOT.wood(3), x: 250, y: 2040 }, { ...SPOT.fiber(3), x: 1650, y: 2040 }, { ...SPOT.fiber(3), x: 2330, y: 1720 },
    { ...SPOT.herb(3, 'steam_ginger'), x: 1930, y: 2040 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2290, y: 760 }, { ...SPOT.ore(3), x: 1960, y: 400 },
  ],
  portals: [
    { id: 'west', x: 60, y: 2040, to: 'cave', toPortal: 'springs', label: 'Crystal Cave', way: true, signed: true, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'cave', light: '#d8c8ff' } },
    { id: 'east', x: 2340, y: 400, to: 'peak', toPortal: 'west', label: 'Frozen Peak', way: true, signed: true, wipe: ['#a6c6ff', '#ffffff'], art: { kind: 'peak', light: '#eef6ff' } },
    // The way to the Clockwork Carnival's road and the Candy Volcano (the Sugar Trail).
    { id: 'volcano', x: 2330, y: 1400, to: 'sugar_trail', toPortal: 'west', label: 'Candy Volcano', way: true, signed: true, wipe: ['#ff9ec4', '#fff0c8'], art: { kind: 'candy', light: '#ffd0e0' } },
    // The Rose Grotto is through the rose arch behind the waterfall.
    { id: 'grotto', x: 1760, y: 2040, to: 'grotto', toPortal: 'west', label: 'Rose Grotto', mouth: 29, labelAt: 140, art: { kind: 'grotto', light: '#ffb8d0' } },
  ],
  npcs: [],
  // Paper lanterns hung from the bath floors' ceilings, mineral-stone lanterns in the yard and on the cliff.
  lamps: [
    { x: 690, y: 1800, c: '#ffd8a0', art: 'paper' }, { x: 1190, y: 1800, c: '#ffd8a0', art: 'paper' },
    { x: 700, y: 1480, c: '#ffd8a0', art: 'paper' }, { x: 1160, y: 1480, c: '#ffd8a0', art: 'paper' },
    { x: 840, y: 1160, c: '#ffd8a0', art: 'paper' }, { x: 1200, y: 1160, c: '#ffd8a0', art: 'paper' },
    { x: 680, y: 840, c: '#ffd8a0', art: 'paper' }, { x: 1010, y: 840, c: '#ffd8a0', art: 'paper' },
    { x: 322, y: 2004, c: '#ffe6b8', art: 'stone' }, { x: 2330, y: 2004, c: '#ffe6b8', art: 'stone' },
    { x: 2062, y: 1364, c: '#ffe6b8', art: 'stone' }, { x: 2180, y: 724, c: '#ffe6b8', art: 'stone' },
    { x: 1968, y: 364, c: '#ffe6b8', art: 'stone' },
  ],
  spirit: { x: 1560, y: 620 },
  habitats: { lamia: { naps: true, home: { x: 950, y: 760 } }, shade: { play: true } },
};
