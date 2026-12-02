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

// A road's corners: straight along a row; between rows, out sideways to the gap between the two
// columns, along the gap, and in sideways.
// (Two columns apart, halfway is the middle column, where a stop and its name sit: the road turns in the gap just
// before the far stop instead. Found when Tidepool Pier moved west in the World maker, 2026-12-02.)
export function routePoints(a, b) {
  if (a.y === b.y) return [a, b];
  let gx = (a.x + b.x) / 2;
  if (a.x !== b.x && COL.includes(gx)) {
    // (of the gap after the first stop and the gap before the far one, the one whose runs along both rows pass no stop)
    const s = Math.sign(b.x - a.x);
    const clear = (y, x0, x1) => !Object.values(SPOT).some((p) => p.y === y && p.x > Math.min(x0, x1) && p.x < Math.max(x0, x1));
    gx = [a.x + s * 35, b.x - s * 35].find((g) => clear(a.y, a.x, g) && clear(b.y, g, b.x)) ?? b.x - s * 35;
  }
  return [a, { x: gx, y: a.y }, { x: gx, y: b.y }, b];
}

// Roads drawn on the map: one per pair of maps joined by a portal, except the long ones that would
// cross or crowd the others (the journeys they make are already shown by other roads; the guide's
// route still follows every real road).
export const HIDDEN = new Set(['grove|springs', 'grove|peak', 'grove|sky', 'grove|starfall', 'cave|sky', 'cave|grove', 'harbor|woods', 'grove|ruins', 'harbor|lagoon', 'dock|sprout']);
// The boat routes, drawn as sea lanes (corners from the first id of the sorted pair to the second):
// the ferry from the harbor's pier round to the lagoon, and the boat from Sunny Dock to the island
// (it sails off toward Sprout Village's coast).
export const LANES = {
  'harbor|lagoon': [cell(3, 'south'), { x: 285, y: ROW.south }, { x: 285, y: ROW.coast }, cell(3, 'coast')],
  'dock|sprout': [cell(2, 'sky'), { x: 215, y: ROW.sky }, { x: 215, y: 56 }],
};
// How the guide's route draws a hidden road: along the shown roads beside it (the stops between,
// in order from the first id of the sorted pair to the second).
export const DRAW_VIA = { 'grove|ruins': ['shrine'], 'cave|grove': ['ruins', 'shrine'], 'harbor|woods': ['glade'] };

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
