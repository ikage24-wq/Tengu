// The door planner (docs/studio.md, "Generators"): the world's doors as a map of where leads where, checked so a
// new area joins without dead ends: a door to a map that isn't there, or arriving at a door that isn't there; a
// door with no way back; maps no door leads to (some are reached another way: a dungeon's rooms from its gate, your
// home by the homestone, the Mochi halls from the garden, scene sets never); maps with one way in and out. Where a
// way back is missing it says where one would go: the edge of the map nearest the door it should lead to.
// Pure data: [{ sev, map, msg, at, fix }], fix { map, portal } a door to add.
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { doorsOf } from './layoutchecks.js';

// Maps the game reaches without a door (world/: your garden, island and home; the Mochi halls; races).
const ELSEWHERE = new Set(['garden', 'garden_in', 'home', 'home_in', 'home_cave', 'mochi_market', 'mochi_show', 'mochi_sumo', 'mochi_stadium']);

export function doorFindings(MAPS, { start = 'sprout' } = {}) {
  const out = [];
  const inDungeon = new Set(Object.values(DUNGEONS).flatMap((d) => d.rooms ?? []));
  const into = new Map();
  for (const m of Object.values(MAPS)) {
    for (const p of m.portals ?? []) {
      // (the homestone takes you home from anywhere: a charm, not a door)
      if (!p.to || p.homestone) continue;
      const t = MAPS[p.to];
      const at = p.x != null ? { x: p.x - 16, y: (p.y ?? m.groundY ?? 0) - 52, w: 32, h: 52 } : null;
      if (!t && ELSEWHERE.has(p.to)) continue;
      if (!t) {
        out.push({ sev: 'bad', map: m.id, msg: `${m.name ?? m.id}: the door "${p.id}" leads to ${p.to}, a map that isn't there.`, at });
        continue;
      }
      if (!into.has(t.id)) into.set(t.id, []);
      into.get(t.id).push({ from: m.id, portal: p });
      if (p.toPortal && !doorsOf(MAPS, t.id).some((q) => q.id === p.toPortal)) out.push({ sev: 'bad', map: m.id, msg: `${m.name ?? m.id}: the door "${p.id}" arrives at "${p.toPortal}" in ${t.name ?? t.id}, a door that isn't there.`, at });
      // (a way back: any door of the other map leading here; a dungeon's rooms go one way, by design)
      const back = (t.portals ?? []).some((q) => q.to === m.id);
      const oneWay = inDungeon.has(m.id) || inDungeon.has(t.id) || p.sealed || p.hidden || m.set || t.set || p.oneWay;
      if (!back && !oneWay) {
        const W = t.width ?? 640;
        const G = t.groundY ?? 300;
        const side = p.x != null && p.x > (m.width ?? 640) / 2 ? 40 : W - 40;
        const ids = new Set((t.portals ?? []).map((q) => q.id));
        let id = m.id.replace(/[^a-z0-9]+/gi, '').slice(0, 12) || 'back';
        while (ids.has(id)) id += '2';
        out.push({ sev: 'warn', map: t.id, msg: `${t.name ?? t.id} has no door back to ${m.name ?? m.id} (you come in by its door "${p.id}").`, at: null, fix: { map: t.id, portal: { id, x: side, y: G, to: m.id, toPortal: p.id } } });
      }
    }
  }
  // maps no door leads to
  for (const m of Object.values(MAPS)) {
    if (m.set || m.id === start || ELSEWHERE.has(m.id) || m.race || inDungeon.has(m.id)) continue;
    if (!into.has(m.id)) out.push({ sev: 'info', map: m.id, msg: `No door leads to ${m.name ?? m.id} (fine if the game takes you there another way).`, at: null });
  }
  // dead ends: one way in and out (fine for a room, a shop or a dungeon; worth a look for a field)
  for (const m of Object.values(MAPS)) {
    if (m.set || m.indoor || m.dungeon || inDungeon.has(m.id) || ELSEWHERE.has(m.id) || m.race) continue;
    const doors = (m.portals ?? []).filter((p) => p.to && !p.homestone);
    if (doors.length === 1) out.push({ sev: 'info', map: m.id, msg: `${m.name ?? m.id} is a dead end: its one door is the way in and out.`, at: null });
  }
  return out;
}
