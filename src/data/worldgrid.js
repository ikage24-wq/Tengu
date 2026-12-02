// The world map's grid (ui/worldmap.js draws it): seven columns on one 70 px pitch, six rows, each place's stop in a
// cell, each region a block of its own ground colour. A map can put itself on the island from its own data, the
// studio's World map tool writes it (a layout's `world: { col, row }` and `region`), so a new area joins the
// world map without touching this file.
import { MAPS } from './maps.js';

export const COL = [40, 110, 180, 250, 320, 390, 460];
export const ROW = { sky: 26, snow: 66, north: 106, middle: 150, south: 194, coast: 234 };
export const cell = (c, r) => ({ x: COL[c], y: ROW[r] });
export const SPOT = {
  theatre_row: cell(3, 'sky'), sky: cell(4, 'sky'), starfall: cell(5, 'sky'), cloudcatch_pier: cell(6, 'sky'),
  sugar_trail: cell(1, 'snow'), springs: cell(2, 'snow'), peak: cell(3, 'snow'),
  bossroom: cell(0, 'north'), cave: cell(1, 'north'), tea: cell(3, 'north'), ruins: cell(4, 'north'), shrine: cell(5, 'north'), carnival_gate: cell(6, 'north'),
  sprout: cell(0, 'middle'), hollow_gate: cell(1, 'middle'), canyon: cell(2, 'middle'), crag: cell(3, 'middle'), ridge: cell(4, 'middle'),
  observatory_steps: cell(5, 'middle'), grove: cell(6, 'middle'),
  coinbridge: cell(0, 'south'), meadow1: cell(1, 'south'), meadow2: cell(2, 'south'), harbor: cell(3, 'south'), glade: cell(4, 'south'), woods: cell(5, 'south'),
  tidepool_pier: cell(2, 'coast'), lagoon: cell(3, 'coast'), manor_gate: cell(4, 'coast'),
  // Off the coast: Dawnlight Isle, where you wash up, on its own islet in the north-west sea.
  dawnbeach: cell(0, 'sky'), trainfield: cell(1, 'sky'), dock: cell(2, 'sky'),
};
// The places reached by boat (no flying there): Lantern Lagoon over the water from the harbor, and
// the three maps of Dawnlight Isle.
export const BY_SEA = new Set(['lagoon', 'dawnbeach', 'trainfield', 'dock']);
export const ISLE = ['dawnbeach', 'trainfield', 'dock'];
// The regions: each place's tile colour (tiles of one region join into one block).
export const REGION = {
  meadow: { fill: '#dcf2b4', ids: ['sprout', 'hollow_gate', 'meadow1', 'meadow2'] },
  highland: { fill: '#f9e0b8', ids: ['canyon', 'crag', 'ridge'] },
  harbor: { fill: '#ffe6cc', ids: ['harbor', 'tidepool_pier'] },
  trade: { fill: '#ffe2b0', ids: ['coinbridge'] },
  lagoon: { fill: '#c9eef0', ids: ['lagoon'] },
  forest: { fill: '#c2e6b4', ids: ['glade', 'woods', 'manor_gate'] },
  crystal: { fill: '#ddd2f6', ids: ['bossroom', 'cave'] },
  moon: { fill: '#ecd8f6', ids: ['ruins', 'shrine', 'carnival_gate', 'observatory_steps', 'grove'] },
  snow: { fill: '#eef6fb', ids: ['sugar_trail', 'springs', 'peak'] },
};
export const REGION_OF = Object.fromEntries(Object.entries(REGION).flatMap(([k, r]) => r.ids.map((id) => [id, k])));

// (the maps that place themselves: a cell from their data wins over the list above; their region too)
export const ROW_NAMES = Object.keys(ROW);
for (const m of Object.values(MAPS)) {
  if (Number.isInteger(m.world?.col) && ROW[m.world.row] !== undefined) SPOT[m.id] = cell(m.world.col, m.world.row);
  if (m.region && REGION[m.region]) {
    for (const r of Object.values(REGION)) r.ids = r.ids.filter((id) => id !== m.id);
    REGION[m.region].ids.push(m.id);
    REGION_OF[m.id] = m.region;
  }
}
