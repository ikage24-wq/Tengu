// Crowding: things standing on top of each other where a player sees them (2026-12-02, the player: "make a check so
// stuff like this doesnt happen again", after a gathering bush landed in Kestrel's face and a water wheel was drawn
// over a bridge's end and a wall). Data only, so it runs in tests and in the studio alike:
//   a gathering or fishing spot on top of a person;     a person standing in a doorway;
//   two people standing on top of each other;           a placed prop covering a person, a door or a bridge's end.
// Every finding: { map, what, at: { x, y } }.
import { MAPS } from '../../../src/data/maps.js';
import { NPCS } from '../../../src/data/npcs.js';
import { NODES } from '../../../src/data/gathering.js';
import { SPOTS } from '../../../src/data/fishing.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { itemBounds, itemPiece } from '../../../src/render/roomsheet.js';
import { PIECE_KINDS } from '../../../src/render/roompieces/index.js';
import * as SPROUT from '../../../src/render/sproutvillage/layout.js';
import * as MEADOW from '../../../src/render/petalmeadow/layout.js';
import * as CLOVER from '../../../src/render/cloverhills/layout.js';
import * as HARBOR from '../../../src/render/harbor/layout.js';
import * as COINBRIDGE from '../../../src/render/coinbridge/layout.js';
import * as LAGOON from '../../../src/render/lanternlagoon/layout.js';
import * as WOODS from '../../../src/render/slowmoss/layout.js';
import * as GLADE from '../../../src/render/hushbell/layout.js';
import * as CANYON from '../../../src/render/stonewind/layout.js';
import * as CRAG from '../../../src/render/hotiron/layout.js';
import * as RIDGE from '../../../src/render/moonlitridge/layout.js';
import * as GROVE from '../../../src/render/moonleafgrove/layout.js';
import * as RUINS from '../../../src/render/twilightruins/layout.js';
import * as SHRINEPATH from '../../../src/render/shrinepath/layout.js';
import * as TEATERRACES from '../../../src/render/teaterraces/layout.js';
import * as CRYSTALCAVE from '../../../src/render/crystalcave/layout.js';
import * as SERPENTSPRINGS from '../../../src/render/serpentsprings/layout.js';
import * as FROZENPEAK from '../../../src/render/frozenpeak/layout.js';
import * as BOTTLEGARDEN from '../../../src/render/bottlegarden/layout.js';
import * as STARFALL from '../../../src/render/starfall/layout.js';
import * as DAWNBEACH from '../../../src/render/dawnbeach/layout.js';
import * as PRACTICEFIELD from '../../../src/render/practicefield/layout.js';
import * as SUNNYDOCK from '../../../src/render/sunnydock/layout.js';
import * as SKYGARDEN from '../../../src/render/skygarden/layout.js';
import { gardenMap } from '../../../src/world/garden.js';

// A painted town's own layout (data only): its buildings' widths, signs, doors and small props (render/<town>/layout.js).
export const PAINTED_LAYOUTS = { sprout: SPROUT, petalmeadow: MEADOW, cloverhills: CLOVER, harbor: HARBOR, coinbridge: COINBRIDGE, lanternlagoon: LAGOON, slowmoss: WOODS, hushbell: GLADE, stonewind: CANYON, hotiron: CRAG, moonlitridge: RIDGE, moonleafgrove: GROVE, twilightruins: RUINS, shrinepath: SHRINEPATH, teaterraces: TEATERRACES, crystalcave: CRYSTALCAVE, serpentsprings: SERPENTSPRINGS, frozenpeak: FROZENPEAK, bottlegarden: BOTTLEGARDEN, skygarden: SKYGARDEN, starfall: STARFALL, dawnbeach: DAWNBEACH, practicefield: PRACTICEFIELD, sunnydock: SUNNYDOCK };
// The painted map of a painting (the Mochi Garden is built per player, world/garden.js, not in MAPS).
export const paintedMap = (paint) => Object.values(MAPS).find((m) => m.look?.painted === paint) ?? (paint === 'skygarden' ? gardenMap() : undefined);
// How far apart two painted things stand at least (px), so no two press into each other (the stove into the fountain).
const ROOM_GAP = 6;

// How much room each needs (px): a spot from a person, a person from a door, a person from a person.
export const ROOM = { spotPerson: 56, personDoor: 40, personPerson: 30 };
// A person's body as drawn: about 28 wide, 56 tall over their feet.
// (its feet a few px above the floor line, so a vine hanging below the floor's edge never counts as covering them)
const bodyOf = (x, y) => [x - 14, y - 56, x + 14, y - 4];
const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// Same floor: feet within this many px of each other.
const sameFloor = (a, b) => Math.abs(a - b) <= 30;

function groundAt(map, x) {
  const t = map.terrain ?? [[0, map.groundY], [map.width, map.groundY]];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][0] === t[i][0] ? t[i][1] : t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
  return t[t.length - 1][1];
}

// Whether a floor runs under x at height y: a platform's top or the ground. (A painted thing can say which floor it
// stands on, its `y`: Clover Hills' things stand on the fields over the cellar, its barn on the hilltop terrace.)
function floorCovers(map, x, y) {
  return (map.platforms ?? []).some((p) => Math.abs(p.y - y) <= 2 && x >= p.x && x <= p.x + p.w) || Math.abs(groundAt(map, x) - y) <= 2;
}

export function crowdingOf(map) {
  const out = [];
  const say = (what, x, y) => out.push({ map: map.id, what, at: { x: Math.round(x), y: Math.round(y) } });
  const people = (map.npcs ?? []).map((n) => ({ id: NPCS[n.id ?? n]?.name ?? n.id ?? n, x: n.x, y: n.y ?? groundAt(map, n.x) }));
  const doors = (map.portals ?? []).filter((p) => !p.hidden);
  const spots = [...(NODES[map.id] ?? []).map((s) => ({ ...s, kind: s.kind ?? 'gathering' })), ...(SPOTS[map.id] ?? []).map((s) => ({ ...s, kind: 'fishing' }))];
  for (const s of spots) for (const p of people) {
    if (sameFloor(s.y, p.y) && Math.abs(s.x - p.x) < ROOM.spotPerson) say(`a ${s.kind} spot stands on ${p.id} (${Math.abs(Math.round(s.x - p.x))} px apart, needs ${ROOM.spotPerson})`, s.x, s.y);
  }
  for (const p of people) for (const d of doors) {
    if (sameFloor(d.y ?? map.groundY, p.y) && Math.abs(d.x - p.x) < ROOM.personDoor) say(`${p.id} stands in the ${d.label ?? d.id} doorway`, p.x, p.y);
  }
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i];
    const b = people[j];
    if (sameFloor(a.y, b.y) && Math.abs(a.x - b.x) < ROOM.personPerson) say(`${a.id} and ${b.id} stand on top of each other`, a.x, a.y);
  }
  // Placed props in front of the people (the front layer), or hung or loose ones (a wheel, a vine) anywhere but the
  // back layer, covering a person, a door or the end of a bridge.
  const sheet = ROOMS[map.id];
  if (sheet) {
    const bridges = (map.platforms ?? []).filter((p) => p.walkOn || p.style === 'planks' || p.style === 'bridge');
    for (const layer of ['mid', 'front']) {
      for (const it of sheet.layers?.[layer] ?? []) {
        const def = PIECE_KINDS[it.piece];
        if (!def || !itemPiece(it)) continue;
        const loose = def.rests === 'free' || def.rests === 'hang';
        if (layer === 'mid' && !loose) continue;
        const box = itemBounds(it);
        const name = def.name ?? it.piece;
        for (const p of people) if (overlap(box, bodyOf(p.x, p.y))) say(`${name} (${it.id}) covers ${p.id}`, it.x, it.y);
        for (const d of doors) if (overlap(box, bodyOf(d.x, d.y ?? map.groundY))) say(`${name} (${it.id}) covers the ${d.label ?? d.id} door`, it.x, it.y);
        for (const b of bridges) for (const end of [b.x, b.x + b.w]) if (overlap(box, [end - 6, b.y - 4, end + 6, b.y + 10])) say(`${name} (${it.id}) covers the end of a bridge`, it.x, it.y);
      }
    }
  }
  // A painted town (2026-12-02, the player: "have an overlap check so it never happens again", after the stove pressed
  // into the fountain, Posy's head covered her board's sign and Malvina stood in her own doorway on her pots): no two
  // of its things press into each other, and no one stands over a sign, in a painted doorway or on a small prop.
  const lay = PAINTED_LAYOUTS[map.look?.painted];
  if (lay) {
    // (a layout read from the map itself, thingsOf, or a fixed list, THINGS)
    const things = (lay.thingsOf ? lay.thingsOf(map) : lay.THINGS).map((t) => ({ ...t, wx: lay.xOf(t) }));
    const solid = things.filter((t) => !t.low).sort((a, b) => a.wx + a.x0 - (b.wx + b.x0));
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const a = solid[i];
      const b = solid[j];
      if (b.wx + b.x0 >= a.wx + a.x1 + ROOM_GAP) continue;
      if (a.wx + a.x1 <= b.wx + b.x0 - ROOM_GAP || b.wx + b.x1 <= a.wx + a.x0 - ROOM_GAP) continue;
      if (a.y != null && b.y != null && !sameFloor(a.y, b.y)) continue;
      say(`${a.name} and ${b.name} press into each other (${Math.round(b.wx + b.x0 - (a.wx + a.x1))} px apart, needs ${ROOM_GAP})`, (a.wx + b.wx) / 2, groundAt(map, a.wx));
    }
    // (a tree's own trunk (a thing marked `tree`, at the tree's place) is under its crown by design; a tree given its
    // floor, [x, size, y], only crowds the things on that floor: one on a floor far above or below is out of its reach)
    for (const [tx, ts, ty] of (lay.treesOf ? lay.treesOf(map) : lay.TREES) ?? []) {
      const reach = (lay.TREE_REACH ?? 100) * ts;
      for (const t of solid) if (!(t.tree && Math.abs(t.wx - tx) < 1) && !(ty != null && t.y != null && !sameFloor(ty, t.y)) && tx + reach > t.wx + t.x0 && tx - reach < t.wx + t.x1) say(`a blossom tree's crown blocks ${t.name}`, tx, groundAt(map, tx));
    }
    // and everything painted stands on level ground: no pot, post or wall reaching out past an edge or over a slope,
    // where it would hang in the air (2026-12-02, a pot by Malvina's tower hung out over the square's ramp)
    for (const t of things) {
      const g = t.y ?? groundAt(map, t.wx);
      const ends = [...(t.foot ?? [t.x0, t.x1]), ...(t.props ?? []).flatMap(([a, , b, y1]) => (y1 === 0 ? [a, b] : []))];
      for (const dx of ends) {
        const drop = t.y != null ? (floorCovers(map, t.wx + dx, t.y) ? 0 : 99) : groundAt(map, t.wx + dx) - g;
        if (Math.abs(drop) > 2) {
          say(`${t.name} hangs ${Math.round(Math.abs(drop))} px ${drop > 0 ? 'in the air past an edge' : 'into a rise'} at its ${dx < 0 ? 'west' : 'east'} side`, t.wx + dx, g);
          break;
        }
      }
    }
    for (const t of things) {
      const g = t.y ?? groundAt(map, t.wx);
      const rect = ([x0, y0, x1, y1]) => [t.wx + x0, g + y0, t.wx + x1, g + y1];
      for (const p of people) {
        const body = [p.x - 16, p.y - 60, p.x + 16, p.y];
        for (const r of t.signs ?? []) if (overlap(rect(r), body)) say(`${p.id} stands over ${t.name}'s sign`, p.x, p.y);
        for (const r of t.doors ?? []) if (overlap(rect(r), body)) say(`${p.id} stands in ${t.name}'s doorway`, p.x, p.y);
        for (const r of t.props ?? []) if (overlap(rect(r), body)) say(`${p.id} stands on ${t.name}`, p.x, p.y);
      }
    }
  }
  return out;
}

export const crowdingAll = () => Object.values(MAPS).filter((m) => !m.set).flatMap((m) => crowdingOf(m));
