// What's here? Everything at one spot of the map open (a monster, a townsperson, a door, a platform, a room's
// dressing, a spawn, a spot, anything else the map lists with a place), nearest first, and which game files draw
// or define each (the server's /api/find). Used by the X-ray tool's "What's here" pick and by Notes.
import { MOBS } from '../../../src/data/mobs.js';
import { ROOMS } from '../../../src/data/rooms/index.js';

const near = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// -> [{ kind, name, id, dist, find: [ids to look up], where }] nearest first (at most `max`)
export function whatsHere(S, x, y, { radius = 60, max = 8 } = {}) {
  const m = S.map;
  const w = S.game.world;
  const out = [];
  const add = (o) => out.push(o);
  // monsters now (inside their box counts as 0)
  for (const mo of w.mobs ?? []) {
    const d = mo.def ?? {};
    const hw = (d.w ?? 30) / 2;
    const hh = d.h ?? 40;
    const inside = x >= mo.x - hw && x <= mo.x + hw && y >= mo.y - hh && y <= mo.y;
    const dist = inside ? 0 : near(x, y, mo.x, mo.y - hh / 2);
    if (dist < radius) add({ kind: d.boss ? 'boss' : 'monster', name: d.name ?? d.id, id: d.id, dist, find: [d.art, d.id].filter(Boolean), where: `art '${d.art}'` });
  }
  // townsfolk and other people standing in the world
  for (const n of w.npcs ?? m.npcs ?? []) {
    const nx = n.x ?? n.body?.x;
    const ny = n.y ?? n.body?.y;
    if (nx == null) continue;
    const dist = Math.abs(x - nx) < 16 && y <= ny + 4 && y >= ny - 60 ? 0 : near(x, y, nx, ny - 24);
    if (dist < radius) add({ kind: 'person', name: n.name ?? n.id, id: n.id, dist, find: [n.id].filter(Boolean) });
  }
  for (const p of m.portals ?? []) {
    const dist = x >= p.x - 16 && x <= p.x + 16 && y >= p.y - 52 && y <= p.y ? 0 : near(x, y, p.x, p.y - 26);
    if (dist < radius) add({ kind: 'door', name: `${p.id} → ${p.to}`, id: p.id, dist, find: [m.id], where: `map ${m.id}, portal ${p.id}` });
  }
  for (const p of m.platforms ?? []) {
    const inside = x >= p.x && x <= p.x + p.w;
    const dist = inside ? Math.abs(y - p.y) : Math.min(near(x, y, p.x, p.y), near(x, y, p.x + p.w, p.y));
    if (dist < radius / 2) add({ kind: 'platform', name: `${p.style ?? 'ledge'} ${p.w} wide at ${p.x},${p.y}`, id: p.style ?? 'ledge', dist, find: [p.style, m.id].filter(Boolean) });
  }
  for (const s of m.spawns ?? []) {
    const dist = near(x, y, s.x, s.y - 10);
    if (dist < radius) add({ kind: 'spawn', name: MOBS[s.mob]?.name ?? s.mob, id: s.mob, dist, find: [MOBS[s.mob]?.art, s.mob].filter(Boolean) });
  }
  // the room's dressing (pieces placed with the Room tool)
  const sheet = ROOMS[m.id];
  for (const layer of sheet?.layers ? Object.values(sheet.layers) : []) {
    for (const pc of Array.isArray(layer) ? layer : layer?.pieces ?? []) {
      if (pc?.x == null) continue;
      const dist = near(x, y, pc.x, pc.y ?? 0);
      if (dist < radius) add({ kind: 'room piece', name: pc.kind ?? pc.piece ?? '?', id: pc.kind ?? pc.piece, dist, find: [pc.kind ?? pc.piece].filter(Boolean), where: `src/data/rooms/${m.id}.js` });
    }
  }
  // anything else the map lists with a place (lamps, springs, gathering spots, decorations, posts...)
  const seen = new Set(['portals', 'platforms', 'spawns', 'npcs', 'zones', 'terrain', 'ropes']);
  for (const [k, list] of Object.entries(m)) {
    if (seen.has(k) || !Array.isArray(list)) continue;
    list.forEach((it, i) => {
      if (!it || typeof it !== 'object' || typeof it.x !== 'number') return;
      const dist = near(x, y, it.x, it.y ?? y);
      if (dist < radius) add({ kind: k, name: `${k}[${i}]${it.kind ? ' ' + it.kind : ''}`, id: it.kind ?? k, dist, find: [it.kind, k].filter(Boolean), where: `map ${m.id}` });
    });
  }
  for (const r of m.ropes ?? []) if (Math.abs(x - r.x) < 10 && y >= r.top && y <= r.bottom) add({ kind: 'rope', name: r.ladder ? 'ladder' : 'rope', id: 'rope', dist: Math.abs(x - r.x), find: [] });
  out.sort((a, b) => a.dist - b.dist);
  // the map itself always: its own art is drawn by its theme
  out.push({ kind: 'map', name: `${m.name ?? m.id} (theme ${m.theme ?? '?'})`, id: m.id, dist: Infinity, find: [m.id, m.theme].filter(Boolean) });
  return out.slice(0, max);
}

// The game files that name each thing (asked of the studio server, once per id).
const cache = new Map();
export async function filesFor(S, ids) {
  const out = [];
  for (const id of ids) {
    if (!/^[\w-]{2,60}$/.test(id ?? '')) continue;
    if (!cache.has(id)) {
      cache.set(
        id,
        fetch('/api/find?q=' + encodeURIComponent(id), { cache: 'no-store' })
          .then((r) => r.json())
          .then((j) => j.files ?? [])
          .catch(() => []),
      );
    }
    for (const f of await cache.get(id)) if (!out.some((o) => o.file === f.file)) out.push(f);
  }
  return out.slice(0, 8);
}
