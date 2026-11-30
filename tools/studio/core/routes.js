// The quest route walker (docs/studio.md, "Generators"): every quest walked as a player would: from its giver to
// where each objective can be done (the nearest map from where you are: a monster's haunts, a drop's monsters, a
// fish's water, the person to talk to, the place to visit) and back to whoever takes it in, through the world's
// doors, each map crossed at walking pace. Then each giver's chain as a whole: how long the walking takes, and
// where it sends you back and forth (the same far map, then home, then there again). Pure data.
import { MAPS } from '../../../src/data/maps.js';
import { QUESTS } from '../../../src/data/quests.js';
import { MOBS } from '../../../src/data/mobs.js';
import { SPOTS } from '../../../src/data/fishing.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { ITEMS } from '../../../src/data/items.js';

const WALK = 130; // px a second
const DOOR = 2; // seconds through a door
const crossing = (id) => (MAPS[id]?.width ?? 640) / WALK;

// The door graph: map -> the maps its doors lead to. (A big hunting map's homestone counts: a stone at its far end
// that carries you straight back to its town, one way, put there so a long map never means a long walk back.)
let G = null;
function graph() {
  if (G) return G;
  G = new Map();
  for (const m of Object.values(MAPS)) {
    if (m.set) continue;
    G.set(m.id, [...new Set((m.portals ?? []).filter((p) => p.to && MAPS[p.to]).map((p) => p.to))]);
  }
  return G;
}
// The shortest walk from map a to map b (seconds), and the way: { secs, path } (null when no doors lead there).
const memo = new Map();
export function travel(a, b) {
  if (a === b) return { secs: 0, path: [a] };
  const key = `${a}>${b}`;
  if (memo.has(key)) return memo.get(key);
  const g = graph();
  const dist = new Map([[a, 0]]);
  const prev = new Map();
  const open = new Set([a]);
  let res = null;
  while (open.size) {
    let u = null;
    for (const v of open) if (u == null || dist.get(v) < dist.get(u)) u = v;
    open.delete(u);
    if (u === b) {
      const path = [b];
      while (path[0] !== a) path.unshift(prev.get(path[0]));
      res = { secs: Math.round(dist.get(b)), path };
      break;
    }
    for (const v of g.get(u) ?? []) {
      const d = dist.get(u) + DOOR + crossing(v) * 0.6;
      if (d < (dist.get(v) ?? Infinity)) {
        dist.set(v, d);
        prev.set(v, u);
        open.add(v);
      }
    }
  }
  memo.set(key, res);
  return res;
}

// Where someone stands (the maps listing them), and where a thing can be done.
const npcMaps = (npc) => Object.values(MAPS).filter((m) => (m.npcs ?? []).some((n) => (n.id ?? n) === npc)).map((m) => m.id);
// (a monster found only inside a dungeon is reached through the dungeon's gate)
const gateOf = (room) => Object.values(DUNGEONS).find((d) => d.rooms?.includes(room))?.gate ?? null;
// (a field boss that wakes in its nest, a story trial's boss in its throne room: where the map says it is)
const livesOn = (m, mob) => (m.spawns ?? []).some((s) => s.mob === mob) || m.nest?.mob === mob || m.trialBoss === mob;
const mobMaps = (mob) => {
  const plain = Object.values(MAPS).filter((m) => !m.dungeon && !m.set && livesOn(m, mob)).map((m) => m.id);
  if (plain.length) return plain;
  return [...new Set(Object.values(MAPS).filter((m) => !m.set && livesOn(m, mob)).map((m) => gateOf(m.id) ?? m.id))];
};
function placesFor(o, giverMap) {
  if (o.type === 'kill') return mobMaps(o.mob);
  if (o.type === 'collect') {
    const from = Object.values(MOBS).filter((m) => (m.drops ?? []).some((d) => d.id === o.item)).flatMap((m) => mobMaps(m.id));
    const fish = Object.entries(SPOTS).filter(([, list]) => list.some((sp) => sp.pool?.[o.item])).map(([id]) => id);
    return [...new Set([...from, ...fish])];
  }
  if (o.type === 'catch' || o.type === 'visit') return o.map ? [o.map] : [];
  if (o.type === 'talk' || o.type === 'deliver') return npcMaps(o.npc);
  if (o.type === 'job') return [giverMap];
  return [];
}
const nameOf = (id) => MAPS[id]?.name ?? id;

// One quest walked: { id, name, from, stops: [{ map, secs, what }], back, secs, unknown: [what] }.
export function walkQuest(q, startMap = null) {
  const giverMap = startMap ?? npcMaps(q.giver)[0] ?? null;
  if (!giverMap) return { id: q.id, name: q.name, secs: 0, stops: [], unknown: [`where ${q.giver} stands`] };
  let at = giverMap;
  let secs = 0;
  const stops = [];
  const unknown = [];
  for (const o of q.objectives ?? []) {
    const places = placesFor(o, giverMap).filter((m) => travel(at, m));
    if (!places.length) {
      unknown.push(o.type === 'collect' ? `where ${ITEMS[o.item]?.name ?? o.item} comes from` : o.type === 'kill' ? `where ${MOBS[o.mob]?.name ?? o.mob} is found` : `where to ${o.type}${o.npc ? ` ${o.npc}` : ''}`);
      continue;
    }
    const best = places.map((m) => ({ m, t: travel(at, m) })).sort((a, b) => a.t.secs - b.t.secs)[0];
    secs += best.t.secs + (best.m !== at ? crossing(best.m) * 0.5 : 0);
    stops.push({ map: best.m, secs: best.t.secs, what: o.type, item: o.item ?? null });
    at = best.m;
  }
  const handMaps = q.handIn ? npcMaps(q.handIn) : [giverMap];
  const back = handMaps.map((m) => ({ m, t: travel(at, m) })).filter((x) => x.t).sort((a, b) => a.t.secs - b.t.secs)[0];
  if (back) secs += back.t.secs;
  return { id: q.id, name: q.name, giver: q.giver, prereq: q.prereq ?? null, minLevel: q.minLevel ?? 0, from: giverMap, stops, back: back?.m ?? null, secs: Math.round(secs), unknown };
}

// Every giver's chain (quests linked by prereq, in order) walked: [{ giver, quests: [walk], secs, trips, flags }],
// the longest walks first. A flag: a quest walking over four minutes; a place nobody can tell; and the same far map
// (over a minute from the giver) in quests running that each need a trip of their own. Only a quest that opens
// when the one before is handed in, and within two levels of it, makes you come back: one with no link can be
// taken along on the same trip, and one levels later is a trip you'd make then anyway. A thing to bring (collect
// goals count what's in your bag) from a map the quest before took you to needs no trip of its own: it can be
// gathered then (the quest before should say so: "keep their feathers").
export function walkChains() {
  const byGiver = new Map();
  for (const q of Object.values(QUESTS)) {
    if (!q.giver || q.daily) continue;
    if (!byGiver.has(q.giver)) byGiver.set(q.giver, []);
    byGiver.get(q.giver).push(q);
  }
  const out = [];
  for (const [giver, qs] of byGiver) {
    // (in chain order: a quest after the one it needs)
    const order = [];
    const left = new Set(qs);
    while (left.size) {
      const next = [...left].find((q) => !q.prereq || !qs.some((p) => p.id === q.prereq && left.has(p))) ?? [...left][0];
      order.push(next);
      left.delete(next);
    }
    const walks = order.map((q) => walkQuest(q));
    const flags = [];
    for (const w of walks) {
      if (w.secs > 240) flags.push(`"${w.name}" is ${Math.round(w.secs / 60)} minutes of walking`);
      if (w.unknown.length) flags.push(`"${w.name}": can't tell ${w.unknown.join(', ')}`);
    }
    // (quests running that each send you to the same far map and home again, told as one run)
    const linked = (a, b) => b.prereq === a.id && b.minLevel - a.minLevel <= 2;
    const far = (w) => w.stops.filter((s) => s.map !== w.from && (travel(w.from, s.map)?.secs ?? 0) > 60);
    // (each quest's own trips: its far maps, but for things to bring from where the linked quest before went)
    const trips = [];
    walks.forEach((w, i) => {
      const before = i > 0 && linked(walks[i - 1], w) ? trips[i - 1] : new Set();
      trips.push(new Set(far(w).filter((s) => !(s.what === 'collect' && before.has(s.map))).map((s) => s.map)));
    });
    for (let i = 0; i < walks.length - 1; i++) {
      if (!linked(walks[i], walks[i + 1])) continue;
      const place = [...trips[i]].find((m) => trips[i + 1].has(m));
      if (!place) continue;
      let j = i + 1;
      while (j + 1 < walks.length && linked(walks[j], walks[j + 1]) && trips[j + 1].has(place)) j++;
      const run = walks.slice(i, j + 1).map((w) => `"${w.name}"`);
      const there = Math.max(1, Math.round(((travel(walks[i].from, place)?.secs ?? 0) * 2) / 60));
      flags.push(`${run.length > 2 ? `${run.slice(0, -1).join(', ')} and ${run.at(-1)} all` : `${run.join(' then ')} both`} send you to ${nameOf(place)} and back: ${run.length} trips of about ${there} minute${there === 1 ? '' : 's'} where one would do`);
      i = j - 1;
    }
    out.push({ giver, quests: walks, secs: walks.reduce((s, w) => s + w.secs, 0), flags });
  }
  return out.sort((a, b) => b.secs - a.secs);
}
