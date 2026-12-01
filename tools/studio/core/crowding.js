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
  return out;
}

export const crowdingAll = () => Object.values(MAPS).filter((m) => !m.set).flatMap((m) => crowdingOf(m));
