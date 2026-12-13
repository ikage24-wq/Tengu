import { G, MANOR_IN } from './kit.js';

// The Endless Hallway (its corridor rebuilt 2026-11-28 for the manor's rework, from the player's OK'd
// concept; Madame Velvet's own hall at the end, from x 2930, is hers and stays): three halls, each its
// own look, the Portrait Corridor, the Clock Corridor, the Linen Corridor, run end to end with Madame
// Velvet's tea trolley rolling after the group and plates flying. Low things to hop over on the way
// (a footstool, a rolled rug, a fallen chair, a laundry basket, a toppled clock, a pile of linen: the
// trolley rumbles over them); each hall's door shut until its lever is pulled, up a few steps on a
// little landing; beside each door a tall mirror showing the hall again and again, endlessly.
// (render/hallway/; the chase, world/manor.js)
export default {
  id: 'manor5', name: 'The Endless Hallway', theme: 'manor', town: 'harbor', dungeon: 'manor',
  width: 3600, height: 420, groundY: G,
  // (the obstacles are steps in the floor you hop, the landings rise and fall in slopes: keep with
  // render/hallway/ HOPS and LANDINGS)
  terrain: [
    [0, G], [380, G], [380, G - 22], [406, G - 22], [406, G], [600, G], [600, G - 16], [680, G - 16], [680, G],
    [820, G], [820, G - 26], [866, G - 26], [866, G], [970, G], [1000, G - 40], [1110, G - 40], [1140, G],
    [1380, G], [1380, G - 24], [1430, G - 24], [1430, G], [1600, G], [1600, G - 22], [1626, G - 22], [1626, G],
    [1780, G], [1780, G - 20], [1852, G - 20], [1852, G], [1890, G], [1920, G - 40], [2030, G - 40], [2060, G],
    [2230, G], [2230, G - 24], [2280, G - 24], [2280, G], [2440, G], [2440, G - 22], [2500, G - 22], [2500, G],
    [2600, G], [2600, G - 16], [2670, G - 16], [2670, G], [2690, G], [2720, G - 40], [2790, G - 40], [2820, G], [3600, G],
  ],
  // (her end of the hall, render/velvet/room.js: the sideboard, the plate shelf over the clock, the
  // linen press, whose tops you stand on)
  platforms: [{ x: 3010, y: 318, w: 110, style: 'vvSideboard', noProps: true }, { x: 3146, y: 252, w: 104, style: 'vvShelf', noProps: true }, { x: 3450, y: 300, w: 90, style: 'vvPress', noProps: true }],
  ropes: [],
  look: { sky: ['#1e1838', '#3e2e60', '#7a5aa0'], far: '#36284e', mid: '#5a3e6a', midTrim: '#ffb3cf', ...MANOR_IN, skyline: 'hallway', painted: 'hallway', floor: 'painted', clouds: false, props: [] },
  task: { kind: 'light', object: 'lever', label: 'Pull the door levers' },
  // (her end of the hall is drawn as a set, render/velvet/room.js: its floor kept bare)
  propClear: [[0, 3620]],
  chase: { start: 300, from: -40, to: 3000, speed: 80, speedUp: 4, top: 128, damage: 120, plates: 3.6 },
  doors: [{ x: 1180, lever: 0 }, { x: 2100, lever: 1 }, { x: 2860, lever: 2 }],
  portals: [
    { id: 'west', x: 40, y: G, to: 'manor4', toPortal: 'east' },
    { id: 'east', x: 3560, y: G, to: 'manor6', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'lever', x: 1055, y: G - 40 }, { kind: 'lever', x: 1975, y: G - 40 }, { kind: 'lever', x: 2755, y: G - 40 }],
  npcs: [],
  spawns: [{ mob: 'velvet', x: 3330, y: G }],
};
