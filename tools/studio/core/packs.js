// The pack placer (docs/studio.md, "Generators"): a dungeon room's monsters in packs, the remake recipe: one pack
// to a floor (not the one you come in on, near the door), two to four of the room's own monsters a pack, standing a
// little apart; clear of the doors (nobody arrives next to a monster), of the ropes' feet and tops, of the room's
// task things (so a pack doesn't sit on one unless asked), and of each other. Disguised residents (the Manor's)
// keep their disguise; key carriers stay key carriers, one to a pack. Pure data: { spawns, score }.
import { rngOf } from './gen.js';
import { reachOf } from './layoutchecks.js';
import { layoutFindings } from './layoutchecks.js';

const ARRIVE = 300;
const ROPE = 50;
const GUARD = 170;
const APART = 420;

export function packDraft(map, seed = 1, { per = [2, 4], guard = false } = {}) {
  const r = rngOf(seed);
  const old = map.spawns ?? [];
  if (!old.length) return null;
  const { nav, reach } = reachOf(map);
  const G = map.groundY ?? 300;
  // the room's own cast: who, how many, their disguises and keys
  const cast = old.map((s) => ({ mob: s.mob, lurk: s.lurk, key: s.key }));
  const keys = cast.filter((c) => c.key).length;
  const doors = (map.portals ?? []).filter((p) => p.x != null).map((p) => ({ x: p.x, y: p.y ?? G }));
  const ropes = map.ropes ?? [];
  const things = (map.objects ?? []).map((o) => ({ x: o.x, y: o.y ?? G }));
  const ok = (x, y) => !doors.some((d) => Math.abs(d.x - x) < ARRIVE && Math.abs(d.y - y) < 80) && !ropes.some((q) => Math.abs(q.x - x) < ROPE && (Math.abs(q.top - y) < 4 || Math.abs(q.bottom - y) < 4)) && (guard || !things.some((t) => Math.abs(t.x - x) < GUARD && Math.abs(t.y - y) < 80));
  // floors with room for a pack, widest first, then picked to spread over the room
  const floors = [...reach].map((i) => nav.surfaces[i]).filter((s) => s && s.x2 - s.x1 >= 150);
  const packs = Math.max(1, Math.min(floors.length, Math.round(cast.length / ((per[0] + per[1]) / 2))));
  const order = floors.map((s) => ({ s, k: r() })).sort((a, b) => a.k - b.k).map((q) => q.s);
  const centres = [];
  for (const s of order) {
    if (centres.length >= packs) break;
    for (let t = 0; t < 16; t++) {
      const x = r.range(s.x1 + 60, Math.max(s.x1 + 60, s.x2 - 60));
      const y = s.yAt(x);
      if (!ok(x, y) || centres.some((c) => Math.hypot(c.x - x, c.y - y) < APART)) continue;
      centres.push({ x, y, s });
      break;
    }
  }
  if (!centres.length) return null;
  // the cast dealt into the packs (shuffled, a key carrier to each of the first packs)
  const deck = cast.map((c) => ({ ...c, k: r() })).sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || a.k - b.k);
  const groups = centres.map(() => []);
  let gi = 0;
  for (const c of deck.filter((x) => x.key)) groups[gi++ % groups.length].push(c);
  for (const c of deck.filter((x) => !x.key)) {
    const open = groups.map((g, i) => [g.length, i]).sort((a, b) => a[0] - b[0])[0][1];
    groups[open].push(c);
  }
  const spawns = [];
  const ids = 'abcdefghijklmnop';
  groups.forEach((g, i) => {
    const { x, s } = centres[i];
    const gap = g.some((c) => c.lurk) ? 50 : 34;
    g.forEach((c, j) => {
      const px = Math.round(Math.max(s.x1 + 12, Math.min(s.x2 - 12, x + (j - (g.length - 1) / 2) * gap)));
      const o = { mob: c.mob, x: px, y: Math.round(s.yAt(px)), pack: ids[i] };
      if (c.lurk) o.lurk = c.lurk;
      if (c.key) o.key = true;
      spawns.push(o);
    });
  });
  return { spawns, packs: groups.length, keys };
}

// How good the packs are (higher is better): the layout checks on them (nobody arriving next to a monster...),
// packs spread over the room's floors and heights, apart from each other.
export function packScore(map, spawns) {
  let s = 100;
  for (const f of layoutFindings({ ...map, spawns })) s -= f.sev === 'bad' ? 14 : f.sev === 'warn' ? 5 : 0;
  const by = new Map();
  for (const sp of spawns) {
    const p = by.get(sp.pack) ?? { xs: [], y: sp.y };
    p.xs.push(sp.x);
    by.set(sp.pack, p);
  }
  const cs = [...by.values()].map((p) => ({ x: p.xs.reduce((a, v) => a + v, 0) / p.xs.length, y: p.y }));
  const heights = new Set(cs.map((c) => Math.round(c.y / 40)));
  s += 8 * heights.size;
  let minD = Infinity;
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) minD = Math.min(minD, Math.hypot(cs[i].x - cs[j].x, cs[i].y - cs[j].y));
  if (cs.length > 1) s += Math.min(20, minD / 40);
  return Math.round(s * 10) / 10;
}
